# Rapport V4.2.1 · release candidate herstel en mobiliteit

Stand 24 december 2026. Prototype in `proto/v421` (een kopie van V4.2; V4.2 zelf is ongewijzigd). Niet gecommit, niet gepusht, niet gepubliceerd. Aan de productie-app, `plan.json`, de Google Sheet en de synchronisatie is niets veranderd. Daar heb ik alleen in gelezen.

## Eerst wat niet goed is

1. **Niets is getest op een echte iPhone of in Safari.** WebKitGTK op Linux is dezelfde engine, maar zonder iOS-mediabeleid, schermvergrendeling of echte touch. De iPhone-testpagina (`iphone-v421.html`) moet jij draaien.
2. **Geen enkele oefening, animatie of fiche is door een fysio of trainer beoordeeld.** Dat staat nu bij elk beeld. Daarvoor stond het er niet bij de video's.
3. **Drie van de vier meest gebruikte oefeningen hebben nog geen bewegend beeld:** leg swings, hip flexor reach en cat-cow (samen ±106× in het schema). Alleen de kuitrek tegen de muur (±48×) heb ik in deze ronde naar videoniveau gebracht.
4. **Productie heeft al eigen mobiliteitslogica** (`chooseMob`, `chooseRug`, `mobLevel` in `js/views.js`). Die is het op één punt oneens met het prototype (enkelmobiliteit de dag vóór kwaliteit), en verzwaart mobiliteit vanzelf na 6 keer. Integreren zonder daarover te beslissen geeft twee coachlogica's. Zie besluit B1 en B4 in `BESLISREGELS-V421.md`.
5. **De nieuwe beslisregels werken in het prototype, maar zijn nog niet goedgekeurd.** Ze staan met een code in `BESLISREGELS-V421.md`. Tot je akkoord geeft, zijn het voorstellen. Het nieuwe pijnvenster zegt dat er ook bij; de andere schermen nog niet.

## 1 · Coachlogica

**De tegenstrijdigheid:** op de rustdag vóór "Drempel 4 × 8 min" werd de kuitroutine voorgesteld, terwijl de kaart zei "niet vlak vóór een training". Het had drie oorzaken:
- de voorwaarden waren alleen tekst;
- de motor zag kwaliteit alleen aan het type `interval`;
- het testscenario verwachtte het foute advies.

**Opgelost met één bron.** `voorwaarden421.js` (`VW`) bevat per routine (36 routines) wanneer hij past en wanneer niet. Drie dingen lezen uit die ene bron:
- het advies;
- de routinekaart ("Wanneer", "Niet doen als", "Vandaag");
- een laatste controle die elk voorstel weghaalt dat de voorwaarden niet doorstaat.

Kwaliteit herkent het prototype nu op dezelfde manier als je app (`isQuality`). Dat komt overeen op alle 73 sessies in `plan.json`.

**Hybride belasting.** Gecontroleerd met een eigenschapstest over 50.400 combinaties:
- 15 soorten sessie gisteren, vandaag (ook twee sessies) en morgen;
- 7 ochtendchecks;
- 2 weekbelastingen.

Op de V4.2-motor vond die test 2.122 fouten, op V4.2.1 nul. Twee sessies op één dag (23 dagen in je schema) krijgen nu elk een eigen kaart met warming-up.

**Na een pijnmelding** begint geen volgende oefening voor hetzelfde lichaamsgebied vanzelf, aan dezelfde kant. Je krijgt drie keuzes:
- overslaan (aanbevolen);
- toch doen, alleen zolang het geen pijn doet;
- stoppen.

Dat geldt ook voor pijn die je eerder vandaag meldde. Andere gebieden en de andere kant lopen gewoon door; een test controleert dat per stap.

## 2 · Voortgang

- **Kalender:** echte ISO-weken uit datums, in hetzelfde formaat als `plan.json`. 2026 heeft 53 weken. De hertest na de meting van wk 52 valt in "wk 2 van 2027 (11 – 17 jan)", niet in "wk 55". Getest over alle dagen van 2020–2031.
- **Ontbrekend versus geen klachten:** per sessie is de pijnvraag "nee", "ja" of onbekend. Een week met een onbeantwoorde vraag toont "?", nooit een vinkje. Een ontbrekende gevoelstik is een gat, geen nul. Traject en weekreview zeggen hoeveel er ontbreekt en dat dat niet als "geen klachten" telt.
- **Eén bron (`voortgang421.js`):** grafiek, tabel, traject, aandachtspunt, kaart en weekreview halen hun cijfers en zinnen daaruit. De oude vaste teksten zijn weg. Die spraken elkaar tegen: de aanleiding zei "3,5 tot 4 cm verschil", de metingen gaven 4 tot 4,5 cm.
- **De lopende week** telt niet mee in percentages en is gemarkeerd.
- **Geen automatische verzwaring:** blijft vooruitgang uit, dan noemt het traject keuzes. Verzwaren is er één van, alleen als jij hem kiest. Getest over alle combinaties van antwoord, pijn en aantal hertesten.

