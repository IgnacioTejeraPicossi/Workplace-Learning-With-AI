# Prompt Managers — User Help

**Prompt Managers** let you **store, edit and test the prompts** behind the platform's
agents — one prompt library per agent — so you can tune how an agent behaves without
touching code.

> This page is the user-facing guide. Backend: `/api/prompts/*`.

---

## What it does

- **Per-agent prompt library.** Each agent has its own set of saved prompts you can browse.
- **Full CRUD.** Create, read, update and delete prompts:
  - `GET /api/prompts/{agent}` — list an agent's prompts
  - `POST /api/prompts/{agent}` — add a new prompt
  - `PUT /api/prompts/{agent}/{prompt_id}` — edit one
  - `DELETE /api/prompts/{agent}/{prompt_id}` — remove one
- **Test-preview.** `POST /api/prompts/{agent}/test` runs a prompt so you can **see its
  output before committing to it** — iterate safely.

---

## Why it's useful

- Tune an agent's tone, structure or guardrails in one place, and keep **versions/variants**
  side by side.
- Separate **prompt content** from application logic, so non-developers can improve agents.
- The storage format and CRUD/test flows are kept **stable** so saved prompts keep working
  across updates.

---

## Where to find it

Sidebar → the **Prompt Managers** area. Pick an agent, open its prompt list, edit or add a
prompt, and use **Test** to preview the result before saving.

---

## Honest limitations

- A prompt only changes **that agent's** behaviour — it is not a global setting.
- **Test-preview** shows one run; language models vary between runs, so try a prompt a few
  times before relying on it.
- Deleting a prompt is permanent for that agent's library — keep a copy of ones you may want
  back.
