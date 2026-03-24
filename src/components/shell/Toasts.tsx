'use client'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'

const TOAST_CONFIG = {
  success: {
    icon: CheckCircle2,
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    iconColor: 'text-emerald-400',
    textColor: 'text-emerald-300',
  },
  error: {
    icon: XCircle,
    bg: 'bg-red-500/10 border-red-500/20',
    iconColor: 'text-red-400',
    textColor: 'text-red-300',
  },
  info: {
    icon: Info,
    bg: 'bg-indigo-500/10 border-indigo-500/20',
    iconColor: 'text-indigo-400',
    textColor: 'text-indigo-300',
  },
}

export function Toasts() {
  const { toasts } = useStore()

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => {
        const config = TOAST_CONFIG[t.type]
        const Icon = config.icon
        return (
          <div
            key={t.id}
            className={cn(
              'flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium shadow-xl border backdrop-blur-sm animate-in slide-in-from-right fade-in pointer-events-auto min-w-64',
              config.bg
            )}
          >
            <Icon size={16} className={cn('shrink-0', config.iconColor)} />
            <span className={cn('flex-1', config.textColor)}>{t.msg}</span>
          </div>
        )
      })}
    </div>
  )
}
