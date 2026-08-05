# Generalización del modelo de datos GES Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar `lib/ges-data.ts` (datos 100% hardcodeados para una sola patología) por un módulo `lib/ges/` que soporte múltiples patologías GES, con Colecistectomía Preventiva migrada y Endoprótesis Total de Cadera agregada como segunda patología.

**Architecture:** Taxonomía universal de 6 etapas (`StageId`) compartida por todas las patologías; cada patología es un objeto `Pathology` con prestaciones estructuradas (`Prestacion`, con su propia condición/plazo/preparación); un `GesCase` liga un paciente con una patología y su progreso. Un archivo por patología en `lib/ges/pathologies/`, catálogos (`PATHOLOGIES`, `CENTERS`) y mocks de datos (`PATIENT`, `CASES`, `NOTIFICATIONS`, `APPOINTMENTS`) en archivos separados dentro de `lib/ges/`.

**Tech Stack:** Next.js 16, React 19, TypeScript, Vitest (nuevo, solo para `lib/ges/**`).

Referencia: `docs/superpowers/specs/2026-08-05-generalizacion-modelo-patologias-design.md`

## Global Constraints

- La taxonomía de etapas es fija y universal: `diagnostico`, `garantia`, `examenes`, `anestesia`, `agendado`, `resuelto`. Toda patología debe definir contenido para las 6 (el tipo `Pathology.stages: Record<StageId, Stage>` lo fuerza a nivel de compilador).
- `Prestacion.condicion` es siempre texto informativo; nunca se evalúa contra datos del paciente.
- Los campos de contacto de `Patient` (`email`, `phone`, `emergencyContact`) se modelan en esta iteración pero no se muestran en ninguna vista todavía.
- Vitest se usa solo para `lib/ges/**` (capa de datos/lógica pura); no se agrega React Testing Library ni tests de componentes en esta iteración.
- `lib/ges-data.ts` se elimina recién en la última tarea, una vez todos los componentes migraron a `lib/ges/*`, para que el repo compile en cada paso intermedio.
- Archivos dentro de `lib/ges/` usan imports relativos entre sí (`./types`, `../types`, etc.); los componentes en `app/` y `components/` siguen usando el alias `@/lib/ges/...`.
- Todo el trabajo de este plan (Tasks 2-20) se realiza sobre la rama `feature/generalizar-modelo-patologias-ges` creada en la Task 1, no directamente sobre `main`.

---

### Task 1: Crear la rama de la feature

**Files:** (ninguno — solo control de versiones)

Todos los commits de las tareas siguientes (Task 2 en adelante) deben quedar en esta rama.

- [ ] **Step 1: Verificar el estado del repositorio**

Run: `git status --short`
Expected: no hay cambios sin commitear relacionados al trabajo de este plan (pueden aparecer `next-env.d.ts` y `package-lock.json` como archivos sin seguimiento preexistentes; no forman parte de este plan y no se tocan en él).

- [ ] **Step 2: Crear y cambiar a la rama de la feature**

Run: `git checkout -b feature/generalizar-modelo-patologias-ges`
Expected: `Switched to a new branch 'feature/generalizar-modelo-patologias-ges'`

- [ ] **Step 3: Confirmar que la rama activa es la correcta**

Run: `git branch --show-current`
Expected: `feature/generalizar-modelo-patologias-ges`

---

### Task 2: Crear `lib/ges/types.ts`

**Files:**
- Create: `lib/ges/types.ts`

**Interfaces:**
- Produces: `StageId`, `Prep`, `Prestacion`, `Stage`, `PathologyId`, `Pathology`, `EmergencyContactRelationship`, `EmergencyContact`, `Patient`, `GesCase`, `HealthCenter`, `NotificationType`, `GesNotification`, `Appointment` — todos los tipos usados por el resto de las tareas.

Este archivo no tiene código ejecutable (solo `type`), así que se verifica con el compilador en vez de un test de Vitest.

- [ ] **Step 1: Escribir el archivo de tipos**

```ts
// lib/ges/types.ts

// --- Taxonomía universal de etapas GES ---
export type StageId = 'diagnostico' | 'garantia' | 'examenes' | 'anestesia' | 'agendado' | 'resuelto'

// --- Contenido clínico por patología ---
export type Prep = {
  highlight: string | null
  steps: string[]
}

export type Prestacion = {
  id: string
  nombre: string
  detalle?: string
  /** Texto informativo, NO se evalúa contra datos del paciente */
  condicion?: string
  plazo?: string
  prep?: Prep
}

export type Stage = {
  title: string
  short: string
  description: string
  prestaciones: Prestacion[]
}

export type PathologyId = 'colecistectomia' | 'endoprotesis_cadera'

export type Pathology = {
  id: PathologyId
  name: string
  ageRange?: string
  /** Las 6 claves son obligatorias: el compilador fuerza a completar todas las etapas */
  stages: Record<StageId, Stage>
}

// --- Paciente (identidad) ---
export type EmergencyContactRelationship = 'familiar' | 'cuidador' | 'pareja' | 'amigo' | 'otro'

export type EmergencyContact = {
  name: string
  phone: string
  relationship: EmergencyContactRelationship
}

export type Patient = {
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

// --- Caso GES: un paciente puede tener más de uno en su vida ---
export type GesCase = {
  id: string
  patientId: string
  pathologyId: PathologyId
  caseNumber: string
  currentStage: StageId
  stageStartedAt: string
  centerId: string
}

// --- Centro de salud (catálogo) ---
export type HealthCenter = {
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
export type NotificationType = 'estado' | 'recordatorio' | 'info'

export type GesNotification = {
  id: string
  caseId: string
  type: NotificationType
  title: string
  body: string
  date: string
  read: boolean
}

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

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores (el archivo no es importado por nadie todavía, pero debe ser sintácticamente válido).

- [ ] **Step 3: Commit**

```bash
git add lib/ges/types.ts
git commit -m "feat: agregar tipos generalizados para patologías GES"
```

---

### Task 3: Configurar Vitest y crear `lib/ges/stages.ts`

**Files:**
- Modify: `package.json` (agregar devDependency `vitest` y script `test`)
- Create: `vitest.config.ts`
- Create: `lib/ges/stages.ts`
- Test: `lib/ges/stages.test.ts`

**Interfaces:**
- Consumes: `StageId` (Task 2, `./types`)
- Produces: `STAGE_ORDER: StageId[]`, `STAGE_ICONS: Record<StageId, LucideIcon>`, `getStageIndex(id: StageId): number`

- [ ] **Step 1: Instalar Vitest**

Run: `npm install --save-dev vitest`

- [ ] **Step 2: Agregar script de test**

En `package.json`, dentro de `"scripts"`, agregar:

```json
"test": "vitest run"
```

- [ ] **Step 3: Crear la configuración de Vitest**

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['lib/**/*.test.ts'],
  },
})
```

- [ ] **Step 4: Escribir el test que falla**

```ts
// lib/ges/stages.test.ts
import { describe, it, expect } from 'vitest'
import { STAGE_ORDER, STAGE_ICONS, getStageIndex } from './stages'

describe('STAGE_ORDER', () => {
  it('contiene las 6 etapas universales en orden', () => {
    expect(STAGE_ORDER).toEqual([
      'diagnostico',
      'garantia',
      'examenes',
      'anestesia',
      'agendado',
      'resuelto',
    ])
  })
})

describe('STAGE_ICONS', () => {
  it('define un ícono para cada etapa de STAGE_ORDER', () => {
    for (const stageId of STAGE_ORDER) {
      expect(STAGE_ICONS[stageId]).toBeDefined()
    }
  })
})

describe('getStageIndex', () => {
  it('devuelve la posición de cada etapa según STAGE_ORDER', () => {
    expect(getStageIndex('diagnostico')).toBe(0)
    expect(getStageIndex('examenes')).toBe(2)
    expect(getStageIndex('resuelto')).toBe(5)
  })
})
```

- [ ] **Step 5: Correr el test y verificar que falla**

Run: `npx vitest run lib/ges/stages.test.ts`
Expected: FAIL — `Cannot find module './stages'`

- [ ] **Step 6: Implementar `lib/ges/stages.ts`**

```ts
// lib/ges/stages.ts
import type { LucideIcon } from 'lucide-react'
import {
  Stethoscope,
  ShieldCheck,
  FlaskConical,
  HeartPulse,
  CalendarClock,
  CheckCircle2,
} from 'lucide-react'
import type { StageId } from './types'

export const STAGE_ORDER: StageId[] = [
  'diagnostico',
  'garantia',
  'examenes',
  'anestesia',
  'agendado',
  'resuelto',
]

export const STAGE_ICONS: Record<StageId, LucideIcon> = {
  diagnostico: Stethoscope,
  garantia: ShieldCheck,
  examenes: FlaskConical,
  anestesia: HeartPulse,
  agendado: CalendarClock,
  resuelto: CheckCircle2,
}

export function getStageIndex(id: StageId): number {
  return STAGE_ORDER.indexOf(id)
}
```

- [ ] **Step 7: Correr el test y verificar que pasa**

Run: `npx vitest run lib/ges/stages.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json vitest.config.ts lib/ges/stages.ts lib/ges/stages.test.ts
git commit -m "feat: agregar Vitest y taxonomía universal de etapas GES"
```

---

### Task 4: Crear `lib/ges/pathologies/colecistectomia.ts`

