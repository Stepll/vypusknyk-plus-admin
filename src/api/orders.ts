import { apiFetch } from './client'
import type { AdminOrder, OrderBoardColumn, OrderPayment, PagedResponse } from './types'

export const getOrders = (page = 1, pageSize = 20, status?: string, awaitingPayment = false) => {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  if (status) params.set('status', status)
  if (awaitingPayment) params.set('awaitingPayment', 'true')
  return apiFetch<PagedResponse<AdminOrder>>(`/api/v1/admin/orders?${params}`)
}

/** Columns by status; the server puts orders with a received prepayment first */
export const getOrderBoard = () => apiFetch<OrderBoardColumn[]>('/api/v1/admin/orders/board')

export const getOrder = (id: number) =>
  apiFetch<AdminOrder>(`/api/v1/admin/orders/${id}`)

export const updateOrderStatus = (id: number, status: string) =>
  apiFetch<void>(`/api/v1/admin/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

/** An empty number removes it. Saving a number also moves the order to «Відправлено» and e-mails the buyer. */
export const setTrackingNumber = (id: number, number: string) =>
  apiFetch<void>(`/api/v1/admin/orders/${id}/tracking`, { method: 'PUT', body: JSON.stringify({ number }) })

export const addOrderPayment = (id: number, data: Pick<OrderPayment, 'amount' | 'paidOn' | 'note'> & { notifyCustomer: boolean }) =>
  apiFetch<OrderPayment>(`/api/v1/admin/orders/${id}/payments`, {
    method: 'POST',
    body: JSON.stringify(data),
  })

export const deleteOrderPayment = (id: number, paymentId: number) =>
  apiFetch<void>(`/api/v1/admin/orders/${id}/payments/${paymentId}`, { method: 'DELETE' })
