import { Game, GameStats, PlayerGameScore, Card, PlayCardRequest, ResponseModel, CreateGameRequest } from '@/types'
import { authHeaders } from '@/services/auth'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://localhost:7219'

async function request<T>(input: RequestInfo | URL, init?: RequestInit): Promise<ResponseModel<T>> {
  const res = await fetch(`${API_BASE}${input}`, {
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...init?.headers,
    },
    ...init,
  })

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    throw new Error(errBody?.message || `Request failed: ${res.status}`)
  }

  return res.json()
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
}

export const authApi = {
  signup: (payload: { firstname: string; lastname: string; email: string; password: string; avatar?: string }) =>
    api.post<{ id: number; email: string }>('/api/Authorization/CreateUser', payload),
  login: (payload: { email: string; password: string }) => {
    const form = new URLSearchParams()
    form.append('grant_type', 'password')
    form.append('username', payload.email)
    form.append('password', payload.password)
    return fetch(`${API_BASE}/connect/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    }).then(async (res) => {
      if (!res.ok) throw new Error('Invalid email or password')
      return res.json() as Promise<{ access_token: string; refresh_token: string; expires_in: number; token_type: string; sub?: string; name?: string; username?: string; avatar?: string }>
    })
  },
}

export const gameApi = {
  getGames: () => api.get<Game[]>('/api/game/getgames'),
  getAvailableGame: () => api.get<Game>('/api/game/getavailablegame'),
  getMyActiveGame: () => api.get<Game>('/api/game/getmyactivegame'),
  getGameStats: (gameId: number) => api.get<GameStats>(`/api/game/getgamestats/${gameId}`),
  getLeaderBoard: (gameId: number) =>
    api.get<PlayerGameScore[]>(`/api/game/getgameleaderboard/${gameId}`),
  joinGame: () => api.post<Game>('/api/game/joingame'),
  createGame: (payload: CreateGameRequest) => api.post<Game>('/api/game/creategame', payload),
  playCard: (payload: PlayCardRequest) => api.post('/api/game/playcard', payload),
  pickCards: (gameId: number) => api.post<Card[]>(`/api/game/pickcards/${gameId}`),
}
