# Mock del agente conversacional Mile Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Agregar una pestaña "Mile" con un chat mock (sin backend) cuyas respuestas por keyword-matching interpolan datos reales del caso GES activo (`lib/ges/*`), accesible desde un botón central elevado en el `BottomNav`.

**Architecture:** Módulo `lib/mile/` hermano de `lib/ges/` con tipos y una función pura `mileReply(text, context)`; `components/ges/mile-chat.tsx` es UI pura que arma el `MileContext` desde `lib/ges/*` y delega la respuesta a `mileReply`; el estado de mensajes se levanta a `app/page.tsx` para sobrevivir cambios de tab.

**Tech Stack:** Next.js 16, React 19, TypeScript. Sin backend, sin tests automatizados (MVP de hackathon).

Referencia: `docs/superpowers/specs/2026-08-06-mile-chat-mock-design.md`

## Global Constraints

- **Sin tests unitarios en esta iteración** (MVP de hackathon, decisión explícita del usuario). Ningún archivo de este plan lleva un `*.test.ts` persistido. La verificación de `lib/mile/reply.ts` usa un archivo de scratch temporal que se descarta antes de commitear (ver Task 2).
- Las respuestas de Mile SIEMPRE se arman interpolando `MileContext` (datos reales de `lib/ges/*`) — nunca texto fijo hardcodeado para una sola patología.
- El intent de "urgencia" da una guía genérica (nombre del centro asignado + SAMU 131). NUNCA lee ni recita `patient.emergencyContact` — ese dato es a quién contactar al paciente, no información que Mile deba repetirle.
- `lib/mile/` es un módulo hermano de `lib/ges/` (no un archivo dentro de `lib/ges/`), aunque importa tipos y datos desde ahí.
- El estado de `mileMessages` vive en `app/page.tsx` (no dentro de `MileChat`), para sobrevivir el desmontaje del componente al cambiar de tab.
- El FAB de Mile en `BottomNav` muestra un punto verde "en línea" estático — NO es un contador de mensajes no leídos.
- No se modifica `lib/ges/*` en este plan — solo se consume.

---

### Task 1: Tipos y sugerencias dinámicas de Mile

**Files:**
- Create: `lib/mile/types.ts`
- Create: `lib/mile/suggestions.ts`

**Interfaces:**
- Consumes: `Appointment`, `GesCase`, `HealthCenter`, `Pathology`, `PathologyId`, `Patient`, `Stage` (de `lib/ges/types.ts`, import relativo `../ges/types`)
- Produces: `MileSender`, `MileMessage`, `MileContext` (tipos); `getSuggestions(pathology: Pathology): string[]`

- [ ] **Step 1: Escribir `lib/mile/types.ts`**

```ts
// lib/mile/types.ts
import type { Appointment, GesCase, HealthCenter, Pathology, Patient, Stage } from '../ges/types'

export type MileSender = 'mile' | 'me'

export type MileMessage = {
  id: string
  from: MileSender
  text: string
}

export type MileContext = {
  patient: Patient
  gesCase: GesCase
  pathology: Pathology
  stage: Stage
  center: HealthCenter
  /** Ya filtradas por gesCase.id */
  appointments: Appointment[]
}
```

- [ ] **Step 2: Escribir `lib/mile/suggestions.ts`**

```ts
// lib/mile/suggestions.ts
import type { Pathology, PathologyId } from '../ges/types'

const SUGGESTIONS_BY_PATHOLOGY: Record<PathologyId, string[]> = {
  colecistectomia: [
    '¿En qué etapa va mi GES?',
    '¿Cuánto debo ayunar antes del examen?',
    '¿Dónde será mi cirugía?',
    '¿Qué es GES?',
  ],
  endoprotesis_cadera: [
    '¿En qué etapa va mi GES?',
    '¿Cómo preparo mi hogar antes de la cirugía?',
    '¿Qué es la atención kinesiológica después de la cirugía?',
    '¿Qué es GES?',
  ],
}

export function getSuggestions(pathology: Pathology): string[] {
  return SUGGESTIONS_BY_PATHOLOGY[pathology.id]
}
```

