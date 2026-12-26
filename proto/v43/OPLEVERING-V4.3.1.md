# Herstel & Mobiliteit V4.3.1: definitieve acceptatie

25 december 2026. Alleen het prototype (`proto/v43`) is gewijzigd. Productie-app, `plan.json`, coachlogica, Sheet, sync en trainingsgegevens zijn niet aangeraakt. **Publicatiestatus (gecorrigeerd):** toen dit rapport werd geschreven, was er nog niets gecommit. Na jouw akkoord is V4.3.1 gecommit op de dev-branch `claude/funny-dirac-4dp5wg` (commit `b0123a8`) en als artifact gepubliceerd (versie 1798204360-5e00). Niets staat op main, en productie is niet gewijzigd. V4.3.2 staat in `OPLEVERING-V4.3.2.md`.

## 1 · Oorzaken

Per fout geef ik aan wat het is: een **fout in de testmethode**, een **productiefout** (in de speler zelf) of een **netwerk- of buffervertraging**. Alles is in Chromium of WebKitGTK nagebootst. Op een echte iPhone heb ik niets kunnen nagaan; waar het gedrag van iOS meespeelt, staat dat erbij.

| # | Wat je zag | Oorzaak | Soort |
|---|---|---|---|
| 1 | Resultaten dubbel, door elkaar, "½× 0.00 s" | De startknop had geen blokkade. Een tweede tik wiste de lijst, maar de eerste ronde liep door. Twee rondes gebruikten dezelfde acht video-elementen: de ene pauzeerde of verzette de video terwijl de andere aan het meten was. Nagebootst in Chromium: een dubbele tik gaf 57 regels met dubbelingen. | testmethode |
| 2 | Bij alle video's "laadt FOUT" zonder dat er iets afspeelde | De test wachtte op `canplay` bij een gepauzeerde video. Een gepauzeerde video laadt vaak niet verder dan het eerste beeld, dus dat event kwam nooit. Mijn verwachting is dat iOS zich zo gedraagt; WebKitGTK doet het aantoonbaar. Je eerdere export liet zien dat jouw iPhone wel `readyState ≥ 2` haalde, dus de video was er gewoon. | testmethode |
| 3 | Ankle rocks kwam na een fout nooit meer terug | Na een laadfout sloeg de test alle volgende stappen voor die video over (`return`). Een herhaling bestond niet. | testmethode |
| 4 | ½× soms "te traag" | De snelheid werd meteen na het instellen gemeten, zonder te controleren of de video speelde of aan het bufferen was. Buffering werd zo als een snelheidsfout gelezen. | testmethode |
| 5 | Alle acht video's tegelijk aan het laden | De oude pagina had acht `<video preload=auto>`-elementen tegelijk. Die concurreren om bandbreedte en decoders. Ik denk dat iOS het aantal gelijktijdige videodecoders beperkt, maar dat aantal ken ik niet zeker. | testmethode |
| 6 | Export zegt V4.2.1, Chrome heet "Safari" | De kop stond vast in de code, en de herkenning kende alleen "PWA of Safari". | testpagina |
| 7 | Bird dog niet getest | Ontbrak in de lijst. | testpagina |
| 8 | Na afsluiten via een directe link weer de beginhouding | `speler.html` deed `location.reload()` bij sluiten. | **productiefout** (in het prototype) |
| 9 | Spoelen naar de eindhouding mislukt (Chromium, lokaal) | De lokale testserver (Python) ondersteunt geen Range-verzoeken. Zonder Range kan een browser niet naar een plek spoelen die nog niet binnen is. **iOS Safari vraagt video altijd in stukken op en speelt zonder Range-ondersteuning niet of slecht af.** GitHub Pages ondersteunt Range volgens mij wel, maar ik kon dat hier niet controleren: die host is in deze omgeving geblokkeerd. Of de artifact-host van Claude Range ondersteunt, weet ik niet. | host (mogelijk een echte oorzaak op je iPhone) |
| 10 | Speler bevriest aan het eind van de lus (WebKitGTK, leg swings) | Met het `loop`-attribuut bleef WebKit hangen op de sprong naar het begin: wel `seeking`, nooit `seeked`. Het beeld stond stil. Of iOS dit ook doet, weet ik niet; het is dezelfde motor, maar een andere mediaketen. | **productiefout** (speler) |
| 11 | Pagina hangt eindeloos | `play()` gaf in WebKit een belofte die nooit afliep, en `AudioContext.resume()` ook. De test wachtte daar zonder tijdslimiet op. | testmethode, en een risico voor de speler |
| 12 | Geen Nederlandse stem (Chromium) | De headless Chromium hier heeft helemaal geen stemmen (0). Dat zegt niets over je iPhone. | testomgeving |
| 13 | Wake lock "geweigerd" (Chromium) | Headless Chromium weigert de toestemming. Dat zegt evenmin iets over iOS. | testomgeving |
| 14 | Geen melding als een video blijft laden | De speler toonde wel de foto van de beginhouding, maar gaf nooit aan dat de video nog laadde. Mislukte ook die foto, dan bleef het vlak leeg. | **productiefout** (klein) |

