import type { RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database.js'
import type { UserRole } from '../types/index.js'

interface LogRow extends RowDataPacket {
  id: number
  user_id: number
  user_name: string
  query_id: number | null
  query_title: string | null
  report_id: number | null
  action: string
  details: string | null
  created_at: Date
}

export async function listLogsForUser(userId: number, role: UserRole) {
  if (role === 'super_admin' || role === 'admin') {
    const [rows] = await pool.query<LogRow[]>(
      `SELECT l.id, l.user_id, u.full_name AS user_name, l.query_id, q.title AS query_title, l.report_id, l.action, l.details, l.created_at
       FROM logs l
       JOIN users u ON u.id = l.user_id
       LEFT JOIN queries q ON q.id = l.query_id
       ORDER BY l.created_at DESC`,
    )
    return rows
  }

  const [rows] = await pool.query<LogRow[]>(
    `SELECT DISTINCT l.id, l.user_id, u.full_name AS user_name, l.query_id, q.title AS query_title, l.report_id, l.action, l.details, l.created_at
     FROM logs l
     JOIN users u ON u.id = l.user_id
     LEFT JOIN queries q ON q.id = l.query_id
     LEFT JOIN query_permissions p ON p.query_id = l.query_id AND p.user_id = ?
     LEFT JOIN reports r ON r.id = l.report_id
     LEFT JOIN report_recipients rr ON rr.report_id = l.report_id AND rr.user_id = ?
     WHERE l.user_id = ? OR q.author_id = ? OR p.can_read = TRUE OR r.owner_id = ? OR rr.user_id = ?
     ORDER BY l.created_at DESC`,
    [userId, userId, userId, userId, userId, userId],
  )
  return rows
}

export async function recordLog(data: {
  userId: number
  queryId?: number | null
  reportId?: number | null
  action: string
  details?: string | null
}) {
  await pool.query(
    'INSERT INTO logs (user_id, query_id, report_id, action, details) VALUES (?, ?, ?, ?, ?)',
    [
      data.userId,
      data.queryId ?? null,
      data.reportId ?? null,
      data.action,
      data.details ?? null,
    ],
  )
}