- [ ] **Step 3: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores (ningún archivo los importa todavía, pero deben ser sintácticamente válidos).

- [ ] **Step 4: Commit**

```bash
git add lib/mile/types.ts lib/mile/suggestions.ts
git commit -m "feat: agregar tipos y sugerencias dinámicas de Mile"
```

---

### Task 2: Motor de respuestas `mileReply`

**Files:**
- Create: `lib/mile/reply.ts`

**Interfaces:**
- Consumes: `MileContext` (Task 1, `./types`), `findPendingPrestacion` (`lib/ges/scheduling.ts`, import relativo `../ges/scheduling`)
- Produces: `mileReply(text: string, context: MileContext): string`

Este archivo no lleva test persistido (ver Global Constraints). Se verifica con un archivo de
scratch temporal apoyado en la infraestructura de Vitest ya instalada en el repo (el nombre
`*.test.ts` es necesario para que `vitest.config.ts` lo recoja), que se borra antes de
commitear — no es un test unitario del proyecto, es solo una forma de ejecutar la función real
contra casos concretos antes de dar por buena la implementación.

- [ ] **Step 1: Implementar `lib/mile/reply.ts`**

```ts
// lib/mile/reply.ts
import { findPendingPrestacion } from '../ges/scheduling'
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

  // 4. Próxima cita / agendamiento
  if (t.includes('cita') || t.includes('hora') || t.includes('agend')) {
    const pending = findPendingPrestacion(stage, gesCase.currentStage, appointments)
    if (pending) {
      return `Aún te falta agendar "${pending.nombre}". Puedes hacerlo desde la pestaña Agendar.`
    }
    const ultimaRealizada = [...appointments]
      .filter((a) => a.status === 'realizada')
      .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))[0]
    if (ultimaRealizada) {
      return `No tienes prestaciones pendientes por agendar en esta etapa. Tu última cita registrada fue el ${ultimaRealizada.date}.`
    }
    return 'No tienes citas pendientes por agendar en esta etapa. Puedes revisar el detalle en la pestaña Agendar.'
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
```

**Nota de implementación:** el intent 7 del spec mencionaba "mi cirugía" como keyword de ejemplo,
pero esa frase contiene la substring `cirug`, que el intent 3 (posición anterior en el orden de
evaluación) ya captura — quedaría inalcanzable. Se omite del intent 7 y se mantiene `mi condición`
como alternativa; el disparo por nombre de la patología (`pathology.name`) sigue cubriendo el caso
principal.

- [ ] **Step 2: Verificación manual con un archivo de scratch (NO se commitea)**

Crear temporalmente `lib/mile/reply.manual-check.test.ts`:

