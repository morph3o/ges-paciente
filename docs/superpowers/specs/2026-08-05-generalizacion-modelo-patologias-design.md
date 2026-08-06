# Generalización del modelo de datos para múltiples patologías GES

- Fecha: 2026-08-05
- Estado: aprobado por el usuario, pendiente de implementación

## Contexto

La app MiGES modela hoy un único caso GES (Colecistectomía Preventiva) con datos
100% hardcodeados en `lib/ges-data.ts`: una constante `STAGES` fija con 6 etapas,
un único `PATIENT`, y listas planas de notificaciones/citas/centro de salud. No
existe ninguna noción de "patología" como entidad independiente del contenido de
las etapas, por lo que agregar una segunda patología (Endoprótesis Total de
Cadera) no es posible sin reestructurar el modelo.

Esta spec define el modelo generalizado y migra el contenido existente + el de
la nueva patología a esa estructura. No cubre backend, autenticación ni UI
nueva más allá de la ya existente adaptada al nuevo modelo.

## Objetivo

Generalizar `lib/ges-data.ts` en un módulo `lib/ges/` que soporte múltiples
patologías GES con una taxonomía de etapas común, prestaciones estructuradas
por etapa (con su propia condición, plazo y preparación), y una relación
paciente ↔ caso GES que permita que un mismo paciente tenga más de un caso a lo
largo de su vida (aunque la demo solo despliegue uno activo).

## Taxonomía universal de etapas

Las 6 etapas ya definidas en el código (`diagnostico`, `garantia`, `examenes`,
`anestesia`, `agendado`, `resuelto`) se confirman como la taxonomía **universal**
para cualquier patología GES, no exclusiva de Colecistectomía. Cada patología
debe definir contenido para las 6, incluso si la fuente clínica original las
agrupa distinto (ver mapeo de Endoprótesis más abajo, donde "Prequirúrgico" se
reparte entre `examenes` y `anestesia`).

El ícono de cada etapa es fijo por `StageId` (compartido entre patologías), no
redefinible por patología.

## Tipos de datos

```ts
// --- Taxonomía universal ---
type StageId = 'diagnostico' | 'garantia' | 'examenes' | 'anestesia' | 'agendado' | 'resuelto'

const STAGE_ORDER: StageId[] = ['diagnostico', 'garantia', 'examenes', 'anestesia', 'agendado', 'resuelto']

const STAGE_ICONS: Record<StageId, LucideIcon> = {
  diagnostico: Stethoscope,
  garantia: ShieldCheck,
  examenes: FlaskConical,
  anestesia: HeartPulse,
  agendado: CalendarClock,
  resuelto: CheckCircle2,
}

// --- Contenido clínico por patología ---
type Prep = {
  highlight: string | null
  steps: string[]
}

type Prestacion = {
  id: string
  nombre: string
  detalle?: string
  /** Texto informativo, NO evaluado contra datos del paciente */
  condicion?: string
  plazo?: string
  prep?: Prep
}

type Stage = {
  title: string
  short: string
  description: string
  prestaciones: Prestacion[]
}

type PathologyId = 'colecistectomia' | 'endoprotesis_cadera'

type Pathology = {
  id: PathologyId
  name: string
  ageRange?: string
  /** Las 6 claves son obligatorias: el compilador fuerza a completar todas las etapas */
  stages: Record<StageId, Stage>
}

// --- Paciente (identidad) ---
type EmergencyContactRelationship = 'familiar' | 'cuidador' | 'pareja' | 'amigo' | 'otro'

type EmergencyContact = {
  name: string
  phone: string
  relationship: EmergencyContactRelationship
}

type Patient = {
  id: string
  name: string
  firstName: string
  rut: string
  age: number
  prevision: string
  email: string
  phone: string
  emergencyContact: EmergencyContact
}

// --- Caso GES (un paciente puede tener más de uno en su vida) ---
type GesCase = {
  id: string
  patientId: string
  pathologyId: PathologyId
  caseNumber: string
  currentStage: StageId
  stageStartedAt: string
  centerId: string
}

// --- Centro de salud (catálogo) ---
type HealthCenter = {
  id: string
  name: string
  type: string
  address: string
  commune: string
  phone: string
  hours: string
  image: string
  notes: string
}

// --- Notificaciones y citas, ligadas a un caso ---
type NotificationType = 'estado' | 'recordatorio' | 'info'

type GesNotification = {
  id: string
  caseId: string
  type: NotificationType
  title: string
  body: string
  date: string
  read: boolean
}

type Appointment = {
  id: string
  caseId: string
  stageId: StageId
  /** referencia a Prestacion.id, permite calcular qué falta agendar */
  prestacionId: string
  date: string | null
  time: string | null
  status: 'pendiente' | 'agendada' | 'realizada'
}
```

