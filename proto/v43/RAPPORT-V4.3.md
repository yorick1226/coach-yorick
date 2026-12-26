# Rapport V4.3, release candidate

Stand 24 december 2026. Alles staat in `proto/v43`. In de productie-app, `plan.json`, de coachlogica, de Google Sheet, de synchronisatie en de repository is niets veranderd. **Publicatiestatus (gecorrigeerd 25 december):** op 24 december was nog niets gecommit. Daarna is het prototype na jouw akkoord gecommit op de dev-branch `claude/funny-dirac-4dp5wg` en als artifact gepubliceerd. Main en productie zijn niet gewijzigd.

## Eerst wat niet goed is of nog openstaat

1. **De beslisregels zijn op 24 december goedgekeurd** (B1a, B2a, B3a, B4b, B5b, B6a, B7a, B8a). B1, B5 en B7 zijn verwerkt en getest; B4 hoort bij productie. De klassen en de pijngebieden blijven voorlopig tot een fysio ernaar kijkt. Zie `BESLISREGELS-V43.md`.
2. **Geen enkel beeld is professioneel beoordeeld.** Er zijn nu 15 van de 85 oefeningen met beeld (8 video, 7 animatie). Dat zijn er meer dan de 9 uit V4.2.1, maar het is nog steeds een minderheid.
3. **De heupbuiger en de leg swings zijn op 25 december opnieuw gerenderd.** De arm gaat nu gestrekt omhoog zonder langs het gezicht te gaan, en het steunbeen bij de leg swings heeft een zachte knie. Heupbuiger, cat-cow en bird dog hebben nu ook richtingspijlen. Details staan in `PRODUCTIEPLAN-ANIMATIES-V43.md`. Bij het testen vond ik nog een fout uit V4.3: bij de vier nieuwe video's sprong de knop "Eind" naar een ongeldig tijdstip, omdat de eindhouding ontbrak. Dat is hersteld en er is een test voor.
4. **Het zwarte vlak heb ik in Chromium niet kunnen nabootsen.** De oorzaak is waarschijnlijk dat Safari een video pas bij het afspelen decodeert. Dat is aannemelijk, maar niet op een iPhone vastgesteld. De oplossing (een vaste beginafbeelding onder de video) werkt in Chromium, ook als de video 9 seconden vertraagd binnenkomt. Of hij op jouw iPhone werkt, moet stap B4 uit het acceptatieplan uitwijzen.
5. **Safari op iOS is niet getest.** Alleen Chromium en WebKitGTK. Het acceptatieplan is daarvoor.
6. **Enkel & kuit A en C en ONDH_DRUK** bevatten geen kuitbelasting meer (B7a). **Onderhoud, rustige week** houdt ze, op jouw keuze. Tibialis raises telt nu als stabiliteit en blijft in Enkel & kuit A.

## 1 · Coachlogica: één startpoort

**De fout.** In het scenario "Mozart-blok: dag na een lange bergtraining" startte Studio → Aandachtspunt de kuitroutine. Vandaag raadde die dag alleen comfort aan. Alleen Vandaag controleerde de voorwaarden; acht andere ingangen deden dat niet. De volledige oorzaak staat in `BESLISREGELS-V43.md`.

**Nu.** Elke ingang vraagt één functie, `VW.startStatus`, om een van drie standen:
- **Aanbevolen**: de module stelt hem vandaag voor.
- **Zelf gekozen**: je kiest hem zelf. Raadt de module hem af, dan staat de reden erbij en mag je toch starten.
- **Past vandaag niet**: geen startknop. Je ziet de reden en een alternatief ("Wel vandaag: Na de duurloop").

Die stand komt overal uit dezelfde functie en wordt overal hetzelfde getoond. De ingangen zijn Vandaag, het aandachtspunt, favorieten, recent, de lichaamskaart, de bibliotheek (Voor jou, Routines, Oefeningen), de eigen routine, oefenen, hervatten en directe links naar de speler. Alleen de warming-up uit je plan blijft vrij.

**Waarom een losse oefening ook geblokt kan zijn.** Elke oefening heeft nu een belastingsklasse (zie onderdeel 5). Spierkracht en belastbaarheid zijn een trainingsprikkel. Zo'n oefening, of een routine waar er een in zit, krijgt dezelfde voorwaarden als de kuitroutine. Daardoor zijn de langzame calf raise en Enkel & kuit A in het Mozart-scenario ook geblokt. Cat-cow en bird dog niet.

