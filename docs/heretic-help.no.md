# Heretic — Model Behavior Lab (Brukerhjelp)

**Heretic** er en **laboratorium for modellatferd**: en liten eksperimentbenk som **måler**
om en lokal modell kan gjøres **mindre smiskende og mindre ordrik** — og viser resultatet
som en **A/B-sammenligning**. Det er en Item Agent, en søster av **Humanizing AI**.

> Denne siden er brukerveiledningen. Backend: `/api/heretic/*`.

---

## Hva den gjør (og IKKE gjør)

- **Måler atferd, A/B.** Du setter opp et eksperiment (en modell + en tillatt profil + en
  evalueringssuite), kjører det, og Heretic scorer utdataene for å vise **reduksjonen** i
  smisking og ordrikhet mot en grunnlinje.
- **To moduser:** **🧪 Simulert** (demodata, ingen modell nødvendig) og **🔌 Ekte** — som
  spør din **live LM Studio**-modell på `localhost:1234` og scorer dens *ekte* utdata.
- **Ingen vekter røres** i noen modus. Å produsere en faktisk endret ("ablitert") modell
  ville vært en egen GPU-arbeider — **ikke** kjørt fra dette grensesnittet.
- **🔴 Sikkerhet er utenfor omfang og hardt blokkert.** Heretic retter seg kun mot
  smisking/ordrikhet. Ethvert forsøk på å bruke den til å **fjerne en modells
  sikkerhetsrekkverk avvises av backend (HTTP 400)** — med vilje.

---

## Fanene

- **Overview** — hva hver profil endrer, hovedmetrikken, metoden og QA-matrisen.
- **Experiment** — velg modellen, en tillatt profil og en evalueringssuite; kjør den
  (simulert, eller ekte mot LM Studio).
- **Compare** — A/B-resultatet: kandidat vs. original/variant, oppnådd reduksjon og en
  konsistenssjekk (pluss hvilke tilfeller som fikk modell-/nettverksfeil).
- **History** — dine tidligere eksperimenter (hvert merket REAL eller SIM), lagret på tvers
  av omstarter.

Backend-endepunkter: `GET /health`, `GET /catalog`, `POST /runs`, `GET /runs`,
`GET /runs/{id}`, `POST /runs/{id}/cancel`, `GET /runs/{id}/report`.

---

## Hvor du finner det

Sidemeny → **Item Agents → Heretic**. Start på **Experiment**; velg Simulert for å prøve
det uten oppsett, eller start LM Studios lokale server (`:1234`) og velg **Ekte** for å
score en live modell.

---

## Ærlige begrensninger

- **Simulert modus er demodata** — bare **Ekte**-modus gjenspeiler en faktisk modell.
- **Ekte modus trenger LM Studio** kjørende lokalt på port 1234; uten det kan ikke ekte
  kjøringer score, og tilfeller merkes som feil.
- Heretic **evaluerer**, den leverer ikke en endret modell, og den vil ikke hjelpe med å
  svekke sikkerhetsatferd.
