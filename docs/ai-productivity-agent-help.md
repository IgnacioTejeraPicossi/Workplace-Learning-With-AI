# AI Productivity Agent — User Help

The **AI Productivity Agent** turns a **research brief or competitive analysis into a set of
actionable team tasks**, and can **dispatch** those tasks to your tools (Jira, Slack,
Sheets) through an n8n / OutSystems execution agent. It is an Item Agent focused on closing
the gap between "we researched this" and "work is now assigned".

> This page is the user-facing guide. Backend: `/api/productivity/*`.

---

## What it does

1. **Research Input.** Paste a research brief, or give a URL and let the agent analyze it
   (`POST /api/productivity/analyze-url`). It can also pull from saved Agentic-RAG analyses.
2. **Generate tasks.** From that input it produces **multiple, prioritized tasks** (e.g.
   "Review and prioritize findings", with details and a suggested assignee).
3. **Dispatch (execution).** The **Send to n8n/OutSystems Agent** panel
   (`POST /api/productivity/dispatch`) pushes the tasks out to **Jira** (as issues),
   **Slack** (as messages) and **Sheets**, so the research becomes real, tracked work with
   enterprise-grade execution.

It is the productivity sibling of the **AI Compliance Agent** (which turns a *policy* into
risks and executes via OutSystems); this one turns *research* into *tasks*.

---

## Where to find it

Sidebar → **Item Agents → AI Productivity Agent**. Provide a research brief or URL, review
the generated tasks, then use the dispatch panel to send them to your tools.

---

## Honest limitations

- **Dispatch needs the integrations configured.** Sending to Jira / Slack / Sheets goes
  through the n8n / OutSystems agent; without those destinations configured, you can still
  generate tasks but not execute them.
- Generated tasks are **AI suggestions** — review and adjust assignees and priorities before
  dispatching.
- URL analysis quality depends on the page and the configured AI provider.