## 2 · Correcties

**Speler (`speler3.js`, `speler.html`)**
- Zelf lussen in plaats van het `loop`-attribuut: bij `ended` terug naar 0 en verder spelen. Zowel de spelervideo als de uitlegvideo doen dit nu (punt 10).
- Bewaking tegen een bevroren beeld: staat de tijd 1,2 s stil terwijl de video hoort te lopen, dan zet de speler hem een stukje door of terug naar het begin. Na drie haperingen schakelt hij naar de foto en de 2D-weergave, met de instructie in beeld.
- Komt de video na 10 s niet, dan blijft de foto staan met de melding "Video laadt nog · je ziet de beginhouding als foto". Komt de video later toch, dan neemt hij het over en verdwijnt de melding. Mislukt de foto ook, dan meteen 2D (punt 14).
- Afsluiten na een link vanuit de app gaat terug naar waar je vandaan kwam. Een losse link gaat naar de Studio met hetzelfde scenario (punt 8).
- Testhaken alleen voor het prototype: `?videofout=1` bootst een kapotte video na, `?videotraag=1` een video die niet laadt.
- Niet veranderd, want al in orde: H.264 High-profiel, 600×750, 24 fps, `moov` vooraan (faststart). Daarnaast `muted` + `playsinline`, en een poster plus een vaste foto onder de video. Elke video is 54–142 KB, alles samen met foto's 860 KB.

**Testpagina (`iphone-v43.html`, `versie.js`)**: helemaal opnieuw opgebouwd.
- Eén ronde tegelijk: de knop is geblokkeerd tijdens een ronde. Een unieke run-ID, met start- en eindtijd.
- Elke video in een eigen, nieuwe speler, één voor één, die daarna wordt opgeruimd.
- Laden: wachten op `loadeddata`. Lukt dat niet, dan eerst afspelen proberen en pas daarna oordelen.
- De snelheid (1×, ½×, ¼×) wordt gemeten aan of de tijd echt doorloopt, met één herhaling.
- Ook getest: pauze, hervatten, beginhouding, eindhouding, spiegelen en de hoeveelheid data.
- De oorzaak wordt afgeleid uit wat er binnen is:
  - MediaError: bestand of codec.
  - Weinig binnen en `waiting`: netwerk of buffer.
  - Alles binnen en toch geen beeld: browser of decoder.
- Elke test heeft een harde tijdslimiet van 60 s. Er wordt nooit eindeloos gewacht.
- Nieuwe tests:
  - Range-ondersteuning van de host, gemeten op je toestel.
  - De speler bij een kapotte en bij een trage video.
  - Bird dog.
  - Vergrendelen en terugkomen (minimaal 5 s weg).
- Vier statussen: geslaagd, mislukt, handmatig bevestigen, niet getest.
  - Piep, stem en wake lock zijn hooguit "bevestigen". Dat een functie bestaat, bewijst niet dat je iets hoort.
  - Na Ja of Nee wordt het geslaagd of mislukt.
- Herkenning van de omgeving:
  - Browsers: Safari, Chrome op iOS (CriOS), Firefox en Edge op iOS, de Claude-app en andere ingebouwde browsers (WKWebView zonder "Safari/").
  - Modus: beginscherm (`standalone`), en of de pagina in een kader draait.
  - Op basis daarvan kiest de pagina ronde A of B. Bij een ingebouwde browser waarschuwt hij.
