# Learning Document Library (Læringsdokumentbibliotek) — Brukerhjelp

**Learning Document Library** er der du **får tilgang til og administrerer dokumentene du har
analysert** med Dokumentanalysatoren. Det er den lagrede bibliotekvisningen: **søk, filtrer
og organiser** de analyserte dokumentene dine så du kan komme tilbake til dem som
studiemateriale.

> Denne siden er brukerveiledningen. Det er "lærings"-følget til Dokumentanalysatoren.
> Backend: `/api/document-analyzer/get-saved-analyses`,
> `/api/document-analyzer/delete-analysis/{id}`.

---

## Hva den gjør

- **Bla i de lagrede analysene dine** — hvert dokument du har kjørt gjennom
  Dokumentanalysatoren, lagret på kontoen din (`/api/document-analyzer/get-saved-analyses`).
- **Søk og filtrer** i biblioteket for å finne et bestemt dokument eller tema.
- **Organiser og rydd opp** — gå tilbake til en analyse eller slett dem du ikke lenger
  trenger (`/api/document-analyzer/delete-analysis/{id}`).

Den hører sammen med **Documents Analyzer** (som produserer analysene) og visningen **Agentic
RAG Documents** (som administrerer de mer avanserte, siterte RAG-analysene).

---

## Hvor du finner det

Sidemeny → **Dokumentanalysator → Learning Document**. Det fylles opp etter hvert som du
analyserer dokumenter.

---

## Ærlige begrensninger

- Det er et **bibliotek over det du allerede har analysert** — hvis du ikke har analysert
  noen dokumenter ennå, vil det være tomt.
- Lagrede analyser lagres på kontoen din, så du må være **innlogget** for å se ditt eget
  bibliotek.
