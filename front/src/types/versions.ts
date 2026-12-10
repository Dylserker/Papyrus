export type VersionEntityType = 'category' | 'request' | 'version'
export type FormMode = 'create' | 'edit'

export interface CategoryItem {
  id: string
  name: string
}

export interface VersionRequestItem {
  id: string
  categoryId: string
  title: string
  author: string
  date: string
  concernedUsers: string[]
}

export interface VersionItem {
  id: string
  requestId: string
  version: string
  date: string
  author: string
  sql: string
}
