import { apiFetch, apiFetchBlob } from './client'
import type { AdminProductDetail } from './types'

export type Cell = string | number | boolean | null

export interface ImportSheet {
  name: string
  rows: Cell[][]
}

export type ImportStatus = 'new' | 'changed' | 'same' | 'error'

export interface ImportRow {
  sheet: string
  row: number
  name: string
  status: ImportStatus
  /** A new product gets it after saving */
  productId?: number
  hidden: boolean
  changes: { field: string; old: string; new: string }[]
  /** Links to download from and names of files to send */
  photos: string[]
  errors: string[]
}

export interface ImportResult {
  rows: ImportRow[]
  unknownColumns: string[]
}

export const getProductsExcel = (empty: boolean) =>
  apiFetchBlob(`/api/v1/admin/products/excel?empty=${empty}`)

/** Without `save` only tells what would change */
export const importProducts = (sheets: ImportSheet[], addUnknown: boolean, save: boolean) =>
  apiFetch<ImportResult>(`/api/v1/admin/products/import?save=${save}`, {
    method: 'POST',
    body: JSON.stringify({ sheets, addUnknown }),
  })

export const addProductImageByLink = (id: number, url: string) =>
  apiFetch<AdminProductDetail>(`/api/v1/admin/products/${id}/images/by-link`, {
    method: 'POST',
    body: JSON.stringify({ url }),
  })
