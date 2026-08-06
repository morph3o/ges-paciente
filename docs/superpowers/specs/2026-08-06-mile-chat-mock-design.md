# Mock de Mile — agente conversacional GES

- Fecha: 2026-08-06
- Estado: aprobado por el usuario, pendiente de implementación

## Contexto

Existe un prototipo de referencia (`gestion-ges`, repo hermano) que implementa a **Mile**, un
acompañante conversacional mock para pacientes en proceso GES, documentado en
`docs/mile-chat-backend-handoff.md` de ese repo. Ese mock es 100% cliente: sin backend, sin LLM,
respuestas por keyword-matching (`if/else` sobre substrings) con texto **hardcodeado** para una
única patología (Colecistectomía), duplicando información que en nuestro repo ya vive
estructurada en `lib/ges/`.

Esta spec adapta ese mock a `ges-paciente`, aprovechando el modelo de datos ya generalizado
(múltiples patologías, `GesCase` separado de `Patient`) para que las respuestas de Mile sean
dinámicas en vez de texto fijo.

## Objetivo

Agregar una pestaña "Mile" a la app, accesible desde un botón central elevado en el
`BottomNav`, con un chat mock (sin backend real) cuyas respuestas por keyword-matching
interpolan datos reales del caso GES activo (`CURRENT_CASE`, `PATHOLOGIES`, `CENTERS`,
`PATIENT`, `APPOINTMENTS`), en vez de texto fijo copiado para una sola patología.

## Alcance de esta iteración (MVP de hackathon)

**Incluido:**
- Módulo `lib/mile/` con tipos, función de respuesta (`mileReply`) y sugerencias dinámicas.
- Componente `components/ges/mile-chat.tsx` (UI del chat).
- `BottomNav` con Mile como FAB central (avatar, no ícono genérico).
- Estado de la conversación levantado a `app/page.tsx` (sobrevive cambio de tab, se pierde al
  recargar la página — sin persistencia real).
- Set ampliado de 9 intents (ver Sección "Intents"), todos dinámicos.
- Asset `mile-dog.png` copiado al repo.

**Explícitamente fuera de alcance:**
- **Tests unitarios.** Este es un MVP de hackathon; `lib/mile/reply.ts` no lleva
  `reply.test.ts` en esta iteración (a diferencia del patrón usado en `lib/ges/`). Se deja
  como deuda técnica documentada para una futura iteración.
- Backend, LLM real, persistencia a disco/BD — ver `docs/mile-chat-backend-handoff.md` del
  repo de referencia como insumo para esa futura feature.
- Autenticación / multi-paciente real.
- Streaming de respuesta y manejo de error de red (no aplica: no hay red real todavía).
- Las funcionalidades recomendadas en la Sección "Recomendaciones a futuro" — quedan
  documentadas, no implementadas.

## Arquitectura y estructura de archivos

```
lib/mile/
  types.ts       # MileSender, MileMessage, MileContext
  reply.ts       # mileReply(text, context): string — función pura, sin tests en este MVP
  suggestions.ts # getSuggestions(pathology): string[] — sugerencias dinámicas por patología

components/ges/
  mile-chat.tsx  # UI: mensajes, input, scroll, sugerencias. Sin lógica de negocio.
  bottom-nav.tsx # + FAB de Mile en el centro

app/page.tsx     # + Tab 'mile', + estado mileMessages levantado aquí

public/images/mile-dog.png  # copiado desde gestion-ges/public/images/mile-dog.png
```

`mile-chat.tsx` arma el `MileContext` importando `CURRENT_CASE` (`lib/ges/cases`),
`PATHOLOGIES` (`lib/ges/pathologies`), `CENTERS` (`lib/ges/centers`), `PATIENT`
(`lib/ges/patients`) y `APPOINTMENTS` (`lib/ges/appointments`, filtradas por `caseId`) — el
mismo patrón de composición que ya usa `schedule-view.tsx`. El componente no contiene
keyword-matching ni texto de respuesta: solo orquesta UI y delega en `mileReply`.

Mile es un módulo hermano de `lib/ges/` (no un archivo dentro de `lib/ges/`) porque es un
dominio distinto (chat) que consume datos GES como contexto, no datos GES en sí mismo — y
facilita que a futuro se mueva a un backend de chat propio sin arrastrar el resto de `lib/ges/`.

## Tipos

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

## Intents cubiertos por `mileReply(text: string, context: MileContext): string`

Matcher de substrings en minúsculas evaluado en orden, primer match gana (igual mecánica que
el mock de referencia) — pero cada respuesta interpola datos de `context` en vez de texto fijo.

