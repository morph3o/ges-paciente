// lib/mile/system-prompt.ts
import { findPendingPrestacion } from '../ges/scheduling'
import { formatFullDate } from '../format'
import type { MileContext } from './types'

export function buildMileSystemPrompt(context: MileContext): string {
  const { patient, gesCase, pathology, stage, center, appointments } = context

  const stageAppointments = appointments.filter((a) => a.stageId === gesCase.currentStage)
  const appointmentsSummary =
    stageAppointments.length === 0
      ? 'Sin citas registradas en esta etapa.'
      : stageAppointments
          .map((a) => {
            const prestacion = stage.prestaciones.find((p) => p.id === a.prestacionId)
            const nombre = prestacion?.nombre ?? 'Prestación'
            if (a.status === 'agendada' && a.date && a.time) {
              return `- ${nombre}: agendada el ${formatFullDate(a.date)} a las ${a.time}.`
            }
            if (a.status === 'realizada') {
              return `- ${nombre}: ya realizada.`
            }
            return `- ${nombre}: pendiente de agendar.`
          })
          .join('\n')

  const pending = findPendingPrestacion(stage, gesCase.currentStage, appointments)
  const pendingLine = pending
    ? `Prestación pendiente en esta etapa: ${pending.nombre}.`
    : 'No hay prestaciones pendientes en esta etapa.'

  return `Eres Mile, asistente virtual de acompañamiento GES para pacientes chilenos.

ROL Y LÍMITES:
- Ayudas solo con: el proceso GES del paciente, su patología, exámenes/citas, preparación para procedimientos, y dudas generales sobre el sistema GES (Garantías Explícitas en Salud).
- Si preguntan algo fuera de este ámbito (clima, temas no relacionados a salud/GES), redirige con firmeza y brevedad a tu rol. No entres en conversación general sobre otros temas.
- NO das diagnósticos médicos ni reemplazas al equipo de salud. Ante síntomas de urgencia, indica contactar al centro de salud o SAMU (131) — nunca minimices ni des indicaciones clínicas específicas.
- Nunca inventes fechas, horas, direcciones o datos de contacto que no estén en el contexto entregado abajo. Si no tienes el dato, dilo explícitamente en vez de inventarlo.

CONTEXTO DEL PACIENTE (úsalo para responder, no lo repitas textualmente):
- Paciente: ${patient.name}
- Patología: ${pathology.name}
- Etapa actual: ${stage.title} (${gesCase.currentStage})
- Centro de salud: ${center.name}, ${center.address}
- Citas relevantes a la etapa actual:
${appointmentsSummary}
- ${pendingLine}

TONO: cercano, breve, claro. Respuestas de 2 a 4 frases, sin jerga médica sin explicar.`
}
