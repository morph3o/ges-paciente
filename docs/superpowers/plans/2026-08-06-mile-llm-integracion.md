# Mile con LLM real — integración con Claude Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar `mileReply()` (keyword-matching) como respuesta principal del chat de Mile
por una llamada real a Claude (`claude-haiku-4-5`), con el `MileContext` del paciente inyectado
en el system prompt, y `mileReply()` conservado como fallback silencioso ante cualquier fallo.

**Architecture:** Ruta API `app/api/mile/route.ts` (Next.js Route Handler) recibe el historial
de mensajes, reconstruye el contexto del paciente server-side desde `lib/ges/*`, arma el system
prompt vía `lib/mile/system-prompt.ts`, y llama a Claude sin streaming. `mile-chat.tsx` llama a
esta ruta en vez de usar el `setTimeout` mock; si la ruta responde `{error:true}` o el `fetch`
falla, usa `mileReply()` local sin que el paciente note la diferencia.

**Tech Stack:** Next.js 16 App Router, TypeScript, `@anthropic-ai/sdk`, `claude-haiku-4-5`.

## Global Constraints

- Sin tests unitarios/automatizados persistidos (política de MVP de hackathon ya establecida en
  este proyecto). Verificación: `pnpm exec tsc --noEmit` + smoke tests manuales descritos en
  cada tarea.
- Modelo: `claude-haiku-4-5` exacto (elegido explícitamente por el usuario sobre Opus/Sonnet por
  costo/velocidad).
- Sin streaming: la ruta API espera la respuesta completa de Claude y la devuelve entera
  (`client.messages.create`, no `.stream()`).
- La ruta API SIEMPRE responde HTTP 200, tanto en éxito (`{text: string}`) como en error
  (`{error: true}`) — nunca un status 4xx/5xx propio. Un error real de red (`fetch` rechaza la
  promesa) es el único caso que llega al cliente como excepción.
- El cliente instancia el cliente de Anthropic (`new Anthropic()`) DENTRO del `try` del handler,
  no a nivel de módulo — si `ANTHROPIC_API_KEY` no está seteada, el constructor puede lanzar, y
  necesitamos que ese caso caiga en el mismo fallback, no que rompa el route handler al cargarlo.
- Nunca loguear el contenido de los mensajes del paciente (`console.error` solo con el tipo de
  error, no con datos del body).
- `emergencyContact` del paciente NUNCA se incluye en el contexto pasado al system prompt.
- Gestor de paquetes: `pnpm` (ver `packageManager` en `package.json`).

---

### Task 1: Dependencia `@anthropic-ai/sdk` y plantilla de env

**Files:**
- Modify: `package.json` (dependencia agregada por `pnpm add`)
- Create: `.env.local.example`

**Interfaces:**
- Produces: dependencia `@anthropic-ai/sdk` disponible para import en Tasks 2-3.

- [ ] **Step 1: Instalar el SDK**

Run: `pnpm add @anthropic-ai/sdk`

- [ ] **Step 2: Verificar que se agregó a `package.json`**

Run: `grep '"@anthropic-ai/sdk"' package.json`
Expected: una línea con el paquete y su versión, dentro de `"dependencies"`.

- [ ] **Step 3: Crear plantilla de variables de entorno**

Create `.env.local.example`:

```
# Copia este archivo a .env.local y completa tu API key de Anthropic.
# .env.local NUNCA se commitea (ya está en .gitignore vía .env*.local).
ANTHROPIC_API_KEY=
```

- [ ] **Step 4: Verificar que `.env.local.example` no está ignorado por git**

Run: `git check-ignore -q .env.local.example; echo $?`
Expected: `1` (no ignorado — el patrón `.env*.local` no matchea `.env.local.example` porque no
termina en `.local`, pero confirmar igual antes de commitear).

- [ ] **Step 5: Commit**

```bash
git add package.json pnpm-lock.yaml .env.local.example
git commit -m "feat: agrega dependencia @anthropic-ai/sdk y plantilla de env para Mile"
```

---

### Task 2: System prompt dinámico (`lib/mile/system-prompt.ts`)

**Files:**
- Create: `lib/mile/system-prompt.ts`

