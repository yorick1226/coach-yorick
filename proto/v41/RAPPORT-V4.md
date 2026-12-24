# Herstel en mobiliteit V4: rapport

Datum 24 december 2026. Alles staat in `proto/v4/`. Er is niets gecommit, gepusht of gepubliceerd. De productie-app, `plan.json`, de coachlogica, de synchronisatie en je trainingsgegevens zijn niet aangeraakt. Het prototype gebruikt geen `localStorage`. Een tussenstand blijft alleen bewaard met `?bewaar=1`, en dan in `sessionStorage` onder de sleutel `proto-v4-herstel`.

## 1. Eerst wat nog niet goed is

- **WebKit en de iPhone zijn niet getest.** In deze container start alleen Chromium; WebKit ontbreekt (`/opt/pw-browsers/webkit-…` bestaat niet). Alles hieronder is dus Chromium op Linux. Hoe de video's zich in Safari en in de PWA gedragen, moet jij testen met `iphone-v4.html`. Met name autoplay, `playbackRate` en het pauzeren na vergrendelen zijn daar onbewezen.
- **De animaties zijn beter, maar niet foutloos.** Wat ik zelf zie:
  - een klein huidvlak bij de schouder, waar de mouw ophoudt;
  - de blik draait bij WGS niet mee met de arm;
  - bij WGS stond de pols bij "elleboog naar de voet" eerst 10 cm boven de vloer, waardoor het als reiken las. In de definitieve versie ligt de onderarm op de vloer, met de hand plat en de elleboog binnen de voorste voet (8 cm boven de vloer). Volledig tot op de grond lukt niet zonder dat het hoofd de vloer raakt; bij een echt mens gaat de romp daarvoor binnen de voorste dij, en dat kan dit model nog niet;
  - de vloer heeft een te lichte hoek linksonder.
  
  Het zijn twee video's. Er is nog geen pijplijn die de 83 andere oefeningen zonder handwerk maakt (zie 5).
- **De catalogus is niet volledig inhoudelijk gecontroleerd.**
  - 12 van de 85 oefeningen zijn diep gecontroleerd: de meest gebruikte en die voor de Mozart.
  - Bij 73 ontbreekt een eigen stopcriterium, bij 70 de veelgemaakte fouten en bij 56 de varianten. Daar geldt de algemene stopregel. Dat staat ook in de app.
  - Ik heb die gaten niet opgevuld met tekst die ik niet kan onderbouwen.
- **Tellingen.** Jij noemde 84 oefeningen en 36 routines. In `plan.json` staan 67 mobiliteitsoefeningen en 28 routines. Het prototype voegt 18 voorgestelde oefeningen en 8 voorgestelde routines toe, samen 85 en 36. Ik weet niet zeker welke telling jij bedoelde; controleer of de 85ste (een voorgestelde) erbij hoort.
- **Twee gedragswijzigingen zijn jouw beslissing** (zie 8):
  - meteen stoppen na start telt nu als "niet gestart" in plaats van "afgebroken";
  - na pijn stelt de module tot je volgende ochtendcheck niets meer voor.

**Twee kleine UX-punten die ik zag en niet heb aangepast:**

- Tijdens het werk verdwijnt de aanwijzing. Daardoor ontstaat een lege band tussen de titel en "Uitleg".
- Het camera-icoon naast "Schuin voor" lijkt op een laadrondje.

Screenshots staan in `shots/`.

## 2. Opgeloste fouten

Elke fout heeft een eigen regressietest in `tests/v4.js`.

| Fout | Oorzaak | Oplossing | Test |
|---|---|---|---|
| Na "pijnlijk" komt dezelfde routine terug op Vandaag | Pijn werd opgeslagen, maar de regels lazen hem niet | Centrale feitenbron `FEIT.veilig()`. Bij pijn stelt de module niets extra's voor tot de volgende ochtendcheck; warming-ups uit je plan blijven staan, met een opmerking. Opheffen kan alleen met een nieuwe ochtendcheck, niet met een knop. | F1, F1b, F1c |
| Stap 1 klaar, stoppen in de voorbereiding van stap 2 telt als stap 1 | Bij het stoppen werd de laatst afgeronde stap gebruikt in plaats van de huidige | `einde = {bij, fase, door}`; de tekst wordt "Gestopt bij stap 2 (in de voorbereiding)" | F2, F2b |
| Alles overslaan geeft "Niet gestart" | Overslaan telde niet als handeling | Eigen status `overgeslagen` met label "Niets gedaan · alles overgeslagen" | F3 |
| De melding bij overslaan dekt de knoppen af | De toast stond los van het podium | Toast verplaatst naar het podium, boven de knoppen; getest op overlap | F4 |
| Cat-cow: de reservetekst overlapt de starthouding | Absolute positie over de kaart | De tekst staat nu boven de lichaamskaart; de kaart krimpt mee | F5 |
| Studio toont het advies nog nadat je het op Vandaag hebt verborgen | Elke tab hield zijn eigen toestand bij | Verbergen gaat via `FEIT.verberg`; Studio toont "Verborgen voor vandaag" met "Toch tonen" | F6 |
| Statussen lopen uiteen tussen tabs en de coachexport | Elke weergave leidde zelf een status af | Eén bron, `FEIT.status(rt)`, voor Vandaag, Studio, Ontwikkeling en de coachexport; dubbele registratie wordt herkend aan het speler-id | F7 |