**Files:**
- Create: `lib/ges/pathologies/colecistectomia.ts`
- Test: `lib/ges/pathologies/colecistectomia.test.ts`

**Interfaces:**
- Consumes: `Pathology` (Task 2, `../types`), `STAGE_ORDER` (Task 3, `../stages`)
- Produces: `COLECISTECTOMIA: Pathology`

- [ ] **Step 1: Escribir el test que falla**

```ts
// lib/ges/pathologies/colecistectomia.test.ts
import { describe, it, expect } from 'vitest'
import { COLECISTECTOMIA } from './colecistectomia'
import { STAGE_ORDER } from '../stages'

describe('COLECISTECTOMIA', () => {
  it('define contenido para las 6 etapas universales', () => {
    expect(Object.keys(COLECISTECTOMIA.stages).sort()).toEqual([...STAGE_ORDER].sort())
  })

  it('cada etapa tiene al menos una prestación', () => {
    for (const stageId of STAGE_ORDER) {
      expect(COLECISTECTOMIA.stages[stageId].prestaciones.length).toBeGreaterThan(0)
    }
  })

  it('la etapa de exámenes trae las 3 prestaciones esperadas', () => {
    const ids = COLECISTECTOMIA.stages.examenes.prestaciones.map((p) => p.id)
    expect(ids).toEqual(['hemograma', 'ecg-cardiologica', 'rx-torax'])
  })

  it('la ecotomografía tiene el plazo legal de 30 días', () => {
    const ecotomografia = COLECISTECTOMIA.stages.garantia.prestaciones.find(
      (p) => p.id === 'ecotomografia',
    )
    expect(ecotomografia?.plazo).toBe('Confirmación dentro de 30 días')
  })
})
```

- [ ] **Step 2: Correr el test y verificar que falla**

Run: `npx vitest run lib/ges/pathologies/colecistectomia.test.ts`
Expected: FAIL — `Cannot find module './colecistectomia'`

- [ ] **Step 3: Implementar `lib/ges/pathologies/colecistectomia.ts`**

```ts
// lib/ges/pathologies/colecistectomia.ts
import type { Pathology } from '../types'

export const COLECISTECTOMIA: Pathology = {
  id: 'colecistectomia',
  name: 'Colecistectomía Preventiva',
  ageRange: '35-49 años',
  stages: {
    diagnostico: {
      title: 'Diagnóstico confirmado',
      short: 'Diagnóstico',
      description:
        'Tu médico confirmó el diagnóstico tras un episodio de dolor cólico biliar. Se abrió tu caso GES coincidiendo con el episodio sintomático.',
      prestaciones: [
        {
          id: 'evaluacion-clinica',
          nombre: 'Evaluación clínica',
          detalle: 'Episodio de dolor cólico biliar (síntoma gatillante)',
        },
        {
          id: 'apertura-caso',
          nombre: 'Apertura de caso GES',
          detalle: 'Debe coincidir con el episodio sintomático',
        },
      ],
    },
    garantia: {
      title: 'Garantía GES activada',
      short: 'Garantía',
      description:
        'Tu Garantía Explícita en Salud quedó activada. Se realiza la confirmación diagnóstica mediante ecotomografía abdominal y la derivación a Cirugía General.',
      prestaciones: [
        {
          id: 'ecotomografia',
          nombre: 'Ecotomografía abdominal',
          detalle: 'Examen central de esta etapa, ideal ≤45 días desde la solicitud',
          plazo: 'Confirmación dentro de 30 días',
          prep: {
            highlight: 'Ayuno de 6 horas antes del examen',
            steps: [
              'Ayuno de 6 horas antes del examen.',
              'Puedes tomar tus medicamentos habituales con un sorbo de agua.',
              'Idealmente agenda la ecotomografía coincidiendo con un episodio de dolor.',
            ],
          },
        },
        {
          id: 'derivacion-cirugia',
          nombre: 'Derivación a Cirugía General',
          detalle: 'Si hay colelitiasis o hallazgos sugerentes de cáncer de vesícula',
        },
      ],
    },
    examenes: {
      title: 'Exámenes prequirúrgicos',
      short: 'Exámenes',
      description:
        'Antes de la cirugía se realizan exámenes de sangre y, según tu edad y antecedentes, estudios cardíacos o respiratorios.',
      prestaciones: [
        {
          id: 'hemograma',
          nombre: 'Hemograma, perfil bioquímico, coagulación, grupo Rh',
          detalle: 'Siempre',
          prep: {
            highlight: 'Ayuno de 8 a 12 horas antes de la toma de muestras',
            steps: [
              'Ayuno de 8 a 12 horas (necesario para el perfil bioquímico, que mide glicemia y lípidos).',
              'Llega a la toma de muestras con todo el set de exámenes en ayunas.',
              'Trae tu lista de medicamentos actuales y alergias conocidas.',
            ],
          },
        },
        {
          id: 'ecg-cardiologica',
          nombre: 'ECG y evaluación cardiológica',
          condicion: '45+ años o antecedente cardiovascular',
          prep: { highlight: null, steps: ['Sin preparación especial.'] },
        },
        {
          id: 'rx-torax',
          nombre: 'Radiografía de tórax',
          condicion: 'Antecedente respiratorio',
          prep: { highlight: null, steps: ['Sin preparación especial.'] },
        },
      ],
    },
    anestesia: {
      title: 'Evaluación anestésica',
      short: 'Anestesia',
      description:
        'Un anestesiólogo evalúa tu riesgo quirúrgico (clasificación ASA) y define cómo se manejará la anestesia durante la operación.',
      prestaciones: [
        {
          id: 'eval-preanestesica',
          nombre: 'Evaluación preanestésica ajustada a riesgo ASA',
          detalle: 'Siempre',
          prep: {
            highlight: 'Trae tu lista de medicamentos y alergias',
            steps: [
              'Trae la lista completa de medicamentos que tomas actualmente.',
              'Informa sobre alergias conocidas, especialmente a medicamentos.',
              'Cuenta cirugías o anestesias previas y cómo las toleraste.',
            ],
          },
        },
      ],
    },
    agendado: {
      title: 'Agendado a pabellón',
      short: 'Cirugía',
      description:
        'Tu colecistectomía laparoscópica está programada. Prepárate con cuidado para el día de la operación.',
      prestaciones: [
        {
          id: 'colecistectomia-laparoscopica',
          nombre: 'Colecistectomía laparoscópica electiva ± colangiografía',
          detalle: 'Vía estándar',
          plazo: 'Tratamiento dentro de 90 días desde la confirmación',
          prep: {
            highlight: 'Ayuno mínimo de 8 horas antes de la cirugía',
            steps: [
              'Ayuno mínimo de 8 horas antes de la operación.',
              'Suspende anticoagulantes o antiinflamatorios según indicación médica.',
              'Ducha previa. Sin joyas ni esmalte de uñas.',
              'Ven acompañado y firma el consentimiento informado.',
            ],
          },
        },
        {
          id: 'laparotomia',
          nombre: 'Laparotomía',
          detalle: 'Si no es viable la vía laparoscópica',
        },
      ],
    },
    resuelto: {
      title: 'Cirugía realizada',
      short: 'Resuelto',
      description:
        'La cirugía se realizó con éxito. Ahora comienza el seguimiento post-operatorio y el análisis de la biopsia.',
      prestaciones: [
        {
          id: 'control-postquirurgico',
          nombre: 'Control post-quirúrgico',
          detalle: 'Evaluación de la herida y tu recuperación',
          prep: {
            highlight: null,
            steps: ['Asiste al control post-quirúrgico para evaluar la herida y tu recuperación.'],
          },
        },
        {
          id: 'biopsia',
          nombre: 'Biopsia de la pieza operatoria',
          detalle: 'Detecta cáncer incipiente — objetivo "preventivo" de la guía',
          prep: { highlight: null, steps: ['Espera el resultado de la biopsia de la pieza operatoria.'] },
        },
        {
          id: 'resultado-biopsia',
          nombre: 'Resultado de biopsia y conducta a seguir',
          prep: {
            highlight: null,
            steps: ['Si hay algún hallazgo, tu equipo médico te derivará y orientará.'],
          },
        },
      ],
    },
  },
}
```

- [ ] **Step 4: Correr el test y verificar que pasa**

Run: `npx vitest run lib/ges/pathologies/colecistectomia.test.ts`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/ges/pathologies/colecistectomia.ts lib/ges/pathologies/colecistectomia.test.ts
git commit -m "feat: migrar datos de Colecistectomía Preventiva al modelo generalizado"
```

---

### Task 5: Crear `lib/ges/pathologies/endoprotesis-cadera.ts`

**Files:**
- Create: `lib/ges/pathologies/endoprotesis-cadera.ts`
- Test: `lib/ges/pathologies/endoprotesis-cadera.test.ts`

**Interfaces:**
- Consumes: `Pathology` (Task 2, `../types`), `STAGE_ORDER` (Task 3, `../stages`)
- Produces: `ENDOPROTESIS_CADERA: Pathology`

- [ ] **Step 1: Escribir el test que falla**

```ts
// lib/ges/pathologies/endoprotesis-cadera.test.ts
import { describe, it, expect } from 'vitest'
import { ENDOPROTESIS_CADERA } from './endoprotesis-cadera'
import { STAGE_ORDER } from '../stages'

