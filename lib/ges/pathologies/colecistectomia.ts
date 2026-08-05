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