## 2 · Speler: beeld en teller

| Probleem | Oorzaak | Oplossing | Getest |
|---|---|---|---|
| Zwart vlak vóór de start (ankle rocks) | Waarschijnlijk decodeert Safari pas bij afspelen; dan heeft de video nog geen beeld | Het eerste beeld staat als jpg onder de video. De video wordt pas zichtbaar als hij een frame heeft. Hetzelfde geldt in de uitleg en op de oefenkaart. | Chromium, ook met 9 s vertraagde video; iPhone nog niet |
| Voeten en hielen afgesneden in de uitleg | `object-fit: cover` met een maximale hoogte sneed onder en boven af | `contain` in een vak van 4:5, nooit bijsnijden | 320 × 568, 375 × 667, 390 × 844, 430 × 932, liggend 844 × 390: 70 metingen bij 14 oefeningen, geen beeld buiten het vlak |
| Herhalingsteller leek te meten | "3 van 8 · telt op tempo" | "3 van 8 · begeleid. De app telt het tempo, je beweging wordt niet gemeten." | Test |

## 3 · Animaties

- **Nieuw: vier video's.** Leg swings, heupbuiger met reik, cat-cow en bird dog. Alle vier met hetzelfde 3D-figuur en dezelfde belichting, met hints per fase. Overal staat "niet beoordeeld". Bird dog is het tweede deel van de rugroutine.
- **Productieplan.** Het plan staat in `PRODUCTIEPLAN-ANIMATIES-V43.md`. Het legt de eisen vast: één figuur, realistische gewrichten via IK, de camera op het kritieke punt, bereik in beeld, links en rechts, fases en een beginbeeld. De volgorde is gebaseerd op gebruik, belang voor de Mozart Ultra en foutkans.
- **Indeling van het beeld.** Video, animatie, statische illustratie en professioneel beoordeeld staan als vier aparte soorten in de app en in het plan. Statische illustraties maak ik bewust niet, en ook dat staat in het plan.

## 4 · Studio: visueel

- **Kop.** Het YW-merk staat erboven, met een duidelijke titel en één regel uitleg: "Beweging, herstel en belastbaarheid. Op jouw plan afgestemd."
- **Lichaamskaart.** Studiolicht met een amethist gloed onderaan en een diepere schaduw.
- **Knie-naar-muur-grafiek.** De losse staafjes zijn vervangen door een doorlopende band voor de meetfout. Links is amethist en rechts titanium (eerder turquoise, dat buiten het palet viel). De laatste waarde staat groot naast de lijn.
- **Oefenkaarten.** Een oefening met video toont een foto als miniatuur. Een oefening zonder beeld toont een rustige tegel met het teken van de belastingsklasse, in plaats van de tekst "nog geen illustratie".

**Wat ik niet heb gedaan.** Ik heb de lichaamskaart niet opnieuw getekend en de andere grafieken (gevoel, routines per week) niet herontworpen. Ze vallen nu wel in hetzelfde palet. Een echte herziening van de lichaamskaart vraagt een nieuw figuur in dezelfde 3D-stijl als de video's. Dat is werk voor fase 2.

## 5 · Inhoud

### Belastingsklassen

Elke oefening, ook in de routines, heeft precies één klasse. De test controleert dat er geen gaten zijn. Vóór V4.3 hadden zes codes in routines geen klasse; in V4.3 zijn dat er nul.

| Klasse | Aantal | Voorbeelden | Prikkel met hersteltijd |
|---|---|---|---|
| Bewegingsbereik | 42 | cat-cow, ankle rocks, couch stretch, leg swings | nee |
| Stabiliteit | 13 | bird dog, side plank, curl-up, dead bug, tibialis raise (sinds 24 december) | nee |
| Voorbereiding en activatie | 17 | A-skip, glute bridge, strides, Y-T-W | nee |
| Spierkracht | 4 | Nordic, Copenhagen, single-leg bridge, band eversie | **ja** |
| Belastbaarheid (pees, excentrisch) | 6 | langzame calf raise, calf drop, pogo, step-down, Spanish squat | **ja** |
| Subjectief herstel | 3 | ademhaling, benen tegen de muur, child's pose | nee |