- Het versienummer komt uit één bestand (`versie.js`, 4.3.1).
- Een voortgangsbalk, en per test een knop Opnieuw die alleen die test herhaalt.
- De handmatige checklist uit jouw punt 6 (28 punten, in drie groepen) blijft bewaard als je een link opent en terugkomt.
- Het volledige rapport is kopieerbaar.

## 3 · Nieuwe regressieresultaten

Draaien eind 25 december, alle suites na elkaar (niet tegelijk, om de CPU-time-outs van eerder te vermijden).

| Suite | Resultaat |
|---|---|
| v43 (startpoort, bibliotheek, besluiten), 390×844 en 320×568 | 35/35 en 35/35 |
| regels3_v4 · vw421 · v421 · v4 · v4b · reg4_basis | 22 · alles goed · 15 · 28 · 5 · 17 |
| v3extra_v4 · speler3_test_v4 · e2e42 · breed42 | 18 · 24 · 23 · 27 |
| v42, 390×844 en 320×568 | 20/20 en 20/20 |
| **acc431 (nieuw)**: testpagina en speler | 10/10 |
| WebKitGTK, kernroutes | 7/7 |
| WebKitGTK, nieuwe testpagina in zijn geheel | 13 geslaagd, 3 mislukt, 1 niet getest (zie onder) |

Samen 306 benoemde controles (plus de controles van vw421) in Chromium en WebKitGTK, alle geslaagd. De volledige testpagina in WebKitGTK telt daar niet bij: die staat hieronder apart.

**acc431** controleert:
- Twee keer op Start geeft één ronde, één run-ID en elke test precies één keer, met alleen de vier statussen.
- De versie in het rapport is 4.3.1.
- Na de ronde blijft geen video achter.
- Opnieuw testen verandert alleen die ene test.
- Een onderbroken ronde staat daarna niet op "bezig".
- De checklist blijft bewaard na een link.
- De herkenning klopt voor de Claude-app, Safari, Chrome op iOS en het beginscherm.
- De speler valt bij een kapotte video terug op 2D, zonder zwart vlak.
- Bij een video die 16 s wegblijft, staat de foto er binnen 1,5 s (gemeten: 0,1 s). Na 10 s komt de melding, en daarna neemt de video het over.
- Afsluiten na een link vanuit de app gaat terug; een losse link gaat naar de Studio.

**De 3 mislukte in WebKitGTK** zijn piep, stem en wake lock. Die testomgeving heeft geen geluidsuitvoer, geen stemmen en geen wake-lock-toestemming. De pagina meldt dat correct als mislukt, met de reden. "Vergrendelen" kan daar niet.

**Ook in WebKitGTK aangetoond:**
- Alle 8 video's slagen nu op 1×, ½× en ¼×, plus pauze, hervatten, begin, eind en spiegelen.
- Vóór de correcties: bevroor leg swings aan het eind van de lus; hing de pagina op `play()` en `AudioContext.resume()`; en leek pauzeren mislukt omdat WebKit na een snelheidswissel vanzelf herstartte. Dat laatste lag aan de testmethode: de speler zelf blijft bij pauze stilstaan, ook in WebKitGTK gecontroleerd.

**Een eigen fout tijdens dit werk:** één wijziging in de speler had een syntaxfout, waardoor een tussentijdse ronde 35 keer faalde. Die is hersteld, en alle bestanden zijn daarna met `node --check` gecontroleerd voordat de ronde hierboven draaide.

**Wat deze tests niet bewijzen:** dat het op je iPhone werkt. Chromium en WebKitGTK op Linux hebben andere mediaregels dan iOS, geen schermvergrendeling, geen echte aanraking en geen geluid. Ronde A en B op je eigen telefoon zijn nodig.

## 4 · De iPhone-acceptatietest

Eén test, in twee rondes, op `iphone-v43.html`.