```ts
// lib/mile/reply.manual-check.test.ts — NO COMMITEAR, solo verificación manual
import { describe, it, expect } from 'vitest'
import { mileReply } from './reply'
import { PATHOLOGIES } from '../ges/pathologies'
import { CASES } from '../ges/cases'
import { CENTERS } from '../ges/centers'
import { PATIENT } from '../ges/patients'
import { APPOINTMENTS } from '../ges/appointments'
import type { MileContext } from './types'

function contextFor(caseIndex: 0 | 1): MileContext {
  const gesCase = CASES[caseIndex]
  const pathology = PATHOLOGIES[gesCase.pathologyId]
  const stage = pathology.stages[gesCase.currentStage]
  const center = CENTERS[gesCase.centerId]
  const appointments = APPOINTMENTS.filter((a) => a.caseId === gesCase.id)
  return { patient: PATIENT, gesCase, pathology, stage, center, appointments }
}

describe('mileReply manual check', () => {
  it('etapa (colecistectomia)', () => {
    const reply = mileReply('¿en qué etapa va mi ges?', contextFor(0))
    console.log('ETAPA:', reply)
    expect(reply).toContain('Exámenes prequirúrgicos')
  })

  it('ayuno (colecistectomia)', () => {
    const reply = mileReply('cuánto debo ayunar', contextFor(0))
    console.log('AYUNO:', reply)
    expect(reply).toContain('Ayuno de 8 a 12 horas')
  })

  it('centro (colecistectomia)', () => {
    const reply = mileReply('dónde es mi cirugía', contextFor(0))
    console.log('CENTRO:', reply)
    expect(reply).toContain('Hospital Clínico San Borja Arriarán')
  })

  it('cita pendiente (colecistectomia)', () => {
    const reply = mileReply('tengo hora agendada', contextFor(0))
    console.log('CITA:', reply)
    expect(reply).toContain('Hemograma')
  })

  it('qué es ges', () => {
    const reply = mileReply('qué es ges', contextFor(0))
    console.log('GES:', reply)
    expect(reply).toContain('Garantías Explícitas en Salud')
  })

  it('urgencia — no debe mencionar el contacto de emergencia', () => {
    const reply = mileReply('esto es una urgencia', contextFor(0))
    console.log('URGENCIA:', reply)
    expect(reply).toContain('SAMU')
    expect(reply).not.toContain(PATIENT.emergencyContact.name)
  })

  it('patología (endoprotesis_cadera) — respuesta cambia con la patología activa', () => {
    const reply = mileReply('¿en qué etapa va mi ges?', contextFor(1))
    console.log('ETAPA ENDOPROTESIS:', reply)
    expect(reply).toContain('Confirmación diagnóstica')
  })

  it('saludo', () => {
    const reply = mileReply('hola', contextFor(0))
    console.log('SALUDO:', reply)
    expect(reply).toContain('María')
  })

  it('fallback', () => {
    const reply = mileReply('cuéntame un chiste', contextFor(0))
    console.log('FALLBACK:', reply)
    expect(reply.length).toBeGreaterThan(0)
  })
})
```

Run: `npx vitest run lib/mile/reply.manual-check.test.ts`
Expected: los 9 casos pasan (PASS). Revisar en la salida de `console.log` que las respuestas de
"etapa" cambian entre Colecistectomía y Endoprótesis de cadera (contextFor(0) vs contextFor(1)),
confirmando que no hay texto fijo.

- [ ] **Step 3: Borrar el archivo de scratch**

```bash
rm lib/mile/reply.manual-check.test.ts
git status --short
```

Expected: `lib/mile/reply.manual-check.test.ts` no aparece en `git status` (no se llegó a
trackear). Solo debe quedar `lib/mile/reply.ts` sin trackear/staged.

- [ ] **Step 4: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores.

- [ ] **Step 5: Commit**

```bash
git add lib/mile/reply.ts
git commit -m "feat: agregar motor de respuestas mileReply con datos dinámicos de lib/ges"
```

---

### Task 3: Copiar el avatar de Mile

**Files:**
- Create: `public/images/mile-dog.png` (copiado desde el repo de referencia)

**Interfaces:**
- Produces: asset estático servido en `/images/mile-dog.png`, consumido por Task 4 y Task 5.

- [ ] **Step 1: Copiar el archivo**

```bash
cp /Users/pierodivasto/Git/projects/impact-lab/mile/gestion-ges/public/images/mile-dog.png \
   /Users/pierodivasto/Git/projects/impact-lab/ges-paciente/public/images/mile-dog.png
```

- [ ] **Step 2: Verificar que se copió correctamente**

Run: `file public/images/mile-dog.png`
Expected: `PNG image data, 1024 x 1024, 8-bit/color RGB, non-interlaced` (mismo resultado que el
archivo de origen).

- [ ] **Step 3: Commit**

```bash
git add public/images/mile-dog.png
git commit -m "feat: agregar avatar de Mile"
```

---

### Task 4: `BottomNav` — FAB de Mile

**Files:**
- Modify: `components/ges/bottom-nav.tsx`

**Interfaces:**
- Consumes: asset `/images/mile-dog.png` (Task 3)
- Produces: `export type Tab = 'inicio' | 'agenda' | 'mile' | 'alertas' | 'centro'` (Task 6 depende de este tipo actualizado)

