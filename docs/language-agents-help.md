# Language Agents — User Help

**Language Agents** is a sidebar group of **AI language tutors** — one per language —
that help you learn through a dashboard, spaced-repetition vocabulary, grammar, and live
conversation practice. Each tutor is themed to its language but shares the same learning
spine, so once you know one you know them all.

> This page is the user-facing guide. Backend lives under `/api/<language>/*`; the six
> agents are contract-tested in `backend/tests/test_language_agents_contracts.py`.

---

## The six tutors

| Tutor | Icon | Language | Notable focus |
|---|---|---|---|
| **English Mentor** | 🇬🇧 | English | General fluency, grammar, conversation |
| **Norwegian Mentor** | 🇳🇴 | Norwegian (Bokmål) | Vocabulary, grammar, conversation |
| **Spanish Teacher** | 🇪🇸 | Spanish | Pronunciation, conjugation, false friends, Spain vs. Latin America |
| **Japanese Sensei** | 🎌 | Japanese | Kana, Kanji, JLPT levels |
| **Chinese Teacher** | 🀄 | Mandarin Chinese | Characters, tones, vocabulary |
| **Korean Teacher** | 🇰🇷 | Korean | Hangul, vocabulary, conversation |

Find them in the sidebar under **Language Agents**, then pick a tutor.

---

## What every tutor gives you (the shared spine)

- **📊 Dashboard / Panel** — your current **level**, your **target**, a **streak** counter
  (🔥 days in a row), quick stats (how much vocabulary/grammar you know), and a
  **"today's mission"** to tell you what to do next.
- **🗂 Vocabulary with SRS (spaced repetition)** — words are scheduled for review at
  growing intervals; you study the items that are **due today**, grade how well you
  recalled each, and the schedule adapts. This is the core of durable memorisation.
- **📖 Grammar path** — a sequence of grammar points to work through, each openable on its
  own.
- **💬 Conversation practice** — pick a **scenario** (e.g. ordering food, an interview) and
  exchange turns with the tutor to rehearse real dialogue.
- **✍️ Writing feedback** — submit a short text and get corrections and suggestions.

The conversation and writing-feedback turns run on the platform's own LLM gateway; the
dashboards, vocabulary, grammar and scenarios are **seeded/curated content**, so the
tutors work even offline.

---

## Language-specific tabs

Each tutor adds trainers suited to its language. Two fully-detailed examples:

- **Spanish Teacher (🇪🇸) — 9 tabs:** Panel · **Pronunciación** (native-voice audio) ·
  **Gramática** · **Conjugación** (verb tables) · **Vocabulario SRS** · **False friends**
  (English→Spanish traps) · **Culture** (Spain vs. Latin America) · Conversation · Writing.
- **Japanese Sensei (🎌) — 5 tabs:** Dashboard · **Kana Trainer** · **Kanji Dojo** ·
  **Conversation Sensei** · **Vocabulary SRS**, with **JLPT** levels on the dashboard.

The Chinese, Korean, English and Norwegian tutors follow the same Dashboard + SRS +
Grammar + Conversation spine with content appropriate to each language (for example,
Chinese covers characters and tones; Korean covers Hangul).

---

## Pronunciation & voice

Where a tutor offers pronunciation help (e.g. the Spanish **Pronunciación** tab), you can
**play synthesized native-voice audio** of the sounds and example words.

> **Cloning *your own* voice is not available.** The voice-cloning feature was
> discontinued — see [docs/Voice-Cloning-Discontinuation.md](docs/Voice-Cloning-Discontinuation.md).
> The audio you hear is a synthesized native voice, not your voice and not a recording of
> you. (This is separate from the **Nora AI** avatar, which also cannot use your own voice.)

---

## For the dev-curious

- Each tutor is a FastAPI router mounted at **`/api/<language>/*`** where `<language>` is
  one of `english`, `norwegian`, `spanish`, `japanese`, `chinese`, `korean`.
- Shared endpoints across all six: `GET /health`, `/overview`, `/vocab/all`, `/srs/due`,
  `/grammar/path`, `/conversation/scenarios` (plus `POST /srs/review`,
  `/conversation/message`, `/writing/feedback`). Spanish adds `/pronunciation`,
  `/conjugation`, `/false-friends`, `/culture`.
- These contracts are guarded by **42 offline tests** in
  `backend/tests/test_language_agents_contracts.py`.

---

## Honest limitations

- **Curated content.** Vocabulary, grammar and scenarios are seeded sets, not an infinite
  generator — great for structured practice, not a replacement for immersion.
- **No voice cloning** (discontinued, as above); pronunciation audio is a synthesized
  native voice.
- **Progress is per account.** Your level, streak and SRS schedule are tracked for you.

---

## Where to find it

Sidebar → **Language Agents** → choose a tutor (English, Norwegian, Spanish, Japanese,
Chinese or Korean). Start from the **Dashboard**, do the **mission**, then review the
vocabulary that's **due** today.
