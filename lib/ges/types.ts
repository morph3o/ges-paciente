// lib/ges/types.ts

// --- Taxonomía universal de etapas GES ---
export type StageId = 'diagnostico' | 'garantia' | 'examenes' | 'anestesia' | 'agendado' | 'resuelto'

// --- Contenido clínico por patología ---
export type Prep = {
  highlight: string | null
  steps: string[]
}

export type Prestacion = {
  id: string
  nombre: string
  detalle?: string
  /** Texto informativo, NO se evalúa contra datos del paciente */
  condicion?: string
  plazo?: string
  prep?: Prep
}

export type Stage = {
  title: string
  short: string
  description: string
  prestaciones: Prestacion[]
}

export type PathologyId = 'colecistectomia' | 'endoprotesis_cadera'

export type Pathology = {
  id: PathologyId
  name: string
  ageRange?: string
  /** Las 6 claves son obligatorias: el compilador fuerza a completar todas las etapas */
  stages: Record<StageId, Stage>
}

// --- Paciente (identidad) ---
export type EmergencyContactRelationship = 'familiar' | 'cuidador' | 'pareja' | 'amigo' | 'otro'

export type EmergencyContact = {
  name: string
  phone: string
  relationship: EmergencyContactRelationship
}

export type Patient = {
  id: string
  name: string
  firstName: string
  rut: string
  age: number
  prevision: string
  email: string
  phone: string
  emergencyContact: EmergencyContact
}

// --- Caso GES: un paciente puede tener más de uno en su vida ---
export type GesCase = {
  id: string
  patientId: string
  pathologyId: PathologyId
  caseNumber: string
  currentStage: StageId
  stageStartedAt: string
  centerId: string
}

// --- Centro de salud (catálogo) ---
export type HealthCenter = {
  id: string
  name: string
  type: string
  address: string
  commune: string
  phone: string
  hours: string
  image: string
  notes: string
}

// --- Notificaciones y citas, ligadas a un caso ---
export type NotificationType = 'estado' | 'recordatorio' | 'info'

export type GesNotification = {
  id: string
  caseId: string
  type: NotificationType
  title: string
  body: string
  date: string
  read: boolean
}

export type Appointment = {
  id: string
  caseId: string
  stageId: StageId
  /** referencia a Prestacion.id */
  prestacionId: string
  /** distingue examen de laboratorio/imagen vs. consulta con un profesional */
  kind: 'examen' | 'consulta'
  date: string | null
  time: string | null
  status: 'pendiente' | 'agendada' | 'realizada'
}
