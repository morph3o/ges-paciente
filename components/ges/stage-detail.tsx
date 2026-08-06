'use client'

import { TriangleAlert, Check, Clock, Info } from 'lucide-react'
import type { Pathology, StageId } from '@/lib/ges/types'
import { STAGE_ICONS, getStageIndex } from '@/lib/ges/stages'
import { cn } from '@/lib/utils'

export function StageDetail({
  pathology,
  stageId,
  currentStage,
}: {
  pathology: Pathology
  stageId: StageId
  currentStage: StageId
}) {
  const stage = pathology.stages[stageId]
  const idx = getStageIndex(stageId)
  const currentIdx = getStageIndex(currentStage)
  const Icon = STAGE_ICONS[stageId]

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

      <ul className="space-y-3">
        {stage.prestaciones.map((prestacion) => (
          <li key={prestacion.id} className="rounded-2xl bg-secondary/50 p-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <p className="text-sm font-semibold text-secondary-foreground text-pretty">
                    {prestacion.nombre}
                  </p>
                  {prestacion.detalle && (
                    <p className="mt-0.5 text-xs text-muted-foreground text-pretty">{prestacion.detalle}</p>
                  )}
                </div>

                {prestacion.condicion && (
                  <p className="flex items-start gap-1.5 text-xs font-medium text-info">
                    <Info className="mt-0.5 size-3.5 shrink-0" />
                    <span className="text-pretty">Aplica si: {prestacion.condicion}</span>
                  </p>
                )}

                {prestacion.plazo && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-info">
                    <Clock className="size-3.5 shrink-0" />
                    {prestacion.plazo}
                  </p>
                )}

                {prestacion.prep && (
                  <div className="space-y-1.5 border-t border-border/60 pt-2">
                    {prestacion.prep.highlight && (
                      <p className="flex items-start gap-1.5 text-xs font-semibold text-warning-foreground">
                        <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
                        <span className="text-pretty">{prestacion.prep.highlight}</span>
                      </p>
                    )}
                    <ul className="space-y-1">
                      {prestacion.prep.steps.map((step, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs leading-relaxed text-secondary-foreground"
                        >
                          <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Check className="size-2.5" />
                          </span>
                          <span className="text-pretty">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
