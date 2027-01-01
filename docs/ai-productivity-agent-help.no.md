# AI-produktivitetsagent (AI Productivity Agent) — Brukerhjelp

**AI-produktivitetsagenten** gjør en **research-brief eller konkurrentanalyse om til et sett
med handlingsrettede teamoppgaver**, og kan **sende** disse oppgavene til verktøyene dine
(Jira, Slack, Sheets) via en n8n / OutSystems-utførelsesagent. Det er en Item-agent som er
fokusert på å tette gapet mellom "vi har undersøkt dette" og "arbeidet er nå fordelt".

> Denne siden er brukerveiledningen. Backend: `/api/productivity/*`.

---

## Hva den gjør

1. **Research-input.** Lim inn en research-brief, eller oppgi en URL og la agenten analysere
   den (`POST /api/productivity/analyze-url`). Den kan også hente fra lagrede
   Agentic-RAG-analyser.
2. **Generer oppgaver.** Fra den inputen produserer den **flere prioriterte oppgaver** (f.eks.
   "Gå gjennom og prioriter funn", med detaljer og en foreslått ansvarlig).
3. **Utsendelse (utførelse).** Panelet **Send til n8n/OutSystems-agent**
   (`POST /api/productivity/dispatch`) sender oppgavene ut til **Jira** (som saker), **Slack**
   (som meldinger) og **Sheets**, slik at researchen blir til reelt, sporbart arbeid med
   bedriftsklasse utførelse.

Den er produktivitetssøskenet til **AI Compliance Agent** (som gjør en *policy* om til
risikoer og utfører via OutSystems); denne gjør *research* om til *oppgaver*.

---

## Hvor du finner det

Sidemeny → **Item-agenter → AI Productivity Agent**. Oppgi en brief eller en URL, se gjennom
de genererte oppgavene, og bruk utsendelsespanelet for å sende dem til verktøyene dine.

---

## Ærlige begrensninger

- **Utsendelse krever at integrasjonene er konfigurert.** Sending til Jira / Slack / Sheets
  går via n8n / OutSystems-agenten; uten disse destinasjonene konfigurert kan du generere
  oppgaver, men ikke utføre dem.
- Genererte oppgaver er **AI-forslag** — gå gjennom og juster ansvarlige og prioriteringer
  før utsendelse.
- Kvaliteten på URL-analysen avhenger av siden og den konfigurerte AI-leverandøren.
