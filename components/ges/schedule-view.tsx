'use client'

import { FlaskConical, Stethoscope, CalendarDays, Clock, MapPin, CheckCircle2, CalendarClock, TriangleAlert } from 'lucide-react'
import { CURRENT_CASE } from '@/lib/ges/cases'
import { PATHOLOGIES } from '@/lib/ges/pathologies'
import { CENTERS } from '@/lib/ges/centers'
import { APPOINTMENTS } from '@/lib/ges/appointments'
import { getPrestacion } from '@/lib/ges/scheduling'
import { formatFullDate, daysUntilLabel } from '@/lib/format'
import type { Appointment } from '@/lib/ges/types'
import { Card } from './card'

const KIND_ICON = {
  examen: FlaskConical,
  consulta: Stethoscope,
} as const

const KIND_LABEL = {
  examen: 'Examen',
  consulta: 'Consulta',
} as const

function NextAppointmentCard({
  appointment,
  centerName,
  prestacionNombre,
  prepHighlight,
}: {
  appointment: Appointment
  centerName: string
  prestacionNombre: string
  prepHighlight: string | null
}) {
  const Icon = KIND_ICON[appointment.kind]
  return (
    <Card className="overflow-hidden bg-gradient-to-br from-primary to-primary/85 p-0 text-primary-foreground">
      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold">
            <Icon className="size-3.5" />
            {KIND_LABEL[appointment.kind]}
          </span>
          <span className="rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold">
            {appointment.date ? daysUntilLabel(appointment.date) : 'Sin fecha'}
          </span>
        </div>

        <h3 className="mt-3 font-display text-lg font-bold leading-tight text-balance">
          {prestacionNombre}
        </h3>

        <div className="mt-4 space-y-2 text-sm">
          <div className="flex items-center gap-2.5">
            <CalendarDays className="size-4 text-primary-foreground/80" />
            <span className="font-medium first-letter:uppercase">
              {appointment.date ? formatFullDate(appointment.date) : 'Aún sin fecha asignada'}
            </span>
          </div>
          {appointment.time && (
            <div className="flex items-center gap-2.5">
              <Clock className="size-4 text-primary-foreground/80" />
              <span className="font-medium">{appointment.time} hrs</span>
            </div>
          )}
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary-foreground/80" />
            <span className="font-medium text-pretty">{centerName}</span>
          </div>
        </div>
      </div>

      {prepHighlight && (
        <div className="flex items-start gap-2.5 border-t border-primary-foreground/15 bg-primary-foreground/10 p-4">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          <p className="text-sm font-medium text-pretty">{prepHighlight}</p>
        </div>
      )}
    </Card>
  )
}

export function ScheduleView() {
  const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
  const center = CENTERS[CURRENT_CASE.centerId]
  const caseAppointments = APPOINTMENTS.filter((a) => a.caseId === CURRENT_CASE.id)

  const upcoming = caseAppointments
    .filter((a) => a.status !== 'realizada')
    .sort((a, b) => (a.date ?? '9999-99-99').localeCompare(b.date ?? '9999-99-99'))

  const [nextAppointment, ...otherUpcoming] = upcoming
  const history = caseAppointments.filter((a) => a.status === 'realizada')

  const prestacionDe = (a: Appointment) => {
    const stage = pathology.stages[a.stageId]
    return getPrestacion(stage, a.prestacionId)
  }

  const nombreDe = (a: Appointment) => prestacionDe(a)?.nombre ?? 'Prestación'

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold">Citas</h2>
        <p className="text-sm text-muted-foreground">Revisa tu historial y tus próximas citas</p>
      </div>

      {nextAppointment ? (
        <NextAppointmentCard
          appointment={nextAppointment}
          centerName={center.name}
          prestacionNombre={nombreDe(nextAppointment)}
          prepHighlight={prestacionDe(nextAppointment)?.prep?.highlight ?? null}
        />
      ) : (
        <Card className="text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <CalendarClock className="size-7" />
          </div>
          <h3 className="mt-3 font-display text-base font-semibold">No tienes citas próximas por ahora</h3>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            Cuando tu centro de salud agende una nueva cita, aparecerá aquí.
          </p>
        </Card>
      )}

      {otherUpcoming.length > 0 && (
        <Card>
          <p className="mb-3 text-sm font-semibold">Otras citas próximas</p>
          <ul className="space-y-3">
            {otherUpcoming.map((a) => {
              const Icon = KIND_ICON[a.kind]
              return (
                <li key={a.id} className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{nombreDe(a)}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.date ? `${formatFullDate(a.date)} · ${a.time} hrs` : 'Aún sin fecha asignada'}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      )}

      {history.length > 0 && (
        <Card>
          <p className="mb-3 text-sm font-semibold">Historial</p>
          <ul className="space-y-3">
            {history.map((a) => (
              <li key={a.id} className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                  <CheckCircle2 className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{nombreDe(a)}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.date && formatFullDate(a.date)} · {a.time} hrs
                  </p>
                </div>
                <span className="rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-semibold text-success">
                  Realizada
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
