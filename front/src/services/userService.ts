import { apiRequest } from './api'

export interface ApiUser {
  id: number
  full_name: string
  email: string
  role: 'super_admin' | 'admin' | 'user'
  status: 'active' | 'inactive'
}

export function listUsers() {
  return apiRequest<{ users: ApiUser[] }>('/users')
}

export function createUser(payload: {
  fullName: string
  email: string
  password: string
  role: string
  status: string
}) {
  return apiRequest<{ user: ApiUser }>('/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateUser(
  id: number,
  payload: {
    fullName?: string
    email?: string
    role?: string
    status?: string
  },
) {
  return apiRequest<{ user: ApiUser }>(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteUser(id: number) {
  return apiRequest<void>(`/users/${id}`, { method: 'DELETE' })
}
