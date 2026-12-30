import { apiFetch } from './client'
import type { StatusFlags } from '../constants/productStatus'
import type { AdminProduct, PagedResponse, ProductNeighbors } from './types'

export interface ProductFilter {
  /** Leaves only the hidden products or only the active ones */
  hidden?: boolean | null
  /** Looks in ID, SKU and name */
  search?: string
  withRemoved?: boolean
}

const filterParams = ({ hidden = null, search = '', withRemoved = false }: ProductFilter) => {
  const params = new URLSearchParams()
  if (hidden !== null) params.set('hidden', String(hidden))
  if (search) params.set('search', search)
  if (withRemoved) params.set('withRemoved', 'true')
  return params
}

export const getProducts = (page = 1, pageSize = 20, filter: ProductFilter = {}) => {
  const params = filterParams(filter)
  params.set('page', String(page))
  params.set('pageSize', String(pageSize))
  return apiFetch<PagedResponse<AdminProduct>>(`/api/v1/admin/products?${params}`)
}

/** The products before and after this one in the list with the same filter */
export const getProductNeighbors = (id: number, filter: ProductFilter = {}) =>
  apiFetch<ProductNeighbors>(`/api/v1/admin/products/${id}/neighbors?${filterParams(filter)}`)

export const getProduct = (id: number) =>
  apiFetch<AdminProduct>(`/api/v1/admin/products/${id}`)

/** Answers how many products changed: those with this status already are not counted */
export const setProductsStatus = (ids: number[], status: StatusFlags) =>
  apiFetch<{ changed: number }>('/api/v1/admin/products/status', {
    method: 'PATCH',
    body: JSON.stringify({ ids, ...status }),
  })
