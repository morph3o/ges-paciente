// lib/ges/scheduling.test.ts
import { describe, it, expect } from 'vitest'
import { findPendingPrestacion, getPrestacion } from './scheduling'
import { PATHOLOGIES } from './pathologies'
import type { Appointment } from './types'

const examenes = PATHOLOGIES.colecistectomia.stages.examenes

describe('findPendingPrestacion', () => {
  it('devuelve la primera prestación si no hay citas registradas', () => {
    expect(findPendingPrestacion(examenes, 'examenes', [])?.id).toBe('hemograma')
  })

  it('salta las prestaciones ya realizadas', () => {
    const appointments: Appointment[] = [
      {
        id: 'a1',
        caseId: 'c1',
        stageId: 'examenes',
        prestacionId: 'hemograma',
        kind: 'examen',
        date: '2026-08-01',
        time: '08:00',
        status: 'realizada',
      },
    ]
    expect(findPendingPrestacion(examenes, 'examenes', appointments)?.id).toBe('ecg-cardiologica')
  })

  it('devuelve null si todas las prestaciones ya se realizaron', () => {
    const appointments: Appointment[] = examenes.prestaciones.map((p, i) => ({
      id: `a${i}`,
      caseId: 'c1',
      stageId: 'examenes',
      prestacionId: p.id,
      kind: 'examen',
      date: '2026-08-01',
      time: '08:00',
      status: 'realizada',
    }))
    expect(findPendingPrestacion(examenes, 'examenes', appointments)).toBeNull()
  })

  it('no cuenta una cita "pendiente" (aún no realizada) como completada', () => {
    const appointments: Appointment[] = [
      {
        id: 'a1',
        caseId: 'c1',
        stageId: 'examenes',
        prestacionId: 'hemograma',
        kind: 'examen',
        date: null,
        time: null,
        status: 'pendiente',
      },
    ]
    expect(findPendingPrestacion(examenes, 'examenes', appointments)?.id).toBe('hemograma')
  })

  it('no cuenta como completada una prestación "realizada" registrada en OTRA etapa', () => {
    // Cita realizada con prestacionId 'hemograma' pero etiquetada en la etapa 'garantia',
    // no en 'examenes' (la etapa real a la que pertenece 'hemograma'). Antes del fix,
    // findPendingPrestacion ignoraba stageId y esto marcaba 'hemograma' como hecho
    // incorrectamente al consultar la etapa 'examenes'.
    const appointments: Appointment[] = [
      {
        id: 'a1',
        caseId: 'c1',
        stageId: 'garantia',
        prestacionId: 'hemograma',
        kind: 'examen',
        date: '2026-08-01',
        time: '08:00',
        status: 'realizada',
      },
    ]
    expect(findPendingPrestacion(examenes, 'examenes', appointments)?.id).toBe('hemograma')
  })
})

describe('getPrestacion', () => {
  it('encuentra una prestación por id dentro de una etapa', () => {
    expect(getPrestacion(examenes, 'ecg-cardiologica')?.nombre).toBe('ECG y evaluación cardiológica')
  })

  it('devuelve undefined si el id no existe en la etapa', () => {
    expect(getPrestacion(examenes, 'no-existe')).toBeUndefined()
  })
})
