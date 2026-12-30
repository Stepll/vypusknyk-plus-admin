import { apiFetch } from './client'
import type { AdminProductDetail, ProductAttributeSet, ProductPreviewRequest, SaveProductRequest } from './types'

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

/** `source` is the name of the file in the Excel table: with it the same photo is not added twice */
export const uploadProductImage = (id: number, file: File, source?: string) => {
  const body = new FormData()
  body.append('image', file)
  if (source) body.append('source', source)
  return apiFetch<AdminProductDetail>(`/api/v1/admin/products/${id}/images`, { method: 'POST', body })
}

export const deleteProductImage = (productId: number, imageId: number) =>
  apiFetch<AdminProductDetail>(`/api/v1/admin/products/${productId}/images/${imageId}`, { method: 'DELETE' })

export const setPreviewImage = (productId: number, imageId: number) =>
  apiFetch<AdminProductDetail>(`/api/v1/admin/products/${productId}/images/${imageId}/preview`, { method: 'PATCH' })

export const setProductPreview = (productId: number, data: ProductPreviewRequest) =>
  apiFetch<AdminProductDetail>(`/api/v1/admin/products/${productId}/preview`, { method: 'PUT', body: JSON.stringify(data) })

/** `productIds` are all the other products of the group. An empty list takes only this product out of it */
export const setProductVariants = (productId: number, productIds: number[]) =>
  apiFetch<AdminProductDetail>(`/api/v1/admin/products/${productId}/variants`, { method: 'PUT', body: JSON.stringify({ productIds }) })