## 3. Tests: wat echt gedraaid is

Alles in Chromium 1280×800 en 390×844, op 24 december 2026.

| Suite | Wat | Resultaat |
|---|---|---|
| `tests/v4.js` | V4-fouten en jouw randgevallen | 28 goed, 0 fout |
| `tests/v4b.js` | catalogus in de app, bergwarming-up, iPhone-pagina, oefenkaart met video | 5 goed, 0 fout |
| `tests/reg4_basis.js` | registratie (V3.1-suite op V4) | 17 goed, 0 fout |
| `tests/speler3_test_v4.js` | speler (V3-suite op V4) | 24 goed, 0 fout |
| `tests/v3extra_v4.js` | integratie, lichaamskaart, geen localStorage | 18 goed, 0 fout (1× eerder 17/18, zie onder) |
| `tests/regels3_v4.js` | regelsysteem, 20 scenario's | 20 goed, 0 fout |
| WebKit | alle suites | **niet gedraaid**, browser ontbreekt |

**Instabiele test.** Eén keer faalde de overlaptest van de lichaamskaart: 40 punten tegen een grens van minder dan 40. Die test bemonstert willekeurig en faalde ook in V3 af en toe. Het is geen V4-fout, maar de test moet vaste punten krijgen.

**Jouw randgevallen, elk gedraaid:**

- Starten en direct stoppen: status "niet gestart", geen registratie.
- Eén of meer stappen klaar, dan stoppen: "afgebroken" met de juiste stap en fase.
- Alles overslaan: "Niets gedaan".
- Alleen de optionele stappen overslaan: "voltooid" (`reg4_basis.js`).
- Pijn tijdens een oefening en pijn als gevoel achteraf: beide zetten de veiligheidsblokkade.
- Terug naar een eerdere stap, opnieuw beginnen, en handmatig bevestigen ("Klaar met deze set", in `reg4_basis.js`).
- Pauze in de voorbereiding, tijdens het werk en in de rust.
- App sluiten en openen: een tussenstand wordt hervat of afgesloten als afgebroken; hij verloopt na 6 uur of op een andere dag.
- Achtergrond (`visibilitychange`): automatisch pauzeren.
- Een ontbrekende animatie (404): terugval naar 2D met melding.
- Ontbrekende en tegenstrijdige trainingsdata: de scenario's "leeg", "combi" en "benen".
- Dubbele registratie, met de coachexport gecontroleerd.

**Wel getest, maar alleen gesimuleerd:**

- Geen internet. Ik heb het netwerk in de browser uitgezet nadat de pagina geladen was. Echte offline start vereist de service worker van de app; die heeft het prototype niet.
- Vergrendelscherm en mediaSession: alleen de handlers, niet met echte oordopjes.

## 4. Animaties

Het model is gemaakt met MakeHuman (CC0) en Blender 5.3, gerenderd met Cycles. Het draagt zwarte sportkleding met een titanium tailleband, staat op een obsidiaan vloer en krijgt een amethist strijklicht. Een video is 600×750, 24 beelden per seconde, mp4 (H.264) en webm (VP9), met een poster van de beginhouding. Per video is dat 40 tot 80 kB.

**Ankle rocks**, 71 beelden, ±3 s:

- gefilmd van opzij;
- de knie gaat over de tenen naar de muur;
- de hiel blijft liggen;
- de romp blijft rechtop.

**World's greatest stretch**, 143 beelden, ±6 s, schuin van voren gefilmd. De volgorde is:

1. lunge;
2. elleboog naar de binnenkant van de voorste voet, onderarm op de vloer;
3. terug;
4. hand naast de voet;
5. arm naar het plafond met draai van de borstkas;
6. terug.

De elleboogstap zit er in, zoals je vroeg. Zie 1 voor wat bij die stap nog niet klopt. In de uitleg staat "je kijkt mee naar je hand"; dat is de juiste techniek, maar het model doet het niet.