Notas de diseño:

- `getStageIndex` deja de depender de la patología: se calcula como
  `STAGE_ORDER.indexOf(stageId)`.
- `Appointment.prestacionId` permite que la vista de agendamiento determine
  dinámicamente qué prestación de la etapa actual aún no tiene una cita
  `realizada`, en vez de texto hardcodeado.
- Los campos de contacto (`email`, `phone`, `emergencyContact`) se modelan en
  esta iteración pero **no se muestran en ninguna vista todavía** (decisión
  explícita del usuario, ver Alcance).

## Estructura de módulos

```
lib/ges/
  types.ts                      # todos los tipos de arriba
  pathologies/
    colecistectomia.ts
    endoprotesis-cadera.ts
    index.ts                    # PATHOLOGIES: Record<PathologyId, Pathology>
  patients.ts                   # Patient + mock PATIENT
  cases.ts                      # GesCase + mock CASES + CURRENT_CASE
  centers.ts                    # HealthCenter + catálogo CENTERS
  notifications.ts              # GesNotification + mock NOTIFICATIONS
  appointments.ts               # Appointment + AVAILABLE_DATES
```

`lib/ges-data.ts` se elimina. Cada patología nueva se agrega como un archivo
adicional en `pathologies/`, sin modificar las existentes.

## Migración de contenido: Colecistectomía Preventiva

La tabla original entregada por el usuario ya traía preparación por
prestación (columna "Preparación del paciente" por fila); el código actual la
había aplanado en una sola lista por etapa. La migración recupera esa
granularidad:

- **diagnostico** — *Diagnóstico confirmado*: Evaluación clínica (episodio de
  dolor cólico biliar); Apertura de caso GES.
- **garantia** — *Garantía GES activada* (plazo: confirmación dentro de 30
  días): Ecotomografía abdominal (prep: ayuno de 6 horas, medicamentos con
  sorbo de agua, agendar coincidiendo con episodio de dolor); Derivación a
  Cirugía General (si hay colelitiasis o hallazgos sugerentes de cáncer).
- **examenes** — *Exámenes prequirúrgicos*: Hemograma/perfil
  bioquímico/coagulación/grupo Rh (prep: ayuno 8–12h, traer medicamentos y
  alergias); ECG y evaluación cardiológica (condición: 45+ años o antecedente
  cardiovascular, sin preparación especial); Radiografía de tórax (condición:
  antecedente respiratorio, sin preparación especial).
- **anestesia** — *Evaluación anestésica*: Evaluación preanestésica ajustada a
  riesgo ASA (prep: traer medicamentos, alergias, historial de
  cirugías/anestesias previas).
- **agendado** — *Agendado a pabellón* (plazo: tratamiento dentro de 90 días
  desde la confirmación): Colecistectomía laparoscópica electiva ±
  colangiografía (prep: ayuno mínimo 8h, suspender anticoagulantes/AINEs según
  indicación, ducha previa, sin joyas/esmalte, venir acompañado, firmar
  consentimiento); Laparotomía (si no es viable la vía laparoscópica).
- **resuelto** — *Cirugía realizada*: Control post-quirúrgico; Biopsia de la
  pieza operatoria; Resultado de biopsia y conducta a seguir.

## Nueva patología: Endoprótesis Total de Cadera (65+ años)

Mapeo de la tabla entregada por el usuario a las 6 etapas universales:

- **diagnostico** — *Sospecha diagnóstica*: Evaluación clínica en APS (dolor
  inguinal no traumático, rigidez articular, dificultad AVD, claudicación de
  la marcha).
