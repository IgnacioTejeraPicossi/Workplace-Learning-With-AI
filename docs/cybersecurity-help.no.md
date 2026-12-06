# Cybersecurity — Hjelp

**Cybersecurity**-modulen er en lærings- og styringsarbeidsbenk for sikkerhet: trusler,
kontroller, sårbarheter, etterlevelse, hendelsesøvelser og en forankret kunnskapsbase.
Du finner den i sidemenyen under **Cybersecurity**.

Alt er **pedagogisk, leverandørnøytralt og forankret** — innholdet er kuratert,
parafrasert og kildebelagt, og panelene fungerer fortsatt frakoblet (statiske seed-data)
når ingen live-modell er tilgjengelig.

## Fanene

- **📊 Dashboard** — risikoscoren, postur-KPI-er og nylige sårbarheter; en «Run Scans»-handling.
- **🤖 Agent Security** — risikoer spesifikke for KI-agenter og verktøybruk.
- **🛡️ Threat Library** — trusselkatalogen (CIA-triaden) pluss den kuraterte **Top Cyber Attacks**-referansen (hvordan hvert angrep fungerer og hvordan man forsvarer seg).
- **⚛️ Quantum & PQC** — kvante- / post-kvante-orienteringen (se under).
- **🧰 Tools & Frameworks** — sikkerhetsverktøy og rammeverkene bak kontrollene.
- **📈 Posture & Risk** — domenescorer for NIST CSF 2.0 og postur over tid.
- **🔍 Vulnerabilities** — skanneresultater (npm-audit, pip-audit, secret-scan) med alvorlighetsgrader.
- **👨‍🏫 Secure Coding Coach** — korte, praktiske mikroleksjoner om sikker koding.
- **📋 Compliance Tracker** — kontrollstatus på tvers av NIST CSF, ISO 27001, CIS og OWASP (redigerbar, lagret).
- **🚨 Incident Drills** — trinnvise tabletop-scenarioer med beste-praksis-tilbakemelding.
- **📚 Knowledge** — en søkbar kunnskapsbase for cybersikkerhet.
- **🛰️ Threat Intel (live)** — et ferskt, kildebelagt «KI + Internett»-uttrekk av nye trusselnyheter.

## ⚛️ Kvante og Post-Kvante (den nye fanen)

Lagt til i desember 2026 etter markedets «kvante knekker Bitcoin»-skrekk. Fanen er bevisst
**ærlig-korrigerende**: den forteller den virkelige historien *og* avliver mytene, forankret
i et web-søk der hver påstand er kildebelagt.

**Bunnlinjen den åpner med:** markedsfrykten er reell; et nært forestående teknisk brudd er
det ikke. Ingen kvantemaskin kan knekke Bitcoin eller vanlig kryptering i dag, og KI er en
forskningsakselerator — ikke en dekrypteringsmotor. Men qubit-estimatene fortsetter å falle,
«harvest-now, decrypt-later» er en reell risiko, og migrering til NIST/NSA-ene sine
post-kvante-standarder er det rasjonelle svaret. Behandle det som en **frist for
krypto-smidighet, ikke en dommedag**.

Hva fanen dekker:

- **Markedshendelsen i desember 2026** (datert, kildebelagt): Bitcoin nådde en ~2-års bunn
  midt i kvantefrykt; ~200 milliarder dollar ble visket ut av kryptomarkedet på én dag.
  Utløseren var *frykt*, ikke et påvist brudd — et NSA-varsel som oppfordret til raskere
  post-kvante-migrering (2. des), Anthropic sin avsløring av en **teoretisk** svakhet i
  post-kvante-matematikken funnet med ikke-publiserte KI-modeller (1. des, «ingen umiddelbar
  reell trussel»), og bredere advarsler fra teknologisektoren.
- **De tre ulike «256-bits»** — kjernekorrigeringen. Overskriften blander sammen tre svært
  forskjellige ting:
  - **ECC-256 / secp256k1** (asymmetrisk; Bitcoins *signaturer*) — den reelle eksponeringen,
    knekket av **Shors algoritme** på en stor feiltolerant kvantemaskin.
  - **AES-256** (symmetrisk kryptering) — **trygg**; Grovers algoritme halverer den bare til ~128-bit.
  - **SHA-256** (hashing / Bitcoin-utvinning) — **trygg**; kun en liten kvadratisk fartsøkning.
- **Myte vs. virkelighet** — f.eks. «KI kan allerede dekryptere 256-bits nøkler» (nei — LLM-er
  knekker ikke nøkler med rå kraft; det faktiske funnet var teoretisk og handlet om
  *erstatnings*-algoritmene), og «post-kvante betyr bare nøkler lengre enn ~380 bit» (nei — det
  er *annen matematikk*: gitterbasert ML-KEM/ML-DSA og hash-basert SLH-DSA, sammen med AES-256
  og SHA-384/512 i NSA CNSA 2.0).
- **Bitcoins spesifikke eksponering** — å bruke midler avslører den offentlige nøkkelen
  permanent; ~6–6,4 millioner BTC (~30 % av tilbudet) ligger i adressetyper med eksponerte
  offentlige nøkler. Ingen kvantemaskin kan gjøre dette i dag; forslag som **BIP-361** ville
  fase ut de sårbare signaturene.
- **Løsningen** — post-kvante-standardene: **NIST FIPS 203 (ML-KEM)**, **204 (ML-DSA)**,
  **205 (SLH-DSA)** og **NSA CNSA 2.0** (ML-KEM + ML-DSA + AES-256 + SHA-384/512), der den første
  anskaffelsesporten for nasjonale sikkerhetssystemer er **2027**.
- **Et live-panel** — et ferskt «KI + Internett»-uttrekk av de siste kvante-/PQC-nyhetene,
  siden feltet beveger seg raskt.

**Hvor dataene kommer fra:** orienteringen serveres av backend
(`GET /api/cyber/quantum/briefing`) som statiske, kildebelagte seed-data, så den fungerer
frakoblet; live-panelet bruker den delte web-søk-tjenesten. Markedstall varierer etter kilde
— de er merket som sådan og bør sjekkes mot store finansdataleverandører før du stoler på dem.

## Spørre AI Study Companion

Du kan også spørre appens hjelpeassistent (AI Study Companion) om ting som «hva er
kvantetrusselen mot Bitcoin?» eller «er AES-256 kvantesikker?» — den svarer forankret i
dette hjelpedokumentet.

## Språk og konfigurasjon

Modulens grensesnitt følger appspråket (engelsk, spansk, norsk). Fanenavnene er oversatt;
orienteringsinnholdet serveres på engelsk som sannhetskilde. Ingen egen nøkkel trengs — den
bruker appens delte konfigurasjon (API Config).
