# Kunnskapskart (Knowledge Map) — Brukerhjelp

**Kunnskapskartet** er en **interaktiv visualisering av læringsreisen din**. Det viser
temaene du lærer som noder på et kart du kan zoome og panorere, grupperer dem i
**kunnskapsklynger**, og legger **mestringsanalyse** og **AI-drevne anbefalinger** oppå, slik
at du ser hvor du er sterk, hvor hullene er, og hva du bør lære videre.

> Denne siden er brukerveiledningen. Backend: `/api/knowledge-map/*`.

---

## Hva den gjør

- **Visuelt kart over temaene dine.** Hvert tema er en node; **nodestørrelsen gjenspeiler
  mestringsnivået ditt** (større = høyere mestring) og **fargen gjenspeiler
  kunnskapsklyngen** den hører til. Du kan **zoome** (kontroller, musehjul eller
  dobbeltklikk for å nullstille), **panorere** (klikk og dra) og **sentrere** på de synlige
  nodene.
- **Kunnskapsklynger.** Temaer grupperes i klynger som *Programmering og utvikling*, *AI og
  maskinlæring*, *Utviklingsverktøy*, *Webteknologier*, *Data og analyse*, *Ledelse og
  styring*, *Forretning og salg*, *Kommunikasjonsferdigheter*, *Konflikthåndtering* og
  *AI-grunnlag*. Hver klynge viser antall temaer og gjennomsnittlig mestring %.
- **Søk og filter.** Søk etter temaer på navn og filtrer på **kategori** og på
  **mestringsnivå** (lav &lt;30%, middels 30–70%, høy &gt;70%), med en levende teller "viser X av
  Y temaer".
- **Nodedetaljer.** Klikk på en node for å se klynge, vanskelighetsgrad og gjeldende
  mestring, samt et fremdriftspanel (fullførte leksjoner, fullførte simuleringer, anbefalt
  neste).

---

## Avansert mestringsanalyse

Et panel med tre faner og et tidsintervall **7d / 30d / 90d**:

- **Oversikt (Overview)** — nøkkelindikatorer: **Gjennomsnittlig mestring**, **Daglig
  læringsrate**, **Læringskonsistens**, samt forbedringen i valgt intervall.
- **Trender (Trends)** — en **tidslinje for mestringsprogresjon** og dine **temaer med mest
  fremgang**.
- **Innsikt (Insights)** — innsikt i klart språk om **konsistens**, **læringshastighet** og
  **smarte anbefalinger** om hva du bør fokusere på.

---

## AI-drevne anbefalinger

- Personlige forslag basert på **læringsvektoren** din og **mestringshullene** dine: en
  Læringsprofil (andel temaer på lav / middels / høy mestring) og en rangert liste med
  **topp anbefalinger** merket HØY / MIDDELS / LAV prioritet.
- Hver anbefaling kan vise en **poengoppdeling**: mestringsprioritet, **vektornærhet**,
  læringskontinuitet og en klyngebonus som til sammen gir sluttpoengsummen.
- **Foreslåtte læringsstier** — ordnede sekvenser av temaer med et estimert antall timer og
  et antall temaer, slik at du kan følge en sammenhengende rute framfor tilfeldige temaer.

---

## Hvor du finner det

Sidemeny → **Kunnskapskart**. Det laster temaene og klyngene dine automatisk; logg inn slik
at det kan laste *din* mestring og dine personlige anbefalinger.

---

## Datakilder / endepunkter

- `GET /api/knowledge-map/topics` — temakatalogen (noder).
- `GET /api/knowledge-map/clusters` — klyngedefinisjonene og fargene.
- `GET /api/knowledge-map/user/{uid}` — mestringspoengene og fremdriften din.
- `GET /api/knowledge-map/recommendations/{userId}` — dine rangerte anbefalinger og stier.
- Valgfrie live websøk bruker `/api/web-search-ai`.

---

## Ærlige begrensninger

- Kartet og analysen er **personlige** — anbefalinger, stier og listen over temaer med
  fremgang blir først meningsfulle **etter at du har fullført noen leksjoner, simuleringer
  og tester**; uten aktivitet ennå viser panelene tomme tilstander.
- Mestring utledes fra den registrerte læringsaktiviteten din i denne appen, ikke fra en
  ekstern sertifisering.
- Nodestørrelse og anbefalingspoeng er **relative signaler** for å styre studiefokus, ikke
  en formell karakter.
