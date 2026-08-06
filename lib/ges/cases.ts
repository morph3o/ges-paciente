import type { GesCase } from './types'

export const CASES: GesCase[] = [
  {
    id: 'c1',
    patientId: 'p1',
    pathologyId: 'colecistectomia',
    caseNumber: 'GES-2026-004821',
    currentStage: 'examenes',
    stageStartedAt: '2026-07-28',
    centerId: 'hospital-san-borja',
  },
  {
    id: 'c2',
    patientId: 'p1',
    pathologyId: 'endoprotesis_cadera',
    caseNumber: 'GES-2026-009214',
    currentStage: 'garantia',
    stageStartedAt: '2026-07-20',
    centerId: 'hospital-san-borja',
  },
]

export const CURRENT_CASE: GesCase = CASES[0]