## 3 · Oefenbibliotheek en animaties

Volledig overzicht in `INVENTARIS-V421.md`:
- 85 oefeningen en 36 routines;
- per oefening het gebruik in je schema, het beeld, de fiche, wat ontbreekt en de prioriteit.

Het gebruik is een schatting uit `plan.json`. Je echte registraties staan niet in de repo, en de keuze tussen mobiliteitsvarianten heb ik gelijk verdeeld aangenomen.

- **Nieuw: kuitrek tegen de muur als video.** Zelfde model, licht en kleur als ankle rocks.
  - Gecontroleerd in het model: knie gestrekt (0,4°), voorvoet tegen de muur, hiel op de vloer, achterste voet plat.
  - Twee eerdere versies waren fout: de hiel stond omhoog en de achterste voet zweefde. Ik heb dat gezien en gecorrigeerd voordat ik renderde.
  - De beweging is klein (±5 cm), zoals bij een statische rek.
- **"Niet beoordeeld" overal:** bij elke video en 2D-animatie, in de speler en op de oefeningkaart, met uitleg in de tooltip. Ook in de kwaliteitsmatrix betekent "compleet" bij *Professionele validatie* alleen "veld ingevuld"; dat staat in de inventaris.
- **De prioriteitenlijst in de Studio** las nog "kwaliteitsproef gemaakt" en "niet in de bibliotheek" voor oefeningen die al lang een video hebben. Die status komt nu uit de werkelijke bestanden.

## 4 · Integratie, iPhone, offline

**De iPhone-testlink.** Twee oorzaken:
- Elke navigatiebalk in de gepubliceerde V4.2 wees naar `iphone-v41.html`. Dat bestand zat niet in de bundel.
- De balk liep op een telefoon van het scherm af, zonder te wrappen. Daardoor was de laatste link, juist de iPhone-test, onbereikbaar.

Allebei opgelost in het bouwscript, dat nu elke lokale link controleert.

Daarnaast zat er een fout in de testpagina zelf: de controle "tussenstand bewaren" schreef `proto-v42-test` en las `proto-v41-test`. Die werd dus altijd rood.

**Offline.** Getest op een kopie van `main` (alleen gelezen), met een server die zoals GitHub Pages bereikverzoeken (206) beantwoordt:
- De productie-service-worker zet een video die één keer online is afgespeeld in de cache.
- Offline speelt hij in Chromium.
- In Safari kon ik dat niet testen. Safari is strenger met bereikverzoeken; dat blijft een risico tot je het op de iPhone hebt gecontroleerd.
- De videobestanden staan niet in de vaste cachelijst. Een video die je nog nooit hebt gezien, valt offline terug op 2D of de lichaamskaart, met een melding. Dat werkt al zo.

**Timers, hervatten en bewaren** blijven zoals in V4.2:
- timers volgen de klok;
- pauze bij vergrendelen;
- hervatten na herladen met `?bewaar=1`.

Alle bijbehorende suites zijn groen, ook in WebKitGTK.

## 5 · Regressietests

Alles op `proto/v421`, Chromium tenzij anders vermeld:

| Suite | Wat | Uitslag |
|---|---|---|
| regels3_v4 | 22 advies-scenario's, waaronder rustdag vóór drempel, rustig morgen en twee sessies | 22 goed, 0 fout |
| vw421 | eigenschapstest, 50.400 combinaties; kwaliteit gelijk aan productie | 0 fouten (V4.2: 2.122); 73 van 73 |
| v421 (nieuw) | pijnblokkade, ISO-weken, ontbrekend ≠ geen klachten, één bron, geen verzwaring | 15 goed, 0 fout |
| v4 | V4-fouten en randgevallen | 28 goed, 0 fout |
| v4b | video's laden en spelen | 5 goed, 0 fout |
| reg4_basis | registratie, sluiten, afbreken | 17 goed, 0 fout |
| v3extra_v4 | alle scenario's renderen | 18 goed, 0 fout |
| speler3_test_v4 | speler: pauze, venster, tijd, toetsenbord | 24 goed, 0 fout |
| v42 (390 × 844) | V4.2-fouten en traject | 20 goed, 0 fout |
| v42 (320 × 568) | idem op klein scherm | 20 goed, 0 fout |
| e2e42 | echte klikken door de hele app | 23 goed, 0 fout |
| breed42 | elke startknop, overloop, axe-toegankelijkheid | 27 goed, 0 fout |
| webkit42 | kernroutes in WebKitGTK | 5 goed, 0 fout |

