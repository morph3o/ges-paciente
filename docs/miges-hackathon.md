# MiGES — acompañamiento digital para pacientes en proceso GES

## ¿Qué es GES?

GES (Garantías Explícitas en Salud) es un beneficio de ley en Chile que asegura acceso,
oportunidad, protección financiera y calidad para el tratamiento de más de 90 problemas de
salud. Cada patología cubierta tiene un proceso con etapas y **plazos legales** que el sistema
de salud debe cumplir — desde la confirmación diagnóstica hasta la resolución del caso.

## El problema que resuelve MiGES

Un paciente en proceso GES avanza por varias etapas (diagnóstico, confirmación de garantía,
exámenes prequirúrgicos, evaluación anestésica, cirugía/tratamiento, seguimiento), cada una con
sus propios trámites, exámenes, preparación y plazos. Hoy esa información vive dispersa: en
papeles entregados en cada consulta, en llamadas al centro de salud para saber si ya hay hora
agendada, en la memoria del paciente sobre qué examen le tocaba y con qué preparación.

Esta dispersión genera dos problemas concretos:

- **Falta de visibilidad**: el paciente no sabe en qué etapa está su proceso ni qué falta para
  avanzar a la siguiente.
- **Ansiedad y errores evitables**: no saber si hay que ir en ayunas, qué documentos llevar, o
  si ya tiene hora agendada, genera estrés y reprogramaciones.

**MiGES** centraliza el proceso GES del paciente en una sola app: en qué etapa está, qué
exámenes/prestaciones le corresponden, cómo prepararse para cada una, dónde son sus citas y
cuáles son sus plazos legales — todo derivado de datos estructurados por patología, no texto
genérico.

## Flujo de pantallas

La app se organiza en 5 tabs accesibles desde una barra de navegación inferior.

### Inicio

![Inicio](imgs/inicio.png)

Vista principal: línea de tiempo del proceso GES (`progress-timeline`) con las 6 etapas
universales (diagnóstico → garantía → exámenes → anestesia → agendado → resuelto), etapa actual
resaltada, y detalle de las prestaciones de la etapa activa con su condición, plazo y
preparación cuando aplica.

### Agenda

![Agenda](imgs/agenda.png)

Listado de citas del paciente: histórico (realizadas) y próximas (agendadas o pendientes de
agendar), calculado dinámicamente comparando las prestaciones de la etapa actual contra las
citas registradas — sin texto hardcodeado sobre qué falta agendar.

### Mile

![Mile](imgs/mile.png)

Chat conversacional accesible desde un botón central elevado (FAB) en la barra de navegación.
Ver sección siguiente.

### Alertas

![Alertas](imgs/alertas.png)

Notificaciones ligadas al caso GES del paciente (cambios de estado, recordatorios, información),
filtradas por su caso activo.

### Centro

![Centro](imgs/centro.png)

Datos del centro de salud asignado al caso: nombre, dirección, comuna, horario y cómo llegar.

## El rol de Mile en el viaje del paciente

Mile es el acompañante conversacional del paciente dentro de MiGES — el punto donde toda la
información estructurada de la app (etapa, prestaciones, citas, centro, patología) se vuelve
conversación en lenguaje natural, con contexto real del caso, no respuestas genéricas.

**Qué sí hace**: responde sobre la etapa y progreso actual del proceso, preparación para
exámenes o cirugía, centro de salud asignado, estado de citas, plazos legales de la garantía
GES, y explica el sistema GES y la patología del paciente en términos simples.

**Qué nunca hace**: no diagnostica ni reemplaza al equipo de salud, no inventa fechas, horas,
direcciones o datos de contacto fuera del contexto real del paciente, no recita de vuelta el
contacto de emergencia registrado, y no conversa sobre temas fuera del ámbito GES/salud.

**Cuándo deriva a un profesional**: ante cualquier mención de urgencia, emergencia o dolor
fuerte, Mile no evalúa el riesgo clínico — indica de inmediato acudir a Urgencias del centro
asignado o llamar al SAMU (131), dejando claro que esto no reemplaza atención médica inmediata.

En el viaje del paciente, Mile cierra la brecha entre "tener la información disponible en la
app" y "saber qué preguntar y cuándo" — está disponible en cada etapa para resolver la duda
puntual del momento, sin que el paciente tenga que navegar la app buscando la respuesta.
