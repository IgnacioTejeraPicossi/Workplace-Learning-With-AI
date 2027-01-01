# Presentasjonsagent (Presentation Agent) — Brukerhjelp

**Presentasjonsagenten** hjelper deg med å **presentere Workplace Learning With
AI-plattformen**: den genererer et **presentasjonsmanus**, svarer på **publikums spørsmål
(Q&A)**, kjører **live-demoer** av appens funksjoner og agenter, og forteller med
tekst-til-tale. Det er modulen du griper til når du skal vise fram eller "selge inn"
plattformen for andre.

> Denne siden er brukerveiledningen. Den bruker appens strømmende AI og agentkatalogen.

---

## De tre modusene

- **Manus (Script)** — generer et **presentasjonsmanus** for plattformen (eller et valgt
  tema), som du kan fortelle lysbilde for lysbilde.
- **Q&A** — en **publikums-Q&A**-modus: still et spørsmål og få et svar, med kategorifiltre
  og muligheten til å flette inn **live-data** fra appen slik at svarene gjenspeiler den
  faktiske nåtilstanden.
- **Demo** — kjør en **live-demonstrasjon**: velg en **funksjon** eller en **agent**
  (agentlisten kommer fra `/api/agents/catalog`, eventuelt forankret med agentens README) og
  gå gjennom den live.

## Presentasjonskontroller

- **Lysbilder og tempo** — bla gjennom lysbilder med et konfigurerbart
  **sekunder-per-lysbilde**-tempo.
- **Fortellerstemme (TTS)** — nettleserens tekst-til-tale, med valg for mann / kvinne / "min
  stemme" og en velger for grensesnittspråk (engelsk, norsk, spansk, tysk, fransk …).
- **Eksport** — eksporter presentasjonen (f.eks. **PDF**).
- **Live-integrasjon** — vis live plattformdata inne i demoen og Q&A.

---

## Hvor du finner det

Sidemeny → **Hjelp → Presentation Agent**. Velg en modus (Manus, Q&A eller Demo) for å starte.

---

## Ærlige begrensninger

- Manus og svar er **AI-generert** og avhenger av den konfigurerte AI-leverandøren (se
  API-konfigurasjon) — gå gjennom dem før du presenterer.
- **Fortellerstemmen er nettleserens tekst-til-tale** (stemmekloning ble avviklet; se
  Voice Cloning-notatet), så "min stemme" bruker nettleserens tilgjengelige stemmer, ikke en
  klone av din.
- Live-demoer krever at de aktuelle modulene/agentene **kjører og er tilgjengelige** i miljøet
  ditt.
