# Tavus Multilingual — User Help (AI Bots)

**Tavus Multilingual** is the **second bot** in the **AI Bots** hub, below **Nora AI**.
It is a **real-time video avatar** (Tavus CVI) you can **talk to by voice** — and, unlike
Nora (which is English-only), it understands and replies in **Norwegian, Spanish and
English**. That is the whole reason it exists: a multilingual companion.

> Scope: **demo / test content only.** The free tier includes only **~20–25 conversational
> minutes**, so keep calls short. Your microphone streams to Tavus to run the avatar; the
> camera stays **off by default**.

## How it works — your key never leaves the server

Same 3-party shape as Nora Live:

- **Your browser** joins the live avatar room over **WebRTC** (the Daily SDK, loaded from a
  CDN at runtime — no npm install).
- **Your backend** (`/api/tavus/*`) holds the secret **`TAVUS_API_KEY`**, creates the
  conversation and can end it. **The key never reaches the browser.**
- **Tavus** runs the avatar (a *face*) + persona (a *PAL*) and the realtime media.

Grounded against Tavus' docs: create = `POST https://tavusapi.com/v2/conversations`
(header `x-api-key`) → returns a `conversation_url` (a Daily room) and a `room_url` (a
hosted room page). End = `POST .../v2/conversations/{id}/end`.

## Using it

1. Pick **languages** — the chips are ordered, and the **first one opens** the conversation
   (e.g. `1. Norwegian`). You can enable several (`["no","es","en"]`).
2. Set **Auto-end after** (3 / 5 / 10 min). ⚠️ The cap — and **billing** — **start when the
   conversation is created** (the avatar waits in the room), *not* when you join, so **join
   promptly** and don't pick too short a cap.
3. (Advanced) add a **context / instructions** line and a **custom greeting** — used when no
   custom persona (PAL) is configured.
4. **Start conversation** → allow the **microphone** → when the embedded player shows
   "Are you ready to join?", click **Join**. The embedded Tavus/Daily player may ask once
   more to allow mic/camera.
5. **Hang up** when done (this also stops billing early).

An **"↗ Open the live room"** link is always available as a no-SDK fallback (opens the Tavus
room in a new tab) in case the in-app embed is blocked.

## What's saved — the practice log

Every conversation is saved to a **practice log** (no credits). It stores **metadata only**:
the **language(s)**, the **persona** used, the **start/end times and duration**, and the
reason it ended. **No audio, no video, and no transcript** are stored. Entries live under
your account (`tavus_sessions`) and you can delete any of them.

## Credits & the free tier

- The free tier includes only **~20–25 conversational minutes total** (not per call), with
  no card required and **no automatic charge** when they run out (you'd just get an error).
- **Billing counts from conversation creation to end** (30-second minimum, rounded to 6s),
  including setup/waiting — so be snappy and hang up when finished.
- To continue past the free minutes you would choose a paid plan yourself at
  `platform.tavus.io/app/billing`.

## Setup (owner)

1. Sign up (developer): `https://maker.tavus.io/auth/sign-up?is_developer=true`
2. Create a key at **`https://maker.tavus.io/dev/api-keys`**.
3. Put it in the backend environment as **`TAVUS_API_KEY`** (never commit it). Optionally set
   `TAVUS_FACE_ID` (a stock face such as `r4b03c679d42`) or `TAVUS_PAL_ID` (a persona you
   created, which owns the prompt/voice).
4. Do a **full backend restart** (a reload does not re-read the env file).

If creating a conversation returns a `400` about a face/PAL, create a **PAL** in the Tavus
portal and set `TAVUS_PAL_ID`. The UI surfaces Tavus' exact message.

## Honest limits

- The **double mic/camera confirmation** comes from the embedded Daily/Tavus player (a nested
  iframe) and can't be fully removed from our side.
- A **stock face alone** may need a **PAL** on some accounts for a full persona.
- This is a **separate third-party service** — it is **not** operated or endorsed by this
  platform, and it is for **test content only**.
