# Security Center — Brukerhjelp

**Security Center** er appens eget panel for **personvern og sikkerhet**: det viser hvilke
data plattformen har om deg, lar deg styre dem, og forklarer hvordan appen er sikret. Det
handler om *dine* data i denne appen — ikke en skanner av andre systemer.

> Denne siden er brukerveiledningen. Det er en frontend-modul (`frontend/src/security/`).

---

## Seksjonene

- **🖥️ Lokal installasjon** — hvordan kjøre plattformen **lokalt / selvhostet**, slik at
  dataene dine blir værende på din egen maskin.
- **🗑️ Automatisk sletting av data** — still inn data til å bli **slettet automatisk** etter
  en periode, så ingenting blir liggende lenger enn du vil.
- **📊 Dine data** — en klar oversikt over **hva appen lagrer om deg**, uten overraskelser.
- **🛡️ Anonymisering av data** — **masker eller fjern personlige detaljer** (navn, e-poster,
  telefonnumre, ID-er osv.) fra tekst før den behandles eller deles.
- **🔒 Sikkerhetsinformasjon** — hvordan appen beskytter data (sikkerhetstiltakene som
  faktisk er på plass).
- **📡 Sanntidsovervåking** — en live-oversikt over sikkerhetsrelevant aktivitet.

---

## Hva den er ærlig om

Security Center er skrevet for å være **sannferdig om hva som er og ikke er på plass**: den
beskriver de **ekte** beskyttelsene appen bruker, og **hevder ikke** formelle eksterne
sertifiseringer den ikke har. Målet er åpenhet og brukerkontroll, ikke markedsføring.

> Kjent svakhet: anonymiseringens regel for telefonnumre kan være grådig og av og til
> feilmerke andre identifikatorer (kort/SSN/IP) som et telefonnummer — flagget for
> forbedring.

---

## Hvor du finner det

Sidemeny → **Security Center**. Start med **Dine data** for å se hva som lagres, bruk så
**Anonymisering av data** før du deler tekst, og **Automatisk sletting av data** for å sette
et oppbevaringsvindu.

---

## Ærlige begrensninger

- Den styrer **denne appens** data og innstillinger — den er ikke en generell
  sikkerhetsskanner for andre systemer (det er den separate læringsmodulen **Cybersecurity**).
- **Anonymiseringen er regelbasert** (mønstergjenkjenning), så gå gjennom utdataene på
  sensitiv tekst i stedet for å stole blindt på den.
