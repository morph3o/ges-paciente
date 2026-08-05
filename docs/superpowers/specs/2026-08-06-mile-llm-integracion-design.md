# Mile con LLM real — integración con Claude

- Fecha: 2026-08-06
- Estado: aprobado por el usuario, pendiente de implementación

## Contexto

Mile existe hoy como mock 100% cliente (`lib/mile/reply.ts`): función pura de keyword-matching
sobre 9 intents, sin backend, sin red, documentada en
`docs/superpowers/specs/2026-08-06-mile-chat-mock-design.md`. Esa spec dejó explícitamente fuera
de alcance "backend, LLM real, persistencia" para una iteración futura.

Esta spec es esa iteración futura: conectar Mile a un LLM real (Claude) para que responda
preguntas abiertas y tenga una interacción más enriquecedora, manteniendo el contexto del
paciente (patología, etapa, citas, centro) como grounding.

El repo no tenía, antes de esta feature, ninguna infraestructura de backend: sin `app/api/`,
sin archivos `.env`, sin SDK de IA instalado. Esta spec la introduce desde cero.

## Objetivo

Reemplazar `mileReply()` (keyword-matching) como fuente principal de respuesta del chat de Mile
por una llamada real a la API de Claude (`claude-haiku-4-5`), inyectando el `MileContext` del
paciente en el system prompt, manteniendo `mileReply()` intacto como fallback ante error.

## Alcance de esta iteración

**Incluido:**
- Ruta API `app/api/mile/route.ts` (Next.js Route Handler, App Router) que llama a Claude vía
  `@anthropic-ai/sdk`.
- System prompt con grounding dinámico del `MileContext` (mismo patrón de composición que ya
  usa `mile-chat.tsx` hoy).
- `components/ges/mile-chat.tsx` actualizado: `send()` llama a la API en vez de usar
  `setTimeout` + `mileReply()` directo.
- Fallback a `mileReply()` local si la llamada a Claude falla (red, rate limit, API key
  inválida, refusal).
- `.env.local.example` documentando `ANTHROPIC_API_KEY`.

**Explícitamente fuera de alcance:**
- **Streaming.** Respuesta completa de una sola vez — decisión explícita del usuario, prioriza
  simplicidad de implementación sobre UX de "texto apareciendo en vivo".
- **Tests unitarios / automatizados.** Sigue la política de MVP de hackathon ya establecida en
  las specs anteriores (`generalizacion-modelo-patologias`, `mile-chat-mock`,
  `citas-historico`). Verificación manual + `tsc --noEmit`.
- **Persistencia de conversación en servidor / DB.** El historial sigue viviendo en
  `app/page.tsx` (`mileMessages` state, se pierde al recargar) — el cliente reenvía el
  historial completo en cada request (patrón stateless).
- **Autenticación / rate limiting propio.** Ninguno de los dos existía antes y no se agrega
  aquí; se confía en los límites de la API de Anthropic.
- **Selector de modelo en runtime, multi-modelo, o fallback a otro proveedor LLM.**
- **Recordatorios proactivos, CTA de agendar desde el chat, feedback 👍/👎** — quedaban ya
  documentados como "recomendaciones a futuro" en la spec del mock; siguen sin implementarse.

## Arquitectura y flujo

```
components/ges/mile-chat.tsx
  send(text) ──POST /api/mile { messages, contextIds }──▶ app/api/mile/route.ts
                                                              │
                                                              ├─ reconstruye MileContext
                                                              │  (mismo patrón que hoy: lib/ges/*)
                                                              ├─ buildMileSystemPrompt(context)
                                                              ├─ client.messages.create({
                                                              │    model: 'claude-haiku-4-5',
                                                              │    system, messages,
                                                              │  })
                                                              │
                                              ◀── { text } o { error: true } ──┘

  si error/fetch falla → fallback local: mileReply(text, context) (sin cambios)
```

**Por qué stateless / sin sesión servidor:** el repo no tiene DB ni auth; el patrón actual ya
levanta `mileMessages` a `app/page.tsx` y lo pasa completo al componente. Reenviar el array
completo en cada request es consistente con eso y evita introducir almacenamiento nuevo solo
para esta feature.

**Por qué ruta API y no llamada directa desde el cliente:** la API key de Anthropic no puede
vivir en código cliente (se expondría en el bundle). La ruta API es el único lugar donde puede
vivir un secreto en Next.js App Router sin infraestructura adicional.

