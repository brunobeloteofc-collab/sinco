const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '')
export type SinCoUser = { id: string; email: string; displayName: string; createdAt: string }
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init, credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}))
    throw new Error(payload.error || 'Não foi possível concluir a solicitação.')
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
export const sincoApi = {
  register: (data: { email: string; password: string; displayName: string; acceptedTerms: true }) =>
    request<{ user: SinCoUser }>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    request<{ user: SinCoUser }>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request<{ user: SinCoUser }>('/auth/me'),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),
}
