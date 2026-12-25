# Roadmap

Vastgelegd op 25 december 2026, bijgewerkt met de data- en API-audit van dezelfde dag. Dit is de enige ontwikkelroadmap. De werkregels staan in `CLAUDE.md`, de harde technische regels en de versiegeschiedenis in `ONDERHOUD.md`. Deze repo is openbaar: zet hier geen gezondheidsgegevens, geheimen of persoonlijke details in.

**Overgang naar een volgende fase:** alleen als de huidige fase voldoende is afgerond én Yorick expliciet toestemming geeft.

**Let op de nummering:** in `ONDERHOUD.md` komen ook "fase 2–6", "V6 fase 1–6" en "privacy fase 0" voor. Dat zijn oudere deeltrajecten, niet de fases hieronder.

## Waar staan we?

**Fase 1 loopt.** De data- en API-audit is gedaan op 25 december 2026 (app 4.64.0). Het volledige rapport staat in Yoricks Claude Docs ("Data- en API-audit coach-app"), niet in deze repo: het bevat persoonlijke details. Hieronder alleen de conclusies die de volgorde bepalen.

| Onderdeel | Stand na de audit en v4.65 |
|---|---|
| Beveiliging | Script fail-closed met POST en meerdere sleutels (v4.65). Nog open: de oude `APP_KEY` vervangen, GET dichtzetten, openbare Git-geschiedenis, `plan.json` als openbare reserve |
| Strava | Recente activiteiten via het Sheet-script (v4.50), maar de koppeling is nog niet aantoonbaar werkend. Avondsync uit, geschiedenis niet online |
| Oura | Werkt. 5 waarden uit 3 endpoints; HRV en rusthartslag tellen niet mee in het dagadvies; fouten blijven stil |
| Drempels | Tegenstrijdig: drie verschillende FTP's, hartslagzones in Strava geschat uit leeftijd, tempozones uit een voorspelde 5 km |
| Analyses | Veel aanwezig (belasting, intervallen, kracht), maar op gemiddelden en zonder genoeg geschiedenis. Fitheid (CTL) wordt nu te laag berekend, zonder waarschuwing |
| AI-coaching | Buiten de app. Export zonder Strava-API-data (v4.65); Oura-API-data zit er nog in |
| Voeding | Loggen bewust geschrapt (v4.60) |

## Werkpakketten in uitvoeringsvolgorde

Eén lijst voor al het ontwikkelwerk. Werkpakketten heten R1, R2, …; R1 en R2 zijn klaar. Elk pakket is pas af als alle punten onder "Klaar als" aantoonbaar gelden **én** Yorick het heeft goedgekeurd. Begin aan een volgend pakket alleen als de afhankelijkheden af zijn.

Schaal: meerwaarde en complexiteit hoog / middel / laag. Kosten: alle pakketten R3–R13 zijn €0 extra, want het verplichte Strava-abonnement heeft Yorick al en houdt hij (bevestigd 25 december 2026).

| Volgorde | Pakket | Meerwaarde | Complexiteit | Kosten | Afhankelijk van |
|---|---|---|---|---|---|
| ✓ | R1 Beoordelingsmodel (v4.64) | — | — | — | — |
| ✓ | R2 Privé dataroute (v4.65) | — | — | — | — |
| 1 | R3 Beveiliging en privacy afronden | hoog | laag tot middel | €0 | R2 |
| 2 | R4 Strava en Oura aantoonbaar werkend | hoog | laag | €0 | R3 (nieuwe sleutel) |
| 3 | R5 Trainingsgeschiedenis herstellen, privé | hoog | middel | €0 | R4 |
| 4 | R6 Drempels: één bron per waarde | hoog | laag | €0 | R5 (voor voorstellen uit historie) |
| 5 | R7 Voorwaardentoets AI-verwerking | middel (risico) | laag | €0 | — |
| 6 | R8 Strava-data benutten | hoog | middel | €0 | R4, R6 |
| 7 | R9 Oura-data benutten | middel | laag tot middel | €0 | R4 |
| 8 | R10 Analyses: belasting, lopen, conditie, intervallen, kracht, herstel | hoog | middel tot hoog | €0 | R5, R6, R8, R9 |
| 9 | R11 Weekrapport voor de coach | middel | laag tot middel | €0 | R7, R10 |
| 10 | R12 Voeding en Apple Health vastleggen als toekomst | laag | laag (alleen documentatie) | €0 | — |
| 11 | R13 Webapp afronden, testen en optimaliseren (= fase 3) | hoog | middel | €0 | R3–R11 |
| 12 | Native iPhone-app (fase 4 en verder) | — | hoog | mogelijk, zie onder | R13 + expliciete toestemming |

