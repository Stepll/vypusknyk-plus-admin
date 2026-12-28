export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5272'

export const LOGIN_PATH = '/api/v1/admin/auth/login'

async function request(path: string, options?: RequestInit): Promise<Response> {
  const token = localStorage.getItem('admin_token')

  const isFormData = options?.body instanceof FormData
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options?.headers as Record<string, string>),
  }

  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })

  // On the sign-in page a 401 is a wrong password or code, not an ended session
  if (res.status === 401 && path !== LOGIN_PATH) {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_info')
    window.location.href = '/login'
    throw new Error('Unauthorized')
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null) as { message?: string; errors?: Record<string, string[]> } | null
    throw new Error(body?.message || Object.values(body?.errors ?? {})[0]?.[0] || `${res.status} ${res.statusText}`)
  }

  return res
}

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await request(path, options)
  if (res.status === 204) return undefined as T
  return res.json()
}

export async function apiFetchBlob(path: string): Promise<Blob> {
  return (await request(path)).blob()
}
