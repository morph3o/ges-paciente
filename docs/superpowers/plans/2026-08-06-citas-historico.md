# Citas: histórico + próximas destacadas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar el flujo de auto-agendamiento de la pestaña "Agendar" por un listado informativo de citas: próxima cita destacada, otras citas futuras, e historial — sin ninguna acción de agendamiento en la app.

**Architecture:** `Appointment` gana un campo `kind: 'examen' | 'consulta'`; `AVAILABLE_DATES` se elimina; `ScheduleView` se reescribe como una vista de solo lectura derivada de `APPOINTMENTS`; `lib/format.ts` gana un helper `daysUntilLabel` para la etiqueta de cercanía; se actualiza copy relacionado en `home-view.tsx`, `bottom-nav.tsx` y `lib/mile/reply.ts` para que ninguna parte de la app siga prometiendo auto-agendamiento.

**Tech Stack:** Next.js 16, React 19, TypeScript. Sin backend. Sin tests unitarios persistidos (misma convención ya establecida en el proyecto para este tipo de cambio de UI/mock).

Referencia: `docs/superpowers/specs/2026-08-06-citas-historico-design.md`

## Global Constraints

- No hay ninguna acción de agendar/reagendar/cancelar citas en la app tras este cambio — la vista es de solo lectura.
- El id interno `Tab = 'agenda'` (en `components/ges/bottom-nav.tsx` y `app/page.tsx`) NO se renombra — solo cambia el label visible ("Citas").
- `AVAILABLE_DATES` se elimina de `lib/ges/appointments.ts` sin dejar ningún consumidor.
- Sin tests unitarios persistidos: ningún archivo de este plan lleva un `*.test.ts` committeado. Donde la lógica lo amerite (`lib/format.ts`, `lib/mile/reply.ts`), la verificación usa un archivo de scratch temporal de Vitest que se descarta antes de commitear (mismo patrón ya usado en el plan de Mile).
- `Appointment.date`/`Appointment.time` siguen siendo `string | null` — el helper `daysUntilLabel` y cualquier render de fecha deben manejar el caso `null` explícitamente (citas `pendiente` sin fecha asignada).

---

### Task 1: Helper `daysUntilLabel` en `lib/format.ts`

**Files:**
- Modify: `lib/format.ts`

**Interfaces:**
- Produces: `daysUntilLabel(dateISO: string): string`

- [ ] **Step 1: Agregar el helper al final de `lib/format.ts`**

```ts
/** Formatea "2026-08-10" respecto a hoy -> "Hoy" | "Mañana" | "En 4 días" | "Fecha pasada" */
export function daysUntilLabel(dateISO: string): string {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const [y, m, d] = dateISO.split('T')[0].split('-').map(Number)
  const target = new Date(y, m - 1, d)
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86_400_000)

  if (diffDays < 0) return 'Fecha pasada'
  if (diffDays === 0) return 'Hoy'
  if (diffDays === 1) return 'Mañana'
  return `En ${diffDays} días`
}
```

- [ ] **Step 2: Verificación manual con un archivo de scratch (NO se commitea)**

Crear temporalmente `lib/scratch-daysuntil-check.test.ts`:

```ts
// lib/scratch-daysuntil-check.test.ts — NO COMMITEAR, solo verificación manual
import { describe, it, expect } from 'vitest'
import { daysUntilLabel } from './format'

function isoDaysFromNow(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

describe('daysUntilLabel', () => {
  it('hoy', () => {
    expect(daysUntilLabel(isoDaysFromNow(0))).toBe('Hoy')
  })
  it('mañana', () => {
    expect(daysUntilLabel(isoDaysFromNow(1))).toBe('Mañana')
  })
  it('en N días', () => {
    expect(daysUntilLabel(isoDaysFromNow(4))).toBe('En 4 días')
  })
  it('fecha pasada', () => {
    expect(daysUntilLabel(isoDaysFromNow(-2))).toBe('Fecha pasada')
  })
})
```

Run: `npx vitest run lib/scratch-daysuntil-check.test.ts`
Expected: 4/4 PASS.

- [ ] **Step 3: Borrar el archivo de scratch**