Onzeker: de grens tussen stabiliteit en kracht. Een side plank van 60 seconden kan voor jou al kracht zijn. Laat dit nakijken (besluit B8).

### Overlap tussen de routines

Er zijn 36 routines in de catalogus, plus 3 onderhoudsvoorstellen uit V4.2. Paren met minstens de helft van de oefeningen gemeen:

| Routines | Gemeen | Voorstel |
|---|---|---|
| Warming-up easy, warming-up lang, brick-wissel | volledig gelijk (leg swings, ankle rocks) | Eén routine "Inlopen", met de brick als variant (eerst 2 min rustig fietsen eruit) |
| Na de duurloop, avond, na het fietsen | couch stretch en open book (2 van 3) | Eén comfortroutine met keuze; "na het fietsen" voegt alleen de heupbuiger toe |
| Kuit (KUIT_NA) en onderhoud druk (ONDH_DRUK) | ankle rocks en excentrische kuit | Excentrische kuit alleen in KUIT_NA (besluit B7) |
| Warming-up kwaliteit en wedstrijd | drills en strides | Laten zo: de wedstrijdversie is bewust korter |

Ankle rocks staat in 10 routines en leg swings in 6. Pallof press staat in de bibliotheek maar in geen enkele routine.

### Wat ontbreekt voor een hybride atleet en de Mozart Ultra

Dit zijn voorstellen. Ik heb niets toegevoegd: nieuwe routines horen via de coach in `plan.json`.

- **Afdalen.** Een korte belastbaarheidsroutine voor het bovenbeen (step-down en Spanish squat) op rustige dagen in het trailblok. Hij staat nu nergens in je plan, terwijl de Mozart veel dalen heeft. Klasse: belastbaarheid, dus met dezelfde voorwaarden als de kuit.
- **Heup zijwaarts.** Een kracht- en stabiliteitsoefening voor de heupabductoren (zijwaarts been heffen of side plank met heupabductie) voor technisch terrein. Nu alleen als activatie.
- **Na een wedstrijd.** De eerste twee dagen na een wedstrijd laat C1 geen comfortroutine toe. Een routine van 5 minuten met ademhaling en benen tegen de muur zou dat gat vullen. Of dat zinvol is, weet ik niet zeker: het effect is hoogstens comfort.
- **Stokken.** Als je bij de Mozart met stokken loopt, mist er schouder- en tricepsuithoudingsvermogen. Dat weet ik niet; jij of de coach wel.

### Wat onderbouwd is en wat een coachkeuze is

Alle bronnen hieronder heb ik op 24 december 2026 opgezocht. Bij de meeste heb ik alleen de samenvatting gelezen, niet de volledige tekst. Getallen komen uit die samenvattingen.

| Regel of bewering | Onderbouwd? | Bron |
|---|---|---|
| Rekken vergroot het bereik kortdurend; statisch lang rekken vlak vóór een prestatie kan die iets verlagen | ja, review | Behm e.a. 2016, Appl Physiol Nutr Metab 41(1):1–11 |
| Rekken na inspanning versnelt herstel van kracht of spierpijn niet aantoonbaar | ja, review (weinig en zwak bewijs) | Afonso e.a. 2021, Front Physiol 12:677581 |
| Foamrollen: kleine effecten op bereik en spierpijn | ja, meta-analyse | Wiewelhove e.a. 2019, Front Physiol 10:376 |
| Zware langzame en excentrische kuitbelasting zijn een behandeling bij chronische achillespeesklachten | ja, maar bij klachten, niet als preventie bij gezonde lopers | Alfredson e.a. 1998, Am J Sports Med 26(3):360–366 (15 deelnemers, geen controlegroep); Beyer e.a. 2015, Am J Sports Med 43(7):1704–1711 (RCT) |
| Doorlopen tijdens kuitbelasting kan met een pijnmonitormodel | ja, RCT, bij achillespeesklachten | Silbernagel e.a. 2007, Am J Sports Med 35(6):897–906 |
| Nordic hamstring vermindert hamstringblessures | ja, meta-analyse in vooral teamsporten; niet specifiek bij lopers | van Dyk e.a. 2019, Br J Sports Med 53:1362–1370 |
| Copenhagen-oefening vermindert liesklachten | ja, één cluster-RCT bij semiprofessionele voetballers | Harøy e.a. 2019, Br J Sports Med (DOI 10.1136/bjsports-2017-098937) |
| Balanstraining na een enkelverstuiking vermindert nieuwe verstuikingen | ja, RCT | Hupperets e.a. 2009, BMJ 339:b2684 |
| Knie-naar-muur is een betrouwbare meting | ja, bij 13 gezonde mensen | Bennell e.a. 1998, Aust J Physiother 44(3):175–180 |
| McGill-oefeningen: wervelkolom stabiel bij weinig belasting | mechanisch (lab), klinisch beperkt | McGill en Karpowicz 2009 (lab); systematische review 2022 als preprint, niet peer-reviewed |
| Cat-cow, leg swings, open book en de meeste mobiliteit | **geen eigen onderzoek gevonden**; effect vermoedelijk comfort en voorbereiding | geen |
| Geen kuitbelasting de dag vóór of na een lange of zware dag (K1, K1g, V5) | **coachkeuze**, afgeleid van het idee dat een peesprikkel hersteltijd vraagt | geen directe bron |
| Drempels 18 km, 90 min, 600 hm | **coachkeuze** | geen |
| Belastingsklassen en de grens kracht en stabiliteit | **coachkeuze** | geen |
| Na pijn: geen volgende oefening voor hetzelfde gebied vanzelf (V3) | **coachkeuze**, voorzichtigheid | geen |
| Geen automatische verzwaring (V4) | jouw eis | geen |