**Ronde A, Safari**
1. Open de link **in Safari zelf**: in de Claude-app via Deel → Open in Safari. De pagina moet bovenaan "Safari" en "Ronde: A (Safari)" tonen. Staat er iets anders, stop dan en open hem opnieuw.
2. Zet het geluid aan en de stille modus uit.
3. Tik één keer op **Start de automatische test**. Raak niets aan tot de balk bij "Vergrendelen en terugkomen" staat.
4. Vergrendel dan het scherm, wacht minstens 5 seconden en ontgrendel.
5. Bevestig piep, stem en wake lock met Ja of Nee.
6. Staat er bij een test "mislukt", tik dan één keer op **Opnieuw**. Mislukt hij weer, maak dan een schermafbeelding.
7. Loop de checklist door; elke regel heeft een link. Zeg bij twijfel "mislukt".
8. Tik op **Kopieer het volledige resultaat** en stuur het mij.

**Ronde B, beginscherm**
- In het prototype kan dat niet echt. De pagina draait als Claude-artifact in een kader op claude.ai, en die kan iOS niet als losse app op het beginscherm zetten. Offline werking en de service worker zijn hier ook niet te testen: het prototype heeft geen service worker.
- Ronde B, offline en de service worker test je daarom in **de afgeschermde versie van de echte app** (zie 6, stap I2), met dezelfde testpagina.

**Geslaagd** betekent:
- geen enkele automatische test op mislukt;
- piep, stem en wake lock bevestigd;
- alle checklistpunten geslaagd.

De punten die een vakinhoudelijke beoordeling vragen ("ziet eruit als een mens", "juiste techniek") tellen alleen als jouw indruk. Dat is geen professionele goedkeuring.

## 5 · Overgebleven blokkades voor productie

1. **Niets is op iOS aangetoond.** Alles hierboven komt uit Chromium en WebKitGTK. Eerst ronde A, daarna ronde B in de afgeschermde app.
2. **Range op de echte host is niet nagegaan.** De nieuwe test meet het op je toestel. Ik verwacht dat GitHub Pages het ondersteunt, maar ik heb het niet kunnen controleren.
3. **De animaties zijn niet professioneel gevalideerd.** Ze zijn gemaakt op basis van beschrijvingen en staan in de app als "niet beoordeeld". Ze zijn niet bekeken door een fysiotherapeut of trainer. Dat blijft zo tot iemand ze heeft gezien.
4. **Belastingsklassen en de pijngebieden zijn voorlopig** (jouw besluiten B3a en B8a). Ze moeten door een fysio of trainer worden nagekeken vóór integratie.
5. **B4b raakt productie.** `mobLevel` gaat niet meer automatisch +10 s na zes keer; er komt eerst een vraag. Dat is een wijziging van een bestaande beslisregel in productie, en die doe ik pas met jouw akkoord voor die stap.
6. **De volgorde van de roadmap.**
   - Volgens `ROADMAP.md` op main start R3 en verder pas als jij dat aangeeft.
   - De schermen van R9, R15 en R16 wachten op deze branch.
   - Main staat inmiddels op v4.66.1, met het dashboard van R16 al vooruit gebouwd. Integratie moet daarop aansluiten en mag niet opnieuw bouwen wat er al is.
7. **"Coach Yorick V2.3" heb ik niet als document gevonden.** In de repo staat alleen de paragraaf "Plan-velden die de app gebruikt (v2.3)" in `ONDERHOUD.md`. Ik ga ervan uit dat je de huidige app bedoelt (v4.66.1, met plan-schema v2.3). Klopt dat niet, laat het me dan weten.
8. **De webm-reserve** wordt in WebKitGTK gebruikt, omdat daar geen H.264 is. Op iOS wordt de mp4 gebruikt. Of oudere iOS-versies de webm ooit kiezen, weet ik niet. De mp4 staat eerst, dus dat zou niet moeten gebeuren.

## 6 · Integratievoorstel binnen Coach Yorick

Uitgangspunt: **geen tweede app, geen tweede database, geen tweede registratie.** De module gebruikt wat productie al heeft. Alles staat achter een feature flag die standaard uit staat.

**Wat waar komt**