describe('ENDOPROTESIS_CADERA', () => {
  it('define contenido para las 6 etapas universales', () => {
    expect(Object.keys(ENDOPROTESIS_CADERA.stages).sort()).toEqual([...STAGE_ORDER].sort())
  })

  it('la etapa de confirmación diagnóstica no trae plazo (no publicado en la fuente)', () => {
    const plazos = ENDOPROTESIS_CADERA.stages.garantia.prestaciones.map((p) => p.plazo)
    expect(plazos.every((p) => p === undefined)).toBe(true)
  })

  it('la evaluación anestésica es condicional', () => {
    const evalAnestesista = ENDOPROTESIS_CADERA.stages.anestesia.prestaciones.find(
      (p) => p.id === 'eval-anestesista',
    )
    expect(evalAnestesista?.condicion).toBe('Si hay riesgo cardiovascular, respiratorio u otro')
  })

  it('la cirugía de reemplazo tiene el plazo legal de 240 días', () => {
    const cirugia = ENDOPROTESIS_CADERA.stages.agendado.prestaciones.find(
      (p) => p.id === 'cirugia-reemplazo',
    )
    expect(cirugia?.plazo).toBe('240 días desde la confirmación diagnóstica')
  })
})
```

- [ ] **Step 2: Correr el test y verificar que falla**

Run: `npx vitest run lib/ges/pathologies/endoprotesis-cadera.test.ts`
Expected: FAIL — `Cannot find module './endoprotesis-cadera'`

- [ ] **Step 3: Implementar `lib/ges/pathologies/endoprotesis-cadera.ts`**

```ts
// lib/ges/pathologies/endoprotesis-cadera.ts
import type { Pathology } from '../types'

export const ENDOPROTESIS_CADERA: Pathology = {
  id: 'endoprotesis_cadera',
  name: 'Endoprótesis Total de Cadera',
  ageRange: '65+ años',
  stages: {
    diagnostico: {
      title: 'Sospecha diagnóstica',
      short: 'Sospecha',
      description:
        'Evaluación clínica en Atención Primaria por dolor inguinal no traumático, rigidez articular, dificultad para actividades de la vida diaria o claudicación de la marcha.',
      prestaciones: [
        {
          id: 'evaluacion-clinica-aps',
          nombre: 'Evaluación clínica en APS',
          detalle: 'Dolor inguinal no traumático, rigidez articular, dificultad AVD, claudicación de la marcha',
        },
      ],
    },
    garantia: {
      title: 'Confirmación diagnóstica',
      short: 'Confirmación',
      description:
        'Se deriva a Traumatología para clasificar la severidad funcional y confirmar la artrosis de cadera mediante radiografía.',
      prestaciones: [
        {
          id: 'derivacion-traumatologia',
          nombre: 'Derivación a Traumatología',
          detalle: "Test de Merle D'Aubigné para clasificar severidad funcional",
        },
        {
          id: 'rx-pelvis',
          nombre: 'Radiografía de pelvis AP de pie',
          detalle: 'Confirma artrosis de cadera con limitación funcional severa',
          prep: { highlight: null, steps: ['Examen de pie, sin ayuno.'] },
        },
      ],
    },
    examenes: {
      title: 'Exámenes prequirúrgicos',
      short: 'Exámenes',
      description:
        'Antes de la cirugía se evalúa tu estado general de salud, se descartan infecciones y se prepara tu hogar para la recuperación.',
      prestaciones: [
        {
          id: 'laboratorio-completo',
          nombre: 'Laboratorio completo',
          detalle:
            'Hemograma, perfil bioquímico, creatininemia, electrolitos, protrombinemia, TTPK, VHS y PCR, grupo sanguíneo y Rh',
          prep: {
            highlight: 'Ayuno de 8 a 12 horas',
            steps: ['Ayuno de 8 a 12 horas para el perfil bioquímico.'],
          },
        },
        {
          id: 'examen-orina',
          nombre: 'Examen de orina',
          detalle: 'Orina completa + urocultivo — descarta infección antes de implantar prótesis',
          prep: { highlight: null, steps: ['Muestra de segundo chorro, en frasco estéril.'] },
        },
        {
          id: 'ecg-rx-torax',
          nombre: 'ECG + radiografía de tórax AP y lateral',
          detalle: 'Evaluación cardiorrespiratoria basal',
          prep: { highlight: null, steps: ['Sin preparación especial.'] },
        },
        {
          id: 'eval-enfermeria',
          nombre: 'Evaluación ambulatoria de enfermería',
          detalle:
            'Educación, chequeo de exámenes, preparación del hogar, coordinación con pabellón y banco de sangre',
          prep: {
            highlight: 'Prepara tu hogar antes de la cirugía',
            steps: [
              'Retira alfombras sueltas.',
              'Instala barras de apoyo si es posible.',
              'Eleva el asiento del baño.',
            ],
          },
        },
      ],
    },
    anestesia: {
      title: 'Evaluación anestésica',
      short: 'Anestesia',
      description:
        'Si existe riesgo cardiovascular, respiratorio u otro, un especialista evalúa tu condición antes de la cirugía.',
      prestaciones: [
        {
          id: 'eval-anestesista',
          nombre: 'Evaluación por anestesista y otros especialistas',
          condicion: 'Si hay riesgo cardiovascular, respiratorio u otro',
          prep: {
            highlight: 'Trae tus medicamentos y controles recientes',
            steps: ['Trae tus medicamentos actuales y tus controles médicos recientes.'],
          },
        },
      ],
    },
    agendado: {
      title: 'Agendado a pabellón',
      short: 'Cirugía',
      description:
        'Tu cirugía de reemplazo articular de cadera está programada. Incluye rehabilitación precoz inmediatamente después de la operación.',
      prestaciones: [
        {
          id: 'cirugia-reemplazo',
          nombre: 'Intervención quirúrgica integral con prótesis de cadera total',
          detalle: 'Cirugía de reemplazo articular',
          plazo: '240 días desde la confirmación diagnóstica',
          prep: {
            highlight: 'Ayuno de 8 horas antes de la cirugía',
            steps: [
              'Ayuno de 8 horas antes de la operación.',
              'Suspende anticoagulantes según indicación médica.',
              'Ducha con jabón antiséptico si se indica.',
              'Ven acompañado.',
            ],
          },
        },
        {
          id: 'rehabilitacion-precoz',
          nombre: 'Rehabilitación precoz hospitalaria',
          detalle: 'Inicio inmediato de movilización post-operatoria',
          plazo: 'Dentro de 24 horas desde la indicación médica',
        },
      ],
    },
    resuelto: {
      title: 'Seguimiento',
      short: 'Resuelto',
      description:
        'Comienza tu recuperación con controles periódicos y kinesiología. Si hay desgaste o falla protésica, puede indicarse un recambio.',
      prestaciones: [
        {
          id: 'primer-control',
          nombre: 'Primer control por especialista',
          detalle: 'Evaluación de la recuperación',
          plazo: 'Dentro de 40 días después de la cirugía',
        },
        {
          id: 'kinesiologia',
          nombre: 'Atención kinesiológica integral',
          detalle: 'Desde el primer día del alta quirúrgica',
        },
        {
          id: 'recambio-protesis',
          nombre: 'Recambio de prótesis (si aplica)',
          detalle: 'Reintervención si hay desgaste o falla protésica',
          plazo: '240 días desde la indicación médica',
          prep: { highlight: null, steps: ['Mismo protocolo prequirúrgico que la cirugía inicial.'] },
        },
      ],
    },
  },
}
```

- [ ] **Step 4: Correr el test y verificar que pasa**

Run: `npx vitest run lib/ges/pathologies/endoprotesis-cadera.test.ts`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/ges/pathologies/endoprotesis-cadera.ts lib/ges/pathologies/endoprotesis-cadera.test.ts
git commit -m "feat: agregar datos de Endoprótesis Total de Cadera"
```

---

### Task 6: Crear `lib/ges/pathologies/index.ts`

**Files:**
- Create: `lib/ges/pathologies/index.ts`
- Test: `lib/ges/pathologies/index.test.ts`

**Interfaces:**
- Consumes: `COLECISTECTOMIA` (Task 4, `./colecistectomia`), `ENDOPROTESIS_CADERA` (Task 5, `./endoprotesis-cadera`), `Pathology`/`PathologyId` (Task 2, `../types`), `STAGE_ORDER` (Task 3, `../stages`)
- Produces: `PATHOLOGIES: Record<PathologyId, Pathology>`

- [ ] **Step 1: Escribir el test que falla**

```ts
// lib/ges/pathologies/index.test.ts
import { describe, it, expect } from 'vitest'
import { PATHOLOGIES } from './index'
import { STAGE_ORDER } from '../stages'

describe('PATHOLOGIES', () => {
  it('incluye colecistectomia y endoprotesis_cadera', () => {
    expect(Object.keys(PATHOLOGIES).sort()).toEqual(['colecistectomia', 'endoprotesis_cadera'])
  })

  it('cada patología define las 6 etapas universales', () => {
    for (const pathology of Object.values(PATHOLOGIES)) {
      expect(Object.keys(pathology.stages).sort()).toEqual([...STAGE_ORDER].sort())
    }
  })
})
```

- [ ] **Step 2: Correr el test y verificar que falla**

Run: `npx vitest run lib/ges/pathologies/index.test.ts`
Expected: FAIL — `Cannot find module './index'`

- [ ] **Step 3: Implementar `lib/ges/pathologies/index.ts`**

