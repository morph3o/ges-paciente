import { describe, it, expect } from 'vitest'
import { ENDOPROTESIS_CADERA } from './endoprotesis-cadera'
import { STAGE_ORDER } from '../stages'

describe('ENDOPROTESIS_CADERA', () => {
  it('define contenido para las 6 etapas universales', () => {
    expect(Object.keys(ENDOPROTESIS_CADERA.stages).sort()).toEqual([...STAGE_ORDER].sort())
  })

  it('la etapa de confirmación diagnóstica no trae plazo (no publicado en la fuente)', () => {
    const plazos = ENDOPROTESIS_CADERA.stages.garantia.prestaciones.map((p) => p.plazo)
    expect(plazos.every((p) => p === undefined)).toBe(true)
  })

  it('la evaluación anestésica es condicional', () => {
    const evalAnestesista = ENDOPROTESIS_CADERA.stages.anestesia.prestaciones.find(
      (p) => p.id === 'eval-anestesista',
    )
    expect(evalAnestesista?.condicion).toBe('Si hay riesgo cardiovascular, respiratorio u otro')
  })

  it('la cirugía de reemplazo tiene el plazo legal de 240 días', () => {
    const cirugia = ENDOPROTESIS_CADERA.stages.agendado.prestaciones.find(
      (p) => p.id === 'cirugia-reemplazo',
    )
    expect(cirugia?.plazo).toBe('240 días desde la confirmación diagnóstica')
  })
})
