import { apiRequest } from './api'

export interface ApiCategory {
  id: number
  name: string
}

export function listCategories() {
  return apiRequest<{ categories: ApiCategory[] }>('/categories')
}

export function createCategory(name: string) {
  return apiRequest<{ category: ApiCategory }>('/categories', {
    method: 'POST',
    body: JSON.stringify({ name }),
  })
}

export function updateCategory(id: number, name: string) {
  return apiRequest<{ category: ApiCategory }>(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name }),
  })
}

export function deleteCategory(id: number) {
  return apiRequest<void>(`/categories/${id}`, { method: 'DELETE' })
}
