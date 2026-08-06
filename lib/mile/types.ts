// lib/mile/types.ts
import type { Appointment, GesCase, HealthCenter, Pathology, Patient, Stage } from '../ges/types'

export type MileSender = 'mile' | 'me'

export type MileMessage = {
  id: string
  from: MileSender
  text: string
}

export type MileContext = {
  patient: Patient
  gesCase: GesCase
  pathology: Pathology
  stage: Stage
  center: HealthCenter
  /** Ya filtradas por gesCase.id */
  appointments: Appointment[]
}
