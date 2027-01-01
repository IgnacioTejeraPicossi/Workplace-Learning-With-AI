# Presentation Agent — User Help

The **Presentation Agent** helps you **present the Workplace Learning With AI platform**: it
generates a **presentation script**, answers audience **Q&A**, runs **live demos** of the
app's features and agents, and narrates with text-to-speech. It's the module to reach for
when you need to show or pitch the platform to others.

> This page is the user-facing guide. It uses the app's streaming AI and the agent catalog.

---

## The three modes

- **Script** — generate a **presentation script** for the platform (or a chosen topic),
  which you can narrate slide by slide.
- **Q&A** — an **audience Q&A** mode: ask a question and get an answer, with category
  filters and the option to fold in **live data** from the app so answers reflect the real
  current state.
- **Demo** — run a **live demonstration**: pick a **feature** or an **agent** (the agent
  list comes from `/api/agents/catalog`, optionally grounded with the agent's README) and
  walk through it live.

## Presentation controls

- **Slides & timing** — step through slides with a configurable **seconds-per-slide** timing.
- **Narration (TTS)** — browser text-to-speech, with a male / female / "my voice" option and
  a UI-language selector (English, Norwegian, Spanish, German, French, …).
- **Export** — export the presentation (e.g. **PDF**).
- **Live integration** — show live platform data inside the demo and Q&A.

---

## Where to find it

Sidebar → **Help → Presentation Agent**. Pick a mode (Script, Q&A or Demo) to begin.

---

## Honest limitations

- Scripts and answers are **AI-generated** and depend on the configured AI provider (see API
  Configuration) — review them before presenting.
- **Narration is browser text-to-speech** (voice cloning was discontinued; see the Voice
  Cloning note), so "my voice" uses the browser's available voices, not a clone of yours.
- Live demos need the relevant modules/agents to be **running and reachable** in your
  environment.
