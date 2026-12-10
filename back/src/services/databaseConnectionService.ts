import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database.js'
import { AppError } from '../utils/AppError.js'

interface DbConnRow extends RowDataPacket {
  id: number
  name: string
  db_type: string
  host: string
  port: number
  database_name: string
  username: string | null
  environment: string
  created_by: number | null
  created_at: Date
}

export async function listConnections() {
  const [rows] = await pool.query<DbConnRow[]>(
    'SELECT id, name, db_type, host, port, database_name, username, environment, created_by, created_at FROM database_connections ORDER BY id DESC',
  )
  return rows
}

export async function createConnection(data: {
  name: string
  dbType: string
  host: string
  port: number
  databaseName: string
  username?: string
  password?: string
  environment?: string
  userId: number
}) {
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO database_connections (name, db_type, host, port, database_name, username, password_encrypted, environment, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      data.name.trim(),
      data.dbType,
      data.host.trim(),
      data.port,
      data.databaseName.trim(),
      data.username?.trim() ?? null,
      data.password ?? null,
      data.environment ?? 'Production',
      data.userId,
    ],
  )
  return {
    id: result.insertId,
    name: data.name.trim(),
    db_type: data.dbType,
    host: data.host.trim(),
    port: data.port,
    database_name: data.databaseName.trim(),
    environment: data.environment ?? 'Production',
  }
}

export async function deleteConnection(id: number) {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM database_connections WHERE id = ?',
    [id],
  )
  if (result.affectedRows === 0) {
    throw new AppError('Connexion introuvable.', 404)
  }
}
