# Security Center — User Help

The **Security Center** is the app's own **privacy & security** panel: it shows what data
the platform holds about you, lets you control it, and explains how the app is secured. It
is about *your* data in this app — not a scanner of other systems.

> This page is the user-facing guide. It is a frontend module (`frontend/src/security/`).

---

## The sections

- **🖥️ Local Installation** — how to run the platform **locally / self-hosted**, so your
  data stays on your own machine.
- **🗑️ Automatic Data Deletion** — set data to be **deleted automatically** after a period,
  so nothing lingers longer than you want.
- **📊 Your Data** — a clear view of **what the app stores about you**, so there are no
  surprises.
- **🛡️ Data Anonymization** — **mask or strip personal details** (names, emails, phone
  numbers, IDs, etc.) from text before it is processed or shared.
- **🔒 Security Information** — how the app protects data (the security measures actually in
  place).
- **📡 Real-Time Monitoring** — a live view of security-relevant activity.

---

## What it is honest about

The Security Center is written to be **truthful about what is and isn't in place**: it
describes the **real** protections the app uses and does **not** claim formal external
certifications it doesn't hold. The goal is transparency and user control, not marketing.

> Known rough edge: the anonymizer's phone-number rule can be greedy and occasionally
> mislabels other identifiers (card/SSN/IP) as a phone number — flagged for refinement.

---

## Where to find it

Sidebar → **Security Center**. Start with **Your Data** to see what's stored, then use
**Data Anonymization** before sharing text, and **Automatic Data Deletion** to set a
retention window.

---

## Honest limitations

- It governs **this app's** data and settings — it is not a general-purpose security
  scanner for other systems (that is the separate **Cybersecurity** learning module).
- The **anonymizer is rule-based** (pattern matching), so review its output on sensitive
  text rather than trusting it blindly.
