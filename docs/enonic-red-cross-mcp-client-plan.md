# Enonic 'Red Cross' agent — MCP **client** of Enonic's MCP Server (Direction A)

> **Status:** Design / readiness — **NOT approved for build.**
> **Type:** Plan document (lives in the repo, like `docs/andres-robot-plan.md`).
> **Date:** 2026-12-02 · **Author:** Ignacio + Claude Code · **Prompted by:** Tom (Enonic tech director) flagging Enonic's own MCP Server project.
> **Companion work (shipped):** Direction **B** — the agent now *exposes* its catalog/KB as read-only MCP tools (`redcross_test_catalog` / `redcross_retrieve` / `redcross_case`). See `docs/MCP_TESTING_GUIDE.md` appendix.

This document describes how the Enonic 'Red Cross' agent could become an MCP **client** that queries the **live** Red Cross Enonic instance through Enonic's platform-native **MCP Server**, turning several of today's `known_unknowns` into live, cited facts — and the conditions that must be true before we build any of it.

It is deliberately a *readiness* doc: the trigger is external (Enonic shipping its MCP Server, Red Cross deploying it, and a privacy sign-off). Until those hold, the value is in being ready, not in connecting.

---

## 1. Why this exists

### 1.1 What the agent is today
`backend/services/enonic_red_cross.py` is a **grounded** project-knowledge & testing assistant: a curated knowledge base (`data/enonic_red_cross/knowledge.json`) + a seeded test catalog (`test_catalog.json`) + an epistemically-tagged chat turn. Every answer cites chunks, each tagged with a level from `_ALLOWED_LEVELS` (line 62):

```
platform-doc · project-fact · project-observation · test-recipe · guidance · unsupported
```

Crucially, **the agent has no live connection to the Red Cross Enonic instance.** It is fed by what Ignacio + Claude capture by hand (descriptor APIs, publish/render checks, screenshots). That is by design and honest — but it means the knowledge is a *snapshot* that can drift, and the agent openly lists what it cannot see in `PROJECT_CONTEXT["known_unknowns"]` (line 92):

1. Exact installed XP / Content Studio / Red Cross app minor+patch versions.
2. Full Azure DevOps export (official steps + expected results).
3. Approved content schemas, role matrix and acceptance criteria.
4. Official per-step acceptance criteria for the Sprint 8 areas.

### 1.2 What Enonic is building (project 92 — pre-release)
Enonic's **MCP Server** makes **XP itself an MCP server**. From the board:

- **`Epic: XP MCP server`** — the platform-native server (`xp #12627…`).
- **`Epic: Guillotine MCP content query tool`** (`app-guillotine #1621/#1627`) — an MCP tool that lets an LLM **query live site content via Guillotine (Enonic's GraphQL API)**. This is the high-value one for us.
- **Contribution model** — apps contribute MCP tools / prompts / resources (`Define MCP contribution contract`, `Harden MCP catalog and tool dispatch for apps`, `Add app-contributed prompts`, `Add resources and templates`).
- **Security** — `Enforce MCP tool OAuth scopes`, `Enforce MCP permissions`, `Secure MCP endpoint and budgets`, `Audit and verify MCP security`.
- **Protocol roadmap** — argument completion, elicitation round trips, subscription streams, all tool result types, async MCP Tasks.

**Maturity:** almost everything is Backlog / Current Sprint / In Progress / Review — **nothing released**. Schemas *will* change. This is the single most important constraint on the design below.

### 1.3 The gap this closes
A live, read-only query path would let the agent answer *"what is deployed right now"* from the instance instead of a hand-captured snapshot — retiring known-unknowns **#1** and **#3**, and letting it **verify** catalog cases against real content rather than asserting a dated observation.

---

## 2. Goals / non-goals

### Goals
- **G1** — Consume Enonic's **Guillotine MCP content-query tool** to answer live "what content types / parts / fields / versions are deployed" questions.
- **G2** — Add a new epistemic level **`live-query`** so live facts are visibly distinct from seeded ones, with the exact query cited.
- **G3** — Keep the whole capability **behind a feature flag, OFF by default**, read-only, scoped, budgeted, and fully CI-safe offline.
- **G4** — Isolate all Enonic-MCP specifics behind a **thin adapter** so pre-release schema churn never ripples into the agent.

### Non-goals
- **N1** — No mutation of Red Cross content, ever (no create/update/delete/publish).
- **N2** — No automated Azure DevOps access (preserves the existing privacy rule; AzDO data keeps coming as screenshots to transcribe).
- **N3** — Not replacing the seeded KB/catalog — live query *augments* it; the catalog remains the record of what *we executed*.
- **N4** — No standing/background polling in V-A1–A3 (subscription streams are a later, separate phase).

---

## 3. Preconditions (the gate)

**None of these are true today. All must hold before A1 (the spike) starts.**

| # | Precondition | Owner | Status |
|---|--------------|-------|--------|
| P1 | Enonic MCP Server + Guillotine MCP tool **released** (or a usable preview) | Enonic | ❌ pre-release |
| P2 | The Red Cross install **deploys** the MCP Server | Røde Kors | ❌ |
| P3 | A **read-only, content-scoped** OAuth credential issued to WLWAI | Røde Kors | ❌ |
| P4 | **Privacy sign-off** to let WLWAI's agent read live Red Cross content (this is the one that conflicts with today's "no live AI access" rule — it is a Røde Kors decision, surfaced by Ignacio, never assumed) | Ignacio ↔ Røde Kors | ❌ |
| P5 | A **non-production / staging** instance to spike against first (e.g. the `next*.lunix.cloud` headless target) | Røde Kors / Enonic | ⚠️ partial |

> **Honest note:** given the current privacy posture ("I don't give an AI live access to Røde Kors systems"), the realistic near-term outcome is that A stays at **A0 (readiness)** and we ship nothing live until P4 is explicitly granted. That is fine — this doc makes us ready to move in days, not weeks, if/when it is.

---

## 4. Architecture

```mermaid
flowchart LR
    subgraph WLWAI["WLWAI backend (port 8000)"]
        Chat["enonic_red_cross.answer() / retrieve()"]
        Adapter["enonic_mcp_client.py<br/>(thin adapter, feature-flagged)"]
        Flag{"ENONIC_MCP_ENABLED<br/>default: false"}
        Budget["read-only scope +<br/>per-session call budget"]
    end
    subgraph Enonic["Red Cross Enonic instance"]
        MCP["XP MCP Server"]
        Guillotine["Guillotine MCP<br/>content-query tool"]
        OAuth["OAuth scope check"]
    end
    Chat --> Flag
    Flag -- "off" --> Seeded["seeded KB + catalog only (today's behaviour)"]
    Flag -- "on" --> Adapter
    Adapter --> Budget --> MCP
    MCP --> OAuth --> Guillotine
    Guillotine -- "live content JSON" --> Adapter
    Adapter -- "chunks tagged level=live-query" --> Chat
```

### 4.1 New component — `backend/services/enonic_mcp_client.py`
A small, self-contained MCP **client** (none exists in `backend/` today — confirmed: no `ClientSession` / `stdio_client` / `sse_client` anywhere). Responsibilities:

- Open an MCP session to the Red Cross XP MCP Server (transport per Enonic's released spec — likely streamable-HTTP).
- Expose a **narrow internal API** to the agent, e.g. `async def live_content_types() -> list[Chunk]`, `async def live_part_descriptor(key) -> Chunk | None`, `async def live_version_info() -> Chunk | None`. The agent never sees Guillotine/GraphQL or MCP wire shapes — only `Chunk`s shaped like the existing KB chunks.
- Enforce **read-only** (only call query tools; refuse anything else) and a **per-session call budget**.
- **Fail soft:** on any error/timeout/flag-off, return `[]` so the agent silently falls back to seeded grounding. Live query is strictly *additive*.

### 4.2 Integration points in `enonic_red_cross.py` (exact)
- **`_ALLOWED_LEVELS` (line 62)** — add `"live-query"`.
- **`_sanitize()` (line 552)** — `live-query` becomes a valid level (today off-palette levels clamp to `guidance`).
- **`retrieve()` (line 230)** — when the flag is on, `await` the adapter and **merge** live chunks ahead of seeded ones for the matched intent (version/content-type/schema questions). Must stay import-safe and offline when the flag is off.
- **`_system_prompt()` (line 460)** — add one line teaching the model: *"Prefer `live-query` facts over `project-observation` when both are present and they disagree; always cite the live query."*
- **`_make_mock()` (line 528)** — unchanged (mock path never does I/O).

> `retrieve()` is currently synchronous. Introducing live I/O means either an async retrieval path used by `answer()`/`answer_stream_events()` (both already async) or a sync bridge. **Decision needed** (see §9, Q2) — the lowest-risk option is a separate `async def retrieve_live()` that `answer()` composes, leaving sync `retrieve()` untouched for the catalog/KB path and all existing tests.

### 4.3 Configuration (env, no secrets in code)
```
ENONIC_MCP_ENABLED=false            # master switch, default OFF
ENONIC_MCP_ENDPOINT=                # instance MCP URL (staging first)
ENONIC_MCP_SCOPE=content:read       # read-only scope name (per Enonic's released scopes)
ENONIC_MCP_TOKEN=                    # injected secret — never committed, never logged
ENONIC_MCP_CALL_BUDGET=8            # max live tool calls per chat turn
ENONIC_MCP_TIMEOUT_S=8
```

---

## 5. Which Enonic tools we consume, and what each retires

| Enonic MCP capability | We use it for | Retires |
|---|---|---|
| **Guillotine content-query tool** | live content types, parts, fields, a specific content/part descriptor | known-unknown **#3** (schemas), and verifies catalog observations |
| App / platform **version resource** (if exposed) | live XP / CS / Red Cross-app versions | known-unknown **#1** (versions) |
| **Resources & templates** (`Add resources and templates`) | pull part descriptors as MCP *resources* to auto-refresh KB chunks (replaces manual descriptor scraping) | reduces snapshot drift generally |
| **Elicitation round trips** (roadmap) | map to the agent's existing `insufficient` status + `suggested_next_question` | future UX nicety |
| **Subscription streams** (roadmap) | invalidate `project-observation` chunks when content republishes | future phase A4 |

AzDO export (#2, #4) is **out of scope** — it stays manual by policy (N2).

---

## 6. Security & epistemic integrity

### 6.1 Security (aligns with Enonic's own `Enforce OAuth scopes` / `Secure endpoint and budgets` / `Audit` items)
- **Read-only** — the adapter only ever calls query tools; a hard allow-list, not a convention.
- **Scoped token** — `content:read` (or Enonic's released equivalent); no admin, no write scopes requested.
- **Per-turn budget** — `ENONIC_MCP_CALL_BUDGET` caps live calls; exceeded → stop and fall back.
- **No PII / no secrets in logs** — log tool name + latency + result count only; never request bodies, never the token.
- **Secret handling** — `ENONIC_MCP_TOKEN` via env only (same discipline as the rest of the repo; `.env` gitignored).
- **Surface in Security Center** — show the active scope + budget so it's auditable in-app.
- **Extend `/mcp-validate`** — add a check that the client connects, `tools/list` works, and the negotiated scope is read-only (fails loudly if a write scope ever appears).

### 6.2 Epistemic integrity (the agent's whole value)
- Live facts are tagged **`live-query`** and **cite the exact query** (e.g. the Guillotine query + timestamp), so a reader can tell "live now" from "observed on 2026-11-30".
- **Never present stale as live.** If the flag is off or the call failed, the agent answers from seeded chunks tagged as today — it must not imply freshness it didn't fetch.
- **Divergence is surfaced, not hidden.** If a live fact contradicts a seeded `project-observation`, the agent shows both and flags the drift (candidate to update the KB/catalog), rather than silently overwriting.

---

## 7. Phased plan

| Phase | Scope | Risk | Files | Validation gate |
|---|---|---|---|---|
| **A0 — Readiness** *(this doc)* | Design, preconditions, this document. No code. | none | `docs/enonic-red-cross-mcp-client-plan.md` | peer read |
| **A1 — Spike behind flag** | `enonic_mcp_client.py` against a **mock** MCP server + the staging instance (P5). One tool: live content-types. Flag OFF in CI. | **High** (new client, pre-release schema, network, auth) | new `services/enonic_mcp_client.py`; `_ALLOWED_LEVELS`; env config | mock-server contract test; manual staging smoke; CI stays offline/green |
| **A2 — Wire into chat** | `retrieve_live()` merged into `answer()`; `live-query` in `_sanitize` + system prompt; divergence surfacing | High | `enonic_red_cross.py` (retrieve/answer/sanitize/system_prompt) | agent contract tests incl. flag-off = byte-identical to today; flag-on against mock |
| **A3 — Catalog verification** | A read-only "verify this case against live content" helper; proposes KB/catalog updates for human approval | Medium | service + a small admin-gated endpoint | contract test; no auto-writes |
| **A4 — Resources + subscriptions** | Auto-refresh KB chunks from Enonic MCP *resources*; invalidate observations on republish via subscription streams | Medium/High | loader + client | separate design increment |

Each phase is independently shippable and independently reversible (flag off).

---

## 8. Testing / CI strategy
- **Offline-first:** every test runs with `ENONIC_MCP_ENABLED=false` by default; with the flag off the agent must be **byte-for-byte identical** to today (a regression test asserts this).
- **Mock MCP server:** a tiny in-repo fake implementing `initialize` / `tools/list` / `tools/call` for the content-query tool, so A1–A3 are CI-safe with **no network and no real Enonic**.
- **Contract tests:** extend `backend/tests/test_enonic_red_cross_contracts.py` — `live-query` is a valid level, flag-off path unchanged, flag-on (mock) merges and tags correctly, budget enforced, failure falls back to seeded.
- **No live instance in CI** — the real endpoint is only ever exercised in a manual staging smoke, never automated (privacy + flakiness).

---

## 9. Open questions / decisions needed
- **Q1 — Transport & auth:** what transport and OAuth flow does Enonic's released MCP Server use (streamable-HTTP + bearer? client-credentials?). *Blocked on P1.*
- **Q2 — Sync vs async retrieval:** add `async retrieve_live()` composed by `answer()` (recommended, lowest blast radius) vs. make `retrieve()` async (touches every caller + tests). **Recommendation: the former.**
- **Q3 — Caching:** cache live results within a turn only, or short-TTL across turns? (Start: within-turn only.)
- **Q4 — KB write-back:** when live diverges from seeded, auto-propose a KB edit (human-approved) or just flag? **Recommendation: flag in A2, propose-with-approval in A3.**
- **Q5 — Which instance first:** confirm the staging target for P5.

## 10. Rollback / kill switch
`ENONIC_MCP_ENABLED=false` instantly reverts to today's fully-offline behaviour, with zero code changes and no data loss (live query is additive and never writes). This is the primary safety control throughout.

---

## 11. Traceability to Enonic's board (project 92)
| Our element | Enonic board item it depends on / mirrors |
|---|---|
| Guillotine live queries (G1) | `Epic: Guillotine MCP content query tool`, `Test the MCP content query workflow` |
| Read-only scope + budget (§6.1) | `Enforce MCP tool OAuth scopes`, `Secure MCP endpoint and budgets` |
| `/mcp-validate` scope audit | `Audit and verify MCP security` |
| KB auto-refresh from resources (A4) | `Add resources and templates`, `Add app-contributed prompts` |
| Elicitation mapping (§5) | `Support elicitation round trips` |
| Observation invalidation (A4) | `Add MCP subscription streams` |

---

## 12. Not now — decision
**We do not build A today.** A0 (this doc) is the deliverable. Revisit when **P1 + P4** flip (Enonic releases the MCP Server *and* Røde Kors grants a read-only scope with privacy sign-off). Until then the agent stays honest about its `known_unknowns`, and Direction **B** (our agent *as* an MCP server) already gives Tom and external clients value with no Røde Kors access required.
