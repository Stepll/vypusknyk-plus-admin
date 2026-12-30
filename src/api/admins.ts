import { apiFetch } from './client'
import type { AuditLogsPagedResponse } from './auditLogs'
import type { McpToken } from './mcpTokens'
import type { AdminAdminItem, AdminAdminDetail, CreateAdminRequest, PagedResponse } from './types'

export const getAdmins = (page = 1, pageSize = 20) => {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  return apiFetch<PagedResponse<AdminAdminItem>>(`/api/v1/admin/admins?${params}`)
}

export const getAdmin = (id: number) =>
  apiFetch<AdminAdminDetail>(`/api/v1/admin/admins/${id}`)

export const createAdmin = (data: CreateAdminRequest) =>
  apiFetch<AdminAdminDetail>('/api/v1/admin/admins', { method: 'POST', body: JSON.stringify(data) })

export const deleteAdmin = (id: number) =>
  apiFetch<void>(`/api/v1/admin/admins/${id}`, { method: 'DELETE' })

export const changeAdminPassword = (id: number, newPassword: string, currentPassword?: string) =>
  apiFetch<void>(`/api/v1/admin/admins/${id}/password`, {
    method: 'PATCH',
    body: JSON.stringify({ newPassword, currentPassword }),
  })

export const changeAdminRole = (id: number, roleId: number | null) =>
  apiFetch<AdminAdminDetail>(`/api/v1/admin/admins/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ roleId }),
  })

export const changeAdminInfo = (id: number, data: { fullName?: string; email?: string }) =>
  apiFetch<AdminAdminDetail>(`/api/v1/admin/admins/${id}/info`, { method: 'PATCH', body: JSON.stringify(data) })

/** failedLogins: for the last 30 days */
export interface AdminSecurityInfo {
  twoFactorEnabled: boolean
  recoveryCodesLeft: number
  devices: number
  failedLogins: number
  tokens: McpToken[]
}

/** Only for a super admin and for the admin themselves */
export const getAdminSecurity = (id: number) =>
  apiFetch<AdminSecurityInfo>(`/api/v1/admin/admins/${id}/security`)

export const revokeAssistantToken = (id: number, tokenId: number) =>
  apiFetch<void>(`/api/v1/admin/admins/${id}/assistant-tokens/${tokenId}`, { method: 'DELETE' })

export type AdminLogKind = 'actions' | 'logins' | 'account'

export const getAdminLogs = (id: number, kind: AdminLogKind, page: number, pageSize: number) =>
  apiFetch<AuditLogsPagedResponse>(`/api/v1/admin/admins/${id}/logs?kind=${kind}&page=${page}&pageSize=${pageSize}`)
