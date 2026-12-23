import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store'
import { useGameStore } from '@/store'
import { gameApi } from '@/services/api'
import { hubClient } from '@/services/hub'
import { toast } from 'react-hot-toast'
import { Card } from '@/types'
import { CardHand } from '@/components/ui/CardHand'
import { PlayerCard } from '@/components/ui/PlayerCard'
import { GameLog } from '@/components/ui/GameLog'
import { Leaderboard } from '@/components/ui/Leaderboard'
import { Deck } from '@/components/ui/Deck'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { cn } from '@/lib/utils'
import { Timer, SkipForward, ArrowLeft, Users, Circle, Square, Triangle, Star, Cross } from 'lucide-react'

export default function Game() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuthStore()
  const { cards, addCard, removeCard, setPlayers, setGameStats } = useGameStore()
  const navigate = useNavigate()
  const [stats, setStats] = useState<any>(null)
  const [selectedCard, setSelectedCard] = useState<Card | null>(null)
  const [jokerOptions, setJokerOptions] = useState<Card | null>(null)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [timeLeft, setTimeLeft] = useState(60)
  const [graceWarned, setGraceWarned] = useState(false)
  const timerRef = useRef<number | null>(null)

  const SHAPE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
    Circle,
    Square,
    Triangle,
    Star,
    Cross,
  }

  const gameId = parseInt(id || '0', 10)
  const isMyTurn = stats && stats.currentPlayerId && user && stats.currentPlayerId === user.id

  useEffect(() => {
    loadGame()
    connectHub()
    return () => {
      hubClient.stop()
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [gameId])

  async function loadGame() {
    setIsLoading(true)
    try {
      const res = await gameApi.getGameStats(gameId)
      const s = res.payload
      setStats(s)
      setGameStats(s)
      if (s?.players) setPlayers(s.players)
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load game')
    } finally {
      setIsLoading(false)
    }
  }

  function connectHub() {
    hubClient.connect()
    hubClient.on('StartGame', () => {
      setIsLoading(false)
      startTimer()
    })
    hubClient.on('CardPlayed', (card: Card) => {
      setStats((prev: any) => ({ ...prev, lastPlayedCard: card }))
      startTimer()
    })
    hubClient.on('UpdateTurn', (player: any) => {
      setStats((prev: any) => ({
        ...prev,
        currentPlayerId: player.id,
        currentPlayerName: player.name,
      }))
      startTimer()
    })
    hubClient.on('ReceivedCards', (newCards: Card[]) => {
      newCards.forEach((c) => addCard(c))
      toast('You received cards!')
    })
    hubClient.on('EndGame', () => {
      setTimerRunning(false)
      if (timerRef.current) clearInterval(timerRef.current)
      toast.success('Game ended!')
    })
    hubClient.on('AbortGame', () => {
      toast.error('Game aborted')
      navigate('/lobby')
    })
  }

  function startTimer() {
    if (timerRef.current) clearInterval(timerRef.current)
    setTimeLeft(60)
    setGraceWarned(false)
    if (isMyTurn) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            // Time expired: auto-pick a card so the game doesn't stall
            void pickCard()
            return 0
          }
          if (t === 10 && !graceWarned) {
            setGraceWarned(true)
            toast('10 seconds left!', { icon: '⏰' })
          }
          return t - 1
        })
      }, 1000)
    }
  }

  function setTimerRunning(v: boolean) {
    // kept for hub callback compatibility
    void v
  }

  function handleCardClick(card: Card) {
    if (!isMyTurn) {
      toast.error("It's not your turn")
      return
    }
    if (card.name.toLowerCase() === 'joker' && (!card.color || !card.shape)) {
      setJokerOptions(card)
      return
    }
    setSelectedCard(card)
  }

  async function playSelected() {
    if (!selectedCard || !isMyTurn) return
    const payload = {
      gameId,
      cardId: selectedCard.id,
      cardColor: jokerOptions ? jokerOptions.color : selectedCard.color,
      cardShape: jokerOptions ? jokerOptions.shape : selectedCard.shape,
    }

    setIsLoading(true)
    try {
      await gameApi.playCard(payload)
      removeCard(selectedCard.id)
      setSelectedCard(null)
      setJokerOptions(null)
    } catch (err: any) {
      toast.error(err?.message || err?.error?.message || 'Failed to play card')
    } finally {
      setIsLoading(false)
    }
  }

  async function pickCard() {
    setIsLoading(true)
    try {
      const res = await gameApi.pickCards(gameId)
      const newCards = res.payload || []
      newCards.forEach((c) => addCard(c))
      toast.success(`Picked ${newCards.length} card(s)`)
    } catch (err: any) {
      toast.error(err?.message || err?.error?.message || 'Failed to pick card')
    } finally {
      setIsLoading(false)
    }
  }

  const canPlay = isMyTurn && !!selectedCard && !jokerOptions

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4 md:p-8">
      <nav className="flex items-center justify-between mb-6">
        <Button variant="outline" onClick={() => navigate('/lobby')}>
          <ArrowLeft className="w-4 h-4" /> Back to lobby
        </Button>
        <div className="flex items-center gap-2 text-xs text-white/50">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span>Live game</span>
        </div>
      </nav>

      {showLeaderboard && (
        <Modal isOpen={showLeaderboard} onClose={() => setShowLeaderboard(false)}>
          <Leaderboard scores={stats?.playersScores || []} />
        </Modal>
      )}

      {jokerOptions && (
        <Modal isOpen={!!jokerOptions} onClose={() => setJokerOptions(null)}>
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white">Choose Joker Color & Shape</h3>
            <div className="grid grid-cols-2 gap-2">
              {['Red', 'Blue', 'Green', 'Yellow'].map((color) => (
                <button
                  key={color}
                  onClick={() => setJokerOptions({ ...jokerOptions!, color } as Card)}
                  className={cn(
                    'p-3 rounded-xl border transition-colors',
                    jokerOptions?.color === color ? 'border-brand-500 bg-brand-500/20' : 'border-white/10 hover:bg-white/10',
                  )}
                >
                  {color}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['Circle', 'Square', 'Triangle', 'Star', 'Cross'].map((shape) => {
                const Icon = SHAPE_ICONS[shape];
                return (
                  <button
                    key={shape}
                    onClick={() => setJokerOptions({ ...jokerOptions!, shape } as Card)}
                    className={cn(
                      'p-3 rounded-xl border transition-colors flex items-center justify-center',
                      jokerOptions?.shape === shape ? 'border-brand-500 bg-brand-500/20' : 'border-white/10 hover:bg-white/10',
                    )}
                  >
                    <Icon className={cn('w-5 h-5', jokerOptions?.shape === shape ? 'text-white' : 'text-white/60')} />
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end">
              <Button onClick={playSelected} disabled={!jokerOptions?.color || !jokerOptions?.shape}>
                Confirm
              </Button>
            </div>
          </div>
        </Modal>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          <div className="glass-panel rounded-3xl p-5">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Users className="w-4 h-4" /> Players
            </h3>
            <div className="space-y-3">
              {(stats?.players || []).map((p: any) => (
                <PlayerCard
                  key={p.id}
                  player={{ id: p.id, name: p.name, status: '', avatar: p.avatar || '' }}
                  isCurrent={p.id === stats.currentPlayerId}
                  cardCount={p.cardCount || 0}
                  isWinner={stats.status === 'Ended' && p.id === stats.winnerId}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="glass-panel rounded-3xl p-6 mb-4 w-full max-w-md mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Badge variant="info">{stats?.status || 'Waiting'}</Badge>
                {stats?.isTurnReversed && (
                  <Badge variant="warning">
                    Reverse
                  </Badge>
                )}
              </div>
              <div className="text-right">
                <div className={cn(
                  'font-bold text-lg flex items-center gap-1',
                  timeLeft <= 10 && isMyTurn ? 'text-red-400 animate-pulse' : 'text-white'
                )}>
                  <Timer className="w-4 h-4" /> {timeLeft}s
                </div>
                <div className="text-xs text-white/50">Time left</div>
              </div>
            </div>

            <div className="flex items-center justify-between mb-6">
              <Deck count={stats?.marketCount || 0} topCard={stats?.lastPlayedCard || null} />
              <div className="text-white/40 text-xs font-mono">
                {stats?.pick2Count > 0 && <span className="text-red-400">Pick 2 ×{stats.pick2Count}</span>}
                {stats?.pick4Count > 0 && (
                  <span className="text-pink-500 ml-2">Pick 4 ×{stats.pick4Count}</span>
                )}
              </div>
            </div>

            <div className="text-center">
              <div className="text-xs text-white/50 uppercase tracking-wider mb-2">Current turn</div>
              <div className="flex items-center justify-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-full bg-brand-500 flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-brand-500/40">
                  {stats?.currentPlayerName?.charAt(0) || '?'}
                </div>
                <div className="text-white font-medium">{stats?.currentPlayerName || '—'}</div>
                {isMyTurn && <span className="text-green-400 text-xs font-medium ml-1">Your turn</span>}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <Button variant="outline" onClick={pickCard} disabled={!isMyTurn || isLoading} className="flex-1">
                <SkipForward className="w-4 h-4 mr-2" /> Pick Card
              </Button>
              <Button onClick={playSelected} disabled={!canPlay || isLoading} className="flex-1 ml-3">
                Play Card
              </Button>
            </div>
          </div>

          {stats?.status === 'Ended' && (
            <div className="glass-panel rounded-3xl p-6 mt-4 flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center text-4xl">
                🏆
              </div>
              <h2 className="text-2xl font-bold text-white">Game Over</h2>
              <p className="text-white/70 text-sm">
                Winner: <span className="text-white font-bold">{stats?.winnerName || '—'}</span>
              </p>
              <Button onClick={() => setShowLeaderboard(true)}>View Leaderboard</Button>
              <Button variant="outline" onClick={() => navigate('/lobby')} className="mt-2">
                Back to Lobby
              </Button>
            </div>
          )}
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="glass-panel rounded-3xl p-5">
            <h3 className="text-white font-semibold mb-4">Your Hand ({cards.length})</h3>
            <CardHand cards={cards} onCardClick={handleCardClick} selectedCard={selectedCard} disabled={!isMyTurn} />
          </div>

          <div className="glass-panel rounded-3xl p-5 flex-1 min-h-[200px]">
            <h3 className="text-white font-semibold mb-3">Game Log</h3>
            <GameLog logs={stats?.gameLog || []} />
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  )
}
