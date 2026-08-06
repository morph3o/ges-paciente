// lib/ges/cases.test.ts
import { describe, it, expect } from 'vitest'
import { CASES, CURRENT_CASE } from './cases'
import { PATHOLOGIES } from './pathologies'
import { STAGE_ORDER } from './stages'
import { PATIENT } from './patients'

describe('CASES', () => {
  it('cada caso referencia una patología existente en el catálogo', () => {
    for (const c of CASES) {
      expect(PATHOLOGIES[c.pathologyId]).toBeDefined()
    }
  })

  it('cada caso está en una etapa válida de la taxonomía universal', () => {
    for (const c of CASES) {
      expect(STAGE_ORDER).toContain(c.currentStage)
    }
  })

  it('todos los casos pertenecen al mismo paciente (un paciente, varios casos)', () => {
    for (const c of CASES) {
      expect(c.patientId).toBe(PATIENT.id)
    }
  })
})

describe('CURRENT_CASE', () => {
  it('es el caso activo de colecistectomía por defecto', () => {
    expect(CURRENT_CASE.pathologyId).toBe('colecistectomia')
  })
})