- [ ] **Step 1: Reescribir `components/ges/bottom-nav.tsx`**

```tsx
'use client'

import Image from 'next/image'
import { Home, CalendarDays, Bell, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'

export type Tab = 'inicio' | 'agenda' | 'mile' | 'alertas' | 'centro'

type Item = { id: Tab; label: string; icon: typeof Home }

const LEFT: Item[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'agenda', label: 'Agendar', icon: CalendarDays },
]
const RIGHT: Item[] = [
  { id: 'alertas', label: 'Alertas', icon: Bell },
  { id: 'centro', label: 'Centro', icon: MapPin },
]

function MileAvatar({ size, active }: { size: number; active: boolean }) {
  return (
    <span
      className={cn(
        'relative block overflow-hidden rounded-full transition-all',
        active ? 'ring-2 ring-primary ring-offset-2 ring-offset-card' : 'ring-1 ring-primary/20',
      )}
      style={{ width: size, height: size }}
    >
      <Image src="/images/mile-dog.png" alt="Mile" fill className="object-cover" sizes={`${size}px`} />
    </span>
  )
}

function NavItem({
  item,
  active,
  unread,
  onChange,
}: {
  item: Item
  active: boolean
  unread: number
  onChange: (tab: Tab) => void
}) {
  const Icon = item.icon
  return (
    <button
      type="button"
      onClick={() => onChange(item.id)}
      className="flex flex-1 flex-col items-center gap-1 py-2.5"
      aria-current={active ? 'page' : undefined}
    >
      <span
        className={cn(
          'relative flex h-8 w-14 items-center justify-center rounded-full transition-colors',
          active ? 'bg-primary/15 text-primary' : 'text-muted-foreground',
        )}
      >
        <Icon className="size-5" />
        {item.id === 'alertas' && unread > 0 && (
          <span className="absolute right-3 top-0.5 size-2 rounded-full bg-destructive" />
        )}
      </span>
      <span className={cn('text-[11px] font-medium', active ? 'text-primary' : 'text-muted-foreground')}>
        {item.label}
      </span>
    </button>
  )
}

export function BottomNav({
  active,
  unread,
  onChange,
}: {
  active: Tab
  unread: number
  onChange: (tab: Tab) => void
}) {
  return (
    <nav
      className="sticky bottom-0 z-20 border-t border-border/70 bg-card/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      aria-label="Navegación principal"
    >
      <ul className="mx-auto flex max-w-md items-end justify-around">
        {LEFT.map((item) => (
          <li key={item.id} className="flex-1">
            <NavItem item={item} active={item.id === active} unread={unread} onChange={onChange} />
          </li>
        ))}

        <li className="flex-1">
          <button
            type="button"
            onClick={() => onChange('mile')}
            aria-current={active === 'mile' ? 'page' : undefined}
            className="flex w-full flex-col items-center"
          >
            <span
              className={cn(
                'relative -mt-7 flex items-center justify-center rounded-full bg-card p-1 shadow-lg transition-transform',
                active === 'mile' ? 'scale-105' : '',
              )}
            >
              <MileAvatar size={52} active={active === 'mile'} />
              <span className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full border-2 border-card bg-success">
                <span className="size-1.5 rounded-full bg-success-foreground" />
              </span>
            </span>
            <span
              className={cn(
                'mt-0.5 pb-2.5 text-[11px] font-semibold',
                active === 'mile' ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              Mile
            </span>
          </button>
        </li>

        {RIGHT.map((item) => (
          <li key={item.id} className="flex-1">
            <NavItem item={item} active={item.id === active} unread={unread} onChange={onChange} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
```

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores. `app/page.tsx` usa `{tab === 'mile' && ...}` (condicionales `&&`, no un
`switch` exhaustivo), así que ampliar el `Tab` union con `'mile'` no rompe la compilación —
simplemente no hay ninguna rama que lo maneje todavía en `page.tsx`. Hacer click en el botón
Mile no renderizará contenido hasta la Task 6; es el comportamiento esperado y transitorio.

