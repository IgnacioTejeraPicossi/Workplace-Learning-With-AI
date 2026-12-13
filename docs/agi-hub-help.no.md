# AGI Progress Hub — Brukerhjelp

**AGI Progress Hub** er et kuratert sted for å følge **hvor nær dagens AI-modeller er AGI**
(kunstig generell intelligens), og for å tenke gjennom hva det betyr. Det kombinerer en
**datadrevet tracker** med **kuraterte** leseseksjoner — eieren bringer innholdet
(undersøkt og kreditert), i stedet for at appen finner på påstander.

> Denne siden er brukerveiledningen. Backend: `/api/agi/*`.

---

## AGI Progress Tracker

Kjernen i modulen er en **rangering av AI-modeller scoret 0–100** på en skala for
**kognitiv bredde** (hvor bredt generell modellen er på tvers av kognitive domener).

- Dataene ligger på **`GET /api/agi/progress`** (hver oppføring = `model`, `year`, `month`,
  en `total`-score 0–100 og `notes`). Nye oppføringer legges til via `POST /api/agi/progress`.
- Dette er de **samme dataene Nora Live leser** via sitt `agi_tracker`-verktøy — så hvis du
  spør avataren "hvilken modell er nærmest AGI?", siterer hun denne trackeren.
- Scoringen er **nøytral og ærlig**: modeller vurderes ut fra bevis, og et ærlig motstykke
  beholdes i stedet for å hause opp én enkelt modell.

> **Hvorfor Nora selv ikke er på trackeren:** Nora (Nuance) måler en *annen akse* —
> audiovisuell tilstedeværelse i sanntid, ikke kognitiv bredde — og grunnmodellen hennes er
> ikke offentliggjort, så det er ingenting å score. Se "Different axis"-notatet.

---

## De kuraterte seksjonene

Utover trackeren samler hubben kuratert, undersøkt materiale fra eieren:

- **🗳 Voices** — bemerkelsesverdige perspektiver på AGI-fremgang (parafrasert og kreditert).
- **🪞 Reflections** — eierens egne refleksjoner og syntese.
- **🏛 Safety & Governance** — en strøm om AI-sikkerhet og styring.
- **🎁 Benefits of AGI** — konkrete oppsideområder (helse, vitenskap, utdanning, klima,
  produktivitet, fattigdom, kreativitet, rom og mer), hvert med eksempler.

Den redaksjonelle regelen i hele hubben: **undersøk og underbygg alt, aldri finn på;
parafraser og krediter kilder; hold deg nøytral og behold et ærlig motstykke.**

---

## Hvor du finner det

Sidemeny → **AGI Progress**-området. Start på **Trackeren** for å se dagens stilling, og
utforsk så Voices, Reflections, Safety & Governance og Benefits of AGI.

---

## Ærlige begrensninger

- Trackeren er en **kuratert vurdering**, ikke en offisiell benchmark — scorene gjenspeiler
  eierens bevisbaserte lesning, oppdatert etter hvert som modeller utvikler seg.
- Kuraterte seksjoner er **et øyeblikksbilde**; de oppdateres av eieren, ikke generert live,
  så behandle dem som et undersøkt øyeblikksbilde.
