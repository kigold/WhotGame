import { PlayerGameScore } from '@/types'
import { cn } from '@/lib/utils'

interface LeaderboardProps {
  scores: PlayerGameScore[]
}

export function Leaderboard({ scores }: LeaderboardProps) {
  const sorted = [...scores].sort((a, b) => a.totalCardsValue - b.totalCardsValue)

  return (
    <div className="space-y-3">
      <h3 className="text-xl font-bold text-white text-balance">Game Results</h3>
      <div className="space-y-2">
        {sorted.map((score, i) => {
          const isWinner = score.isWinner || i === 0
          return (
            <div
              key={score.player.id}
              className={cn(
                'flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all',
                isWinner
                  ? 'bg-green-500/20 border border-green-500/30 shadow-green-500/10'
                  : 'bg-white/5 border border-white/10',
              )}
            >
              <div className="flex items-center gap-3">
                {isWinner && <span className="text-xl">🏆</span>}
                <div className="flex-1">
                  <div className="font-semibold text-white">{score.player.name}</div>
                  <div className="text-xs text-white/50">{score.totalCardsValue} points</div>
                </div>
                {isWinner && <span className="text-green-400 font-bold text-sm">WINNER</span>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