```bash
rm lib/scratch-daysuntil-check.test.ts
git status --short
```

Expected: el archivo no aparece en `git status` (nunca se trackeó).

- [ ] **Step 4: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores.

- [ ] **Step 5: Commit**

```bash
git add lib/format.ts
git commit -m "feat: agregar daysUntilLabel para mostrar cercanía de una cita"
```

---

### Task 2: Modelo de datos — `kind` en `Appointment` y datos mock

**Files:**
- Modify: `lib/ges/types.ts:97-106`
- Modify: `lib/ges/appointments.ts`

**Interfaces:**
- Produces: `Appointment.kind: 'examen' | 'consulta'` (Task 3 y Task 6 lo consumen); `APPOINTMENTS: Appointment[]` con 3 entradas (`a1` agendada futura examen, `a2` realizada examen, `a3` agendada futura consulta); `AVAILABLE_DATES` eliminado.

Esta tarea deja `components/ges/schedule-view.tsx` sin compilar (todavía importa `AVAILABLE_DATES`,
que se elimina aquí) — es un estado transitorio esperado, resuelto por la Task 3.

- [ ] **Step 1: Agregar `kind` a `Appointment` en `lib/ges/types.ts`**

Reemplazar (líneas 97-106):

```ts
export type Appointment = {
  id: string
  caseId: string
  stageId: StageId
  /** referencia a Prestacion.id */
  prestacionId: string
  date: string | null
  time: string | null
  status: 'pendiente' | 'agendada' | 'realizada'
}
```

por:

```ts
export type Appointment = {
  id: string
  caseId: string
  stageId: StageId
  /** referencia a Prestacion.id */
  prestacionId: string
  /** distingue examen de laboratorio/imagen vs. consulta con un profesional */
  kind: 'examen' | 'consulta'
  date: string | null
  time: string | null
  status: 'pendiente' | 'agendada' | 'realizada'
}
```

- [ ] **Step 2: Reescribir `lib/ges/appointments.ts`**

```ts
import type { Appointment } from './types'

export const APPOINTMENTS: Appointment[] = [
  {
    id: 'a1',
    caseId: 'c1',
    stageId: 'examenes',
    prestacionId: 'hemograma',
    kind: 'examen',
    date: '2026-08-10',
    time: '08:00',
    status: 'agendada',
  },
  {
    id: 'a2',
    caseId: 'c1',
    stageId: 'garantia',
    prestacionId: 'ecotomografia',
    kind: 'examen',
    date: '2026-07-10',
    time: '09:30',
    status: 'realizada',
  },
  {
    id: 'a3',
    caseId: 'c1',
    stageId: 'anestesia',
    prestacionId: 'eval-preanestesica',
    kind: 'consulta',
    date: '2026-08-14',
    time: '11:00',
    status: 'agendada',
  },
]
```

(`AVAILABLE_DATES` queda eliminado por completo — no se re-declara en el archivo nuevo.)

- [ ] **Step 3: Verificar el error esperado (transitorio)**

Run: `npx tsc --noEmit`
Expected: errores en `components/ges/schedule-view.tsx`, todos derivados de que
`AVAILABLE_DATES` ya no existe como export de `lib/ges/appointments.ts` (el import falla y
cascadea a cada uso: `selectedDate`, `activeDay`, el `.map` de días, y el render). Esto es
esperado — la Task 3 reescribe ese archivo por completo y resuelve todos estos errores. No
debe haber ningún otro error en ningún otro archivo.

- [ ] **Step 4: Commit**

```bash
git add lib/ges/types.ts lib/ges/appointments.ts
git commit -m "feat: agregar kind a Appointment y quitar AVAILABLE_DATES"
```

---

### Task 3: Reescribir `ScheduleView`

**Files:**
- Modify: `components/ges/schedule-view.tsx`

**Interfaces:**
- Consumes: `Appointment.kind` (Task 2, `@/lib/ges/types`), `APPOINTMENTS` (Task 2, `@/lib/ges/appointments`), `daysUntilLabel` (Task 1, `@/lib/format`), `getPrestacion` (`@/lib/ges/scheduling`, ya existente), `CURRENT_CASE`/`PATHOLOGIES`/`CENTERS` (ya existentes)