- [ ] **Step 3: Verificar visualmente**

Run: `npm run dev`, abrir `http://localhost:3000`.
Expected: la barra inferior muestra 5 elementos — Inicio, Agendar, el avatar circular elevado de
Mile al centro (con el punto verde), Alertas, Centro. Al hacer click en Mile, el ícono se activa
(ring azul, escala) pero el área principal queda vacía (esperado hasta Task 6). Detener el
servidor.

- [ ] **Step 4: Commit**

```bash
git add components/ges/bottom-nav.tsx
git commit -m "feat: agregar FAB de Mile al BottomNav"
```

---

### Task 5: Componente `MileChat`

**Files:**
- Create: `components/ges/mile-chat.tsx`

**Interfaces:**
- Consumes: `MileMessage` (Task 1, `@/lib/mile/types`), `mileReply` (Task 2, `@/lib/mile/reply`), `getSuggestions` (Task 1, `@/lib/mile/suggestions`), `CURRENT_CASE` (`@/lib/ges/cases`), `PATHOLOGIES` (`@/lib/ges/pathologies`), `CENTERS` (`@/lib/ges/centers`), `PATIENT` (`@/lib/ges/patients`), `APPOINTMENTS` (`@/lib/ges/appointments`), asset `/images/mile-dog.png` (Task 3)
- Produces: `export function MileChat({ messages, onMessagesChange }: { messages: MileMessage[]; onMessagesChange: Dispatch<SetStateAction<MileMessage[]>> })` — Task 6 lo consume así.

- [ ] **Step 1: Escribir `components/ges/mile-chat.tsx`**

```tsx
'use client'

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import Image from 'next/image'
import { Send, Sparkles } from 'lucide-react'
import { CURRENT_CASE } from '@/lib/ges/cases'
import { PATHOLOGIES } from '@/lib/ges/pathologies'
import { CENTERS } from '@/lib/ges/centers'
import { PATIENT } from '@/lib/ges/patients'
import { APPOINTMENTS } from '@/lib/ges/appointments'
import { mileReply } from '@/lib/mile/reply'
import { getSuggestions } from '@/lib/mile/suggestions'
import type { MileMessage } from '@/lib/mile/types'

export function MileChat({
  messages,
  onMessagesChange,
}: {
  messages: MileMessage[]
  onMessagesChange: Dispatch<SetStateAction<MileMessage[]>>
}) {
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
  const stage = pathology.stages[CURRENT_CASE.currentStage]
  const center = CENTERS[CURRENT_CASE.centerId]
  const caseAppointments = APPOINTMENTS.filter((a) => a.caseId === CURRENT_CASE.id)
  const suggestions = getSuggestions(pathology)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const send = (text: string) => {
    const value = text.trim()
    if (!value || typing) return
    setInput('')
    onMessagesChange((prev) => [...prev, { id: `me-${Date.now()}`, from: 'me', text: value }])
    setTyping(true)
    window.setTimeout(() => {
      const reply = mileReply(value, {
        patient: PATIENT,
        gesCase: CURRENT_CASE,
        pathology,
        stage,
        center,
        appointments: caseAppointments,
      })
      onMessagesChange((prev) => [...prev, { id: `mile-${Date.now()}`, from: 'mile', text: reply }])
      setTyping(false)
    }, 900)
  }

  return (
    <div className="flex h-[calc(100dvh-9.5rem)] flex-col">
      {/* Encabezado de Mile */}
      <div className="flex items-center gap-3 border-b border-border/70 pb-4 pt-2">
        <div className="relative size-11 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/25">
          <Image src="/images/mile-dog.png" alt="Mile" fill className="object-cover" sizes="44px" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-base font-semibold leading-tight">Mile</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-success" />
            Tu compañero GES, siempre contigo
          </p>
        </div>
      </div>

      {/* Mensajes */}
      <div className="flex-1 space-y-3 overflow-y-auto py-4">
        {messages.map((m) =>
          m.from === 'mile' ? (
            <div key={m.id} className="flex items-end gap-2">
              <div className="relative size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-primary/20">
                <Image src="/images/mile-dog.png" alt="" fill className="object-cover" sizes="28px" />
              </div>
              <div className="max-w-[78%] rounded-2xl rounded-bl-md bg-card px-4 py-2.5 text-sm leading-relaxed text-card-foreground shadow-sm ring-1 ring-border/60">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[78%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground">
                {m.text}
              </div>
            </div>
          ),
        )}

        {typing && (
          <div className="flex items-end gap-2">
            <div className="relative size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-primary/20">
              <Image src="/images/mile-dog.png" alt="" fill className="object-cover" sizes="28px" />
            </div>
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-card px-4 py-3 shadow-sm ring-1 ring-border/60">
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.2s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.1s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60" />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Sugerencias */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 pb-3">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              className="flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <Sparkles className="size-3" />
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Entrada de texto */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
        className="flex items-center gap-2 border-t border-border/70 pt-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              e.preventDefault()
              send(input)
            }
          }}
          placeholder="Escríbele a Mile..."
          aria-label="Mensaje para Mile"
          className="flex-1 rounded-full border border-border bg-card px-4 py-2.5 text-sm outline-none ring-primary/30 focus:ring-2"
        />
        <button
          type="submit"
          disabled={!input.trim() || typing}
          aria-label="Enviar mensaje"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
        >
          <Send className="size-4" />
        </button>
      </form>
    </div>
  )
}
```

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores (el componente no está montado en ninguna página todavía, pero debe
type-checkear de forma aislada).

