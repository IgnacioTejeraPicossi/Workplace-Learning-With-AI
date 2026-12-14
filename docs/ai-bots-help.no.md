# AI Bots — Brukerhjelp (Nora AI)

**AI Bots** er en gruppe i sidemenyen (rett under *Andrés the Robot*) som huser frittstående
**eksterne** AI-bots du kobler deg til, samtaler med, og — i fremtiden — bygger tester og
apper mot API-ene deres. Den er bevisst atskilt fra enhver enkelt agent slik at nye bots kan
legges til etter hvert som de dukker opp. Den første boten er **Nora AI**.

> Denne siden er brukerveiledningen. For utvikleroppskriften på å legge til en ny bot, se
> [docs/ai-bots-add-a-bot.md](docs/ai-bots-add-a-bot.md).

---

## Hva er Nora AI?

**Nora** er en persona fra **Nuance Labs** (en AI-oppstart i Seattle), ikke et laboratorium
i seg selv. Den kjører på **Nuplex 1.0**, en *full-duplex* audiovisuell modell: den lytter
og snakker samtidig og svarer med **ansikt og stemme** i sanntid, så du kan avbryte eller
bytte tema midt i en setning. Nora ble avduket **17. nov 2026**; den tidligere personaen
**Emma** ble lansert 9. nov 2026.

Rapportert, og verdt å vite før du stoler på den:

- Den er en **Research Preview** — tidlig beta; ruter/atferd kan endres.
- **Kun engelsk** og **kun voksne** foreløpig; **nettleserbasert** (app.nuancelabs.ai).
- Du kan chatte fra nettleseren **uten konto**; en **gratis registrering** låser opp
  ubegrensede samtaler, lagrede opptak og **tilgang til utvikler-API-et**.

Åpne panelet **ℹ️ About Nora AI & Nuance Labs** inne i modulen for full, kildebelagt
bakgrunn (selskap, teknologi, personaer, mottakelse og kildelisten).

---

## Hvordan modulen vår virker — et veiledet relé

Vi koblet **ikke** opp en blind autonom A2A-chat (Nora er en video-avatar med påkrevd
registrering og ingen offentlige legitimasjoner her). I stedet er modulen en **veiledet
relé-copilot**:

1. **Andrés skriver utkast** til neste tur med sin egen stemme.
2. **Du godkjenner, redigerer og videresender** det til den ekte Nora (i nettleseren din).
3. **Du limer inn Noras svar tilbake** — eller en tydelig merket **simulert Nora** svarer så
   du kan øve offline.
4. Du kan **huske** nyttige utvekslinger og **lukke** en dialog.

Backend: `/api/andres/nora/*` (samlingen `andres_nora_dialogues`). Ingen legitimasjoner
lagres, og ingenting sendes til Nuance Labs automatisk — **du** er alltid med i løkken.

---

## Live avatar-modus (beta)

Modulen har **to moduser**, byttet øverst:

- **🤝 Veiledet relé** (standard) — den lim-inn-baserte copiloten beskrevet over; ingenting
  forlater denne appen automatisk.
- **🎭 Live avatar (beta)** — en **sanntidssamtale** med Noras ansikt og stemme over WebRTC,
  med Nuance Live-API-et. Backend-en din lager et kortlivet økt-token med den hemmelige
  `NORA_API_KEY` (nøkkelen når aldri nettleseren). **Kun demo-/testinnhold.** Hver samtale
  **bruker kreditter** mens den kjører (~10/dag på beta-planen, én om gangen); en
  **auto-stopp-grense** og et **kredittpanel** hjelper deg å ikke bruke for mye. Nora kan
  bruke fire verktøy — **slå opp i plattformens egne dokumenter**, **live nettsøk**, **AGI
  Progress Tracker** og **vise et kort** på skjermen din — og hver samtale lagres i en
  **øvingslogg** du kan gjennomgå eller slette (å gjennomgå koster ingen kreditter).

### 🔐 Hva lagres og hva sendes? (transparenspanelet i modulen)

Live-modus viser et **"Hva lagres og hva sendes?"**-panel; her er det i sin helhet:

- **🟢 Beholdes på denne plattformen (kun tekst).** Øvingsloggen lagrer **kun tekst**: Noras
  transkripsjon, ledeteksten din, hvilke verktøy hun brukte, om kameraet var på (et ja/nei-
  flagg) og tidspunktene. **Ingen lyd, ingen video, ingen bilder.** Det ligger i denne
  appens database (`nora_live_sessions`) under din konto, og du kan slette hver oppføring.
- **🔴 Sendes til Nuance Labs (deres servere).** For å generere avataren strømmes
  **mikrofonlyden din — og kameravideoen din hvis kameraet er på — live til Nuance Labs**
  (avataren kjører i deres sky, ikke på din PC). Ifølge utviklervilkårene deres kan dette
  (**stemmen din, og ansiktet ditt når kameraet er på**) **beholdes og brukes til å trene
  modellene deres**. Å slå av kameraet fjerner **ansiktet** ditt, men **stemmen sendes
  fortsatt**. For **null biometrisk eksponering**, bruk **Veiledet relé** (tekst)-modus i
  stedet.

### Kan jeg bruke mitt eget ansikt eller stemme?

**Nei — ikke med dagens API** (bekreftet mot Nuances live-dokumenter, des 2026):

- **Eget ansikt:** FAQ-en deres svarer *"Can I use my own avatar?"* med **"Not currently."**
  Ansiktssettet er fastlåst til de tre innebygde karakterene (**Sam**, **Sonia**, **Mira**).
- **Egen stemme:** *"Can I bring my own voice?"* → **"Not currently."** At "Sonia har sin
  egen stemme" betyr bare en distinkt **innebygd** stemme (Sam og Mira deler én), **ikke**
  at du kan levere din. `persona_id` velger bare hvilken av de tre som brukes.
- **Kloning** av *din* stemme er en egen WLWAI-funksjon (**Voicebox**, i Språkagentene) og
  **kan ikke** injiseres i Nuance-avataren — de er atskilte opplevelser.

### Hvorfor Nora har et dokument-verktøy og live nettsøk

Noras avatar kjører i Nuances sky, men modellen bak den har **ingen egen live
internettilgang** — den svarer ut fra sin **trente kunnskap** (en fast grense, ikke
offentliggjort) pluss ledeteksten din. Nuances egne dokumenter bekrefter dette: de eneste
innebygde verktøyene er `stay_quiet`, `end_call` og `call_time`, nettsøk er oppført som
*"bring your own,"* og med verktøy av svarer personaen *"only from its prompt, what it knows
and its built-in tools."* Så for å svare om **aktuelle hendelser** eller om **denne
plattformen** må appen gi henne et verktøy som dens egen backend besvarer:

- **WLWAI-dokumentoppslag** (`wlwai_knowledge`) → søker i plattformens hjelpekorpus (RAG),
  så hun siterer dine ekte moduler i stedet for å gjette.
- **Live nettsøk** (`web_search`) → kjører et ekte DuckDuckGo-søk på backend-en vår
  (`/api/web-search-ai`) og gir tilbake et kildebelagt svar, som gir henne **fakta etter
  kunnskapsgrensen / i sanntid** som den trente modellen ikke kan kjenne.

"I skyen" betyr bare *hvor hun kjører*, ikke at hun surfer på nettet. Disse verktøyene er
nettopp Nuances tiltenkte **"bring in knowledge"**-mønster — og de er det som gjør henne
virkelig nyttig her.

---

## Hvilken LLM bruker Nora?

**Ikke offentliggjort.** Nuance Labs har ikke publisert grunnspråkmodellen bak Nuplex — kun
det audiovisuelle laget er beskrevet. Spurt direkte i samtale (Opus? GPT? Grok? Fable?) sier
Nora at den **ikke vet** hvilken modell den bruker; den beskriver seg selv som "det hele som
snakker", med modellen abstrahert bort (førstehånds test, des 2026).