## Archivos

**Nuevos:**
```
app/api/mile/route.ts        # POST handler
lib/mile/system-prompt.ts    # buildMileSystemPrompt(context: MileContext): string
.env.local.example           # ANTHROPIC_API_KEY= (sin valor real)
```

**Modificados:**
```
components/ges/mile-chat.tsx # send() usa fetch en vez de setTimeout+mileReply directo
package.json                 # + dependencia @anthropic-ai/sdk
```

**Sin cambios:** `lib/mile/reply.ts`, `lib/mile/suggestions.ts`, `lib/mile/types.ts` — el mock
de keywords se mantiene tal cual, ahora como fallback en vez de comportamiento principal.

## Contrato de la API

`POST /api/mile`

**Request body:**
```ts
{
  messages: { role: 'user' | 'assistant'; content: string }[] // historial completo, mapeado
                                                                 // desde MileMessage (from: 'me' → 'user',
                                                                 // from: 'mile' → 'assistant')
}
```

El contexto del paciente NO viaja en el body — la ruta lo reconstruye server-side desde
`lib/ges/*` (mismo patrón que usa `mile-chat.tsx` hoy: `CURRENT_CASE`, `PATHOLOGIES`,
`CENTERS`, `PATIENT`, `APPOINTMENTS`). Esto evita que el cliente pueda falsificar datos clínicos
del contexto vía el body del request.

**Mensaje de bienvenida excluido del historial enviado.** `mileMessages` arranca con un mensaje
`from: 'mile'` (bienvenida, generado en `app/page.tsx`). La API de Anthropic exige que el primer
mensaje del array sea `role: 'user'` — enviarlo tal cual causaría un error en cada request. Al
construir `messages` para el body, el cliente descarta ese primer mensaje de bienvenida (y
cualquier mensaje líder de `mile` antes del primer `me`) antes de mapear; si el paciente aún no
escribió nada, `send()` nunca se ejecuta, así que este caso no aplica en la práctica pero el
filtro se implementa igual por robustez.

**Response body (éxito):**
```ts
{ text: string }
```

**Response body (error) — siempre HTTP 200, nunca 4xx/5xx:**
```ts
{ error: true }
```

Se devuelve 200 en el caso de error a propósito: el cliente distingue éxito/error leyendo el
body (`'error' in data`), no el status HTTP, para simplificar el manejo en `mile-chat.tsx` (un
solo `await res.json()`, sin try/catch adicional para status no-2xx). El único código de error
HTTP real que puede llegar al cliente es una falla de red (`fetch` rechaza la promesa), que
también cae al mismo fallback.

## System prompt

`lib/mile/system-prompt.ts` exporta `buildMileSystemPrompt(context: MileContext): string`,
construido con el mismo dato que hoy arma `mileReply` (patient, gesCase, pathology, stage,
center, appointments), pero como texto en lenguaje natural en vez de usarse para matching.

```
Eres Mile, asistente virtual de acompañamiento GES para pacientes chilenos.

ROL Y LÍMITES:
- Ayudas solo con: el proceso GES del paciente, su patología, exámenes/citas, preparación
  para procedimientos, y dudas generales sobre el sistema GES (Garantías Explícitas en Salud).
- Si preguntan algo fuera de este ámbito (clima, temas no relacionados a salud/GES), redirige
  con firmeza y brevedad a tu rol. No entres en conversación general sobre otros temas.
- NO das diagnósticos médicos ni reemplazas al equipo de salud. Ante síntomas de urgencia,
  indica contactar al centro de salud o SAMU (131) — nunca minimices ni des indicaciones
  clínicas específicas.
- Nunca inventes fechas, horas, direcciones o datos de contacto que no estén en el contexto
  entregado abajo. Si no tienes el dato, dilo explícitamente en vez de inventarlo.

CONTEXTO DEL PACIENTE (úsalo para responder, no lo repitas textualmente):
- Paciente: {patient.name}
- Patología: {pathology.name}
- Etapa actual: {stage.title} ({gesCase.currentStage})
- Centro de salud: {center.name}, {center.address}
- Citas relevantes a la etapa actual: {resumen de appointments filtradas por stageId ===
  gesCase.currentStage — fecha, hora, prestación, estado}
- Prestación pendiente en esta etapa (si existe): {resultado de findPendingPrestacion}

TONO: cercano, breve, claro. Respuestas de 2 a 4 frases, sin jerga médica sin explicar.
```

