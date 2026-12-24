# Herstel en mobiliteit · prototype v2

Rapport bij het zelfstandige prototype in `proto/studio/`. Er is niets gewijzigd aan de app, `plan.json`, de coachlogica, de synchronisatie of opgeslagen gegevens. Er is niets gecommit of gepubliceerd. Alle cijfers over jou in het prototype zijn fictief en als zodanig gemarkeerd.

---

## 0. In het kort

**Oordeel: als richting bruikbaar, nog niet productierijp.** Drie dingen blokkeren productie:

1. **Geen enkele animatie is door een fysiotherapeut of trainer gecontroleerd.** Het validatieblad (`frames.html`) is daarvoor gemaakt. Zonder die controle mag geen animatie als instructie dienen.
2. **De figuur blijft een gestileerde paspop.** Bewust zonder gezicht en zonder spierreliëf. Dat is verfijnder dan P1, maar het is geen anatomisch atlasniveau. Wie dat wil, heeft een 3D-artiest of een gelicentieerd model nodig (zie §3). Dat brengt kosten en onderhoud mee.
3. **Alleen 9 van de 67 oefeningen zijn geanimeerd.** De andere 58 krijgen in het prototype een lichaamsfiguur met het doelgebied plus tekst. Zo moet het in productie ook blijven, tot elke nieuwe animatie is gecontroleerd.

Wat wél werkt en getest is:

- **Eén bewegingsmodel, drie weergaven.** Anatomisch, 3D en silhouet delen hetzelfde skelet, dezelfde doorsneden en dezelfde bewegingsdata. Eén definitie per oefening, dus geen dubbel onderhoud.
- **De drie bekende fouten uit P1 zijn opgelost:**
  - De voeten schuiven niet meer bij de 90/90.
  - De open book ligt nu zichtbaar op de zij, op een kussen.
  - De A-skip gaat vooruit en de standvoet staat stil.
- **De speler heeft 24 scenariotests, alle groen in Chromium.** Ze dekken pauze, uitleg, scherm uit, gesprek, overslaan met ongedaan maken, zelf bevestigen, tempo, haperingen en handenvrij tot het einde. Een gepauzeerde routine hervat nooit vanzelf, ook niet na het sluiten van een venster.
- **De beslisregels zijn uitlegbaar en voorspelbaar.** Elke uitkomst noemt de regel-ID, de gebruikte gegevens en de hardheid van de onderbouwing. Er zijn regels voor wanneer je níets moet doen. Pijn gaat altijd voor en de bestaande pijnregels blijven ongemoeid.

**Mijn aanbeveling:**

- **Concept B (coach-tijdlijn) als hoofdingang, met de lichaamskaart en bibliotheek van A als tweede laag.** A is mooier als vitrine, maar B sluit aan op hoe je de app nu gebruikt: per dag, vanuit je plan. B maakt bovendien de vraag "waarom vandaag" vanzelf zichtbaar.
- **3D in de speler, silhouet voor miniaturen en kaart-fallback, anatomisch als leerweergave.**

---

## 1. Wat er staat en hoe je het opent

Start op `proto/studio/index.html` (lokaal via een webserver op de repo-root, bijvoorbeeld `python3 -m http.server`).

| Bestand | Wat |
|---|---|
| `index.html` | Overzicht met links naar alles |
| `concept-a.html` | Concept A: Studio (tabbladen Vandaag, Lichaam, Bibliotheek, Voortgang) |
| `concept-b.html` | Concept B: Coach-tijdlijn (gisteren, vandaag, morgen) |
| `speler.html` | Routinespeler, los te openen (`?r=WU_BERG2`, `?k=sidereach`, `&beeld=2d`, `&tellen=hand`) |
| `modellen.html` | De drie bewegingsmodellen naast elkaar en naast P1 |
| `frames.html` | Validatieblad voor fysio of trainer |
| `rig.js` | Skelet, doorsneden, spiergebieden, beweging (gedeeld) |
| `render2d.js` / `render3d.js` | 2D-weergaven (SVG) en 3D (WebGL) |
| `oefeningen.js` | 9 geanimeerde oefeningen en 6 voorbeeldroutines met onderbouwing |
| `bibliotheek.js` | Gegenereerd uit `plan.json` (main): 67 oefeningen met classificatie, 28 routines met oordeel, 12 voorstellen |
| `data.js` | Fictieve scenario's en de beslisregels `advies()` |
| `studio.js` / `speler.js` / `studio.css` | Gedeelde onderdelen, speler, vormgeving |
| `lib/three.module.min.js` | three.js r170 (MIT, licentie ernaast) |

Schermafdrukken op 360×740, 375×667, 390×844 en 430×932 staan in de scratchpad (zie de laatste paragraaf).

---

## 2. Bewegingsmodel: drie richtingen

### 2.1 Wat er onder zit (gedeeld)

- **Lichaamsdelen.** Elk deel is een buis met elliptische doorsneden uit profieltabellen (breedte, diepte, verschuiving naar voren). De dij is dus voor dikker dan achter, de kuit loopt naar de enkel toe, en de romp heeft borst, taille en bekken.
- **Voet.** Hiel, bal en tenen, met een vloerregel. De hiel of de tenen komen omhoog in plaats van door de vloer te gaan. Daardoor is het grondcontact geloofwaardig, met contactschaduw.
- **Beweging.** Sleutelhoudingen met vloeiende overgangen en echte stilstand bij een "houd". Bewegingen met een vaste voorwaarde zijn functies: de 90/90 met vaste voeten, de A-skip met een stilstaande standvoet, de open book met de arm in een boog om de schouder.
- **Spiergebieden.** Gedefinieerd op het oppervlak, dus ze bewegen mee en zijn alleen zichtbaar aan de kant die naar je toe staat.
- **Links en rechts.** Spiegelen wisselt alles, ook de accenten. Daardoor krijgt elke kant automatisch de goede animatie.

### 2.2 De drie weergaven

| | A · Gestileerd anatomisch | B · Atletisch 3D | C · Minimalistisch silhouet |
|---|---|---|---|
| Techniek | SVG, licht van linksboven, spierlijnen, gewrichtsringen | WebGL, zachte schaduw, titanium huid | SVG, vlakke tinten op diepte |
| Leesbaar klein | Matig: lijnen worden ruis onder ±120 px | Goed | Best |
| Draaiingen (open book, 90/90) | Met tweede camera | Vrij draaibaar | Met tweede camera |
| Uitstraling | Technisch, wat klinisch | Meest premium | Rustig, verfijnd |
| Kosten | Geen bibliotheek | +676 KB (ongecomprimeerd; met gzip naar schatting ±170 KB, niet gemeten) | Geen bibliotheek |
| Accu | Laag | Hoger (GPU, schaduw) | Laag |

**Advies:**

- **B in de speler:** groot beeld, draaibaar, en het mooist.
- **C voor miniaturen, bibliotheek en als terugval** als WebGL ontbreekt.
- **A achter "Uitleg"** als leerweergave met vertraging, beginhouding en eindhouding.

Dat is drie weergaven van één model. Het zijn geen drie systemen.

### 2.3 Wat ik zelf onderweg fout vond en herstelde

