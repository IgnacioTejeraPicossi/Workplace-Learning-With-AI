# Prompt Managers — Brukerhjelp

**Prompt Managers** lar deg **lagre, redigere og teste ledetekstene** bak plattformens
agenter — ett ledetekstbibliotek per agent — slik at du kan finjustere hvordan en agent
oppfører seg uten å røre kode.

> Denne siden er brukerveiledningen. Backend: `/api/prompts/*`.

---

## Hva den gjør

- **Ledetekstbibliotek per agent.** Hver agent har sitt eget sett med lagrede ledetekster du
  kan bla gjennom.
- **Full CRUD.** Opprett, les, oppdater og slett ledetekster:
  - `GET /api/prompts/{agent}` — list en agents ledetekster
  - `POST /api/prompts/{agent}` — legg til en ny ledetekst
  - `PUT /api/prompts/{agent}/{prompt_id}` — rediger én
  - `DELETE /api/prompts/{agent}/{prompt_id}` — fjern én
- **Test-forhåndsvisning.** `POST /api/prompts/{agent}/test` kjører en ledetekst slik at du
  kan **se utdataene før du forplikter deg** til den — iterer trygt.

---

## Hvorfor det er nyttig

- Finjuster en agents tone, struktur eller rekkverk på ett sted, og hold **versjoner/
  varianter** side om side.
- Skill **ledetekstinnhold** fra applikasjonslogikk, slik at ikke-utviklere kan forbedre
  agenter.
- Lagringsformatet og CRUD-/testflytene holdes **stabile**, så lagrede ledetekster fortsetter
  å virke på tvers av oppdateringer.

---

## Hvor du finner det

Sidemeny → **Prompt Managers**-området. Velg en agent, åpne ledetekstlisten, rediger eller
legg til en ledetekst, og bruk **Test** for å forhåndsvise resultatet før du lagrer.

---

## Ærlige begrensninger

- En ledetekst endrer bare **den agentens** atferd — det er ikke en global innstilling.
- **Test-forhåndsvisning** viser én kjøring; språkmodeller varierer mellom kjøringer, så
  prøv en ledetekst noen ganger før du stoler på den.
- Å slette en ledetekst er permanent for den agentens bibliotek — behold en kopi av dem du
  kanskje vil ha tilbake.
