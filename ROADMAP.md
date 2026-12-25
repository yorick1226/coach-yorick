# Roadmap

Vastgelegd op 25 december 2026. De werkregels staan in `CLAUDE.md`, de harde technische regels en de versiegeschiedenis in `ONDERHOUD.md`. Deze repo is openbaar: zet hier geen gezondheidsgegevens, geheimen of persoonlijke details in.

**Overgang naar een volgende fase:** alleen als de huidige fase voldoende is afgerond én Yorick expliciet toestemming geeft.

**Let op de nummering:** in `ONDERHOUD.md` komen ook "fase 2–6", "V6 fase 1–6" en "privacy fase 0" voor. Dat zijn oudere deeltrajecten, niet de fases hieronder.

## Waar staan we?

**Fase 1 is nog niet aantoonbaar afgerond; een groot deel van fase 2 is al gebouwd.** Dit is afgeleid uit de repo (v4.64.0, 24 december 2026) en nog niet door Yorick bevestigd.

| Onderdeel | Stand volgens de repo |
|---|---|
| Schermen en trainingsschema's | Gebouwd: Vandaag, Plan, Voortgang, Coach, Seizoen, Meer |
| Hardloopanalyse, belasting, herstel | Gebouwd: onder andere signalen, ijkmomenten en beoordeling per sessie (v4.64) |
| Krachttraining | Gebouwd: logger, volume per spiergroep, progressie |
| Strava | Recente activiteiten via het Apps Script (v4.50). Jaargeschiedenis is sinds v4.63 niet meer beschikbaar in de online app; de avondsync staat op pauze |
| Oura | Gebouwd via het Apps Script: readiness, slaapscore, HRV, rusthartslag, temperatuur. Stress wordt niet opgehaald |
| Lichaamssamenstelling | Basis: handmatige invoer en import |
| Voeding | Advies in teksten. Invoer is in v4.60 op verzoek van Yorick weggehaald; geen energiebalans |
| AI-coaching | Buiten de app, op basis van een export die Yorick zelf plakt. De app zelf rekent met vaste regels |
| Opslag | `localStorage` plus Google Sheet; er is geen aparte database |
| Kwaliteit | Releasetest in Chromium en WebKit is verplicht voor publicatie |

## Fases

### Fase 1 — Audit en optimalisatie (loopt)
- Bestaande architectuur begrijpen
- Strava- en Oura-integraties auditen
- Beschikbare en ontbrekende data identificeren
- Technische problemen oplossen

### Fase 2 — Webapp afronden (deels gebouwd)
- Alle kernfunctionaliteiten voltooien
- Trainings- en prestatieanalyses optimaliseren
- AI-coaching verbeteren
- Voeding en lichaamssamenstelling uitwerken
- Gebruikerservaring optimaliseren
- Datakwaliteit en synchronisatie verbeteren

### Fase 3 — Stabiliteit en kwaliteitscontrole
- Uitgebreid testen
- Beveiliging controleren
- Prestaties optimaliseren
- Technische documentatie afronden
- Mobiele gebruikerservaring controleren
- Architectuur beoordelen op geschiktheid voor Capacitor

### Fase 4 — Native iPhone-app (niet gestart)
- Capacitor beoordelen en configureren
- Xcode configureren
- Bestaande webapp verpakken
- App lokaal testen
- App op de eigen iPhone installeren
- Bestaande authenticatie en API-integraties testen

### Fase 5 — Apple Health en aanvullende databronnen (niet gestart)
- HealthKit integreren
- Machtigingen configureren
- Gezondheidsgegevens importeren
- Voedingsgegevens synchroniseren
- Lichaamssamenstelling importeren
- Dubbele gegevens voorkomen
- Databronnen combineren

### Fase 6 — Native optimalisaties (niet gestart)
- Pushnotificaties
- Achtergrondsynchronisatie
- Offline ondersteuning
- Overige relevante native functionaliteiten

### Fase 7 — Doorontwikkeling (niet gestart)
- AI-performancecoach verder optimaliseren
- Langetermijntrends analyseren
- Trainingsadviezen verder personaliseren
- Nieuwe databronnen beoordelen
- Wetenschappelijke modellen verbeteren

## Open beslissingen voor Yorick

1. **Fase:** klopt de vaststelling hierboven, en welke punten sluiten fase 1 af?
2. **Voeding:** fase 2 noemt voeding uitwerken, maar loggen is in v4.60 bewust geschrapt. Dat besluit blijft gelden tot Yorick anders beslist. Een optie is wachten op Apple Health (fase 5).
3. **Jaargeschiedenis:** hoe komt die terug in de app zonder openbare bestanden? `ONDERHOUD.md` (v4.63) noemt een FIT-import.
4. **Git-geschiedenis:** oudere versies van databestanden staan nog in de openbare geschiedenis. Opschonen is een apart besluit.
5. **AI-coaching:** welke route past binnen de voorwaarden van de databronnen en het budget van €0? Zie hieronder.

## Voorwaarden en kosten van databronnen

Gecontroleerd op 25 december 2026. Voorwaarden veranderen: controleer ze opnieuw vóór elke uitbreiding.

