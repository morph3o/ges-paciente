'use client'

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import Image from 'next/image'
import { Send, Sparkles } from 'lucide-react'
import { CURRENT_CASE } from '@/lib/ges/cases'
import { PATHOLOGIES } from '@/lib/ges/pathologies'
import { CENTERS } from '@/lib/ges/centers'
import { PATIENT } from '@/lib/ges/patients'
import { APPOINTMENTS } from '@/lib/ges/appointments'
import { mileReply } from '@/lib/mile/reply'
import { getSuggestions } from '@/lib/mile/suggestions'
import type { MileContext, MileMessage } from '@/lib/mile/types'

export function MileChat({
  messages,
  onMessagesChange,
}: {
  messages: MileMessage[]
  onMessagesChange: Dispatch<SetStateAction<MileMessage[]>>
}) {
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  const pathology = PATHOLOGIES[CURRENT_CASE.pathologyId]
  const stage = pathology.stages[CURRENT_CASE.currentStage]
  const center = CENTERS[CURRENT_CASE.centerId]
  const caseAppointments = APPOINTMENTS.filter((a) => a.caseId === CURRENT_CASE.id)
  const suggestions = getSuggestions(pathology)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const send = (text: string) => {
    const value = text.trim()
    if (!value || typing) return
    setInput('')

    const context: MileContext = {
      patient: PATIENT,
      gesCase: CURRENT_CASE,
      pathology,
      stage,
      center,
      appointments: caseAppointments,
    }

    const nextMessages: MileMessage[] = [
      ...messages,
      { id: `me-${Date.now()}`, from: 'me', text: value },
    ]
    onMessagesChange(nextMessages)
    setTyping(true)

    fetch('/api/mile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: nextMessages }),
    })
      .then((res) => res.json())
      .then((data: { text?: string; error?: boolean }) => {
        const reply = data.text ?? mileReply(value, context)
        onMessagesChange((prev) => [...prev, { id: `mile-${Date.now()}`, from: 'mile', text: reply }])
      })
      .catch(() => {
        const reply = mileReply(value, context)
        onMessagesChange((prev) => [...prev, { id: `mile-${Date.now()}`, from: 'mile', text: reply }])
      })
      .finally(() => setTyping(false))
  }

  return (
    <div className="flex h-[calc(100dvh-9.5rem)] flex-col">
      {/* Encabezado de Mile */}
      <div className="flex items-center gap-3 border-b border-border/70 pb-4 pt-2">
        <div className="relative size-11 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/25">
          <Image src="/images/mile-dog.png" alt="Mile" fill className="object-cover" sizes="44px" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-base font-semibold leading-tight">Mile</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-success" />
            Tu compañero GES, siempre contigo
          </p>
        </div>
      </div>

      {/* Mensajes */}
      <div className="flex-1 space-y-3 overflow-y-auto py-4">
        {messages.map((m) =>
          m.from === 'mile' ? (
            <div key={m.id} className="flex items-end gap-2">
              <div className="relative size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-primary/20">
                <Image src="/images/mile-dog.png" alt="" fill className="object-cover" sizes="28px" />
              </div>
              <div className="max-w-[78%] rounded-2xl rounded-bl-md bg-card px-4 py-2.5 text-sm leading-relaxed text-card-foreground shadow-sm ring-1 ring-border/60">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[78%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground">
                {m.text}
              </div>
            </div>
          ),
        )}

        {typing && (
          <div className="flex items-end gap-2">
            <div className="relative size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-primary/20">
              <Image src="/images/mile-dog.png" alt="" fill className="object-cover" sizes="28px" />
            </div>
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-card px-4 py-3 shadow-sm ring-1 ring-border/60">
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.2s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 [animation-delay:-0.1s]" />
              <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60" />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Sugerencias */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 pb-3">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              className="flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <Sparkles className="size-3" />
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Entrada de texto */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
        className="flex items-center gap-2 border-t border-border/70 pt-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              e.preventDefault()
              send(input)
            }
          }}
          placeholder="Escríbele a Mile..."
          aria-label="Mensaje para Mile"
          className="flex-1 rounded-full border border-border bg-card px-4 py-2.5 text-sm outline-none ring-primary/30 focus:ring-2"
        />
        <button
          type="submit"
          disabled={!input.trim() || typing}
          aria-label="Enviar mensaje"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
        >
          <Send className="size-4" />
        </button>
      </form>
    </div>
  )
}
