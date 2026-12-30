import { apiFetch } from './client'
import type { AdminProduct, PagedResponse } from './types'

/** `hidden` leaves only the hidden products or only the active ones, `search` looks in ID, SKU and name */
export const getProducts = (page = 1, pageSize = 20, hidden: boolean | null = null, search = '') => {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  if (hidden !== null) params.set('hidden', String(hidden))
  if (search) params.set('search', search)
  return apiFetch<PagedResponse<AdminProduct>>(`/api/v1/admin/products?${params}`)
}

export const getProduct = (id: number) =>
  apiFetch<AdminProduct>(`/api/v1/admin/products/${id}`)

export const deleteProduct = (id: number) =>
  apiFetch<void>(`/api/v1/admin/products/${id}`, { method: 'DELETE' })

/** Answers how many products changed: those with this status already are not counted */
export const setProductsStatus = (ids: number[], isDeleted: boolean) =>
  apiFetch<{ changed: number }>('/api/v1/admin/products/status', {
    method: 'PATCH',
    body: JSON.stringify({ ids, isDeleted }),
  })
