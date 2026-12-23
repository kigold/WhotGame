import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost'
  isLoading?: boolean
}

export function Button({ variant = 'primary', isLoading = false, className = '', children, ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 px-6 py-3 text-white font-semibold rounded-xl transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed'

  const variants = {
    primary: 'bg-brand-600 hover:bg-brand-500',
    outline: 'border border-white/20 hover:bg-white/10',
    ghost: 'bg-white/10 hover:bg-white/20',
  }

  return (
    <button
      className={cn(base, variants[variant], className)}
      disabled={props.disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <span className="relative flex items-center">
          <motion.span
            animate={{ rotate: 360 }}
            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full inline-block mr-2 animate-spin"
          />
        </span>
      )}
      {children}
    </button>
  )
}
