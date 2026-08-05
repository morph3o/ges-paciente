// lib/ges/patients.test.ts
import { describe, it, expect } from 'vitest'
import { PATIENT } from './patients'

const VALID_RELATIONSHIPS = ['familiar', 'cuidador', 'pareja', 'amigo', 'otro']

describe('PATIENT', () => {
  it('tiene un email y teléfono no vacíos', () => {
    expect(PATIENT.email).toContain('@')
    expect(PATIENT.phone.length).toBeGreaterThan(0)
  })

  it('tiene un contacto de emergencia con una relación válida', () => {
    expect(VALID_RELATIONSHIPS).toContain(PATIENT.emergencyContact.relationship)
    expect(PATIENT.emergencyContact.name.length).toBeGreaterThan(0)
    expect(PATIENT.emergencyContact.phone.length).toBeGreaterThan(0)
  })
})