- **3D: de normalen van de helft van de lichaamsdelen wezen naar binnen.** Eén kant van het lichaam werd daardoor van de verkeerde kant belicht. Nu controleert de code per deel of ze naar buiten wijzen en draait de wikkeling zo nodig om.
- **3D: donkere scherven bij schouders en heupen door platte eindkappen.** Vervangen door afgeronde koepels.
- **De lichaamskaart in 2D was in vooraanzicht blokkig.** Ze gebruikt nu de 3D-figuur met een orthografische camera. De klikbare gebieden worden er exact overheen gelegd via een affiene fit op ±40 gewrichtspunten. Valt WebGL weg, dan gaat de kaart terug naar 2D.

### 2.4 Paars: doelgebied, geen meting

Het paars betekent overal "waar je het hoort te voelen". Dat staat in de vergelijking, in de uitleg van de speler en in de legenda. Het komt niet uit EMG of een andere meting.

- Het paars wordt sterker op het moment van de meeste rek of inspanning (gewicht per houding).
- Ik heb het rond 60% dekking gehouden. Bij meer wordt het "te veel paars" en lijkt het op een meting.

### 2.5 Nog open in de beweging

- **Open book:** het aanzicht "Van boven" blijft dubbelzinnig. Ik zou het schrappen.
- **Step-down:** het vooraanzicht is in 2D donker. In 3D is het goed.
- **World's greatest stretch:** de achterste knie hangt laag boven de grond. Dat is bedoeld, maar het moet gecontroleerd worden.
- **A-skip:** het ritme is gestileerd en niet uit een echte opname gehaald.
- **Algemeen:** de bewegingen zijn met de hand gemaakt. Voor productie wil ik ze naast echte video's laten leggen door een fysio of trainer (zie §14).

---

## 3. 3D-modellen en bewegingsopnames: licenties

Ik heb niets gedownload of gebruikt. Wat ik vond, en waar ik onzeker ben:

| Bron | Wat ik las | Bruikbaar? |
|---|---|---|
| **Eigen model (dit prototype)** | Geen licentie nodig | Ja. Beperking: gestileerd |
| **MakeHuman** | Exports zijn CC0 sinds 2020, behalve bepaalde onderdelen van derden onder CC-BY (bron: MakeHuman-communitysite) | Waarschijnlijk ja. Check per onderdeel de licentie |
| **Quaternius** (Universal Base Characters, Universal Animation Library) | CC0, glTF | Waarschijnlijk ja. **Niet getest**: de site is vanuit deze omgeving niet bereikbaar |
| **Mixamo (Adobe)** | Volgens de FAQ royaltyvrij te gebruiken in projecten, maar de ruwe bestanden mag je niet herverspreiden | **Twijfel.** Je repo en site zijn openbaar, dus de modelbestanden zijn daar te downloaden. Dat lijkt op herverspreiding. Ik las ook dat er aanvullende voorwaarden zijn over AI-training; dat heb ik niet kunnen bevestigen |
| **CMU Motion Capture Database** | Vrij voor onderzoek, mag in commerciële producten maar niet doorverkocht worden. Eén conversie die ik zag, staat als CC BY-NC | **Tegenstrijdig.** Niet gebruiken zonder de originele voorwaarden te lezen |

Bewegingsopnames lossen het lastigste probleem niet op. Revalidatie- en mobiliteitsoefeningen zitten nauwelijks in zulke databases; daar staan vooral lopen, springen en dagelijkse handelingen in.

**Mijn advies:** blijf bij het eigen model. Overweeg pas een CC0-lichaam (MakeHuman of Quaternius) als je echt anatomische vormen wilt. De beweging blijft dan alsnog handwerk, of komt van een eigen opname met een gecontroleerde uitvoerder.

---

## 4. Twee ontwerpconcepten

### Concept A · Studio

Een eigen ruimte met tabbladen. Vandaag heeft een groot advies met de figuur in beweging. Lichaam is een 3D-kaart om op te tikken. Bibliotheek heeft filters, vergelijken, favorieten en een eigen routine. Voortgang heeft de grafieken en de testprotocollen.

- **Sterk:** de lichaamskaart als ontdekroute, rust en vormgeving, een volledige bibliotheek.
- **Zwak:**
  - Het is een vijfde plek in een app die nu al Vandaag, Plan en de coach heeft.
  - Het risico is dat het een "fitnessapp in de app" wordt.
  - Het advies staat los van je training: je ziet "waarom" pas na een tik.

### Concept B · Coach-tijdlijn

Geen aparte ruimte. Gisteren, vandaag en morgen staan als tijdlijn onder elkaar, met de routine aan het moment waar hij hoort:

- de warming-up in de trainingskaart;
- "na de duurloop" onder gisteren;
- "vóór vertrek" bij morgen.

Verder: de regels staan uitklapbaar bij het advies, er is een keuze op beschikbare tijd, en de lichaamskaart is compact.

- **Sterk:**
  - "Waarom vandaag" en de samenhang met vorige en volgende training zie je zonder te zoeken.
  - Het weekdoel en "genoeg deze week" zijn zichtbaar.
  - Het past in de bestaande Vandaag.
- **Zwak:**
  - Minder ruimte voor de bibliotheek, die nu achter een knop zit.
  - De kleine lichaamskaart heeft kleine tikgebieden. Er staat een knoppenlijst naast als gelijkwaardig alternatief.

### Aanbeveling

**B als de manier waarop het in de app komt, met A's bibliotheek en lichaamskaart als scherm achter "Hele bibliotheek".**

Ik zou geen apart tabblad Studio maken. De tegenwerping is dat A meer "premium" oogt. Dat klopt, maar uitstraling weegt voor jou minder dan dat je elke dag in één oogopslag ziet wat je moet doen, en wanneer niets.

---

## 5. De speler

### 5.1 Wat erin zit

- **Rustige voorbereiding** (8 s) in de beginhouding, met de naam en de dosering gesproken.
- **Automatische wissel** van links naar rechts (5 s), met de gespiegelde beginhouding.
- **Herhalingen automatisch geteld, of zelf bevestigen** met een grote knop "Klaar met deze set". Bij zelf bevestigen eindigt de oefening nooit vanzelf.
- **Vasthouden op tijd.** Bij de couch stretch loopt het ademritme 4 s in, 6 s uit.
- **Ademgeleiding.** Een bol groeit bij inademen en krimpt bij uitademen. Het moment komt uit de beweging zelf, zodat je uitademt bij de rek.
- **Tempo** rustiger, normaal of vlotter. Dit verandert de duur per herhaling.
- **Camerastandpunten** per oefening. In de uitleg ook begin- en eindhouding en vertraging (½× en ¼×), in de anatomische weergave.
- **Tonen** (Web Audio), **gesproken aanwijzingen** (nl-NL spraak van het toestel) en **trillen**. Trillen werkt niet op een iPhone; dat zeg ik in de instellingen eerlijk.
- **Volgende oefening** altijd zichtbaar. Een voortgangsbalk per stap; overgeslagen stappen zijn gestreept.
- **Scherm blijft aan** (Wake Lock) zolang de routine loopt, en wordt na terugkomen opnieuw aangevraagd.