```ts
// lib/ges/pathologies/index.ts
import type { Pathology, PathologyId } from '../types'
import { COLECISTECTOMIA } from './colecistectomia'
import { ENDOPROTESIS_CADERA } from './endoprotesis-cadera'

export const PATHOLOGIES: Record<PathologyId, Pathology> = {
  colecistectomia: COLECISTECTOMIA,
  endoprotesis_cadera: ENDOPROTESIS_CADERA,
}
```

- [ ] **Step 4: Correr el test y verificar que pasa**

Run: `npx vitest run lib/ges/pathologies/index.test.ts`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/ges/pathologies/index.ts lib/ges/pathologies/index.test.ts
git commit -m "feat: agregar catálogo PATHOLOGIES"
```

---

### Task 7: Crear `lib/ges/patients.ts`

**Files:**
- Create: `lib/ges/patients.ts`
- Test: `lib/ges/patients.test.ts`

**Interfaces:**
- Consumes: `Patient` (Task 2, `./types`)
- Produces: `PATIENT: Patient`

- [ ] **Step 1: Escribir el test que falla**

```ts
// lib/ges/patients.test.ts
import { describe, it, expect } from 'vitest'
import { PATIENT } from './patients'

const VALID_RELATIONSHIPS = ['familiar', 'cuidador', 'pareja', 'amigo', 'otro']

describe('PATIENT', () => {
  it('tiene un email y teléfono no vacíos', () => {
    expect(PATIENT.email).toContain('@')
    expect(PATIENT.phone.length).toBeGreaterThan(0)
  })

  it('tiene un contacto de emergencia con una relación válida', () => {
    expect(VALID_RELATIONSHIPS).toContain(PATIENT.emergencyContact.relationship)
    expect(PATIENT.emergencyContact.name.length).toBeGreaterThan(0)
    expect(PATIENT.emergencyContact.phone.length).toBeGreaterThan(0)
  })
})
```

- [ ] **Step 2: Correr el test y verificar que falla**

Run: `npx vitest run lib/ges/patients.test.ts`
Expected: FAIL — `Cannot find module './patients'`

- [ ] **Step 3: Implementar `lib/ges/patients.ts`**

```ts
// lib/ges/patients.ts
import type { Patient } from './types'

export const PATIENT: Patient = {
  id: 'p1',
  name: 'María González Rivas',
  firstName: 'María',
  rut: '15.482.903-6',
  age: 42,
  prevision: 'Fonasa — Tramo B',
  email: 'maria.gonzalez@example.cl',
  phone: '+56 9 1234 5678',
  emergencyContact: {
    name: 'Carlos González Rivas',
    phone: '+56 9 8765 4321',
    relationship: 'familiar',
  },
}
```

- [ ] **Step 4: Correr el test y verificar que pasa**

Run: `npx vitest run lib/ges/patients.test.ts`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/ges/patients.ts lib/ges/patients.test.ts
git commit -m "feat: agregar PATIENT con datos de contacto y contacto de emergencia"
```

---

### Task 8: Crear `lib/ges/cases.ts`

**Files:**
- Create: `lib/ges/cases.ts`
- Test: `lib/ges/cases.test.ts`

**Interfaces:**
- Consumes: `GesCase` (Task 2, `./types`), `PATHOLOGIES` (Task 6, `./pathologies`), `STAGE_ORDER` (Task 3, `./stages`), `PATIENT` (Task 7, `./patients`)
- Produces: `CASES: GesCase[]`, `CURRENT_CASE: GesCase`

`CASES` demuestra que un mismo paciente (`PATIENT.id`) puede tener más de un caso GES: el caso activo de Colecistectomía y un segundo caso (Endoprótesis de cadera) que no se muestra por defecto en la UI, pero valida que el modelo soporta varios casos por paciente.

- [ ] **Step 1: Escribir el test que falla**

```ts
// lib/ges/cases.test.ts
import { describe, it, expect } from 'vitest'
import { CASES, CURRENT_CASE } from './cases'
import { PATHOLOGIES } from './pathologies'
import { STAGE_ORDER } from './stages'
import { PATIENT } from './patients'

describe('CASES', () => {
  it('cada caso referencia una patología existente en el catálogo', () => {
    for (const c of CASES) {
      expect(PATHOLOGIES[c.pathologyId]).toBeDefined()
    }
  })

  it('cada caso está en una etapa válida de la taxonomía universal', () => {
    for (const c of CASES) {
      expect(STAGE_ORDER).toContain(c.currentStage)
    }
  })

  it('todos los casos pertenecen al mismo paciente (un paciente, varios casos)', () => {
    for (const c of CASES) {
      expect(c.patientId).toBe(PATIENT.id)
    }
  })
})

describe('CURRENT_CASE', () => {
  it('es el caso activo de colecistectomía por defecto', () => {
    expect(CURRENT_CASE.pathologyId).toBe('colecistectomia')
  })
})
```

- [ ] **Step 2: Correr el test y verificar que falla**

Run: `npx vitest run lib/ges/cases.test.ts`
Expected: FAIL — `Cannot find module './cases'`

- [ ] **Step 3: Implementar `lib/ges/cases.ts`**

```ts
// lib/ges/cases.ts
import type { GesCase } from './types'

export const CASES: GesCase[] = [
  {
    id: 'c1',
    patientId: 'p1',
    pathologyId: 'colecistectomia',
    caseNumber: 'GES-2026-004821',
    currentStage: 'examenes',
    stageStartedAt: '2026-07-28',
    centerId: 'hospital-san-borja',
  },
  {
    id: 'c2',
    patientId: 'p1',
    pathologyId: 'endoprotesis_cadera',
    caseNumber: 'GES-2026-009214',
    currentStage: 'garantia',
    stageStartedAt: '2026-07-20',
    centerId: 'hospital-san-borja',
  },
]

export const CURRENT_CASE: GesCase = CASES[0]
```

- [ ] **Step 4: Correr el test y verificar que pasa**

Run: `npx vitest run lib/ges/cases.test.ts`
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/ges/cases.ts lib/ges/cases.test.ts
git commit -m "feat: agregar GesCase con soporte para múltiples casos por paciente"
```

---

### Task 9: Crear `lib/ges/centers.ts`

**Files:**
- Create: `lib/ges/centers.ts`
- Test: `lib/ges/centers.test.ts`

**Interfaces:**
- Consumes: `HealthCenter` (Task 2, `./types`), `CASES` (Task 8, `./cases`)
- Produces: `CENTERS: Record<string, HealthCenter>`

- [ ] **Step 1: Escribir el test que falla**

```ts
// lib/ges/centers.test.ts
import { describe, it, expect } from 'vitest'
import { CENTERS } from './centers'
import { CASES } from './cases'

describe('CENTERS', () => {
  it('cada caso GES referencia un centro existente en el catálogo', () => {
    for (const c of CASES) {
      expect(CENTERS[c.centerId]).toBeDefined()
    }
  })
})
```

- [ ] **Step 2: Correr el test y verificar que falla**

Run: `npx vitest run lib/ges/centers.test.ts`
Expected: FAIL — `Cannot find module './centers'`

- [ ] **Step 3: Implementar `lib/ges/centers.ts`**

```ts
// lib/ges/centers.ts
import type { HealthCenter } from './types'

export const CENTERS: Record<string, HealthCenter> = {
  'hospital-san-borja': {
    id: 'hospital-san-borja',
    name: 'Hospital Clínico San Borja Arriarán',
    type: 'Hospital de alta complejidad',
    address: 'Av. Santa Rosa 1234',
    commune: 'Santiago Centro, Región Metropolitana',
    phone: '+56 2 2574 9000',
    hours: 'Toma de muestras: Lun a Vie, 07:30 a 12:00',
    image: '/images/hospital-san-borja.png',
    notes:
      'Preséntate en el pabellón de admisión con tu cédula de identidad y el comprobante de agendamiento. Ubica el módulo GES en el primer piso para orientación.',
  },
}
```

- [ ] **Step 4: Correr el test y verificar que pasa**

Run: `npx vitest run lib/ges/centers.test.ts`
Expected: PASS (1 test)

- [ ] **Step 5: Commit**

```bash
git add lib/ges/centers.ts lib/ges/centers.test.ts
git commit -m "feat: agregar catálogo CENTERS"
```

---

### Task 10: Crear `lib/ges/notifications.ts`

**Files:**
- Create: `lib/ges/notifications.ts`
- Test: `lib/ges/notifications.test.ts`

**Interfaces:**
- Consumes: `GesNotification` (Task 2, `./types`), `CASES` (Task 8, `./cases`)
- Produces: `NOTIFICATIONS: GesNotification[]`

- [ ] **Step 1: Escribir el test que falla**

```ts
// lib/ges/notifications.test.ts
import { describe, it, expect } from 'vitest'
import { NOTIFICATIONS } from './notifications'
import { CASES } from './cases'

describe('NOTIFICATIONS', () => {
  it('cada notificación referencia un caso GES existente', () => {
    const caseIds = new Set(CASES.map((c) => c.id))
    for (const n of NOTIFICATIONS) {
      expect(caseIds.has(n.caseId)).toBe(true)
    }
  })
})
```

- [ ] **Step 2: Correr el test y verificar que falla**

Run: `npx vitest run lib/ges/notifications.test.ts`
Expected: FAIL — `Cannot find module './notifications'`

- [ ] **Step 3: Implementar `lib/ges/notifications.ts`**

```ts
// lib/ges/notifications.ts
import type { GesNotification } from './types'

