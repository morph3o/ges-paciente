import { describe, it, expect } from 'vitest'
import { CENTERS } from './centers'
import { CASES } from './cases'

describe('CENTERS', () => {
  it('cada caso GES referencia un centro existente en el catálogo', () => {
    for (const c of CASES) {
      expect(CENTERS[c.centerId]).toBeDefined()
    }
  })
})
