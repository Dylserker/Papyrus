import { clearAuthSession, getAuthToken } from './authService'

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const token = getAuthToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string> | undefined),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (response.status === 204) {
    return undefined as T
  }

  const data = (await response.json().catch(() => ({}))) as {
    error?: string
  }

  if (!response.ok) {
    if (response.status === 401 && !endpoint.startsWith('/auth/')) {
      clearAuthSession()
      window.location.href = '/login'
    }
    throw new Error(data.error ?? `Erreur API (${response.status})`)
  }

  return data as T
}
