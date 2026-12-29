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

Schaal: meerwaarde en complexiteit hoog / middel / laag. Kosten: alle pakketten R3–R18 zijn €0 extra, want het verplichte Strava-abonnement heeft Yorick al en houdt hij (bevestigd 25 december 2026).

| Volgorde | Pakket | Meerwaarde | Complexiteit | Kosten | Afhankelijk van |
|---|---|---|---|---|---|
| ✓ | R1 Beoordelingsmodel (v4.64) | — | — | — | — |
| ✓ | R2 Privé dataroute (v4.65) | — | — | — | — |
| ✓ | R3b Betrouwbaarheid (v4.74.0, afgerond 27 dec) | — | — | — | — |
| 1 | R3 Beveiliging en privacy afronden | hoog | laag tot middel | €0 | R2; openbare reserve blijft (besluit 27 dec) |
| 2 | R4 Strava en Oura aantoonbaar werkend | hoog | laag | €0 | R3 (nieuwe sleutel) |
| 3 | R5 Trainingsgeschiedenis herstellen, privé | hoog | middel | €0 | R4 |
| ✓ | R6 Drempels: één bron per waarde (v4.66.5) | hoog | laag | €0 | R5 (voor voorstellen uit historie) |
| ✓ | R7 Voorwaardentoets AI-verwerking (v4.66.2) | middel (risico) | laag | €0 | — |
| 5 | **R19 Wedstrijdcentrum Mozart**, stap 1 (GPX, profiel, klimmen, mijlpalen) | hoog | middel | €0 | R3b |
| 6 | R8 Strava-data-engine | hoog | middel | €0 | R4, R6 |
| 7 | R9 Oura-herstel-engine | middel | laag tot middel | €0 | R4 |
| 8 | R10 Persoonlijke baselines | hoog | middel | €0 | R5, R9 |
| 9 | R11 Belastingsmodel | hoog | middel | €0 | R6, R8, R10 |
| 10 | R12 Hardloopprestaties | hoog | middel tot hoog | €0 | R8, R10, R11 |
| 11 | R13 Kracht en hypertrofie | middel | middel | €0 | R11 |
| 12 | R14 Trainingsevaluatie (uitbreiding R1) | hoog | middel | €0 | R12, R13 |
| 13 | R15 Hybride coaching-engine (advies als voorstel) | hoog | hoog | €0 | R10–R14 |
| 14 | R16 Dag-, week- en maandcoaching, dashboard en weekexport | hoog | middel | €0 | R7, R15 |
| 15 | R17 Voeding en Apple Health vastleggen als toekomst | laag | laag (alleen documentatie) | €0 | — |
| 16 | R18 Webapp afronden, testen en optimaliseren (= fase 3) | hoog | middel | €0 | R3–R16 |
| 17 | R19 stap 2 (specificiteit, prognose, wedstrijdstrategie) | hoog | middel tot hoog | €0 | R19 stap 1, R12 |
| 18 | R20 Gedeelde oefenbibliotheek en animaties met Eva's app (alleen onderzoek) | middel | laag (documentatie) | €0 | — |
| 19 | Native iPhone-app (fase 4 en verder) | — | hoog | mogelijk, zie onder | R18 + expliciete toestemming |

**Afwijking van de volgorde die Yorick gaf:** de voorwaardentoets (zijn punt 9) staat vóór de analyses en het weekrapport. Data in de app gebruiken mag zonder toets; data naar een taalmodel sturen niet. R7 is klein en blokkeert de weekexport (R16), dus het hoort eerder.

### R3b — Betrouwbaarheid (fase 1, prioriteit)
- **Herkomst:** productaudit van 26 december 2026 (privé document, bevindingen 4.1–4.6 en F7–F9), besluiten van Yorick op 27 december 2026. Gaat vóór alle andere pakketten. Raakt Strava en Oura niet, dus het botst niet met de checks van R4 en R5.
- **Doel:** de app zegt alleen dat iets niet gedaan is als hij dat kan weten. Grenzen, statussen en volumes komen uit één plek.
- **Werk:**
  1. **Lege conceptweek is geen rustdag.** Een week zonder dagen toont "nog niet gepland"; een rustdag staat altijd zelf in het plan. Conceptweken mogen leeg zijn en blokkeren geen release.
  2. **Sessieselectie in de logger.** Vanuit Meer altijd opnieuw kiezen; een sessie zonder oefeningen opent nooit in de logger.
  3. **Gegevensdekking per datum, sport, sessie en bron** (Strava, logger, afvinken, eigen cardio, ochtendcheck). Een geslaagde sync bewijst niet dat elke training geregistreerd is: dekking per bron tot de laatste geslaagde sync, en per sessie of een bron er iets over zegt. Statussen: *niet uitgevoerd* (gemist), *bewust overgeslagen*, *niet geregistreerd*, *niet gesynchroniseerd*, *gedeeltelijk gemeten*, *handmatig bevestigd*, *gemeten en bevestigd*, *onvoldoende gegevens voor beoordeling*. Ze werken door in alle schermen, berekeningen, adviezen, weekevaluaties en de export. "Onbekend" telt nooit als afwijking.
  4. **Krachtvolume in vier soorten:** gepland, bevestigd zonder exacte registratie, geschat (uit het plan), werkelijk geregistreerd. Alleen geregistreerde sets tellen als gemeten progressie.
  5. **Soorten dagen:** rust, actief herstel (nieuw type `walk`), mobiliteit en training apart. Alle bestaande veiligheidsvoorwaarden blijven van kracht; `walk` telt in de voorwaarden als rustig.
  6. **Centrale trainingsgrenzen:** per sessie `tgt.hr = {doel:[laag, hoog], waarschuw, max}` (en hetzelfde voor tempo en vermogen waar nodig). Alle schermen lezen één functie. Bron: de coach. Ontbreekt het veld, dan de plantekst; ontbreekt die ook, dan een waarde afgeleid van je bevestigde LTHR, zichtbaar als "afgeleid, niet bevestigd". De app verzint geen nieuwe grenzen; de coach bevestigt de bedoelde waarden.
  7. **Planschematest:** fouten in types, id's en datums laten de test falen; een lege conceptweek geeft alleen een waarschuwing.
  8. **Versie- en releasebeheer centraal** (zie `ONDERHOUD.md`, "Releaseprocedure"): elke Claude-sessie op een eigen branch, versienummer pas bij de integratie, één controle (`tools/release_check.py`) vóór een push naar `main`.
  9. **Voorwaarden voor het sluiten van de openbare `plan.json`** (R3): aantoonbaar getest dat het versleutelde plan laadt, offline werkt, oude caches worden opgeruimd, een PWA-upgrade de gegevens behoudt, en dat sleutel en back-up op een leeg toestel te herstellen zijn. De Git-geschiedenis blijft ongemoeid (besluit B).
