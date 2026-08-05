import type { Appointment } from './types'

export const APPOINTMENTS: Appointment[] = [
  {
    id: 'a1',
    caseId: 'c1',
    stageId: 'examenes',
    prestacionId: 'hemograma',
    kind: 'examen',
    date: '2026-08-10',
    time: '08:00',
    status: 'agendada',
  },
  {
    id: 'a2',
    caseId: 'c1',
    stageId: 'garantia',
    prestacionId: 'ecotomografia',
    kind: 'examen',
    date: '2026-07-10',
    time: '09:30',
    status: 'realizada',
  },
  {
    id: 'a3',
    caseId: 'c1',
    stageId: 'anestesia',
    prestacionId: 'eval-preanestesica',
    kind: 'consulta',
    date: '2026-08-14',
    time: '11:00',
    status: 'agendada',
  },
]
