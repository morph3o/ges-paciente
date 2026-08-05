import type { Pathology, PathologyId } from '../types'
import { COLECISTECTOMIA } from './colecistectomia'
import { ENDOPROTESIS_CADERA } from './endoprotesis-cadera'

export const PATHOLOGIES: Record<PathologyId, Pathology> = {
  colecistectomia: COLECISTECTOMIA,
  endoprotesis_cadera: ENDOPROTESIS_CADERA,
}
