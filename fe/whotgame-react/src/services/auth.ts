import { User } from '@/types'

export function getToken(): string | null {
  if (typeof localStorage === 'undefined') return null
  return localStorage.getItem('token')
}

export function setTokens(tokens: { access_token: string; refresh_token: string; expires_in: number; token_type: string }) {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem('token', tokens.access_token)
  localStorage.setItem('refresh_token', tokens.refresh_token)
  const expiry = new Date(Date.now() + tokens.expires_in * 1000).toISOString()
  localStorage.setItem('token_expiry', expiry)
}

export function clearTokens() {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem('token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('token_expiry')
  localStorage.removeItem('profile')
}

export function getProfile(): User | null {
  if (typeof localStorage === 'undefined') return null
  const raw = localStorage.getItem('profile')
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

export function setProfile(profile: User) {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem('profile', JSON.stringify(profile))
}

export function isTokenExpired(): boolean {
  const expiry = localStorage.getItem('token_expiry')
  if (!expiry) return true
  return Date.now() > Date.parse(expiry)
}

export function authHeaders(): HeadersInit {
  const token = getToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}
