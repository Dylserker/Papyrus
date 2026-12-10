export type Destination = 'email' | 'directory'
export type Periodicity = 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly'
export type EndMode = 'never' | 'after' | 'date'
export type ReportFormat = 'HTML' | 'Excel' | 'CSV' | 'PDF' | 'XML'

export interface RunningReportItem {
  id: string
  name: string
  destination: string
  periodicity: string
  format: string
  nextRun: string
  status: string
  owner: string
  concernedUsers: string[]
}