**In de speler:**

- De video speelt alleen tijdens het werk. De afspeelsnelheid volgt het tempo van de herhaling, begrensd tussen ¼× en 2×.
- Bij de rechterkant wordt het beeld gespiegeld.
- Met reduced motion toont de speler een stilstaand beeld van de eindhouding, tot je zelf op afspelen tikt.
- In "Uitleg" zie je de leervideo met de knoppen Begin, Eind, normaal, ½× en ¼×, plus doel, uitvoering, fouten, varianten en stopmoment.

De video's zitten in deze routines:

- Ankle rocks: Brick, Warming-up hardlopen easy, Warming-up lange duurloop, Enkel A, Warming-up berg, Kuit en achillespees, Voor kracht onderlichaam.
- WGS: Warming-up Hyrox, Bovenrug C, Warming-up berg, Voor kracht onderlichaam.

## 5. Opschalen naar alle oefeningen, ook de krachtlogger

Ik raad aan door te gaan met vooraf gerenderde video uit één vast model, en geen 3D in de app.

- **Waarom.**
  - Een video werkt overal: in Safari, in de PWA en offline vanuit de cache.
  - Een video kost geen WebGL. Dat het 3D-script laadt, bewijst niet dat WebGL op je iPhone werkt.
  - Een video is klein: ±60 kB per oefening, ±5 MB voor 85 oefeningen.
- **Wat er per oefening nodig is.**
  - Een poseschema: vier tot acht sleutelhoudingen met doelen voor handen, voeten en heup.
  - Een camerahoek.
  - Een controle op vloercontact.
  
  Het model, de kleding, het licht en de encodering blijven gelijk.
- **Kosten.** Mijn schatting: een uur tot twee uur handwerk per oefening, plus 10 tot 20 minuten rendertijd op een CPU. Ankle rocks en WGS kostten meer, omdat de pijplijn toen nog gebouwd werd.
- **Volgorde.** Eerst de 12 diep gecontroleerde oefeningen. Daarna de krachtoefeningen uit `exercises` (92 stuks), waar een korte techniekvideo met begin- en eindhouding meer oplevert dan een lus.
- **Risico.** Grondhoudingen (pigeon, frog, 90-90) zijn met IK lastig. Daar is een handmatig gecontroleerde houding per sleutelbeeld nodig. Ik weet niet zeker of een mocap-bibliotheek met CC0-licentie die bewegingen heeft. Dat moet nog uitgezocht worden.
- **Geen aanpassing van de oefening voor het model.** Kan het model iets niet, dan blijft de oefening ongewijzigd en valt ze terug op 2D met de lichaamskaart.

## 6. Kennisbank

Zie `CATALOGUS-V4.md`. Kort:

- **Routines in vier soorten** die niet uitwisselbaar zijn: voorbereiden, ontspannen en comfort, mobiliteit ontwikkelen, belastbaarheid trainen. Elke routinekaart in de app toont nu soort, waarom vandaag, wanneer overslaan, of het iets oplevert en wat je nodig hebt.
- **Bergwarming-up.**
  - Uitvoerbaar bij een trailstart met een boom, hek of auto als steun, en een verhoging van 15 tot 20 cm voor de step-down, zoals een stoeprand, traptree of boomstam.
  - Zonder verhoging: de step-down weglaten en niet vervangen door sprongen.
  - De step-down staat nog niet in `plan.json`.
- **Zeven dubbele groepen gecontroleerd.** Het voorstel is één kaart met niveaus. Geen code verdwijnt en historische registraties blijven aan hun eigen code hangen.
- **Opvallend.**
  - Avond-rustig bevat de couch stretch, die past niet bij rustig.
  - Bij Rug A staat in je plan 7 minuten, de berekening uit de oefeningen komt op 13.
  - Na de duurloop staat de couch stretch voor comfort, niet voor herstel.

## 7. Personalisatie: wat de module leest en wat niet

| Bron | Gebruikt voor | Niet gebruikt voor |
|---|---|---|
| Plan (sessie vandaag en morgen) | Welke warming-up; vooraf of achteraf; geen mobiliteitswerk vlak voor kwaliteit of een wedstrijd | De sessie zelf veranderen |
| Ochtendcheck (slaap, spierpijn, benen, pijn) | Niets extra's bij slaap ≤ 2 plus een tweede signaal, bij zware benen ≤ 2 of bij pijn | Medische conclusies |
| Strava (duur, hoogtemeters) | Na de lange duurloop of bergtraining een korte routine voorstellen | Herstelscores berekenen |
| Oura | Alleen via de slaapscore van de ochtendcheck | Eigen drempels op HRV of hartslag in rust: dat zou schijnprecisie zijn |
| Trainingsbelasting en week | "Zwaardere week" als tweede signaal | Getallen of percentages tonen |
| Seizoensfase en Mozart (84 km, 4.800 hm) | Meer aandacht voor enkel, kuit en excentrisch afdalen in het bergblok | De opbouw van het blok: dat doet de coach |
| Ontbrekende data | Status "onbekend": eerst de ochtendcheck | Gokken |

