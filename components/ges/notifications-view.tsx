'use client'

import { Activity, BellRing, Info, CheckCheck } from 'lucide-react'
import type { GesNotification, NotificationType } from '@/lib/ges/types'
import { formatRelative } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Card } from './card'

const TYPE_META: Record<
  NotificationType,
  { icon: typeof Info; label: string; className: string }
> = {
  estado: { icon: Activity, label: 'Cambio de estado', className: 'bg-primary/15 text-primary' },
  recordatorio: {
    icon: BellRing,
    label: 'Recordatorio',
    className: 'bg-warning/20 text-warning-foreground',
  },
  info: { icon: Info, label: 'Información', className: 'bg-info/15 text-info' },
}

export function NotificationsView({
  notifications,
  onMarkAllRead,
}: {
  notifications: GesNotification[]
  onMarkAllRead: () => void
}) {
  const unread = notifications.filter((n) => !n.read).length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold">Notificaciones</h2>
          <p className="text-sm text-muted-foreground">
            {unread > 0 ? `Tienes ${unread} sin leer` : 'Estás al día'}
          </p>
        </div>
        {unread > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-accent"
          >
            <CheckCheck className="size-4" />
            Marcar leídas
          </button>
        )}
      </div>

      <ul className="space-y-3">
        {notifications.map((n) => {
          const meta = TYPE_META[n.type]
          const Icon = meta.icon
          return (
            <li key={n.id}>
              <Card className={cn('p-4', !n.read && 'ring-1 ring-primary/25')}>
                <div className="flex gap-3">
                  <span
                    className={cn(
                      'flex size-10 shrink-0 items-center justify-center rounded-2xl',
                      meta.className,
                    )}
                  >
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-sm font-semibold leading-snug text-pretty">
                        {n.title}
                      </p>
                      {!n.read && (
                        <span
                          className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
                          aria-label="No leída"
                        />
                      )}
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">
                      {n.body}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground/80">
                        {meta.label}
                      </span>
                      <span className="text-[11px] text-muted-foreground/60">·</span>
                      <span className="text-[11px] text-muted-foreground/80">
                        {formatRelative(n.date)}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
