import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database.js'

interface PermissionRow extends RowDataPacket {
  id: number
  query_id: number
  user_id: number
  full_name: string
  email: string
  can_read: number
  can_write: number
}

export async function listPermissionsForQuery(queryId: number) {
  const [rows] = await pool.query<PermissionRow[]>(
    `SELECT p.id, p.query_id, p.user_id, u.full_name, u.email, p.can_read, p.can_write
     FROM query_permissions p
     JOIN users u ON u.id = p.user_id
     WHERE p.query_id = ?
     ORDER BY u.full_name ASC`,
    [queryId],
  )
  return rows
}

export async function savePermissionsForQuery(
  queryId: number,
  permissions: { userId: number; canRead: boolean; canWrite: boolean }[],
) {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    await connection.query('DELETE FROM query_permissions WHERE query_id = ?', [
      queryId,
    ])

    for (const perm of permissions) {
      await connection.query(
        'INSERT INTO query_permissions (query_id, user_id, can_read, can_write) VALUES (?, ?, ?, ?)',
        [queryId, perm.userId, perm.canRead ? 1 : 0, perm.canWrite ? 1 : 0],
      )
    }

    await connection.commit()
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