- [ ] **Step 3: Commit**

```bash
git add components/ges/mile-chat.tsx
git commit -m "feat: agregar componente MileChat"
```

---

### Task 6: Wiring en `app/page.tsx` y verificación final

**Files:**
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `MileChat` (Task 5), `MileMessage` (Task 1, `@/lib/mile/types`), `PATHOLOGIES` (`@/lib/ges/cases` + `@/lib/ges/pathologies`), `Tab` actualizado (Task 4)

- [ ] **Step 1: Reescribir `app/page.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { NOTIFICATIONS } from '@/lib/ges/notifications'
import { CURRENT_CASE } from '@/lib/ges/cases'
import { PATHOLOGIES } from '@/lib/ges/pathologies'
import { TopBar } from '@/components/ges/top-bar'
import { BottomNav, type Tab } from '@/components/ges/bottom-nav'
import { HomeView } from '@/components/ges/home-view'
import { NotificationsView } from '@/components/ges/notifications-view'
import { ScheduleView } from '@/components/ges/schedule-view'
import { CenterView } from '@/components/ges/center-view'
import { MileChat } from '@/components/ges/mile-chat'
import type { MileMessage } from '@/lib/mile/types'

function buildWelcomeMessage(): MileMessage {
  const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
  return {
    id: 'welcome',
    from: 'mile',
    text: `¡Hola! Soy Mile, tu compañero en tu proceso de ${pathology.name}. Estoy aquí para acompañarte y resolver tus dudas. ¿En qué te ayudo hoy?`,
  }
}

export default function Page() {
  const [tab, setTab] = useState<Tab>('inicio')
  const [notifications, setNotifications] = useState(
    NOTIFICATIONS.filter((n) => n.caseId === CURRENT_CASE.id),
  )
  const [mileMessages, setMileMessages] = useState<MileMessage[]>([buildWelcomeMessage()])

  const unread = notifications.filter((n) => !n.read).length

  const markAllRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))

  const goToTab = (t: Tab) => {
    setTab(t)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-background">
      <TopBar unread={unread} onBell={() => goToTab('alertas')} />

      <main className="flex-1 px-5 pb-6">
        {tab === 'inicio' && <HomeView onGoToSchedule={() => goToTab('agenda')} />}
        {tab === 'agenda' && <ScheduleView />}
        {tab === 'mile' && <MileChat messages={mileMessages} onMessagesChange={setMileMessages} />}
        {tab === 'alertas' && (
          <NotificationsView notifications={notifications} onMarkAllRead={markAllRead} />
        )}
        {tab === 'centro' && <CenterView />}
      </main>

      <BottomNav active={tab} unread={unread} onChange={goToTab} />
    </div>
  )
}
```

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores.

