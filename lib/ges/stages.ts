import type { LucideIcon } from 'lucide-react'
import {
  Stethoscope,
  ShieldCheck,
  FlaskConical,
  HeartPulse,
  CalendarClock,
  CheckCircle2,
} from 'lucide-react'
import type { StageId } from './types'

export const STAGE_ORDER: StageId[] = [
  'diagnostico',
  'garantia',
  'examenes',
  'anestesia',
  'agendado',
  'resuelto',
]

export const STAGE_ICONS: Record<StageId, LucideIcon> = {
  diagnostico: Stethoscope,
  garantia: ShieldCheck,
  examenes: FlaskConical,
  anestesia: HeartPulse,
  agendado: CalendarClock,
  resuelto: CheckCircle2,
}

export function getStageIndex(id: StageId): number {
  return STAGE_ORDER.indexOf(id)
}
