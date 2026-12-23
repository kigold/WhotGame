import { create } from 'zustand'
import { User, Game, GameStats, Card, Player } from '@/types'
import { getProfile, setProfile, clearTokens, setTokens, getToken } from '@/services/auth'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  setAuth: (user: User | null, token: string | null) => void
  login: (tokens: { access_token: string; user: User }) => void
  logout: () => void
  loadFromStorage: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (user, token) => {
    set({ user, token, isAuthenticated: !!token, isLoading: false })
  },

  login: (tokens) => {
    setTokens({ access_token: tokens.access_token, refresh_token: '', expires_in: 3600, token_type: 'Bearer' })
    setProfile(tokens.user)
    set({
      user: tokens.user,
      token: tokens.access_token,
      isAuthenticated: true,
      isLoading: false,
    })
  },

  logout: () => {
    clearTokens()
    set({ user: null, token: null, isAuthenticated: false, isLoading: false })
  },

  loadFromStorage: () => {
    const profile = getProfile()
    const token = getToken()
    set({
      user: profile,
      token,
      isAuthenticated: !!profile && !!token,
      isLoading: false,
    })
  },
}))

interface GameState {
  currentGame: Game | null
  gameStats: GameStats | null
  cards: Card[]
  players: Player[]
  setCurrentGame: (game: Game | null) => void
  setGameStats: (stats: GameStats | null) => void
  setCards: (cards: Card[]) => void
  addCard: (card: Card) => void
  removeCard: (cardId: number) => void
  setPlayers: (players: Player[]) => void
  resetGame: () => void
}

export const useGameStore = create<GameState>((set) => ({
  currentGame: null,
  gameStats: null,
  cards: [],
  players: [],

  setCurrentGame: (game) => set({ currentGame: game }),
  setGameStats: (stats) => set({ gameStats: stats }),
  setCards: (cards) => set({ cards }),
  addCard: (card) => set((s) => ({ cards: [...s.cards, card] })),
  removeCard: (cardId) => set((s) => ({ cards: s.cards.filter((c) => c.id !== cardId) })),
  setPlayers: (players) => set({ players }),
  resetGame: () => set({ currentGame: null, gameStats: null, cards: [], players: [] }),
}))