| # | Keywords (contiene alguna) | Fuente dinámica | Ejemplo de salida |
|---|---|---|---|
| 1 | `etapa`, `estado`, `progreso`, `va mi` | `stage.title`, `stage.description` | "Tu GES está en la etapa de {stage.title}. {stage.description}" |
| 2 | `ayun`, `prepar`, `antes`, `examen` | primera prestación de `stage.prestaciones` con `prep` definido | "{prep.highlight}. {prep.steps.join(' ')}" |
| 3 | `centro`, `cirug`, `pabell`, `donde`, `dónde`, `hospital` | `center.name`, `center.address`, `center.commune` | "Tu cirugía/cita está en {center.name}, {center.address}." |
| 4 | `cita`, `hora`, `agend` | `findPendingPrestacion(stage, gesCase.currentStage, appointments)` de `lib/ges/scheduling` | si hay pendiente: "Aún te falta agendar {prestacion.nombre}"; si no: menciona la cita `realizada` más reciente |
| 5 | `qué es ges`, `que es ges`, `garantía`, `derecho`, `plazo legal` | texto genérico explicando GES + `plazo` de la prestación pendiente actual, si existe | explicación general + plazo legal si aplica |
| 6 | `urgencia`, `emergencia`, `grave`, `dolor fuerte` | `center.name` (guía genérica, **sin** leer `patient.emergencyContact`) | "Si es una urgencia, dirígete a Urgencias de {center.name} o llama al SAMU (131). Esto no reemplaza atención médica inmediata." |
| 7 | `qué es` + nombre de la patología, `mi cirugía`, `mi condición` | `pathology.name`, `pathology.ageRange` | breve explicación de la patología activa |
| 8 | `hola`, `buenas`, `gracias`, `chao` | — | saludo/despedida genérico |
| 9 | fallback (ningún match anterior) | lista los temas 1-7 dinámicamente | invita a preguntar sobre etapa, preparación, centro, citas, GES en general, o la patología |

**Nota de diseño explícita:** el intent 6 (urgencia) fue deliberadamente reformulado durante el
diseño para NO recitar el `emergencyContact` que el paciente registró (ese dato es a quién
contactar a ÉL, no información que Mile deba repetirle) — en su lugar da una guía genérica de
a dónde acudir.

## Comportamiento del componente (`mile-chat.tsx`)

- **Mensaje de bienvenida inicial**: construido dinámicamente (no hardcodeado en el
  componente) usando `pathology.name`, ej. "¡Hola! Soy Mile, tu compañero en tu proceso de
  {pathology.name}...". Se genera una vez en `app/page.tsx` al inicializar `mileMessages`.
- **Sugerencias** (`getSuggestions(pathology)` en `lib/mile/suggestions.ts`): 4 chips que
  varían según la patología activa (ej. Endoprótesis sugiere sobre kinesiología/rehabilitación
  en vez de exámenes de sangre). Se muestran solo si `messages.length <= 1`.
- **Estado que NO sube a `page.tsx`** (vive en el componente, es UI pura): `input: string`,
  `typing: boolean`, `endRef` (autoscroll).
- **Estado que SÍ sube a `page.tsx`**: `mileMessages: MileMessage[]`, pasado como prop
  `messages` + `onMessagesChange`, para que sobreviva cambios de tab (los tabs se desmontan al
  navegar, según el patrón actual de `app/page.tsx`).
- **Flujo de envío**: idéntico al mock de referencia — `setTyping(true)` →
  `window.setTimeout(..., 900)` simulando latencia → `mileReply(text, context)` →
  `setTyping(false)`. El `setTimeout` es el punto de inserción futuro de una llamada real.
- **Typing indicator**: 3 puntos animados, igual que la referencia.
- **Autoscroll**: `useEffect` sobre `[messages, typing]`, igual que la referencia.
- **Manejo de errores de red**: fuera de alcance — no hay red real en este mock.

## BottomNav

```ts
export type Tab = 'inicio' | 'agenda' | 'mile' | 'alertas' | 'centro'

const LEFT: Item[] = [inicio, agenda]
const RIGHT: Item[] = [alertas, centro]
```

Mile se renderiza aparte, entre `LEFT` y `RIGHT`: botón circular elevado (`-mt-7` respecto a
la barra), avatar `mile-dog.png` (no un ícono de lucide-react), con ring destacado si está
activo y un punto verde "en línea" fijo (indicador estático, NO contador de mensajes no
leídos — Mile no envía mensajes proactivos en este mock). Estilo tomado directamente del
`bottom-nav.tsx` del repo de referencia, adaptado a los 4 items existentes de este repo (2 a
la izquierda, 2 a la derecha, Mile al centro).

## Assets

Copiar `gestion-ges/public/images/mile-dog.png` → `ges-paciente/public/images/mile-dog.png`.

## Recomendaciones a futuro (documentadas, NO implementadas en este mock)

Funcionalidades adicionales relacionadas al producto, para considerar en una iteración
posterior (post-backend real):

- **Recordatorios proactivos vía Mile**: no solo responde, empuja mensajes (ej. "mañana es tu
  examen, recuerda el ayuno") aprovechando `NOTIFICATIONS`.
- **Acceso directo a agendar desde el chat**: Mile detecta intención de agendar y ofrece un
  CTA hacia `ScheduleView` con la prestación ya preseleccionada.
- **Historial de conversación persistente real** (backend) — ya cubierto en
  `docs/mile-chat-backend-handoff.md` del repo de referencia.
- **Selector de caso GES**: si el paciente tiene más de un `GesCase` (el modelo ya lo
  soporta), Mile pregunta sobre cuál proceso quiere hablar antes de responder.
- **Feedback de respuestas** (👍/👎 por mensaje) como insumo para mejorar el LLM real.
- **Derivación a persona real**: botón "hablar con mi equipo de salud" cuando el fallback se
  dispara repetidamente.

## Riesgos / notas abiertas

- Sin tests unitarios en este MVP: si el set de intents crece o el modelo de datos cambia,
  `mileReply` puede romperse silenciosamente. Aceptado explícitamente por el usuario para esta
  iteración de hackathon.
- El contenido de los intents 1, 3, 5, 6, 7 (texto genérico/educativo, no solo interpolación)
  involucra redacción editorial nueva, igual que ocurrió con el contenido clínico de
  `lib/ges/pathologies/*` — mismo recordatorio de revisión por alguien con criterio
  clínico/de producto antes de un uso real.