### 5.2 Veiligheidsregels

1. Alleen jij hervat. Een venster sluiten, terugkeren naar de app of ontgrendelen hervat nooit vanzelf.
2. Elk venster pauzeert eerst: uitleg, instellingen, stoppen en pijn.
3. Hervatten tijdens een oefening gaat altijd via 3-2-1. Tijdens dat aftellen loopt de tijd niet, en een tik op pauze breekt het af.
4. Scherm uit, app verlaten (`visibilitychange`, `pagehide`) of geluid onderbroken door een gesprek: pauze, met de reden in beeld.
5. Overslaan kan ongedaan worden gemaakt. Daarna staat de routine gepauzeerd terug. Kies je "pijn" als reden, dan krijg je meteen "stop bij pijn" met de keuze om te beëindigen.
6. Stoppen vraagt bevestiging, met "gepauzeerd laten" als derde keuze.
7. De tijd volgt de klok, niet het aantal frames. Een haperende telefoon verliest geen tijd (getest met 1,2 s blokkade).
8. Kies je na afloop "pijnlijk", dan zegt de app: laat het beoordelen, en geen extra routines tot de ochtendcheck anders zegt.

### 5.3 Testresultaat

24 scenario's (`scratchpad/tests/speler_test.js`), **alle 24 geslaagd in Chromium**. WebKit: zie §15.

### 5.4 Beperkingen die ik niet kan oplossen in een PWA

- **iOS.** Wake Lock in een PWA op het beginscherm werkt pas vanaf iOS 18.4 (WebKit-bug 254545). Op oudere versies kan het scherm uitgaan; de speler pauzeert dan netjes.
- **iOS.** Geen trillen (`navigator.vibrate` bestaat daar niet).
- **Spraak.** Hangt af van de stemmen op het toestel. Zonder Nederlandse stem kiest het toestel zelf.
- **Herhalingen tellen met de camera:** bewust niet gebouwd. Dat is onbetrouwbaar en privacygevoelig, en zelf bevestigen is eenvoudiger en eerlijker.

---

## 6. Routines, kritisch bekeken

### 6.1 De warming-up berg: P1 tegenover v2

**P1 had:**

1. Ankle rocks
2. A-skip 2×20 s
3. World's greatest stretch
4. 90/90
5. Open book
6. Step-down

**Wat er mis was:**

- **De volgorde liep niet op in intensiteit.** De A-skip (de meest intensieve oefening) stond als tweede, vóór de mobiliteit. Gangbaar is van laag naar hoog: eerst bereik, dan activatie, dan het meest specifieke en intensieve vlak voor de inspanning. Dat is praktijk, geen hard onderzoek.
- **90/90 en open book zijn zittend en liggend.** Voor een bergtocht, vaak bij een auto of op een parkeerplaats, is dat onpraktisch. Wat ze toevoegen boven de WGS, die al heup en bovenrug draait, is klein.
- **De step-down stond als laatste.** Dat is logisch als voorbereiding op het dalen. Maar de vraag of je excentrisch werk vóór een tocht moet doen, verdient een eerlijk antwoord. Het herhaalde-belastingseffect (repeated bout effect) is goed beschreven: na een eerste excentrische belasting geeft een latere vergelijkbare belasting minder spierschade. Ik heb **geen onderzoek gevonden dat test of een korte, lage dosis vlak vooraf al beschermt.** De step-down blijft er daarom in als lage dosis (één set van 6, geen vermoeiing). Hij wordt níet aangeprezen als bescherming tegen spierpijn.

**v2 (`WU_BERG2`):**

1. Ankle rocks 10 per kant: enkel eerst, de grootste beperking bij klimmen.
2. World's greatest stretch 4 per kant: heup, hamstring en bovenrug in één.
3. Step-down 6 per kant, laag en zonder vermoeiing.
4. A-skip 2×20 s, alleen bij een trailrun, niet bij een wandeltocht.

Alles staand, ±5 min.

**De echte warming-up blijven de eerste 10–15 minuten rustig omhoog lopen.** Een routine van vijf minuten vervangt dat niet.

### 6.2 De andere voorbeeldroutines

| Routine | Waarom | Kritiek en keuze |
|---|---|---|
| `NA_DUUR` Na de duurloop | Heupstrekking en bovenrug na lang lopen | Expliciet comfort, geen hersteltechniek: een herstelvoordeel van rekken is niet aangetoond. Geen zware rek op vermoeide spieren |
| `KRACHT_ON` Voor kracht onderlichaam | Diepte voor squat en lunge, dan romp aan | Ik heb het excentrische kuitwerk eruit gehaald. Vermoeide kuiten vlak voor squats helpen niet. De opwarmsets met de stang blijven de echte voorbereiding |
| `KUIT_NA` Kuit en achillespees | De enige echte belastbaarheidsopbouw | Ná een rustige training of los, niet vlak voor een lange loop of tocht |
| `AVOND` 5 minuten | Lang gezeten | Mag. Geen claim |

### 6.3 Je huidige 28 routines

Volledige tabel in bijlage B. Samengevat:

- **Houden:**
  - de drie rugroutines: niet wijzigen zonder jouw akkoord, want ze horen bij je rugregels;
  - de warming-ups kwaliteit, lower, upper, plyo, hyrox, fiets en race;
  - de avondroutine `REC_DOWN`.
- **Samenvoegen:**
  - `WU_RUNE` met `WU_LONG`;
  - de 3×4 mobiliteitsvarianten (heup, enkel, bovenrug, achterketen) naar één routine per gebied in 3, 6 en 10 minuten.

  Er is veel overlap:
  - couch, hfkneel en hfreach;
  - fig4, pigeon en fig4sup;
  - calfslow en calfdrop;
  - deepsq in twee routines;
  - floss en doorham in meerdere varianten.
- **Optioneel maken:** `CD_RUN`, `CD_LONG` en `REC_ROLL`. Statisch rekken of foamrollen ná het lopen geeft hooguit kleine, kortdurende effecten op beweeglijkheid en ervaren spierpijn. Het is comfort en geen herstel.
- **Inkorten:** `MOB_ACHTER_B`. Twaalf minuten is lang voor een losse routine, en twee oefeningen horen eerder in een warming-up.

Excentrisch kuitwerk (`calfslow`, `calfdrop`) zit nu in de mobiliteitsroutines. Het is belastbaarheid en hoort apart, zoals in `KUIT_NA`.

---

## 7. Kennisbibliotheek

### 7.1 Inventaris

Alle 67 oefeningen uit `plan.json` (main) zijn met de hand geclassificeerd: gebied, bewegingspatroon, soort, niveau 1–3, materiaal, moment, sport, onderbouwing en in welke routines ze staan (bijlage A).

**Verdeling naar soort:**

| Soort | Aantal |
|---|---|
| Mobiliteit | 24 |
| Flexibiliteit | 14 |
| Stabiliteit | 11 |
| Activatie | 10 |
| Belastbaarheid | 4 |
| Ontspanning | 3 |
| Techniek | 1 |

**Onderbouwing:**

