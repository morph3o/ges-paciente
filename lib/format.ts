const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

/** Formatea "2026-08-06" -> "jueves 6 de agosto" */
export function formatFullDate(iso: string) {
  const [y, m, d] = iso.split('T')[0].split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return `${DIAS[date.getDay()]} ${d} de ${MESES[m - 1]}`
}

/** Formatea una fecha con hora -> "28 jul, 09:15" */
export function formatRelative(iso: string) {
  const date = new Date(iso)
  const d = date.getDate()
  const mes = MESES[date.getMonth()].slice(0, 3)
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${d} ${mes}, ${hh}:${mm}`
}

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