Totaal 224 controles plus de eigenschapstest, 0 fout. Na de laatste wijziging (korter bronlabel in de speler) heb ik alleen speler3, breed42 en v4b opnieuw gedraaid, ook groen; de bouw van de publicatie (niet gepubliceerd) vond 76 bestanden en 0 kapotte links.

**Testen die ik heb aangepast, en waarom:**
- Testen die "een rustdag mét kuitvoorstel" nodig hadden, gebruiken nu het scenario *rustdag, morgen rustig*. Op de oude rustdag (morgen drempel) stelt de module de kuitroutine terecht niet meer voor. Dat staat als commentaar in elke testfile.
- Eén e2e-test kiest nu bewust "toch doen" in het nieuwe pijnvenster.
- Eén test (v42 #16) faalde eerst door een datafout van mijzelf. Ik had een fictieve meting weggehaald; die staat weer terug.

## Integratievoorstel: concreet, en pas na jouw akkoord per stap

Principe: **één plek voor gegevens, één plek voor beslissingen, één plek voor routines.** Het prototype mag niets dubbel invoeren.

| Stap | Wat | Raakt | Waarom zo |
|---|---|---|---|
| I-1 | `voorwaarden421.js` als `js/vw.js` toevoegen, met `isQuality` uit `core.js` in plaats van een kopie | code (nieuw bestand), sw.js `CORE`, `CACHE` ophogen | Eén definitie van kwaliteit. Nu staat hij in het prototype als kopie. |
| I-2 | `chooseMob` en `dailyList` laten filteren door `VW.mag`. Niet vervangen. | `js/views.js` | Productie blijft kiezen *welk* gebied; VW zegt alleen of het *vandaag mag*. Zo is er één beslisser per vraag. Vereist eerst besluit B1. |
| I-3 | Routines blijven in `plan.json` (`routines`, `mobex`, `mobFocus`). Het prototype krijgt geen eigen routinelijst. Nieuwe routines (KUIT_NA, ONDH_*) als nieuwe codes in `plan.json`, via de coach. | `plan.json` | Geen dubbele routines. Codes nooit hergebruiken. |
| I-4 | Registratie: `S.rt[datum][code] = tijdstip` blijft het enige "gedaan". Status, pijnplekken en gevoel komen in een nieuw veld `S.rtx[datum][code]`. Alleen een uitbreiding van `migrate()`. | `js/core.js` (migrate), `localStorage` (sleutel ongewijzigd) | `mobHist`, `weekCount`, de weekcheck en de sync lezen `S.rt` en blijven werken. |
| I-5 | Synchronisatie van `S.rtx` naar de Sheet | `sync/Code.gs`, Google Sheet | Pijnplekken zijn gezondheidsgegevens. Alleen naar je eigen Sheet, nooit naar de repo. Aparte toestemming. |
| I-6 | Speler en Studio als scherm onder Meer, Vandaag toont alleen de kaarten | `index.html`, `js/app.js`, `css/app.css` | Vandaag blijft rustig. De warming-up hoort bij de sessie, zoals nu. |
| I-7 | Voortgang: het traject en de grafiek, gevoed door `S.rtx` en `mobTests` | `js/insight.js` | Geen streefwaarden zoals "≥ 10 cm"; dat vraagt een besluit van je coach. |
| I-8 | Weekevaluatie: de regels uit `weekReview` als extra blok in de bestaande coachexport | `js/coach.js` | Eén weekoverzicht, geen tweede. |
| I-9 | Video's: in een aparte cache, vooraf geladen bij installatie op wifi, met de bestaande 2D-terugval | `sw.js` | Offline zeker in plaats van "als je hem al eens zag". Eerst op de iPhone testen. |

Elke stap is een release met `CACHE`- en `APP_VERSION`-ophoging en met de upgradetest `python3 tests/run_tests.py --prev HEAD`. Volgorde: I-1 → I-4 → I-2 → I-6 → I-3 → I-7 → I-8; I-5 en I-9 los. De identiteit blijft zoals in de app: zwart en titanium, amethistpaars als merkkleur, Archivo. Het prototype gebruikt dezelfde stylesheet als `main`.

## Bestanden

- Prototype: `proto/v421/index.html`, `speler.html`, `iphone-v421.html`.
- Nieuw:
  - `voorwaarden421.js`, `voortgang421.js`;
  - `video/wallcalf.*`;
  - `tests/v421.js`, `tests/vw421.js`.
- Documenten: `BESLISREGELS-V421.md`, `INVENTARIS-V421.md`, dit rapport.
- Renderbron (buiten de repo): `scratchpad/mh/wallcalf.py`.
