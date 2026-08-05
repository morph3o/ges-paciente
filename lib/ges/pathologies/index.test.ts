import { describe, it, expect } from 'vitest'
import { PATHOLOGIES } from './index'
import { STAGE_ORDER } from '../stages'

describe('PATHOLOGIES', () => {
  it('incluye colecistectomia y endoprotesis_cadera', () => {
    expect(Object.keys(PATHOLOGIES).sort()).toEqual(['colecistectomia', 'endoprotesis_cadera'])
  })

  it('cada patología define las 6 etapas universales', () => {
    for (const pathology of Object.values(PATHOLOGIES)) {
      expect(Object.keys(pathology.stages).sort()).toEqual([...STAGE_ORDER].sort())
    }
  })
})
