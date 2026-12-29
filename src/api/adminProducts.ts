import { apiFetch } from './client'
import type { AdminProductDetail, ProductAttributeSet, SaveProductRequest } from './types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5272'

export const getAdminProduct = (id: number) =>
  apiFetch<AdminProductDetail>(`/api/v1/admin/products/${id}`)

export const getAttributeSets = () =>
  apiFetch<ProductAttributeSet[]>('/api/v1/admin/products/attribute-sets')

export const createAdminProduct = (data: SaveProductRequest) =>
  apiFetch<AdminProductDetail>('/api/v1/admin/products', {
    method: 'POST',
    body: JSON.stringify(data),
  })

export const updateAdminProduct = (id: number, data: SaveProductRequest) =>
  apiFetch<AdminProductDetail>(`/api/v1/admin/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })

export const uploadProductImage = async (id: number, file: File): Promise<AdminProductDetail> => {
  const token = localStorage.getItem('admin_token')
  const formData = new FormData()
  formData.append('image', file)

  const res = await fetch(`${API_URL}/api/v1/admin/products/${id}/images`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  })

  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}

export const deleteProductImage = (productId: number, imageId: number) =>
  apiFetch<AdminProductDetail>(`/api/v1/admin/products/${productId}/images/${imageId}`, { method: 'DELETE' })

export const setPreviewImage = (productId: number, imageId: number) =>
  apiFetch<AdminProductDetail>(`/api/v1/admin/products/${productId}/images/${imageId}/preview`, { method: 'PATCH' })
