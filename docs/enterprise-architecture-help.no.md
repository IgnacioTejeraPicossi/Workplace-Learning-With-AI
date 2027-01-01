# Virksomhetsarkitektur (Enterprise Architecture) — Brukerhjelp

**Virksomhetsarkitektur (EA)**-modulen lar deg **modellere, analysere og transformere
IT-landskapet ditt** — forretningsevner, applikasjoner og prosesser — med
**prosesskontroll**, et risiko-**heatmap** og **konsekvensanalyse**. Det er modulen for
strukturert modellering (atskilt fra *EA Second Brain*, som er en kontinuerlig AI-vokter over
en EA-portefølje).

> Denne siden er brukerveiledningen. Backend: `/api/ea/*`.

---

## Kjerneentitetene

- **Forretningsevner (Business Capabilities)** — hva virksomheten er i stand til å gjøre.
- **Applikasjoner** — systemene i landskapet ditt.
- **Prosesser** — hvordan arbeidet flyter, med en statuslivssyklus (Utkast osv.).

Oversikten viser antall for hver pluss **høyrisiko-elementer**, hurtighandlinger (Opprett
prosess, Legg til applikasjon, Definer evne, **Initialiser demodata**) og nylige elementer.

## Fanene

- **Oversikt (Overview)** — dashbord med nøkkeltall og hurtighandlinger.
- **Prosesser** — opprett og administrer prosesser (filtrer på status).
- **Applikasjoner** — applikasjonskatalogen.
- **Evner (Capabilities)** — katalogen over forretningsevner.
- **Heatmap** — et visuelt risiko/deknings-heatmap over landskapet.
- **Konsekvensanalyse (Impact Analysis)** — spor hvordan en endring i ett element påvirker de
  andre.
- **AI-risikoanalyse (AI Risk Analysis)** — AI-støttet risikovurdering over arkitekturen (se
  veiledningen for AI-risikoanalyse).
- **Prosessdesigner (Process Designer)** — design en prosess visuelt.
- **Katalogbehandler (Catalog Manager)** — administrer de underliggende katalogene (evner,
  applikasjoner, prosesser).

---

## Hvor du finner det

Sidemeny → **Virksomhetsarkitektur** (EA Dashboard, Process Designer, Catalog Manager). Ny
her? Bruk **Initialiser demodata** på Oversikten for å fylle et eksempel-landskap du kan
utforske.

---

## Ærlige begrensninger

- Modellen er **bare så komplett som dataene du legger inn** (eller demodataene du laster) —
  konsekvensanalysen og heatmapet gjenspeiler det som finnes i katalogene.
- **AI-risikoanalyse** avhenger av den konfigurerte AI-leverandøren (se API-konfigurasjon).
- Dette er modelleringsbenken; for en kontinuerlig, porteføljebevisst AI-vokter bruk **EA
  Second Brain** i stedet.
