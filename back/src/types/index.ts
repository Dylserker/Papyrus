import type { Request } from 'express'

export type UserRole = 'super_admin' | 'admin' | 'user'
export type UserStatus = 'active' | 'inactive'

export interface JwtUserPayload {
  userId: number
  email: string
  role: UserRole
}

export interface AuthRequest extends Request {
  user?: JwtUserPayload
}

export interface UserRow {
  id: number
  full_name: string
  email: string
  password_hash: string
  role: UserRole
  status: UserStatus
  created_at: Date
}