| Onderdeel | In productie bestaat al | Wat de module doet |
|---|---|---|
| Planning | `plan.json` → `routines`, `mobex`, `mobFocus`, `dailyRoutines`; `chooseMob(d)` kiest per dag | Nieuwe routines en oefeningen in die velden, met **nieuwe** id's en codes (nooit hergebruiken). `chooseMob` blijft de enige plek die kiest. De voorwaarden (VW) filteren alleen wat `chooseMob` voorstelt. |
| Beslislogica | `isQuality`, het tellen van Mozart-prikkels, het seizoen en de A-wedstrijden in `plan.json` | De goedgekeurde regels (B1a–B8a) als één functie naast `chooseMob`, met de bestaande `isQuality`, de echte belasting uit de sessies en Strava, en de A-wedstrijden uit het seizoen (taper 7 dagen). Geen eigen belastingsmodel; R11 komt later. |
| Ochtendcheck en pijn | `S.daily[d].pains` met `PAIN_LOCS` (Kuit L/R, Achilles/hiel L/R, Scheen, Knie, Heup/lies, Onderrug, Voet, Schouder), gesynchroniseerd via `enqueue('daily')` | Pijn tijdens een routine komt in **diezelfde** `pains`. De lichaamsgebieden van het prototype worden op `PAIN_LOCS` afgebeeld, en er komt geen eigen pijnlijst. Het afbeelden is werk: niet elk gebied past één op één. |
| Registratie en geschiedenis | `S.rt[datum][ID]` en `ID@sessieId`, `enqueue('routine')` en `enqueue('mob')` | Een voltooide routine registreert hier, zoals nu. Een afgebroken of alleen geoefende routine telt niet als gedaan. Dat leg ik vast met een extra veld in hetzelfde object, via een uitbreiding van `migrate()` (geen wijziging). |
| Coachomgeving en export | Zondagexport, regel "Routines: …" | Dezelfde regel, aangevuld met overgeslagen routines en pijn tijdens routines. Geen nieuwe datastroom naar buiten. R7 geldt hier niet extra, want er gaan geen nieuwe soorten gegevens mee. |
| Sync | Apps Script plus Sheet | Niets nieuws: dezelfde wachtrij. Geen nieuw tabblad en geen nieuw endpoint. |
| Beeld | — | De video's en foto's (860 KB) komen in de map `media/`. De service worker cachet ze bij het eerste gebruik en niet vooraf, zodat de eerste installatie niet zwaarder wordt. Bij twijfel kan dat ook anders. |
| Ontwerp | Paars, donker, Archivo, YW-monogram | De Studio en de speler gebruiken de bestaande variabelen (`--pur`, `--glac`, `--moss`, `--trail`). Er komt geen eigen kleurenpalet. |

**Stappen** (per stap jouw akkoord, zoals afgesproken)

- **I0 · Voorbereiding** (geen productiewijziging)
  - `git pull`.
  - Volledige back-up: een tag op main plus een export van `yorick-coach` vanaf je telefoon.
  - De pijngebieden afbeelden op `PAIN_LOCS`; dat leg ik je voor.
  - De nieuwe id's vastleggen.
- **I1 · Uitgeschakeld meeleveren.** Code en media komen in de app, achter een flag die uit staat. Niets zichtbaar.
  - De tests draaien met `run_tests.py --prev HEAD`.
  - `CACHE` en `APP_VERSION` gaan omhoog.
  - Doel: aantonen dat de bestaande app niet verandert. Je trainingsgegevens, routines en synchronisatie blijven ongemoeid.
- **I2 · Afgeschermd aan voor jou.** De flag staat aan op jouw toestel. Hier doe je ronde B (beginscherm), offline en de service worker.
- **I3 · Koppelen.**
  - `chooseMob` plus de voorwaarden.
  - Pijn naar `pains`.
  - Registratie in `S.rt`.
  - De regel in de export.
  - Pas na een week gebruik: de oude mobiliteitskaart vervangen.
- **I4 · B4b** (`mobLevel` vraagt eerst). Een aparte stap, omdat het een bestaande regel verandert.
- **I5 · Opruimen.** `proto/` van de branch afsluiten, zodat R9, R15 en R16 volgens de roadmap verder kunnen.

**Volgorde ten opzichte van de roadmap:** I0–I5 staan los van R3–R8 en raken hun rekenkern niet. Volgens de roadmap moeten ze klaar zijn vóór de schermen van R9, R15 en R16. Wanneer I0 begint, beslis jij.
