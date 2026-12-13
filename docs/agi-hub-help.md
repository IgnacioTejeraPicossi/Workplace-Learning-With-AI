# AGI Progress Hub — User Help

The **AGI Progress Hub** is a curated place to follow how close today's AI models are to
**AGI** (Artificial General Intelligence), and to think through what that means. It mixes a
**data-driven tracker** with **owner-curated** reading sections — the owner brings the
content (researched and credited), rather than the app inventing claims.

> This page is the user-facing guide. Backend: `/api/agi/*`.

---

## The AGI Progress Tracker

The heart of the module is a **leaderboard of AI models scored 0–100** on a
**cognitive-breadth** scale (how broadly general the model is across cognitive domains).

- Data lives at **`GET /api/agi/progress`** (each entry = `model`, `year`, `month`, a
  `total` score 0–100, and `notes`). New entries are added via `POST /api/agi/progress`.
- This is the **same data Nora Live reads** through her `agi_tracker` tool — so if you ask
  the Nora avatar "which model is closest to AGI?", she is quoting this tracker.
- Scoring is **neutral and honest**: models are rated on evidence, and an honest
  counterpoint is kept rather than hyping any single model.

> **Why Nora herself is not on the tracker:** Nora (Nuance) measures a *different axis* —
> real-time audiovisual presence, not cognitive breadth — and her base model is undisclosed,
> so there is nothing to score. See the "Different axis" note.

---

## The curated sections

Beyond the tracker, the hub gathers owner-curated, researched material:

- **🗳 Voices** — notable perspectives on AGI progress (paraphrased and credited).
- **🪞 Reflections** — the owner's own reflections and synthesis.
- **🏛 Safety & Governance** — a feed on AI safety and governance developments.
- **🎁 Benefits of AGI** — concrete upside areas (health, science, education, climate,
  productivity, poverty, creativity, space, and more), each with examples.

The editorial rule across the hub: **research and ground everything, never invent;
paraphrase and credit sources; stay neutral and keep an honest counterpoint.**

---

## Where to find it

Sidebar → the **AGI Progress** area. Start at the **Tracker** to see the current standings,
then explore Voices, Reflections, Safety & Governance, and the Benefits of AGI.

---

## Honest limitations

- The tracker is a **curated judgement**, not an official benchmark — scores reflect the
  owner's evidence-based reading, updated as models evolve.
- Curated sections are **point-in-time**; they are refreshed by the owner, not generated
  live, so treat them as a researched snapshot.
