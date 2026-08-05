'use client'

import { Check } from 'lucide-react'
import { STAGES, getStageIndex, type StageId } from '@/lib/ges-data'
import { cn } from '@/lib/utils'

export function ProgressTimeline({
  currentStage,
  onSelect,
  selectedStage,
}: {
  currentStage: StageId
  selectedStage: StageId
  onSelect: (id: StageId) => void
}) {
  const currentIndex = getStageIndex(currentStage)

  return (
    <ol className="relative">
      {STAGES.map((stage, i) => {
        const isDone = i < currentIndex
        const isCurrent = i === currentIndex
        const isSelected = stage.id === selectedStage
        const Icon = stage.icon
        const isLast = i === STAGES.length - 1

        return (
          <li key={stage.id} className="relative flex gap-4 pb-1">
            {/* connector line */}
            {!isLast && (
              <span
                aria-hidden
                className={cn(
                  'absolute left-[19px] top-10 h-[calc(100%-1.5rem)] w-0.5 rounded-full',
                  isDone ? 'bg-success' : 'bg-border',
                )}
              />
            )}

            <button
              type="button"
              onClick={() => onSelect(stage.id)}
              className="flex flex-1 items-center gap-4 rounded-2xl p-2 text-left transition-colors hover:bg-secondary/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-current={isCurrent ? 'step' : undefined}
            >
              <span
                className={cn(
                  'relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                  isDone && 'border-success bg-success text-success-foreground',
                  isCurrent && 'border-primary bg-primary text-primary-foreground',
                  !isDone && !isCurrent && 'border-border bg-card text-muted-foreground',
                )}
              >
                {isDone ? <Check className="size-5" /> : <Icon className="size-5" />}
                {isCurrent && (
                  <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary/40" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p
                    className={cn(
                      'truncate font-display text-sm font-semibold',
                      isCurrent ? 'text-primary' : 'text-foreground',
                    )}
                  >
                    {stage.title}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  {isDone && 'Completado'}
                  {isCurrent && 'Etapa actual'}
                  {!isDone && !isCurrent && 'Pendiente'}
                </p>
              </div>

              <span
                className={cn(
                  'size-2 shrink-0 rounded-full',
                  isSelected ? 'bg-primary' : 'bg-transparent',
                )}
                aria-hidden
              />
            </button>
          </li>
        )
      })}
    </ol>
  )
}
