import type { Appointment } from './types'

export const APPOINTMENTS: Appointment[] = [
  {
    id: 'a1',
    caseId: 'c1',
    stageId: 'examenes',
    prestacionId: 'hemograma',
    date: null,
    time: null,
    status: 'pendiente',
  },
  {
    id: 'a2',
    caseId: 'c1',
    stageId: 'garantia',
    prestacionId: 'ecotomografia',
    date: '2026-07-10',
    time: '09:30',
    status: 'realizada',
  },
]

export const AVAILABLE_DATES: { date: string; label: string; weekday: string; slots: string[] }[] = [
  {
    date: '2026-08-06',
    label: '6 ago',
    weekday: 'Jue',
    slots: ['08:00', '08:30', '09:15', '10:00'],
  },
  {
    date: '2026-08-07',
    label: '7 ago',
    weekday: 'Vie',
    slots: ['08:00', '09:00', '11:30'],
  },
  {
    date: '2026-08-11',
    label: '11 ago',
    weekday: 'Lun',
    slots: ['07:45', '08:15', '08:45', '09:30', '10:15'],
  },
  {
    date: '2026-08-12',
    label: '12 ago',
    weekday: 'Mar',
    slots: ['08:00', '10:00'],
  },
  {
    date: '2026-08-13',
    label: '13 ago',
    weekday: 'Mié',
    slots: ['07:30', '08:00', '08:30', '09:00', '09:30', '10:00'],
  },
]