Este task resuelve los errores de compilación dejados por la Task 2.

- [ ] **Step 1: Reescribir `components/ges/schedule-view.tsx`**

```tsx
'use client'

import { FlaskConical, Stethoscope, CalendarDays, Clock, MapPin, CheckCircle2, CalendarClock } from 'lucide-react'
import { CURRENT_CASE } from '@/lib/ges/cases'
import { PATHOLOGIES } from '@/lib/ges/pathologies'
import { CENTERS } from '@/lib/ges/centers'
import { APPOINTMENTS } from '@/lib/ges/appointments'
import { getPrestacion } from '@/lib/ges/scheduling'
import { formatFullDate, daysUntilLabel } from '@/lib/format'
import type { Appointment } from '@/lib/ges/types'
import { Card } from './card'

const KIND_ICON = {
  examen: FlaskConical,
  consulta: Stethoscope,
} as const

const KIND_LABEL = {
  examen: 'Examen',
  consulta: 'Consulta',
} as const

function NextAppointmentCard({
  appointment,
  centerName,
  prestacionNombre,
}: {
  appointment: Appointment
  centerName: string
  prestacionNombre: string
}) {
  const Icon = KIND_ICON[appointment.kind]
  return (
    <Card className="overflow-hidden bg-gradient-to-br from-primary to-primary/85 p-0 text-primary-foreground">
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold">
            <Icon className="size-3.5" />
            {KIND_LABEL[appointment.kind]}
          </span>
          {appointment.date && (
            <span className="rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold">
              {daysUntilLabel(appointment.date)}
            </span>
          )}
        </div>

        <h3 className="mt-3 font-display text-lg font-bold leading-tight text-balance">
          {prestacionNombre}
        </h3>

        <div className="mt-4 space-y-2 text-sm">
          {appointment.date && (
            <div className="flex items-center gap-2.5">
              <CalendarDays className="size-4 text-primary-foreground/80" />
              <span className="font-medium first-letter:uppercase">
                {formatFullDate(appointment.date)}
              </span>
            </div>
          )}
          {appointment.time && (
            <div className="flex items-center gap-2.5">
              <Clock className="size-4 text-primary-foreground/80" />
              <span className="font-medium">{appointment.time} hrs</span>
            </div>
          )}
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary-foreground/80" />
            <span className="font-medium text-pretty">{centerName}</span>
          </div>
        </div>
      </div>
    </Card>
  )
}

export function ScheduleView() {
  const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
  const center = CENTERS[CURRENT_CASE.centerId]
  const caseAppointments = APPOINTMENTS.filter((a) => a.caseId === CURRENT_CASE.id)

  const upcoming = caseAppointments
    .filter((a) => a.status !== 'realizada')
    .sort((a, b) => (a.date ?? '9999-99-99').localeCompare(b.date ?? '9999-99-99'))

  const [nextAppointment, ...otherUpcoming] = upcoming
  const history = caseAppointments.filter((a) => a.status === 'realizada')

  const nombreDe = (a: Appointment) => {
    const stage = pathology.stages[a.stageId]
    return getPrestacion(stage, a.prestacionId)?.nombre ?? 'Prestación'
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold">Citas</h2>
        <p className="text-sm text-muted-foreground">Revisa tu historial y tus próximas citas</p>
      </div>

      {nextAppointment ? (
        <NextAppointmentCard
          appointment={nextAppointment}
          centerName={center.name}
          prestacionNombre={nombreDe(nextAppointment)}
        />
      ) : (
        <Card className="text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <CalendarClock className="size-7" />
          </div>
          <h3 className="mt-3 font-display text-base font-semibold">No tienes citas próximas por ahora</h3>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            Cuando tu centro de salud agende una nueva cita, aparecerá aquí.
          </p>
        </Card>
      )}

      {otherUpcoming.length > 0 && (
        <Card>
          <p className="mb-3 text-sm font-semibold">Otras citas próximas</p>
          <ul className="space-y-3">
            {otherUpcoming.map((a) => {
              const Icon = KIND_ICON[a.kind]
              return (
                <li key={a.id} className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{nombreDe(a)}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.date ? `${formatFullDate(a.date)} · ${a.time} hrs` : 'Aún sin fecha asignada'}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      {history.length > 0 && (
        <Card>
          <p className="mb-3 text-sm font-semibold">Historial</p>
          <ul className="space-y-3">
            {history.map((a) => (
              <li key={a.id} className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                  <CheckCircle2 className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{nombreDe(a)}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.date && formatFullDate(a.date)} · {a.time} hrs
                  </p>
                </div>
                <span className="rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-semibold text-success">
                  Realizada
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores (resuelve los errores dejados por la Task 2).

- [ ] **Step 3: Verificar visualmente — patología por defecto (Colecistectomía, caso `c1`)**

Run: `npm run dev`, abrir `http://localhost:3000`, ir a la pestaña "Citas".
Expected: card destacada con gradiente mostrando "Examen", "Hemograma, perfil bioquímico...",
la fecha 10 de agosto, "08:00 hrs", el hospital, y una etiqueta de cercanía (ej. "En 4 días"
si hoy es 6 de agosto). Debajo, "Otras citas próximas" con la consulta de evaluación
preanestésica (14 de agosto). Debajo, "Historial" con la ecotomografía (10 de julio,
"Realizada"). Detener el servidor.

