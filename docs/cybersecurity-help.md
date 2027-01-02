# Cybersecurity — Help

The **Cybersecurity** module is a learning-and-management workbench for security:
threats, controls, vulnerabilities, compliance, incident drills and a grounded
knowledge base. You'll find it in the sidebar under **Cybersecurity**.

Everything is **educational, vendor-neutral and grounded** — content is curated,
paraphrased and source-credited, and the panels keep working offline (static seed
data) when no live model is available.

## The tabs

- **📊 Dashboard** — the security risk score, posture KPIs and recent vulnerabilities; a "Run Scans" action.
- **🤖 Agent Security** — risks specific to AI agents and tool use.
- **🛡️ Threat Library** — the CIA-triad threat catalog plus the curated **Top Cyber Attacks** reference (how each attack works and how to defend).
- **⚛️ Quantum & PQC** — the quantum / post-quantum briefing (see below).
- **🧰 Tools & Frameworks** — security tooling and the frameworks behind the controls.
- **📈 Posture & Risk** — NIST CSF 2.0 domain scores and posture over time.
- **🔍 Vulnerabilities** — scan results (npm-audit, pip-audit, secret-scan) with severities.
- **👨‍🏫 Secure Coding Coach** — short, practical secure-coding micro-lessons.
- **📋 Compliance Tracker** — control status across NIST CSF, ISO 27001, CIS and OWASP (editable, persisted).
- **🚨 Incident Drills** — step-by-step tabletop scenarios with best-practice feedback.
- **📚 Knowledge** — a searchable cybersecurity knowledge base.
- **🛰️ Threat Intel (live)** — a fresh, cited "AI + Internet" pull of recent threat news.

## ⚛️ Quantum & Post-Quantum (the new tab)

Added December 2026 after the market's "quantum breaks Bitcoin" scare. The tab is
deliberately **honest-corrective**: it tells the real story *and* debunks the myths,
grounded in a web-research pass with every claim source-credited.

**The bottom line it opens with:** the market fear is real; an imminent technical
break is not. No quantum computer can break Bitcoin or mainstream encryption today,
and AI is a research accelerator — not a decryption engine. But the qubit estimates
keep falling, "harvest-now, decrypt-later" is a genuine risk, and migrating to the
NIST/NSA post-quantum standards is the rational response. Treat it as a
**crypto-agility deadline, not a doomsday**.

What the tab covers:

- **The December 2026 market event** (dated, cited): Bitcoin hit a ~2-year low amid
  quantum-computing fears; ~$200 billion was wiped from the crypto market in a day.
  The trigger was *fear*, not a demonstrated break — an NSA advisory urging faster
  post-quantum migration (Dec 2), Anthropic's disclosure of a **theoretical** weakness
  in post-quantum math found with unreleased AI models (Dec 1, "no immediate real-world
  threat"), and broader tech-sector warnings.
- **The three different "256-bits"** — the core correction. The headline conflates
  three very different things:
  - **ECC-256 / secp256k1** (asymmetric; Bitcoin's *signatures*) — the real exposure,
    broken by **Shor's algorithm** on a large fault-tolerant quantum computer.
  - **AES-256** (symmetric encryption) — **safe**; Grover's algorithm only halves it to
    ~128-bit security.
  - **SHA-256** (hashing / Bitcoin mining) — **safe**; only a minor quadratic speedup.
- **Myth vs. reality** — e.g. "AI can already decrypt 256-bit keys" (no — LLMs don't
  brute-force keys; the real finding was theoretical and about the *replacement*
  algorithms), and "post-quantum just means keys longer than ~380 bits" (no — it's
  *different math*: lattice-based ML-KEM/ML-DSA and hash-based SLH-DSA, paired with
  AES-256 and SHA-384/512 in NSA CNSA 2.0).
- **Bitcoin's specific exposure** — spending reveals your public key permanently;
  ~6–6.4 million BTC (~30% of supply) sit in address types with exposed public keys.
  No quantum computer can do this today; proposals such as **BIP-361** would phase out
  the vulnerable signatures.
- **The fix** — the post-quantum standards: **NIST FIPS 203 (ML-KEM)**, **204 (ML-DSA)**,
  **205 (SLH-DSA)**, and **NSA CNSA 2.0** (ML-KEM + ML-DSA + AES-256 + SHA-384/512), whose
  first procurement gate for national-security systems is **2027**.
- **A live panel** — a fresh "AI + Internet" pull of the latest quantum/PQC news, since
  this field moves fast.

**Where the data comes from:** the briefing is served by the backend
(`GET /api/cyber/quantum/briefing`) as static, source-credited seed, so it works
offline; the live panel uses the shared web-search service. Market figures vary by
source — they're labelled as such and should be checked against major financial data
providers before you rely on them.

## 🤖 ARTEX — agentic-AI attacks (Threat Library + Knowledge)

Added January 2027 after the **FBI FLASH advisory (FLASH-20261113-001, Nov 2026)** warned
that threat actors have weaponized **ARTEX**. It appears in two places: a **Top Cyber
Attacks** card (class *AI / Agentic*, severity Critical) in the **Threat Library**, and a
full **Knowledge** article, *"ARTEX: Defending Against Agentic-AI Attacks"* (category
*threats*). Content is paraphrased and source-credited (FBI, Microsoft, CrowdStrike, Sophos,
Illumio).

**What ARTEX is:** an open-source **agentic-AI offensive / pentest framework** — *not* a
malware family. The AI agent runs on the attacker's own infrastructure and drives the
intrusion, **delivering** malware (e.g. a remote-access trojan) along the way. It automates
the full kill chain — reconnaissance → exploitation → privilege escalation — at **machine
speed**, with some intrusions reaching privileged access in **under three hours**. It has
been weaponized since ~August 2026 against finance, healthcare, government, technology and
defense targets.

**Key honest point (Microsoft):** ARTEX introduces **no new attack techniques** — it runs
*known* ones faster and more relentlessly. So the fundamentals still work; they just have to
be **automated**, because you can't out-type a machine.

**How to defend (what the module recommends):**

- **Shrink and inventory the external attack surface now** (the FBI's top recommendation);
  restrict admin / cloud / backup interfaces to trusted networks.
- **Rate-limit high-impact APIs** and **return generic errors** — no stack traces, SQL
  errors or internal paths to unauthenticated users (they feed the agent's recon).
- **Least privilege + protect credentials and app secrets**; alert on credential additions
  and anomalous app-only activity.
- **Detect on behavior, not just signatures** — rapid bursts of varied requests and
  machine-speed progression between stages; use decoys / honeytokens for early warning (the
  FBI's IP/domain indicators are historical — corroborate before blocking).
- **Contain at machine speed** with automated EDR/XDR isolation, preserving evidence first.
- **Run regular red-team exercises** to test that detection and auto-containment actually
  fire under machine-speed pressure.

**One-line takeaway:** ARTEX weaponizes *known* techniques at machine speed — defense =
reduce exposure, harden APIs, protect credentials, detect on behavior, and automate
containment.

## Asking the AI Study Companion

You can also ask the app's help assistant (AI Study Companion) questions like
"what is the quantum threat to Bitcoin?" or "is AES-256 quantum-safe?" — it answers
grounded in this help document.

## Languages & configuration

The module's UI follows the app language (English, Spanish, Norwegian). The tab labels
are translated; the briefing content is served in English as the source of truth. No
separate key is needed — it uses the app's shared configuration (API Config).