export const NOTIFICATIONS: GesNotification[] = [
  {
    id: 'n1',
    caseId: 'c1',
    type: 'estado',
    title: 'Avanzaste a Exámenes prequirúrgicos',
    body: 'Tu caso pasó a la etapa de exámenes prequirúrgicos. Revisa la preparación necesaria antes de la toma de muestras.',
    date: '2026-07-28T09:15:00',
    read: false,
  },
  {
    id: 'n2',
    caseId: 'c1',
    type: 'recordatorio',
    title: 'Recuerda tu ayuno de 8 a 12 horas',
    body: 'Para tus exámenes de sangre debes llegar en ayunas. Agenda tu hora si aún no lo has hecho.',
    date: '2026-07-27T18:00:00',
    read: false,
  },
  {
    id: 'n3',
    caseId: 'c1',
    type: 'info',
    title: 'Centro de salud asignado',
    body: 'Tu cirugía fue asignada al Hospital Clínico San Borja Arriarán. Revisa la información de contacto y ubicación.',
    date: '2026-07-26T11:30:00',
    read: true,
  },
  {
    id: 'n4',
    caseId: 'c1',
    type: 'estado',
    title: 'Garantía GES activada',
    body: 'Se activó tu Garantía Explícita en Salud para Colecistectomía Preventiva. La confirmación diagnóstica se realizó dentro del plazo.',
    date: '2026-07-14T10:00:00',
    read: true,
  },
  {
    id: 'n5',
    caseId: 'c1',
    type: 'estado',
    title: 'Diagnóstico confirmado',
    body: 'Tu médico confirmó el diagnóstico y se abrió tu caso GES.',
    date: '2026-07-02T16:45:00',
    read: true,
  },
]
```

- [ ] **Step 4: Correr el test y verificar que pasa**

Run: `npx vitest run lib/ges/notifications.test.ts`
Expected: PASS (1 test)

- [ ] **Step 5: Commit**

```bash
git add lib/ges/notifications.ts lib/ges/notifications.test.ts
git commit -m "feat: migrar NOTIFICATIONS ligadas a un caso GES"
```

---

### Task 11: Crear `lib/ges/appointments.ts`

**Files:**
- Create: `lib/ges/appointments.ts`
- Test: `lib/ges/appointments.test.ts`

**Interfaces:**
- Consumes: `Appointment` (Task 2, `./types`), `CASES` (Task 8, `./cases`), `PATHOLOGIES` (Task 6, `./pathologies`)
- Produces: `APPOINTMENTS: Appointment[]`, `AVAILABLE_DATES: { date: string; label: string; weekday: string; slots: string[] }[]`

- [ ] **Step 1: Escribir el test que falla**

```ts
// lib/ges/appointments.test.ts
import { describe, it, expect } from 'vitest'
import { APPOINTMENTS } from './appointments'
import { CASES } from './cases'
import { PATHOLOGIES } from './pathologies'

describe('APPOINTMENTS', () => {
  it('cada cita referencia un caso GES existente', () => {
    const caseIds = new Set(CASES.map((c) => c.id))
    for (const a of APPOINTMENTS) {
      expect(caseIds.has(a.caseId)).toBe(true)
    }
  })

  it('cada cita referencia una prestación real de la etapa correspondiente', () => {
    for (const a of APPOINTMENTS) {
      const gesCase = CASES.find((c) => c.id === a.caseId)!
      const stage = PATHOLOGIES[gesCase.pathologyId].stages[a.stageId]
      const prestacionIds = stage.prestaciones.map((p) => p.id)
      expect(prestacionIds).toContain(a.prestacionId)
    }
  })
})
```

- [ ] **Step 2: Correr el test y verificar que falla**

Run: `npx vitest run lib/ges/appointments.test.ts`
Expected: FAIL — `Cannot find module './appointments'`

- [ ] **Step 3: Implementar `lib/ges/appointments.ts`**

```ts
// lib/ges/appointments.ts
import type { Appointment } from './types'

export const APPOINTMENTS: Appointment[] = [
  {
    id: 'a1',
    caseId: 'c1',
    stageId: 'examenes',
    prestacionId: 'hemograma',
    date: null,
    time: null,
    status: 'pendiente',
  },
  {
    id: 'a2',
    caseId: 'c1',
    stageId: 'garantia',
    prestacionId: 'ecotomografia',
    date: '2026-07-10',
    time: '09:30',
    status: 'realizada',
  },
]

export const AVAILABLE_DATES: { date: string; label: string; weekday: string; slots: string[] }[] = [
  {
    date: '2026-08-06',
    label: '6 ago',
    weekday: 'Jue',
    slots: ['08:00', '08:30', '09:15', '10:00'],
  },
  {
    date: '2026-08-07',
    label: '7 ago',
    weekday: 'Vie',
    slots: ['08:00', '09:00', '11:30'],
  },
  {
    date: '2026-08-11',
    label: '11 ago',
    weekday: 'Lun',
    slots: ['07:45', '08:15', '08:45', '09:30', '10:15'],
  },
  {
    date: '2026-08-12',
    label: '12 ago',
    weekday: 'Mar',
    slots: ['08:00', '10:00'],
  },
  {
    date: '2026-08-13',
    label: '13 ago',
    weekday: 'Mié',
    slots: ['07:30', '08:00', '08:30', '09:00', '09:30', '10:00'],
  },
]
```

- [ ] **Step 4: Correr el test y verificar que pasa**

Run: `npx vitest run lib/ges/appointments.test.ts`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/ges/appointments.ts lib/ges/appointments.test.ts
git commit -m "feat: migrar APPOINTMENTS ligadas a caso, etapa y prestación"
```

---

### Task 12: Crear `lib/ges/scheduling.ts`

**Files:**
- Create: `lib/ges/scheduling.ts`
- Test: `lib/ges/scheduling.test.ts`

**Interfaces:**
- Consumes: `Appointment`, `Prestacion`, `Stage` (Task 2, `./types`), `PATHOLOGIES` (Task 6, `./pathologies`)
- Produces: `findPendingPrestacion(stage: Stage, appointments: Appointment[]): Prestacion | null`, `getPrestacion(stage: Stage, prestacionId: string): Prestacion | undefined`

- [ ] **Step 1: Escribir el test que falla**

```ts
// lib/ges/scheduling.test.ts
import { describe, it, expect } from 'vitest'
import { findPendingPrestacion, getPrestacion } from './scheduling'
import { PATHOLOGIES } from './pathologies'
import type { Appointment } from './types'

const examenes = PATHOLOGIES.colecistectomia.stages.examenes

describe('findPendingPrestacion', () => {
  it('devuelve la primera prestación si no hay citas registradas', () => {
    expect(findPendingPrestacion(examenes, [])?.id).toBe('hemograma')
  })

  it('salta las prestaciones ya realizadas', () => {
    const appointments: Appointment[] = [
      {
        id: 'a1',
        caseId: 'c1',
        stageId: 'examenes',
        prestacionId: 'hemograma',
        date: '2026-08-01',
        time: '08:00',
        status: 'realizada',
      },
    ]
    expect(findPendingPrestacion(examenes, appointments)?.id).toBe('ecg-cardiologica')
  })

  it('devuelve null si todas las prestaciones ya se realizaron', () => {
    const appointments: Appointment[] = examenes.prestaciones.map((p, i) => ({
      id: `a${i}`,
      caseId: 'c1',
      stageId: 'examenes',
      prestacionId: p.id,
      date: '2026-08-01',
      time: '08:00',
      status: 'realizada',
    }))
    expect(findPendingPrestacion(examenes, appointments)).toBeNull()
  })

  it('no cuenta una cita "pendiente" (aún no realizada) como completada', () => {
    const appointments: Appointment[] = [
      {
        id: 'a1',
        caseId: 'c1',
        stageId: 'examenes',
        prestacionId: 'hemograma',
        date: null,
        time: null,
        status: 'pendiente',
      },
    ]
    expect(findPendingPrestacion(examenes, appointments)?.id).toBe('hemograma')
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
```

- [ ] **Step 2: Correr el test y verificar que falla**

Run: `npx vitest run lib/ges/scheduling.test.ts`
Expected: FAIL — `Cannot find module './scheduling'`

- [ ] **Step 3: Implementar `lib/ges/scheduling.ts`**

```ts
// lib/ges/scheduling.ts
import type { Appointment, Prestacion, Stage } from './types'

export function findPendingPrestacion(stage: Stage, appointments: Appointment[]): Prestacion | null {
  const doneIds = new Set(
    appointments.filter((a) => a.status === 'realizada').map((a) => a.prestacionId),
  )
  return stage.prestaciones.find((p) => !doneIds.has(p.id)) ?? null
}

export function getPrestacion(stage: Stage, prestacionId: string): Prestacion | undefined {
  return stage.prestaciones.find((p) => p.id === prestacionId)
}
```

- [ ] **Step 4: Correr el test y verificar que pasa**

Run: `npx vitest run lib/ges/scheduling.test.ts`
Expected: PASS (6 tests)

- [ ] **Step 5: Correr toda la suite de Vitest**

Run: `npm test`
Expected: PASS (todos los tests de `lib/ges/**`)

- [ ] **Step 6: Commit**

