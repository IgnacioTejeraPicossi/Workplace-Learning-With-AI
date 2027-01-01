# Presentation Agent (Agente de Presentación) — Ayuda

El **Presentation Agent** te ayuda a **presentar la plataforma Workplace Learning With AI**:
genera un **guion de presentación**, responde a las **preguntas del público (Q&A)**, ejecuta
**demos en vivo** de las funciones y agentes de la app, y narra con texto a voz. Es el módulo
al que acudir cuando necesitas mostrar o "vender" la plataforma a otras personas.

> Esta página es la guía de usuario. Usa la IA en streaming de la app y el catálogo de
> agentes.

---

## Los tres modos

- **Guion (Script)** — genera un **guion de presentación** de la plataforma (o de un tema
  elegido), que puedes narrar diapositiva a diapositiva.
- **Q&A** — un modo de **preguntas del público**: haz una pregunta y obtén una respuesta, con
  filtros por categoría y la opción de incorporar **datos en vivo** de la app para que las
  respuestas reflejen el estado real actual.
- **Demo** — ejecuta una **demostración en vivo**: elige una **función** o un **agente** (la
  lista de agentes viene de `/api/agents/catalog`, opcionalmente fundamentada con el README
  del agente) y recórrelo en directo.

## Controles de presentación

- **Diapositivas y ritmo** — avanza por diapositivas con un ritmo configurable de
  **segundos por diapositiva**.
- **Narración (TTS)** — texto a voz del navegador, con opción masculina / femenina / "mi voz"
  y un selector de idioma de interfaz (inglés, noruego, español, alemán, francés…).
- **Exportar** — exporta la presentación (p. ej. **PDF**).
- **Integración en vivo** — muestra datos en vivo de la plataforma dentro de la demo y del
  Q&A.

---

## Dónde encontrarlo

Barra lateral → **Ayuda → Presentation Agent**. Elige un modo (Guion, Q&A o Demo) para
empezar.

---

## Limitaciones honestas

- Los guiones y respuestas se **generan con IA** y dependen del proveedor de IA configurado
  (ver Configuración de API) — revísalos antes de presentar.
- La **narración es texto a voz del navegador** (la clonación de voz se descontinuó; ver la
  nota de Voice Cloning), así que "mi voz" usa las voces disponibles del navegador, no un clon
  de la tuya.
- Las demos en vivo necesitan que los módulos/agentes correspondientes estén **en marcha y
  accesibles** en tu entorno.
