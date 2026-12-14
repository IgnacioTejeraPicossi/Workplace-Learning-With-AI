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

## Live avatar mode (beta)

The module has **two modes**, switched at the top:

- **🤝 Supervised relay** (default) — the paste-based co-pilot described above; nothing
  leaves this app automatically.
- **🎭 Live avatar (beta)** — a **real-time conversation** with Nora's face and voice over
  WebRTC, using the Nuance Live API. Your backend mints a short-lived session token with
  the secret `NORA_API_KEY` (the key never reaches the browser). **Demo / test content
  only.** Each conversation **spends credits** while it runs (~10/day on the beta plan, one
  at a time); an **auto-end cap** and a **credits panel** help you not overspend. Nora can
  use four tools — **look things up in this platform's own docs**, **live web search**, the
  **AGI Progress Tracker**, and **show a card** on your screen — and every conversation is
  saved to a **practice log** you can review or delete (reviewing costs no credits).

### 🔐 What's saved and what's sent? (the in-module transparency panel)

The Live mode shows a **"What's saved and what's sent?"** panel; here it is in full:

- **🟢 Kept on this platform (text only).** The practice log stores **only text**: Nora's
  transcript, your prompt, which tools she used, whether the camera was on (a yes/no flag),
  and the times. **No audio, no video, no images.** It lives in this app's database
  (`nora_live_sessions`) under your account, and you can delete any entry.
- **🔴 Sent to Nuance Labs (their servers).** To generate the avatar, your **microphone
  audio — and your camera video if the camera is on — stream live to Nuance Labs** (the
  avatar runs on their cloud, not your PC). Per their developer terms, this (**your voice,
  and your face when the camera is on**) **may be retained and used to train their models**.
  Turning the camera off removes your **face**, but your **voice is still sent**. For **zero
  biometric exposure**, use the **Supervised relay** (text) mode instead.

### Can I use my own face or voice?

**No — not with the current API** (confirmed against Nuance's live docs, Dec 2026):

- **Own face:** their FAQ answers *"Can I use my own avatar?"* with **"Not currently."** The
  face set is fixed to the three built-in characters (**Sam**, **Sonia**, **Mira**).
- **Own voice:** *"Can I bring my own voice?"* → **"Not currently."** "Sonia has her own
  voice" only means a distinct **built-in** voice (Sam and Mira share one), **not** that you
  can supply yours. The `persona_id` only selects which of the three is used.
- Voice-**cloning** of *your* voice is a separate WLWAI capability (**Voicebox**, in the
  Language Agents) and **cannot** be injected into the Nuance avatar — they are separate
  experiences.

### Why Nora has a docs tool and live web search

Nora's avatar runs in Nuance's cloud, but the model behind it has **no live internet access
of its own** — it answers from its **trained knowledge** (a fixed cutoff, not disclosed)
plus your prompt. Nuance's own docs confirm this: the only built-in tools are `stay_quiet`,
`end_call` and `call_time`, web search is listed as *"bring your own,"* and with tools off
the persona answers *"only from its prompt, what it knows and its built-in tools."* So to
answer about **current events** or about **this platform**, the app must hand her a tool its
own backend answers:

- **WLWAI docs lookup** (`wlwai_knowledge`) → searches this platform's help corpus (RAG), so
  she cites your real modules instead of guessing.
- **Live web search** (`web_search`) → runs a real DuckDuckGo search on our backend
  (`/api/web-search-ai`) and hands back a cited answer, giving her **post-cutoff / real-time**
  facts her trained model cannot know.

"In the cloud" only means *where she runs*, not that she browses the web. These tools are
exactly Nuance's intended **"bring in knowledge"** pattern — and they are what make her
genuinely useful here.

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

## ℹ️ About Nora AI & Nuance Labs (background panel)

The module also shows a collapsible **"About Nora AI & Nuance Labs"** panel. It is
**background compiled from public coverage** (reported; reliability varies) — **informational
only, not a claim by this app** — paraphrased and credited to its sources. In short:

- **The company:** a Seattle AI startup, reportedly founded in early 2025, building
  audio-visual foundation models for face-to-face conversation.
- **The tech — Nuplex 1.0:** a *"full-duplex"* model (listens and speaks at once, responds
  with face as well as voice); a developer API is in beta.
- **Emma & Nora:** two personas — Emma (9 Nov 2026) and Nora (17 Nov 2026); browser-based,
  and reported to be **adults-only and English-only**.
- **Model & reception:** the base LLM is undisclosed (see above); Nora went viral on TikTok,
  sparking debate about privacy and "uncanny" realism.

The panel (bullets, disclaimer and the ℹ️ "Nora AI Pro" note) is available in **English,
Spanish and Norwegian**; the source links are shown as-is.

---

## Thinking about the API? A due-diligence checklist

Signing up **free to explore** is low-risk. Before **building anything into WLWAI with
real user data**, confirm these (third-party reports — verify on the official site):

- **Pricing / quotas** — no public price list; metered via credits + concurrency,
  revealed after sign-up.
- **⚠️ Data & training terms** — a review claims the terms grant a licence to **train on
  your content**, with an unclear opt-out. Verify before sending any user audio/video.
- **Custom personas** — the beta offers only **stock** personas (Sam/Sonia/Mira); the live
  docs confirm you **cannot** use your own face or voice ("Not currently"). See *"Can I use
  my own face or voice?"* above.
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