```bash
git add lib/ges/scheduling.ts lib/ges/scheduling.test.ts
git commit -m "feat: agregar lógica pura para calcular la prestación pendiente de agendar"
```

---

### Task 13: Migrar `app/page.tsx`

**Files:**
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `NOTIFICATIONS` (Task 10, `@/lib/ges/notifications`), `CURRENT_CASE` (Task 8, `@/lib/ges/cases`)

- [ ] **Step 1: Actualizar los imports y el filtro de notificaciones**

Reemplazar en `app/page.tsx`:

```tsx
import { NOTIFICATIONS } from '@/lib/ges-data'
```

por:

```tsx
import { NOTIFICATIONS } from '@/lib/ges/notifications'
import { CURRENT_CASE } from '@/lib/ges/cases'
```

Y reemplazar:

```tsx
const [notifications, setNotifications] = useState(NOTIFICATIONS)
```

por:

```tsx
const [notifications, setNotifications] = useState(
  NOTIFICATIONS.filter((n) => n.caseId === CURRENT_CASE.id),
)
```

El resto del archivo no cambia.

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores nuevos relacionados a `app/page.tsx` (pueden seguir apareciendo errores en otros componentes que todavía no se migraron; se resuelven en las tareas siguientes).

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: usar CURRENT_CASE para filtrar notificaciones en page.tsx"
```

---

### Task 14: Migrar `components/ges/top-bar.tsx`

**Files:**
- Modify: `components/ges/top-bar.tsx`

**Interfaces:**
- Consumes: `PATIENT` (Task 7, `@/lib/ges/patients`)

- [ ] **Step 1: Actualizar el import**

Reemplazar:

```tsx
import { PATIENT } from '@/lib/ges-data'
```

por:

```tsx
import { PATIENT } from '@/lib/ges/patients'
```

Ningún otro cambio: `PATIENT.name` y `PATIENT.firstName` siguen existiendo con el mismo tipo.

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores en `top-bar.tsx`.

- [ ] **Step 3: Commit**

```bash
git add components/ges/top-bar.tsx
git commit -m "chore: actualizar import de PATIENT en top-bar"
```

---

### Task 15: Migrar `progress-timeline.tsx` y `home-view.tsx`

**Files:**
- Modify: `components/ges/progress-timeline.tsx`
- Modify: `components/ges/home-view.tsx`

**Interfaces:**
- Consumes: `Pathology`, `StageId` (Task 2, `@/lib/ges/types`), `STAGE_ORDER`, `STAGE_ICONS`, `getStageIndex` (Task 3, `@/lib/ges/stages`), `PATHOLOGIES` (Task 6, `@/lib/ges/pathologies`), `CURRENT_CASE` (Task 8, `@/lib/ges/cases`)

- [ ] **Step 1: Reescribir `components/ges/progress-timeline.tsx`**

```tsx
'use client'

import { Check } from 'lucide-react'
import type { Pathology, StageId } from '@/lib/ges/types'
import { STAGE_ORDER, STAGE_ICONS, getStageIndex } from '@/lib/ges/stages'
import { cn } from '@/lib/utils'

