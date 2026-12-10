import { apiRequest } from './api'

const TOKEN_KEY = 'papyrus_token'
const USER_KEY = 'papyrus_user'

export interface AuthUser {
  id: number
  fullName: string
  email: string
  role: 'super_admin' | 'admin' | 'user'
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setAuthSession(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function isAuthenticated(): boolean {
  return Boolean(getAuthToken())
}

export function getAuthUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

export function getCurrentUser(): string {
  return (getAuthUser()?.email ?? '').trim().toLowerCase()
}

export function isUserConcerned(
  currentUser: string,
  concernedUsers: string[],
  owner?: string,
): boolean {
  if (!currentUser) return false
  if (owner && owner.trim().toLowerCase() === currentUser) return true
  return concernedUsers.some((u) => u.trim().toLowerCase() === currentUser)
}

export async function login(email: string, password: string) {
  const data = await apiRequest<{ token: string; user: AuthUser }>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
  )
  setAuthSession(data.token, data.user)
  return data
}

export async function register(
  fullName: string,
  email: string,
  password: string,
) {
  return apiRequest<{ user: AuthUser }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ fullName, email, password }),
  })
}
