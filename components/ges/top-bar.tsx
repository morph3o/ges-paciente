'use client'

import { Bell } from 'lucide-react'
import { PATIENT } from '@/lib/ges/patients'

export function TopBar({
  unread,
  onBell,
}: {
  unread: number
  onBell: () => void
}) {
  const initials = PATIENT.name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')

  return (
    <header className="flex items-center justify-between px-5 pb-2 pt-6">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-primary-foreground">
          {initials}
        </span>
        <div>
          <p className="text-xs text-muted-foreground">Hola de nuevo,</p>
          <p className="font-display text-base font-bold leading-tight">{PATIENT.firstName}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onBell}
        className="relative flex size-11 items-center justify-center rounded-full border border-border bg-card transition-colors hover:bg-secondary"
        aria-label={`Notificaciones${unread > 0 ? `, ${unread} sin leer` : ''}`}
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-primary-foreground">
            {unread}
          </span>
        )}
      </button>
    </header>
  )
}
