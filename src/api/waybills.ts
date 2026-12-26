import { apiFetch, apiFetchBlob } from './client'

export interface Waybill {
  number: string
  deliveryCost: number
  senderPays: boolean
  afterpayment: number
  estimatedDelivery: string | null
  statusCode: number
  status: string
  statusUpdatedAt: string | null
  customerNotifiedAt?: string | null
  createdAt: string
}

export interface CreateWaybillRequest {
  lastName: string
  firstName: string
  middleName?: string
  phone: string
  cityRef: string
  warehouseRef: string
  city: string
  warehouse: string
  weight: number
  length: number
  width: number
  height: number
  /** The shop pays for delivery instead of the buyer */
  senderPays: boolean
  afterpayment: number
  declaredValue: number
  description: string
}

export interface NovaPoshtaCity { ref: string; name: string }
export interface NovaPoshtaWarehouse { ref: string; cityRef: string; name: string }
export interface NovaPoshtaSender { ref: string; name: string; contactRef: string; contactName: string; phone: string }

const path = (orderId: number) => `/api/v1/admin/orders/${orderId}/waybill`

export const createWaybill = (orderId: number, data: CreateWaybillRequest) =>
  apiFetch<Waybill>(path(orderId), { method: 'POST', body: JSON.stringify(data) })

export const deleteWaybill = (orderId: number) => apiFetch<void>(path(orderId), { method: 'DELETE' })

export const refreshWaybill = (orderId: number) => apiFetch<Waybill>(`${path(orderId)}/refresh`, { method: 'POST' })

export const getWaybillLabel = (orderId: number) => apiFetchBlob(`${path(orderId)}/label`)

export const searchCities = (search: string) =>
  apiFetch<NovaPoshtaCity[]>(`/api/v1/nova-poshta/cities?search=${encodeURIComponent(search)}`)

export const searchWarehouses = (settlementRef: string, search: string) =>
  apiFetch<NovaPoshtaWarehouse[]>(`/api/v1/nova-poshta/cities/${settlementRef}/warehouses?search=${encodeURIComponent(search)}`)

export const getSenders = () => apiFetch<NovaPoshtaSender[]>('/api/v1/admin/nova-poshta/senders')
