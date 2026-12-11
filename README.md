# 🤖 AI-Powered Workplace Learning Platform

**Workplace Learning With AI (WLWAI)** is a portfolio project focused on **automatic testing, AI-assisted validation, agentic workflows, and LLM-enabled product experimentation**. It combines FastAPI, React, MCP, Postman, and structured AI pipelines to explore how modern AI systems can be tested, debugged, integrated, and improved in real-world scenarios.(Test Manager/AI Test/Automatic test/)

---

## 🎯 Portfolio Focus

- **Automatic testing**: API validation, MCP testing flows, reproducible diagnostics, and troubleshooting-first workflows.
- **Applied AI engineering**: prompt iteration, LLM orchestration, agentic workflows, and structured analysis pipelines.
- **System integration**: FastAPI backend, React frontend, MongoDB, n8n, OutSystems bridges, and MCP-compatible tooling.Testing.
- **Experimentation mindset**: fast feedback loops for debugging, validation, prompt refinement, and AI behavior analysis.

---

## 🚀 What This Demonstrates

- **AI + testing together**: not just building AI features, but validating and debugging them systematically.
- **MCP and tool interoperability**: testing AI tools through STDIO/HTTP bridges and client workflows such as Postman.
- **LLM-enabled product workflows**: document analysis, prompt management, evaluation loops, and agent-oriented interfaces.
- **Practical full-stack delivery**: backend APIs, frontend components, integration docs, and testing guidance in one repository.

---

## 📚 Core Capabilities

