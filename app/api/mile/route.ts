// app/api/mile/route.ts
import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { CURRENT_CASE } from '@/lib/ges/cases'
import { PATHOLOGIES } from '@/lib/ges/pathologies'
import { CENTERS } from '@/lib/ges/centers'
import { PATIENT } from '@/lib/ges/patients'
import { APPOINTMENTS } from '@/lib/ges/appointments'
import { buildMileSystemPrompt } from '@/lib/mile/system-prompt'
import type { MileMessage } from '@/lib/mile/types'

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { messages?: MileMessage[] }
    const messages = body.messages ?? []

    // La API de Anthropic exige que el primer mensaje sea role "user". mileMessages
    // arranca con un mensaje de bienvenida de Mile (from: 'mile') — se descarta junto
    // con cualquier mensaje líder de Mile antes del primer mensaje del paciente.
    const firstUserIndex = messages.findIndex((m) => m.from === 'me')
    const history = firstUserIndex === -1 ? [] : messages.slice(firstUserIndex)

    if (history.length === 0) {
      return NextResponse.json({ error: true })
    }

    const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
    const stage = pathology.stages[CURRENT_CASE.currentStage]
    const center = CENTERS[CURRENT_CASE.centerId]
    const caseAppointments = APPOINTMENTS.filter((a) => a.caseId === CURRENT_CASE.id)

    const system = buildMileSystemPrompt({
      patient: PATIENT,
      gesCase: CURRENT_CASE,
      pathology,
      stage,
      center,
      appointments: caseAppointments,
    })

    // Instanciado dentro del try: si ANTHROPIC_API_KEY falta, el constructor puede
    // lanzar, y debe caer en el mismo fallback que cualquier otro error de la API.
    const client = new Anthropic({ timeout: 15_000, maxRetries: 1 })

    const response = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 1024,
      system,
      messages: history.map((m) => ({
        role: m.from === 'me' ? ('user' as const) : ('assistant' as const),
        content: m.text,
      })),
    })

    if (response.stop_reason === 'refusal') {
      return NextResponse.json({ error: true })
    }

    const textBlock = response.content.find((block) => block.type === 'text')
    if (!textBlock || textBlock.type !== 'text') {
      return NextResponse.json({ error: true })
    }

    return NextResponse.json({ text: textBlock.text })
  } catch (err) {
    console.error('Error al llamar a Claude para Mile:', err instanceof Error ? err.message : 'unknown error')
    return NextResponse.json({ error: true })
  }
}
