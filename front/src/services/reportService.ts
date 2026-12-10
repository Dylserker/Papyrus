import { apiRequest } from './api'

export interface ApiReport {
  id: number
  query_id: number | null
  name: string
  destination: string
  periodicity: string
  format: string
  status: string
  next_run: string | null
  owner_id: number
  created_at: string
}

export function listReports() {
  return apiRequest<{ reports: ApiReport[] }>('/reports')
}

export function listRunningReports() {
  return apiRequest<{ reports: ApiReport[] }>('/reports/running')
}

export function createReport(payload: {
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
}) {
  return apiRequest<{ report: { id: number } }>('/reports', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateReport(
  id: number,
  payload: {
    name?: string
    destination?: string
    periodicity?: string
    format?: string
  },
) {
  return apiRequest<{ updated: boolean }>(`/reports/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function stopReport(id: number) {
  return apiRequest<{ stopped: boolean }>(`/reports/${id}/stop`, {
    method: 'PATCH',
  })
}

export function deleteReport(id: number) {
  return apiRequest<void>(`/reports/${id}`, { method: 'DELETE' })
}
