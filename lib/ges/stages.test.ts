import { describe, it, expect } from 'vitest'
import { STAGE_ORDER, STAGE_ICONS, getStageIndex } from './stages'

describe('STAGE_ORDER', () => {
  it('contiene las 6 etapas universales en orden', () => {
    expect(STAGE_ORDER).toEqual([
      'diagnostico',
      'garantia',
      'examenes',
      'anestesia',
      'agendado',
      'resuelto',
    ])
  })
})

describe('STAGE_ICONS', () => {
  it('define un ícono para cada etapa de STAGE_ORDER', () => {
    for (const stageId of STAGE_ORDER) {
      expect(STAGE_ICONS[stageId]).toBeDefined()
    }
  })
})

describe('getStageIndex', () => {
  it('devuelve la posición de cada etapa según STAGE_ORDER', () => {
    expect(getStageIndex('diagnostico')).toBe(0)
    expect(getStageIndex('examenes')).toBe(2)
    expect(getStageIndex('resuelto')).toBe(5)
  })
})
