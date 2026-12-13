# AGI Progress Hub — Ayuda

El **AGI Progress Hub** es un espacio curado para seguir **cuán cerca están los modelos de
IA actuales de la AGI** (Inteligencia Artificial General) y para reflexionar sobre lo que
eso significa. Combina un **tracker basado en datos** con **secciones de lectura curadas por
el propietario** — el propietario aporta el contenido (investigado y acreditado), en lugar
de que la app invente afirmaciones.

> Esta página es la guía de usuario. Backend: `/api/agi/*`.

---

## El AGI Progress Tracker

El corazón del módulo es una **clasificación de modelos de IA puntuados de 0 a 100** en una
escala de **amplitud cognitiva** (cuán general es el modelo a través de dominios
cognitivos).

- Los datos viven en **`GET /api/agi/progress`** (cada entrada = `model`, `year`, `month`,
  una puntuación `total` de 0–100 y `notes`). Se añaden con `POST /api/agi/progress`.
- Son los **mismos datos que lee Nora Live** mediante su tool `agi_tracker` — así que si le
  preguntas al avatar "¿qué modelo está más cerca de la AGI?", está citando este tracker.
- La puntuación es **neutral y honesta**: los modelos se valoran por evidencia y se mantiene
  un contrapunto honesto en vez de inflar a ningún modelo.

> **Por qué Nora no está en el tracker:** Nora (Nuance) mide un *eje distinto* — presencia
> audiovisual en tiempo real, no amplitud cognitiva — y su modelo base no se divulga, así
> que no hay nada que puntuar. Ver la nota "Different axis".

---

## Las secciones curadas

Más allá del tracker, el hub reúne material curado e investigado por el propietario:

- **🗳 Voices** — perspectivas destacadas sobre el progreso hacia la AGI (parafraseadas y
  acreditadas).
- **🪞 Reflections** — las reflexiones y la síntesis propias del propietario.
- **🏛 Safety & Governance** — un feed sobre seguridad y gobernanza de la IA.
- **🎁 Benefits of AGI** — áreas concretas de beneficio (salud, ciencia, educación, clima,
  productividad, pobreza, creatividad, espacio y más), cada una con ejemplos.

La regla editorial en todo el hub: **investigar y fundamentar todo, nunca inventar;
parafrasear y acreditar fuentes; mantenerse neutral y conservar un contrapunto honesto.**

---

## Dónde encontrarlo

Barra lateral → el área **AGI Progress**. Empieza por el **Tracker** para ver la
clasificación actual y luego explora Voices, Reflections, Safety & Governance y Benefits of
AGI.

---

## Limitaciones honestas

- El tracker es un **juicio curado**, no un benchmark oficial — las puntuaciones reflejan la
  lectura basada en evidencia del propietario, actualizada según evolucionan los modelos.
- Las secciones curadas son **de un momento dado**; las refresca el propietario, no se
  generan en vivo, así que trátalas como una instantánea investigada.
