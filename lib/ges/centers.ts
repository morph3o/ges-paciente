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
