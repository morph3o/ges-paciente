# Citas: histórico + próximas destacadas (sin auto-agendamiento)

- Fecha: 2026-08-06
- Estado: aprobado por el usuario, pendiente de implementación

## Contexto

La pestaña "Agendar" (`components/ges/schedule-view.tsx`) hoy permite al paciente elegir
manualmente día y hora entre `AVAILABLE_DATES` y "confirmar" una cita. Este flujo se considera
demasiado complejo para el paciente y se elimina: el paciente ya no auto-agenda nada, solo
consulta el estado de sus citas (agendadas por el sistema de salud) y su historial.

Esta spec reemplaza esa pestaña por un listado informativo: citas futuras destacadas (para que
el paciente no pierda su hora) e historial de citas realizadas, cubriendo tanto exámenes como
consultas médicas.

## Objetivo

Que el paciente pueda ver, de un vistazo, su próxima cita (con toda la información necesaria
para no perderla), el resto de sus citas futuras si tiene más de una, y su historial de citas
ya realizadas — sin ninguna acción de agendamiento en la app.

## Alcance de esta iteración

**Incluido:**
- Reescritura completa de `components/ges/schedule-view.tsx`: elimina selección de
  fecha/hora y el flujo de confirmación; muestra próxima cita destacada, otras citas futuras,
  historial y estado vacío.
- Campo nuevo `kind: 'examen' | 'consulta'` en `Appointment` (`lib/ges/types.ts`), para
  distinguir visualmente el tipo de cita.
- Eliminación de `AVAILABLE_DATES` de `lib/ges/appointments.ts` (ya no se usa en ningún lugar).
- Datos mock actualizados: las 2 citas existentes pasan a tener `kind`, y se agrega una
  tercera cita mock (`kind: 'consulta'`) para que la distinción examen/consulta sea visible en
  pantalla. La cita `a1` (Hemograma) pasa de `pendiente`/sin fecha a `agendada` con fecha
  futura real, demostrando el caso principal (cita agendada por el sistema de salud).
- Helper nuevo `daysUntilLabel(dateISO: string): string` en `lib/format.ts` (ej. "Hoy",
  "Mañana", "En 4 días"), consumido por la card de próxima cita.
- Ajustes de copy en `home-view.tsx` (CTA), `bottom-nav.tsx` (label del tab) y
  `lib/mile/reply.ts` (intent de citas), para que ninguna parte de la app siga prometiendo
  auto-agendamiento.
- Sin tests unitarios persistidos para esta iteración, siguiendo la misma convención ya
  establecida en el proyecto para `lib/mile/**` (verificación vía `tsc --noEmit` + revisión
  manual/scratch descartable donde aplique, no vía `*.test.ts` committeado). Esta es una
  decisión explícita, no un TBD: el proyecto no ha revertido esa convención.

**Explícitamente fuera de alcance:**
- Backend real, notificaciones push por cita próxima, recordatorios automáticos — ya
  documentado como recomendación a futuro en la spec de Mile.
- Cambios al modelo de `GesCase`/`Patient` o a cualquier otra pestaña de la app.
- Renombrar el id interno `Tab = 'agenda'` — solo cambia el label visible ("Citas"), no el
  identificador usado en el código (`app/page.tsx`, `bottom-nav.tsx`).
- Cualquier forma de agendamiento, reagendamiento o cancelación de citas desde la app.

## Modelo de datos

```ts
// lib/ges/types.ts — Appointment extendido
export type Appointment = {
  id: string
  caseId: string
  stageId: StageId
  prestacionId: string
  /** NUEVO: distingue examen de laboratorio/imagen vs. consulta con un profesional */
  kind: 'examen' | 'consulta'
  date: string | null
  time: string | null
  status: 'pendiente' | 'agendada' | 'realizada'
}
```

`AVAILABLE_DATES` (el arreglo de fechas/horarios seleccionables) se elimina por completo de
`lib/ges/appointments.ts` — no queda ningún consumidor tras este cambio.

### Datos mock (`lib/ges/appointments.ts`)

```ts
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

Con esto, el caso activo (`c1`, Colecistectomía) tiene: una cita futura destacada más próxima
(`a1`, 10 ago — examen), otra cita futura (`a3`, 14 ago — consulta) y una cita en el historial
(`a2`, 10 jul — examen). El segundo caso (`c2`, Endoprótesis) sigue sin citas — ejercita el
estado vacío para esa patología.

## Componente `ScheduleView`

Se elimina todo el estado de selección de fecha/hora (`selectedDate`, `selectedTime`,
`confirmed`) y el flujo de confirmación. Nueva lógica:

```ts
const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
const center = CENTERS[CURRENT_CASE.centerId]
const caseAppointments = APPOINTMENTS.filter((a) => a.caseId === CURRENT_CASE.id)

