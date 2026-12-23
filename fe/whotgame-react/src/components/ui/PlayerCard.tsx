import { Player } from '@/types'
import { cn } from '@/lib/utils'

interface PlayerCardProps {
  player: Player
  isCurrent: boolean
  cardCount: number
  isWinner?: boolean
}

export function PlayerCard({ player, isCurrent, cardCount, isWinner = false }: PlayerCardProps) {
  return (
    <div className={cn(
      'flex flex-col items-center gap-2 rounded-2xl p-4 transition-all duration-300',
      isCurrent
        ? 'bg-brand-500/20 border-2 border-brand-500 shadow-brand-500/30 animate-pulse'
        : 'bg-white/5 border border-white/10',
      isWinner && 'bg-green-500/20 border-green-500/30',
    )}>
      {isWinner && (
        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold mt-2">
          🏆
        </div>
      )}
      <img
        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(player.name)}&background=random&size=128`}
        alt={player.name}
        className="w-14 h-14 rounded-full object-cover border-2 border-white/20"
      />
      <div className="text-sm font-semibold text-white">{player.name}</div>
      <div className="text-xs text-white/60 flex items-center gap-1">
        <span className="w-2 h-2 rounded-full bg-blue-500" />
        {cardCount} cards
      </div>
    </div>
  )
}
