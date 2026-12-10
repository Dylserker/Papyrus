import { apiRequest } from './api'

export interface ApiLog {
  id: number
  user_id: number
  user_name: string
  query_id: number | null
  query_title: string | null
  report_id: number | null
  action: string
  details: string | null
  created_at: string
}

export function listLogs() {
  return apiRequest<{ logs: ApiLog[] }>('/logs')
}