const upcoming = caseAppointments
  .filter((a) => a.status !== 'realizada')
  .sort((a, b) => (a.date ?? '9999-99-99').localeCompare(b.date ?? '9999-99-99'))

const [nextAppointment, ...otherUpcoming] = upcoming
const history = caseAppointments.filter((a) => a.status === 'realizada')
```

Secciones de la vista, en orden:

1. **Encabezado**: título "Citas", subtítulo ("Revisa tu historial y tus próximas citas").
2. **Próxima cita** (solo si `nextAppointment` existe): card grande con gradiente
   `bg-primary` (mismo patrón que el header de estado en `home-view.tsx`). Muestra: badge de
   tipo (ícono `FlaskConical` para `examen`, `Stethoscope` para `consulta` — ambos ya
   importados en otras partes de la app, sin dependencias nuevas), nombre de la prestación
   (resuelto vía `getPrestacion` de `lib/ges/scheduling`), fecha completa
   (`formatFullDate`), hora, nombre del centro, y la etiqueta de cercanía de
   `daysUntilLabel(nextAppointment.date)`.
3. **Otras citas próximas** (si `otherUpcoming.length > 0`): lista compacta, incluyendo, si
   aplica, citas `pendiente` (sin fecha aún) mostradas con el texto "Aún sin fecha asignada"
   en vez de una fecha.
4. **Historial** (si `history.length > 0`): mismo patrón visual que la sección "Citas
   anteriores" ya existente hoy (ícono check, texto atenuado, estado "Realizada").
5. **Estado vacío** (si `upcoming.length === 0`): mensaje simple, sin la card de gradiente
   ("No tienes citas próximas por ahora").

## Helper nuevo: `daysUntilLabel`

```ts
// lib/format.ts
/** Formatea "2026-08-10" (con hoy = "2026-08-06") -> "En 4 días" */
export function daysUntilLabel(dateISO: string): string {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const [y, m, d] = dateISO.split('-').map(Number)
  const target = new Date(y, m - 1, d)
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86_400_000)

  if (diffDays < 0) return 'Fecha pasada'
  if (diffDays === 0) return 'Hoy'
  if (diffDays === 1) return 'Mañana'
  return `En ${diffDays} días`
}
```

## Ajustes de copy en otros archivos

**`components/ges/home-view.tsx`**: el botón CTA cambia de "Agenda tu próxima prestación"
(ícono `CalendarPlus`) a **"Ver mis citas"** (ícono `CalendarDays`).

**`components/ges/bottom-nav.tsx`**: el label del ítem cambia de `'Agendar'` a `'Citas'`. El
id interno `Tab` sigue siendo `'agenda'` (no se toca en cascada).

**`lib/mile/reply.ts`**: el intent #4 (`cita`/`hora`/`agend`) se reescribe para reflejar que
el paciente no auto-agenda, distinguiendo 3 casos:

```ts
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

Esto requiere dos cambios de imports en `lib/mile/reply.ts` (relativos, siguiendo la
convención ya usada en `lib/mile/`):
- `import { findPendingPrestacion } from '../ges/scheduling'` pasa a
  `import { findPendingPrestacion, getPrestacion } from '../ges/scheduling'` (hoy solo se
  importa `findPendingPrestacion`; `getPrestacion` es nuevo en este archivo).
- Se agrega `import { formatFullDate } from '../format'`.

## Riesgos / notas abiertas

- El texto generado por `daysUntilLabel` depende de la fecha real del sistema (`new Date()`),
  no de una fecha fija — a diferencia del resto de los mocks de esta app (que usan fechas
  literales), esta función SÍ es sensible al reloj del dispositivo. Es el comportamiento
  correcto para el propósito de la función (avisar cuánto falta), pero significa que las
  fechas mock (`2026-08-10`, `2026-08-14`) eventualmente quedarán en el pasado y dejarán de
  demostrar el caso "futuro" — aceptable para un mock de demo, no para producción.
- Igual que en migraciones anteriores, el contenido de copy nuevo (mensajes de Mile, textos
  de la UI) es redacción editorial, no verbatim de ninguna fuente clínica — mismo recordatorio
  de revisión por alguien con criterio clínico/de producto antes de un uso real.
