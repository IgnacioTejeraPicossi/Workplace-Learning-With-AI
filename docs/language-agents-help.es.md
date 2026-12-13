# Agentes de Idiomas — Ayuda

**Agentes de Idiomas** es un grupo de la barra lateral con **tutores de IA**, uno por
idioma, que te ayudan a aprender mediante un panel, vocabulario con repetición espaciada,
gramática y práctica de conversación en vivo. Cada tutor está tematizado según su idioma
pero comparte la misma espina de aprendizaje, así que cuando conoces uno los conoces todos.

> Esta página es la guía de usuario. El backend vive en `/api/<idioma>/*`; los seis
> agentes tienen tests de contrato en `backend/tests/test_language_agents_contracts.py`.

---

## Los seis tutores

| Tutor | Icono | Idioma | Enfoque destacado |
|---|---|---|---|
| **English Mentor** | 🇬🇧 | Inglés | Fluidez general, gramática, conversación |
| **Norwegian Mentor** | 🇳🇴 | Noruego (Bokmål) | Vocabulario, gramática, conversación |
| **Spanish Teacher** | 🇪🇸 | Español | Pronunciación, conjugación, falsos amigos, España vs. Latinoamérica |
| **Japanese Sensei** | 🎌 | Japonés | Kana, Kanji, niveles JLPT |
| **Chinese Teacher** | 🀄 | Chino mandarín | Caracteres, tonos, vocabulario |
| **Korean Teacher** | 🇰🇷 | Coreano | Hangul, vocabulario, conversación |

Los encuentras en la barra lateral bajo **Agentes de Idiomas**, luego eliges un tutor.

---

## Lo que ofrece cada tutor (la espina común)

- **📊 Panel** — tu **nivel** actual, tu **objetivo**, un contador de **racha** (🔥 días
  seguidos), estadísticas rápidas (cuánto vocabulario/gramática dominas) y una **"misión de
  hoy"** que te dice qué hacer a continuación.
- **🗂 Vocabulario con SRS (repetición espaciada)** — las palabras se programan para repaso
  a intervalos crecientes; estudias las que **tocan hoy**, calificas cómo las recordaste y
  el calendario se adapta. Es el núcleo de la memorización duradera.
- **📖 Ruta de gramática** — una secuencia de puntos gramaticales para trabajar, cada uno
  abrible por separado.
- **💬 Práctica de conversación** — elige un **escenario** (p. ej. pedir comida, una
  entrevista) e intercambia turnos con el tutor para ensayar diálogo real.
- **✍️ Feedback de escritura** — envía un texto corto y recibe correcciones y sugerencias.

Los turnos de conversación y el feedback de escritura corren sobre el gateway de LLM de la
plataforma; los paneles, el vocabulario, la gramática y los escenarios son **contenido
curado/sembrado**, así que los tutores funcionan incluso sin conexión.

---

## Pestañas específicas por idioma

Cada tutor añade entrenadores adaptados a su idioma. Dos ejemplos detallados:

- **Spanish Teacher (🇪🇸) — 9 pestañas:** Panel · **Pronunciación** (voz nativa sintética) ·
  **Gramática** · **Conjugación** (tablas de verbos) · **Vocabulario SRS** · **Falsos
  amigos** (trampas inglés→español) · **Cultura** (España vs. Latinoamérica) · Conversación
  · Escritura.
- **Japanese Sensei (🎌) — 5 pestañas:** Panel · **Kana Trainer** · **Kanji Dojo** ·
  **Conversation Sensei** · **Vocabulario SRS**, con niveles **JLPT** en el panel.

Los tutores de chino, coreano, inglés y noruego siguen la misma espina Panel + SRS +
Gramática + Conversación con contenido propio de cada idioma (por ejemplo, el chino cubre
caracteres y tonos; el coreano cubre Hangul).

---

## Pronunciación y voz

Donde un tutor ofrece ayuda de pronunciación (p. ej. la pestaña **Pronunciación** del
español), puedes **reproducir audio de voz nativa sintetizada** de los sonidos y palabras de
ejemplo.

> **Clonar *tu propia* voz no está disponible.** La función de clonación de voz se
> descontinuó — ver [docs/Voice-Cloning-Discontinuation.md](docs/Voice-Cloning-Discontinuation.md).
> El audio que oyes es una voz nativa sintetizada, no tu voz ni una grabación tuya. (Esto es
> independiente del avatar **Nora AI**, que tampoco puede usar tu propia voz.)

---

## Para los curiosos técnicos

- Cada tutor es un router de FastAPI montado en **`/api/<idioma>/*`** donde `<idioma>` es
  uno de `english`, `norwegian`, `spanish`, `japanese`, `chinese`, `korean`.
- Endpoints compartidos por los seis: `GET /health`, `/overview`, `/vocab/all`, `/srs/due`,
  `/grammar/path`, `/conversation/scenarios` (más `POST /srs/review`,
  `/conversation/message`, `/writing/feedback`). El español añade `/pronunciation`,
  `/conjugation`, `/false-friends`, `/culture`.
- Estos contratos están protegidos por **42 tests offline** en
  `backend/tests/test_language_agents_contracts.py`.

---

## Limitaciones honestas

- **Contenido curado.** El vocabulario, la gramática y los escenarios son conjuntos
  sembrados, no un generador infinito — ideales para práctica estructurada, no un sustituto
  de la inmersión.
- **Sin clonación de voz** (descontinuada, como arriba); el audio de pronunciación es una
  voz nativa sintetizada.
- **El progreso es por cuenta.** Tu nivel, racha y calendario SRS se guardan para ti.

---

## Dónde encontrarlo

Barra lateral → **Agentes de Idiomas** → elige un tutor (inglés, noruego, español, japonés,
chino o coreano). Empieza por el **Panel**, haz la **misión** y luego repasa el vocabulario
que **toca** hoy.