**Interfaces:**
- Consumes: `MileContext` de `lib/mile/types.ts` (ya existe: `{ patient, gesCase, pathology,
  stage, center, appointments }`), `findPendingPrestacion(stage, stageId, appointments):
  Prestacion | null` de `lib/ges/scheduling.ts`, `formatFullDate(iso: string): string` de
  `lib/format.ts`.
- Produces: `buildMileSystemPrompt(context: MileContext): string` — consumido por Task 3
  (`app/api/mile/route.ts`).

- [ ] **Step 1: Escribir `lib/mile/system-prompt.ts`**

Create `lib/mile/system-prompt.ts`:

```ts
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
```

- [ ] **Step 2: Verificar tipos**

Run: `pnpm exec tsc --noEmit`
Expected: sin errores relacionados a `lib/mile/system-prompt.ts`.

- [ ] **Step 3: Verificación manual del texto generado**

Create a disposable scratch file `lib/mile/_scratch-system-prompt.ts` (NOT committed — delete
before Step 4):

```ts
import { buildMileSystemPrompt } from './system-prompt'
import { CURRENT_CASE } from '../ges/cases'
import { PATHOLOGIES } from '../ges/pathologies'
import { CENTERS } from '../ges/centers'
import { PATIENT } from '../ges/patients'
import { APPOINTMENTS } from '../ges/appointments'

const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
const stage = pathology.stages[CURRENT_CASE.currentStage]
const center = CENTERS[CURRENT_CASE.centerId]
const appointments = APPOINTMENTS.filter((a) => a.caseId === CURRENT_CASE.id)

console.log(
  buildMileSystemPrompt({
    patient: PATIENT,
    gesCase: CURRENT_CASE,
    pathology,
    stage,
    center,
    appointments,
  }),
)
```

Run: `pnpm exec tsx lib/mile/_scratch-system-prompt.ts` (o `npx tsx ...` si `tsx` no está
instalado globalmente, instalar con `pnpm dlx tsx lib/mile/_scratch-system-prompt.ts`).

Expected: texto del system prompt impreso en consola, sin `undefined`/`NaN`, con la etapa,
centro y citas reales del `CURRENT_CASE` visibles. Confirmar visualmente que
`patient.emergencyContact` NO aparece en ningún lado del texto (no se importó ni se usó).

Delete `lib/mile/_scratch-system-prompt.ts` after verifying — never commit it.

- [ ] **Step 4: Commit**

```bash
git add lib/mile/system-prompt.ts
git commit -m "feat: agrega buildMileSystemPrompt con grounding dinamico del contexto GES"
```

---

### Task 3: Ruta API `app/api/mile/route.ts`

**Files:**
- Create: `app/api/mile/route.ts`

**Interfaces:**
- Consumes: `buildMileSystemPrompt` (Task 2), `MileMessage` de `lib/mile/types.ts`,
  `CURRENT_CASE` (`lib/ges/cases`), `PATHOLOGIES` (`lib/ges/pathologies`), `CENTERS`
  (`lib/ges/centers`), `PATIENT` (`lib/ges/patients`), `APPOINTMENTS` (`lib/ges/appointments`).
- Produces: `POST /api/mile` — request `{ messages: MileMessage[] }`, response `{ text: string
  }` o `{ error: true }` (siempre HTTP 200). Consumido por Task 4 (`mile-chat.tsx`).

- [ ] **Step 1: Crear el directorio y la ruta**

Create `app/api/mile/route.ts`:

```ts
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

  try {
    // Instanciado dentro del try: si ANTHROPIC_API_KEY falta, el constructor puede
    // lanzar, y debe caer en el mismo fallback que cualquier otro error de la API.
    const client = new Anthropic()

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
```

- [ ] **Step 2: Verificar tipos**

Run: `pnpm exec tsc --noEmit`
Expected: sin errores relacionados a `app/api/mile/route.ts`.

- [ ] **Step 3: Smoke test del fallback sin API key (sin necesitar una key real)**

Run (en una terminal): `pnpm dev`

Run (en otra terminal, con `ANTHROPIC_API_KEY` NO seteada en el entorno donde corre `pnpm dev`):

```bash
curl -s -X POST http://localhost:3000/api/mile \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"id":"welcome","from":"mile","text":"hola"},{"id":"me-1","from":"me","text":"¿en qué etapa estoy?"}]}'
```

Expected: `{"error":true}` con status HTTP 200 (verificar con `curl -i` si se quiere confirmar el
status explícitamente). Esto confirma que la ausencia de API key cae en el fallback en vez de
romper la ruta con un 500.