export function ProgressTimeline({
  pathology,
  currentStage,
  onSelect,
  selectedStage,
}: {
  pathology: Pathology
  currentStage: StageId
  selectedStage: StageId
  onSelect: (id: StageId) => void
}) {
  const currentIndex = getStageIndex(currentStage)

  return (
    <ol className="relative">
      {STAGE_ORDER.map((stageId, i) => {
        const stage = pathology.stages[stageId]
        const isDone = i < currentIndex
        const isCurrent = i === currentIndex
        const isSelected = stageId === selectedStage
        const Icon = STAGE_ICONS[stageId]
        const isLast = i === STAGE_ORDER.length - 1

        return (
          <li key={stageId} className="relative flex gap-4 pb-1">
            {!isLast && (
              <span
                aria-hidden
                className={cn(
                  'absolute left-[19px] top-10 h-[calc(100%-1.5rem)] w-0.5 rounded-full',
                  isDone ? 'bg-success' : 'bg-border',
                )}
              />
            )}

            <button
              type="button"
              onClick={() => onSelect(stageId)}
              className="flex flex-1 items-center gap-4 rounded-2xl p-2 text-left transition-colors hover:bg-secondary/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-current={isCurrent ? 'step' : undefined}
            >
              <span
                className={cn(
                  'relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                  isDone && 'border-success bg-success text-success-foreground',
                  isCurrent && 'border-primary bg-primary text-primary-foreground',
                  !isDone && !isCurrent && 'border-border bg-card text-muted-foreground',
                )}
              >
                {isDone ? <Check className="size-5" /> : <Icon className="size-5" />}
                {isCurrent && (
                  <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary/40" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p
                    className={cn(
                      'truncate font-display text-sm font-semibold',
                      isCurrent ? 'text-primary' : 'text-foreground',
                    )}
                  >
                    {stage.title}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  {isDone && 'Completado'}
                  {isCurrent && 'Etapa actual'}
                  {!isDone && !isCurrent && 'Pendiente'}
                </p>
              </div>

              <span
                className={cn('size-2 shrink-0 rounded-full', isSelected ? 'bg-primary' : 'bg-transparent')}
                aria-hidden
              />
            </button>
          </li>
        )
      })}
    </ol>
  )
}
```

- [ ] **Step 2: Reescribir `components/ges/home-view.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { ArrowRight, CalendarPlus } from 'lucide-react'
import { CURRENT_CASE } from '@/lib/ges/cases'
import { PATHOLOGIES } from '@/lib/ges/pathologies'
import { STAGE_ORDER, getStageIndex } from '@/lib/ges/stages'
import type { StageId } from '@/lib/ges/types'
import { Card } from './card'
import { ProgressTimeline } from './progress-timeline'
import { StageDetail } from './stage-detail'

export function HomeView({ onGoToSchedule }: { onGoToSchedule: () => void }) {
  const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
  const [selectedStage, setSelectedStage] = useState<StageId>(CURRENT_CASE.currentStage)

  const currentIndex = getStageIndex(CURRENT_CASE.currentStage)
  const total = STAGE_ORDER.length
  const progress = Math.round(((currentIndex + 0.5) / total) * 100)
  const currentStage = pathology.stages[CURRENT_CASE.currentStage]

  return (
    <div className="space-y-4">
      {/* Estado general destacado */}
      <Card className="overflow-hidden bg-gradient-to-br from-primary to-primary/85 p-0 text-primary-foreground">
        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-primary-foreground/70">
                Tu patología GES
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold leading-tight text-balance">
                {pathology.name}
              </h2>
            </div>
            <span className="rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold">
              {`Etapa ${currentIndex + 1}/${total}`}
            </span>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-primary-foreground/90">Estado actual</span>
              <span className="font-display font-semibold">{currentStage.short}</span>
            </div>
            <div
              className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-primary-foreground/20"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Avance de tu proceso GES"
            >
              <div
                className="h-full rounded-full bg-primary-foreground transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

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
      </Card>

      {/* Línea de tiempo */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold">Tu recorrido GES</h3>
          <span className="text-xs text-muted-foreground">Toca una etapa</span>
        </div>
        <ProgressTimeline
          pathology={pathology}
          currentStage={CURRENT_CASE.currentStage}
          selectedStage={selectedStage}
          onSelect={setSelectedStage}
        />
      </Card>

      {/* Detalle de la etapa seleccionada */}
      <Card>
        <StageDetail pathology={pathology} stageId={selectedStage} currentStage={CURRENT_CASE.currentStage} />
      </Card>
    </div>
  )
}
```

Nota: el texto del botón cambió de "Agenda tu toma de exámenes prequirúrgicos" (específico de Colecistectomía) a "Agenda tu próxima prestación" (válido para cualquier patología), ya que este CTA no calcula dinámicamente la prestación pendiente (eso ocurre en `schedule-view.tsx`, Task 17).

- [ ] **Step 3: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores en `progress-timeline.tsx` ni `home-view.tsx`.

- [ ] **Step 4: Verificar visualmente**

Run: `npm run dev`, abrir `http://localhost:3000`, quedarse en la pestaña "Inicio".
Expected: se ve la tarjeta de estado con "Colecistectomía Preventiva", la línea de tiempo con las 6 etapas y sus íconos, y el detalle de "Exámenes prequirúrgicos" al tocar esa etapa (aunque el contenido de prestaciones todavía se vea con el diseño viejo — eso se corrige en la Task 16). Detener el servidor.

- [ ] **Step 5: Commit**

```bash
git add components/ges/progress-timeline.tsx components/ges/home-view.tsx
git commit -m "feat: migrar Home y línea de tiempo al modelo de patologías generalizado"
```

---

### Task 16: Migrar `components/ges/stage-detail.tsx`

**Files:**
- Modify: `components/ges/stage-detail.tsx`

**Interfaces:**
- Consumes: `Pathology`, `StageId` (Task 2, `@/lib/ges/types`), `STAGE_ICONS`, `getStageIndex` (Task 3, `@/lib/ges/stages`)

- [ ] **Step 1: Reescribir `components/ges/stage-detail.tsx`**

```tsx
'use client'

import { TriangleAlert, Check, Clock, Info } from 'lucide-react'
import type { Pathology, StageId } from '@/lib/ges/types'
import { STAGE_ICONS, getStageIndex } from '@/lib/ges/stages'
import { cn } from '@/lib/utils'

export function StageDetail({
  pathology,
  stageId,
  currentStage,
}: {
  pathology: Pathology
  stageId: StageId
  currentStage: StageId
}) {
  const stage = pathology.stages[stageId]
  const idx = getStageIndex(stageId)
  const currentIdx = getStageIndex(currentStage)
  const Icon = STAGE_ICONS[stageId]

  const state = idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : 'upcoming'

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            'flex size-11 shrink-0 items-center justify-center rounded-2xl',
            state === 'done' && 'bg-success/15 text-success',
            state === 'current' && 'bg-primary/15 text-primary',
            state === 'upcoming' && 'bg-muted text-muted-foreground',
          )}
        >
          <Icon className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-semibold leading-tight text-balance">
              {stage.title}
            </h3>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                state === 'done' && 'bg-success/15 text-success',
                state === 'current' && 'bg-primary/15 text-primary',
                state === 'upcoming' && 'bg-muted text-muted-foreground',
              )}
            >
              {state === 'done' && 'Completado'}
              {state === 'current' && 'Etapa actual'}
              {state === 'upcoming' && 'Próxima etapa'}
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">
            {stage.description}
          </p>
        </div>
      </div>

      <ul className="space-y-3">
        {stage.prestaciones.map((prestacion) => (
          <li key={prestacion.id} className="rounded-2xl bg-secondary/50 p-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <p className="text-sm font-semibold text-secondary-foreground text-pretty">
                    {prestacion.nombre}
                  </p>
                  {prestacion.detalle && (
                    <p className="mt-0.5 text-xs text-muted-foreground text-pretty">{prestacion.detalle}</p>
                  )}
                </div>

                {prestacion.condicion && (
                  <p className="flex items-start gap-1.5 text-xs font-medium text-info">
                    <Info className="mt-0.5 size-3.5 shrink-0" />
                    <span className="text-pretty">Aplica si: {prestacion.condicion}</span>
                  </p>
                )}

                {prestacion.plazo && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-info">
                    <Clock className="size-3.5 shrink-0" />
                    {prestacion.plazo}
                  </p>
                )}

                {prestacion.prep && (
                  <div className="space-y-1.5 border-t border-border/60 pt-2">
                    {prestacion.prep.highlight && (
                      <p className="flex items-start gap-1.5 text-xs font-semibold text-warning-foreground">
                        <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
                        <span className="text-pretty">{prestacion.prep.highlight}</span>
                      </p>
                    )}
                    <ul className="space-y-1">
                      {prestacion.prep.steps.map((step, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs leading-relaxed text-secondary-foreground"
                        >
                          <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Check className="size-2.5" />
                          </span>
                          <span className="text-pretty">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
```

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores en `stage-detail.tsx`.

- [ ] **Step 3: Verificar visualmente**

Run: `npm run dev`, ir a "Inicio", tocar distintas etapas de la línea de tiempo.
Expected: cada etapa muestra sus prestaciones con nombre, detalle (si tiene), badge de condición (si aplica, ej. "ECG y evaluación cardiológica" en Exámenes), plazo (si aplica, ej. la ecotomografía en Garantía) y su preparación específica (highlight + pasos). Detener el servidor.

- [ ] **Step 4: Commit**

```bash
git add components/ges/stage-detail.tsx
git commit -m "feat: mostrar prestaciones estructuradas con condición, plazo y preparación propia"
```

---

### Task 17: Migrar `components/ges/schedule-view.tsx`

**Files:**
- Modify: `components/ges/schedule-view.tsx`

**Interfaces:**
- Consumes: `CURRENT_CASE` (Task 8, `@/lib/ges/cases`), `PATHOLOGIES` (Task 6, `@/lib/ges/pathologies`), `CENTERS` (Task 9, `@/lib/ges/centers`), `APPOINTMENTS`, `AVAILABLE_DATES` (Task 11, `@/lib/ges/appointments`), `findPendingPrestacion`, `getPrestacion` (Task 12, `@/lib/ges/scheduling`)

- [ ] **Step 1: Reescribir `components/ges/schedule-view.tsx`**

```tsx
'use client'

import { useState } from 'react'
import {
  CalendarCheck,
  Clock,
  MapPin,
  CheckCircle2,
  TriangleAlert,
  CalendarDays,
} from 'lucide-react'
import { CURRENT_CASE } from '@/lib/ges/cases'
import { PATHOLOGIES } from '@/lib/ges/pathologies'
import { CENTERS } from '@/lib/ges/centers'
import { APPOINTMENTS, AVAILABLE_DATES } from '@/lib/ges/appointments'
import { findPendingPrestacion, getPrestacion } from '@/lib/ges/scheduling'
import { formatFullDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Card } from './card'

export function ScheduleView() {
  const [selectedDate, setSelectedDate] = useState<string>(AVAILABLE_DATES[0].date)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<{ date: string; time: string } | null>(null)

  const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
  const stage = pathology.stages[CURRENT_CASE.currentStage]
  const center = CENTERS[CURRENT_CASE.centerId]
  const caseAppointments = APPOINTMENTS.filter((a) => a.caseId === CURRENT_CASE.id)
  const pending = findPendingPrestacion(stage, caseAppointments)
  const realizada = caseAppointments.filter((a) => a.status === 'realizada')

  const activeDay = AVAILABLE_DATES.find((d) => d.date === selectedDate)!

  if (confirmed) {
    return (
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold">Agendar</h2>
        <Card className="text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="size-9" />
          </div>
          <h3 className="mt-4 font-display text-lg font-semibold">¡Hora confirmada!</h3>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            {pending
              ? `Reservaste tu cita para "${pending.nombre}". Te enviaremos un recordatorio antes de la cita.`
              : 'Reservaste tu cita. Te enviaremos un recordatorio antes de la cita.'}
          </p>

          <div className="mt-5 space-y-2 rounded-2xl bg-secondary/50 p-4 text-left text-sm">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="size-4 text-primary" />
              <span className="font-medium first-letter:uppercase">
                {formatFullDate(confirmed.date)}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="size-4 text-primary" />
              <span className="font-medium">{confirmed.time} hrs</span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <span className="font-medium text-pretty">{center.name}</span>
            </div>
          </div>

          {pending?.prep?.highlight && (
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-warning/40 bg-warning/15 p-3.5 text-left">
              <TriangleAlert className="mt-0.5 size-5 shrink-0 text-warning-foreground" />
              <p className="text-sm font-medium text-warning-foreground text-pretty">
                {pending.prep.highlight}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setConfirmed(null)
              setSelectedTime(null)
            }}
            className="mt-5 w-full rounded-2xl border border-border bg-card py-3 text-sm font-semibold transition-colors hover:bg-secondary"
          >
            Volver a agendar
          </button>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold">Agendar</h2>
        <p className="text-sm text-muted-foreground">Reserva tu hora para exámenes o consultas</p>
      </div>

      {/* Prestación a agendar */}
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <CalendarCheck className="size-6" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Por agendar
            </p>
            <p className="font-display text-sm font-semibold">
              {pending?.nombre ?? 'No tienes prestaciones pendientes por agendar'}
            </p>
            <p className="text-xs text-muted-foreground">{stage.title}</p>
          </div>
        </div>
      </Card>

      {/* Selección de fecha */}
      <Card>
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <CalendarDays className="size-4 text-primary" />
          Elige un día
        </p>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {AVAILABLE_DATES.map((d) => {
            const active = d.date === selectedDate
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => {
                  setSelectedDate(d.date)
                  setSelectedTime(null)
                }}
                className={cn(
                  'flex min-w-[68px] flex-col items-center gap-0.5 rounded-2xl border px-3 py-3 transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card hover:bg-secondary',
                )}
              >
                <span
                  className={cn(
                    'text-[11px] font-medium uppercase',
                    active ? 'text-primary-foreground/80' : 'text-muted-foreground',
                  )}
                >
                  {d.weekday}
                </span>
                <span className="font-display text-base font-bold">{d.label.split(' ')[0]}</span>
                <span
                  className={cn(
                    'text-[10px]',
                    active ? 'text-primary-foreground/80' : 'text-muted-foreground',
                  )}
                >
                  {d.label.split(' ')[1]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Selección de hora */}
        <p className="mb-3 mt-5 flex items-center gap-2 text-sm font-semibold">
          <Clock className="size-4 text-primary" />
          Horarios disponibles
        </p>
        <div className="grid grid-cols-3 gap-2">
          {activeDay.slots.map((slot) => {
            const active = slot === selectedTime
            return (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedTime(slot)}
                className={cn(
                  'rounded-xl border py-2.5 text-sm font-semibold transition-colors',
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card hover:bg-secondary',
                )}
              >
                {slot}
              </button>
            )
          })}
        </div>
      </Card>

      <button
        type="button"
        disabled={!selectedTime}
        onClick={() => selectedTime && setConfirmed({ date: selectedDate, time: selectedTime })}
        className="w-full rounded-2xl bg-primary py-3.5 font-display text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {selectedTime
          ? `Confirmar ${activeDay.label} a las ${selectedTime}`
          : 'Selecciona un horario'}
      </button>

      {/* Historial */}
      {realizada.length > 0 && (
        <Card>
          <p className="mb-3 text-sm font-semibold">Citas anteriores</p>
          <ul className="space-y-3">
            {realizada.map((a) => {
              const aStage = pathology.stages[a.stageId]
              const prestacion = getPrestacion(aStage, a.prestacionId)
              return (
                <li key={a.id} className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                    <CheckCircle2 className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{prestacion?.nombre ?? 'Prestación'}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.date && formatFullDate(a.date)} · {a.time} hrs
                    </p>
                  </div>
                  <span className="rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-semibold text-success">
                    Realizada
                  </span>
                </li>
              )
            })}
          </ul>
        </Card>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores en `schedule-view.tsx`.

- [ ] **Step 3: Verificar visualmente**

Run: `npm run dev`, ir a la pestaña "Agendar".
Expected: la tarjeta "Por agendar" muestra "Hemograma, perfil bioquímico, coagulación, grupo Rh" (no el texto genérico anterior) bajo el título de etapa "Exámenes prequirúrgicos"; "Citas anteriores" muestra "Ecotomografía abdominal" como realizada el 10 de julio. Confirmar una hora y verificar que la pantalla de confirmación muestra el nombre de la prestación pendiente. Detener el servidor.

- [ ] **Step 4: Commit**

```bash
git add components/ges/schedule-view.tsx
git commit -m "feat: calcular dinámicamente la prestación pendiente de agendar"
```

---

### Task 18: Migrar `components/ges/notifications-view.tsx`

**Files:**
- Modify: `components/ges/notifications-view.tsx`

**Interfaces:**
- Consumes: `GesNotification`, `NotificationType` (Task 2, `@/lib/ges/types`)

- [ ] **Step 1: Actualizar el import de tipos**

Reemplazar:

```tsx
import type { GesNotification, NotificationType } from '@/lib/ges-data'
```

por:

```tsx
import type { GesNotification, NotificationType } from '@/lib/ges/types'
```

El resto del componente no cambia: sigue recibiendo la lista ya filtrada por caso desde `app/page.tsx` (Task 13).

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores en `notifications-view.tsx`.

- [ ] **Step 3: Commit**

```bash
git add components/ges/notifications-view.tsx
git commit -m "chore: actualizar import de tipos en notifications-view"
```

---

### Task 19: Migrar `components/ges/center-view.tsx`

**Files:**
- Modify: `components/ges/center-view.tsx`

**Interfaces:**
- Consumes: `CURRENT_CASE` (Task 8, `@/lib/ges/cases`), `CENTERS` (Task 9, `@/lib/ges/centers`), `PATIENT` (Task 7, `@/lib/ges/patients`)

- [ ] **Step 1: Reescribir `components/ges/center-view.tsx`**

```tsx
'use client'

import Image from 'next/image'
import { MapPin, Phone, Clock, Building2, Info, Navigation } from 'lucide-react'
import { CURRENT_CASE } from '@/lib/ges/cases'
import { CENTERS } from '@/lib/ges/centers'
import { PATIENT } from '@/lib/ges/patients'
import { Card } from './card'

export function CenterView() {
  const c = CENTERS[CURRENT_CASE.centerId]
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold">Centro de salud</h2>
        <p className="text-sm text-muted-foreground">Asignado para tu cirugía</p>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="relative h-44 w-full">
          <Image
            src={c.image || '/placeholder.svg'}
            alt={`Fachada del ${c.name}`}
            fill
            className="object-cover"
            sizes="(max-width: 480px) 100vw, 480px"
            priority
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/70 to-transparent p-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-semibold text-foreground">
              <Building2 className="size-3.5" />
              {c.type}
            </span>
          </div>
        </div>

        <div className="p-5">
          <h3 className="font-display text-lg font-bold leading-tight text-balance">{c.name}</h3>

          <dl className="mt-4 space-y-3.5">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Dirección
                </dt>
                <dd className="text-sm font-medium text-pretty">
                  {c.address}, {c.commune}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Horario
                </dt>
                <dd className="text-sm font-medium text-pretty">{c.hours}</dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Teléfono
                </dt>
                <dd className="text-sm font-medium">{c.phone}</dd>
              </div>
            </div>
          </dl>

          <div className="mt-5 flex gap-2">
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(`${c.address}, ${c.commune}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Navigation className="size-4" />
              Cómo llegar
            </a>
            <a
              href={`tel:${c.phone.replace(/\s/g, '')}`}
              className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold transition-colors hover:bg-secondary"
              aria-label="Llamar al centro de salud"
            >
              <Phone className="size-4" />
            </a>
          </div>
        </div>
      </Card>

      <Card className="bg-info/10 border-info/25">
        <div className="flex gap-3">
          <Info className="size-5 shrink-0 text-info" />
          <div>
            <p className="font-display text-sm font-semibold text-foreground">Antes de asistir</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">{c.notes}</p>
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Datos de tu caso
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">N° de caso</dt>
            <dd className="font-medium">{CURRENT_CASE.caseNumber}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Previsión</dt>
            <dd className="font-medium">{PATIENT.prevision}</dd>
          </div>
        </dl>
      </Card>
    </div>
  )
}
```

- [ ] **Step 2: Verificar que compila**

Run: `npx tsc --noEmit`
Expected: sin errores en `center-view.tsx`.

- [ ] **Step 3: Verificar visualmente**

Run: `npm run dev`, ir a la pestaña "Centro".
Expected: se ve el mismo Hospital San Borja Arriarán que antes, con el N° de caso `GES-2026-004821` (viene de `CURRENT_CASE.caseNumber`, no de `PATIENT`). Detener el servidor.

- [ ] **Step 4: Commit**

```bash
git add components/ges/center-view.tsx
git commit -m "feat: resolver centro de salud y datos de caso vía CURRENT_CASE/CENTERS"
```

---

### Task 20: Eliminar `lib/ges-data.ts` y verificación final

**Files:**
- Delete: `lib/ges-data.ts`

- [ ] **Step 1: Confirmar que ya nada importa `lib/ges-data`**

Run: `grep -rn "lib/ges-data" app components lib --include="*.tsx" --include="*.ts"`
Expected: sin resultados (todas las Tasks 13-19 ya migraron sus imports).

- [ ] **Step 2: Eliminar el archivo**

Run: `rm lib/ges-data.ts`

- [ ] **Step 3: Verificar que el proyecto compila completo**

Run: `npx tsc --noEmit`
Expected: sin errores.

- [ ] **Step 4: Correr toda la suite de Vitest**

Run: `npm test`
Expected: PASS (todos los tests de `lib/ges/**`).

- [ ] **Step 5: Verificar visualmente la patología por defecto (Colecistectomía)**

Run: `npm run dev`, recorrer las 4 pestañas (Inicio, Agendar, Alertas, Centro).
Expected: comportamiento equivalente al de antes de la migración, sin errores en la consola del navegador. Detener el servidor.

- [ ] **Step 6: Verificar manualmente la segunda patología (Endoprótesis de cadera)**

En `lib/ges/cases.ts`, cambiar temporalmente (sin commitear):

```ts
export const CURRENT_CASE: GesCase = CASES[1]
```

Run: `npm run dev`, recorrer las 4 pestañas.
Expected: "Inicio" muestra "Endoprótesis Total de Cadera" en etapa "Confirmación diagnóstica"; la línea de tiempo usa los mismos 6 íconos; "Agendar" muestra "Derivación a Traumatología" o "Radiografía de pelvis AP de pie" como prestación pendiente (no hay citas registradas para el caso `c2`); "Centro" sigue mostrando el mismo hospital. Sin errores en consola.

Revertir el cambio en `lib/ges/cases.ts` (dejar `CASES[0]`) antes de continuar — no se commitea esta modificación temporal.

- [ ] **Step 7: Commit de la eliminación del archivo viejo**

```bash
git add -A lib/ges-data.ts
git commit -m "chore: eliminar lib/ges-data.ts, ya migrado a lib/ges/*"
```

---

## Self-Review

**1. Cobertura de la spec:**
- Rama de feature aislada para todo el trabajo → Task 1.
- Taxonomía universal de 6 etapas → Task 3.
- Tipos generalizados (`Prestacion`, `Pathology`, `GesCase`, `Patient` con contacto) → Task 2.
- Migración de Colecistectomía → Task 4.
- Endoprótesis de Cadera → Task 5.
- Catálogo `PATHOLOGIES` → Task 6.
- `Patient` con email/teléfono/contacto de emergencia (sin UI) → Task 7.
- `GesCase`, un paciente con más de un caso → Task 8.
- `CENTERS` como catálogo → Task 9.
- Notificaciones y citas ligadas a un caso → Tasks 10-11.
- Cálculo dinámico de la prestación pendiente → Task 12, consumido en Task 17.
- Todos los componentes listados en "Impacto en componentes" de la spec → Tasks 13-19.
- Eliminación de `lib/ges-data.ts` al final → Task 20.

**2. Placeholders:** revisado, no quedan "TBD" ni pasos sin código concreto.

**3. Consistencia de tipos:** `findPendingPrestacion`/`getPrestacion` (Task 12) usan exactamente los mismos nombres y firmas en su uso dentro de `schedule-view.tsx` (Task 17). `STAGE_ORDER`/`STAGE_ICONS`/`getStageIndex` (Task 3) se usan con nombres idénticos en `home-view.tsx`, `progress-timeline.tsx` y `stage-detail.tsx`. `PATHOLOGIES` (Task 6) se consume igual en `cases.test.ts`, `appointments.test.ts`, `scheduling.test.ts`, `home-view.tsx` y `schedule-view.tsx`.
