# Tavus Flerspråklig — Brukerhjelp (AI Bots)

**Tavus Flerspråklig** er den **andre boten** i **AI Bots**-huben, under **Nora AI**.
Det er en **sanntids video-avatar** (Tavus CVI) du kan **snakke med via stemmen** — og, til
forskjell fra Nora (kun engelsk), forstår og svarer den på **norsk, spansk og engelsk**. Det
er hele grunnen til at den finnes: en flerspråklig følgesvenn.

> Omfang: **kun demo-/testinnhold.** Gratisnivået inkluderer bare **~20–25 samtaleminutter**,
> så hold samtalene korte. Mikrofonen din strømmes til Tavus for å drive avataren; kameraet
> er **av som standard**.

## Hvordan det virker — nøkkelen forlater aldri serveren

Samme 3-partsform som Nora Live:

- **Nettleseren din** blir med i avatar-rommet over **WebRTC** (Daily-SDK-en, lastet fra et
  CDN under kjøring — ingen npm-installasjon).
- **Backend-en din** (`/api/tavus/*`) holder den hemmelige **`TAVUS_API_KEY`**, oppretter
  samtalen og kan avslutte den. **Nøkkelen når aldri nettleseren.**
- **Tavus** kjører avataren (et *ansikt*) + personaen (en *PAL*) og sanntidsmediet.

Forankret i Tavus' dokumenter: opprett = `POST https://tavusapi.com/v2/conversations`
(header `x-api-key`) → returnerer en `conversation_url` (et Daily-rom) og en `room_url` (en
vertsbasert romside). Avslutt = `POST .../v2/conversations/{id}/end`.

## Bruk

1. Velg **språk** — brikkene er ordnet, og den **første åpner** samtalen (f.eks.
   `1. Norsk`). Du kan slå på flere (`["no","es","en"]`).
2. Still inn **Avslutt automatisk etter** (3 / 5 / 10 min). ⚠️ Grensen — og **faktureringen**
   — **starter når samtalen opprettes** (avataren venter i rommet), *ikke* når du blir med,
   så **bli med raskt** og velg ikke en for kort grense.
3. (Avansert) legg til en linje med **kontekst / instruksjoner** og en **egen hilsen** —
   brukes når ingen egen persona (PAL) er konfigurert.
4. **Start samtale** → tillat **mikrofonen** → når den innebygde spilleren viser "Are you
   ready to join?", klikk **Join**. Tavus/Daily-spilleren kan be én gang til om tillatelse
   til mikrofon/kamera.
5. **Legg på** når du er ferdig (dette stopper også faktureringen tidlig).

En **"↗ Åpne live-rommet"**-lenke er alltid tilgjengelig som reserve uten SDK (åpner
Tavus-rommet i en ny fane) i tilfelle det innebygde elementet blokkeres.

## Hva lagres — øvingsloggen

Hver samtale lagres i en **øvingslogg** (ingen kreditter). Den lagrer **kun metadata**:
**språk(ene)**, **personaen** som ble brukt, **start-/slutt-tid og varighet**, og årsaken til
at den ble avsluttet. **Ingen lyd, ingen video og ingen transkripsjon** lagres. Oppføringene
ligger under kontoen din (`tavus_sessions`), og du kan slette hvilken som helst.

## Kreditter og gratisnivået

- Gratisnivået inkluderer bare **~20–25 samtaleminutter totalt** (ikke per samtale), uten
  kort og **uten automatisk belastning** når de tar slutt (du får bare en feilmelding).
- **Faktureringen teller fra opprettelse til slutt** (30-sekunders minimum, avrundet til 6
  s), inkludert oppsett/venting — så vær rask og legg på når du er ferdig.
- For å fortsette forbi gratisminuttene velger du selv en betalt plan på
  `platform.tavus.io/app/billing`.

## Oppsett (eier)

1. Registrer deg (utvikler): `https://maker.tavus.io/auth/sign-up?is_developer=true`
2. Lag en nøkkel på **`https://maker.tavus.io/dev/api-keys`**.
3. Legg den i backend-miljøet som **`TAVUS_API_KEY`** (aldri i git). Sett eventuelt
   `TAVUS_FACE_ID` (et katalogansikt som `r4b03c679d42`) eller `TAVUS_PAL_ID` (en persona du
   har laget, som eier ledeteksten/stemmen).
4. Gjør en **full backend-omstart** (en reload leser ikke miljøfilen på nytt).

Hvis det å opprette en samtale gir en `400` om ansikt/PAL, lag en **PAL** i Tavus-portalen og
sett `TAVUS_PAL_ID`. Grensesnittet viser Tavus' nøyaktige melding.

## Ærlige begrensninger

- Den **doble mikrofon-/kamera-bekreftelsen** kommer fra den innebygde Daily/Tavus-spilleren
  (en nestet iframe) og kan ikke fjernes helt fra vår side.
- Et **katalogansikt alene** kan trenge en **PAL** på enkelte kontoer for en full persona.
- Dette er en **separat tredjepartstjeneste** — den er **ikke** drevet eller godkjent av denne
  plattformen, og den er **kun for testinnhold**.
