# Learning Repository (Læringsrepositorium) — Brukerhjelp

**Learning Repository** gjør repositoriene du har analysert (med Repository Analyzer) om til
**strukturert læringsmateriale**: det bygger **studiemoduler**, **genererer quizer** og
sporer **læringsfremdriften** din — slik at en kodebaseanalyse blir noe du faktisk kan
studere og bli testet på.

> Denne siden er brukerveiledningen. Det er "lærings"-følget til Repository Analyzer. Backend:
> `/api/create-learning-module`, `/api/generate-quiz`, `/api/learning-modules`,
> `/api/saved-analyses`.

---

## Hva den gjør

- **Gjør analyse → studiemodul.** Ta en lagret repositorieanalyse og **lag en omfattende
  læringsmodul** fra den (`/api/create-learning-module`).
- **Generer quizer.** Lag en **quiz** fra materialet for å teste forståelsen din
  (`/api/generate-quiz`).
- **Spor fremdrift.** Læringsmodulene dine lagres (`/api/learning-modules`), og fremdriften
  din gjennom dem spores.
- **Administrer materialet.** Bla i lagrede analyser (`/api/saved-analyses`), se Cursor-AI-
  dokumenter (`/api/cursor-ai-docs`), og rydd opp i eller slett gamle elementer.

---

## Hvor du finner det

Sidemeny → **Repository Analyzer → Learning Repository**. Du får mest ut av det etter at du
har analysert minst ett repositorium, siden det bygger moduler fra disse analysene.

---

## Ærlige begrensninger

- Det avhenger av **eksisterende repositorieanalyser** — uten noe analysert ennå finnes det
  ikke kildemateriale å gjøre om til moduler.
- Studiemoduler og quizer er **AI-generert** og avhenger av den konfigurerte AI-leverandøren
  (se API-konfigurasjon); gå gjennom dem før du stoler på dem.
