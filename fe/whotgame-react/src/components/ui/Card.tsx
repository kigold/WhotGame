import { Card } from '@/types'
import { cn } from '@/lib/utils'
import { Circle, Square, Triangle, Star, Cross } from 'lucide-react'
import { motion } from 'framer-motion'

const SHAPE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Circle,
  Square,
  Triangle,
  Star,
  Cross,
}

const COLOR_MAP: Record<string, string> = {
  Red: 'bg-red-500',
  Blue: 'bg-blue-500',
  Green: 'bg-green-500',
  Yellow: 'bg-yellow-500',
}

interface CardProps {
  card: Card
  onClick?: () => void
  selected?: boolean
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  style?: React.CSSProperties
}

export function CardComponent({ card, onClick, selected = false, disabled = false, size = 'md', style }: CardProps) {
  const sizeClasses = {
    sm: 'w-16 h-22',
    md: 'w-20 h-28',
    lg: 'w-24 h-34',
  }

  const colorClass = card.color ? COLOR_MAP[card.color] || 'bg-gray-500' : 'bg-gradient-to-br from-purple-500 to-fuchsia-600'
  const isSpecial = card.isSpecial || card.name.toLowerCase() === 'joker'
  const ShapeIcon = SHAPE_ICONS[card.shape || 'Circle'] || Circle

  return (
    <motion.button
      whileHover={{ scale: 1.05, y: -4 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'relative group flex flex-col items-center justify-center rounded-2xl shadow-lg border border-white/20 transition-all duration-200',
        sizeClasses[size],
        disabled && 'opacity-50 cursor-not-allowed',
        selected && 'ring-2 ring-brand-500 ring-offset-2 scale-110 -mt-4 shadow-brand-500/20',
        isSpecial ? 'bg-white/10' : colorClass,
      )}
      style={{
        ...style,
        backgroundImage: card.color ? undefined : 'linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)',
      }}
    >
      {card.isSpecial && card.name.toLowerCase() === 'joker' && (
        <div className="absolute top-2 left-2 text-purple-200 text-xs font-bold tracking-wider">JOKER</div>
      )}
      <div className="flex items-center justify-center flex-1 mb-1">
        <ShapeIcon className={cn('text-white/90 w-5 h-5', isSpecial ? 'text-purple-200 w-6 h-6' : '')} />
      </div>
      <div className="text-center font-bold text-white text-sm">
        {card.isSpecial && card.name.toLowerCase() === 'joker' ? 'JOKER' : card.name}
      </div>
      {card.isSpecial && (
        <div className="absolute bottom-1 right-1 text-xs text-white/70 font-medium">{card.value}</div>
      )}
      {selected && (
        <div className="absolute -top-2 -right-2 w-3 h-3 bg-brand-500 rounded-full ring-2 ring-dark" />
      )}
    </motion.button>
  )
}