- [ ] **Step 3: Verificar visualmente — patología por defecto (Colecistectomía)**

Run: `npm run dev`, abrir `http://localhost:3000`, hacer click en el FAB de Mile.
Expected: se ve el header "Mile" con avatar y el punto verde, el mensaje de bienvenida menciona
"Colecistectomía Preventiva", 4 chips de sugerencias. Escribir "¿en qué etapa va mi GES?" y
enviar: tras ~900ms aparece la respuesta mencionando "Exámenes prequirúrgicos". Escribir "dónde
es mi cirugía": la respuesta menciona "Hospital Clínico San Borja Arriarán". Cambiar a la
pestaña Inicio y volver a Mile: la conversación sigue ahí (no se resetea). Detener el servidor.

- [ ] **Step 4: Verificar manualmente la segunda patología (Endoprótesis de cadera)**

En `lib/ges/cases.ts`, cambiar temporalmente (sin commitear):

```ts
export const CURRENT_CASE: GesCase = CASES[1]
```

Run: `npm run dev`, abrir la pestaña Mile.
Expected: el mensaje de bienvenida menciona "Endoprótesis Total de Cadera"; las sugerencias
cambian (mencionan preparar el hogar / kinesiología, no exámenes de sangre); preguntar "¿en qué
etapa va mi GES?" responde "Confirmación diagnóstica" (no "Exámenes prequirúrgicos"). Sin
errores en consola. Detener el servidor.

Revertir el cambio en `lib/ges/cases.ts` (dejar `CASES[0]`) antes de continuar — no se commitea
esta modificación temporal.

- [ ] **Step 5: Confirmar que no queda nada sin commitear por la verificación temporal**

Run: `git status --short`
Expected: sin cambios pendientes relacionados a `lib/ges/cases.ts` (debe seguir en `CASES[0]`)
ni a `lib/mile/reply.manual-check.test.ts` (ya borrado en la Task 2).

- [ ] **Step 6: Commit**

```bash
git add app/page.tsx
git commit -m "feat: integrar MileChat en la navegación principal de la app"
```

---

## Self-Review

**1. Cobertura de la spec:**
- Módulo `lib/mile/` hermano de `lib/ges/` → Tasks 1, 2.
- Respuestas dinámicas (no texto fijo) por los 9 intents → Task 2.
- Intent de urgencia sin leer `emergencyContact` → Task 2 (implementación + caso de scratch que lo verifica explícitamente).
- Sugerencias dinámicas por patología → Task 1.
- FAB de Mile en BottomNav → Task 4.
- Estado de mensajes levantado a `page.tsx` (sobrevive cambio de tab) → Task 6.
- Asset `mile-dog.png` → Task 3.
- Sin tests unitarios persistidos → Global Constraints + Task 2 (scratch descartado).
- Verificación de ambas patologías → Task 6.

**2. Placeholders:** revisado, no quedan "TBD" ni pasos sin código concreto.

**3. Consistencia de tipos:** `MileMessage`/`MileContext`/`MileSender` (Task 1) se usan con los
mismos nombres en `reply.ts` (Task 2), `mile-chat.tsx` (Task 5) y `page.tsx` (Task 6).
`getSuggestions(pathology: Pathology): string[]` (Task 1) se llama igual en Task 5.
`mileReply(text: string, context: MileContext): string` (Task 2) se llama igual en Task 5. El
`Dispatch<SetStateAction<MileMessage[]>>` de `onMessagesChange` (Task 5) coincide con el tipo de
`setMileMessages` que produce `useState<MileMessage[]>` en Task 6.
