# Språkagenter — Brukerhjelp

**Språkagenter** er en gruppe i sidemenyen med **AI-språklærere** — én per språk — som
hjelper deg å lære via et dashbord, vokabular med spaced repetition, grammatikk og
samtaleøving i sanntid. Hver lærer er tilpasset sitt språk, men deler samme læringsryggrad,
så når du kjenner én, kjenner du dem alle.

> Denne siden er brukerveiledningen. Backend ligger under `/api/<språk>/*`; de seks agentene
> er kontrakttestet i `backend/tests/test_language_agents_contracts.py`.

---

## De seks lærerne

| Lærer | Ikon | Språk | Særlig fokus |
|---|---|---|---|
| **English Mentor** | 🇬🇧 | Engelsk | Generell flyt, grammatikk, samtale |
| **Norwegian Mentor** | 🇳🇴 | Norsk (bokmål) | Vokabular, grammatikk, samtale |
| **Spanish Teacher** | 🇪🇸 | Spansk | Uttale, bøying, falske venner, Spania vs. Latin-Amerika |
| **Japanese Sensei** | 🎌 | Japansk | Kana, Kanji, JLPT-nivåer |
| **Chinese Teacher** | 🀄 | Mandarin-kinesisk | Tegn, toner, vokabular |
| **Korean Teacher** | 🇰🇷 | Koreansk | Hangul, vokabular, samtale |

Du finner dem i sidemenyen under **Språkagenter**, og velger så en lærer.

---

## Hva hver lærer gir deg (den felles ryggraden)

- **📊 Dashbord** — ditt nåværende **nivå**, ditt **mål**, en **streak**-teller (🔥 dager på
  rad), rask statistikk (hvor mye vokabular/grammatikk du kan) og et **"dagens oppdrag"**
  som sier hva du bør gjøre nå.
- **🗂 Vokabular med SRS (spaced repetition)** — ord planlegges for repetisjon med økende
  intervaller; du øver på dem som er **forfalt i dag**, vurderer hvor godt du husket hvert
  og planen tilpasser seg. Dette er kjernen i varig memorering.
- **📖 Grammatikksti** — en sekvens av grammatikkpunkter å jobbe gjennom, hvert åpnbart for
  seg.
- **💬 Samtaleøving** — velg et **scenario** (f.eks. bestille mat, et intervju) og veksle
  replikker med læreren for å øve på ekte dialog.
- **✍️ Skrivetilbakemelding** — send inn en kort tekst og få rettelser og forslag.

Samtale- og skrivetilbakemeldingsreplikkene kjører på plattformens egen LLM-gateway;
dashbordene, vokabularet, grammatikken og scenariene er **kuratert/forhåndslagt innhold**,
så lærerne fungerer også uten nett.

---

## Språkspesifikke faner

Hver lærer legger til trenere tilpasset sitt språk. To detaljerte eksempler:

- **Spanish Teacher (🇪🇸) — 9 faner:** Dashbord · **Uttale** (syntetisk morsmålsstemme) ·
  **Grammatikk** · **Bøying** (verbtabeller) · **Vokabular SRS** · **Falske venner**
  (engelsk→spansk-feller) · **Kultur** (Spania vs. Latin-Amerika) · Samtale · Skriving.
- **Japanese Sensei (🎌) — 5 faner:** Dashbord · **Kana Trainer** · **Kanji Dojo** ·
  **Conversation Sensei** · **Vokabular SRS**, med **JLPT**-nivåer på dashbordet.

De kinesiske, koreanske, engelske og norske lærerne følger samme ryggrad Dashbord + SRS +
Grammatikk + Samtale med innhold som passer hvert språk (for eksempel dekker kinesisk tegn
og toner; koreansk dekker Hangul).

---

## Uttale og stemme

Der en lærer tilbyr uttalehjelp (f.eks. den spanske **Uttale**-fanen), kan du **spille av
syntetisk morsmålslyd** av lydene og eksempelordene.

> **Å klone *din egen* stemme er ikke tilgjengelig.** Stemmekloning ble avviklet — se
> [docs/Voice-Cloning-Discontinuation.md](docs/Voice-Cloning-Discontinuation.md). Lyden du
> hører er en syntetisk morsmålsstemme, ikke din stemme og ikke et opptak av deg. (Dette er
> atskilt fra **Nora AI**-avataren, som heller ikke kan bruke din egen stemme.)

---

## For de teknisk nysgjerrige

- Hver lærer er en FastAPI-router montert på **`/api/<språk>/*`** der `<språk>` er én av
  `english`, `norwegian`, `spanish`, `japanese`, `chinese`, `korean`.
- Felles endepunkter for alle seks: `GET /health`, `/overview`, `/vocab/all`, `/srs/due`,
  `/grammar/path`, `/conversation/scenarios` (pluss `POST /srs/review`,
  `/conversation/message`, `/writing/feedback`). Spansk legger til `/pronunciation`,
  `/conjugation`, `/false-friends`, `/culture`.
- Disse kontraktene er sikret av **42 offline-tester** i
  `backend/tests/test_language_agents_contracts.py`.

---

## Ærlige begrensninger

- **Kuratert innhold.** Vokabular, grammatikk og scenarier er forhåndslagte sett, ikke en
  uendelig generator — flott for strukturert øving, ikke en erstatning for fordypning.
- **Ingen stemmekloning** (avviklet, som over); uttalelyden er en syntetisk morsmålsstemme.
- **Fremgang er per konto.** Ditt nivå, din streak og SRS-planen spores for deg.

---

## Hvor du finner det

Sidemeny → **Språkagenter** → velg en lærer (engelsk, norsk, spansk, japansk, kinesisk eller
koreansk). Start fra **Dashbordet**, gjør **oppdraget**, og repeter så vokabularet som er
**forfalt** i dag.
