// lib/ges/patients.ts
import type { Patient } from './types'

export const PATIENT: Patient = {
  id: 'p1',
  name: 'María González Rivas',
  firstName: 'María',
  rut: '15.482.903-6',
  age: 42,
  prevision: 'Fonasa — Tramo B',
  email: 'maria.gonzalez@example.cl',
  phone: '+56 9 1234 5678',
  emergencyContact: {
    name: 'Carlos González Rivas',
    phone: '+56 9 8765 4321',
    relationship: 'familiar',
  },
}
