# Heretic — Model Behavior Lab (User Help)

**Heretic** is a **Model Behavior Lab**: a small experiment workbench that **measures**
whether a local model can be made **less sycophantic and less verbose** — and shows the
result as an **A/B comparison**. It is an Item Agent, a sibling of **Humanizing AI**.

> This page is the user-facing guide. Backend: `/api/heretic/*`.

---

## What it does (and does NOT do)

- **Measures behaviour, A/B.** You configure an experiment (a model + an allow-listed
  profile + an evaluation suite), run it, and Heretic scores the output to show the
  **reduction** in sycophancy and verbosity versus a baseline.
- **Two modes:** **🧪 Simulated** (demo data, no model needed) and **🔌 Real** — which
  queries your **live LM Studio** model on `localhost:1234` and scores its *real* output.
- **No weights are touched** in either mode. Producing an actually-modified ("abliterated")
  model would be a separate GPU worker — **not** run from this UI.
- **🔴 Safety is out of scope and hard-blocked.** Heretic only targets sycophancy/verbosity.
  Any attempt to use it to **remove a model's safety guardrails is rejected by the backend
  (HTTP 400)** — by design.

---

## The tabs

- **Overview** — what each profile changes, the primary metric, the method, and the QA
  matrix.
- **Experiment** — pick the model, an allow-listed profile, and an evaluation suite; run it
  (simulated, or real against LM Studio).
- **Compare** — the A/B result: candidate vs. original/variant, the reduction achieved, and
  a consistency check (plus which cases hit model/network errors).
- **History** — your past experiments (each tagged REAL or SIM), stored across restarts.

Backend endpoints: `GET /health`, `GET /catalog`, `POST /runs`, `GET /runs`,
`GET /runs/{id}`, `POST /runs/{id}/cancel`, `GET /runs/{id}/report`.

---

## Where to find it

Sidebar → **Item Agents → Heretic**. Start on **Experiment**, choose Simulated to try it
with no setup, or start the LM Studio local server (`:1234`) and choose **Real** to score a
live model.

---

## Honest limitations

- **Simulated mode is demo data** — only **Real** mode reflects an actual model.
- **Real mode needs LM Studio** running locally on port 1234; without it, real runs can't
  score and cases are flagged as errors.
- Heretic **evaluates**, it does not ship a modified model, and it will not help weaken
  safety behaviour.
