export type ViewMode = 'visualisation' | 'sql' | 'debug'

export type ParameterType = 'text' | 'number' | 'decimal' | 'currency' | 'date'

export interface QueryParameter {
  id: string
  label: string
  type: ParameterType
  value: string
  useKeyCode: boolean
  keyCode: string
}

export interface QueryTabItem {
  id: string
  title: string
}

export interface QueryTab extends QueryTabItem {
  source: string
  environment: string
  sql: string
  viewMode: ViewMode
  rowLimit: string
  parameters: QueryParameter[]
}
