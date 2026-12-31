import { apiFetch } from './client'

const BASE = '/api/v1/admin/auth/telegram'

/** isAvailable is false until the bot is set up on the server. */
export interface TelegramConnection { isAvailable: boolean; isConnected: boolean; name?: string; username?: string }

export const getTelegram = () => apiFetch<TelegramConnection>(BASE)
/** The link works once and for 10 minutes. */
export const createTelegramLink = (password: string) =>
  apiFetch<{ url: string }>(BASE, { method: 'POST', body: JSON.stringify({ password }) })
export const disconnectTelegram = () => apiFetch<void>(BASE, { method: 'DELETE' })