**Afwijking van de volgorde die Yorick gaf:** de voorwaardentoets (zijn punt 9) staat vóór de analyses en het weekrapport. Data in de app gebruiken mag zonder toets; data naar een taalmodel sturen niet. R7 is klein en blokkeert R11, dus het hoort eerder.

### R3 — Beveiliging en privacy afronden (fase 1)
- **Doel:** geen bruikbare geheimen of gezondheidsgegevens meer openbaar of in oude sleutels.
- **Werk:**
  1. Nieuwe sleutel per toestel in `APP_KEYS`; de huidige `APP_KEY` vervangen (die is buiten het script gedeeld). Yorick doet dit in de scripteigenschappen; de app krijgt de nieuwe sleutel via Meer.
  2. Alle toestellen op ≥ 4.65, daarna `NO_GET = 1`.
  3. Openbare Git-geschiedenis (besluit M3/M4). Voorstel, nog niet besloten: de huidige repo privé maken en hernoemen, en een nieuwe openbare repo met dezelfde naam maken met alleen de app-schil. Zo blijven het webadres, de opslag op je telefoon (zelfde herkomst) en de OAuth-adressen gelijk. Alternatief: geschiedenis herschrijven; dat laat kopieën en caches staan. Let op: GitHub Pages vanaf een privé repo vraagt een betaald abonnement (controleren), daarom twee repo's.
  4. `plan.json` (openbare reserve) en de bronbestanden naar de privé repo (stap uit v4.65).
  5. Back-up: maandelijkse back-upcode plus de Sheet als tweede plek; herstel één keer echt proberen.
