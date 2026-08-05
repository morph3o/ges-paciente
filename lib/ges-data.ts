import type { LucideIcon } from 'lucide-react'
import {
  Stethoscope,
  ShieldCheck,
  FlaskConical,
  HeartPulse,
  CalendarClock,
  CheckCircle2,
} from 'lucide-react'

export type StageId =
  | 'diagnostico'
  | 'garantia'
  | 'examenes'
  | 'anestesia'
  | 'agendado'
  | 'resuelto'

export type Stage = {
  id: StageId
  order: number
  title: string
  short: string
  icon: LucideIcon
  description: string
  /** Plazo de garantía asociado a la etapa, si aplica */
  deadline?: string
  /** Preparación clave que el paciente debe recordar */
  prep: {
    highlight: string | null
    steps: string[]
  }
  /** Prestaciones incluidas en la etapa */
  prestaciones: string[]
}

export const STAGES: Stage[] = [
  {
    id: 'diagnostico',
    order: 1,
    title: 'Diagnóstico confirmado',
    short: 'Diagnóstico',
    icon: Stethoscope,
    description:
      'Tu médico confirmó el diagnóstico tras un episodio de dolor cólico biliar. Se abrió tu caso GES coincidiendo con el episodio sintomático.',
    prep: {
      highlight: null,
      steps: [
        'No requiere preparación especial.',
        'Guarda la fecha del episodio de dolor: será útil para agendar la ecotomografía.',
      ],
    },
    prestaciones: ['Evaluación clínica', 'Apertura de caso GES'],
  },
  {
    id: 'garantia',
    order: 2,
    title: 'Garantía GES activada',
    short: 'Garantía',
    icon: ShieldCheck,
    description:
      'Tu Garantía Explícita en Salud quedó activada. Se realiza la confirmación diagnóstica mediante ecotomografía abdominal y la derivación a Cirugía General.',
    deadline: 'Confirmación dentro de 30 días',
    prep: {
      highlight: 'Ayuno de 6 horas antes de la ecotomografía',
      steps: [
        'Ayuno de 6 horas antes del examen.',
        'Puedes tomar tus medicamentos habituales con un sorbo de agua.',
        'Idealmente agenda la ecotomografía coincidiendo con un episodio de dolor.',
      ],
    },
    prestaciones: ['Ecotomografía abdominal', 'Derivación a Cirugía General'],
  },
  {
    id: 'examenes',
    order: 3,
    title: 'Exámenes prequirúrgicos',
    short: 'Exámenes',
    icon: FlaskConical,
    description:
      'Antes de la cirugía se realizan exámenes de sangre y, según tu edad y antecedentes, estudios cardíacos o respiratorios.',
    prep: {
      highlight: 'Ayuno de 8 a 12 horas antes de la toma de muestras',
      steps: [
        'Ayuno de 8 a 12 horas (necesario para el perfil bioquímico).',
        'Llega a la toma de muestras con todo el set de exámenes en ayunas.',
        'Trae tu lista de medicamentos actuales y alergias conocidas.',
        'Los exámenes de imagen (ECG, radiografía) no requieren preparación especial.',
      ],
    },
    prestaciones: [
      'Hemograma, perfil bioquímico, coagulación, grupo Rh',
      'ECG y evaluación cardiológica (45+ años o antecedente cardiovascular)',
      'Radiografía de tórax (si hay antecedente respiratorio)',
    ],
  },
  {
    id: 'anestesia',
    order: 4,
    title: 'Evaluación anestésica',
    short: 'Anestesia',
    icon: HeartPulse,
    description:
      'Un anestesiólogo evalúa tu riesgo quirúrgico (clasificación ASA) y define cómo se manejará la anestesia durante la operación.',
    prep: {
      highlight: 'Trae tu lista de medicamentos y alergias',
      steps: [
        'Trae la lista completa de medicamentos que tomas actualmente.',
        'Informa sobre alergias conocidas, especialmente a medicamentos.',
        'Cuenta cirugías o anestesias previas y cómo las toleraste.',
      ],
    },
    prestaciones: ['Evaluación preanestésica ajustada a riesgo ASA'],
  },
  {
    id: 'agendado',
    order: 5,
    title: 'Agendado a pabellón',
    short: 'Cirugía',
    icon: CalendarClock,
    description:
      'Tu colecistectomía laparoscópica está programada. Prepárate con cuidado para el día de la operación.',
    deadline: 'Tratamiento dentro de 90 días desde la confirmación',
    prep: {
      highlight: 'Ayuno mínimo de 8 horas antes de la cirugía',
      steps: [
        'Ayuno mínimo de 8 horas antes de la operación.',
        'Suspende anticoagulantes o antiinflamatorios según indicación médica.',
        'Ducha previa. Sin joyas ni esmalte de uñas.',
        'Ven acompañado y firma el consentimiento informado.',
      ],
    },
    prestaciones: [
      'Colecistectomía laparoscópica electiva ± colangiografía',
      'Laparotomía si no es viable la vía laparoscópica',
    ],
  },
  {
    id: 'resuelto',
    order: 6,
    title: 'Cirugía realizada',
    short: 'Resuelto',
    icon: CheckCircle2,
    description:
      'La cirugía se realizó con éxito. Ahora comienza el seguimiento post-operatorio y el análisis de la biopsia.',
    prep: {
      highlight: null,
      steps: [
        'Asiste al control post-quirúrgico para evaluar la herida y tu recuperación.',
        'Espera el resultado de la biopsia de la pieza operatoria.',
        'Si hay algún hallazgo, tu equipo médico te derivará y orientará.',
      ],
    },
    prestaciones: [
      'Control post-quirúrgico',
      'Biopsia de la pieza operatoria',
      'Resultado de biopsia y conducta a seguir',
    ],
  },
]

