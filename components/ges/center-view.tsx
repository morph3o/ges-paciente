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
