import type { GesNotification } from './types'

export const NOTIFICATIONS: GesNotification[] = [
  {
    id: 'n1',
    caseId: 'c1',
    type: 'estado',
    title: 'Avanzaste a Exámenes prequirúrgicos',
    body: 'Tu caso pasó a la etapa de exámenes prequirúrgicos. Revisa la preparación necesaria antes de la toma de muestras.',
    date: '2026-07-28T09:15:00',
    read: false,
  },
  {
    id: 'n2',
    caseId: 'c1',
    type: 'recordatorio',
    title: 'Recuerda tu ayuno de 8 a 12 horas',
    body: 'Para tus exámenes de sangre debes llegar en ayunas. Revisa la fecha y hora de tu cita en la pestaña Citas.',
    date: '2026-07-27T18:00:00',
    read: false,
  },
  {
    id: 'n3',
    caseId: 'c1',
    type: 'info',
    title: 'Centro de salud asignado',
    body: 'Tu cirugía fue asignada al Hospital Clínico San Borja Arriarán. Revisa la información de contacto y ubicación.',
    date: '2026-07-26T11:30:00',
    read: true,
  },
  {
    id: 'n4',
    caseId: 'c1',
    type: 'estado',
    title: 'Garantía GES activada',
    body: 'Se activó tu Garantía Explícita en Salud para Colecistectomía Preventiva. La confirmación diagnóstica se realizó dentro del plazo.',
    date: '2026-07-14T10:00:00',
    read: true,
  },
  {
    id: 'n5',
    caseId: 'c1',
    type: 'estado',
    title: 'Diagnóstico confirmado',
    body: 'Tu médico confirmó el diagnóstico y se abrió tu caso GES.',
    date: '2026-07-02T16:45:00',
    read: true,
  },
]
