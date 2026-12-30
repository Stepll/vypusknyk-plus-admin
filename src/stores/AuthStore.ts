import { makeAutoObservable, runInAction } from 'mobx'
import { login, type AdminAuthResponse } from '../api/auth'

const TOKEN_KEY = 'admin_token'
const ADMIN_KEY = 'admin_info'

class AuthStore {
  token: string | null = localStorage.getItem(TOKEN_KEY)
  admin: Omit<AdminAuthResponse, 'token'> | null = (() => {
    const raw = localStorage.getItem(ADMIN_KEY)
    return raw ? JSON.parse(raw) : null
  })()
  loading = false
  error: string | null = null

  constructor() {
    makeAutoObservable(this)
  }

  get isAuthenticated() {
    return !!this.token
  }

  get isSuperAdmin() {
    return this.admin?.isSuperAdmin ?? false
  }

  get allowedPages() {
    return this.admin?.role?.pages ?? []
  }

  canOpen(pageKey: string) {
    return this.isSuperAdmin || this.allowedPages.includes(pageKey)
  }

  /** 'code' when the password is right and the code of the second factor is needed */
  async login(email: string, password: string, code?: string): Promise<'ok' | 'code'> {
    this.loading = true
    this.error = null
    try {
      const res = await login(email, password, code)
      if (res.twoFactorRequired) return 'code'
      runInAction(() => {
        this.token = res.token
        this.admin = { id: res.id, email: res.email, fullName: res.fullName, isSuperAdmin: res.isSuperAdmin, role: res.role }
        localStorage.setItem(TOKEN_KEY, res.token)
        localStorage.setItem(ADMIN_KEY, JSON.stringify(this.admin))
      })
      return 'ok'
    } catch (e) {
      runInAction(() => { this.error = (e as Error).message })
      throw e
    } finally {
      runInAction(() => { this.loading = false })
    }
  }

  /** The admin changed their own name or e-mail */
  updateInfo(info: { fullName: string; email: string }) {
    if (!this.admin) return
    this.admin = { ...this.admin, ...info }
    localStorage.setItem(ADMIN_KEY, JSON.stringify(this.admin))
  }

  logout() {
    this.token = null
    this.admin = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(ADMIN_KEY)
  }
}

export const authStore = new AuthStore()