- 42 gangbare praktijk;
- 23 beperkt bewijs;
- 2 matig bewijs: balans na een enkelverstuiking (Hupperets 2009) en excentrische kuitoefeningen bij peesklachten.

Dit is mijn eigen indeling. Laat haar controleren.

**Opvallend:**

- Er is maar één oefening voor de quadriceps (couch stretch), terwijl afdalen vooral de quadriceps vraagt.
- Geen enkele oefening voor nek of polsen.
- Belastbaarheid is ondervertegenwoordigd: 4 van de 67.
- `pallof` staat in geen enkele routine.

### 7.2 Wat ontbreekt (12 voorstellen)

Bijlage C geeft per voorstel het waarom. De belangrijkste:

1. Excentrische step-down (zit nu in het prototype).
2. Kuitheffing met gebogen knie (soleus).
3. Copenhagen adductor met korte hefboom (Harøy 2019 bij voetballers; overdraagbaarheid naar lopers niet aangetoond).
4. Glute bridge op één been.
5. Spanish squat of wall sit.
6. Voetboog opbouwen.
7. Enkel naar buiten tegen een band.
8. Polsen voorbereiden voor Hyrox.
9. Nek na lang fietsen.

Ik heb er bewust 12 gekozen en geen 25. Elke oefening extra is onderhoud: tekst, controle en eventueel een animatie. Na samenvoegen hebben de routines er niet meer nodig.

### 7.3 Zoeken

- **Via de lichaamskaart:** 16 gebieden, voor en achter. Een tik filtert de bibliotheek op gebiedslabels; het aantal staat erbij.
- **Via filters:** soort, moment, sport, zonder materiaal, geanimeerd en favorieten.
- **Ook:** vergelijken (2–3 oefeningen naast elkaar), favorieten, en elke oefening los starten. Zonder animatie krijg je een timer met de lichaamsfiguur.

Een eenvoudige eigen routine (maximaal 6 oefeningen) waarschuwt bij:

- belastbaarheid die niet aan het eind staat;
- drie of meer oefeningen voor hetzelfde gebied.

Niets wordt opgeslagen.

---

## 8. Slimme koppeling: regels in plaats van een model

### 8.1 Regels in `data.js`

De regels staan in volgorde. De eerste blokkerende regel wint.

| ID | Regel | Gegevens | Uitkomst |
|---|---|---|---|
| V1 | Pijn of rugpijn 4 of hoger | Ochtendcheck | Geen extra routine. De bestaande pijnregels gelden. **Blokkeert** |
| P1 | Wedstrijd vandaag | Plan | Alleen je wedstrijdwarming-up. **Blokkeert** |
| P2 | Kracht onderlichaam vandaag | Plan | Korte routine vervangt het mobiliteitsdeel van de warming-up (hoort bij plan). **Blokkeert** |
| H1 | Slaap 2 of lager, of Oura laag | Ochtendcheck, Oura | Hooguit 5 min rustig, niets doen mag ook |
| H2 | Spierpijn 6 of hoger | Ochtendcheck | Rustig bewegen, niet rekken |
| B1 | Morgen een bergtocht | Plan | Warming-up berg **morgen vóór vertrek**, niet vandaag |
| D1 | Gisteren ≥90 min of zwaarte ≥7 | Strava, plan | Na de duurloop (comfort) |
| W1 | Weekdoel gehaald | App | Genoeg, niets extra. **Blokkeert** |
| T1 | Links en rechts verschillen bij knie-naar-muur meer dan 2 cm | Test | Aandachtspunt: geen routine, alleen een markering |

Zeven fictieve scenario's zijn doorgerekend, zie de keuzelijst in beide concepten:

| Scenario | Advies |
|---|---|
| Dag voor de berg | B1 en T1 |
| Na de lange duurloop | D1 en T1 |
| Krachtdag | P2 |
| Slechte nacht en spierpijn | H1 wint van H2 |
| Wedstrijddag | P1 |
| Rugpijn | V1, niets |
| Weekdoel gehaald | W1, niets |

### 8.2 Wat de app per advies laat zien

- **Waarom vandaag:** de regel.
- **Samenhang:** gisteren, vandaag en morgen.
- **Status:** optioneel of onderdeel van je plan.
- **Wanneer níet:** pijn, wedstrijd, weekdoel gehaald, of geen zin bij vermoeidheid.
- **Herkomst:** de bron per regel en de hardheid van de onderbouwing.

### 8.3 Wat het bewust niet doet

- Geen blessurerisico en geen percentages.
- Geen diagnose.
- De experimentele heupmeting telt niet mee.
- De coachreview van de week is niet gekoppeld. Dat kan pas als de coach in het Claude-project de regels kent; ik heb daar geen toegang toe.

**Open punt voor jou:** de drempels (2 cm, slaap 2, spierpijn 6, 90 min, zwaarte 7) zijn redelijke keuzes van mij, geen vastgestelde waarden.

---

## 9. Hoe betrouwbaar zijn mobiliteitsmetingen?

Wat ik in onderzoek vond (bronnen gecontroleerd tijdens het zoeken; getallen kort samengevat, lees de bron voor de precieze opzet):

- **Telefoonapps voor bewegingsuitslag** zijn in een overzichtsstudie meestal voldoende betrouwbaar. De absolute meetfout wordt vaak niet gerapporteerd (Keogh e.a. 2019, PLOS ONE). Een andere review is voorzichtig bij nek, heup en schouder.
- **Knie-naar-muur (enkel):**
  - Met de Meet-app van een iPhone vond een studie ICC 0,85 tot boven 0,90 (J Foot Ankle Res 2019).
  - In een andere studie scoorde de afstandsmethode met een meetlint hoger (inter-rater ICC 0,948) dan een inclinometer (0,801) of een iPhone (0,68).
  - De meetfout die ik daar las (SEM 0,70–2,05, MDC 1,90–5,70) kan ik **niet zeker aan een eenheid koppelen** zonder de volledige tekst.
  - De ±2 cm in het prototype is daarom een **aanname**, geen vastgestelde grens.
- **Heup-binnenrotatie met de telefoon:**
  - Herhaalbaarheid tussen dagen was in één studie maar matig (ICC 0,36–0,63); zittend meten werd aanbevolen.
  - Een andere studie vond goede tot uitstekende validiteit (0,81–0,94), maar tussen meters alleen matig tot goed.
  - **Conclusie:** experimenteel. Niet voor advies tot je eigen herhaalmetingen dicht bij elkaar liggen.
- **Verschillen tussen telefoons:** sensorkalibratie verschilt. Meet daarom altijd met dezelfde telefoon. Ik heb hier geen eigen metingen van; dit is algemene voorzichtigheid.

**Protocol voor wat wél meetelt:**

- Knie-naar-muur met een meetlint;
- blote voet, zelfde muur, zelfde tijdstip;
- drie pogingen, de beste telt;
- elke 2–4 weken.

Diepe squat en couch-stretch-afstand zijn alleen een eigen indruk. Het prototype laat dat onderscheid zien:

- **Knie-naar-muur:** een gekleurde lijn met een meetfoutband, als enige bruikbaar voor advies.
- **Heup-IR:** grijs en gestippeld, met het label "experimenteel, niet gebruikt voor advies".