export function getStageIndex(id: StageId) {
  return STAGES.findIndex((s) => s.id === id)
}

export type Patient = {
  name: string
  firstName: string
  rut: string
  age: number
  pathology: string
  prevision: string
  caseNumber: string
  currentStage: StageId
  stageStartedAt: string
}

export const PATIENT: Patient = {
  name: 'María González Rivas',
  firstName: 'María',
  rut: '15.482.903-6',
  age: 42,
  pathology: 'Colecistectomía Preventiva',
  prevision: 'Fonasa — Tramo B',
  caseNumber: 'GES-2026-004821',
  currentStage: 'examenes',
  stageStartedAt: '2026-07-28',
}

export type NotificationType = 'estado' | 'recordatorio' | 'info'

export type GesNotification = {
  id: string
  type: NotificationType
  title: string
  body: string
  date: string
  read: boolean
}

export const NOTIFICATIONS: GesNotification[] = [
  {
    id: 'n1',
    type: 'estado',
    title: 'Avanzaste a Exámenes prequirúrgicos',
    body: 'Tu caso pasó a la etapa de exámenes prequirúrgicos. Revisa la preparación necesaria antes de la toma de muestras.',
    date: '2026-07-28T09:15:00',
    read: false,
  },
  {
    id: 'n2',
    type: 'recordatorio',
    title: 'Recuerda tu ayuno de 8 a 12 horas',
    body: 'Para tus exámenes de sangre debes llegar en ayunas. Agenda tu hora si aún no lo has hecho.',
    date: '2026-07-27T18:00:00',
    read: false,
  },
  {
    id: 'n3',
    type: 'info',
    title: 'Centro de salud asignado',
    body: 'Tu cirugía fue asignada al Hospital Clínico San Borja Arriarán. Revisa la información de contacto y ubicación.',
    date: '2026-07-26T11:30:00',
    read: true,
  },
  {
    id: 'n4',
    type: 'estado',
    title: 'Garantía GES activada',
    body: 'Se activó tu Garantía Explícita en Salud para Colecistectomía Preventiva. La confirmación diagnóstica se realizó dentro del plazo.',
    date: '2026-07-14T10:00:00',
    read: true,
  },
  {
    id: 'n5',
    type: 'estado',
    title: 'Diagnóstico confirmado',
    body: 'Tu médico confirmó el diagnóstico y se abrió tu caso GES.',
    date: '2026-07-02T16:45:00',
    read: true,
  },
]

export type Appointment = {
  id: string
  type: string
  stage: StageId
  center: string
  date: string | null
  time: string | null
  status: 'pendiente' | 'agendada' | 'realizada'
}

export const APPOINTMENTS: Appointment[] = [
  {
    id: 'a1',
    type: 'Toma de exámenes prequirúrgicos',
    stage: 'examenes',
    center: 'Hospital Clínico San Borja Arriarán',
    date: null,
    time: null,
    status: 'pendiente',
  },
  {
    id: 'a2',
    type: 'Ecotomografía abdominal',
    stage: 'garantia',
    center: 'Hospital Clínico San Borja Arriarán',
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

export type HealthCenter = {
  name: string
  type: string
  address: string
  commune: string
  phone: string
  hours: string
  image: string
  notes: string
}

export const HEALTH_CENTER: HealthCenter = {
  name: 'Hospital Clínico San Borja Arriarán',
  type: 'Hospital de alta complejidad',
  address: 'Av. Santa Rosa 1234',
  commune: 'Santiago Centro, Región Metropolitana',
  phone: '+56 2 2574 9000',
  hours: 'Toma de muestras: Lun a Vie, 07:30 a 12:00',
  image: '/images/hospital-san-borja.png',
  notes:
    'Preséntate en el pabellón de admisión con tu cédula de identidad y el comprobante de agendamiento. Ubica el módulo GES en el primer piso para orientación.',
}
