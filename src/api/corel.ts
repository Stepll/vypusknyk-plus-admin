import { apiFetch, apiFetchBlob } from './client'

export interface CorelFile {
  id: number
  name: string
  size: number
  templates: number
  updatedAt: string
}

export interface CorelText {
  id: number
  text: string
  /** Turned texts can't be replaced from order to order */
  canChange: boolean
}

/** In millimetres from the left top corner of the page picture */
export interface CorelBox {
  x: number
  y: number
  width: number
  height: number
}

export interface CorelObject extends CorelBox {
  id: number
  texts?: CorelText[]
}

export interface CorelPage {
  id: number
  name: string
  width: number
  height: number
  objects: CorelObject[]
  updatedAt: string
}

export interface CorelFields {
  nameObjectId?: number | null
  classObjectId?: number | null
  schoolObjectId?: number | null
}

export interface CorelTemplate extends CorelFields {
  id: number
  name: string
  fileId: number
  fileName: string
  objectIds: number[]
  /** `named` is for orders with names, otherwise for orders without them */
  products: { id: number; name: string; named: boolean }[]
  updatedAt: string
}

export interface SaveCorelTemplate extends CorelFields {
  name: string
  fileId: number
  objectIds: number[]
  productIds: number[]
}

const BASE = '/api/v1/admin/corel'

const fileForm = (file: File) => {
  const body = new FormData()
  body.append('file', file)
  return body
}

export const getCorelFiles = () => apiFetch<CorelFile[]>(`${BASE}/files`)
export const addCorelFile = (file: File) => apiFetch<CorelFile>(`${BASE}/files`, { method: 'POST', body: fileForm(file) })
/** `broken` are templates whose objects are not in the new version */
export const replaceCorelFile = (id: number, file: File) =>
  apiFetch<{ file: CorelFile; broken: string[] }>(`${BASE}/files/${id}`, { method: 'PUT', body: fileForm(file) })
export const deleteCorelFile = (id: number) => apiFetch<void>(`${BASE}/files/${id}`, { method: 'DELETE' })
export const getCorelPage = (id: number) => apiFetch<CorelPage>(`${BASE}/files/${id}`)

export const getCorelTemplates = () => apiFetch<CorelTemplate[]>(`${BASE}/templates`)
export const saveCorelTemplate = (id: number | null, data: SaveCorelTemplate) =>
  apiFetch<CorelTemplate>(`${BASE}/templates${id === null ? '' : `/${id}`}`, { method: id === null ? 'POST' : 'PUT', body: JSON.stringify(data) })
export const deleteCorelTemplate = (id: number) => apiFetch<void>(`${BASE}/templates/${id}`, { method: 'DELETE' })

/** The date makes the browser take the new picture after a change */
export const getCorelPicture = (of: 'files' | 'templates', id: number, updatedAt: string) =>
  apiFetchBlob(`${BASE}/${of}/${id}/picture?v=${encodeURIComponent(updatedAt)}`)

export const setProductCorel = (productId: number, templateId: number | null, namedTemplateId: number | null) =>
  apiFetch<void>(`${BASE}/products/${productId}`, { method: 'PUT', body: JSON.stringify({ templateId, namedTemplateId }) })

export const getCorelExample = (templateId: number) => apiFetchBlob(`${BASE}/templates/${templateId}/example`)
export const getOrderItemCorel = (orderId: number, itemId: number) => apiFetchBlob(`/api/v1/admin/orders/${orderId}/items/${itemId}/corel`)
export const getDesignCorel = (designId: number) => apiFetchBlob(`/api/v1/admin/designs/${designId}/corel`)