- **Strava:** sinds juni 2026 is voor API-toegang in de Standard-tier een Strava-abonnement nodig ([Strava](https://communityhub.strava.com/insider-journal-9/an-update-to-our-developer-program-13428)). Dat zijn terugkerende kosten als het er niet al is. Volgens secundaire bronnen verbiedt de [API Policy](https://www.strava.com/legal/api_policy) het gebruik van API-data in AI-toepassingen, met de officiële Strava-MCP als uitzondering voor eigen data. De tekst zelf was bij controle niet te openen: nog nalezen.
- **Oura:** de [API- en MCP-overeenkomst](https://cloud.ouraring.com/legal/api-agreement) (8 juni 2026) staat gebruik met een taalmodel alleen toe via de MCP-server van Oura (§4(d)) en stelt grenzen aan bewaren (§3(m)).
- **Gevolg:** toets eerst of de huidige en geplande datastroom naar AI hierbinnen past. Bouw tot die tijd geen nieuwe stroom van Strava- of Oura-API-data naar een taalmodel.
- **AI in de app zelf** via een model-API kost geld per gebruik en vraagt een veilige plek voor de sleutel. Alleen na toestemming.

## Later: native iPhone-app

Voorlopige voorkeur is Capacitor, als een technische beoordeling dat tegen die tijd bevestigt. Beoogd daarnaast: Xcode, HealthKit, Git en GitHub, VS Code, Claude Code en onderhouden open-sourceplugins. Geen van deze keuzes is definitief.

Uitgangspunten: behoud code, ontwerp, functies, backend en opgeslagen data; laat webapp en native app naast elkaar werken vanuit één codebase; ontwikkel en test zoveel mogelijk lokaal en gratis.

### Technische aandachtspunten in de huidige code

- **Opgeslagen data verhuist niet vanzelf.** Een native app heeft eigen opslag, los van Safari en de beginscherm-app. Herstel via de Google Sheet of de back-upcode is de logische route; eerst testen of die volledig is.
- **`localStorage` is kwetsbaar als hoofdopslag** in een native schil, omdat iOS die kan opruimen. Beoordeel native opslag.
- **Oura en Strava loggen in via een vast webadres** (`APP_URL` in `js/core.js`, `OURA_REDIRECT` in `sync/Code.gs`, callbackdomein bij Strava). Native vraagt een eigen terugkeerroute.
- **De service worker** (`sw.js`) regelt offline en updates op het web. In een native schil zitten de bestanden in de app; bepaal dan opnieuw hoe updates en `plan.json` binnenkomen.
- **Verkeer naar het Apps Script** gebruikt deels `no-cors`. Test dit vanuit de native herkomst.
- **Trillen, scherm aan houden, klembord en downloads** gebruiken browserfuncties en hebben mogelijk een plugin nodig.
- **Hartslag ontsleutelen** gebruikt WebCrypto. Controleer of dat in de native schil werkt.
- **Gedeelde globale scope:** de scripts hangen aan een vaste laadvolgorde. Dat blokkeert verpakken naar verwachting niet, maar maakt losse onderdelen lastiger herbruikbaar. Geen reden om nu te refactoren.

### Kosten

- Een gratis Apple-account is genoeg om op een eigen iPhone te testen, maar de installatie [verloopt na 7 dagen](https://developer.apple.com/support/compare-memberships) en moet dan opnieuw.
- HealthKit werkt volgens een [secundaire bron](https://expo.dev/blog/apple-developer-program-explained-free-vs-paid) met een gratis account. Pushberichten vanaf een server niet; lokale meldingen wel.
- Het Apple Developer Program kost 99 dollar per jaar. Alleen na expliciete toestemming.

### Apple Health: te onderzoeken in fase 5

- **Voeding:** calorieën, eiwit, koolhydraten, vet, vezels, suikers, vitaminen en mineralen, water, en gegevens uit MyFitnessPal voor zover die naar Apple Health worden geschreven.
- **Lichaam:** gewicht en historie, vetpercentage, vetvrije massa, overige metingen.
- **Gezondheid en activiteit:** Apple Watch-data, hartslag, rusthartslag, HRV, VO₂ max, stappen, workouts, actieve calorieën, rustverbranding, slaap en overige relevante metingen.

Controleer per gegeven of het echt beschikbaar is, welke machtiging nodig is en of een andere koppeling het al levert. Leg daarna **per gegeven één leidende bron** vast, op basis van betrouwbaarheid, beschikbaarheid en meetmethode. Voorkom dubbele workouts, dubbele calorieën en conflicterende metingen. HRV uit verschillende bronnen is niet zonder meer vergelijkbaar, omdat de meetmethode kan verschillen.

### Optionele native functies (fase 6 of later)

Pushnotificaties, achtergrondsynchronisatie, Face ID, offline functionaliteit, haptische feedback, camera, barcodescanner voor voeding, AI-maaltijdherkenning, trainingsherinneringen, dagelijkse herstelanalyses, Apple Watch, Live Activities en widgets. Prioriteer later op meerwaarde, complexiteit en kosten.
