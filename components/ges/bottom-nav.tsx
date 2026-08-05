'use client'

import { Home, CalendarDays, Bell, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'

export type Tab = 'inicio' | 'agenda' | 'alertas' | 'centro'

const ITEMS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'agenda', label: 'Agendar', icon: CalendarDays },
  { id: 'alertas', label: 'Alertas', icon: Bell },
  { id: 'centro', label: 'Centro', icon: MapPin },
]

export function BottomNav({
  active,
  unread,
  onChange,
}: {
  active: Tab
  unread: number
  onChange: (tab: Tab) => void
}) {
  return (
    <nav
      className="sticky bottom-0 z-20 border-t border-border/70 bg-card/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      aria-label="Navegación principal"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around">
        {ITEMS.map((item) => {
          const isActive = item.id === active
          const Icon = item.icon
          return (
            <li key={item.id} className="flex-1">
              <button
                type="button"
                onClick={() => onChange(item.id)}
                className="flex w-full flex-col items-center gap-1 py-2.5"
                aria-current={isActive ? 'page' : undefined}
              >
                <span
                  className={cn(
                    'relative flex h-8 w-14 items-center justify-center rounded-full transition-colors',
                    isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground',
                  )}
                >
                  <Icon className="size-5" />
                  {item.id === 'alertas' && unread > 0 && (
                    <span className="absolute right-3 top-0.5 size-2 rounded-full bg-destructive" />
                  )}
                </span>
                <span
                  className={cn(
                    'text-[11px] font-medium',
                    isActive ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  {item.label}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
