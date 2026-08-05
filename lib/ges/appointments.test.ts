import { describe, it, expect } from 'vitest'
import { APPOINTMENTS } from './appointments'
import { CASES } from './cases'
import { PATHOLOGIES } from './pathologies'

describe('APPOINTMENTS', () => {
  it('cada cita referencia un caso GES existente', () => {
    const caseIds = new Set(CASES.map((c) => c.id))
    for (const a of APPOINTMENTS) {
      expect(caseIds.has(a.caseId)).toBe(true)
    }
  })

  it('cada cita referencia una prestación real de la etapa correspondiente', () => {
    for (const a of APPOINTMENTS) {
      const gesCase = CASES.find((c) => c.id === a.caseId)!
      const stage = PATHOLOGIES[gesCase.pathologyId].stages[a.stageId]
      const prestacionIds = stage.prestaciones.map((p) => p.id)
      expect(prestacionIds).toContain(a.prestacionId)
    }
  })
})