- [ ] **Step 4: Verificar manualmente la segunda patología (Endoprótesis de cadera, caso `c2`, sin citas)**

En `lib/ges/cases.ts`, cambiar temporalmente (sin commitear):

```ts
export const CURRENT_CASE: GesCase = CASES[1]
```

Run: `npm run dev`, ir a la pestaña "Citas".
Expected: se ve el estado vacío ("No tienes citas próximas por ahora"), sin la card de
gradiente, sin secciones de "Otras citas próximas" ni "Historial" (ambas ocultas porque no
hay datos). Sin errores en consola. Detener el servidor.

Revertir el cambio en `lib/ges/cases.ts` (dejar `CASES[0]`) antes de continuar — no se
commitea esta modificación temporal.

- [ ] **Step 5: Confirmar que no queda nada sin commitear por la verificación temporal**

Run: `git status --short`
Expected: `lib/ges/cases.ts` sigue en `CASES[0]`, sin diferencias pendientes.

- [ ] **Step 6: Commit**

```bash
git add components/ges/schedule-view.tsx
git commit -m "feat: reescribir ScheduleView como listado de citas sin auto-agendamiento"
```

---

### Task 4: Copy del CTA en `HomeView`

**Files:**
- Modify: `components/ges/home-view.tsx`

**Interfaces:** ninguna nueva — solo cambio de texto/ícono.

- [ ] **Step 1: Cambiar el ícono importado**

Reemplazar:

```tsx
import { ArrowRight, CalendarPlus } from 'lucide-react'
```

por:

```tsx
import { ArrowRight, CalendarDays } from 'lucide-react'
```

- [ ] **Step 2: Cambiar el botón CTA**

Reemplazar:

```tsx
        <button
          type="button"
          onClick={onGoToSchedule}
          className="flex w-full items-center justify-between gap-2 border-t border-primary-foreground/15 bg-primary-foreground/10 px-5 py-3.5 text-left text-sm font-semibold transition-colors hover:bg-primary-foreground/20"
        >
          <span className="flex items-center gap-2">
            <CalendarPlus className="size-4" />
            Agenda tu próxima prestación
          </span>
          <ArrowRight className="size-4 shrink-0" />
        </button>
```

por:

```tsx
        <button
          type="button"
          onClick={onGoToSchedule}
          className="flex w-full items-center justify-between gap-2 border-t border-primary-foreground/15 bg-primary-foreground/10 px-5 py-3.5 text-left text-sm font-semibold transition-colors hover:bg-primary-foreground/20"
        >
          <span className="flex items-center gap-2">
            <CalendarDays className="size-4" />
            Ver mis citas
          </span>
          <ArrowRight className="size-4 shrink-0" />
        </button>
```

- [ ] **Step 3: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores.

- [ ] **Step 4: Commit**

