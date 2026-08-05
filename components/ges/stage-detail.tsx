'use client'

import { TriangleAlert, Check, ClipboardList, Clock } from 'lucide-react'
import { STAGES, getStageIndex, type StageId } from '@/lib/ges-data'
import { cn } from '@/lib/utils'

export function StageDetail({
  stageId,
  currentStage,
}: {
  stageId: StageId
  currentStage: StageId
}) {
  const stage = STAGES.find((s) => s.id === stageId)!
  const idx = getStageIndex(stageId)
  const currentIdx = getStageIndex(currentStage)
  const Icon = stage.icon

  const state = idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : 'upcoming'

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-2xl',
            state === 'done' && 'bg-success/15 text-success',
            state === 'current' && 'bg-primary/15 text-primary',
            state === 'upcoming' && 'bg-muted text-muted-foreground',
          )}
        >
          <Icon className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-semibold leading-tight text-balance">
              {stage.title}
            </h3>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                state === 'done' && 'bg-success/15 text-success',
                state === 'current' && 'bg-primary/15 text-primary',
                state === 'upcoming' && 'bg-muted text-muted-foreground',
              )}
            >
              {state === 'done' && 'Completado'}
              {state === 'current' && 'Etapa actual'}
              {state === 'upcoming' && 'Próxima etapa'}
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">
            {stage.description}
          </p>
        </div>
      </div>

      {stage.deadline && (
        <div className="flex items-center gap-2 rounded-xl bg-info/10 px-3 py-2 text-sm font-medium text-info">
          <Clock className="size-4 shrink-0" />
          <span>{stage.deadline}</span>
        </div>
      )}

      {stage.prep.highlight && (
        <div className="flex items-start gap-3 rounded-2xl border border-warning/40 bg-warning/15 p-4">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-warning-foreground" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-warning-foreground/70">
              Preparación importante
            </p>
            <p className="font-display text-sm font-semibold text-warning-foreground">
              {stage.prep.highlight}
            </p>
          </div>
        </div>
      )}

      <div>
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
          <ClipboardList className="size-4 text-primary" />
          Qué debes hacer
        </p>
        <ul className="space-y-2">
          {stage.prep.steps.map((step, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check className="size-3.5" />
              </span>
              <span className="text-pretty">{step}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl bg-secondary/50 p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Prestaciones de esta etapa
        </p>
        <ul className="space-y-1.5">
          {stage.prestaciones.map((p, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-secondary-foreground">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
              <span className="text-pretty">{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
