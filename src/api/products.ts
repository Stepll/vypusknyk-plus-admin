import { apiFetch } from './client'
import type { AdminProduct, PagedResponse } from './types'

export const getProducts = (page = 1, pageSize = 20) => {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  return apiFetch<PagedResponse<AdminProduct>>(`/api/v1/admin/products?${params}`)
}

export const getProduct = (id: number) =>
  apiFetch<AdminProduct>(`/api/v1/admin/products/${id}`)

export const deleteProduct = (id: number) =>
  apiFetch<void>(`/api/v1/admin/products/${id}`, { method: 'DELETE' })
