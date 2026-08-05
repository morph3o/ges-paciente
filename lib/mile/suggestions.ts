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
