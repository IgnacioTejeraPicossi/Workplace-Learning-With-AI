# Enonic 'Red Cross' — Help

The **Enonic 'Red Cross'** agent is a project knowledge and testing assistant for the
Norwegian Red Cross **Enonic XP 8 / Content Studio 6** installation. You'll find it in the
sidebar under **Item Agents → Enonic Red Cross**, just below Humanizing AI.

It helps you (and anyone new to this installation) understand the platform and the Red Cross
project, and prepare, explain and troubleshoot its tests. It does **not** run tests, edit the
CMS or write to Azure DevOps — the separate **Red Cross Web QA Agent** remains the execution
and reporting workspace.

## What it does

- Explains the Enonic platform with version-aware documentation links (XP 8 / Content Studio 6,
  kept separate from the older XP 7).
- Answers project-specific questions grounded **only** in a curated, source-credited knowledge
  base — it never makes up facts.
- Lets you search the imported test catalog by id, title, persona, result and sprint.
- Drafts proposed manual test procedures — clearly labelled, with local draft ids, never
  invented Azure DevOps ids.

## The tabs

- **Overview** — what the agent is, the evidence legend, and its limits.
- **Assistant** — a grounded chat. Ask about the platform or the installation and how to test
  it. The answer **types out live** (streaming), then settles into cited sources, an evidence
  status (supported / partial / insufficient) and, when relevant, a list of missing information
  and a suggested follow-up. A collapsible **"Grounded on"** panel shows exactly which knowledge
  chunks and test cases the answer drew on — click a test case there to re-ask about it. Type
  your question (Ctrl/Cmd+Enter sends), or click a suggested question.
- **Knowledge** — the curated facts the assistant may cite, each tagged by evidence level with
  its source. **Search** by title, text or tag, and **filter by evidence level** with the chips
  (each shows how many chunks it holds).
- **Test Catalog** — the imported test cases. Filter by text, persona (Sluttbruker / Redaktør),
  result and sprint; a **breakdown bar** shows the count per result for the current view (click a
  chip to filter by it), each row carries its **sprint** inline, and **Export CSV** downloads the
  current filtered view (UTF-8, opens cleanly in Excel). **Click a case id** to jump to the
  Assistant with "How should I test case N?" already asked.
- **Project Context** — environment URLs, architecture, the Azure DevOps coordinates and the
  "known unknowns" still to collect.

## Evidence levels

Every claim the assistant makes is tagged, so you always know how solid it is:

- **Platform doc** — Enonic product documentation.
- **Project fact** — a confirmed fact about this specific installation.
- **Observation** — a dated, environment-specific result (not a live status).
- **Test recipe** — a how-to step distilled from running tests.
- **Guidance** — a general suggestion, not established project fact.

The assistant never presents speculation as fact, never claims to have opened Content Studio or
executed a test, and never invents official test steps. A past "Passed/Active" result is an
observation at that time, not a statement about today.

## The test catalog

The catalog holds the team's test cases across sprints, imported from the Azure DevOps Test
Plan as **observations** (recorded outcomes), not official step definitions and not live status.
Results map like this:

- **Passed → pass** ✅, **Failed → fail** ❌, **Blocked → blocked** ⛔, **Active (not yet run)
  → planned** 🗓️, and **partial** 🟡 where a case passed with a caveat.

A single test case can belong to several sprint suites, so the catalog is keyed by **(case id,
sprint)** — the same id may appear once per sprint. A few cases also carry a note from a
hands-on test session that goes deeper than the official outcome; the note explains the finding.

## What it does not do (yet)

It does not edit the CMS, publish, execute tests or write to Azure DevOps. A generated test or
defect draft is not an executed test. Uploading your own documents (an ingestion/approval
pipeline) and read-only live connectors to Enonic / Azure DevOps are planned for a later
version — see `docs/enonic-red-cross-agent-plan.md`.

## Connecting via MCP

Beyond the tabs, the agent also exposes part of itself over **MCP** (Model Context Protocol),
so another tool — an AI assistant, or a teammate's own client — can query it directly. This is
**read-only** and needs **no live Enonic and no Red Cross access**: it serves the same catalog
and knowledge base you already see in the tabs.

Three tools are published under the MCP server id `enonic-red-cross` (through the app's MCP
bridge; the full manifest lives at `/api/mcp/manifest`):

- **`redcross_test_catalog`** — list test cases (observations at test time, not official steps
  and not live status). Optional filters: query, persona, result, sprint.
- **`redcross_retrieve`** — preview the grounding the agent would cite for a question (the
  knowledge chunks and catalog cases it would retrieve). It returns grounding, **not** an answer.
- **`redcross_case`** — fetch every catalog entry for one exact case id (a case can belong to
  several sprint suites, so a list is returned).

All three are read-only and change nothing. To validate them, see `docs/MCP_TESTING_GUIDE.md`
(or run `/mcp-validate`).

**Enonic's own MCP Server (future, not built).** Enonic is building a platform-native MCP
Server — including a Guillotine content-query tool that would let an assistant read **live**
site content. Turning *this* agent into a **client** of that server (to answer live "what is
deployed?" questions and retire some known unknowns) is written up as a **readiness plan only**
in `docs/enonic-red-cross-mcp-client-plan.md`. It is deliberately not built yet: it is gated on
Enonic releasing the server, the Red Cross deploying it, and a privacy sign-off — so by default
the agent stays fully offline and never queries a live instance.

## Languages & configuration

The agent answers in English, Norwegian or Spanish, following the app's language. It uses the
same shared LLM configuration as the rest of the app (set under API Config); no separate key is
needed. If no model is reachable it falls back to an offline placeholder answer, clearly marked.

## Adding more test data

The knowledge base and the test catalog live as JSON data files under
`backend/data/enonic_red_cross/` (`knowledge.json` and `test_catalog.json`). New sprints are
added by extending `test_catalog.json` (each case carries its `sprint`); the service **validates
the data on load** (required fields, allowed evidence level and result, and a unique
`(case id, sprint)` per case), so a malformed entry fails loudly instead of degrading an answer.
This is also the seam for a future Azure DevOps import — writing `test_catalog.json` needs no code
change. Because the Red Cross keeps Azure DevOps private, sprint data is transcribed from
screenshots rather than fetched live.