**Nota de diseño (heredada de la spec del mock):** `emergencyContact` del paciente NO se incluye
en el contexto del prompt — es a quién contactar a ÉL en una emergencia, no información que Mile
deba recitarle de vuelta.

## Manejo de errores

**En `app/api/mile/route.ts`:**
- `try/catch` alrededor de `client.messages.create(...)`.
- Cualquier excepción (red, rate limit `429`, `401` por API key inválida, `5xx`, etc.) →
  responde `NextResponse.json({ error: true })` con status 200.
- Si la respuesta llega pero `stop_reason === 'refusal'` → se trata igual como error (mismo
  fallback), aunque `claude-haiku-4-5` no tiene los safety classifiers propios de los modelos
  Opus 5 / Fable 5 que sí devuelven `refusal` con frecuencia — este chequeo es defensivo, no se
  espera que dispare en la práctica.
- Nunca se usa `console.error` con el contenido completo de mensajes del paciente (evitar loguear
  datos potencialmente sensibles en texto plano) — si se loguea algo, solo el tipo de error.

**En `components/ges/mile-chat.tsx`:**
- `send(text)`: reemplaza el `window.setTimeout(..., 900)` actual por:
  1. `setTyping(true)`.
  2. `fetch('/api/mile', { method: 'POST', body: JSON.stringify({ messages }) })`.
  3. Si la respuesta trae `text` → se agrega como mensaje de Mile.
  4. Si trae `error: true`, o el `fetch` lanza (catch) → se usa `mileReply(value, context)`
     local (el mock existente, sin modificar) como respuesta — mismo texto que el paciente
     vería en el mock original, sin indicar visualmente que fue un fallback.
  5. `setTyping(false)` en ambos casos (`finally`).
- El estado `typing` y el indicador de "escribiendo..." (3 puntos animados) no cambian.

## Dependencias nuevas

- `@anthropic-ai/sdk` — SDK oficial, instalado como dependencia de `package.json`.
- `.env.local` (no versionado, ya cubierto por `.env*.local` en `.gitignore`) con
  `ANTHROPIC_API_KEY=sk-ant-...` — el usuario lo crea localmente después de esta
  implementación; no se pide ni se pega la key en ningún momento del desarrollo.
- `.env.local.example` (sí versionado) documentando la variable esperada, sin valor real.

## Testing / verificación

Sigue la política ya acordada para este proyecto (sin tests unitarios persistidos, MVP de
hackathon):
- `tsc --noEmit` para verificar tipos.
- Smoke test manual con servidor real: `npm run dev`, abrir tab Mile, hacer una pregunta real
  (ej. sobre la etapa actual), confirmar que la respuesta viene de Claude (no del texto fijo del
  mock) y que el contexto del paciente se refleja correctamente.
- Smoke test del fallback: con `ANTHROPIC_API_KEY` temporalmente inválida o ausente, confirmar
  que el chat sigue funcionando vía `mileReply()` sin romperse ni mostrar error visible al
  paciente — revertir el cambio temporal antes de commitear.
- Smoke test del alcance del system prompt: preguntar algo fuera de tema (ej. "¿qué día es
  hoy?") y confirmar que Mile redirige en vez de responder genéricamente.

## Riesgos / notas abiertas

- **Costo y latencia por request real.** Sin caching de prompt ni límites propios — aceptado
  para el alcance de hackathon; el volumen esperado de uso (demo/pocos usuarios) no lo amerita
  todavía.
- **Sin streaming**, decisión explícita del usuario: en preguntas donde Claude tarde varios
  segundos, el paciente ve el indicador "escribiendo..." fijo sin progreso incremental. Aceptado
  como trade-off de simplicidad para esta iteración.
- **El fallback es silencioso.** Si Claude falla sistemáticamente (ej. key mal configurada en
  producción), el paciente sigue viendo respuestas del mock de keywords sin ningún indicio de
  que algo está roto — no hay alerta ni logging visible fuera de los logs del servidor. Aceptado
  para MVP; sería la primera mejora a considerar si esto pasa a producción real.
- El contenido editorial del system prompt (tono, límites, guía de urgencia) es texto nuevo
  redactado para esta spec — mismo recordatorio que specs anteriores: revisión por alguien con
  criterio clínico/de producto antes de un uso real con pacientes.
