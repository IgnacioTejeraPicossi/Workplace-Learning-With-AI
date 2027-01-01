# AgentOps Studio — User Help

**AgentOps Studio** is the platform's **unified AI workflow lab**: a place to **design,
simulate and execute intelligent software workflows**, and to **browse the catalog of all
the platform's agents** in one place. It is the operational cockpit that sits alongside the
individual Item Agents.

> This page is the user-facing guide. Backend: `/api/agentops`.

---

## The tabs

- **📚 Agent Catalog** *(default)* — a single, data-driven index of **every agent on the
  platform**, each with a short description of what it does. It is generated from the
  agents' config files, so new agents appear here automatically. Examples you'll find in it:
  AI Compliance Agent, AI Productivity Agent, Red Cross Web QA, Enonic Red Cross, Humanizing
  AI, Self-Correcting Loop, Self-Simulating Reality Agent, Andrés the Robot, the AI Agent
  Bridge verticals (Sales, Attention, Telco Ops, GRC, Council, Ops Efficiency, ATM V&V),
  EA Second Brain and Agent Security. Use it to discover what each agent is for.
- **📊 Overview** — a dashboard summarizing the studio and its activity.
- **🧪 Prompt Lab** — experiment with prompts and compare outputs before wiring them into a
  workflow.
- **📋 Playbook** — define and run a **multi-step agent playbook** (for example
  *Fetch → Extract → Summarize*) that produces an artifact such as a one-page Markdown brief.
- **🔄 Flow Catalog** — reusable end-to-end **flows** (for example *Web research → extract →
  LM Studio report*) you can run as a unit.
- **🏃 Runs** — the **execution history** of your playbooks and flows.
- **⚙️ Settings** — studio configuration.

---

## Where to find it

Sidebar → **Item Agents → AgentOps Studio**. It opens on the **Agent Catalog** so you can
browse every agent first.

---

## Honest limitations

- AgentOps Studio **orchestrates and catalogs**; the individual agents it lists each have
  their own module and their own scope.
- Some flows target a **local LM Studio** model (`localhost:1234`); those steps need that
  local server running.
- The Agent Catalog reflects the agents currently configured on the platform — it is a map,
  not a guarantee that every listed agent is fully provisioned in your environment.
