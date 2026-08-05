// lib/ges/scheduling.ts
import type { Appointment, Prestacion, Stage, StageId } from './types'

export function findPendingPrestacion(
  stage: Stage,
  stageId: StageId,
  appointments: Appointment[],
): Prestacion | null {
  const doneIds = new Set(
    appointments
      .filter((a) => a.status === 'realizada' && a.stageId === stageId)
      .map((a) => a.prestacionId),
  )
  return stage.prestaciones.find((p) => !doneIds.has(p.id)) ?? null
}

export function getPrestacion(stage: Stage, prestacionId: string): Prestacion | undefined {
  return stage.prestaciones.find((p) => p.id === prestacionId)
}
