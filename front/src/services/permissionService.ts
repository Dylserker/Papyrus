import { apiRequest } from './api'

export interface ApiPermission {
  id: number
  query_id: number
  user_id: number
  full_name: string
  email: string
  can_read: number
  can_write: number
}

export function listPermissions(queryId: number) {
  return apiRequest<{ permissions: ApiPermission[] }>(
    `/permissions/${queryId}`,
  )
}

export function savePermissions(
  queryId: number,
  permissions: { userId: number; canRead: boolean; canWrite: boolean }[],
) {
  return apiRequest<{ saved: boolean }>(`/permissions/${queryId}`, {
    method: 'PUT',
    body: JSON.stringify({ permissions }),
  })
}
