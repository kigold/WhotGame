import { cn } from '@/lib/utils'

interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'info'
  children: React.ReactNode
}

export function Badge({ variant = 'default', children }: BadgeProps) {
  const variants = {
    default: 'bg-white/10 border border-white/20 text-white',
    success: 'bg-green-500/20 border border-green-500/30 text-green-400',
    warning: 'bg-yellow-500/20 border border-yellow-500/30 text-yellow-400',
    info: 'bg-brand-500/20 border border-brand-500/30 text-brand-400',
  }

  return (
    <span className={cn('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium', variants[variant])}>
      {children}
    </span>
  )
}
