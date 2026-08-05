'use client'

import Image from 'next/image'
import { Home, CalendarDays, Bell, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'

export type Tab = 'inicio' | 'agenda' | 'mile' | 'alertas' | 'centro'

type Item = { id: Tab; label: string; icon: typeof Home }

const LEFT: Item[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'agenda', label: 'Agendar', icon: CalendarDays },
]
const RIGHT: Item[] = [
  { id: 'alertas', label: 'Alertas', icon: Bell },
  { id: 'centro', label: 'Centro', icon: MapPin },
]

function MileAvatar({ size, active }: { size: number; active: boolean }) {
  return (
    <span
      className={cn(
        'relative block overflow-hidden rounded-full transition-all',
        active ? 'ring-2 ring-primary ring-offset-2 ring-offset-card' : 'ring-1 ring-primary/20',
      )}
      style={{ width: size, height: size }}
    >
      <Image src="/images/mile-dog.png" alt="Mile" fill className="object-cover" sizes={`${size}px`} />
    </span>
  )
}

function NavItem({
  item,
  active,
  unread,
  onChange,
}: {
  item: Item
  active: boolean
  unread: number
  onChange: (tab: Tab) => void
}) {
  const Icon = item.icon
  return (
    <button
      type="button"
      onClick={() => onChange(item.id)}
      className="flex flex-1 flex-col items-center gap-1 py-2.5"
      aria-current={active ? 'page' : undefined}
    >
      <span
        className={cn(
          'relative flex h-8 w-14 items-center justify-center rounded-full transition-colors',
          active ? 'bg-primary/15 text-primary' : 'text-muted-foreground',
        )}
      >
        <Icon className="size-5" />
        {item.id === 'alertas' && unread > 0 && (
          <span className="absolute right-3 top-0.5 size-2 rounded-full bg-destructive" />
        )}
      </span>
      <span className={cn('text-[11px] font-medium', active ? 'text-primary' : 'text-muted-foreground')}>
        {item.label}
      </span>
    </button>
  )
}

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
      <ul className="mx-auto flex max-w-md items-end justify-around">
        {LEFT.map((item) => (
          <li key={item.id} className="flex-1">
            <NavItem item={item} active={item.id === active} unread={unread} onChange={onChange} />
          </li>
        ))}

        <li className="flex-1">
          <button
            type="button"
            onClick={() => onChange('mile')}
            aria-current={active === 'mile' ? 'page' : undefined}
            className="flex w-full flex-col items-center"
          >
            <span
              className={cn(
                'relative -mt-7 flex items-center justify-center rounded-full bg-card p-1 shadow-lg transition-transform',
                active === 'mile' ? 'scale-105' : '',
              )}
            >
              <MileAvatar size={52} active={active === 'mile'} />
              <span className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full border-2 border-card bg-success">
                <span className="size-1.5 rounded-full bg-success-foreground" />
              </span>
            </span>
            <span
              className={cn(
                'mt-0.5 pb-2.5 text-[11px] font-semibold',
                active === 'mile' ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              Mile
            </span>
          </button>
        </li>

        {RIGHT.map((item) => (
          <li key={item.id} className="flex-1">
            <NavItem item={item} active={item.id === active} unread={unread} onChange={onChange} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