```bash
git add components/ges/home-view.tsx
git commit -m "chore: actualizar CTA de Inicio a 'Ver mis citas'"
```

---

### Task 5: Label del tab en `BottomNav`

**Files:**
- Modify: `components/ges/bottom-nav.tsx`

**Interfaces:** ninguna nueva — el id `'agenda'` del `Tab` no cambia, solo el label visible.

- [ ] **Step 1: Cambiar el label**

Reemplazar:

```tsx
  { id: 'agenda', label: 'Agendar', icon: CalendarDays },
```

por:

```tsx
  { id: 'agenda', label: 'Citas', icon: CalendarDays },
```

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores.

- [ ] **Step 3: Verificar visualmente**

Run: `npm run dev`, confirmar que el segundo ítem del `BottomNav` dice "Citas" en vez de
"Agendar". Detener el servidor.

- [ ] **Step 4: Commit**

```bash
git add components/ges/bottom-nav.tsx
git commit -m "chore: renombrar label del tab de Agendar a Citas"
```

---

### Task 6: Reescribir el intent de citas en `lib/mile/reply.ts`

**Files:**
- Modify: `lib/mile/reply.ts`

**Interfaces:**
- Consumes: `getPrestacion` (nuevo en este archivo, de `../ges/scheduling`), `formatFullDate` (nuevo en este archivo, de `../format`)

- [ ] **Step 1: Actualizar los imports**

Reemplazar:

```ts
// lib/mile/reply.ts
import { findPendingPrestacion } from '../ges/scheduling'
import type { MileContext } from './types'
```

por:

```ts
// lib/mile/reply.ts
import { findPendingPrestacion, getPrestacion } from '../ges/scheduling'
import { formatFullDate } from '../format'
import type { MileContext } from './types'
```

- [ ] **Step 2: Reescribir el intent #4 (cita/hora/agend)**

Reemplazar:

```ts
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
```

por:

```ts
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
```

- [ ] **Step 3: Verificación manual con un archivo de scratch (NO se commitea)**

Crear temporalmente `lib/mile/reply-citas-check.test.ts`:

```ts
// lib/mile/reply-citas-check.test.ts — NO COMMITEAR, solo verificación manual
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

describe('mileReply intent #4 (citas) tras quitar auto-agendamiento', () => {
  it('caso c1 (examenes): tiene una cita agendada -> menciona fecha real y "pestaña Citas"', () => {
    const r = mileReply('¿tengo alguna cita?', contextFor(0))
    console.log('C1 AGENDADA:', r)
    expect(r).toContain('agendada')
    expect(r).toContain('pestaña Citas')
    expect(r).not.toContain('pestaña Agendar')
  })

  it('caso c2 (garantia, sin citas): prestación pendiente sin fecha -> avisa que el centro la agendará', () => {
    const r = mileReply('¿cuándo es mi hora?', contextFor(1))
    console.log('C2 PENDIENTE:', r)
    expect(r).toContain('Aún no tienes fecha asignada')
    expect(r).toContain('pestaña Citas')
    expect(r).not.toContain('pestaña Agendar')
  })

  it('etapa sin ninguna prestación pendiente ni agendada -> mensaje de "no tienes citas pendientes"', () => {
    const gesCase = CASES[0]
    const pathology = PATHOLOGIES[gesCase.pathologyId]
    const stage = pathology.stages[gesCase.currentStage]
    const center = CENTERS[gesCase.centerId]
    // Contexto sintético: todas las prestaciones de la etapa quedan "realizada"
    const appointments = stage.prestaciones.map((p, i) => ({
      id: `synthetic-${i}`,
      caseId: gesCase.id,
      stageId: gesCase.currentStage,
      prestacionId: p.id,
      kind: 'examen' as const,
      date: '2026-08-01',
      time: '08:00',
      status: 'realizada' as const,
    }))
    const r = mileReply('¿tengo cita pendiente?', {
      patient: PATIENT,
      gesCase,
      pathology,
      stage,
      center,
      appointments,
    })
    console.log('C1 SIN PENDIENTES:', r)
    expect(r).toContain('No tienes citas pendientes')
    expect(r).toContain('pestaña Citas')
  })
})
```

