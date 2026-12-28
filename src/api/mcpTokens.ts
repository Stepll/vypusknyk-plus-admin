import { API_URL, apiFetch } from './client'

const BASE = '/api/v1/admin/auth/mcp-tokens'

/** isActive is false after a change of the password or role, or after 90 days without use. */
export interface McpToken { id: number; name: string; createdAt: string; lastUsedAt?: string; isActive: boolean }

export const getMcpTokens = () => apiFetch<McpToken[]>(BASE)
export const createMcpToken = (name: string, password: string) =>
  apiFetch<{ id: number; token: string }>(BASE, { method: 'POST', body: JSON.stringify({ name, password }) })
export const revokeMcpToken = (id: number) => apiFetch<void>(`${BASE}/${id}`, { method: 'DELETE' })

/** Claude and ChatGPT accept only an address, so the token is a part of it. */
export const mcpLink = (token: string) => `${API_URL}/mcp/admin/${token}`
