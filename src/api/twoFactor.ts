import { apiFetch } from './client'

const BASE = '/api/v1/admin/auth/two-factor'
const post = <T>(path: string, body: { password?: string; code?: string }) =>
  apiFetch<T>(`${BASE}/${path}`, { method: 'POST', body: JSON.stringify(body) })

export interface TwoFactorStatus { isEnabled: boolean; recoveryCodesLeft: number }
export interface TwoFactorSetup { secret: string; uri: string }

export const getTwoFactor = () => apiFetch<TwoFactorStatus>(BASE)
export const setupTwoFactor = (password: string) => post<TwoFactorSetup>('setup', { password })
export const enableTwoFactor = (code: string) => post<{ codes: string[] }>('enable', { code })
export const disableTwoFactor = (password: string, code: string) => post<void>('disable', { password, code })

export const resetTwoFactor = (adminId: number) =>
  apiFetch<void>(`/api/v1/admin/admins/${adminId}/two-factor`, { method: 'DELETE' })
