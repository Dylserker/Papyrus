import { apiRequest } from './api'

export interface ApiQuery {
  id: number
  category_id: number | null
  connection_id: number | null
  title: string
  source: string
  environment: string
  row_limit: number
  author_id: number
  author_name: string
  created_at: string
}

export interface ApiVersion {
  id: number
  query_id: number
  version_number: string
  sql_content: string
  status: string
  author_id: number
  author_name: string
  created_at: string
}

export interface ApiParameter {
  id: number
  query_id: number
  label: string
  field_type: string
  default_value: string | null
  use_key_code: number
  key_code: string | null
}

export function listQueries() {
  return apiRequest<{ queries: ApiQuery[] }>('/queries')
}

export function createQuery(payload: {
  categoryId?: number | null
  title: string
  source: string
  environment: string
  rowLimit?: number
  sqlContent?: string
}) {
  return apiRequest<{ query: { id: number } }>('/queries', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateQuery(
  id: number,
  payload: {
    categoryId?: number | null
    title?: string
    source?: string
    environment?: string
    rowLimit?: number
  },
) {
  return apiRequest<{ query: { id: number } }>(`/queries/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteQuery(id: number) {
  return apiRequest<void>(`/queries/${id}`, { method: 'DELETE' })
}

export function executeQuery(payload: {
  sql: string
  source: string
  rowLimit: number
  queryId?: number
}) {
  return apiRequest<{
    columns: string[]
    rows: Record<string, string | number | null>[]
    message: string
  }>('/queries/execute', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function listVersions(queryId: number) {
  return apiRequest<{ versions: ApiVersion[] }>(`/queries/${queryId}/versions`)
}

export function createVersion(
  queryId: number,
  payload: { versionNumber: string; sqlContent: string; status?: string },
) {
  return apiRequest<{ version: { id: number } }>(
    `/queries/${queryId}/versions`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
}

export function updateVersion(
  versionId: number,
  payload: { versionNumber?: string; sqlContent?: string; status?: string },
) {
  return apiRequest<{ updated: boolean }>(`/queries/versions/${versionId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteVersion(versionId: number) {
  return apiRequest<void>(`/queries/versions/${versionId}`, {
    method: 'DELETE',
  })
}

export function listParameters(queryId: number) {
  return apiRequest<{ parameters: ApiParameter[] }>(
    `/queries/${queryId}/parameters`,
  )
}

export function createParameter(
  queryId: number,
  payload: {
    label: string
    fieldType: string
    defaultValue?: string
    useKeyCode?: boolean
    keyCode?: string
  },
) {
  return apiRequest<{ parameter: { id: number } }>(
    `/queries/${queryId}/parameters`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  )
}

export function updateParameter(
  paramId: number,
  payload: {
    label?: string
    fieldType?: string
    defaultValue?: string
    useKeyCode?: boolean
    keyCode?: string
  },
) {
  return apiRequest<{ updated: boolean }>(`/queries/parameters/${paramId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteParameter(paramId: number) {
  return apiRequest<void>(`/queries/parameters/${paramId}`, {
    method: 'DELETE',
  })
}