- **Klaar als:** een verzoek met de oude sleutel wordt geweigerd; een GET wordt geweigerd; de openbare repo en `raw.githubusercontent.com` tonen geen `strava.json`, `plan.json`-geschiedenis of `sync/`; een geheimenscan (gratis, bijvoorbeeld gitleaks) over de openbare repo vindt niets; herstel op een leeg toestel geeft dezelfde aantallen sets, checks en duurlogs.
- **Tests:** releasetest; CI-job `controle` (404's) uitgebreid met de nieuwe repo; handmatige test met oude en nieuwe sleutel.

### R4 — Strava en Oura aantoonbaar werkend (fase 1)
- **Doel:** zichtbaar bewijs dat beide koppelingen werken, en een melding als ze stoppen.
- **Werk:** Strava verbinden en testen; per bron in Meer "laatst gelukt" en "laatste fout" tonen; Oura-fouten niet meer stil; bij Strava 429 later opnieuw proberen.
- **Klaar als:** 7 dagen achter elkaar elke training binnen 10 minuten na afvinken gekoppeld; Oura elke ochtend binnen; een geforceerde fout (verkeerd secret) verschijnt binnen één ophaalronde in Meer.
- **Tests:** eenheidstest voor de foutstatus; handmatige checklist van 7 dagen; vergelijking aantallen app tegen Strava-connector.

### R5 — Trainingsgeschiedenis herstellen, privé (fase 1)
- **Doel:** maanden- en jaargeschiedenis terug, zonder openbaar bestand.
- **Werk:** het Sheet-script haalt in delen (geplande trigger, binnen de rate limits) alle activiteiten vanaf een afgesproken startdatum op naar tabblad `strava`, ronden in kleine porties; eenmalig de bestaande `strava.json` (met verzegelde hartslag) inlezen; de app haalt geschiedenis via POST met sleutel. Vervangt de eerder genoemde FIT-import; die blijft alleen een optie voor data die Strava niet heeft.
- **Besluit nodig:** startdatum (voorstel: 1 januari 2024).
- **Klaar als:** aantal activiteiten per maand in de Sheet = aantal volgens de Strava-connector; records, loopefficiëntie en fitheid (CTL) zijn weer gevuld; CTL wijkt hooguit 5% af van een controleberekening; niets hiervan staat online (CI-check).
- **Tests:** telling per maand; releasetest met een geanonimiseerde testset in `tests/`.

### R6 — Drempels: één bron per waarde (fase 1)
- **Doel:** zones en beoordelingen op bevestigde waarden.
- **Werk:** overzicht in Meer van FTP, LTHR, drempeltempo, rustig-grens en maximale hartslag: waarde, bron, datum, status (bevestigd / voorstel). De app neemt nooit zelf een waarde over; een afwijking tussen bronnen geeft een melding. Voorstellen uit wedstrijden of tests komen als voorstel. Testmomenten (bijvoorbeeld de Vondelparkloop op 17 jan, een FTP-test op de KICKR) plant de coach in het trainingsschema.
- **Klaar als:** elke drempel heeft één bevestigde waarde met datum en methode; app en Strava gebruiken dezelfde waarden nadat Yorick ze heeft bevestigd; een conflict geeft een zichtbare melding.
- **Tests:** eenheidstest conflictdetectie; geen automatische overname.

### R7 — Voorwaardentoets AI-verwerking (fase 1, poort voor R11)
- **Doel:** zeker weten welke data naar een taalmodel mag.
- **Werk:** de actuele [Strava API Policy](https://www.strava.com/legal/api_policy) en [Oura API- en MCP-overeenkomst](https://cloud.ouraring.com/legal/api-agreement) zelf lezen en de relevante passages vastleggen; zo nodig schriftelijk navragen. Tot dan: AI alleen via officiële koppelingen (Strava-connector; voor Oura de officiële MCP-server, als die gratis is). Oura-waarden blijven in de zondagexport (besluit Yorick, 25 december 2026); geen nieuwe automatische stroom.
- **Klaar als:** per bron staat vast wat mag (met citaat en datum); `exportText` volgt dat; een test controleert dat de export niets bevat wat niet mag.

### R8 — Strava-data benutten (fase 2)
- **Doel:** alleen velden die de training beter maken.
- **Werk:** maximale hartslag, cadans, wedstrijdtype (`workout_type`), tijd in zones per activiteit (`/activities/{id}/zones`, of berekend uit streams), kilometersplits, hardloopvermogen. Bewust niet: GPS, segmenten, kudos, materiaal.
- **Klaar als:** elk nieuw veld wordt in minstens één analyse of beoordeling gebruikt (anders niet ophalen); verzoeken per dag blijven onder 25% van de limiet; geen nieuw veld in de openbare repo.

### R9 — Oura-data benutten (fase 2)
- **Doel:** herstel beter meten met wat de huidige scope al geeft.
- **Werk:** slaapduur en -fasen, slaapefficiëntie, readiness-factoren (HRV-balans, herstelindex), daytime stress, veerkracht. HRV- en rust-HF-trend (7 dagen tegen je 60-dagen-basis) meewegen in het dagadvies. Niet nu: SpO2 (nieuwe scope), VO2max en vaatleeftijd (schattingen zonder trainingswaarde), stappen (dubbel met training).
- **Klaar als:** het dagadvies toont welke waarden meewegen en uit welke bron; ontbrekende waarden geven "onvoldoende gegevens", geen gok; eigen invoer gaat altijd voor.

### R10 — Analyses optimaliseren (fase 2)
- **Belasting:** tijd-in-zone-belasting (TRIMP) naast sRPE; monotonie en strain (Foster); waarschuwing bij te korte geschiedenis.
- **Lopen en conditie:** loopefficiëntie en HF-drift in de app zelf; tijd in zones per sessie.
- **Intervallen:** tempo en hartslag per herhaling, verval over de herhalingen.
- **Kracht:** secundaire spiergroepen, plateaudetectie per oefening, volume inclusief afgevinkte blokken.
- **Slaap, stress, herstel:** trends naast het dagadvies.
- **Klaar als:** elke berekening heeft een formule en bron in `ONDERHOUD.md`, een eenheidstest met vaste invoer en uitkomst, en een label gemeten / berekend / geschat in de app.

### R11 — Weekrapport voor de coach (fase 2)
- **Werk:** trends over 4 en 12 weken, belasting (CTL/ATL/vorm), herstel (HRV, rust-HF, slaap tegen basis), lichaamssamenstelling (laatste meting en verschil), datakwaliteit. Alleen wat R7 toestaat.
- **Klaar als:** de export blijft onder ±4.000 tekens zonder dagdetails; een test controleert inhoud en uitsluitingen; Yorick heeft één zondag met de nieuwe export gewerkt en goedgekeurd.

### R12 — Voeding en Apple Health als toekomst (alleen documentatie)
- Geen bouw. Voeding loggen komt niet in de webapp en wacht op Apple Health in fase 5, native (besluit Yorick, 25 december 2026). Voedingsadvies in de coachteksten blijft.

### R13 — Webapp afronden, testen en optimaliseren (fase 3)
- Zie fase 3 hieronder. **Klaar als:** releasetest groen in Chromium en WebKit; handmatige test op Yoricks iPhone (beginscherm-app) van alle schermen; geen openstaande fouten met prioriteit hoog; documentatie in `ONDERHOUD.md` bij; Yorick keurt fase 3 goed. Pas daarna, en na toestemming, fase 4.

## Fases

De werkpakketten hierboven vullen fase 1 (R3–R7), fase 2 (R8–R12) en fase 3 (R13).

### Fase 1 — Audit en fundament (loopt)
- Audit gedaan (25 dec); beveiliging, synchronisatie, geschiedenis, drempels en voorwaarden: R3–R7

### Fase 2 — Webapp afronden
- Data benutten, analyses, weekrapport, toekomst vastleggen: R8–R12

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

1. **Volgorde:** akkoord (25 dec). Yorick wil eerst de webapp zelf verbeteren; R3 en verder starten pas als hij dat aangeeft.
2. **Git-geschiedenis (R3):** repo privé maken plus een nieuwe openbare repo met dezelfde naam, of geschiedenis herschrijven?
3. **Startdatum geschiedenis (R5):** voorstel 1 januari 2024.
4. **AI in de app zelf:** niet gepland. Kost geld per gebruik en valt onder de voorwaarden van R7.

## Genomen beslissingen

- **25 december 2026, voeding:** geen registratie in de webapp, ook geen kleine voedingsoefening. Wacht op Apple Health (fase 5).
- **25 december 2026, Strava:** het abonnement is er al en blijft. De koppeling geeft geen extra kosten.
- **25 december 2026, zondagexport:** Oura-waarden blijven erin. R7 toetst nog wel de voorwaarden.

## Voorwaarden en kosten van databronnen

Gecontroleerd op 25 december 2026. Voorwaarden veranderen: controleer ze opnieuw vóór elke uitbreiding.

- **Strava:** sinds juni 2026 is voor API-toegang in de Standard-tier een Strava-abonnement nodig ([Strava](https://communityhub.strava.com/insider-journal-9/an-update-to-our-developer-program-13428)). Yorick heeft dat al. Volgens secundaire bronnen verbiedt de [API Policy](https://www.strava.com/legal/api_policy) het gebruik van API-data in AI-toepassingen, met de officiële Strava-MCP als uitzondering voor eigen data. De tekst zelf was bij controle niet te openen: nog nalezen.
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