**Combinatie slecht geslapen, zware benen en een kwaliteitstraining:** alleen de warming-up uit je plan, niets extra's. Of de training doorgaat, beslist de bestaande coachlogica, niet deze module. Dat staat ook letterlijk in de tekst.

## 8. Integratievoorstel: veilig, migratie, terugval

Dit is alleen een voorstel; het is niet uitgevoerd.

1. **Opslag.**
   - De sleutel `yorick-coach` blijft gelijk.
   - Een nieuw subobject `state.herstel = {log: [], weg: {}, veilig: null, lopend: null}`.
   - `migrate()` krijgt er alleen een regel bij: ontbreekt `herstel`, dan wordt het aangemaakt.
   - Bestaande registraties van routines worden niet verplaatst, alleen gelezen.
   - Een registratie krijgt `rid` (speler-id) zodat dubbele registratie uitgesloten is.
2. **Eén statusbron.** De functies van `feiten.js` worden één module in `js/core.js`. Vandaag, Plan, Voortgang, de coachexport en de Studio lezen alleen via die module.
3. **Video's.**
   - In de map `media/` van de app.
   - Niet in de eerste cache van `sw.js`: ze worden pas bij de eerste weergave gecachet, zodat de installatie licht blijft.
   - Bij een laadfout volgt de terugval naar 2D, met melding.
   - CACHE ophogen bij elke release.
4. **Terugval.**
   - Elke nieuwe functie krijgt een vlag in `state.settings.herstelV4`.
   - Staat die uit, dan blijft de huidige routineweergave.
   - Een fout in de nieuwe speler valt terug op de huidige speler.
5. **Gefaseerd, met jouw akkoord per fase.**
   - Fase A: feitenbron en de zes foutoplossingen.
   - Fase B: video's van ankle rocks en WGS.
   - Fase C: routinekaarten met de vier vragen.
   - Fase D: catalogusaanvullingen, alleen na je inhoudelijke akkoord.

   Per fase eerst screenshots, dan pas main, zoals je wilde.

## 9. Beslissingen die bij jou liggen

1. **Veiligheidsregel na pijn.** Tot de volgende ochtendcheck stelt de module niets extra's voor, en alleen een nieuwe check heft dat op. Akkoord, of wil je een handmatige knop?
2. **Starten en direct stoppen** telt als "niet gestart" en wordt niet geregistreerd. Akkoord?
3. **Alles overslaan** telt als "niets gedaan" en wordt wel geregistreerd, als signaal. Akkoord?
4. **H4, zware benen ≤ 2:** niets extra's. Dit sluit aan bij de bestaande drempel "oranje" in v4.61. Akkoord?
5. **H5, slaap ≤ 2 plus een tweede signaal:** alleen de warming-up. Akkoord?
6. **Bergwarming-up met step-down.** Die oefening staat nog niet in `plan.json`; toevoegen of niet?
7. **Avond-rustig: couch stretch vervangen.** Een wijziging in je plan, dus jouw beslissing of die van de coach.
8. **Rug A: duur.** In je plan staat 7 minuten, de berekening komt op 13. Wat moet de app tonen?
9. **Zeven dubbele groepen samenvoegen tot kaarten met niveaus**, met behoud van de codes.
10. **Het videomodel als richting**, en daarmee de 12 diep gecontroleerde oefeningen als eerste batch.
11. **Leesbaarheidsmodus "groot, buiten"** als instelling in de speler.
12. **Mozart-scenario**, extra aandacht voor enkel, kuit en afdalen in het bergblok: dat raakt de coachregels, dus pas na jouw akkoord.
13. **Publiceren van V4** naar de privé-artifactpagina, die V3.1 vervangt.

## 10. Bronnen

Zie de catalogus, deel 6, voor de volledige lijst. Ik heb titels, auteurs en tijdschriften nagezocht, maar van alle zes bronnen alleen de samenvatting gezien. De bronnen zijn:

- Bennell e.a. 1998;
- Behm e.a. 2016;
- Afonso e.a. 2021;
- Silbernagel e.a. 2007;
- Lauersen e.a. 2014;
- Thomas e.a. 2018.

De open inhoudelijke onzekerheden staan in deel 7 van de catalogus.
