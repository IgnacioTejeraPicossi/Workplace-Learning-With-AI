# Enterprise Architecture — User Help

The **Enterprise Architecture (EA)** module lets you **model, analyze and transform your IT
landscape** — business capabilities, applications and processes — with **process control**,
a risk **heatmap**, and **impact analysis**. It is the structured-modeling module (distinct
from *EA Second Brain*, which is a continuous AI watcher over an EA portfolio).

> This page is the user-facing guide. Backend: `/api/ea/*`.

---

## The core entities

- **Business Capabilities** — what the business is able to do.
- **Applications** — the systems in your landscape.
- **Processes** — how work flows, with a status lifecycle (Draft, etc.).

The Overview shows counts for each plus **High Risk Items**, Quick Actions (Create Process,
Add Application, Define Capability, **Initialize Demo Data**) and recent items.

## The tabs

- **Overview** — dashboard with the key stats and quick actions.
- **Processes** — create and manage processes (filter by status).
- **Applications** — the application catalog.
- **Capabilities** — the business-capability catalog.
- **Heatmap** — a visual risk/coverage heatmap across the landscape.
- **Impact Analysis** — trace how a change to one element affects the others.
- **AI Risk Analysis** — AI-assisted risk assessment over the architecture (see the AI Risk
  Analysis guide for details).
- **Process Designer** — design a process visually.
- **Catalog Manager** — manage the underlying catalogs (capabilities, applications,
  processes).

---

## Where to find it

Sidebar → **Enterprise Architecture** (EA Dashboard, Process Designer, Catalog Manager).
New here? Use **Initialize Demo Data** on the Overview to populate a sample landscape you
can explore.

---

## Honest limitations

- The model is **only as complete as the data you enter** (or the demo data you load) —
  impact analysis and the heatmap reflect what's in the catalogs.
- **AI Risk Analysis** depends on the configured AI provider (see API Configuration).
- This is the modeling workbench; for a continuous, portfolio-aware AI watcher use **EA
  Second Brain** instead.
