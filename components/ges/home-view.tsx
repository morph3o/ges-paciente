'use client'

import { useState } from 'react'
import { ArrowRight, CalendarPlus } from 'lucide-react'
import { CURRENT_CASE } from '@/lib/ges/cases'
import { PATHOLOGIES } from '@/lib/ges/pathologies'
import { STAGE_ORDER, getStageIndex } from '@/lib/ges/stages'
import type { StageId } from '@/lib/ges/types'
import { Card } from './card'
import { ProgressTimeline } from './progress-timeline'
import { StageDetail } from './stage-detail'

export function HomeView({ onGoToSchedule }: { onGoToSchedule: () => void }) {
  const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
  const [selectedStage, setSelectedStage] = useState<StageId>(CURRENT_CASE.currentStage)

  const currentIndex = getStageIndex(CURRENT_CASE.currentStage)
  const total = STAGE_ORDER.length
  const progress = Math.round(((currentIndex + 0.5) / total) * 100)
  const currentStage = pathology.stages[CURRENT_CASE.currentStage]

  return (
    <div className="space-y-4">
      {/* Estado general destacado */}
      <Card className="overflow-hidden bg-gradient-to-br from-primary to-primary/85 p-0 text-primary-foreground">
        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-primary-foreground/70">
                Tu patología GES
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold leading-tight text-balance">
                {pathology.name}
              </h2>
            </div>
            <span className="rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold">
              {`Etapa ${currentIndex + 1}/${total}`}
            </span>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-primary-foreground/90">Estado actual</span>
              <span className="font-display font-semibold">{currentStage.short}</span>
            </div>
            <div
              className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-primary-foreground/20"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Avance de tu proceso GES"
            >
              <div
                className="h-full rounded-full bg-primary-foreground transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onGoToSchedule}
          className="flex w-full items-center justify-between gap-2 border-t border-primary-foreground/15 bg-primary-foreground/10 px-5 py-3.5 text-left text-sm font-semibold transition-colors hover:bg-primary-foreground/20"
        >
          <span className="flex items-center gap-2">
            <CalendarPlus className="size-4" />
            Agenda tu próxima prestación
          </span>
          <ArrowRight className="size-4 shrink-0" />
        </button>
      </Card>

      {/* Línea de tiempo */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold">Tu recorrido GES</h3>
          <span className="text-xs text-muted-foreground">Toca una etapa</span>
        </div>
        <ProgressTimeline
          pathology={pathology}
          currentStage={CURRENT_CASE.currentStage}
          selectedStage={selectedStage}
          onSelect={setSelectedStage}
        />
      </Card>

      {/* Detalle de la etapa seleccionada */}
      <Card>
        <StageDetail pathology={pathology} stageId={selectedStage} currentStage={CURRENT_CASE.currentStage} />
      </Card>
    </div>
  )
}