---

## 10. De ideeën, kritisch

| Idee | Oordeel |
|---|---|
| Body Explorer | Nuttig als zoekroute, niet als hoofdscherm. Tikgebieden zijn klein: altijd een lijst ernaast |
| Persoonlijke mobiliteitskaart | Alleen met gevalideerde metingen. Nu zou je vooral onzekere data inkleuren. Voorlopig alleen aandachtspunten als markering |
| Routinebouwer | Klein houden (max. 6, waarschuwingen). Het risico is dat je een eigen routine gaat bouwen in plaats van te trainen. Lage prioriteit |
| Op beschikbare tijd | Goed en eenvoudig (3, 6, 10 min). Gebouwd in B |
| Wedstrijdvoorbereiding | Niet nodig als aparte modus. Regel P1 ("niets nieuws") is genoeg |
| Warming-up vanuit de trainingskaart | Hoogste waarde, laagste complexiteit. Gebouwd in B |
| Herstelroutine na een voltooide training | Ja, maar als optioneel comfort, en alleen na lange of zware sessies (regel D1). Niet na elke training |
| Mobiliteit en belastbaarheid over blokken | Alleen knie-naar-muur, en eventueel een kuitheffing-test als je die toevoegt. Meer is ruis |

---

## 11. Vergelijking met P1

| | P1 | v2 |
|---|---|---|
| Figuur | Taps toelopende capsules | Anatomische doorsneden, drie weergaven, 3D |
| Grondcontact | Geen vloerregel, voeten schuiven | Voet met hiel, bal en tenen, vloerregel, contactschaduw |
| 90/90 | Voeten schuiven | Voeten staan vast, knieën ruitenwisseren |
| Open book | Leek op zitten (camera van boven) | Ligt op de zij op een kussen, aanzicht van voren |
| A-skip | Ter plaatse, onduidelijk | Gaat vooruit, standvoet staat stil, knie tot heuphoogte |
| Spiegelen | Met de hand | Automatisch, inclusief accenten |
| Speler | Basis | Volledig, met 24 scenariotests |
| Advies | Geen | Uitlegbare regels, 7 scenario's |
| Bibliotheek | Geen | 67 geclassificeerd, 12 voorstellen, kaart, filters, vergelijken |

---

## 12. Technisch advies

- **Vanilla JS, klassieke scripts.** Past bij de app. Alleen `render3d.js` is een module; die kan via `import()` later geladen worden, zodat de start van de app niet trager wordt.
- **three.js alleen in de speler en de lichaamskaart, en pas laden als ze geopend worden.** Groot: 676 KB, met gzip naar schatting ±170 KB (niet gemeten). Hoort in de service-worker-cache, anders werkt het offline niet. Lichter alternatief: alleen 2D (C plus A). Dat kost niets extra, maar de figuur wordt dan minder fraai.
- **Oefeningen als data:** één bestand met bewegingen, los van `plan.json`. `plan.json` hoeft dan alleen een verwijzing te krijgen (`anim: 'hip9090'`). Zo blijven oefeningcodes en sessie-id's ongemoeid.
- **Opslag.** Favorieten en de eigen routine horen onder de bestaande sleutel `yorick-coach`, via een uitbreiding in `migrate()`. Het prototype slaat niets op.
- **Tests.** De spelertests zijn zo geschreven dat ze in `tests/` kunnen. Snelheid via `?snel=`, alleen voor tests.

---

## 13. Gefaseerd voorstel (elke fase apart jouw akkoord)

| Fase | Inhoud | Raakt productie? |
|---|---|---|
| 0 | Controle van de 9 animaties door een fysio of trainer via `frames.html`. Ook de drempels in §8 vastzetten | Nee |
| 1 | Speler in de app, eerst met de 2D-weergave (geen extra bibliotheek), voor de bestaande routines. Animatie alleen bij goedgekeurde oefeningen | Ja: nieuwe code, cachewijziging |
| 2 | Warming-up vanuit de trainingskaart (B), de regels V1, P1, P2 en W1, en "optioneel" of "plan" zichtbaar | Ja: Vandaag |
| 3 | Routines samenvoegen volgens bijlage B | Ja: `plan.json` |
| 4 | Bibliotheek met lichaamskaart, filters en favorieten | Ja |
| 5 | 3D in de speler (later geladen), de overige regels, aandachtspunten uit knie-naar-muur | Ja |
| 6 | Eventueel nieuwe oefeningen uit §7.2, elk na controle | Ja |

---

## 14. Wat nog gecontroleerd moet worden

- **Elke animatie** in alle standen en aanzichten (`frames.html`):
  - klopt de richting;
  - zijn de gewrichtshoeken haalbaar;
  - waar zit de rek echt;
  - valt de knie niet naar binnen bij de step-down;
  - staat de rug neutraal bij de dead bug.
- **De doelgebieden** (paars) per oefening.
- **De onderbouwingsteksten** per oefening. Ik heb geprobeerd niets te overdrijven, maar dit is geen vervanging van een vakinhoudelijke check.
- **Mijn classificatie** van de 67 oefeningen.

---

## 15. Kwaliteitscontrole (eerlijk)

- **Spelertests:** 24 van 24 geslaagd in Chromium. WebKit zie hieronder.
- **Toegankelijkheid (axe-core 4.10, WCAG 2 A/AA en best practice):** na herstel geen bevindingen op alle pagina's, ook niet in het waarom-venster en de uitleg in de speler.
  - Eerder gevonden en hersteld: ontbrekende h1 en landmarks, een verboden aria-label op een div, een lege tabelkop en de kopvolgorde.
  - **Wat axe niet vangt:** de tikgebieden op de lichaamskaart zijn soms kleiner dan 24 px (nek, enkel; kleiner in B). Daarom staat er altijd een knoppenlijst naast, wat de uitzondering in WCAG 2.5.8 toestaat. In de rest zijn de knoppen minstens 44 px, behalve kleine filterchips van 36 px.
