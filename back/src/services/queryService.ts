import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database.js'
import type { UserRole } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

interface QueryRow extends RowDataPacket {
  id: number
  category_id: number | null
  connection_id: number | null
  title: string
  source: string
  environment: string
  row_limit: number
  author_id: number
  author_name: string
  created_at: Date
}

interface VersionRow extends RowDataPacket {
  id: number
  query_id: number
  version_number: string
  sql_content: string
  status: string
  author_id: number
  author_name: string
  created_at: Date
}

interface ParameterRow extends RowDataPacket {
  id: number
  query_id: number
  label: string
  field_type: string
  default_value: string | null
  use_key_code: number
  key_code: string | null
}

export async function listQueriesForUser(userId: number, role: UserRole) {
  if (role === 'super_admin' || role === 'admin') {
    const [rows] = await pool.query<QueryRow[]>(
      `SELECT q.id, q.category_id, q.connection_id, q.title, q.source, q.environment, q.row_limit, q.author_id, u.full_name AS author_name, q.created_at
       FROM queries q
       JOIN users u ON u.id = q.author_id
       ORDER BY q.id DESC`,
    )
    return rows
  }

  const [rows] = await pool.query<QueryRow[]>(
    `SELECT DISTINCT q.id, q.category_id, q.connection_id, q.title, q.source, q.environment, q.row_limit, q.author_id, u.full_name AS author_name, q.created_at
     FROM queries q
     JOIN users u ON u.id = q.author_id
     LEFT JOIN query_permissions p ON p.query_id = q.id AND p.user_id = ?
     WHERE q.author_id = ? OR p.can_read = TRUE OR p.can_write = TRUE
     ORDER BY q.id DESC`,
    [userId, userId],
  )
  return rows
}

export async function createQuery(data: {
  categoryId?: number | null
  connectionId?: number | null
  title: string
  source: string
  environment: string
  rowLimit?: number
  sqlContent?: string
  authorId: number
}) {
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO queries (category_id, connection_id, title, source, environment, row_limit, author_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [
      data.categoryId ?? null,
      data.connectionId ?? null,
      data.title.trim(),
      data.source,
      data.environment,
      data.rowLimit ?? 1000,
      data.authorId,
    ],
  )

  const queryId = result.insertId
  if (data.sqlContent !== undefined) {
    await pool.query(
      'INSERT INTO query_versions (query_id, version_number, sql_content, status, author_id) VALUES (?, ?, ?, ?, ?)',
      [queryId, 'v1.0', data.sqlContent, 'draft', data.authorId],
    )
  }

  return { id: queryId, ...data }
}

export async function updateQuery(
  id: number,
  data: {
    categoryId?: number | null
    connectionId?: number | null
    title?: string
    source?: string
    environment?: string
    rowLimit?: number
  },
) {
  const [rows] = await pool.query<QueryRow[]>(
    'SELECT id, category_id, connection_id, title, source, environment, row_limit FROM queries WHERE id = ?',
    [id],
  )
  const existing = rows[0]
  if (!existing) {
    throw new AppError('Requête introuvable.', 404)
  }

  await pool.query(
    'UPDATE queries SET category_id = ?, connection_id = ?, title = ?, source = ?, environment = ?, row_limit = ? WHERE id = ?',
    [
      data.categoryId !== undefined ? data.categoryId : existing.category_id,
      data.connectionId !== undefined
        ? data.connectionId
        : existing.connection_id,
      data.title?.trim() || existing.title,
      data.source || existing.source,
      data.environment || existing.environment,
      data.rowLimit ?? existing.row_limit,
      id,
    ],
  )

  return { id }
}

export async function deleteQuery(id: number) {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM queries WHERE id = ?',
    [id],
  )
  if (result.affectedRows === 0) {
    throw new AppError('Requête introuvable.', 404)
  }
}

export async function listVersions(queryId: number) {
  const [rows] = await pool.query<VersionRow[]>(
    `SELECT v.id, v.query_id, v.version_number, v.sql_content, v.status, v.author_id, u.full_name AS author_name, v.created_at
     FROM query_versions v
     JOIN users u ON u.id = v.author_id
     WHERE v.query_id = ?
     ORDER BY v.id DESC`,
    [queryId],
  )
  return rows
}

