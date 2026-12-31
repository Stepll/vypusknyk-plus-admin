import { apiFetch } from './client'
import type { ProductAttribute, ProductAvailability } from './types'

/** A product with everything the page of prices chooses it by. The API leaves out empty fields */
export interface ProductPrice {
  id: number
  name: string
  sku?: string
  price: number
  imageUrl?: string
  categoryId: number
  categoryName: string
  subcategoryId?: number
  subcategoryName?: string
  availability: ProductAvailability
  popular: boolean
  isNew: boolean
  isDeleted: boolean
  variantGroup?: string
  attributes: ProductAttribute[]
  /** What such a ribbon costs with a name. A ribbon with exactly this price also has the price for many */
  namedPrice?: number
}

/** `was` is the price the admin saw: if it is another one by now, the server skips the product */
export interface PriceChange {
  id: number
  was: number
  price: number
}

export interface PricesBatch {
  at: string
  adminName: string
  items: PriceChange[]
}

export const getProductPrices = () => apiFetch<ProductPrice[]>('/api/v1/admin/products/prices')

export const saveProductPrices = (items: PriceChange[]) =>
  apiFetch<{ changed: number; skipped: number[] }>('/api/v1/admin/products/prices', { method: 'PATCH', body: JSON.stringify({ items }) })

/** Prices changed together lately, the newest first */
export const getPriceChanges = () => apiFetch<PricesBatch[]>('/api/v1/admin/products/prices/changes')
