import { type ClassValue, clsx as _clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(_clsx(inputs))
}

export function formatCardName(name: string): string {
  const special: Record<string, string> = {
    joker: 'Joker',
    'pick-2': 'Pick 2',
    'pick-4': 'Pick 4',
    'general-market': 'General Market',
    'hold-on': 'Hold On',
    reverse: 'Reverse',
  }
  return special[name] || name
}

export function getCardColorClass(color: string | null | undefined): string {
  const map: Record<string, string> = {
    Red: 'bg-red-500',
    Blue: 'bg-blue-500',
    Green: 'bg-green-500',
    Yellow: 'bg-yellow-500',
  }
  return color ? map[color] || 'bg-gray-500' : 'bg-gradient-to-br from-purple-500 to-fuchsia-600'
}

export function getCardShapeIcon(shape: string | null | undefined) {
  const map: Record<string, string> = {
    Circle: 'Circle',
    Square: 'Square',
    Triangle: 'Triangle',
    Star: 'Star',
    Cross: 'Cross',
  }
  return map[shape || ''] || ''
}