Fordi den underliggende modellen ikke er offentliggjort, **plasseres ikke Nora på AGI
Progress Tracker** — det er ingenting å score, og den måler en *annen akse* (audiovisuell
tilstedeværelse i sanntid, ikke kognitiv bredde). Se **"Different axis"**-notatet på AGI
Progress Tracker for hele resonnementet.

---

## ℹ️ Om Nora AI og Nuance Labs (bakgrunnspanel)

Modulen viser også et sammenleggbart panel **«Om Nora AI og Nuance Labs»**. Det er
**bakgrunn hentet fra offentlig dekning** (ifølge rapporter; varierende pålitelighet) —
**kun informativt, ikke en påstand fra denne appen** — parafrasert og kreditert kildene. Kort
oppsummert:

- **Selskapet:** en KI-oppstart med base i Seattle, ifølge rapporter grunnlagt tidlig i 2025,
  som bygger audiovisuelle fundamentmodeller for ansikt-til-ansikt-samtale.
- **Teknologien — Nuplex 1.0:** en *«full-duplex»*-modell (lytter og snakker samtidig, svarer
  med ansikt i tillegg til stemme); et utvikler-API er i beta.
- **Emma og Nora:** to personaer — Emma (9. nov. 2026) og Nora (17. nov. 2026); nettleserbasert,
  og ifølge rapporter **kun for voksne og kun på engelsk**.
- **Modell og mottakelse:** base-LLM-en er ikke offentliggjort (se over); Nora ble viral på
  TikTok og utløste debatt om personvern og «nifs» realisme.

Panelet (punkter, ansvarsfraskrivelse og ℹ️-notatet om «Nora AI Pro») er tilgjengelig på
**engelsk, spansk og norsk**; kildelenkene vises som de er.

---

## Vurderer du API-et? En due-diligence-sjekkliste

Å registrere seg **gratis for å utforske** er lav risiko. Før du **bygger noe inn i WLWAI
med ekte brukerdata**, bekreft dette (tredjepartsrapporter — verifiser på det offisielle
nettstedet):

- **Priser / kvoter** — ingen offentlig prisliste; målt via kreditter + samtidighet,
  avslørt etter registrering.
- **⚠️ Data- og treningsvilkår** — en gjennomgang hevder at vilkårene gir lisens til å
  **trene på innholdet ditt**, med et uklart fravalg. Verifiser før du sender noe
  bruker-lyd/-video.
- **Egendefinerte personaer** — betaen tilbyr kun **standard**-personaer (Sam/Sonia/Mira);
  live-dokumentene bekrefter at du **ikke kan** bruke ditt eget ansikt eller stemme ("Not
  currently"). Se *"Kan jeg bruke mitt eget ansikt eller stemme?"* over.
- **Vannmerke** — API-videoen bærer visstnok et synlig vannmerke.
- **Kun engelsk** — begrenser bruken for de ikke-engelske Språkagentene.

**Nøkkelbegrensning:** API-et er et hostet **avatar + persona**-produkt, ikke en generell
LLM — du bygger inn *deres* modell, du styrer den ikke med dine egne agenters logikk.
Behandle den som et påbygd samtalelag, ikke en hjerne du kontrollerer.

**Hvis du bestemmer deg for å integrere:** modulen er klar. Sett botens `apiStatus` til
`available` i `frontend/src/ai-bots/botsRegistry.js`, og oppgi nøkkelen via miljøvariabelen
**`NORA_API_KEY`** (aldri committet til git).

> **Vilkår gjennomgått (2026-12-11):** vi leste Nuance Labs' Developer Agreement, AUP og
> Privacy Policy. Nøkkelpunkt: å bruke API-et gir Nuance en **evigvarende, ugjenkallelig
> lisens til å trene på innholdet ditt — inkludert ansikter og stemmer**. Beslutning:
> akseptert for **demoer kun med testinnhold; ingen ekte brukerdata**. Full analyse:
> [docs/nora-api-due-diligence.md](docs/nora-api-due-diligence.md).

---

## Hvor du finner det

Sidemeny → **AI Bots → Nora AI**. **ℹ️ About**-panelet bærer den kildebelagte bakgrunnen;
dialogområdet under kjører det veiledede reléet.
