# AI Bots — User Help (Nora AI)

**AI Bots** is a sidebar group (just below *Andrés the Robot*) that hosts standalone
**external** AI bots you connect to, converse with, and — in future — build tests and
apps against their APIs. It is deliberately separate from any single agent so new bots
can be added as they appear. The first bot is **Nora AI**.

> This page is the user-facing guide. For the developer recipe to add a new bot, see
> [docs/ai-bots-add-a-bot.md](docs/ai-bots-add-a-bot.md).

---

## What is Nora AI?

**Nora** is a persona from **Nuance Labs** (a Seattle AI startup), not a lab in itself.
It runs on **Nuplex 1.0**, a *full-duplex* audio-visual model: it listens and speaks at
the same time and replies with a **face and voice** in real time, so you can interrupt
or change topic mid-sentence. Nora was unveiled **17 Nov 2026**; the earlier persona
**Emma** launched 9 Nov 2026.

Reported, and worth knowing before you rely on it:

- It is a **Research Preview** — early beta; routes/behaviour can change.
- **English-only** and **adults-only** for now; **browser-based** (app.nuancelabs.ai).
- You can chat from the browser **without an account**; a **free sign-up** unlocks
  unlimited conversations, kept recordings, and **developer API access**.

Open the **ℹ️ About Nora AI & Nuance Labs** panel inside the module for the full,
sourced background (company, technology, personas, reception, and the sources list).

---

## How our module works — a supervised relay

We did **not** wire a blind autonomous A2A chat (Nora is a sign-up-gated video avatar
with no public credentials here). Instead the module is a **supervised relay co-pilot**:

1. **Andrés drafts** the next turn in his own voice.
2. **You approve, edit, and relay** it to the real Nora (in your browser).
3. **You paste Nora's reply back** — or a clearly-labelled **simulated Nora** answers
   so you can rehearse offline.
4. You can **remember** useful exchanges and **close** a dialogue.

Backend: `/api/andres/nora/*` (collection `andres_nora_dialogues`). No credentials are
stored, and nothing is sent to Nuance Labs automatically — **you** are always in the loop.

---

## Which LLM does Nora use?

**Undisclosed.** Nuance Labs has not published the base language model behind Nuplex —
only the audiovisual layer is described. Asked directly in conversation (Opus? GPT?
Grok? Fable?), Nora says it **doesn't know** which model it uses; it describes itself as
"the whole thing talking," with the model abstracted away (first-hand test, Dec 2026).

Because the underlying model is undisclosed, **Nora is not placed on the AGI Progress
Tracker** — there is nothing to score, and it measures a *different axis* (real-time
audiovisual presence, not cognitive breadth). See the **"Different axis"** note on the
AGI Progress Tracker for the full reasoning.

---

## Thinking about the API? A due-diligence checklist

Signing up **free to explore** is low-risk. Before **building anything into WLWAI with
real user data**, confirm these (third-party reports — verify on the official site):

- **Pricing / quotas** — no public price list; metered via credits + concurrency,
  revealed after sign-up.
- **⚠️ Data & training terms** — a review claims the terms grant a licence to **train on
  your content**, with an unclear opt-out. Verify before sending any user audio/video.
- **Custom personas** — the beta offers **stock** personas (Emma/Nora); a custom face
  needs a direct arrangement + the real person's explicit permission.
- **Watermark** — API video reportedly carries a visible watermark.
- **English-only** — limits use for the non-English Language Agents.

**Key limitation:** the API is a hosted **avatar + persona** product, not a general LLM —
you embed *their* model, you don't drive it with your own agents' logic. Treat it as an
add-on conversational layer, not a brain you control.

**If you decide to integrate:** the module is ready. Set the bot's `apiStatus` to
`available` in `frontend/src/ai-bots/botsRegistry.js`, and provide the key via the
environment variable **`NORA_API_KEY`** (never committed to git).

> **Terms reviewed (2026-12-11):** we read Nuance Labs' Developer Agreement, AUP and
> Privacy Policy. Key point: using the API grants Nuance a **perpetual, irrevocable licence
> to train on your content — including faces and voices**. Decision: accepted for **demos
> with test content only; no real user data**. Full analysis:
> [docs/nora-api-due-diligence.md](docs/nora-api-due-diligence.md).

---

## Where to find it

Sidebar → **AI Bots → Nora AI**. The **ℹ️ About** panel carries the sourced background;
the dialogue area below it runs the supervised relay.