Run: `npx vitest run lib/mile/reply-citas-check.test.ts`
Expected: 3/3 PASS. Revisar en la consola que ninguna respuesta menciona "pestaña Agendar" y
que la primera realmente incluye la fecha formateada (ej. "lunes 10 de agosto").

- [ ] **Step 4: Borrar el archivo de scratch**

```bash
rm lib/mile/reply-citas-check.test.ts
git status --short
```

Expected: el archivo no aparece en `git status`.

- [ ] **Step 5: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores.

- [ ] **Step 6: Commit**

```bash
git add lib/mile/reply.ts
git commit -m "feat: actualizar respuesta de Mile sobre citas tras quitar auto-agendamiento"
```

---

### Task 7: Verificación final

**Files:** ninguno (solo verificación).

- [ ] **Step 1: Confirmar que nada referencia `AVAILABLE_DATES` ni el copy viejo**

Run: `grep -rn "AVAILABLE_DATES\|pestaña Agendar\|CalendarPlus" app components lib --include="*.ts" --include="*.tsx"`
Expected: sin resultados.

- [ ] **Step 2: Compilar y correr toda la suite**

Run: `npx tsc --noEmit`
Expected: sin errores.

Run: `npm test`
Expected: 10 archivos / 30 tests pasando (sin cambios respecto a antes de este plan — no se
agregó ningún test persistido).

- [ ] **Step 3: Smoke test final en el dev server — ambas patologías**

Run: `npm run dev`, recorrer las 5 pestañas (Inicio, Citas, Mile, Alertas, Centro) para el
caso por defecto (`c1`, Colecistectomía): confirmar que el CTA de Inicio dice "Ver mis citas",
que el tab dice "Citas", y que la pestaña Citas muestra la card destacada + otras citas +
historial como en la Task 3. En la pestaña Mile, preguntar "¿tengo alguna cita?" y confirmar
que la respuesta menciona la fecha real y "pestaña Citas" (no "pestaña Agendar").

Repetir con `CURRENT_CASE = CASES[1]` (temporal, sin commitear, revertir después) para
Endoprótesis de cadera: confirmar el estado vacío en la pestaña Citas y que Mile responde
coherentemente sobre la ausencia de citas. Revertir `lib/ges/cases.ts` a `CASES[0]` antes de
terminar. Detener el servidor.

- [ ] **Step 4: Confirmar árbol limpio**

Run: `git status --short`
Expected: sin cambios pendientes relacionados a este plan (pueden aparecer los artefactos de
entorno ya conocidos: `AGENTS.md`, `CLAUDE.md`, `next-env.d.ts`, `tsconfig.tsbuildinfo`).

---

## Self-Review

**1. Cobertura de la spec:**
- Campo `kind` en `Appointment` → Task 2.
- Eliminación de `AVAILABLE_DATES` → Task 2.
- Datos mock con 3 citas (agendada futura examen, realizada, agendada futura consulta) → Task 2.
- Reescritura de `ScheduleView` (destacada + otras futuras + historial + vacío) → Task 3.
- `daysUntilLabel` → Task 1.
- CTA de `home-view.tsx` → Task 4.
- Label de `bottom-nav.tsx` → Task 5.
- Intent de citas de Mile → Task 6.
- Sin tests persistidos, verificación vía scratch descartable → Tasks 1 y 6.
- Verificación de ambas patologías → Tasks 3 y 7.

**2. Placeholders:** revisado, no quedan "TBD" ni pasos sin código concreto.

**3. Consistencia de tipos:** `Appointment.kind` (Task 2) se usa con el mismo nombre y valores
(`'examen' | 'consulta'`) en `schedule-view.tsx` (Task 3, vía `KIND_ICON`/`KIND_LABEL`) y en
los datos mock construidos en el archivo de scratch de la Task 6. `daysUntilLabel` (Task 1) se
llama con la misma firma en `schedule-view.tsx` (Task 3). `getPrestacion`/`formatFullDate`
(ya existentes o agregados en Task 6) se usan con las firmas reales de
`lib/ges/scheduling.ts`/`lib/format.ts`.
