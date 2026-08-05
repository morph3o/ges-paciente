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
  const pending = findPendingPrestacion(stage, CURRENT_CASE.currentStage, caseAppointments)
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
