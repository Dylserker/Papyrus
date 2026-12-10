import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database.js'
import type { UserRole } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

interface ReportRow extends RowDataPacket {
  id: number
  query_id: number | null
  name: string
  destination: string
  periodicity: string
  format: string
  status: string
  next_run: Date | null
  owner_id: number
  created_at: Date
}

export async function listReportsForUser(userId: number, role: UserRole) {
  if (role === 'super_admin' || role === 'admin') {
    const [rows] = await pool.query<ReportRow[]>(
      'SELECT * FROM reports ORDER BY id DESC',
    )
    return rows
  }

  const [rows] = await pool.query<ReportRow[]>(
    `SELECT DISTINCT r.*
     FROM reports r
     LEFT JOIN report_recipients rr ON rr.report_id = r.id AND rr.user_id = ?
     WHERE r.owner_id = ? OR rr.user_id = ?
     ORDER BY r.id DESC`,
    [userId, userId, userId],
  )
  return rows
}

export async function listRunningReportsForUser(userId: number, role: UserRole) {
  if (role === 'super_admin' || role === 'admin') {
    const [rows] = await pool.query<ReportRow[]>(
      "SELECT * FROM reports WHERE status = 'running' ORDER BY id DESC",
    )
    return rows
  }

  const [rows] = await pool.query<ReportRow[]>(
    `SELECT DISTINCT r.*
     FROM reports r
     LEFT JOIN report_recipients rr ON rr.report_id = r.id AND rr.user_id = ?
     WHERE r.status = 'running' AND (r.owner_id = ? OR rr.user_id = ?)
     ORDER BY r.id DESC`,
    [userId, userId, userId],
  )
  return rows
}

export async function createReport(data: {
  queryId?: number | null
  name: string
  destination: string
  periodicity: string
  intervalValue?: number
  weekdays?: string[]
  monthlyMode?: string | null
  monthDay?: number | null
  monthOrdinal?: string | null
  monthWeekday?: string | null
  yearDay?: number | null
  yearMonth?: number | null
  executionTime?: string
  startDate?: string | null
  endMode?: string
  occurrences?: number | null
  endDate?: string | null
  format: string
  skipEmptyAttachment?: boolean
  emailTo?: string | null
  emailSubject?: string | null
  emailBody?: string | null
  directoryPath?: string | null
  ownerId: number
  recipientIds?: number[]
}) {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO reports (
      query_id, name, destination, periodicity, interval_value, weekdays,
      monthly_mode, month_day, month_ordinal, month_weekday, annual_day, annual_month,
      execution_time, start_date, end_mode, occurrences, end_date, format,
      skip_empty_attachment, email_to, email_subject, email_body, directory_path, owner_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.queryId ?? null,
      data.name.trim(),
      data.destination,
      data.periodicity,
      data.intervalValue ?? 1,
      data.weekdays ? JSON.stringify(data.weekdays) : null,
      data.monthlyMode ?? null,
      data.monthDay ?? null,
      data.monthOrdinal ?? null,
      data.monthWeekday ?? null,
      data.yearDay ?? null,
      data.yearMonth ?? null,
      data.executionTime ?? '08:00:00',
      data.startDate ?? null,
      data.endMode ?? 'never',
      data.occurrences ?? null,
      data.endDate ?? null,
      data.format,
      data.skipEmptyAttachment ? 1 : 0,
      data.emailTo ?? null,
      data.emailSubject ?? null,
      data.emailBody ?? null,
      data.directoryPath ?? null,
      data.ownerId,
    ],
  )

  const reportId = result.insertId
  if (data.recipientIds?.length) {
    for (const recipientId of data.recipientIds) {
      await pool.query(
        'INSERT IGNORE INTO report_recipients (report_id, user_id) VALUES (?, ?)',
        [reportId, recipientId],
      )
    }
  }

  await pool.query(
    "INSERT INTO report_queue (report_id, status) VALUES (?, 'pending')",
    [reportId],
  )

  return { id: reportId, ...data }
}

export async function updateReport(
  reportId: number,
  data: {
    name?: string
    destination?: string
    periodicity?: string
    format?: string
  },
) {
  const [rows] = await pool.query<ReportRow[]>(
    'SELECT id, name, destination, periodicity, format FROM reports WHERE id = ?',
    [reportId],
  )
  const existing = rows[0]
  if (!existing) {
    throw new AppError('Rapport introuvable.', 404)
  }

  await pool.query(
    'UPDATE reports SET name = ?, destination = ?, periodicity = ?, format = ? WHERE id = ?',
    [
      data.name?.trim() || existing.name,
      data.destination || existing.destination,
      data.periodicity || existing.periodicity,
      data.format || existing.format,
      reportId,
    ],
  )
}

export async function stopReport(reportId: number) {
  const [result] = await pool.query<ResultSetHeader>(
    "UPDATE reports SET status = 'stopped' WHERE id = ?",
    [reportId],
  )
  if (result.affectedRows === 0) {
    throw new AppError('Rapport introuvable.', 404)
  }
}

export async function deleteReport(reportId: number) {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM reports WHERE id = ?',
    [reportId],
  )
  if (result.affectedRows === 0) {
    throw new AppError('Rapport introuvable.', 404)
  }
}
