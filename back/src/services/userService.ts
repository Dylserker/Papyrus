import bcrypt from 'bcryptjs'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database.js'
import type { UserRole, UserStatus } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

interface PublicUserRow extends RowDataPacket {
  id: number
  full_name: string
  email: string
  role: UserRole
  status: UserStatus
  created_at: Date
}

export async function listUsers() {
  const [rows] = await pool.query<PublicUserRow[]>(
    'SELECT id, full_name, email, role, status, created_at FROM users ORDER BY id DESC',
  )
  return rows
}

export async function createUser(data: {
  fullName: string
  email: string
  password: string
  role: UserRole
  status: UserStatus
}) {
  const normalizedEmail = data.email.trim().toLowerCase()
  const [existing] = await pool.query<PublicUserRow[]>(
    'SELECT id FROM users WHERE email = ?',
    [normalizedEmail],
  )
  if (existing.length > 0) {
    throw new AppError('Email déjà utilisé.', 409)
  }

  const passwordHash = await bcrypt.hash(data.password, 10)
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO users (full_name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
    [data.fullName.trim(), normalizedEmail, passwordHash, data.role, data.status],
  )

  return {
    id: result.insertId,
    full_name: data.fullName.trim(),
    email: normalizedEmail,
    role: data.role,
    status: data.status,
  }
}

export async function updateUser(
  id: number,
  data: {
    fullName?: string
    email?: string
    role?: UserRole
    status?: UserStatus
  },
) {
  const [rows] = await pool.query<PublicUserRow[]>(
    'SELECT id, full_name, email, role, status FROM users WHERE id = ?',
    [id],
  )
  const existing = rows[0]
  if (!existing) {
    throw new AppError('Utilisateur introuvable.', 404)
  }

  const fullName = data.fullName?.trim() || existing.full_name
  const email = data.email?.trim().toLowerCase() || existing.email
  const role = data.role ?? existing.role
  const status = data.status ?? existing.status

  await pool.query(
    'UPDATE users SET full_name = ?, email = ?, role = ?, status = ? WHERE id = ?',
    [fullName, email, role, status, id],
  )

  return { id, full_name: fullName, email, role, status }
}

export async function deleteUser(id: number) {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM users WHERE id = ?',
    [id],
  )
  if (result.affectedRows === 0) {
    throw new AppError('Utilisateur introuvable.', 404)
  }
}