- **garantia** — *Confirmación diagnóstica* (sin plazo: la fuente indica que no
  está publicado): Derivación a Traumatología (Test de Merle D'Aubigné);
  Radiografía de pelvis AP de pie (prep: examen de pie, sin ayuno).
- **examenes** — *Exámenes prequirúrgicos* (Prequirúrgico sin la evaluación
  anestésica, que se extrae a la etapa `anestesia`): Laboratorio completo
  —hemograma, perfil bioquímico, creatininemia, electrolitos, protrombinemia,
  TTPK, VHS/PCR, grupo y Rh— (prep: ayuno 8–12h); Examen de orina —completa +
  urocultivo— (prep: muestra de segundo chorro en frasco estéril); ECG +
  radiografía de tórax AP y lateral (sin preparación especial); Evaluación
  ambulatoria de enfermería (prep: preparar el hogar — retirar alfombras,
  instalar barras de apoyo, elevar el asiento del baño).
- **anestesia** — *Evaluación anestésica*: Evaluación por anestesista y otros
  especialistas (condición: riesgo cardiovascular, respiratorio u otro; prep:
  traer medicamentos y controles recientes).
- **agendado** — *Agendado a pabellón*: Intervención quirúrgica integral con
  prótesis de cadera total (plazo: 240 días desde la confirmación
  diagnóstica; prep: ayuno 8h, suspender anticoagulantes según indicación,
  ducha con jabón antiséptico si se indica, venir acompañado); Rehabilitación
  precoz hospitalaria (plazo: dentro de 24 horas desde la indicación médica).
- **resuelto** — *Seguimiento*: Primer control por especialista (plazo: dentro
  de 40 días después de la cirugía); Atención kinesiológica integral (desde el
  primer día del alta); Recambio de prótesis, si aplica (plazo: 240 días desde
  la indicación médica; prep: mismo protocolo prequirúrgico que la cirugía
  inicial).

## Impacto en componentes existentes

- `home-view.tsx`, `progress-timeline.tsx`: resuelven patología/etapa vía
  `PATHOLOGIES[case.pathologyId]`, `STAGE_ORDER` y `STAGE_ICONS`, en vez de la
  constante `STAGES` fija.
- `stage-detail.tsx`: cambio de mayor alcance — pasa de una sección "prep"
  única + lista plana de strings "prestaciones" a iterar
  `stage.prestaciones`, mostrando por cada una su nombre, condición (si
  aplica), plazo (si aplica) y su propia preparación.
- `schedule-view.tsx`: calcula dinámicamente qué prestación de la etapa
  actual falta agendar comparando `stage.prestaciones` contra
  `Appointment[]` (por `prestacionId`), en vez del texto hardcodeado "Toma de
  exámenes prequirúrgicos" y el índice `STAGES[2]`.
- `notifications-view.tsx`: filtra notificaciones por `caseId`.
- `center-view.tsx`: resuelve el centro vía `CENTERS[case.centerId]`; sigue
  sin mostrar contacto de emergencia/email/teléfono (ver Alcance).
- `top-bar.tsx`: sin cambios de fondo.
- `app/page.tsx`: pasa a usar `CURRENT_CASE` (además de `PATIENT`) como fuente
  de verdad de la etapa actual.

## Alcance de esta iteración

**Incluido:**

- Módulo `lib/ges/` con los tipos generalizados.
- Migración completa del contenido de Colecistectomía Preventiva al nuevo
  modelo.
- Carga de los datos de Endoprótesis Total de Cadera como segunda patología
  completa.
- Refactor de todos los componentes que hoy dependen de `lib/ges-data.ts`.
- Campos de contacto en `Patient` (email, teléfono, contacto de emergencia)
  modelados, sin UI.

**Explícitamente fuera de alcance:**

- UI que muestre email, teléfono o contacto de emergencia del paciente.
- Selector de UI entre múltiples casos GES de un mismo paciente (el modelo lo
  soporta vía `GesCase[]`, pero la demo sigue mostrando un único
  `CURRENT_CASE`).
- Motor de reglas para evaluar condiciones clínicas automáticamente (edad,
  antecedentes); `condicion` es siempre texto informativo.
- Backend, persistencia real o autenticación.
- Una tercera patología u otras del listado de 90 GES.
- Cambios a la lógica de horarios disponibles (`AVAILABLE_DATES`) más allá de
  mostrar la prestación pendiente correcta.

## Riesgos / notas abiertas

- El contenido migrado de ambas patologías involucró redacción editorial
  (descripciones de etapa, textos de "highlight") no verbatim en las tablas
  fuente; conviene que alguien con criterio clínico/de producto revise el
  contenido final antes de considerarlo apto para pacientes reales.
- Al no evaluarse `condicion` contra datos del paciente, todas las
  prestaciones condicionales se muestran siempre, con su condición como texto
  informativo — esto es una limitación conocida, no un bug.
