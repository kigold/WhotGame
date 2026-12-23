import { Card } from '@/types'
import { cn } from '@/lib/utils'

const COLOR_MAP: Record<string, string> = {
  Red: 'bg-red-500',
  Blue: 'bg-blue-500',
  Green: 'bg-green-500',
  Yellow: 'bg-yellow-500',
}

interface CardSlotProps {
  card: Card | null
}

export function CardSlot({ card }: CardSlotProps) {
  if (!card) {
    return (
      <div className="w-20 h-28 rounded-2xl border-2 border-white/20 dashed bg-white/5 flex items-center justify-center">
        <div className="text-white/30 text-xs">—</div>
      </div>
    )
  }

  const colorClass = card.color ? COLOR_MAP[card.color] || 'bg-gray-500' : 'bg-gradient-to-br from-purple-500 to-fuchsia-600'

  return (
    <div className={cn('w-20 h-28 rounded-2xl shadow-lg flex flex-col items-center justify-center text-white font-bold', colorClass)}>
      <div className="text-2xl">{card.name.toLowerCase() === 'joker' ? '🃏' : '◆'}</div>
      <div className="text-sm mt-1">{card.name}</div>
    </div>
  )
}
