import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { pool } from '../config/database.js'
import { env } from '../config/env.js'
import type { JwtUserPayload, UserRole, UserRow } from '../types/index.js'
import { AppError } from '../utils/AppError.js'

interface UserDbRow extends UserRow, RowDataPacket {}

export async function registerUser(
  fullName: string,
  email: string,
  password: string,
) {
  const normalizedEmail = email.trim().toLowerCase()
  const [existing] = await pool.query<UserDbRow[]>(
    'SELECT id FROM users WHERE email = ?',
    [normalizedEmail],
  )
  if (existing.length > 0) {
    throw new AppError('Un compte existe déjà avec cet email.', 409)
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO users (full_name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)',
    [fullName.trim(), normalizedEmail, passwordHash, 'user', 'active'],
  )

  return {
    id: result.insertId,
    fullName: fullName.trim(),
    email: normalizedEmail,
    role: 'user' as UserRole,
  }
}

export async function loginUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase()
  const [rows] = await pool.query<UserDbRow[]>(
    'SELECT id, full_name, email, password_hash, role, status FROM users WHERE email = ?',
    [normalizedEmail],
  )

  const user = rows[0]
  if (!user) {
    throw new AppError('Identifiants invalides.', 401)
  }

  if (user.status !== 'active') {
    throw new AppError('Ce compte est désactivé.', 403)
  }

  const isValid = await bcrypt.compare(password, user.password_hash)
  if (!isValid) {
    throw new AppError('Identifiants invalides.', 401)
  }

  const payload: JwtUserPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  }

  const signOptions: jwt.SignOptions = {
    expiresIn: env.jwtExpiresIn as NonNullable<jwt.SignOptions['expiresIn']>,
  }

  const token = jwt.sign(payload, env.jwtSecret, signOptions)

  return {
    token,
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
    },
  }
}

export async function getProfile(userId: number) {
  const [rows] = await pool.query<UserDbRow[]>(
    'SELECT id, full_name, email, role, status, created_at FROM users WHERE id = ?',
    [userId],
  )
  const user = rows[0]
  if (!user) {
    throw new AppError('Utilisateur introuvable.', 404)
  }
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    status: user.status,
  }
}