Geen enkele tekst in de app belooft sneller herstel of blessurepreventie door mobiliteit. Waar het effect onbekend is, staat dat er.

## 6 · Bibliotheek

- **Voor jou** is de nieuwe eerste weergave. Je kiest eerst een doel: voorbereiden, herstellen, ontwikkelen of onderhouden. Daarna optioneel waar je bent (thuis, sportschool, hotel, buiten, bergen) en voor welke sport. Je ziet dan zes routines, met wat vandaag past bovenaan en wat niet past onderaan. Daaronder staan je favorieten. Warming-ups verschijnen alleen bij "Voorbereiden", omdat ze bij je training horen.
- **Routines** werkt zoals eerst, maar met dezelfde status op elke kaart.
- **Oefeningen.** Je zoekt op naam of gebied en filtert in drie keuzelijsten: belastingsklasse, soort beeld en sport. Er zijn snelfilters voor favorieten, "voorgesteld" en "beoordeeld door fysio (0)". Eerst zie je 12 oefeningen; met "Toon nog" komen alle 85 in beeld. Elke kaart toont de klasse en het beeld ("Video · niet beoordeeld" of "Geen beeld").
- **Per routine** staan doel, fase en omgeving uit `routines42.js` in het routinevenster. Sport werkt als filter in Voor jou, maar staat nog niet op de kaart.

## 7 · Tests

Alle tests draaien op `proto/v43` in Chromium, tenzij anders vermeld.

| Suite | Wat | Uitslag |
|---|---|---|
| v43 (nieuw), 390 × 844 | alle ingangen in het Mozart-scenario, 22 scenario's zonder tegenstrijdigheid, ontbrekende gegevens, beginbeeld bij trage video, uitleg zonder bijsnijden, teller, nieuwe video, bibliotheek (Voor jou, hotel, filters, alle 85, favorieten), klassen zonder gaten, geen localStorage | 35 goed, 0 fout |
| v43, 320 × 568 | idem op het kleinste scherm | 35 goed, 0 fout |
| regels3_v4 | 22 advies-scenario's | 22 goed, 0 fout |
| vw421 | eigenschapstest, 50.400 combinaties | 0 fouten |
| v421 | pijnblokkade, ISO-weken, ontbrekend is geen "geen klachten" | 15 goed, 0 fout |
| v4, v4b | V4-fouten, video's, iPhone-pagina | 28 en 5 goed, 0 fout |
| reg4_basis | registratie, sluiten, afbreken | 17 goed, 0 fout |
| v3extra_v4 | scenario's, bibliotheek, offline, geen localStorage | 18 goed, 0 fout |
| speler3_test_v4 | timers, pauze, hervatten, toetsenbord | 24 goed, 0 fout |
| v42 (390 en 320) | traject en V4.2-fouten | 20 + 20 goed, 0 fout |
| e2e42 | echte klikken door de hele app | 23 goed, 0 fout |
| breed42 | elke startknop, overloop, axe-toegankelijkheid | 27 goed, 0 fout |
| webkit42 | kernroutes in WebKitGTK, plus nieuw: Mozart-poort en beginbeeld | 7 goed, 0 fout |
| beeldvulling | 14 oefeningen met beeld × 5 schermformaten | 70 metingen, 0 problemen |

