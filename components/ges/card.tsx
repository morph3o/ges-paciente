import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Card({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'rounded-3xl border border-border/70 bg-card p-5 shadow-sm shadow-primary/5',
        className,
      )}
    >
      {children}
    </section>
  )
}
