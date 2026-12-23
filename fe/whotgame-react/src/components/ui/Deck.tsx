import { Card } from '@/types'
import { CardComponent } from '@/components/ui/Card'

interface DeckProps {
  count: number
  onClick?: () => void
  topCard?: Card | null
}

export function Deck({ count, onClick, topCard }: DeckProps) {
  return (
    <div className="relative flex items-center justify-center h-28">
      {topCard && <CardComponent card={topCard} size="lg" disabled />}
      <div className="absolute w-20 h-28 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-white/20 shadow-lg flex items-center justify-center">
        <div className="text-white/40 text-xl font-bold">{count}</div>
      </div>
      {onClick && (
        <button
          onClick={onClick}
          className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-brand-600 hover:bg-brand-500 flex items-center justify-center text-white text-xs shadow-lg transition-colors"
          title="Draw card"
        >
          ↗
        </button>
      )}
    </div>
  )
}
