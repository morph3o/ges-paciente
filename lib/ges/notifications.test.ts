import { describe, it, expect } from 'vitest'
import { NOTIFICATIONS } from './notifications'
import { CASES } from './cases'

describe('NOTIFICATIONS', () => {
  it('cada notificación referencia un caso GES existente', () => {
    const caseIds = new Set(CASES.map((c) => c.id))
    for (const n of NOTIFICATIONS) {
      expect(caseIds.has(n.caseId)).toBe(true)
    }
  })
})
