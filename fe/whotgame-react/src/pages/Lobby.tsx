import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Game } from '@/types'
import { gameApi } from '@/services/api'
import { hubClient } from '@/services/hub'
import { useGameStore } from '@/store'
import { toast } from 'react-hot-toast'
import { Shield, Plus, RefreshCw, Users } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Lobby() {
  const { setCurrentGame, resetGame } = useGameStore()
  const navigate = useNavigate()
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadGames()
    hubClient.connect().then(() => {
      hubClient.on('NewGame', (game: Game) => {
        setGames((prev) => [...prev, game])
        toast.success('A new game has been created!')
      })
    })
    return () => {
      hubClient.stop()
    }
  }, [])

  async function loadGames() {
    setIsLoading(true)
    try {
      const res = await gameApi.getGames()
      setGames(res.payload || [])
    } catch {
      // ignore
    } finally {
      setIsLoading(false)
    }
  }

  async function joinGame() {
    setIsLoading(true)
    try {
      const res = await gameApi.joinGame()
      const game = res.payload
      if (!game) {
        toast.error('No game available to join')
        return
      }
      setCurrentGame(game)
      resetGame()
      navigate(`/game/${game.id}`)
    } catch (err: any) {
      toast.error(err?.message || 'Failed to join game')
    } finally {
      setIsLoading(false)
    }
  }

  async function createGame() {
    setIsLoading(true)
    try {
      const res = await gameApi.createGame({
        playerIds: [],
        isPrivate: false,
        cardCount: 20,
      })
      const game = res.payload
      if (!game) return
      setCurrentGame(game)
      resetGame()
      navigate(`/game/${game.id}`)
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create game')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white text-balance">Game Lobby</h1>
          <p className="text-white/50 mt-1">
            Create or join a Whot game. {games.length} game(s) waiting.
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={createGame} isLoading={isLoading}>
            <Plus className="w-4 h-4" /> Create Game
          </Button>
          <Button variant="outline" onClick={joinGame} isLoading={isLoading}>
            <Users className="w-4 h-4" /> Join Game
          </Button>
        </div>
      </div>

      <div className="glass-panel rounded-3xl border border-white/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Available Games</h2>
          <Button variant="outline" onClick={loadGames}>
            <RefreshCw className="w-4 h-4" /> Refresh
          </Button>
        </div>

        {games.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-white/40" />
            </div>
            <h3 className="text-white font-medium mb-2">No games waiting</h3>
            <p className="text-white/50 text-sm">Be the first to create a game!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {games.map((game) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 cursor-pointer transition-colors group"
                onClick={() => {
                  setCurrentGame(game)
                  resetGame()
                  navigate(`/game/${game.id}`)
                }}
              >
                <div>
                  <div className="font-bold text-white">{game.name}</div>
                  <div className="text-xs text-white/50">{game.status}</div>
                </div>
                <div className="text-right">
                  <div className="text-white font-bold">{game.playerIds.length}</div>
                  <div className="text-xs text-white/50">players</div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