- **Bewegingsgevoeligheid:** `prefers-reduced-motion` zet de animatie op de hero stil en schakelt overgangen uit. De speler animeert wél, want dat is de instructie.
- **Kleur:** de grafiekkleuren links (#9C7FE0) en rechts (#2FA8A0) zijn gevalideerd op het donkere vlak (kleurenblindheid ΔE 10,5, normaal zicht ΔE 20). De lijnen hebben ook een naam aan het eind, en er is een tabelweergave.
- **Prestaties** (Chromium headless, 390×844, 120 frames; **zonder GPU**, met softwarerendering):

  | Pagina | CPU normaal | CPU ×4 vertraagd |
  |---|---|---|
  | Speler 2D | 61 fps, p95 17 ms | 40 fps, p95 50 ms |
  | Speler 3D | 25 fps, p95 50 ms | 16 fps, p95 83 ms |
  | Concept A Vandaag (met animatie) | 60 fps | 34 fps |
  | Modellenpagina (4 figuren tegelijk) | 20 fps | 9 fps |

  De 3D-cijfers zeggen weinig over een telefoon: hier rekent de CPU wat normaal de GPU doet. Op een echte iPhone verwacht ik hogere 3D-waarden, maar **dat heb ik niet gemeten**. De 2D-speler haalt zelfs met een 4× tragere CPU 40 fps. Dat is de veilige terugval.
- **Schermformaten:** 360×740, 375×667, 390×844 en 430×932. Geen horizontale overloop meer; de modellenpagina had dat en is hersteld. Op 375×667 (klein, oud iPhone-formaat) past de speler, maar de instructietekst wordt kort: de stage krimpt eerst.
- **WebKit:** start niet in deze omgeving (bekend). De spelertests zijn dus **niet in Safari getest**.
- **Niet getest:**
  - echte telefoons;
  - iOS Safari en de PWA op het beginscherm;
  - spraak met een echte Nederlandse stem;
  - een echt gesprek tijdens een routine (alleen nagebootst);
  - batterijverbruik.

---

## Bijlage A · Inventaris van de 67 oefeningen

Zie `bibliotheek.js`, of de tabel hieronder (gegenereerd).

| Code | Oefening | Gebied | Patroon | Soort | Niv. | Materiaal | Moment | Sport | Onderbouwing | In routines |
|---|---|---|---|---|---|---|---|---|---|---|
| catcow | Cat-cow | wervelkolom | buigen en strekken | Mob | 1 | mat | vooraf, los, avond | alle | praktijk | RUG, RUG_B, RUG_C |
| curlup | McGill curl-up | buik | anti-extensie | Stab | 1 | mat | los | kracht, hyrox | beperkt | RUG |
| sideplank | Side plank | schuine buik, heup | anti-zijwaarts buigen | Stab | 2 | mat | los | kracht, hyrox, trail | beperkt | RUG, RUG_C |
| birddog | Bird dog | onderrug, bil, romp | anti-rotatie | Stab | 1 | mat | los | alle | beperkt | RUG, RUG_C |
| bridge | Glute bridge | bil, hamstring | heupstrekking | Act | 1 | mat | vooraf, los | alle | beperkt | RUG, WU_LOWER |
| 9090 | 90/90 hip switches | heup | rotatie | Mob | 1 | geen | vooraf, los | hard, trail, fiets, kracht | praktijk | MOB_HEUP_A, MOB_ACHTER_C |
| 9090lift | 90/90 met lift-off | heup | rotatie | Mob | 3 | geen | los | hard, trail | praktijk | MOB_HEUP_C |
| addrock | Adductor rocks | adductoren, heup | buigen (schommelen) | Mob | 1 | mat | vooraf, los | trail, kracht, hyrox | praktijk | MOB_HEUP_A |
| couch | Couch stretch | heupbuiger, quadriceps | heupstrekking | Flex | 2 | muur en kussen | los, avond | hard, trail, fiets | beperkt | MOB_HEUP_A |
| fig4 | Figure-4 / pigeon | bil | rotatie | Flex | 1 | geen | na, avond | hard, trail, fiets | beperkt | MOB_HEUP_A |
| pigeon | Pigeon stretch | bil, heupbuiger | rotatie | Flex | 2 | mat | avond | hard, trail | beperkt | MOB_HEUP_C |
| hipcar | Hip CARs (staand) | heup | cirkelen | Mob | 2 | steun | vooraf, los | alle | praktijk | MOB_HEUP_B |
| cossack | Cossack squat (ondersteund) | adductoren, heup, enkel | zijwaartse squat | Mob | 2 | geen | vooraf | trail, kracht, hyrox | praktijk | MOB_HEUP_B |
| hfreach | Heupbuiger met reach | heupbuiger, flank | heupstrekking | Flex | 1 | kussen | vooraf, na | hard, trail, fiets | beperkt | CD_RUN, MOB_HEUP_B |
| frog | Frog rocks | adductoren | buigen (schommelen) | Mob | 2 | mat | los | kracht | praktijk | MOB_HEUP_B |
| deepsq | Diepe squat hold | heup, enkel | squat | Mob | 2 | geen | los | kracht, trail | praktijk | MOB_HEUP_C, MOB_ENKEL_C |
| airplane | Hip airplane (ondersteund) | heup, bil | rotatie op één been | Stab | 3 | steun | los | trail, hard | praktijk | MOB_HEUP_C |
| anklerock | Ankle rocks | enkel, kuit | enkel buigen | Mob | 1 | muur | vooraf, los | trail, hard, kracht | beperkt | WU_RUNE, WU_LONG, MOB_ENKEL_A |
| wankle | Gewogen ankle rocks | enkel | enkel buigen (belast) | Mob | 2 | kettlebell | los | kracht, trail | beperkt | MOB_ENKEL_B |
| soleus | Soleus-stretch (gebogen knie) | kuit | kuitstretch gebogen knie | Flex | 1 | muur | na, avond | hard, trail | beperkt | CD_LONG, MOB_ENKEL_A, MOB_ENKEL_C |
| tibraise | Tibialis raises | scheen | enkel buigen (kracht) | Belast | 1 | muur | los | hard, trail | beperkt | MOB_ENKEL_A |
| calfslow | Langzame calf raise op trede | kuit, achillespees | excentrisch | Belast | 2 | trede | los | hard, trail | beperkt | MOB_ENKEL_A |
| toesit | Toe sit (kniel op tenen) | voet, tenen | strekken | Flex | 1 | mat | los, avond | hard, trail | praktijk | MOB_ENKEL_B |
| shin | Scheenstretch (zit op hielen) | scheen, wreef | strekken | Flex | 1 | mat | na, avond | hard, trail | praktijk | MOB_ENKEL_C |
| heeltoe | Hiel- en teenloop | voet, scheen, kuit | lopen | Act | 1 | geen | vooraf | hard, trail | praktijk | MOB_ENKEL_B |
| slbalance | Eenbeensbalans, ogen dicht | enkel, voet | balans | Stab | 2 | geen | vooraf, los | trail, hard | matig | MOB_ENKEL_B |
| anklecar | Ankle CARs | enkel | cirkelen | Mob | 1 | geen | vooraf, los | trail, hard | praktijk | MOB_ENKEL_C |
| calfdrop | Excentrische calf drop | kuit, achillespees | excentrisch | Belast | 2 | trede | los | hard, trail | matig | MOB_ENKEL_C |
| openbook | Open book | bovenrug, borst | rotatie | Mob | 1 | kussen | los, avond | alle | praktijk | MOB_THOR_A |
| qrot | Thoracale rotatie (viervoeters) | bovenrug | rotatie | Mob | 1 | mat | vooraf, los | alle | praktijk | MOB_THOR_A |
| wgs | World's greatest stretch | heup, hamstring, bovenrug | uitvalspas met rotatie | Mob | 2 | geen | vooraf | alle | praktijk | WU_HYROX, MOB_THOR_C |
| doorpec | Borststretch in deuropening | borst, schouder | strekken | Flex | 1 | deurpost | los, avond | kracht, fiets | praktijk | MOB_THOR_A |
| wallslide | Wall slides | schouder, bovenrug | arm heffen | Act | 1 | muur | vooraf | kracht, hyrox | praktijk | MOB_THOR_A |
| rollthor | Foamroller thoracale extensie | bovenrug | strekken | Mob | 1 | foamroller | vooraf, los | fiets, kracht | praktijk | MOB_THOR_B |
| threadneedle | Thread the needle | bovenrug, schouder | rotatie | Mob | 1 | mat | los | alle | praktijk | MOB_THOR_B |
| ytw | Prone Y-T-W | bovenrug, schouder | arm heffen | Act | 2 | mat | vooraf, los | kracht, hyrox, fiets | praktijk | MOB_THOR_B |
| sidereach | Child's pose met zijwaartse reach | brede rugspier, flank | zijwaarts buigen | Flex | 1 | mat | na, avond | alle | praktijk | MOB_THOR_B |
| shcar | Shoulder CARs | schouder | cirkelen | Mob | 1 | geen | vooraf | kracht, hyrox | praktijk | MOB_THOR_C |
| puppy | Puppy pose (lat-stretch) | brede rugspier, borst | strekken | Flex | 1 | mat | na, avond | kracht, hyrox | praktijk | MOB_THOR_C |
| scappu | Scapula push-ups | schouder | schouderblad naar voren | Act | 1 | geen | vooraf | kracht, hyrox | praktijk | MOB_THOR_C |
| floss | Hamstring flossing | hamstring | zenuwmobilisatie | Mob | 1 | geen | los | hard, trail | beperkt | MOB_ACHTER_A, MOB_ACHTER_C |
| doorham | Hamstringstretch tegen deurpost | hamstring | strekken | Flex | 1 | deurpost | na, avond | hard, trail, fiets | beperkt | MOB_ACHTER_A, MOB_ACHTER_B |
| dogpedal | Downward dog pedal | kuit, hamstring | strekken (dynamisch) | Mob | 1 | geen | vooraf | hard, trail | praktijk | MOB_ACHTER_A, MOB_ACHTER_C |
| hamrock | Halve knielstand hamstring rock | hamstring | heupscharnier | Mob | 1 | kussen | vooraf | hard, trail | praktijk | MOB_ACHTER_B |
| slrdl | Eenbeens RDL (lichaamsgewicht) | hamstring, bil | heupscharnier op één been | Stab | 2 | geen | vooraf, los | trail, hard, kracht | praktijk | MOB_ACHTER_B |
| wallcalf | Kuit + hamstring tegen muur | kuit, hamstring | strekken | Flex | 1 | muur | na | hard, trail | beperkt | CD_RUN, MOB_ENKEL_B, MOB_ACHTER_B |
| aslr | Actieve beenheffing | hamstring, heupbuiger | been heffen (actief) | Mob | 1 | mat | los | hard, trail | praktijk | MOB_ACHTER_C |
| legswing | Leg swings | heup | zwaaien | Mob | 1 | steun | vooraf | hard, trail, hyrox | beperkt | WU_RUNQ, WU_RUNE, WU_LONG, MOB_ACHTER_B |
| fig4sup | Figure-4 op de rug | bil | rotatie | Flex | 1 | mat | na, avond | alle | beperkt | MOB_ACHTER_A |
| askip | Loopscholing (A-skip, B-skip, hakken-billen) | heupbuiger, kuit | loopscholing | Act | 2 | 20 m ruimte | vooraf | hard, trail | praktijk | WU_RUNQ, WU_RACE |
| strides | Strides | been | versnellen | Act | 2 | 80 m ruimte | vooraf | hard, trail | praktijk | WU_RUNQ, WU_RACE |
| pogo | Pogo jumps | kuit, achillespees | springen | Belast | 2 | geen | vooraf | hard, trail, hyrox | beperkt | WU_PLYO |
| snapdown | Snap-downs | been, romp | landen | Act | 2 | geen | vooraf | hyrox, kracht | praktijk | WU_PLYO |
| hinge | Hip hinge met stok | hamstring, onderrug | heupscharnier | Techn | 1 | stok | vooraf | kracht | praktijk | WU_LOWER |
| pullapart | Band pull-apart | bovenrug, schouder | armen naar achter | Act | 1 | band | vooraf | kracht, hyrox | praktijk | WU_UPPER |
| dislocate | Band dislocates | schouder | cirkelen | Mob | 2 | band | vooraf | kracht | praktijk | WU_UPPER |
| legswall | Benen tegen de muur | benen | liggen | Ontsp | 1 | muur | na, avond | alle | praktijk | CD_LONG, REC_DOWN |
| breath | Ademhaling 4 s in, 6 s uit | ademhaling | ademhaling | Ontsp | 1 | geen | avond, na | alle | beperkt | REC_DOWN |
| childpose | Child's pose | onderrug, heup | buigen | Ontsp | 1 | mat | avond, na | alle | praktijk | REC_DOWN |
| hfkneel | Heupbuiger-stretch (halve knielstand) | heupbuiger | heupstrekking | Flex | 1 | kussen | los, na | hard, trail, fiets | beperkt | MOB_HEUP_B, MOB_ACHTER_C |
| deadbug | Dead bug | buik | anti-extensie | Stab | 1 | mat | vooraf, los | alle | praktijk | RUG_B |
| clam | Clamshell | bil | heup naar buiten | Act | 1 | mat of band | vooraf | hard, trail | beperkt | RUG_B |
| bridgemarch | Glute bridge march | bil, romp | heupstrekking | Stab | 2 | mat | los | alle | praktijk | RUG_B |
| suitcase | Suitcase hold (één hand) | schuine buik | anti-zijwaarts buigen | Stab | 2 | kettlebell | los | hyrox, kracht, trail | praktijk | RUG_C |
| pallof | Pallof press (band of kabel) | romp | anti-rotatie | Stab | 2 | band | los | kracht, hyrox | praktijk | — |
| pressup | Prone press-up (McKenzie) | onderrug | strekken | Mob | 1 | mat | los | alle | beperkt | RUG_C |
| heelslide | Heel slides met neutrale rug | buik | anti-extensie | Stab | 1 | mat | los | alle | praktijk | RUG_B |

## Bijlage B · Oordeel over je huidige 28 routines

Voorstel, nog niet doorgevoerd.

| Routine | Min | Oordeel | Waarom |
|---|---|---|---|
| RUG · Rug & core A (McGill) | 7 | houden | Rugregels. Niet wijzigen zonder jouw akkoord. |
| WU_RUNQ · Warming-up kwaliteit | 15 | houden | Goed opgebouwd: inlopen, dynamisch, drills, versnellingen. Intensiteit loopt op. |
| WU_RUNE · Warming-up easy | 3 | samenvoegen | De eerste 10 traag gelopen minuten zijn de echte warming-up. Samen met WU_LONG één korte optie van 2 minuten. |
| WU_LONG · Warming-up lange duur | 4 | samenvoegen | Zelfde als WU_RUNE. |
| WU_LOWER · Warming-up lower | 8 | houden | Algemeen naar specifiek, eindigt met opwarmsets. Logisch. |
| WU_UPPER · Warming-up upper | 5 | houden | Logisch en kort. |
| WU_PLYO · Warming-up plyo | 7 | houden | Volgorde klopt: eerst laag, dan reactief. |
| WU_HYROX · Warming-up Hyrox | 8 | houden | Passend. World's greatest stretch 3 per kant is genoeg. |
| WU_BIKE · Warming-up fiets | 10 | houden | Alleen oplopend fietsen; fietsen heeft geen mobiliteitsroutine nodig. |
| WU_RACE · Warming-up wedstrijd | 18 | houden | Goed. Niets nieuws toevoegen op de wedstrijddag. |
| CD_RUN · Cooldown lopen | 6 | optioneel | Statisch rekken direct na de loop heeft geen aangetoond hersteleffect. Kort houden, als comfort. |
| CD_LONG · Cooldown lange duur | 10 | optioneel | Benen omhoog is comfort. Prima, maar geen hersteltechniek. |
| REC_ROLL · Foamrollen & gun | 10 | optioneel | Foamrollen geeft kleine, kortdurende effecten op beweeglijkheid en ervaren spierpijn (Wiewelhove 2019). Geen herstelbelofte. |
| REC_DOWN · Ontspannen (avond) | 8 | houden | Avondroutine; rustig ademen is het doel. |
| MOB_HEUP_A · Mobiliteit · Heup A | 9 | samenvoegen | Drie heupvarianten met veel overlap (couch, hfkneel, hfreach; pigeon, fig4). Eén heuproutine in 3, 6 en 10 minuten. |
| MOB_HEUP_B · Mobiliteit · Heup B | 9 | samenvoegen | Zie heup A. |
| MOB_HEUP_C · Mobiliteit · Heup C | 8 | samenvoegen | Zie heup A. |
| MOB_ENKEL_A · Mobiliteit · Enkel & kuit A | 8 | samenvoegen | calfslow (A) en calfdrop (C) zijn bijna dezelfde oefening; deepsq staat in enkel C én heup C. Eén enkelroutine in drie lengtes, met excentrisch kuitwerk apart (belastbaarheid, niet mobiliteit). |
| MOB_ENKEL_B · Mobiliteit · Enkel & kuit B | 8 | samenvoegen | Zie enkel A. |
| MOB_ENKEL_C · Mobiliteit · Enkel & kuit C | 9 | samenvoegen | Zie enkel A. |
| MOB_THOR_A · Mobiliteit · Bovenrug & schouder A | 6 | samenvoegen | Drie varianten van 6 min met veel overlap (open book, quadruped rotation, thread the needle). Eén bovenrugroutine in drie lengtes. |
| MOB_THOR_B · Mobiliteit · Bovenrug & schouder B | 6 | samenvoegen | Zie bovenrug A. |
| MOB_THOR_C · Mobiliteit · Bovenrug & schouder C | 6 | samenvoegen | Zie bovenrug A. |
| MOB_ACHTER_A · Mobiliteit · Hamstring & achterketen A | 9 | samenvoegen | floss en doorham staan in meerdere varianten. Eén achterketenroutine. |
| MOB_ACHTER_B · Mobiliteit · Hamstring & achterketen B | 12 | inkorten | 12 min is lang voor een losse routine; slrdl en legswing horen eerder in een warming-up. Kort naar 6. |
| MOB_ACHTER_C · Mobiliteit · Hamstring & achterketen C | 8 | samenvoegen | Zie achterketen A. |
| RUG_B · Rug & core B (Pilates-stijl) | 7 | houden | Rugregels. Niet wijzigen zonder jouw akkoord. |
| RUG_C · Rug & core C (stabiliteit staand) | 7 | houden | Rugregels. Niet wijzigen zonder jouw akkoord. |

## Bijlage C · Ontbrekende oefeningen (voorstel)

| Voorstel | Gebied | Soort | Waarom | Onderbouwing |
|---|---|---|---|---|
| Excentrische step-down | quadriceps, bil | belastbaarheid | Afdalen vraagt excentrische kracht van de quadriceps; ontbreekt nu volledig. | beperkt |
| Copenhagen adductor (korte hefboom) | adductoren | belastbaarheid | Bij voetballers minder liesklachten met een Copenhagen-programma (Harøy 2019). Overdraagbaarheid naar lopers is niet aangetoond. | matig |
| Nordic hamstring (koppelen aan NH) | hamstring | belastbaarheid | Bestaat al als krachtoefening NH; in de mobiliteitsbibliotheek alleen als verwijzing, niet dubbel. | matig |
| Kuitheffing met gebogen knie | kuit | belastbaarheid | Soleus draagt veel van de belasting bij hardlopen; er is nu alleen een stretch. | beperkt |
| Spanish squat of wall sit | quadriceps, knie | belastbaarheid | Rustige kniebelasting zonder diep buigen; alternatief op dagen met gevoelige knieën. | beperkt |
| Enkel naar buiten tegen een band | enkel | belastbaarheid | Aanvulling op balans voor trail en ongelijke grond. | beperkt |
| Voetboog opbouwen (short foot) | voet | activatie | Er is geen enkele oefening voor de voetspieren. | beperkt |
| Been zijwaarts heffen in zijlig | bil | activatie | Zijkant van de heup naast de clamshell; nuttig voor kniecontrole bij afdalen. | beperkt |
| Glute bridge op één been | bil, hamstring | belastbaarheid | Overgang van activatie naar echte belasting. | praktijk |
| Kin intrekken en nekrotatie | nek | mobiliteit | Uren in fietshouding; er is niets voor de nek. | praktijk |
| Polsen voorbereiden (rocks) | pols | mobiliteit | Burpees, wall balls en steunen bij Hyrox; er is niets voor de polsen. | praktijk |
| Trapwandelen met stok, rustig | been | techniek | Specifiek voor de berg: ritme en stokgebruik. Hoort eerder bij training dan bij mobiliteit. | praktijk |

## Bijlage D · Bronnen die ik heb gebruikt

Alleen bronnen die ik tijdens dit werk heb opgezocht. Voor getallen geldt: controleer de volledige tekst.

- Keogh e.a. 2019, PLOS ONE: betrouwbaarheid en validiteit van smartphone-apps voor bewegingsuitslag (PMC6505893)
- J Foot Ankle Res 2019: knie-naar-muur met de iPhone Meet-app (PMC6617898)
- PeerJ 10253: knie-naar-muur afstand tegenover inclinometer en iPhone
- TelePhysio-studie 2022, herhaalbaarheid heuprotatie op afstand (PMC9657721)
- Ganokroj e.a. 2021, smartphone en heuprotatie (PMC7879637)
- Android-goniometer (PMC8464192)
- Repeated bout effect bij bergaf lopen: PMC3967433, PMC9189713, PMC11209549
- Behm e.a. 2016 (PubMed 26642915): acute effecten van rekken op prestatie
- Wiewelhove e.a. 2019: foamrollen, meta-analyse
- Hupperets e.a. 2009: balanstraining na enkelverstuiking
- Harøy e.a. 2019: Copenhagen adductor bij voetballers
- WebKit-bug 254545: Wake Lock in een PWA op het beginscherm
- Licenties: Adobe Mixamo FAQ, mocap.cs.cmu.edu, MakeHuman-communitysite, three.js (MIT, meegeleverd)
