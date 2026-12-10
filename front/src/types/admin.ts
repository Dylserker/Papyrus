export type AdminTab = 'users' | 'requests' | 'reports'

export interface UserItem {
  id: string
  name: string
  email: string
  role: string
  status: string
}

export interface AdminRequestItem {
  id: string
  title: string
  source: string
  environment: string
  author: string
}

export interface AdminReportItem {
  id: string
  name: string
  destination: string
  periodicity: string
  format: string
}

export interface UserPermission {
  id: string
  name: string
  read: boolean
  write: boolean
}

export interface LogEntry {
  id: string
  user: string
  action: string
  request: string
  date: string
  time: string
  concernedUsers: string[]
}
