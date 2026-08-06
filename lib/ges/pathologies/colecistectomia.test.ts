import { describe, it, expect } from 'vitest'
import { COLECISTECTOMIA } from './colecistectomia'
import { STAGE_ORDER } from '../stages'

describe('COLECISTECTOMIA', () => {
  it('define contenido para las 6 etapas universales', () => {
    expect(Object.keys(COLECISTECTOMIA.stages).sort()).toEqual([...STAGE_ORDER].sort())
  })

  it('cada etapa tiene al menos una prestación', () => {
    for (const stageId of STAGE_ORDER) {
      expect(COLECISTECTOMIA.stages[stageId].prestaciones.length).toBeGreaterThan(0)
    }
  })

  it('la etapa de exámenes trae las 3 prestaciones esperadas', () => {
    const ids = COLECISTECTOMIA.stages.examenes.prestaciones.map((p) => p.id)
    expect(ids).toEqual(['hemograma', 'ecg-cardiologica', 'rx-torax'])
  })

  it('la ecotomografía tiene el plazo legal de 30 días', () => {
    const ecotomografia = COLECISTECTOMIA.stages.garantia.prestaciones.find(
      (p) => p.id === 'ecotomografia',
    )
    expect(ecotomografia?.plazo).toBe('Confirmación dentro de 30 días')
  })
})
