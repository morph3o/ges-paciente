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