Samen 296 controles, plus de eigenschapstest en de beeldmetingen: 0 fout. Na de laatste tekstwijziging (kleine letter in het blokkadevenster) heb ik v43 en v4 opnieuw gedraaid; die zijn groen. Na je besluiten van 24 december (B1, B5, B7) heb ik alle suites opnieuw gedraaid, ook WebKitGTK: alles groen. Op 25 december, na de nieuwe renders en de ontbrekende eindhoudingen, heb ik alles opnieuw gedraaid. v3extra_v4 faalde één keer toen hij tegelijk met WebKit liep (waarschijnlijk een time-out door een volle processor); twee herhalingen apart waren groen.

**Testen die ik heb aangepast, en waarom:**
- Directe links naar KUIT_NA, Enkel & kuit A en C gebruiken nu het scenario "rustig morgen". De standaard-rustdag heeft morgen een drempeltraining, en dan blokkeert de nieuwe poort die routines terecht.
- Bibliotheektests gaan eerst naar "Oefeningen", omdat "Voor jou" nu de eerste weergave is. Het filter heet nu "Beoordeeld door fysio".
- De iPhone-pagina heet `iphone-v43.html`. Het oude scenario "Enkel & kuit A" opent met "rustig morgen".

## 8 · Integratievoorstel, in fasen

Het principe blijft: één plek voor gegevens, één voor beslissingen, één voor routines. Elke fase is een aparte release, met `CACHE` en `APP_VERSION` opgehoogd en de upgradetest. Ik begin pas aan een fase na jouw akkoord op die fase.

| Fase | Wat | Raakt | Voorwaarde |
|---|---|---|---|
| 0 | Beslisregels goedkeuren (B1–B8). iPhone-acceptatie A en B uitvoeren. | niets | jouw antwoorden |
| 1 | `js/vw.js` met voorwaarden, belastingsklassen en `startStatus`. Productie gebruikt hem nog nergens. | nieuw bestand, sw.js | fase 0 |
| 2 | Eén startpoort in productie: `dailyList`, `chooseMob` en elke startknop vragen `startStatus`. Productie kiest nog steeds *welk* gebied; de poort zegt alleen of het *vandaag mag*. | `js/views.js`, `js/app.js` | besluit B1 (botsing met `chooseMob`) |
| 3 | Speler met beginbeeld, contain en de nieuwe teller. Video's in een aparte cache. | `js/`, `css/app.css`, `sw.js`, `video/` | fase 2; iPhone B4, B5 |
| 4 | Registratie uitbreiden: `S.rtx[datum][code]` naast `S.rt` (alleen `migrate()` uitbreiden, sleutel `yorick-coach` blijft) | `js/core.js` | fase 3 |
| 5 | Studio onder Meer: lichaamskaart, bibliotheek met Voor jou, Ontwikkeling | `index.html`, `js/`, `css/` | fase 4 |
| 6 | Routines samenvoegen en nieuwe routines via de coach in `plan.json` (nieuwe codes, nooit hergebruiken) | `plan.json` | besluiten B7 en overlap |
| 7 | Synchronisatie van `S.rtx` naar je Sheet | `sync/Code.gs` | apart akkoord: pijnplekken zijn gezondheidsgegevens |

Volgorde: 0 → 1 → 2 → 3 → 4 → 5 → 6. Fase 7 staat los.

## Bestanden

- Prototype: `proto/v43/index.html`, `speler.html`, `iphone-v43.html`
- Nieuw of gewijzigd in V4.3: `voorwaarden421.js` (klassen, startStatus, K1g), `app3.js` (poort, bibliotheek, grafiek), `speler3.js` (beginbeeld, teller), `speler.html` (poort bij directe link), `video43.js` en vier video's in `video/`, `v3.css`
- Schermafbeeldingen: `shots43/` (11 stuks)
- Documenten: `BESLISREGELS-V43.md`, `PRODUCTIEPLAN-ANIMATIES-V43.md`, `ACCEPTATIE-IPHONE-V43.md`, dit rapport
- Tests: `tests/v43.js` (nieuw) en aangepaste bestaande suites