- **Klaar als:** in een lege browser geen enkele "gemist" zonder bron en geen oordeel "Bijsturen" zonder gegevens; een lege week toont "nog niet gepland"; de logger opent vanuit Meer nooit een sessie zonder oefeningen; per sessie op elk scherm één hartslaggrens met zichtbare bron; krachtvolume toont de vier soorten apart; de kuitroutine mag op een geplande rust- of wandeldag zonder andere training; de planschematest faalt op een kapot plan en waarschuwt alleen bij een lege conceptweek; alle tests hieronder groen in Chromium en WebKit; iPhone-acceptatie door Yorick; Yorick keurt goed.
- **Tests (minimaal):** nieuwe installatie zonder persoonlijke gegevens; werkende, gedeeltelijke en mislukte synchronisatie; gemist tegen niet geregistreerd; een geplande rustdag; een lege conceptweek; week- en jaarovergang (week 53); verkeerde sessieselectie; tegenstrijdige grenzen; geregistreerd tegen geschat krachtvolume; back-up en herstel; offline; PWA-upgrade en oude caches; Chromium en WebKit; mobiele bediening; iPhone-acceptatie (Yorick).
- **Werkwijze:** ontwikkeling op een aparte branch. Productie-uitrol, inhoudelijke wijzigingen aan trainingsregels en wijzigingen aan persoonlijke gegevens krijgen elk een eigen akkoord. Per afgerond deel: overzicht van wijzigingen, testresultaten en resterende risico's.
- **Stand 27 december 2026 (branch `claude/funny-johnson-vbqn4d`, v4.74.0, op 27 december 2026 in productie met akkoord van Yorick):** punten 1 tot en met 9 gebouwd en getest in Chromium; WebKit loopt in de branchtest (CI). Punt 9: de test `reserve_checks` simuleert een site zonder `plan.json` en slaagt (upgrade, oude caches weg, versleuteld en offline, back-up en sleutel op een nieuw toestel, verkeerde sleutel). **Voorwaarde voor het weghalen:** `plan.json` moet dan ook uit `CORE` in `sw.js`, anders faalt de installatie van de service worker. Goedgekeurd door Yorick: 171 voor de 4 × 8 (geslaagd als en als-dan, uit de plantekst). **Afgerond:** iPhone-acceptatie en akkoord door Yorick op 27 december 2026. Het weghalen van de reserve zelf is een aparte productiewijziging met een eigen akkoord.

### R3 — Beveiliging en privacy afronden (fase 1)
- **Doel:** geen bruikbare geheimen of gezondheidsgegevens meer openbaar of in oude sleutels.
- **Werk:**
  1. Nieuwe sleutel per toestel in `APP_KEYS`; de huidige `APP_KEY` vervangen (die is buiten het script gedeeld). Yorick doet dit in de scripteigenschappen; de app krijgt de nieuwe sleutel via Meer.
     - **Stand 25 december 2026:** Yorick heeft `APP_KEY` vervangen door één nieuwe sleutel voor alle toestellen (eenvoudige variant, op advies). Een sleutel per toestel blijft mogelijk via `APP_KEYS`.
  2. Alle toestellen op ≥ 4.65, daarna `NO_GET = 1`.
  3. Openbare Git-geschiedenis: **besluit Yorick 26 december 2026: B, de repo blijft openbaar met de hele geschiedenis.** Bewust risico. Wat openbaar blijft: `plan.json` (schema, leesbaar), `strava.json` (datum, naam, afstand en duur per activiteit; hartslag verzegeld) en in de geschiedenis van 18 tot 20 november 2026 een versie van `strava.json` met onversleutelde gemiddelde hartslag. Op 26 december 2026 zijn `strava.json` en `ics/` wel uit de huidige repo gehaald (staan in `.gitignore`); in de geschiedenis blijven ze. Overwogen: twee repo's (privé bron, openbare site; gratis, maar meer onderdelen en het wist geen bestaande kopieën) en geschiedenis herschrijven (afgewezen). Feiten gecontroleerd op docs.github.com op 26 december 2026: Pages vanaf een privé repo kan niet met GitHub Free; Actions in een openbare repo is gratis.
  4. ~~`plan.json` en de bronbestanden naar een privé repo~~: vervalt door het besluit bij punt 3.
  6. **Openbare reserve `plan.json` blijft op de site** (besluit Yorick 27 december 2026). De voorwaarden zijn getest (R3b punt 9), maar weghalen hoeft niet. Gevolg: het schema blijft leesbaar online, zoals al in de repo. Daardoor geldt "de site toont geen `plan.json`" onder Klaar als niet meer. Wordt het later toch weggehaald, haal dan ook `plan.json` uit `CORE` in `sw.js`.
  5. Back-up: maandelijkse back-upcode plus de Sheet als tweede plek; herstel één keer echt proberen.
