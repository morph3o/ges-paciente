// lib/mile/reply.ts
import { findPendingPrestacion, getPrestacion } from '../ges/scheduling'
import { formatFullDate } from '../format'
import type { MileContext } from './types'

const GES_INFO =
  'GES (Garantías Explícitas en Salud) es un beneficio de ley en Chile que asegura acceso, oportunidad, protección financiera y calidad para el tratamiento de más de 90 problemas de salud, incluyendo el tuyo. Cada etapa de tu proceso tiene plazos legales que el sistema de salud debe cumplir.'

export function mileReply(text: string, context: MileContext): string {
  const t = text.toLowerCase()
  const { pathology, stage, gesCase, center, appointments, patient } = context

  // 1. Etapa actual / progreso
  if (t.includes('etapa') || t.includes('estado') || t.includes('progreso') || t.includes('va mi')) {
    return `Tu GES está en la etapa de ${stage.title}. ${stage.description}`
  }

  // 2. Preparación / ayuno
  if (t.includes('ayun') || t.includes('prepar') || t.includes('antes') || t.includes('examen')) {
    const withPrep = stage.prestaciones.find((p) => p.prep)
    if (!withPrep?.prep) {
      return `Para la etapa de ${stage.title} no tienes una preparación especial pendiente. Si tienes dudas puntuales, cuéntame qué examen o procedimiento te preocupa.`
    }
    const highlight = withPrep.prep.highlight ? `${withPrep.prep.highlight}. ` : ''
    return `${highlight}${withPrep.prep.steps.join(' ')}`
  }

  // 3. Centro de salud / cómo llegar
  if (
    t.includes('centro') ||
    t.includes('cirug') ||
    t.includes('pabell') ||
    t.includes('donde') ||
    t.includes('dónde') ||
    t.includes('hospital')
  ) {
    return `Tu cirugía/cita está asignada a ${center.name}, ${center.address}, ${center.commune}. En la pestaña Centro encuentras el horario y cómo llegar.`
  }

  // 4. Próxima cita
  if (t.includes('cita') || t.includes('hora') || t.includes('agend')) {
    const stageAppointments = appointments.filter((a) => a.stageId === gesCase.currentStage)
    const agendada = stageAppointments.find((a) => a.status === 'agendada')
    if (agendada) {
      const prestacion = getPrestacion(stage, agendada.prestacionId)
      return `Tienes una cita agendada para "${prestacion?.nombre ?? 'tu próxima prestación'}" el ${formatFullDate(agendada.date!)} a las ${agendada.time}. Revisa el detalle en la pestaña Citas.`
    }
    const pending = findPendingPrestacion(stage, gesCase.currentStage, appointments)
    if (pending) {
      return `Aún no tienes fecha asignada para "${pending.nombre}". Tu centro de salud te avisará cuando esté agendada — revisa la pestaña Citas para ver el estado.`
    }
    return 'No tienes citas pendientes en esta etapa. Puedes revisar tu historial completo en la pestaña Citas.'
  }

  // 5. Qué es GES en general / plazos legales
  if (
    t.includes('qué es ges') ||
    t.includes('que es ges') ||
    t.includes('garantía') ||
    t.includes('garantia') ||
    t.includes('derecho') ||
    t.includes('plazo legal')
  ) {
    const plazo = stage.prestaciones.find((p) => p.plazo)?.plazo
    return plazo ? `${GES_INFO} Para tu etapa actual, el plazo legal es: ${plazo}.` : GES_INFO
  }

  // 6. Urgencia — guía genérica, NUNCA lee patient.emergencyContact
  if (t.includes('urgencia') || t.includes('emergencia') || t.includes('grave') || t.includes('dolor fuerte')) {
    return `Si es una urgencia, dirígete a Urgencias de ${center.name} o llama al SAMU (131). Esto no reemplaza la atención médica inmediata.`
  }

  // 7. Sobre la patología activa
  if (t.includes(pathology.name.toLowerCase()) || t.includes('mi condición') || t.includes('mi condicion')) {
    const ageRangeText = pathology.ageRange ? ` Es una guía GES orientada a pacientes de ${pathology.ageRange}.` : ''
    return `Tu proceso GES es por ${pathology.name}.${ageRangeText} Puedo contarte sobre tu etapa actual, preparación de exámenes, tu centro asignado o los plazos legales — pregúntame lo que necesites.`
  }

  // 8. Saludo / despedida
  if (t.includes('hola') || t.includes('buenas') || t.includes('gracias') || t.includes('chao')) {
    return `¡Hola, ${patient.firstName}! Estoy aquí para acompañarte en tu proceso de ${pathology.name}. Pregúntame lo que necesites.`
  }

  // 9. Fallback
  return `Buena pregunta. Puedo ayudarte con tu etapa actual, preparación de exámenes, tu centro asignado, tus citas, los plazos legales de GES en general, o tu ${pathology.name.toLowerCase()}. ¿Sobre cuál te gustaría saber más?`
}
