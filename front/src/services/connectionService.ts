import { apiRequest } from './api'

export interface ApiConnection {
  id: number
  name: string
  db_type: string
  host: string
  port: number
  database_name: string
  username: string | null
  environment: string
}

export function listConnections() {
  return apiRequest<{ connections: ApiConnection[] }>('/connections')
}

export function createConnection(payload: {
  name: string
  dbType: string
  host: string
  port: number
  databaseName: string
  username?: string
  password?: string
  environment?: string
}) {
  return apiRequest<{ connection: ApiConnection }>('/connections', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function deleteConnection(id: number) {
  return apiRequest<void>(`/connections/${id}`, { method: 'DELETE' })
}