export async function createVersion(
  queryId: number,
  data: { versionNumber: string; sqlContent: string; status?: string },
  authorId: number,
) {
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO query_versions (query_id, version_number, sql_content, status, author_id) VALUES (?, ?, ?, ?, ?)',
    [
      queryId,
      data.versionNumber.trim(),
      data.sqlContent,
      data.status ?? 'draft',
      authorId,
    ],
  )
  return { id: result.insertId, query_id: queryId, ...data }
}

export async function executeSqlPreview(
  sql: string,
  source: string,
  rowLimit: number,
) {
  const trimmed = sql.trim()
  if (!trimmed) {
    throw new AppError('La requête SQL est vide.')
  }

  if (source === 'MariaDB') {
    const upper = trimmed.toUpperCase()
    if (!upper.startsWith('SELECT') && !upper.startsWith('SHOW')) {
      throw new AppError(
        'Seules les requêtes SELECT et SHOW sont autorisées en exécution directe.',
        400,
      )
    }
    const [rows] = await pool.query<RowDataPacket[]>(trimmed)
    const limited = rows.slice(0, Math.max(1, rowLimit))
    const columns =
      limited.length > 0 && limited[0] ? Object.keys(limited[0]) : ['Résultats']
    return {
      columns,
      rows: limited,
      message: `${limited.length} ligne(s) retournée(s) depuis MariaDB.`,
    }
  }

  return {
    columns: ['Info'],
    rows: [],
    message: `Exécution enregistrée pour ${source} (connecteur natif ${source} non configuré sur le serveur).`,
  }
}

export async function updateVersion(
  versionId: number,
  data: { versionNumber?: string; sqlContent?: string; status?: string },
) {
  const [rows] = await pool.query<VersionRow[]>(
    'SELECT id, version_number, sql_content, status FROM query_versions WHERE id = ?',
    [versionId],
  )
  const existing = rows[0]
  if (!existing) {
    throw new AppError('Version introuvable.', 404)
  }

  await pool.query(
    'UPDATE query_versions SET version_number = ?, sql_content = ?, status = ? WHERE id = ?',
    [
      data.versionNumber?.trim() || existing.version_number,
      data.sqlContent ?? existing.sql_content,
      data.status ?? existing.status,
      versionId,
    ],
  )
}

export async function deleteVersion(versionId: number) {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM query_versions WHERE id = ?',
    [versionId],
  )
  if (result.affectedRows === 0) {
    throw new AppError('Version introuvable.', 404)
  }
}

export async function listParameters(queryId: number) {
  const [rows] = await pool.query<ParameterRow[]>(
    'SELECT id, query_id, label, field_type, default_value, use_key_code, key_code FROM query_parameters WHERE query_id = ? ORDER BY id ASC',
    [queryId],
  )
  return rows
}

export async function createParameter(
  queryId: number,
  data: {
    label: string
    fieldType: string
    defaultValue?: string
    useKeyCode?: boolean
    keyCode?: string
  },
) {
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO query_parameters (query_id, label, field_type, default_value, use_key_code, key_code) VALUES (?, ?, ?, ?, ?, ?)',
    [
      queryId,
      data.label.trim(),
      data.fieldType,
      data.defaultValue ?? null,
      data.useKeyCode ? 1 : 0,
      data.keyCode ?? null,
    ],
  )
  return { id: result.insertId, query_id: queryId, ...data }
}

export async function updateParameter(
  paramId: number,
  data: {
    label?: string
    fieldType?: string
    defaultValue?: string
    useKeyCode?: boolean
    keyCode?: string
  },
) {
  const [rows] = await pool.query<ParameterRow[]>(
    'SELECT id, label, field_type, default_value, use_key_code, key_code FROM query_parameters WHERE id = ?',
    [paramId],
  )
  const existing = rows[0]
  if (!existing) {
    throw new AppError('Paramètre introuvable.', 404)
  }

  await pool.query(
    'UPDATE query_parameters SET label = ?, field_type = ?, default_value = ?, use_key_code = ?, key_code = ? WHERE id = ?',
    [
      data.label?.trim() || existing.label,
      data.fieldType || existing.field_type,
      data.defaultValue !== undefined ? data.defaultValue : existing.default_value,
      data.useKeyCode !== undefined ? (data.useKeyCode ? 1 : 0) : existing.use_key_code,
      data.keyCode !== undefined ? data.keyCode : existing.key_code,
      paramId,
    ],
  )
}

export async function deleteParameter(paramId: number) {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM query_parameters WHERE id = ?',
    [paramId],
  )
  if (result.affectedRows === 0) {
    throw new AppError('Paramètre introuvable.', 404)
  }
}
