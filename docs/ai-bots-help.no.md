# AI Bots — Brukerhjelp (Nora AI)

**AI Bots** er en sidemeny-gruppe (rett under *Andrés the Robot*) som huser frittstående
**eksterne** AI-boter du snakker med og — i framtiden — bygger tester og apper mot deres
API-er. Den er bevisst skilt fra enhver enkelt agent, slik at nye boter kan legges til
etter hvert som de dukker opp. Den første boten er **Nora AI**.

> Denne siden er brukerveiledningen. For utvikler-oppskriften på hvordan du legger til en
> ny bot, se [docs/ai-bots-add-a-bot.md](docs/ai-bots-add-a-bot.md).

---

## Hva er Nora AI?

**Nora** er en persona fra **Nuance Labs** (en AI-oppstart i Seattle), ikke et laboratorium
i seg selv. Den kjører på **Nuplex 1.0**, en *full-duplex* audiovisuell modell: den lytter
og snakker samtidig og svarer med **ansikt og stemme** i sanntid, så du kan avbryte eller
skifte tema midt i en setning. Nora ble presentert **17. nov. 2026**; den tidligere
personaen **Emma** ble lansert 9. nov. 2026.

Ifølge rapporter, og verdt å vite før du stoler på den:

- Den er en **Research Preview** (forskningsforhåndsvisning) — tidlig beta; ruter/atferd
  kan endres.
- **Kun engelsk** og **kun for voksne** foreløpig; **nettleserbasert** (app.nuancelabs.ai).
- Du kan chatte fra nettleseren **uten konto**; en **gratis registrering** låser opp
  ubegrensede samtaler, lagrede opptak og **tilgang til utvikler-API-et**.

Åpne panelet **ℹ️ Om Nora AI & Nuance Labs** inne i modulen for den fullstendige,
kildebelagte bakgrunnen (selskap, teknologi, personaer, mottakelse og kildelisten).

---

## Hvordan modulen vår fungerer — et overvåket relé

Vi koblet **ikke** opp en blind autonom A2A-chat (Nora er en registreringsstyrt
videoavatar uten offentlige legitimasjoner her). I stedet er modulen et **overvåket
relé-copilot**:

1. **Andrés utformer** neste tur med sin egen stemme.
2. **Du godkjenner, redigerer og videresender** meldingen til den ekte Nora (i nettleseren
   din).
3. **Du limer inn Noras svar tilbake** — eller en tydelig merket **simulert Nora** svarer,
   så du kan øve offline.
4. Du kan **huske** nyttige utvekslinger og **lukke** en dialog.

Backend: `/api/andres/nora/*` (samling `andres_nora_dialogues`). Ingen legitimasjon lagres,
og ingenting sendes til Nuance Labs automatisk — **du** er alltid med i løkka.

---

## Hvilken LLM bruker Nora?

**Ikke oppgitt.** Nuance Labs har ikke publisert språkmodellen bak Nuplex — bare det
audiovisuelle laget beskrives. Spurt direkte i samtale (Opus? GPT? Grok? Fable?) sier Nora
at den **ikke vet** hvilken modell den bruker; den beskriver seg selv som "the whole thing
talking" (alt som snakker til deg), med modellen abstrahert bort (førstehåndstest, des.
2026).

Fordi den underliggende modellen ikke er oppgitt, er **Nora ikke plassert på AGI Progress
Tracker** — det er ingenting å skåre, og den måler dessuten en *annen akse* (audiovisuelt
sanntidsnærvær, ikke kognitiv bredde). Se **"annen akse"**-notatet på AGI Progress Tracker
for hele resonnementet.

---

## Vurderer du API-et? En due-diligence-sjekkliste

Å registrere seg **gratis for å utforske** er lav risiko. Før du **bygger noe inn i WLWAI
med ekte brukerdata**, bekreft følgende (tredjepartsrapporter — verifiser på det offisielle
nettstedet):

- **Priser / kvoter** — ingen offentlig prisliste; måles via kreditter + samtidighet,
  oppgitt etter registrering.
- **⚠️ Data- og treningsvilkår** — en anmeldelse hevder at vilkårene gir lisens til å
  **trene på innholdet ditt**, med et uklart opt-out. Verifiser før du sender noen
  bruker-lyd/-video.
- **Egendefinerte personaer** — betaen tilbyr **standard** personaer (Emma/Nora); et
  egendefinert ansikt krever en direkte avtale + den virkelige personens uttrykkelige
  tillatelse.
- **Vannmerke** — API-video har ifølge rapporter et synlig vannmerke.
- **Kun engelsk** — begrenser bruk for de ikke-engelske Language Agents.

**Viktig begrensning:** API-et er et vertsbasert **avatar + persona**-produkt, ikke en
generell LLM — du bygger inn *deres* modell, du styrer den ikke med dine egne agenters
logikk. Behandle det som et samtale-tillegg, ikke en hjerne du kontrollerer.

**Hvis du bestemmer deg for å integrere:** modulen er klar. Sett botens `apiStatus` til
`available` i `frontend/src/ai-bots/botsRegistry.js`, og oppgi nøkkelen via miljøvariabelen
**`NORA_API_KEY`** (aldri i git).

> **Vilkår gjennomgått (11. des. 2026):** vi leste Nuance Labs' Developer Agreement, AUP og
> Privacy Policy. Nøkkelpunkt: bruk av API-et gir Nuance en **evigvarende, ugjenkallelig
> lisens til å trene på innholdet ditt — inkludert ansikter og stemmer**. Beslutning:
> akseptert for **demoer med testinnhold; ingen ekte brukerdata**. Full analyse:
> [docs/nora-api-due-diligence.md](docs/nora-api-due-diligence.md).

---

## Hvor du finner det

Sidemeny → **AI Bots → Nora AI**. **ℹ️ Om**-panelet bærer den kildebelagte bakgrunnen;
dialogområdet under kjører det overvåkede reléet.