- [ ] **Step 4: Smoke test de éxito, SI hay una API key real disponible en el entorno**

Si `ANTHROPIC_API_KEY` está seteada (el humano la agregó a `.env.local` de forma local, fuera
de este plan), repetir el mismo `curl` del Step 3. Expected: `{"text":"..."}` con una respuesta
coherente sobre la etapa del `CURRENT_CASE`, mencionando datos reales (nombre de la etapa) sin
inventar fechas que no estén en `APPOINTMENTS`.

Si no hay key disponible en este entorno, dejar este step como verificado solo vía Step 3 y
anotarlo en el reporte de la tarea — no es bloqueante para continuar (la key la agrega el
humano después, per Global Constraints).

- [ ] **Step 5: Commit**

```bash
git add app/api/mile/route.ts
git commit -m "feat: agrega ruta API /api/mile que llama a Claude con fallback a error"
```

---

### Task 4: Integrar el chat con la API (`components/ges/mile-chat.tsx`)

**Files:**
- Modify: `components/ges/mile-chat.tsx`

**Interfaces:**
- Consumes: `POST /api/mile` (Task 3), `mileReply(text, context): string` (ya existe, sin
  cambios), `MileContext` de `lib/mile/types.ts`.

- [ ] **Step 1: Reemplazar `send()` para llamar a la API con fallback a `mileReply`**

En `components/ges/mile-chat.tsx`, cambiar la línea de import (línea 13) de:

```ts
import type { MileMessage } from '@/lib/mile/types'
```

a:

```ts
import type { MileContext, MileMessage } from '@/lib/mile/types'
```

Luego reemplazar la función `send` completa (líneas 36-54 del archivo actual):

```ts
  const send = (text: string) => {
    const value = text.trim()
    if (!value || typing) return
    setInput('')

    const context: MileContext = {
      patient: PATIENT,
      gesCase: CURRENT_CASE,
      pathology,
      stage,
      center,
      appointments: caseAppointments,
    }

    const nextMessages: MileMessage[] = [
      ...messages,
      { id: `me-${Date.now()}`, from: 'me', text: value },
    ]
    onMessagesChange(nextMessages)
    setTyping(true)

    fetch('/api/mile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: nextMessages }),
    })
      .then((res) => res.json())
      .then((data: { text?: string; error?: boolean }) => {
        const reply = data.text ?? mileReply(value, context)
        onMessagesChange((prev) => [...prev, { id: `mile-${Date.now()}`, from: 'mile', text: reply }])
      })
      .catch(() => {
        const reply = mileReply(value, context)
        onMessagesChange((prev) => [...prev, { id: `mile-${Date.now()}`, from: 'mile', text: reply }])
      })
      .finally(() => setTyping(false))
  }
```

- [ ] **Step 2: Verificar tipos**

Run: `pnpm exec tsc --noEmit`
Expected: sin errores relacionados a `components/ges/mile-chat.tsx`.

- [ ] **Step 3: Smoke test manual en el navegador — camino de fallback**

Con `pnpm dev` corriendo y `ANTHROPIC_API_KEY` NO seteada (o inválida), abrir la app, ir a la
tab Mile, y enviar una pregunta (ej. "¿en qué etapa estoy?"). Expected: el chat responde con el
texto de `mileReply()` (el mismo comportamiento que tenía el mock antes de esta feature), sin
ningún error visible en la UI, y sin quedar el indicador "escribiendo..." colgado.

- [ ] **Step 4: Smoke test manual en el navegador — camino de éxito, SI hay API key real**

Con `ANTHROPIC_API_KEY` válida en `.env.local`, repetir el mismo flujo. Expected: la respuesta
ya no es el texto fijo de `mileReply()` — es una respuesta generada por Claude, coherente con el
contexto del paciente. Probar también una pregunta fuera de tema (ej. "¿qué día es hoy?") y
confirmar que Mile redirige a su rol en vez de responder la pregunta literal.

Si no hay key disponible en este entorno, dejar este step anotado como no verificable
localmente — no bloquea completar la tarea (la key la agrega el humano después).

- [ ] **Step 5: Commit**

```bash
git add components/ges/mile-chat.tsx
git commit -m "feat: mile-chat.tsx llama a /api/mile con fallback a mileReply ante error"
```
