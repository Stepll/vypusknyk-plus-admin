import { apiFetch, LOGIN_PATH } from './client'
import type { RoleInfo } from './types'

export interface AdminAuthResponse {
  id: number
  email: string
  fullName: string
  isSuperAdmin: boolean
  token: string
  /** The password is right, but the code is needed; there is no token yet */
  twoFactorRequired?: boolean
  role?: RoleInfo
}

const DEVICE_KEY = 'admin_device'

/** Random ID of this browser: the server writes a letter about a sign-in from an unknown one. Survives a sign-out. */
function deviceId(): string {
  const saved = localStorage.getItem(DEVICE_KEY)
  if (saved) return saved
  const id = crypto.randomUUID()
  localStorage.setItem(DEVICE_KEY, id)
  return id
}

export const login = (email: string, password: string, code?: string) =>
  apiFetch<AdminAuthResponse>(LOGIN_PATH, {
    method: 'POST',
    body: JSON.stringify({ email, password, code, device: deviceId() }),
  })
