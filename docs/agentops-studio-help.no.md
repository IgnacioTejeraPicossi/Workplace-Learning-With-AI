# AgentOps Studio — Brukerhjelp

**AgentOps Studio** er plattformens **samlede lab for AI-arbeidsflyter**: et sted for å
**designe, simulere og kjøre intelligente programvarearbeidsflyter**, og for å **bla i
katalogen over alle agentene på plattformen** på ett sted. Det er den operative cockpiten
som står ved siden av de enkelte Item-agentene.

> Denne siden er brukerveiledningen. Backend: `/api/agentops`.

---

## Fanene

- **📚 Agentkatalog (Agent Catalog)** *(standard)* — en enkelt, datadrevet indeks over **alle
  agentene på plattformen**, hver med en kort beskrivelse av hva den gjør. Den genereres fra
  agentenes konfigurasjonsfiler, så nye agenter dukker opp automatisk. Eksempler du finner:
  AI Compliance Agent, AI Productivity Agent, Red Cross Web QA, Enonic Red Cross, Humanizing
  AI, Self-Correcting Loop, Self-Simulating Reality Agent, Andrés the Robot, AI Agent
  Bridge-vertikalene (Sales, Attention, Telco Ops, GRC, Council, Ops Efficiency, ATM V&V), EA
  Second Brain og Agent Security. Bruk den til å oppdage hva hver agent er til for.
- **📊 Oversikt (Overview)** — et dashbord som oppsummerer studioet og aktiviteten.
- **🧪 Prompt Lab** — eksperimenter med prompter og sammenlign utdata før du kobler dem inn i
  en arbeidsflyt.
- **📋 Playbook** — definer og kjør en **flertrinns agent-playbook** (for eksempel
  *Fetch → Extract → Summarize*) som produserer et artefakt, som et ensides Markdown-sammendrag.
- **🔄 Flytkatalog (Flow Catalog)** — gjenbrukbare ende-til-ende **flyter** (for eksempel
  *websøk → uttrekk → LM Studio-rapport*) som du kjører som en enhet.
- **🏃 Kjøringer (Runs)** — **kjøringshistorikken** for playbookene og flytene dine.
- **⚙️ Innstillinger (Settings)** — studiokonfigurasjon.

---

## Hvor du finner det

Sidemeny → **Item-agenter → AgentOps Studio**. Det åpner på **Agentkatalogen** slik at du kan
bla gjennom alle agentene først.

---

## Ærlige begrensninger

- AgentOps Studio **orkestrerer og katalogiserer**; de enkelte agentene den lister har sin
  egen modul og sitt eget virkeområde.
- Noen flyter retter seg mot en **lokal LM Studio**-modell (`localhost:1234`); de trinnene
  krever at den lokale serveren kjører.
- Agentkatalogen gjenspeiler agentene som er konfigurert på plattformen nå — den er et kart,
  ikke en garanti for at hver oppførte agent er fullt klargjort i miljøet ditt.
