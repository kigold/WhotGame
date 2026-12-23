import { Card } from '@/types'
import { CardComponent } from '@/components/ui/Card'

interface CardHandProps {
  cards: Card[]
  onCardClick: (card: Card) => void
  selectedCard: Card | null
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function CardHand({ cards, onCardClick, selectedCard, disabled = false, size = 'md' }: CardHandProps) {
  return (
    <div className="flex flex-wrap gap-3 justify-center pb-4">
      {cards.map((card, index) => (
        <CardComponent
          key={card.id}
          card={card}
          onClick={() => onCardClick(card)}
          selected={selectedCard?.id === card.id}
          disabled={disabled}
          size={size}
          style={{ transitionDelay: `${index * 0.08}s` }}
        />
      ))}
    </div>
  )
}
