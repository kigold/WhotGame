import { motion } from 'framer-motion'
import { GameLogEntry } from '@/types'

interface GameLogProps {
  logs: GameLogEntry[]
}

export function GameLog({ logs }: GameLogProps) {
  return (
    <div className="h-full overflow-y-auto pr-2 space-y-2">
      {logs.map((log) => (
        <motion.div
          key={log.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2 text-xs"
        >
          <span
            className="w-2 h-2 rounded-full mt-2 flex-shrink-0"
            style={{ backgroundColor: log.color || 'currentColor' }}
          />
          <span className="text-white/70 leading-relaxed">{log.message}</span>
        </motion.div>
      ))}
    </div>
  )
}