- **Klaar als:** een verzoek met de oude sleutel wordt geweigerd; een GET wordt geweigerd; de site toont geen `strava.json`, `ics/` of `sync/` (`plan.json` blijft, besluit 27 december 2026) (de repo wel, zie besluit punt 3); een geheimenscan (gratis, bijvoorbeeld gitleaks) over de openbare repo vindt niets; herstel op een leeg toestel geeft dezelfde aantallen sets, checks en duurlogs.
- **Tests:** releasetest; CI-job `controle` (404's) uitgebreid met de nieuwe repo; handmatige test met oude en nieuwe sleutel.

### R4 — Strava en Oura aantoonbaar werkend (fase 1)
- **Doel:** zichtbaar bewijs dat beide koppelingen werken, en een melding als ze stoppen.
- **Werk:** Strava verbinden en testen; per bron in Meer "laatst gelukt" en "laatste fout" tonen; Oura-fouten niet meer stil; bij Strava 429 later opnieuw proberen.
- **Klaar als:** 7 dagen achter elkaar elke training binnen 10 minuten na afvinken gekoppeld; Oura elke ochtend binnen; een geforceerde fout (verkeerd secret) verschijnt binnen één ophaalronde in Meer.
- **Tests:** eenheidstest voor de foutstatus; handmatige checklist van 7 dagen; vergelijking aantallen app tegen Strava-connector.
- **Stand v4.66.3 (25 december 2026):** gebouwd: per bron 'laatst gelukt' en 'laatste fout' in Meer (ook fouten van de geplande Oura-taak, via `OURA_STATUS` in het script), Oura-fouten niet meer stil, nieuwste Oura-dag en melding als die achterloopt, na Strava 429 wachten en zelf opnieuw proberen. Eenheidstests voor script en app. Script uitgerold door Yorick (25 december 2026). De geforceerde fout met een verkeerd secret slaat Yorick bewust over: het foutpad is getest met een nagebootst script (releasetest), niet tegen het echte script. Nog te doen: de 7-daagse checklist; daarna is R4 af.

### R5 — Trainingsgeschiedenis herstellen, privé (fase 1)
- **Doel:** maanden- en jaargeschiedenis terug, zonder openbaar bestand.
- **Werk:** het Sheet-script haalt in delen (geplande trigger, binnen de rate limits) alle activiteiten vanaf een afgesproken startdatum op naar tabblad `strava`, ronden in kleine porties; eenmalig de bestaande `strava.json` (met verzegelde hartslag) inlezen; de app haalt geschiedenis via POST met sleutel. Vervangt de eerder genoemde FIT-import; die blijft alleen een optie voor data die Strava niet heeft.
- **Besluit Yorick (25 december 2026):** startdatum 1 januari 2024 (scripteigenschap `STRAVA_FROM`, standaard die datum).
- **Stand v4.66.4 (26 december 2026):** gebouwd: `stravaBackfill` (elk uur 1 pagina van 100 activiteiten en ronden van hooguit 20; hooguit 21 verzoeken per uur, ruim onder 100 per 15 minuten en 1000 per dag), route `strava_hist` (alleen wat sinds de vorige keer veranderd is), app bewaart de geschiedenis onder `yorick-coach.strava.hist` op het toestel en toont de stand in Meer. Wedstrijdherkenning nu ook in het script (zelfde regel als `strava.json`). Getest met synthetische data.
- **Afwijking van het werkplan:** de bestaande `strava.json` lees ik niet in. Alles daarin komt ook uit de Strava-API, en de hartslag erin is verzegeld met de sleutel die alleen op je toestel staat. De beste prestaties (`best`) zaten wel alleen in `strava.json`; die komen terug met R8 (`best_efforts`). Tot dan kunnen records minder compleet zijn.
- **Nog te doen door Yorick:** nieuw script uitrollen, éénmalig `installStravaBackfill` uitvoeren in de editor. Daarna, als de geschiedenis compleet is: telling per maand vergelijken met de Strava-connector en CTL controleren. Pas dan is R5 af.
- **Klaar als:** aantal activiteiten per maand in de Sheet = aantal volgens de Strava-connector; records, loopefficiëntie en fitheid (CTL) zijn weer gevuld; CTL wijkt hooguit 5% af van een controleberekening; niets hiervan staat online (CI-check).
- **Tests:** telling per maand; releasetest met een synthetische testset in `tests/` (niet geanonimiseerd: Strava §5.3 verbiedt ook geanonimiseerde data in een AI-context, zie R7).

### R6 — Drempels: één bron per waarde (fase 1)
- **Doel:** zones en beoordelingen op bevestigde waarden.
- **Werk:** overzicht in Meer van FTP, LTHR, drempeltempo, rustig-grens en maximale hartslag: waarde, bron, datum, status (bevestigd / voorstel). De app neemt nooit zelf een waarde over; een afwijking tussen bronnen geeft een melding. Voorstellen uit wedstrijden of tests komen als voorstel. Testmomenten (bijvoorbeeld de Vondelparkloop op 17 jan, een FTP-test op de KICKR) plant de coach in het trainingsschema.
- **Klaar als:** elke drempel heeft één bevestigde waarde met datum en methode; app en Strava gebruiken dezelfde waarden nadat Yorick ze heeft bevestigd; een conflict geeft een zichtbare melding.
- **Tests:** eenheidstest conflictdetectie; geen automatische overname.
- **Stand v4.66.5 (26 december 2026):** gebouwd: kaart Drempels in Meer (FTP, LTHR, drempeltempo, rustig-grens, maximale hartslag) met waarde, bron, datum, status en tegenstrijdige bronnen; bevestigen met methode (test, wedstrijd, labmeting, schatting, coach); zelf invullen onder Instellingen telt als bevestigd; bevestigingen gaan via je Sheet naar je andere toestellen. De berekeningen gebruiken dezelfde waarde als voorheen (`setting`). Niet gebouwd: Strava-zones vergelijken (de app leest die niet; zelf in Strava gelijkzetten). Voorstellen uit de geschiedenis: alleen het bestaande voorstel voor drempeltempo uit een wedstrijd; meer na R5. Bevestigd door Yorick op 26 december 2026: drempeltempo, FTP, LTHR en rustig-grens (gelijk aan het schema); maximale hartslag bewust leeg. FTP-test op de KICKR volgt (binnen voelt zwaarder dan buiten).
- **Wens Yorick (26 december 2026), voor R8 en R12:** als drempels door training veranderen, wil hij dat zien. Uitwerking binnen de regel 'nooit automatisch': voorstellen met één tik overnemen voor FTP (beste 20 minuten, apart binnen en buiten) en LTHR (test), en een melding als de FTP of zones in Strava afwijken van de bevestigde waarde. Garmin is niet gekoppeld. Voorstellen moeten **opvallen** (op Coach of Vandaag, niet alleen in Meer) zodra een trend over meerdere trainingen een andere drempel laat zien, niet bij één uitschieter.
- **Afgerond:** goedgekeurd door Yorick op 26 december 2026. De FTP-test op de KICKR volgt; daarna bevestigt hij de nieuwe waarde in Meer.

### R7 — Voorwaardentoets AI-verwerking (fase 1, poort voor R16)
- **Doel:** zeker weten welke data naar een taalmodel mag.
- **Werk:** de actuele [Strava API Policy](https://www.strava.com/legal/api_policy) en [Oura API- en MCP-overeenkomst](https://cloud.ouraring.com/legal/api-agreement) zelf lezen en de relevante passages vastleggen; zo nodig schriftelijk navragen. Tot dan: AI alleen via officiële koppelingen (Strava-connector; voor Oura de officiële MCP-server, als die gratis is). Oura-waarden blijven in de zondagexport (besluit Yorick, 25 december 2026); geen nieuwe automatische stroom.
- **Klaar als:** per bron staat vast wat mag (met citaat en datum); `exportText` volgt dat; een test controleert dat de export niets bevat wat niet mag.
- **Bevindingen (gelezen op 25 december 2026, v4.66.2):**
  - **Strava API Policy, ingangsdatum 1 juni 2026.** §5.3: Strava API-data en *alles wat ervan is afgeleid* ("derived from, aggregated from, anonymized from") mag niet gebruikt worden voor een AI-toepassing, uitdrukkelijk ook niet voor "ingestion into a context window". §3.5: wel toegestaan is de officiële Strava MCP, voor abonnees en hun eigen data voor persoonlijk gebruik. Gevolg: de export bevat sinds v4.66.2 ook geen [S]-markering en geen telling van Strava-activiteiten meer; de coach haalt die zelf op met de Strava-connector.
  - **Strava §5.4 (open vraag):** "You may not process or disclose Strava Data … for the purposes of analytics, analyses …" en "You may not combine Strava Data with other customer data". Onduidelijk of dit een persoonlijke app raakt die je eigen Strava-data naast je eigen schema en Oura legt; de tekst lijkt op bedrijfsanalyses gericht, maar is ruim geformuleerd. Niet zelf invullen: zo nodig navragen bij developers@strava.com (adres uit de policy). Tot dan niets veranderen aan de app.
  - **Ontwikkelen met Claude Code valt ook onder §5.3:** testuitvoer met echte Strava-getallen komt in het context window. Tests en sessies gebruiken daarom synthetische data (niet geanonimiseerd: dat verbiedt §5.3 ook) en tonen geen Strava-waarden. Raakt R5 (testset).
  - **Oura API and MCP Agreement, ingangsdatum 8 juni 2026.** §4(d): "To the extent you seek to use any Oura Data or User Data in connection with a large language model, you may … access and process such Oura Data or User Data solely through the MCP Server" en "You shall not use … the Oura API to … prompt, or otherwise provide input or data to any AI Model". User Data omvat ook "all data derived from or based upon such data" (§1). Gevolg: de Oura-waarden in de zondagexport (readiness, slaap, HRV, rust-HF uit de Oura-API) **botsen met §4(d)**. Dat staat haaks op het besluit van 25 december om Oura in de export te houden; dat besluit is aan Yorick. Wat je zelf invult in de ochtendcheck is geen Oura-data.
  - **Besluit Yorick (25 december 2026, na het lezen van §4(d)):** Oura-waarden blijven in de zondagexport. Bewust gekozen risico; mogelijk gevolg volgens §4(e): Oura kan de API-toegang intrekken. Geen nieuwe Oura-stroom naar een taalmodel erbij.
  - **Besluit Yorick (25 december 2026):** Strava maximaal blijven gebruiken. In de app alle Strava-data die in een berekening, beoordeling of advies meetelt (R8); AI-coaching over Strava via de officiële Strava-connector (§3.5). Geen navraag over §5.4. Alleen de export naar een taalmodel blijft zonder Strava-data (§5.3).
  - **Afgerond:** goedgekeurd door Yorick op 25 december 2026 (v4.66.2).

### Uitgangspunten voor R8–R16 (requirements "Advanced Hybrid Performance & Coaching Engine", 25 dec)

- **Data → interpretatie → inzicht → advies → actie → evaluatie.** Een gegeven komt alleen in de app als het in een berekening, beoordeling of advies meetelt. Ruwe streams worden niet bewaard; alleen afgeleide waarden per sessie (tijd in zones, drift, efficiëntie, per-herhaling-cijfers).
- **Geen schijnprecisie.** Elk model is een ondersteunend signaal. Elke uitkomst toont: gemeten / berekend / geschat, de bron, en "onvoldoende gegevens" als de minimale hoeveelheid data er niet is.
- **Acht soorten informatie, altijd uit elkaar gehouden** (besluit 27 december 2026): veiligheidsvoorwaarden, trainingsdoelen, werkelijk uitgevoerde trainingen, gemeten feiten, berekende indicatoren, coachinterpretaties, aanbevelingen en onzekerheden. **Onzekerheid hoort bij elke analyse**, niet als laatste stap: elk oordeel zegt welke gegevens er waren en welke ontbraken. Kritisch, eerlijk en onderbouwd; geen schijnprecisie, geen generieke feedback.
- **Analyse en progressie blijven prioriteit na R3b** (besluit 27 december 2026): Strava-analyse per type, hartslagdrift, aerobe efficiëntie, benchmarktrainingen, krachtprogressie en hersteltrends (R8–R14). Vóór elk nieuw gegeven: is het beschikbaar binnen de bestaande koppelingen en toegestaan volgens R7?
- **Geen eigen samengestelde score** (geen "readiness van de app", geen trainingscijfer). Wel losse, uitlegbare signalen.
- **Geen dubbele weging.** De readiness van Oura bevat al HRV, rusthartslag en slaap. De app weegt óf readiness óf de onderliggende waarden, nooit beide als losse argumenten.
- **Methoden** worden per berekening in `ONDERHOUD.md` vastgelegd met bron. Genoemde bronnen hieronder zijn uit het hoofd en worden bij de bouw nagelezen; staat de bron niet vast, dan staat dat erbij.
- **Bestaand behouden:** R1 (`judge.js`), signalen, ijkmomenten, logger, dubbele progressie, routines. Uitbreiden, niet herbouwen.
- **Afstemming met lopende Claude Code-trajecten:** de branch met herstel- en mobiliteitsprototypes (`proto/`) raakt de schermen van R9, R15 en R16. Die schermen pas bouwen nadat die branch is samengevoegd of afgesloten. Rekenkern (R10–R14) kan eerder, zonder schermen.
  - **Stand 26 december 2026 (in opdracht van Yorick):**
    - De integratie verloopt in stappen I0–I5 (`proto/v43/OPLEVERING-V4.3.2.md`).
    - I0 is afgerond: pijnkoppeling en id's, besluiten in `proto/v43/INTEGRATIE-I0.md`.
    - I1 staat live (v4.67.0, main `6e9a603`): testversie achter `S.settings.hm`, standaard uit. Het schrijft niets in de opslag en registreert niets.
    - I2: Yorick heeft de testversie op zijn iPhone getest en op 26 december akkoord gegeven voor main.
    - I3 is op 26 december goedgekeurd en gesplitst in I3a en I3b. **I3a** staat op main (v4.68.0):
      - de module draait binnen de app en de routines komen uit `plan.json` (11 nieuw, 16 nieuwe `mobex`);
      - de goedgekeurde regels krijgen je echte dag als invoer;
      - een afgeronde routine telt één keer als gedaan (`S.rt`, Sheet);
      - de zondagexport noemt los gedane routines.
    - **I3b** staat ook op main: pijn melden vanuit de lichaamskaart via `setPains` (P1a, P2a, P3a), met een nieuw kniegebied.
    - **ID1b herzien (26 december, Yorick):** copenhagen hoort bij de bestaande krachtcode `CPL` (Copenhagen plank). Er komt geen `CPH`.
    - **B7 in `plan.json` (26 december, Yorick):** `calfslow` is uit MOB_ENKEL_A en `calfdrop` uit MOB_ENKEL_C. Kuitbelasting zit nu alleen in Kuit en achillespees (KUIT_NA), ook op Vandaag.
    - **I4 en I5** (v4.70.0) zijn op 26 december door Yorick goedgekeurd om te bouwen ("allemaal akkoord"). Op 26 december met akkoord van Yorick op main gezet.
      - I4 (B4b): houdoefeningen worden pas 10 s langer als je daar na een routine ja op zegt, niet meer vanzelf na 6 keer.
      - I5: de schakelaar is weg; de ingang staat in Meer bij Routines en onder Weergave.
    - **Herstel & Mobiliteit 2.0** (opdracht van Yorick, 27 december). Inventarisatie in `proto/hm2/HERSTEL-AUDIT-TRACEABILITY.md`. Yorick koos voor splitsen ("Ja, zo splitsen"):
      - **P0a** (v4.73.0): tijd- en doseringsfouten, zonder regelwijziging.
      - **P0b**: veiligheidsregels en pijnflow eerst ter goedkeuring (`proto/hm2/P0B-VEILIGHEIDSREGELS-VOORSTEL.md`), daarna achter een vlag die uit staat tot een professionele review.
      - **P0b live (v4.76.0, 29 december 2026, akkoord Yorick):** vlag standaard aan. Bij een klacht krijg je advies en kies je zelf ("Voelt goed, toch doen"); alleen een alarmsignaal stopt. Yorick zag op 29 december 2026 af van een medische beoordeling. Het reviewdocument blijft beschikbaar als hij die later toch wil.
      - **P0b** (v4.74.0, branch `claude/p0b-veiligheid`): poort gebouwd achter de vlag (uit). Yorick gaf op 27 december akkoord onder voorwaarden. Activeren pas na een professionele review en zijn akkoord. Alternatief en hervatten zijn gekoppeld (I9, I10). V1, Coach en de rugbanner zijn afgestemd (K1–K5, v4.74.2). Progressie is gekoppeld aan B4b (v4.74.3). Externe review verwerkt (v4.74.4, bronnen per signaal). Open: medische beoordeling van `REVIEW-ZORGVERLENER.md`, inclusief V1 (training bij een nieuwe klacht van 1–3) voor de review.
      - P1 en P2 pas na akkoord per fase.
    - **Herstel op Vandaag** (v4.72.0, gebouwd op 26 december op verzoek van Yorick, voorstel A en 1): warming-up en cooldown bij de sessie, en een kaart "Herstel vandaag" met de keuze van de module (`advies3`). De regels van `advies3` (V1, P1, P3, P4, H4, B1, D1, F1, I1, K1; M1 vuurt in de app niet) heeft Yorick op 26 december goedgekeurd ("Akkoord, dev en main").
    - **Nog open:** een fysio of trainer kijkt de belastingsklassen en de indeling van de lichaamsgebieden na (B3a, B8a). Tot dan meldt de module dat het nog niet is nagekeken.
    - Dit traject staat los van de volgorde R3–R18. Yorick heeft het expliciet gevraagd, dus het gaat voor op die volgorde (`CLAUDE.md`, bij tegenstrijdigheid).

### R8 — Strava-data-engine (fase 2)
- **Werk:** maximale hartslag, cadans, gemiddeld vermogen (lopen en fietsen), Relative Effort, calorieën, wedstrijdtype (`workout_type`), kilometersplits, beste prestaties per activiteit (`best_efforts`), records over alle activiteiten. Per run en rit één keer de streams (tijd, hartslag, snelheid, vermogen, hoogte, helling) ophalen en daaruit afleiden: tijd in persoonlijke zones, HF-drift, aerobe efficiëntie, per-herhaling tempo en hartslag. Cache in de Sheet; nooit opnieuw ophalen wat er al is.
- **Bewust niet:** GPS-route, segmenten, kudos, materiaal, foto's.
- **Klaar als:** voor elke run en rit van de laatste 90 dagen staan de afgeleide waarden in de Sheet; een nieuwe activiteit kost hooguit 4 verzoeken; dagverbruik < 25% van de limiet; geen ruwe streams en geen nieuwe velden in de openbare repo.
- **Stand v4.69.0 (26 december 2026), vooruit gebouwd met akkoord van Yorick:** R8a (de motor) staat in het script en in de app. Nieuwe activiteit: 3 verzoeken. Achterstand: elk uur 6. Het script stopt bij 200 per dag. In de tests ook: geen ruwe streams in de Sheet. Records komen terug. Yorick heeft op 26 december het script uitgerold en `installStravaEngine` uitgevoerd; Meer toont de voortgang (bevestigd door Yorick). Nog te doen: cadans controleren (ongeveer 170 bij lopen) en controleren of Meer laat zien dat details en streams binnenkomen. R8b staat live in v4.71.0: zones per training, en voorstellen voor FTP en LTHR uit de trend, alleen omhoog en nooit automatisch, bovenaan Coach. Yorick heeft het script daarvoor op 26 december opnieuw uitgerold. De vergelijking met Strava-zones is niet gebouwd (toestemming `profile:read_all` nodig; eigen besluit). Goedkeuren pas als R4 en R5 af zijn.

### R9 — Oura-herstel-engine (fase 2)
- **Werk:** readiness- en slaap-contributors, slaapduur en -fasen, efficiëntie, latentie, bed- en opsta-tijd (regelmaat), ademhaling, temperatuur, daytime stress, veerkracht, Rest Mode, tags. Optioneel later: dagactiviteit en stappen (alleen als context op rustdagen). Niet: VO2max en cardiovasculaire leeftijd (schattingen zonder trainingswaarde naast eigen loopdata), SpO2 (nieuwe scope, weinig waarde voor training).
- **Klaar als:** elk opgehaald gegeven wordt ergens gebruikt of getoond met uitleg; geen dubbele weging (zie uitgangspunten); eigen invoer gaat voor.

### R10 — Persoonlijke baselines (fase 2)
- **Werk:** één rekenmodule voor baselines per gegeven, met venster en methode per soort data: HRV als ln(rMSSD) met 7-daags gemiddelde tegen 60-daagse norm en kleinste betekenisvolle verandering (Plews e.a., Buchheit); rusthartslag idem; slaapduur mediaan 14 tegen 60 dagen; belasting 7 tegen 28/42 dagen; efficiëntie en krachtprogressie over 28–90 dagen; gewicht 7-daags gemiddelde. Onderscheid dagvariatie, tijdelijke afwijking (≥ 3 dagen) en trend (≥ 3 weken).
- **Klaar als:** elke baseline heeft een minimale hoeveelheid data (vastgelegd per gegeven) en toont anders "nog onvoldoende"; eenheidstests met vaste reeksen voor de drie categorieën.

### R11 — Belastingsmodel (fase 2)
- **Werk:** sRPE (Foster) als basis voor alle sporten; TRIMP (Banister of Edwards) voor sessies met hartslag; tijd in zones; ATL/CTL/vorm met waarschuwing bij korte historie; monotonie en strain (Foster); belasting van intervallen, wedstrijden en kracht apart zichtbaar; herstel tussen harde sessies (uren tussen harde prikkels, regel "hard days hard"); interferentie: beendag binnen 48 uur vóór een harde run of lange duur. Geen blessurerisico als percentage; ACWR alleen als signaal (de methode staat ter discussie, o.a. Impellizzeri e.a.).
- **Klaar als:** modellen worden naast elkaar getoond, niet opgeteld of uitgewisseld; elk signaal noemt zijn drempel en bron; tests met vaste weken.

### R12 — Hardloopprestaties (fase 2)
- **Werk:** tempo bij vergelijkbare hartslag en hartslag bij vergelijkbaar tempo (vlak, rustig, vergelijkbare temperatuur waar bekend); drift en decoupling; drempeltempo en LTHR als **voorstel** uit wedstrijden en drempelsessies (R6 beslist); tempoconsistentie en pacing (eerste tegen tweede helft, te snelle start); intervalkwaliteit (verval over herhalingen, herstel-HF in de pauzes); cadansontwikkeling; hardloopvermogen alleen als het per meter consistent is; hoogte via hellingcorrectie; wedstrijdprognoses als bandbreedte, met correctie voor terrein.
- **Benchmarktrainingen** (aanvulling 27 december 2026): vaste vergelijkingssessies met een stabiel id (bijvoorbeeld drempel 4 × 8, beste 20 minuten op de fiets, vaste heuvelronde), trends over 4, 8 en 12 weken, en "onvoldoende gegevens" onder drie metingen. Analyse per type: rustig, lang, drempel (werkblokken zonder warming-up en cooling-down), interval, trail en ultra, fiets binnen en buiten apart.
- **Klaar als:** een rustige duurloop wordt beoordeeld op tijd in de rustige zone en drift, niet op tempo; elke prognose is een bandbreedte met uitleg; elk getal is gemeten, berekend of ingeschat; tests op vastgelegde voorbeeldsessies.

### R13 — Kracht en hypertrofie (fase 2)
- **Werk:** secundaire spiergroepen (halve set), bewegingspatronen (squat, hinge, lunge, push, pull, carry), gelogde sets en afgevinkte sets apart, volume per spiergroep en frequentie, plateaudetectie (geen e1RM-vooruitgang in ≥ 3 weken bij gelijk volume), afstemming beenvolume op loopvolume, wedstrijden en herstel (bestaande `groupTargets` uitbreiden).
- **Klaar als:** het weekoverzicht toont per spiergroep gelogd / afgevinkt / doel; een plateau geeft een voorstel, geen automatische wijziging.

### R14 — Trainingsevaluatie (fase 2, uitbreiding van R1)
- **Werk:** per sessie op het doel van de sessie: uitvoering, intensiteit, volume, pacing, consistentie, RPE, reactie (HF en benen de dag erna), plek in de week. Vaste vragen: wat ging goed, wat minder, doel bereikt, wat zegt dit over de ontwikkeling, aandachtspunt voor de volgende vergelijkbare sessie, aanpassing nodig. Altijd met verwijzing naar concrete cijfers en de vorige vergelijkbare sessie.
- **Klaar als:** geen generieke zinnen zonder cijfer of vergelijking; bij ontbrekende data staat welke data ontbreekt.

### R15 — Hybride coaching-engine (fase 2)
- **Werk:** transparante regels die per dag de tien vragen uit de requirements beantwoorden (doel, bedoeling sessie, recente belasting, reactie, conditie, kracht, herstel, passendheid, tegenstrijdige signalen, noodzaak) en één van acht uitkomsten geven: volgens plan, intensiteit aanpassen, volume aanpassen, alternatief, extra herstel, verplaatsen, week herzien, of geen advies wegens onvoldoende gegevens. Ingrijpen pas bij ≥ 2 onafhankelijke signalen of één rood signaal (pijn). Wedstrijden en periodisering gaan voor. Alles als voorstel; het schema verandert alleen na Yoricks akkoord.
- **Klaar als:** elke uitkomst toont de signalen die meewogen en de signalen die ontbraken; één slechte nacht of één lage HRV geeft nooit meer dan "let op"; scenariotests met vaste dagen.

### R16 — Dag-, week- en maandcoaching, dashboard en weekexport (fase 2)
- **Vooruit gebouwd (v4.66, 25 dec, op expliciet verzoek van Yorick, vóór de hernummering van deze roadmap):** Coach in één blik (sessies, km, uren, hoogtemeters tegen plan en vorige week; gaat goed / aandacht / nog te doen) en het Performance Compass, in `js/dash.js`. Dit telt niet als afronding van R16: Yorick keurt het nog goed, en de rest van R16 (Vandaag, maandoverzicht, weekexport) wacht op de afhankelijkheden hierboven en op de branch met de mobiliteitsprototypes. Herzien zodra R10–R14 er zijn.
- **Werk:** Vandaag beantwoordt eerst: hoe sta ik ervoor, word ik fitter en sterker, herstel ik voldoende, lig ik op schema, wat doe ik vandaag, wat pas ik aan, waarom. Verdieping achter een tik. Weekoverzicht en een nieuw maandoverzicht (trends, conditie, kracht, belasting, herstel, effectiviteit, plateaus, richting wedstrijden). Weekexport uitbreiden met trends, belasting en herstel binnen wat R7 toestaat (Oura blijft voorlopig in de export, besluit 25 dec).
- **Klaar als:** bestaand ontwerp (paars, Archivo, rustige schermen) blijft; Yorick heeft een week met de nieuwe schermen gewerkt en goedgekeurd.

### R19 — Wedstrijdcentrum, eerst Mozart (fase 2, besluit 27 december 2026)
- **Doel:** inzicht in je specificiteit voor Mozart (5 juni 2027, 84 km, 4.800 hm): parcours, hoogtemeters en duurvermogen, en de voortgang van je mijlpalen.
- **Stap 1 (na R3b):**
  - GPX van het parcours als lokaal bestand inlezen; het bestand blijft op je toestel en in je Sheet, niet in de openbare repo.
  - Hoogteprofiel en klimsegmenten (begin, eind, lengte, hoogtemeters, gemiddelde helling).
  - Mijlpalen uit `plan.mozart` (langste duurloop, tijd op de benen, hoogtemeters per week en per sessie, back-to-back, voeding per uur) tegen wat je echt deed. Elk getal is gemeten (Strava), ingevuld of gepland.
  - Bestaande bergvisualisatie in Seizoen blijft het hart; het wedstrijdcentrum bouwt daarop voort.
- **Stap 2 (na R12):** specificiteit (tempo per hoogtemeter bergop en bergaf uit eigen trailruns), prognose als bandbreedte, wedstrijdstrategie per segment, voeding en schoenen. Weer alleen als een gratis bron met passende voorwaarden is nagelezen.
- **Klaar als (stap 1):** een geldige GPX geeft profiel en klimmen; een kapotte GPX geeft een duidelijke fout; elke mijlpaal toont stand, doel en bron, of "onvoldoende gegevens"; niets ervan staat online; test met een synthetische GPX.

### R20 — Gedeelde oefenbibliotheek en animaties (alleen onderzoek)
- **Besluit Yorick (27 december 2026):** Eva's repository blijft voorlopig ongemoeid. Op termijn onderzoeken hoe een gedeelde oefenbibliotheek en animatiepipeline te gebruiken is zonder gebruikersgegevens, visuele identiteit of trainingslogica te mengen. Geen code tot daar een apart besluit over is.

### R17 — Voeding en Apple Health als toekomst (alleen documentatie)
- Geen bouw. Voeding loggen blijft geschrapt (v4.60) tot Yorick anders beslist. Apple Health hoort bij fase 5 (native). Een later AI-model in de app blijft mogelijk na R7 en na toestemming (kosten).

### R18 — Webapp afronden, testen en optimaliseren (fase 3)
- **Klaar als:** releasetest groen in Chromium en WebKit; handmatige test op Yoricks iPhone (beginscherm-app) van alle schermen; geen openstaande fouten met prioriteit hoog; documentatie in `ONDERHOUD.md` bij; Yorick keurt fase 3 goed. Pas daarna, en na toestemming, fase 4.

## Fases

De werkpakketten hierboven vullen fase 1 (R3–R7), fase 2 (R8–R17) en fase 3 (R18).

### Fase 1 — Audit en fundament (loopt)
- Audit gedaan (25 dec); beveiliging, synchronisatie, geschiedenis, drempels en voorwaarden: R3–R7

### Fase 2 — Webapp afronden
- Data benutten, baselines, belasting, hardlopen, kracht, evaluatie, coaching-engine, dag/week/maand, toekomst vastleggen: R8–R17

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

- **27 december 2026, na de productaudit:**
  1. Week 53 werkt de coach uit in het coachproject.
  2. R3b Betrouwbaarheid komt erbij, met voorrang.
  3. De openbare `plan.json` mag weg, maar pas nadat versleutelde route, back-up, sleutelherstel, offline werking en oude caches aantoonbaar getest zijn. Git-geschiedenis niet zelfstandig wijzigen.
  4. Centrale trainingsgrenzen (doelbereik, waarschuwing, maximum). De coach bevestigt de waarden; de app verzint er geen.
  5. Apart type voor wandelen; rust, actief herstel, mobiliteit en training apart; veiligheidsvoorwaarden blijven.
  6. Bewust overgeslagen is een eigen status.
  7. Krachtvolume: gepland, bevestigd zonder registratie, geschat en geregistreerd apart; schattingen zijn geen gemeten progressie.
  8. Versie- en releasebeheer centraal, met branches en één integratieprocedure.
  9. Eva's repository blijft ongemoeid (R20, alleen onderzoek).
  10. R19 wedstrijdcentrum, eerst Mozart.

- **25 december 2026, voeding:** geen registratie in de webapp, ook geen kleine voedingsoefening. Wacht op Apple Health (fase 5).
- **25 december 2026, Strava:** het abonnement is er al en blijft. De koppeling geeft geen extra kosten.
- **25 december 2026, zondagexport:** Oura-waarden blijven erin. R7 toetst nog wel de voorwaarden.
- **27 december 2026:** R3b afgerond en goedgekeurd (v4.74.0, iPhone-acceptatie door Yorick). De openbare `plan.json`-reserve blijft staan; weghalen hoeft niet.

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
