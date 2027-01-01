# Agentic RAG-analysator — Brukerhjelp

**Agentic RAG-analysatoren** er det avanserte nivået av Dokumentanalysatoren: den gjør
**dokumentanalyse med intelligente agenter for dyp resonnering og forankrede svar med
kildehenvisninger**. Der den enkle Dokumentanalysatoren oppsummerer, *henter, resonnerer over
og siterer* Agentic RAG kilden, slik at svarene forblir forankret i dokumentet framfor
improvisert.

> Denne siden er brukerveiledningen. Backend: `/api/agentic-rag/*`.

---

## Hva den gjør

- **Indekser et dokument/datasett** (`/api/agentic-rag/index`) og **still forankrede
  spørsmål** (`/api/agentic-rag/ask`) — svarene kommer tilbake med **kildehenvisninger** til
  passasjene de bygger på.
- **Oppsummer** et dokument (`/api/agentic-rag/summarize`).
- **Lagre analyser** (`/api/agentic-rag/save-analysis`) og gå gjennom dem senere med
  kvalitetsmålinger og kildehenvisninger.
- **Demo for embedding-likhet** — en innebygd cosinus-likhetsdemo over eksempelfraser; du kan
  redigere frasene og vektorene, eller bytte til **ekte embeddinger (server)** for å se
  hvordan gjenfinning faktisk scorer likhet. Den knytter seg til leksjonen "Hvordan LLM-er
  fungerer".
- **Forhåndslastede datasett** — eksempeldatasett du kan laste for å teste gjenfinning og
  embeddinger uten å laste opp noe.

## Agentic RAG Documents

Følgevisningen **Agentic RAG Documents** lar deg **bla i, søke i og administrere de lagrede
analysene dine**, hver med sine kvalitetsmålinger og kildehenvisninger
(`/api/agentic-rag/get-analyses`, `/api/agentic-rag/delete-analysis/{id}`).

---

## Hvor du finner det

Sidemeny → **Dokumentanalysator → Agentic RAG Analyzer** (og **Agentic RAG Documents** for
det lagrede biblioteket).

---

## Ærlige begrensninger

- Svarkvaliteten avhenger av **dokumentet du indekserer** og den **konfigurerte AI-/
  embedding-leverandøren** (se API-konfigurasjon).
- Standard embedding-demoen bruker **lekevektorer** for undervisning; aktiver **ekte
  embeddinger (server)** for et reelt gjenfinningssignal.
- Forankrede svar siterer kilden — **sjekk kildehenvisningene** for alt som er viktig framfor
  å stole på sammendraget alene.
