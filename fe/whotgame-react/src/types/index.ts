export interface Card {
  id: number
  name: string
  value: number
  isSpecial: boolean
  color: string | null
  shape: string | null
}

export interface Player {
  id: number
  name: string
  status: string
  avatar: string
}

export interface Game {
  id: number
  name: string
  dateCreated: string
  status: string
  playerIds: number[]
  creatorId: number
  isPrivate?: boolean
}

export interface GameStats {
  id: number
  status: string
  pick2Count: number
  pick4Count: number
  isTurnReversed: boolean
  marketCount: number
  lastPlayerId: number
  lastPlayerName: string
  currentPlayerId: number
  currentPlayerName: string
  lastPlayedCard: Card | null
  players: Player[]
  gameLog: GameLogEntry[]
  playersScores?: PlayerGameScore[]
  winnerId?: number
}

export interface GameLogEntry {
  id: number
  message: string
  color: string | null
}

export interface PlayerGameScore {
  player: Player
  totalCardsValue: number
  isWinner: boolean
}

export interface PlayCardRequest {
  gameId: number
  cardId: number
  cardColor: string | null
  cardShape: string | null
}

export interface CardOptionRequest {
  color: string
  shape: string
}

export interface User {
  id: number
  name: string
  username: string
  avatar: string
  email?: string
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: string
}

export interface ResponseModel<T> {
  totalCount: number
  code: string
  errors: string[]
  description: string
  payload: T
  hasError: boolean
}

export interface LoginRequest {
  email: string
  password: string
}

export interface SignupRequest {
  firstname: string
  lastname: string
  email: string
  password: string
}

export interface CreateGameRequest {
  playerIds: number[]
  isPrivate: boolean
  cardCount: number
}

export interface UpdateGameStatus {
  status: string
}