| Area | Highlights |
|------|------------|
| **Testing & Validation** | MCP server, Postman testing flows, validation docs, troubleshooting workflows |
| **AI & Agents** | AgentOps Studio, Repository Analyzer, Document Analyzer, Agentic RAG, AI Study Buddy |
| **Workplace Learning** | AI concepts, micro-lessons, recommendations, scenario simulator, certifications |
| **Enterprise & Operations** | EA Second Brain (Portfolio, Impact Scoring, Heatmap, Deprecation Radar, Ask), Process Designer, Catalog Manager |
| **Cloud Deployment** | Cloud Install workbench, readiness score, deploy checklist, automated smoke tests, cost baseline, Dockerfile + Cloud Run config |
| **Security Center** | 6-module platform security & privacy: local encryption (AES-GCM 256), automatic data deletion, user data control & export, PII anonymization, dynamic security score, real-time event monitoring |
| **Cybersecurity** | 12-tab security platform: threat library, **Quantum & Post-Quantum (PQC)** briefing, real vulnerability scanning, NIST CSF 2.0 posture, compliance tracker, secure coding coach, incident drills, knowledge base, agent security monitor, live threat intel |
| **QA & Test Automation** | Red Cross Web QA Agent (20 tabs / 50 endpoints): Playwright + Cypress generators, Skjemabygger + Fundy forms QA, content migration audit, Enonic-specific perf, Designsystemet (Digdir) compliance, role permission matrix, **Azure DevOps work-item bundle**, **Sprint Report generator**, **DPIA / DoD verifier / Resilience / UAT-støtte / Risk Matrix**, **k6 + Loadster dual load-testing**, **Storybook + Postman + GraphQL introspection** (Phase F), **NVDA + WAVE** accessibility (Phase G), **Phase H · Pack 2 — Sikkerhet og personvern workbench** (backend-driven, persistent, status preserved across re-scans, structured DPIA), **Phase H · Pack 3 — 5 workflow extensions** (📥 Markdown export of findings + DPIA + history, 🎯 idempotent single-finding ADO dispatch with deterministic mock work-item IDs, 🔀 scan-diff with new/fixed/regressed/persisted buckets, ✅ verify-fix flow auto-promoting `fixed` → `verified`, 🌐 environment matrix across local/test/staging/prod), aligned to Trine Bruu's Teststrategi 30.3 |
| **Enonic Red Cross (project knowledge)** | **Enonic 'Red Cross'** agent — a grounded knowledge & testing assistant for the Norwegian Red Cross **Enonic XP 8 / Content Studio 6** installation (Item Agents, below Humanizing AI): evidence-tagged cited chat, curated knowledge base, imported **test catalog** (Sprint 5 / 6 / 7 — filter by persona / result / sprint), and project context. Complements the Red Cross Web QA Agent (knowledge & guidance, not execution). User guide: [docs/enonic-red-cross-help.md](docs/enonic-red-cross-help.md) |
| **Language Agents** | 6 language tutors (Japanese, Chinese, Korean, English Mastery, Norwegian, Spanish) — pronunciation, grammar, vocab SRS, conversation; **native cloned-voice examples** (Voicebox, local) and **spoken Conversation Audio** (Web Speech ASR + TTS, optional web research) |
| **AI Bots** | Hub (sidebar group below *Andrés the Robot*) for standalone **external** AI bots you converse with and build apps/tests against their APIs. First bot: **Nora AI** (Nuance Labs' real-time audio-visual avatar, Nuplex 1.0) via a **supervised relay** — Andrés drafts, you approve/relay, paste the reply (or a labelled simulated reply). Base LLM undisclosed, so it is **not** on the AGI tracker. User guide: [docs/ai-bots-help.md](docs/ai-bots-help.md) |
| **Specialized AI Use Cases testing** | J-messages Analyzer, compliance/productivity agents, ATM V&V Test Copilot, AI experimentation |

---

## 📁 Structure

```
├── backend/           # FastAPI (Python): API, routers, clinic, gateway, agents, mcp_bridge_server
├── frontend/          # React: src/, components, RobomindClinic, JMessagesAnalyzer, etc.
├── deployment/        # Cloud deployment: Dockerfile, cloudrun.yaml (Google Cloud Run)
├── grocery_bot/       # Autonomous bot experimentation sandbox (strategy.py, bot.py)
├── websearch-backend/ # Node.js web search service
├── agentops-n8n/      # n8n workflows (Docker)
├── docs/              # All documentation (*.md), including full README
├── requirements.txt   # Python deps (root)
├── .env               # Backend env (root)
└── README.md          # This file
```

**Backend** must be run from the **repository root**:

```bash
python -m uvicorn backend.app:app --reload --host 0.0.0.0 --port 8000
```

**Ports**: Backend 8000, Frontend 3000, Web Search 8080 (`WEBSEARCH_PORT`), n8n 5678 (optional), Test file server 8888 (for MCP).

---

## 📖 Documentation

**Start here if you want to understand how this project is tested and documented:**

- [docs/agents.md](docs/agents.md)
- [docs/llms.txt](docs/llms.txt)
- [docs/TESTING.md](docs/TESTING.md)

---

- **Full README** (installation, setup, all modules): [docs/README_FULL.md](docs/README_FULL.md)
- **Quick index**: [docs/README_INDEX.md](docs/README_INDEX.md) — architecture, deployment, agents, admin
- **Autonomous Bot Sandbox**: [grocery_bot/README.md](grocery_bot/README.md)
- **MCP / Postman testing**: [docs/POSTMAN_MCP_TESTING.md](docs/POSTMAN_MCP_TESTING.md) — J-messages Analyzer via MCP or HTTP
- **Andrés the Robot** (developmental AI companion — user guide): [docs/andres-robot-help.md](docs/andres-robot-help.md)
- **Self-Simulating Reality Agent** (OPH philosophy companion — user guide): [docs/self-sim-reality-help.md](docs/self-sim-reality-help.md)
- **Enonic 'Red Cross'** (Enonic project knowledge & testing assistant — user guide): [docs/enonic-red-cross-help.md](docs/enonic-red-cross-help.md)

---

## 🔄 Recent Work (2024–2026)

### Andrés the Robot — developmental AI companion (August 2026)

**Andrés the Robot** (sidebar → **Future Item Agents → Andrés the Robot**) is a
developmental AI companion that grows a **verifiable, reversible digital biography**
(memory, versioned identity, reflection, creativity, sandboxed skills) on top of a
language model — explicitly **not** a claim of consciousness. It talks by text, voice,
and an optional 3D avatar, and can look at **one image per message** (limited perception
with per-turn consent, gated by the Documents research tier). Everything he remembers or
changes is **proposed → reviewed → approved by you**.
- **Anatomical AI Stack & Cross-Organ Wiring (November 2026):** **Home** includes the visual **"Your AI Stack, Explained Like a Human Body"** card (`/images/andres-ai-stack-body.png`) mapping all 5 layers (**1. LLM = Brain**, **2. RAG = Brain + Library**, **3. MCP = Nervous System**, **4. Skills = Muscle Memory**, **5. AI Agent = Brain + Hands**) to Andrés' tabs:
  1. **Brain (`Conversation`):** multi-turn working memory (last 4 turns) + `[ACTIVE SKILLS]` awareness in the system prompt + clickable `🌱 Recalled memories` chips under each reply.
  2. **Library (`Memory Garden`):** 7-type selector when adding manual memories + instant text search filter.
  3. **Nervous System (`Safety`):** 4th consent tier `MCP Nervous System (read-only)` (off by default) + live **⚡ MCP Nervous System Inspector** (`GET /api/andres/research/mcp-status`) surfacing WLWAI's 3 internal MCP servers and 7 tools.
  4. **Muscle Memory (`Skills` + `Conversation`):** 1-pass AST self-repair when drafting skills, 3 starter templates, and a **💪 Muscle Memory** bar in Conversation to run approved skills in the sandbox and insert their output into chat.
  5. **Hands (`Projects`):** **🤖 Ask Andrés to propose a project** (`POST /api/andres/projects/propose`) + automatic **♻️ Compost → Memory Garden** planting (archiving a project as Compost plants its `reuse_seed` as a verified `Procedural` memory).
**User guide:** [docs/andres-robot-help.md](docs/andres-robot-help.md) (also `.es.md` / `.no.md`, and first entry under **Help → Readme**).

### Language Agents — native cloned voice + spoken conversation (July 2026)

The **Language Agents** family (sidebar → **Language Agents**) is a set of six
language tutors — 🇯🇵 Japanese Sensei · 🇨🇳 Chinese Teacher · 🇰🇷 Korean Teacher ·
🇬🇧 English Mastery · 🇳🇴 Norwegian Mentor · 🇪🇸 Spanish Teacher — each a multi-tab
workspace (pronunciation, grammar, vocabulary SRS, conversation, etc.) backed by
`/api/{japanese|chinese|korean|english|norwegian|spanish}/*`. Contract coverage:
`backend/tests/test_language_agents_contracts.py` (42 tests across the 6 agents).

Two capabilities landed in July 2026:

**1. Native cloned-voice examples — Spanish Teacher (CHANGELOG [1.19.0])**
A local, privacy-preserving **voice-cloning** path via **[Voicebox](https://voicebox.sh)**
(open-source, runs on `127.0.0.1`, keeps all voice data on the user's machine).
Because live CPU synthesis of a cloned voice is slow (~1-5 min/phrase without a GPU),
the Spanish Teacher's **Pronunciation** tab plays a curated set of **pre-generated**
native example phrases (greetings, classroom instructions, rr/ñ/j/ll pronunciation
showcase, encouragement) — cached as WAV and served for **instant** playback (~0.2s).
- Backend: `backend/services/voice_examples.py` (phrase set + cache + reference-prefix
  trimmer with silence-detection + speech-rate + voiced-content validation),
  `backend/scripts/pregenerate_voice_examples.py` (offline generator, resumable),
  endpoints `GET /api/voice/examples` + `GET /api/voice/examples/{id}/audio`.
- Voicebox proxy `backend/routers/voicebox.py` rewritten for Voicebox v0.5.0's
  **async** generation flow (POST /generate → poll /history/{id} → GET /audio/{id}),
  with graceful browser-voice fallback and `engine`/`model_size` selection.
- Frontend: `NativeVoiceExamples` panel in `SpanishTeacher.jsx`; tests
  `backend/tests/test_voice_examples.py` (10). i18n EN/NO/ES.
- **Model matrix (verified):** cloned voices work with Qwen TTS (`qwen`, 0.6B/1.7B);
  `qwen_custom_voice` rejects clones, Kokoro is fixed-voice, LuxTTS is English-only.

**2. Conversation Audio — English Mastery AI (CHANGELOG [1.20.0])**
A new **🎙 Conversation Audio** tab: hands-free *spoken* practice. You talk (Web Speech
**ASR**, `hologram/useSpeechCapture`), the mentor answers, and the reply is spoken back
automatically (browser TTS) in a turn-taking loop — reusing the existing
`/api/english/conversation/message` endpoint (Phase 1, no backend change). **Phase 2**
adds an optional **🌐 web-research** toggle: the mentor researches the topic via the
standalone Node `websearch-backend` (`WEBSEARCH_URL`, default `:8080`) and grounds the
reply with current facts (`web_research` flag → `web_used` response), degrading
gracefully to a normal reply when the service is off.
- Backend: `backend/services/english_mentor.py` (`_web_research` + `web_research`
  param), `backend/routers/english_mentor.py`. Frontend: `TabConversationAudio` in
  `EnglishMentor.jsx`. i18n EN/NO/ES.
- **No Docker dependency:** English Mastery uses the browser voice; Voicebox/Docker is
  only for the Spanish cloned-voice examples and degrades gracefully when off.

> **Note:** `docs/Voice-Cloning-Discontinuation.md` (Dec 2024) describes an *earlier*,
> abandoned Coqui-TTS attempt and is **superseded** by the Voicebox approach above.

### Red Cross Web QA Agent (May 2026 — Teststrategi 30.3 alignment)

A 24/7 QA copilot purpose-built for the **rodekors.no** website rebuild on **Enonic XP CMS + NextJS + Designsystemet (Digdir)**. Item Agent #9, accessible from the sidebar under **Future Item Agents**.

Aligned to **Trine Bruu's Teststrategi 30.3** (Testleder, Røde Kors): **Azure DevOps** is the official test tool (§5), every finding carries the dual severity scheme `severity_dev` 1-4 + `category_ops` A-C (§8.1), test levels follow the V-model (unit / SIT / system / UAT / performance, §5), and **Fundy** is recognised as the donation-form provider (separate from the Vipps payment handoff, §3 Systemlandskap).

The agent ships as a **20-tab shell** (`frontend/src/RedCrossWebQAAgent.jsx`) with two execution modes — **Generate-only** (produces scripts/reports for Cursor / Claude Code / GitHub Actions) and **Execute-directly** (runs Playwright / Cypress / axe-core / Lighthouse / k6 in-app) — and two environments (local on `:3000`, test). Every run is fingerprinted with a SHA-256 attestation hash for traceability.

**20 tabs** (`frontend/src/red-cross-qa/*.jsx`):

| # | Tab | Purpose |
|---|-----|---------|
| 1 | 📊 Dashboard | Live quality status: total runs, pass rate, open findings, critical blockers, 11 quality gates, 16-button Quick Actions panel, **Phase F: Tom's tooling tips banner** (NextJS + Storybook + Playwright + Postman for the rodekors.no rebuild) |
| 2 | 📋 Test Plan | LLM converts an Azure DevOps work item / user story into manual + automated + accessibility + API + regression test plan; emits `ado_work_items` with `work_item_type` (Bug / Task / Test Case), `priority` 1-4, and `test_level` (unit / sit / system / uat / performance) |
| 3 | 🎭 Playwright | Cross-browser E2E generator (10 scopes: navigation, forms, search, donation, volunteer, CMS preview, a11y smoke, visual, API mock, **Phase F: Storybook for Designsystemet components — generates a deterministic `storybook.spec.ts` with `@storybook/test-runner` patterns, `iframe.html` URL pattern, axe-core injection per story, WCAG 2.2 AA tag profile**). Tom-tip banner explains Playwright is bundled with Storybook for this project. |
| 4 | 🌲 Cypress | Component + frontend regression generator. **Phase F: soft deprecation notice** at the top recommending Playwright (Tab 3) since Storybook bundling is already in place; Cypress remains for ad-hoc / non-Storybook needs. |
| 5 | 🔌 API QA | Enonic Guillotine GraphQL + NextJS API + external integrations — 10 checks. **Phase F: GraphQL schema introspection panel** (lists 5 Guillotine operations + 8 Røde Kors content types like Distrikt / Aktivitet / Kampanje, mock-first) + **Postman Collection v2.1 export button** with browser download (4 canonical queries, `base_url` + `token` variables, per-request tests asserting status 200 + no GraphQL errors). Tom's preferred workflow for poking at the XP backend. |
| 6 | 📝 CMS QA | Enonic Content Studio editor + visitor experience — 14 areas |
| 7 | 📑 Forms QA | **Skjemabygger + Fundy** audit — **21 checks** (12 base: JSON Schema, Adam Silver patterns, multi-step state, mobile keyboard, autocomplete, APIM/Dataverse prefill, ARIA live regions, error summary, **Vipps handoff**, PRG idempotency, plus 9 **Fundy** donation-provider checks). Findings carry `severity_dev` 1-4 + `category_ops` A-C |
| 8 | 📦 Content Migration | Legacy CMS → Enonic XP gradual migration audit — 8 content types (Forening / Distrikt / Aktivitet / Kontaktperson / Tjeneste-Kurs / Tema / Nyhet / Kampanje) × 10 checks (mapping, æøå chars, relations, image re-anchoring, 301 redirects, SEO, ISR invalidation, role permissions carryover) |
| 9 | ♿ Universell utforming-pilot (Accessibility) | **Tool selector** with 3 engines side by side: 🤖 **axe-core + Lighthouse** (existing automated scan, 12 checks, WCAG 2.1/2.2 AA toggle), 🔊 **NVDA** (Phase G — generates a markdown checklist with `Insert+T` / `Insert+F7` / Tab keystrokes + expected announcements + WCAG SC mapping per step, 5 scope presets: donation / volunteer / search / navigation / forms, .md download), 🌊 **WAVE (WebAIM)** (Phase G — mock-first report with errors/contrast/alerts/features/structure/aria stat cards + 3 detail tables + deep link to `wave.webaim.org/report#/{url}`; real API call when `WAVE_API_KEY` env var is set) |
| 10 | ⚡ Performance | Core Web Vitals + **Enonic-specific perf**: Guillotine GraphQL waterfall / N+1 / over-fetch, ISR revalidation, image service, publish ack latency, bulk publish UI block, part virtualization, cache freshness — 10 checks + hot-queries table + p95 metrics |
| 11 | 🎨 Designsystemet | **Digdir Designsystemet compliance** — `@digdir/designsystemet-react` usage, tokens, typography, spacing, dark mode, brand override, version, button + form-element components — 10 checks + 0-100 compliance score + deviations panel |
| 12 | 🔐 Role Matrix | **Real authorization tests** across 6 editorial roles (Administrator / Eier / Lokal eier / Redaktør / Lokal redaktør / Bidragsyter) × 4 actions (read/edit/publish/delete) — 8 authZ checks (subtree isolation, publish guard, delete guard, role assignment guard, audit log, session expiry, privilege escalation, API authZ) |
| 13 | 🔥 Stress Test | k6 load profiles for Red Cross peaks: smoke, normal, campaign peak, **crisis spike (1,000+ VUs)**, 4-hour soak. **Phase D** adds **Loadster** as a parallel tool with a radio selector at the top — Loadster runs real browsers, so it captures **JS hydration** (`hydration_p95_ms`) and **SPA navigation cost** (`spa_nav_p95_ms`) that protocol-level k6 cannot measure (relevant for NextJS + Designsystemet front-end UX). Plus dedicated **Resilience** section (Trine §7) with `resilience_score` 0-100, breakpoint VU, recovery seconds, peak error rate, memory drift — separating *ytelse* from *resilience* |
| 14 | 🛡️ Sikkerhet og personvern (Security & Privacy) | **Phase H · Pack 2 — full backend-driven workbench**: snapshot panel (overall status + pass/warn/fail/open findings) → clickable check cards (status + severity + scan_type + category badge + linked findings count) → detail drawer (summary, evidence, recommendations, full findings rows) → filterable findings list with **4-state workflow** (open / accepted_risk / fixed / verified, status preserved across re-scans) and owner/recommendation editing + audit history → **scan history** with trend arrows comparing fail+warn vs previous run → structured **DPIA editor** with 10 fields (purpose, dataTypes, sensitiveData, storageLocation, accessRoles, retention, thirdParties, legalBasis, riskNotes, mitigations). 13 security/privacy + 12 DPIA checks = 25 total. Backed by 3 MongoDB collections + in-memory fallback |
| 15 | 🎯 Azure DevOps | Convert findings into Azure DevOps work items (Bug / Task / Test Case) with priority pill (P1-P4), `severity_dev` (dev), `category_ops` (drift), and `test_level` badges. Also dispatch to OutSystems |
| 16 | 📈 Sprint Report | **Sprint report generator** — aggregates runs/findings/dispatches for the active sprint, computes Sev1-4 + KatA-C counts, produces a Norwegian/English narrative (Status / Identifiserte avvik / Anbefalinger) for Trine's reporting line up to Røde Kors. Now includes a **Definition of Done verifier** (Trine §6.1: functionality tested ✓ / integrations verified ✓ / known bugs documented ✓ / ready for UAT ✓) computed mechanically per work item |
| 17 | ✅ UAT Support | **NEW** — Item does not run UAT; Røde Kors does. Generates UAT scripts, per-stakeholder checklists and a sign-off form for the named decision authorities **Hilde-Marie Guran Frantzen** (Inntekt), **Ingunn Hveem Stugu** (Frivillighet), **Gry Rønjum** (Lokalt) |
| 18 | 🎲 Risk Matrix | **NEW** — Trine §10: the matrix lives outside the strategy document. Paste CSV/JSON, agent scores each risk (probability × impact, 1-25), assigns `level` (critical / high / medium / low), maps to test suites and produces `suite_priority` + `coverage_gaps` |
| 19 | 📜 Runs | Run history with attestation hash, artifacts, screenshots |
| 20 | ⚙️ Settings | **Local / Test / Enonic admin URLs** (runtime source of truth for BASE_URL across tabs via `settingsApi.js`; shell applies saved `env_default` / `execution_mode` on open). **Azure DevOps** project (organization / project / area path / iteration path / tags / current sprint / sprint length weeks), payment-flow scope (Vipps), quality thresholds. Defaults: Local=`http://localhost:3000` (or `http://localhost:3102` via Web Lab **Use as local env**), Test=`https://next-qa.lunix.cloud`, Enonic admin=`https://rodekors-xp8qa.enonic.cloud/admin` |

**Backend:**
- Service: `backend/services/red_cross_qa.py` — **23 suites** with mock-first graceful degradation (every function returns deterministic data when LLM unavailable). Generates `severity_dev` + `category_ops` annotations on every finding.
- Router: `backend/routers/red_cross_qa.py` — **37 routes** at `/api/red-cross-qa/*` (Phase B: DPIA / DoD / Resilience / UAT / Risk Matrix; Phase D: Loadster; Phase F: Postman + GraphQL introspection; Phase G: `/generate-nvda-script`, `/run-wave-audit`)
- **Phase H sub-router** `backend/routers/qa_security.py` — **13 paths / 15 method bindings** at `/api/qa/security/*`. Pack 2: status, checks, checks/{id}, scan, findings, findings/{id} PATCH, history, dpia GET/POST/PATCH. Pack 3: `/export/markdown`, `/findings/{id}/dispatch-ado`, `/diff`, `/findings/{id}/verify`, `/environments`. Backed by `backend/services/qa_security_service.py` + `backend/repositories/qa_security_repository.py` + `backend/schemas/qa_security.py` with 3 dedicated MongoDB collections (`qa_security_scans`, `qa_security_findings`, `qa_security_dpia`) and in-memory fallback. User-set finding statuses (`fixed` / `accepted_risk` / `verified`) are preserved across re-scans. Pack 3 adds: Markdown sprint report export, idempotent single-finding ADO dispatch (deterministic mock work-item IDs), scan-run diff with new/fixed/regressed/persisted buckets, verify-fix re-scan flow with auto-status-transition, and 4-environment governance matrix. **Pack 4.1** adds per-scan `findings_snapshot` on every `ScanRun` doc → `diff_scans` returns a `diff_mode` discriminator (`"precise"` when both runs carry snapshots, `"timestamp_fallback"` otherwise). **Pack 4.2** wires real Azure DevOps REST integration: when `ADO_PAT` (or `AZURE_DEVOPS_PAT`) is set in env, `dispatch_finding_to_ado` POSTs a JSON-Patch document to `https://dev.azure.com/{org}/{project}/_apis/wit/workitems/${type}?api-version=7.0` (Basic auth, empty user + PAT as password); on any failure it gracefully falls back to the deterministic SHA mock and surfaces `is_mock` + `live_error` on the response. UI renders a MOCK / LIVE badge next to the ADO link accordingly.
- Versioned prompts: `backend/prompts/red_cross_qa/*.md` (13 prompts: test_plan, playwright_generator, cypress_generator, api_checker, accessibility_reviewer, performance_reviewer, k6_generator, release_judge, **forms_qa**, **content_migration**, **enonic_performance**, **designsystemet**, **role_matrix**). `release_judge.md` and `test_plan.md` updated to reference Azure DevOps + Sev/Kat dual severity + V-model test levels.

**Frontend** (`frontend/src/red-cross-qa/` — 21 files: 20 tab components + shared `_PageHero.jsx`):
Inline-style design system matching the ATM V&V Test Copilot module — gradient page heros, panel cards, status chips (pass/warn/fail/pending), severity badges (critical/high/medium/low + `severity_dev` 1-4 + `category_ops` A-C).

**i18n**: Full EN / NO / ES parity (40+ top-level sections each, **700 keys per locale** after Phase H Pack 4.2). New blocks: `dpia:` (10 keys), `dod:` (15), `resilience:` (13), `uatSupport:` (22), `riskMatrix:` (24), `stakeholders:` (3), Phase C migration provenance + WCAG version (8), Phase D Loadster tool selector (11) + 2 tab labels, Phase F: Tom-tip banners + Storybook + Postman + GraphQL introspection (27), Phase G NVDA + WAVE (29), **Phase H · Pack 2: snapshot panel labels + clickable check cards + 4-state finding workflow (open / accepted_risk / fixed / verified) + 5 filters (status / type / category / finding state / severity) + scan history with trend arrows + structured DPIA editor with 10 fields (82 keys)**.

**How to use it**:
1. Backend: `python -m uvicorn backend.app:app --reload --host 0.0.0.0 --port 8000` from repo root
2. Frontend: `cd frontend && npm start` → open `http://localhost:3000`
3. Sidebar → **Future Item Agents** → ❤️‍🩹 **Red Cross Web QA Agent**
4. Open **Settings** once → confirm Local / Test / Enonic admin URLs → **Save** (header 🎯 chip shows the live BASE_URL)
5. Pick environment (`local` / `test`) and execution mode (`generate` / `execute`) in the header — URL tabs sync from Settings; generators receive `base_url`
6. Optional: Sidebar → **Web Lab** → **Redcross.no web** → **Use as local env for RC QA Agent** — sets `env_local_url` to `http://localhost:3102` only (preserves TestSide + Enonic admin), then opens this agent on Local
7. Open any tab and click its **Run** button. Findings + recommendations + suggested test cases render inline with `severity_dev` / `category_ops` annotations; runs are persisted under the **Runs** tab with the SHA-256 attestation hash.
8. End of sprint → **Sprint Report** tab → click **Generate** for Trine's stakeholder-ready Norwegian narrative.

**User guide:** [docs/red-cross-qa-help.md](docs/red-cross-qa-help.md) (also `.es.md` / `.no.md`, and in the in-app README Viewer). Web Lab plan / contract: [docs/web-lab-plan.md](docs/web-lab-plan.md). Contract smoke: `python -m backend.tests.smoke_web_lab_rcqa`.

**Backward compatibility**: `TestPlanRequest` keeps `jira_epic` as a deprecated alias of `ado_work_item`; the MongoDB collection name `red_cross_qa_jira_dispatches_collection` is deliberately retained to avoid a DB migration. Only user-facing terminology changed.

**Validation status**: Backend imports clean (23 suites, 37 routes + 13 Phase H paths / 15 method bindings after Pack 3), end-to-end smoke tests pass (`backend/tests/smoke_red_cross_qa.py` — **37 checks** covering Phases A→G + Phase H+ skill integration across 13 audit areas; **`backend/tests/smoke_qa_security.py` — 16 checks** covering Phase H Pack 2 + Pack 3 + Pack 4 lifecycle: perform_scan persistence, deterministic finding IDs, filterable findings, **re-scan preserves user-set status** (Pack 2 promise), **Markdown export with required sections**, **idempotent ADO dispatch with deterministic mock work-item ID** + Pack 4.2 `is_mock` / `live_error` shape + JSON-Patch document validation, **scan-diff with 4 buckets** + Pack 4.1 `diff_mode == "precise"` snapshot-driven assertion, **verify-fix flow with status transitions**, **environment matrix with worst-overall aggregation**, DPIA seed → save → patch). All 3 locales parse with parity (**721 keys × 3** after Phase H+ Enonic-skill integration cycle), frontend production build succeeds with **0 warnings in `src/red-cross-qa/`**.

**Phase H+ (1.15.0, 2026-05-21) — Enonic XP skill systematically applied across 13 audit areas**. The `.claude/skills/enonic-xp/` knowledge base (security / performance / reliability / api-design / data-integrity / nashorn-compatibility patterns) drove additive enrichments in every suite of the module: 34 new skill-aligned checks, 6 new deterministic Playwright/Cypress specs, 5 in-memory baseline trackers for trend detection (`_GRAPHQL_BASELINES`, `_PERF_HOT_QUERY_BASELINES`, `_DS_COMPLIANCE_BASELINES`, `_ROLE_MATRIX_BASELINES`, `_RESILIENCE_BASELINES`), `cross_tool_refs` on 9 areas making each response self-navigable, and 2 Optional fields on the Phase H `Finding` schema (`enonic_xp_pattern` + `automation_ref`) so every finding can cite its skill section and link to an existing automated spec. Full retrospective in `docs/audits/red-cross-qa-enonic-xp-roundup.md`.

**AGI Progress · Feedback trilogy (1.15.1 + 1.15.2, 2026-05-22) — A + B + C complete & interconnected**. The Homo Sapiens vs. KI i Test workshop tab originally shipped Option B (ephemeral re-run, Pack 3) and Option C (persistent prompt evolution + governance + regression harness, Phase E). The remaining gap — **Option A (log-only feedback persistence)** — landed in 1.15.1 with a new `homo_vs_ai_feedback_log` Mongo collection (in-memory fallback for workshop demos), auto-logging from Re-run with feedback + Propose revision actions, and a one-click JSON export panel at the bottom of the workshop tab. 1.15.2 then closed the **A → C bridge**: every captured note can be promoted to a Phase E revision proposal via a per-row `🧬 Promote to revision` button in the export panel, calling the existing `proposePromptRevision` endpoint with the entry's stored fields (`task`, `user_input`, `previous_ai_output`, `text`) — no re-typing required. Smoke `smoke_feedback_log.py` 11/11 PASS. Phase E unchanged (3/3). Full retrospective in `docs/audits/agi-progress-trilogy-roundup.md`.

**Optional environment variables for Red Cross Web QA**:
- `ADO_PAT` (or `AZURE_DEVOPS_PAT`) — Azure DevOps Personal Access Token with `Work Items: Read & Write` scope. When set, `POST /api/qa/security/findings/{id}/dispatch-ado` creates a real ADO work item via the REST API; when absent, dispatch falls back to a deterministic mock so the workshop UX remains green. Never commit the value — read from `.env` only.

### Enonic 'Red Cross' (1.46.0 · November 2026 — grounded project-knowledge & testing assistant)

A project **knowledge and testing assistant** for the Norwegian Red Cross **Enonic XP 8 / Content Studio 6** installation. Found in the sidebar under **Item Agents → Enonic Red Cross**, directly below Humanizing AI. It helps the team (and anyone new to this installation) understand the platform and the project, and prepare, explain and troubleshoot its tests. It is the **knowledge & guidance** companion to the **Red Cross Web QA Agent**, which remains the test *execution and reporting* workspace — this agent never edits the CMS, publishes, runs tests or writes to Azure DevOps.

Built from a ChatGPT handoff plan, right-sized to the pattern the app's other agents shipped with (self-sim-reality / cyber / EA-brain): a **curated, source-credited knowledge base + grounded chat** with offline mock fallback, rather than a full document-ingestion pipeline (deferred to V2 — see `docs/enonic-red-cross-agent-plan.md`).

**Epistemic discipline (non-negotiable).** Every claim is tagged by evidence level so you always know how solid it is: **platform-doc** (Enonic product docs) · **project-fact** (confirmed about this install) · **project-observation** (a dated, environment-specific result) · **test-recipe** (a how-to) · **guidance** (a general suggestion). The assistant never presents speculation as fact, never claims to have opened Content Studio or executed a test, never invents official test steps or Azure DevOps ids, and treats a past "Passed/Active" as a dated observation, not today's status.

**5 tabs** (`frontend/src/enonic-red-cross/EnonicRedCross.jsx`):

| # | Tab | Purpose |
|---|-----|---------|
| 1 | 🧭 Overview | What the agent is, the evidence legend, and its limits |
| 2 | 💬 Assistant | Grounded, cited chat about the platform or the installation and how to test it. Every answer returns a short answer, evidence sections (each tagged + sourced), an evidence status (supported / partial / insufficient), missing-information list and a suggested follow-up. Offline mock fallback when no LLM is reachable |
| 3 | 📚 Knowledge | The curated facts the assistant may cite, each tagged by evidence level with its source |
| 4 | 🗂️ Test Catalog | The imported test cases, filterable by text / persona (Sluttbruker / Redaktør) / result / sprint. **Click a case id** to jump to the Assistant with "How should I test case N?" pre-asked |
| 5 | 📍 Project Context | Environment URLs, architecture, Azure DevOps coordinates and the "known unknowns" still to collect |

**Test catalog.** Imported from the Azure DevOps Test Plan as dated **observations** (recorded outcomes), not official step definitions or live status. Results map: Passed → `pass` ✅, Failed → `fail` ❌, Blocked → `blocked` ⛔, **Active (not yet run) → `planned`** 🗓️, plus `partial` 🟡 where a case passed with a caveat. Because the same test case can belong to several sprint suites, the catalog is keyed by **(case id, sprint)** — the same id may appear once per sprint. Currently seeded with **Sprint 5 (152) + Sprint 6 (58) + Sprint 7 (115) = 325 test points**. The cases run in a hands-on browser session carry richer per-step notes (a few go deeper than the official outcome). Since the Red Cross keeps Azure DevOps private, sprint data is transcribed from screenshots rather than fetched live.

**Backend:**
- Service: `backend/services/enonic_red_cross.py` — RAG-lite over a curated **17-chunk knowledge base** (Enonic platform docs + verified install facts + dated observations + test recipes) + the **test catalog** + `retrieve()` (exact test-id first, then keyword) + `answer()` via the shared `ask_ai_unified` LLM with a trilingual mock fallback (CI-safe).
- Router: `backend/routers/enonic_red_cross.py` — `/api/enonic-red-cross/*`: `GET /health`, `GET /knowledge`, `GET /test-catalog` (filters: query / persona / result / sprint; returns available sprints), `GET /project-context`, `POST /chat`.

**Frontend** (`frontend/src/enonic-red-cross/EnonicRedCross.jsx`): light-theme, Red-Cross-red accent, inline-style tabs; evidence-level + result badges; cross-tab bridge from the catalog to the Assistant. Full EN / NO / ES i18n (`enonicRedCrossModule.json`).

**How to use it**:
1. Backend from repo root: `python -m uvicorn backend.app:app --reload --host 0.0.0.0 --port 8000`
2. Frontend: `cd frontend && npm start` → `http://localhost:3000`
3. Sidebar → **Item Agents** → ➕ **Enonic Red Cross**
4. Ask a question in **Assistant**, browse the **Knowledge** base, search the **Test Catalog** (filter by sprint), or review **Project Context**. No separate API key — it uses the app's shared LLM config (API Config).

**User guide:** [docs/enonic-red-cross-help.md](docs/enonic-red-cross-help.md) (also `.es.md` / `.no.md`, and in the in-app README Viewer). Implementation plan + V2 roadmap: [docs/enonic-red-cross-agent-plan.md](docs/enonic-red-cross-agent-plan.md).

**Validation status**: 8 offline contract tests (`backend/tests/test_enonic_red_cross_contracts.py`) — retrieval grounding incl. exact test-id, KB/catalog well-formedness (uniqueness per (id, sprint)), evidence-level/status clamping, and both the mock and the LLM-parse chat paths. Frontend `npm run build` succeeds.

**V2 (deferred, in the plan)**: document upload → approve → index ingestion, Mongo persistence (case / point / result separate), CSV/JSON test import, embeddings retrieval, and read-only Enonic / Azure DevOps connectors with a permissioned handoff to the QA runner.

### Self-Simulating Reality Agent (1.36.0 · August 2026 — V0+V1+V2+V3)

A serious-toned, epistemically disciplined companion for the most speculative idea on the roadmap: the proposition that observers, minds or consciousness participate in constructing the universe they experience. The anchor framework is **Observer Patch Holography (OPH)** by Bernhard Mueller et al. The agent's guiding phrase — *"I don't tell you what to believe. I show you what is science, what is theory, what is philosophy, and what is metaphysical imagination"* — is non-negotiable. Every claim passes through a 5-level epistemic classifier (`established / mainstream / speculative / philosophy / metaphor / unsupported`) before it leaves.

**User guide:** [docs/self-sim-reality-help.md](docs/self-sim-reality-help.md) (also in the in-app README Viewer).

Located in the sidebar under **Future Item Agents** (icon 🌀). **11 tabs**:

1. 🎯 **Overview** — mission, guiding phrase, 5 epistemic levels
2. 📚 **Core Concepts** — 5 OPH cards from Mueller's presentation
3. ⚙️ **OPH Mechanics** — technical details of the observer-patch model
4. 🧭 **Theory Tour** — **8 theories** (Friston Predictive Processing, Rovelli Relational QM, 't Hooft/Susskind Holographic, Bostrom Simulation, Tononi IIT, Dehaene GNW, **Celestial Holography**, OPH) each with author + epistemic level + relation to OPH. Below the theory rows: a **Featured Voice card for Sabrina Gonzalez Pasterski** (Faculty at Perimeter Institute, Deputy Director of the Simons Collaboration on Celestial Holography, discoverer of the gravitational spin memory effect with Strominger and Zhiboedov) with links to her Perimeter profile, Simons Collaboration, `physicsgirl.com`, and the canonical arXiv review 2111.11392.
5. 💬 **Dialogue** *(NEW · V1 [1.36.0])* — the conversational agent. Ask about observers, minds, consciousness, simulation, holography or OPH; **every answer comes back structured and tagged by evidence level** — never bare prose that could pass speculation off as fact. `POST /api/self-sim-reality/chat` grounds each turn in a **curated OPH + science knowledge base** (12 chunks, each with its own epistemic level + citations) retrieved by keyword overlap ("RAG-lite" — a vector store is the documented upgrade seam). Structured JSON: `short_answer` + level-tagged `sections` (scientific_grounding / speculative_extension / oph_interpretation) + red-team `objections` + `safer_reformulation` (when the question over-claims) + `suggested_next_question`. Off-palette levels are clamped; trilingual mock keeps the tab alive offline. The system prompt enforces the module rule (*never "this is true", always "this belongs to level X"*; OPH always `speculative`) and flags the observer-as-device vs observer-as-mind conflation.
6. 🔍 **WiPhy Search** — live queries against `wiphy.org/api/search`, Pasterski's public MCP server for physics-claim retrieval (~10 155 papers · 361 273 claims · 17 953 concepts). Corpus stats block on mount + defensive JSON parser (accepts multiple field-name and wrapper shapes) + differentiated `cors` / `http` / `network` error copy with "Open on wiphy.org" escape hatch. Paper IDs linkify to arXiv.
7. 🔬 **Claim Analyzer** *(V2)* — paste a strong claim (e.g. *"consciousness collapses the wavefunction"*) and the backend LLM returns 5 panels: **epistemic verdict** badge (`mostly_solid / mixed / mostly_overreach / unsupported`), **scientific core** (each part with its evidence level), **overreach** (each part labelled with one of 5 types: `unsupported / category_error / conflation / overgeneralization / philosophical_leap`), **reformulation** in the same idea's honest register, and **key terms** as clickable chips. Clicking a term bridges to the WiPhy Search tab with the search auto-run via a `{query, nonce}` shell-level state.
8. 🎨 **Playground** *(V3)* — two matched educational tools stacked vertically: **Theory Map** (pure SVG, 8 nodes with OPH centered and 7 satellites hand-positioned by structural affinity; 9 typed edges with distinct colours: `provides_form`, `structural_parallel`, `competes_with`, `candidate_measure`, `de_mystifies`, `different_framing`, `supports_side`, `extends_to_flat`; click a node → info panel reading from the same i18n keys as Theory Tour) and **Observer Patch Simulator** (HTML5 Canvas 720×380 with `requestAnimationFrame` + `cancelAnimationFrame` cleanup; N patches with brownian motion + wall bounces + pairwise-overlap state convergence; live consensus metric `1 - std(states)` grows toward 100% without any global coordinator — the pedagogical punchline).
9. 🧠 **AI as Observer** — 5 thought experiments about whether AIs can be observer patches
10. 🌌 **Substrate Question** — 7 philosophical sections extending OPH's ontology (hard problem, substrate vs experience, cosmological convergence, recursive-understanding hypothesis, Platonic question, linguistic boundary, three honest positions)
11. 🗺️ **Roadmap & Sources** — V0→V3 phases + 14 reference links (OPH repo/learn/book, Mueller X, Bostrom, Rovelli, Susskind, Friston, IIT, GNW, **Pasterski Perimeter, Simons Collaboration, arXiv 2111.11392, physicsgirl.com**) + candidate integrations block for full `wiphy.org/mcp` MCP tool integration (pending backend work)

**Backend**:
- `backend/services/self_sim_reality_chat.py` + `backend/routers/self_sim_reality.py` *(V1 [1.36.0])* — `POST /api/self-sim-reality/chat` (+ `GET /concepts`, `GET /health`). Curated 12-chunk knowledge base retrieved by keyword overlap (RAG-lite), structured epistemically-tagged JSON with sanitize/clamp, trilingual mock. Tests `backend/tests/test_self_sim_reality_chat.py` (6 offline).
- `backend/services/claim_analyzer.py` + `backend/routers/claim_analyzer.py` — `POST /api/claim-analyzer/analyze` returning `{core_scientific[], overreach[], reformulation, epistemic_verdict, key_terms[]}` with strict JSON-only LLM prompt and trilingual mock fallback.
- `backend/llm.py::_normalize_params_for_model` extended in 1.18.4 to drop `temperature` and `top_p` on GPT-5.x / o1 / o3 models (they only accept the default 1) — cascading fix that unblocked ~8 other modules that were silently falling back to their mocks.

**Frontend** (`frontend/src/self-sim-reality/` + `frontend/src/SelfSimRealityAgent.jsx`):
- 4 new components in 1.18.4: `WiphySearch.jsx` (316 lines), `ClaimAnalyzer.jsx` (350 lines), `Playground.jsx` (30 lines), `playground/TheoryMap.jsx` (254 lines), `playground/ObserverPatchSimulator.jsx` (320 lines).
- Shell-level cross-tab state `{query, nonce}` bridging Claim Analyzer → WiPhy Search.
- Single source of truth: Theory Map reads the same `theoryTour.rows.*` i18n keys as the Theory Tour tab, so updating a theory in one place propagates automatically.

**i18n**: Full **EN / ES / NO** parity — ~60 new keys per locale in 1.18.4 (Celestial Holography row, Featured Voice card, WiPhy Search, Claim Analyzer, Playground). Total ~180 leaves per locale for this module.

See `docs/self-sim-reality-agent-plan.md` §14 for the full 1.18.4 retrospective and `docs/CHANGELOG.md` [1.18.4].

### AGI Hub — "Homo Sapiens vs. KI i Test" tab (April 2026)

Fourth tab in the AGI Progress Hub, purpose-built as a **workshop companion for SOCO** (Norwegian software-testing consultancy). Targeted at the "Homo Sapiens vs. KI" session with Ola Kleiven and Keyhan Farahaninia.

> **Sidebar change (1.7.0):** **AGI Progress** was promoted from the Help submenu to a top-level sidebar entry (immediately below **Run Test**, icon 📊) because the module outgrew the "system help" shelf — 4 tabs, AI enrichment, and a full workshop module.

Sections on a single scroll:
1. **Workshop hero** — the three SOCO reflection questions as anchors, hosts callout.
2. **Activity Matrix** — 10 canonical testing activities × 3 verdicts (🧑 Human / 🤖 AI / 🤝 Hybrid), each with rationale and confidence level.
3. **Head-to-head — 10 live rounds** (1:1 with the Activity Matrix) that hit `POST /api/agi/homo-vs-ai/challenge` and stream live AI answers next to a prewritten "human tester" panel. The ten rounds: `scenarios`, `risk`, `ambiguities`, `exploratory`, `followups`, `automation`, `testData`, `oracle`, `triage`, `accessibility`. A quick-nav chip bar lets the presenter hop to any round on the projector without scrolling.
   - **Step 0 · Problem Router** — a free-text panel at the top where the tester describes a real problem; the AI picks the best-fitting round, explains why, suggests up to 2 alternatives, and can pre-populate the selected demo's input in one click. Router prompt v2 uses a 10-rule decision rubric + 4 few-shot examples at `temperature=0.1` so routing is deterministic (e.g. "Som bruker ønsker jeg å logge inn med Google…" reliably lands on `scenarios`, not `ambiguities`).
   - **Editable human panel** — each round's prewritten answer is editable in place (Edit / Save / Clear / Restore prewritten). Participants can type their own answer before hitting Run AI. Language switches no longer overwrite an edited panel (dirty-tracked).
   - **AI Judge (advisory)** — next to the three human `+1` vote buttons, a separated **🧠 Ask AI to judge** button calls `POST /api/agi/homo-vs-ai/judge` and renders a verdict panel: verdict (🧑/🤖/🤝), confidence, per-criterion breakdown (accuracy / coverage / practical value), rationale, and a **self-preference-bias disclaimer**. The verdict is advisory only — the scoreboard only counts your vote. When the human casts a vote, the judge's verdict at that moment is attached as a snapshot and shown in the Scoreboard round log as a badge: `—` (no judge), **green `🤖 agreed`**, or **amber `🤖 said X`**.
4. **Trust framework** — 7-row decision grid ("AI excels when… / Humans excel when… / Practical rule") by dimension: context, risk, ambiguity, novelty, volume, judgement, accountability.
5. **Workshop Scoreboard** — configurable groups, round log with notes, undo, reset, JSON export. Votes from the head-to-head demos feed in automatically and now also include `task` + `aiJudge` per round, so the exported JSON is an auditable record of how often the room and the AI agreed.
6. **Speaker Crib Sheet** (collapsible, speaker-only) — 60-second opener, 4 real quotes (Bach, Kaner, Hendrycks, Amodei) with "use when" hints, 5 likely audience questions + prepared answers, and a closer.
7. **Prompt Evolution panel (Phase E, NEW)** — governance section between the Speaker Crib Sheet and the Future Improvements footer. Closes the **Option-C feedback loop** that was deliberately deferred for "silent drift" risk. When the human writes critical feedback during a re-run, a yellow **🧬 Propose persistent revision** button asks LLM #2 to suggest a permanent diff to the task's base `TASK_SPECS` prompt. The proposal lands as `status="pending"` in `homo_vs_ai_prompt_revisions` collection, with full audit log in `homo_vs_ai_prompt_audit`. The workshop host approves / rejects / runs a regression harness (3 curated samples per task scored mechanically on keyword coverage + length + markdown structure) / rolls back from the same panel. Approved revisions feed all future rounds; `run_challenge` reads from Mongo with graceful fallback to TASK_SPECS when no revision is active or Mongo is unavailable. The LLM may **refuse** unsafe revisions (returns `status: refused` with `refusal_reason` + risk flags); refusals are persisted for the audit trail. A `🧬 Evolved prompt v3` badge appears next to AI answers that used an evolved prompt.
8. **Future improvements** footnote — still a muted parking lot at the bottom. The shipped items are: **Option B** (1.8.0, ephemeral *Re-run with feedback*), **Local ISTQB PDF RAG** (1.8.0, BM25 over `docs-ISTQB/*.pdf` for ItemAI/ItemServerAI providers; cloud stays on anchors), and now **Option C — persistent prompt evolution (Phase E)** described above. **Full cloud RAG** with embeddings + vector DB remains deliberately unimplemented (ISTQB licensing is the blocker).

**ISTQB-anchored prompts (1.7.1):** every AI call in the module is now grounded in real ISTQB syllabi sections (CTFL v4.0 + CT-AI v1.0), plus a Norwegian terminology block from the official ISTQB-NO v2.4 glossary when the session runs in Norwegian. A `📚 ISTQB-anchored` badge appears on every round card, on the Problem Router result, and next to the AI Judge verdict — clicking it reveals the exact sections used. Implemented as **Option A (curated anchors)**: ~80-150 tokens per prompt, tolerant loader, compliant with ISTQB licensing (only curated short summaries live in the repo — the full PDFs stay gitignored under `docs-ISTQB/`). See `backend/data/istqb_anchors.json` + `backend/services/istqb_anchors.py`.

**Workshop iteration (1.8.0):** optional **local PDF excerpts** (`backend/services/istqb_local_rag.py`) appended to system prompts when `x-api-provider` is `itemai` or `itemserverai`; responses include `istqb_rag` metadata and the UI shows a green/amber **Local ISTQB PDF RAG** hint. **`GET /api/agi/homo-vs-ai/istqb-rag-status`** reports index health. See `docs/CHANGELOG.md` **[1.8.0]**.

Fully bilingual **EN / NO / ES** for this tab: Norwegian stays native-quality for testers; Spanish covers the same `homoVsAi.*` keys (including feedback re-run + RAG hints).

Backend: `backend/services/homo_vs_ai_service.py` + `backend/routers/homo_vs_ai.py` + `backend/services/istqb_anchors.py` + `backend/services/istqb_local_rag.py` + **`backend/services/prompt_evolution.py`** (Phase E) + **`backend/routers/prompt_evolution.py`** (Phase E) + `backend/data/regression_samples.json` (curated harness inputs, 3 per task)
- `POST /api/agi/homo-vs-ai/challenge` — run one of 10 testing rounds; optional **`previous_ai_output` + `feedback`** for ephemeral re-run; response includes `istqb_anchors: IstqbAnchor[]`, **`istqb_rag: IstqbRagMeta`** and **`prompt_source: { source: 'baked_in' | 'evolved', revision_id?, version?, approved_by?, approved_at? }`** (Phase E)
- `POST /api/agi/homo-vs-ai/route` — Problem Router (free text → best round; anchors + optional local RAG)
- `POST /api/agi/homo-vs-ai/judge` — AI Judge (advisory verdict; anchors + optional local RAG)
- `GET  /api/agi/homo-vs-ai/tasks` — discovery
- `GET  /api/agi/homo-vs-ai/istqb-rag-status` — PDF/chunk counts and retriever mode (for demos with local LM)
- **`POST /api/agi/homo-vs-ai/prompt-evolution/propose`** — LLM #2 proposes a revised system prompt for a task; persists pending or refused (Phase E)
- **`GET  /api/agi/homo-vs-ai/prompt-evolution/revisions`** — list with `?task=` + `?status=` filters
- **`POST /api/agi/homo-vs-ai/prompt-evolution/{id}/approve`** — human approval gate; supersedes prior active
- **`POST /api/agi/homo-vs-ai/prompt-evolution/{id}/reject`** — reject with reason (audit log)
- **`POST /api/agi/homo-vs-ai/prompt-evolution/{id}/regression`** — runs the curated harness base vs proposed, returns side-by-side scores
- **`POST /api/agi/homo-vs-ai/prompt-evolution/{id}/rollback`** — re-activate a previously superseded revision
- **`GET  /api/agi/homo-vs-ai/prompt-evolution/active/{task}`** — debug helper: resolve the currently active prompt for a task

Mongo collections (Phase E): `homo_vs_ai_prompt_revisions` (versioned prompt history, status: pending/active/rejected/superseded/refused) + `homo_vs_ai_prompt_audit` (append-only action log).

Frontend: `frontend/src/pages/help/agi/HomoSapiensVsAI.jsx` (including `IstqbBadge`, `IstqbRagHint`, feedback textarea + **Re-run with feedback**, **Phase E** `PromptEvolutionPanel` + `PromptBox` + `RegressionView` + the yellow **🧬 Propose persistent revision** button + green **🧬 Evolved prompt** badge)
Frontend API helpers: `frontend/src/api/agiApi.js` — `proposePromptRevision / listPromptRevisions / approvePromptRevision / rejectPromptRevision / rollbackPromptRevision / runRegressionHarness / getActivePromptForTask`
Tab wiring: `frontend/src/pages/help/AgiProgressPage.jsx`
Sidebar wiring: `frontend/src/Sidebar.jsx` (top-level `agi-progress` entry, group `developer`, icon `bar-chart`)
i18n: top-level `homoVsAi.*` block in **EN, NO, and ES** `common.json` (router, judge, scoreboard, future, **istqb**, demos.feedback*, **evolve.* (Phase E, 34 keys × 3 locales)**), plus `help.agiTabs.homoVsAi` and `sidebar.agiProgress`

**Smoke**: `python -m backend.tests.smoke_prompt_evolution` runs 8 checks covering `_safe_parse_json` robustness, `_score_output` determinism, `get_active_prompt` backward-compat, propose→reject state transitions, regression harness graceful degradation, router registration, and `ChallengeResponse.prompt_source` default — all without requiring Mongo (mock-first) and without requiring an LLM (auto-refusal path).

> **Running this at SOCO?** A full presenter checklist (pre-flight, 45-minute run order, what to do if the AI connection drops, post-workshop export) lives in [`docs/README_FULL.md` → Tab 4 → *How to run this in a live workshop*](docs/README_FULL.md#tab-4--homo-sapiens-vs-ki-i-test-soco-workshop-companion).

### AGI Hub — "Update with AI" (April 2026)

All three AGI Progress Hub tabs now have a non-destructive **"Update information from the web with AI"** panel. One click runs a live web search (`websearch-backend` on port 8080 → **DuckDuckGo fallback** → LLM-only best-effort) and asks the configured LLM for structured suggestions. Each suggestion is rendered as a card with **Apply** / **Dismiss** buttons — nothing is ever overwritten silently.

- **Tracker** → Apply persists via the existing `POST /api/agi/progress` (upsert), validating `sum(scores) == total`.
- **Possible Endings** → Apply is session-only; accepts `quote` (overrides a scenario's quote/attribution), `pdoom` (adds a P(doom) card), or `reference` (adds a Sources entry). All AI-applied items are tagged with an "AI" / "AI UPDATED" badge.
- **Benefits of AGI** → Apply is session-only; adds a new example bullet (with source link) to the target category.

Backend: `backend/services/agi_ai_enrich_service.py`, `backend/routers/agi_ai_enrich.py` → `POST /api/agi/ai-enrich/{tracker|endings|benefits}`
Frontend: `frontend/src/pages/help/agi/AiSuggestions.jsx` (shared panel) + per-tab wiring in `AgiTracker.jsx`, `PossibleEndings.jsx`, `BenefitsOfAGI.jsx`
i18n: `ai.*` keys (EN/NO)

### AGI Progress Hub (April 2026)

The single-page "AGI Progress Tracker" under Help was restructured into a three-tab hub (AgentOps-style) and the dataset refreshed through 2026:

- **Tab 1 — AGI Progress Tracker**: CHC-inspired framework from Hendrycks et al. (2025). Dataset spans **~24 models, refreshed through October 2026** (web-sourced): GPT-4 (2023) 27% → … → **Claude Opus 5.5** (Sep) 83% → October wave **Gemini 4 Argon** 80%, **GPT-6.1 Terra** 79%, **Kimi K3.1 Pro** 69%, and tip **Gemini 4 Carbon** 85% (AA Intelligence Index lead ~59 vs Opus 5.5 ~58 as of early Nov). Also includes Fable 5/5.1, GPT-6 Astra, Grok 4.5–4.7, DeepSeek V4.1-Flash, Kimi K2.6/K3. Each model carries benchmark notes (GPQA, SWE-bench, ARC-AGI, Artificial Analysis). Long-Term Memory Storage remains 0 across current LLMs. Honest caveat: text-first open-weight models (Kimi/DeepSeek) can lead coding benchmarks yet score lower here because vision and audio weigh equally.
- **Tab 2 — Possible Endings for AGI**: iceberg visualization with 12 possible AGI futures across 3 zones (Surface / Shallow / Deep), with zone filter and per-scenario cards.
- **Tab 3 — The Benefits of AGI**: categorized cards (Health, Science, Education, Productivity, Accessibility, etc.) with concrete examples.
- **Backend hardening**: `DEFAULT_DATA` seed is now idempotent (upsert by model+year), so refreshing defaults no longer requires wiping MongoDB; `POST /api/agi/progress` also upserts. Dropdown/chart sync fixed on first render.

Backend: `backend/routers/agi_progress.py`
Frontend: `frontend/src/pages/help/AgiProgressPage.jsx` (tab container) + `frontend/src/pages/help/agi/{AgiTracker,PossibleEndings,BenefitsOfAGI}.jsx`
Assets: `frontend/public/images/agi-endings-iceberg.png`
i18n: `help.agiHub`, `help.agiTabs`, `help.agiProgress`, `help.agiEndings`, `help.agiBenefits` in EN/NO
Source: ["A Definition of AGI" — Hendrycks et al. (Oxford–MIT–Cornell, CAIS, Oct 2025)](https://www.agidefinition.ai/paper.pdf)

### Installing the App in the Cloud (April 2026)

New deployment planning and cloud-readiness module. Provides an interactive workbench for migrating the platform to cloud services (Vercel + Google Cloud Run + MongoDB Atlas + Firebase Auth). Located in the sidebar after "Future".

**Pack 1 — Frontend Shell (Cursor AI):**
- 4 interactive tabs: Overview, Target Architecture, Environment & Secrets, Smoke Tests & Monitoring
- Readiness score dashboard with 6 section cards and progress tracking
- Architecture flow diagram with service cards (5 services, 2 phases)
- Environment variable reference with copy-to-clipboard, secret/public/optional classification
- Manual smoke test checklist (5 layers: frontend, backend, auth, database, AI) with per-layer progress
- Troubleshooting guide with common cloud deployment issues
- Full EN/NO i18n (92 keys with perfect parity)

**Pack 2 — Backend Foundation + Cloud Hardening (Claude Code):**
- **Backend service**: `backend/services/cloud_install_service.py` — 7 deterministic methods: status (real env inspection), architecture recommendation (3 budget tiers), env template (20 variables, 6 secrets, 3 scopes), deploy checklist (26 items), smoke tests (async, hits real endpoints via httpx), cost baseline (6 items), troubleshooting (13 items, 5 categories)
- **Backend router**: `backend/routers/cloud_install.py` — 7 endpoints at `/api/cloud-install/*`
- **Typed schemas**: `backend/schemas/cloud_install.py` — 18 Pydantic models
- **Deployment artifacts**: `deployment/Dockerfile` (Python 3.11-slim, Cloud Run-ready) + `deployment/cloudrun.yaml` (Knative spec, scale 0-3, probes, Secret Manager refs)
- **Cloud-readiness fixes**: CORS via `ALLOWED_ORIGINS` env var, `MONGO_URI` env var support, `/health` enhanced, `/ready` endpoint with MongoDB ping
- **Frontend-backend connection**: All 4 tabs connected to real backend with graceful fallback if offline
  - CloudOverview → `GET /api/cloud-install/status` (live readiness score)
  - CloudTargetArchitecture → `POST /recommend-architecture` + `GET /cost-baseline` (cost panel, deployment order)
  - CloudEnvSecrets → `POST /generate-env-template` (live stats banner, backend-sourced variables)
  - CloudSmokeTests → `POST /run-smoke-tests` (automated test runner) + `GET /troubleshooting` (live items with severity)

Backend: `backend/routers/cloud_install.py`, `backend/services/cloud_install_service.py`, `backend/schemas/cloud_install.py`
Frontend: `frontend/src/cloud-install/` (5 components: InstallingAppInCloud, CloudOverview, CloudTargetArchitecture, CloudEnvSecrets, CloudSmokeTests)
Deployment: `deployment/Dockerfile`, `deployment/cloudrun.yaml`
i18n: 92 keys EN/NO with full parity

### EA Second Brain Agent (April 2026)

Full implementation of the Enterprise Architecture Second Brain agent based on Ketil's OutSystems-oriented vision documents. Portfolio management, impact scoring, technology heatmap, deprecation radar, AI-powered insights, and natural-language queries.

- **Portfolio CRUD**: Create/edit/delete portfolio items with technology stacks, criticality levels (1-5), lifecycle statuses, and EOL tracking
- **Impact Scoring**: Ketil 6.0 formula — `ImpactScore = 0.40 * Relevance + 0.30 * Criticality + 0.20 * Freshness + 0.10 * Risk`
- **Technology Heatmap**: Aggregation pipeline showing tech usage counts and risk levels
- **Deprecation Radar**: EOL tracking sorted by urgency
- **AI-Powered Insights**: LLM-generated insights with portfolio context, status workflow (New → Acknowledged → In Progress → Resolved/Dismissed)
- **Natural Language Queries**: Ask questions about the portfolio, get structured answers with confidence scores
- **Dashboard**: 6 stat cards, Today's Insights, Deprecation Radar, Tech Heatmap, Lifecycle Distribution, Quick Actions
- **Seed Data**: 8 Norwegian portfolio items, 6 watchlist items, 5 source feeds, 7 realistic insights

Backend: `backend/services/ea_second_brain.py` (~500 lines), `backend/routers/ea_second_brain.py` (24 endpoints at `/api/ea-brain/*`), `backend/models/ea.py` (15+ Pydantic models)
Frontend: `frontend/src/EASecondBrain.jsx` + `frontend/src/ea-agent/` (5 tab components: Dashboard, Insights, Portfolio, Ask, Settings)
Seed: `backend/scripts/seed_ea_brain.py` — run with `python -m backend.scripts.seed_ea_brain`
MongoDB: 4 collections (`ea_portfolio_items`, `ea_watchlists`, `ea_source_feeds`, `ea_insights`)
i18n: 172 keys EN/NO with full parity

### ATM V&V Test Copilot (April 2026)

New agent module implementing an AI-powered testing copilot for safety-critical Air Traffic Management (ATM/ATC) verification & validation workflows. Located in the sidebar under "Future Item Agents".

- **Overview Dashboard**: Live stats, backend health indicator, interactive Quick Actions, and clickable scenario category grid (navigates to Scenario Builder with the selected type pre-loaded)
- **Requirement Lab**: Ingest requirements (6 source types), AI-normalize into intent/conditions/constraints/expectedBehavior, then generate structured test designs with positive/negative/edge case tests, automation candidates, and open questions
- **Scenario Builder**: Generate ATM scenario matrices for 7 scenario families (conflict detection, sector handover, trajectory update, degraded surveillance, conformance monitoring, alert timing, contingency fallback) with configurable risk levels and custom parameters
- **Run Analyzer**: Upload test run artifacts (logs, JSON, XML, console output), AI-diagnose failures with severity proposals, root cause analysis (with confidence levels), affected areas, and suggested next steps
- **Export**: Markdown export for test designs and scenario matrices
- **Pre-loaded examples**: Seed script with 13 realistic ATM/ATC examples (5 requirements, 3 test designs, 3 scenario matrices, 2 test run analyses) based on EUROCAE ED-153, DO-278A, and EUROCONTROL STCA specs

Backend: `backend/services/atm_copilot.py`, `backend/routers/atm_copilot.py` (17 endpoints at `/api/atm-copilot/`)
Frontend: `frontend/src/AtmVvTestCopilot.jsx` + `frontend/src/atm-copilot/` (4 tab components)
Seed: `backend/scripts/seed_atm_examples.py` — run with `python -m backend.scripts.seed_atm_examples`
MongoDB: 4 collections (`atm_requirement_bundles`, `atm_test_designs`, `atm_scenario_matrices`, `atm_test_runs`)
i18n: 120+ keys EN/NO with full parity
Docs: `docs-md/Readme ATM Agent.md` (standalone) | `docs/ATM VV Test Copilot.docx` | `Presentation/ATM_VV_Test_Copilot_Presentation.pptx`

### Babel Library AI Intelligence (April 2026)

Complete 4-phase AI roadmap implemented for the Babel Library module:

- **Phase 1 — Intelligent Classification**: LLM-powered classification (11 domains, 3 difficulty levels), automatic tagging, sentence-transformer embeddings (384d), and hybrid search (semantic 60% + keyword 40%)
- **Phase 2 — Personalized Recommendations**: User interaction tracking with time-decay, learning profiles, 4-signal recommendation engine (mastery gap, interest, type/difficulty, freshness), and AI-generated learning paths
- **Phase 3 — AI Content Generation**: Single LLM call per resource generates summaries with key points, 3 question types (multiple choice, true/false, open-ended) with interactive show/hide answers, and adaptive learning hints (prerequisites, next steps)
- **Phase 4 — Predictive Intelligence**: Trend analysis with momentum indicators, demand vs supply forecasting, per-user knowledge gap detection, and network expertise distribution — all pure data aggregation, no LLM calls

Backend: `backend/services/babel_intelligence.py`, `babel_predictive.py`, `learning_profile.py`, `recommendation_engine.py`
Routers: `backend/routers/babel_intelligence.py` (13 endpoints), `learning_profile.py` (5 endpoints)
Frontend: `frontend/src/BabelLibrary.jsx` — AI search, recommendations, content panels, predictive dashboard
i18n: 313 keys EN/NO with full parity

### Cybersecurity Module (April 2026)

Full implementation of the 10-tab Cybersecurity platform across 3 sprints:
- **Sprint 1**: Posture & Risk (NIST CSF 2.0 domain scores, risk gauge) + Vulnerabilities (real npm/pip/secret scanning)
- **Sprint 2**: Compliance Tracker (22 controls, 5 frameworks, inline editing) + Secure Coding Coach (10 topics with rich lessons)
- **Sprint 3**: Incident Drills (6 scenarios with step-by-step feedback) + Knowledge Base (8 articles + AI Q&A)
- **Bugfixes**: MongoDB persistence for Agent Security, real vulnerability scanners with graceful fallback

Later additions:
- **Top Cyber Attacks** reference in the Threat Library (curated, source-credited; Nov 2026).
- **Quantum & Post-Quantum (PQC)** tab (Dec 2026): a grounded, honest-corrective briefing on the quantum threat to Bitcoin and the move to post-quantum cryptography (NIST FIPS 203/204/205, NSA CNSA 2.0) — `GET /api/cyber/quantum/briefing`, `frontend/src/cyber/QuantumSecurity.jsx`. Module help: `docs/cybersecurity-help.md` (EN/ES/NO).

Backend: `backend/routers/cybersecurity.py` + `agent_security.py`
Frontend: `frontend/src/cyber/` (12 tabs)

### Automatic Testing and AI Validation

Recent work in this repository has focused on **automatic validation, AI-assisted debugging, and tool-driven testing of LLM workflows**.

**Highlights:**
- **MCP bridge testing**: validation of tools through STDIO ↔ HTTP flows compatible with Postman and MCP-style clients.
- **Debugging workflow**: traces, state inspection, connection troubleshooting, and reproducible diagnostics.
- **AI-assisted iteration**: fast refinement of prompts, strategies, and system behavior through short test/measure loops.
- **Structured docs for humans and agents**: `docs/agents.md`, `docs/llms.txt`, `docs/TESTING.md`.

### MCP Server / Postman (J-messages Analyzer)

The MCP bridge in `backend/mcp_bridge_server.py` translates STDIO ↔ HTTP so Postman can invoke tools such as `analyze_j_melding` and `list_j_meldinger`.

**Documented troubleshooting includes:**
- **Windows `cmd.exe` issues** when Postman starts the bridge process.
- **HTTP fallback testing** via `POST /api/mcp/j-messages/analyze`.
- **PATH verification** for `cmd.exe` on Windows environments.
- **cURL examples** and reproducible request patterns in [docs/POSTMAN_MCP_TESTING.md](docs/POSTMAN_MCP_TESTING.md).

**Test file server**: `python backend/test_mcp_server.py` on port `8888`.

---

## 🧪 Testing

- **Backend**: `pytest` where tests exist.
- **Frontend**: preserve existing component behavior.
- **MCP / API validation**: [docs/MCP_TESTING_GUIDE.md](docs/MCP_TESTING_GUIDE.md), [docs/POSTMAN_MCP_TESTING.md](docs/POSTMAN_MCP_TESTING.md).
- **Project testing docs**: [docs/TESTING.md](docs/TESTING.md).

---

*Workplace Learning With AI — Ignacio Tejera*
