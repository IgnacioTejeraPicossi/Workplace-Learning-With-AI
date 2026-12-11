# Nora AI / Nuance Labs — API Due-Diligence

**Purpose.** A traceable record of the Nuance Labs developer terms we reviewed before
using the Nora/Nuplex API, and the decision taken. Prepared 2026-12-11 by reading the
three agreements in full. Not legal advice — a working summary for the project owner.

## Decision (2026-12-11)
**Accepted for a limited, experimental scope only:** build **demos with non-real TEST
content**. Rationale: the terms are acceptable for a throwaway sandbox but **not** for
real user data (see "Training licence" below).

> **Scope update (2026-12-11):** the owner decided to **enable the camera** in the Live
> avatar demo so Nora can also *see* them — to preserve the full four-way exchange that is
> the point of the experiment. This is an **informed** choice: the UI shows a camera toggle
> (default on) with an explicit warning that the face is sent to Nuance and, per §6.2(b),
> may be used to train their models. So the "no personal biometric data" guardrail below is
> **knowingly relaxed for the owner's own face in this experiment** (still their own, never
> third parties', and still no other real user data). The camera remains toggleable off
> (voice-only) at any time.

Guardrails we commit to:
- **No real user data; biometric data limited to the owner's own face/voice, by their
  informed choice** (camera toggle + warning) — the training licence is perpetual and
  irrevocable, so never others' faces/voices and never anyone who hasn't opted in.
- **No sensitive data** (government IDs, medical, financial) per the AUP.
- **API key only via the `NORA_API_KEY` environment variable — never committed to git**,
  never pasted into chat.
- **AI disclosure + watermark accepted by design** — we *want* it visible; the module
  already states plainly that it is AI (nothing to hide).
- If we ever want real users in the loop → re-run this due-diligence with legal review
  first (see "Re-review triggers").

## Documents reviewed
| Document | URL | Dated / Version |
|---|---|---|
| API Developer Agreement | https://app.nuancelabs.ai/developer-terms | accessed 2026-12-11 (version/SHA footer not captured) |
| Acceptable Use Policy (AUP) | https://app.nuancelabs.ai/acceptable-use | Eff. 2026-11-09 · Version 3 · SHA-256 `7375bbfb…2d7421` |
| Privacy Policy | https://app.nuancelabs.ai/privacy | Eff. 2026-11-09 · Version 3 · SHA-256 `20ea5205…a8d86` |

(The Developer Agreement also incorporates the AUP and a Terms of Use at
`https://app.nuancelabs.ai/terms`, plus a Data Transfer Addendum "Exhibit A".)

---

## Key findings

### 1. 🔴 Training licence on your content (Developer Agreement §6.2(b)) — the decisive point
By using the API you grant Nuance a **non-exclusive, transferable, perpetual, irrevocable,
worldwide, royalty-free, sublicensable** licence over your **Developer Content** to
(i) operate the Service and **(ii) train, develop and improve Nuance's AI models**
(including labelling, classification and model-training).

- **"Developer Content" = Input + Responses.** *Input* explicitly includes the **image,
  face, voice, reactions and expressions** captured during an avatar interaction, plus all
  text/prompts/conversations.
- **Net effect:** anything sent through the API — faces and voices included — can be
  **trained on and commercialised by Nuance, permanently.**
- **The Privacy Policy "opt-out" does not save you here:** it covers consumer *personal
  information*, is **prospective only**, and explicitly **does not limit use under the
  Terms of Use** — so it does not override this irrevocable API grant.

### 2. Privacy Policy — data & training
- Collects **biometric data** (facial measurements, voice tone/cadence/pitch), **call/video
  recordings**, user-generated content, device/location, payment data.
- Uses personal data for **R&D including training AI** (legal basis: *Legitimate Interests*;
  biometric processing requires your consent).
- **Shared with third parties**, including "AI model providers", advertising partners, and
  in corporate transactions. US-based (no GDPR adequacy; SCCs for EU transfers).
- You can request **deletion of recordings** via account functionality; retention otherwise
  = life of account + legitimate need.

### 3. Acceptable Use Policy — restrictions that matter to us
- **Not for professional advice** (legal, medical, tax, financial) or emergency/high-stakes
  use; no clinical health use.
- **Must disclose** to end users that they interact with AI; **must not remove** the
  watermark / AI-generated label.
- **No capturing/sharing** interactions in a misleading way; commercial sharing only via an
  approved Application.
- **No sensitive personal data**; **no third-party personal data** (incl. people captured
  in the background of audio/video).

### 4. Developer obligations (if you ever go beyond a solo demo)
- Provide an **End User Agreement** at least as protective as Nuance's, your **own privacy
  policy**, and obtain **express written consent** to send end-user personal data to Nuance.
- **Geo-block** residents of **Illinois, Texas, Colorado, Connecticut (USA) and Quebec
  (Canada)** (biometric-privacy laws).

### 5. Commercial terms
- Fees in **USD, non-cancelable, non-refundable, non-recoupable**; **Credits expire** and
  have no cash value; subscriptions **auto-renew**; excess usage billed in arrears.

### 6. IP, liability, disputes
- You keep ownership of your **Application and Developer Content** (subject to the §6.2
  licence above). **Nuance owns the Avatar** (Emma/Nora image & voice) entirely.
- Service is **"AS IS"**, no warranties; you assume all risk, including third-party
  copyright claims from Responses.
- **Binding arbitration + class-action/jury-trial waiver** (US); "**not for consumer use**".
- Any **Feedback** you give Nuance → perpetual, irrevocable, royalty-free licence to Nuance.

---

## What this means for the WLWAI module
- **OK now:** explore the Docs/Playground and build a **Nora demo with test content** in the
  AI Bots module (keeps today's supervised-relay UX; the backend is unchanged).
- **Not OK under these terms:** piping **real WLWAI users' audio/video/voice** to Nora.
- The API is a hosted **avatar + persona** product, not a general LLM — you embed *their*
  model; you do not drive it with our own agents' logic.

## Integration readiness
The AI Bots scaffold is ready for a real connector when/if appropriate:
- `frontend/src/ai-bots/botsRegistry.js` → set Nora's `apiStatus: "available"`.
- Backend key via **`NORA_API_KEY`** env var (pattern in `backend/routers/_bot_template.py.txt`).

## Re-review triggers
Re-run this due-diligence (with legal review) before:
- sending any **real user** or **personal biometric** data;
- any **commercial** / public distribution of Nora output;
- a **new version** of these agreements (watch the "Last Updated" date + SHA above).

---
*Related: [docs/ai-bots-help.md](docs/ai-bots-help.md) · the "Different axis" note on the AGI
Progress Tracker (why Nora is not scored there).*
