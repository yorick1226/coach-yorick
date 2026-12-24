# Herstel en mobiliteit V3: geïntegreerd ontwerpvoorstel

Status: zelfstandig prototype in `proto/v3/`. Er is niets veranderd aan de app, `plan.json`, de coachlogica, de synchronisatie of je gegevens. Er is niets gecommit, gepusht of gepubliceerd. Alle scenario's en voortgangscijfers in het prototype zijn verzonnen.

Openen (lokaal of na publicatie): `proto/v3/index.html` (de app), `proto/v3/speler.html?r=KUIT_NA` (de speler), `proto/v3/iphone-test.html` (de iPhone-test), `proto/v3/test-fig.html` (vergelijking V2 en V3 bewegingsfiguur).

---

## 1. Eerst wat nog niet goed is

1. **De bewegingsfiguur in de speler ziet er nog als een ledenpop uit.** De nieuwe canvas-2D (V3) is naadlozer en beter belicht dan V2, maar de romp is blokkig, handen zijn wanten en de proporties blijven die van een buizenmodel. Dat los je met tekenwerk aan het huidige model niet op. Zie §5: mijn advies is een andere technische basis, en die kies je pas na de iPhone-test.
2. **Niets is gecontroleerd** door een fysio of trainer: geen oefening, geen doelgebied, geen animatie. In het prototype staat "gecontroleerd" daarom overal op 0.
3. **Er is nog niet op een echte iPhone getest.** Alles draaide in Chromium zonder GPU. WebKit-tests starten in deze omgeving niet. Prestaties, spraak, wake lock en geluid op iOS zijn dus onbekend. De testpagina is er om dat te meten.
4. **De bibliotheek heeft gaten:** voorkant dij heeft 1 oefening, nek 0, binnenkant dij 3. Er zijn 7 groepen mogelijke dubbelingen. Van de 84 oefeningen (67 bestaand, 17 voorgesteld) hebben er 9 een illustratie.
5. **Drie routines in je plan kloppen niet met hun eigen samenstelling:**
   - RUG staat op 7 min maar is ±9–10 min;
   - MOB_THOR_C staat op 6 min maar is ±3–4 min;
   - WU_RACE staat op 18 min maar is ±14–16 min.

   Dit is een schatting met 2,5–4,5 s per herhaling. V3 toont altijd de berekende duur, en zet het getal uit je plan erbij als het meer dan 25% afwijkt.

---

## 2. Creatieve richting

Geen extra paars en geen extra kaarten. De identiteit komt uit licht en materiaal:

- **Obsidiaan als ondergrond.** De bestaande app-tokens blijven zoals ze zijn; V3 laadt een ongewijzigde kopie van `css/app.css`.
- **Studiolicht.** Figuren en kaart staan in een "podium": een zachte lichtkegel van boven, een vloerschaduw en titanium haarlijnen (`rgba(201,204,214,.13)`). Dit is het herkenbare beeld van de module.
- **Parel en titanium voor de figuur.** Het lichaam is lichtgrijs-metallic met een lichtrichting linksboven. **Amethist is alleen een signaal**: het geselecteerde gebied, een aandachtspunt, een optioneel advies. Nooit als vlakvulling van knoppen of achtergronden.
- **Typografie uit Archivo's breedte-as.** Brede, lichte koppen ("Studio", 300 gewicht, 112% breedte), compacte labels (90% breedte). Geen hoofdletterlabels.
- **Micro-interactie.**
  - Het onderblad schuift in 280 ms.
  - Een aandachtspunt pulseert rustig.
  - Gebieden lichten op bij aanraken.
  - Alles staat uit bij "beweging beperken".
- **Logo.** Het definitieve YW-merkteken staat onderaan Meer, zoals in de app. Niet als versiering in de module.

---

## 3. Waar alles landt in de app

Uitgangspunt: geen nieuw tabblad, geen tweede Vandaag-scherm, en dagelijks gebruik wordt eenvoudiger.

| Onderdeel | Plek | Wat er verandert |
|---|---|---|
| Warming-up uit je plan | Trainingskaart in Vandaag (één regel) en sessiestap **Voorbereiden** | Nu verwijst de kaart naar "Voorbereiding". V3 toont de warming-up met naam en berekende duur, en in Voorbereiden de oefeningen met miniatuur en een startknop. Gebruikt de bestaande `wuFor()`. |
| Cooldown uit je plan | Sessiestap **Evalueren** (in het prototype zichtbaar onder Voorbereiden) | Bestaat al als CD_RUN of CD_LONG. Krijgt dezelfde weergave. |
| Optioneel advies voor vandaag | **Nog te doen**, maximaal één kaart | Alleen als een regel iets vraagt. "Niet vandaag" verbergt hem. "Waarom?" toont de regels. |
| Routine voor morgen | Tag op de **Morgen**-regel, plus een kaart met alleen **Bekijk** en **Oefen één keer rustig** | Geen startknop vandaag. Oefenen loopt op 75% tempo en telt niet als gedaan. |
| Studio | **Meer → Herstel en mobiliteit** (vervangt het blok Routines) | Drie tabs: Overzicht (aandachtspunt, lichaamskaart, favorieten, validaties), Bibliotheek (oefeningen, routines, eigen), Ontwikkeling. |
| Mobiliteitstests | **Beslispunt**: van Voortgang naar Studio → Ontwikkeling, met een verwijzing in Voortgang | Voorkomt twee plekken voor hetzelfde. Kies jij. |
| Rugkaart bij pijn ≥ 4 | Ongewijzigd | De module voegt bij pijn niets toe. |
| Speler | Bestaande `#rp` vervangen door de nieuwe speler | Zie §7. |

Wat er **niet** komt: een eigen dashboard, een weekmeter van "30 minuten mobiliteit", streaks, scores of meldingen.

---

## 4. Lichaamskaart

- **Nieuw: een getekend anatomisch silhouet in SVG** (`kaart2.js`), voor- en achteraanzicht. Het vervangt de kaart op basis van het bewegingsmodel, die blokkig was en waarvan de randen elkaar overlapten.
  - Vloeiende contouren (Catmull-Rom), studiolicht en een vloerschaduw.
  - Subtiele herkenningslijnen: sleutelbeen, borst, buikmidden, ruggengraat, schouderbladen, knieholte.
- **16 gebieden**, aan te tikken op de kaart of via de chips eronder. De chips zijn ook toegankelijk met toetsenbord en schermlezer.
  - Elk gebied wordt op het silhouet geknipt, dus het valt altijd binnen het lichaam.
  - In een steekproef van 4000 punten overlappen de gebieden niet.
- **Links en rechts** staan onder de voeten.
  - Een verschil tussen links en rechts staat er **alleen waar een herhaalde meting het onderbouwt**: nu alleen knie-naar-muur bij enkel en kuit.
  - Voor andere gebieden zegt de kaart expliciet dat er geen betrouwbare vergelijking is.
- Een tik toont het **paneel** met:
  - de oefeningen, met status bestaand of voorgesteld en wel of geen illustratie;
  - de routines met dit gebied;
  - de voorgestelde aanvullingen.
- Onder de kaart staat altijd: *Waar oefeningen op gericht zijn. Geen diagnose en geen gemeten spieractiviteit.*
- **3D is optioneel en hoort hier niet.** Een draaibare 3D-kaart kost WebGL en batterij, en voegt voor het kiezen van een gebied niets toe.

---

## 5. Bewegingsmodellen: onderzoek en keuze

### Wat er nu is

| | V2 SVG-2D | V3 canvas-2D | V2 live 3D |
|---|---|---|---|
| Techniek | Gegenereerde doorsneden, SVG | Hetzelfde model, naadloze unie, belichting, haar, schaduw | Zelfde model als buizen in three.js |
| Uiterlijk | Houten pop | Rustiger, nog steeds pop | Plastic pop met echte schaduw |
| Werkt zonder WebGL | Ja | Ja | Nee |
| fps (Chromium, zonder GPU) | ±60 | 60, traagste frame 17 ms | ±35, traagste frame 50 ms |

**Het knelpunt is het model, niet de weergave.** Gegeneraliseerde cilinders hebben geen spierbuiken, geen sleutelbeen, geen echte hand en geen huid die over een gewricht plooit. Een andere renderer maakt daar geen mens van.

### Een duidelijk betere richting

**Een gebeeldhouwd, geskind mensmodel met een skelet, offline gerenderd naar korte video.**

1. **Model.** Een vrij te gebruiken mensmodel. Ik denk aan MakeHuman-exports (CC0) of de CC0-personages van Quaternius, maar ik kon geen van beide vanuit deze omgeving downloaden of de licentie zelf inzien. **Controleer de licentie voordat er iets in de openbare repo komt.** Mixamo-animaties en CMU-mocap gebruik ik niet: van beide weet ik niet zeker of je ze in een openbare repo mag zetten.
2. **Animatie.** De sleutelhoudingen uit het huidige rig (die zijn per oefening uitgewerkt) overzetten naar het skelet, met inverse kinematica voor voeten en handen op de grond. Of: zelf filmen en met een open pose-schatter omzetten. Dat laatste is minder voorspelbaar.
3. **Weergave.** Offline renderen, bijvoorbeeld met Blender en ffmpeg, naar korte H.264/HEVC-lussen per oefening en aanzicht, ongeveer 150–400 kB elk (schatting). Afspelen als `<video muted playsinline loop>`.
   - Geen WebGL nodig.
   - Lage batterijbelasting, want de iPhone decodeert video in hardware.
   - Werkt offline via de service worker.
   - Spiegelen voor links en rechts kan met CSS.
4. **De canvas-2D blijft** als terugvaloptie en voor miniaturen.

### Inschatting van de inspanning (uren, onzeker, voor één persoon)

| Pad | Werk | Resultaat |
|---|---|---|
| A. Huidig model verder schaven | 15–30 u voor proporties, hand, voet, romp | Betere pop. Ik verwacht dat je kritiek blijft. |
| B. Geskind model met video | Basis 25–40 u (model, skelet, pijplijn, speler). Daarna per oefening 1,5–3 u (houdingen, controle, render in 2–3 aanzichten). Voor de 9 huidige: ±40–65 u totaal. | Herkenbaar menselijk, voorspelbaar op iOS. Nadeel: vaste camerastandpunten, geen vrij draaien. |
| C. Live 3D met geskind model | Zoals B, plus 15–25 u voor laden, geheugen en WebGL-terugval | Vrij draaien. Je eerdere test had geen WebGL, en het kost batterij. |

**Advies:** pad B, maar pas na de iPhone-test, en eerst één oefening (ankle rocks) als kwaliteitsmaatstaf. Daarna besluit jij of die standaard goed genoeg is voordat er meer animaties komen. Zoals je zelf vroeg: niet uitbreiden vóór de standaard staat.

---

## 6. Inhoud voor een hybride atleet

Wat er nu in je plan staat (sessietypen in `plan.json`):

| Lopen | Kracht | Fiets | Hyrox | Zwemmen |
|---|---|---|---|---|
| 28 | 24 | 8 | 3 | 0 |

Per sport:

| Sport | Vraagt vooral | Gat |
|---|---|---|
| Hardlopen en marathon | Enkel, heupstrekking, kuit en soleus | Kuitheffing met gebogen knie (voorgesteld) |
| Ultratrail en berg | Excentrische quadriceps, enkelstabiliteit, voet | Step-down (voorgesteld), voorkant dij heeft 1 oefening |
| Wielrennen | Heupbuiger, bovenrug, nek, polsen | Nek en pols (voorgesteld) |
| Zwemmen | Schouder boven het hoofd, rotatorcuff, rotatie bovenrug | Buitenwaartse rotatie met band. Verder is het meeste gedekt. Nu 0 sessies, dus niets bouwen tot zwemmen in je plan staat. |
| Triatlon | Alles hierboven, plus de wissel | Geen nieuwe oefeningen. Een wissel-routine van ±1 min, alleen bij een brick. |
| Hyrox | Polsen, diepe squat, kuiten | Pols voorbereiden |
| Kracht | Diepte (enkel, heup), bovenhands, heupscharnier | Gedekt |

Status van de bibliotheek:

- **Statussen:**
  - **bestaand**: 67;
  - **voorgesteld**: 17, waarvan 12 uit V2 en 6 nieuw in V3; *zit op de hielen* is geen nieuwe oefening maar het label zwemmen op de bestaande scheenstretch;
  - **met illustratie**: 9;
  - **gecontroleerd**: 0.
- **Gesplitst:** "Loopscholing (A-skip, B-skip, hakken-billen)" wordt drie kaarten met nieuwe codes (`drill_a`, `drill_b`, `drill_hb`).
  - De oude code blijft bestaan; codes worden nooit hergebruikt.
  - Alleen de A-skip heeft een illustratie. B-skip en hakken-billen tonen eerlijk "nog geen illustratie" en de lichaamskaart, in plaats van de A-skip-animatie.
- **Mogelijke dubbelingen:** 7 groepen, met een voorstel per groep, in de Bibliotheek onder "Mogelijke dubbelingen". Geen automatische samenvoeging.

---

## 7. Beslisregels: controleerbaar

De regels werken in lagen. Een hogere laag gaat voor, en een herstelregel kan alleen iets weghalen, nooit toevoegen. De engine staat in `advies3()` in `data3.js`.

| Laag | Leidend | Ondersteunend | Regels |
|---|---|---|---|
| 0 Veiligheid | Ochtendcheck (pijn, rug) | — | **V1** pijn of rug ≥ 4: niets extra, bestaande rugregels gaan voor |
| 1 Plan | Trainingsplan | — | **P1** wedstrijd: alleen de warming-up uit je plan. **P2** warming-up en cooldown uit je plan bij de sessie. **P3** brick: wissel-routine. **P4** zwemsessie: droge warming-up |
| 2 Herstel | Ochtendcheck | Oura, weekbelasting | **H1** slaap ≤ 2: hooguit 5 min rustig. **H2** spierpijn ≥ 6: niet rekken. **H3** belasting ×1,3 of meer: niets extra. **C1/C2** check en Oura spreken elkaar tegen: de check is leidend, Oura wordt alleen genoemd |
| 3 Context | Strava (gisteren), plan (morgen) | — | **B1** morgen ≥ 600 hm: vandaag bekijken of oefenen, morgen uitvoeren. **M1** meerdaagse bergbelasting: geen extra excentrisch werk. **D1** duurloop ≥ 90 min of RPE ≥ 7: optioneel comfort. **F1** rit ≥ 120 min. **I1** interval: niets extra. **K1** zware kracht onderlichaam gisteren: geen extra beenwerk |
| 4 Aandachtspunten | Herhaalde test buiten de meetfout | Je eigen gevoel na routines | **A1** korte routine, alleen op rust- of rustige dagen. **A2** weekdosis gehaald: niets |

**Wie beslist wat:**

- **De app** toont wat in je plan staat en stelt hooguit één optioneel ding voor.
- **Jij** kiest of je het doet, vult de check in, en houdt of sluit een aandachtspunt.
- **De coach** bepaalt de dosering, welke routines in je plan staan, en wat er gebeurt bij aanhoudende klachten (samen met een arts of fysio).

**Uitkomst per scenario (alle 16 getest, fictieve data):**

| Scenario | Uitkomst | Regel |
|---|---|---|
| Rustdag | Optioneel *Kuit en achillespees* voor je aandachtspunt | A1 |
| Slechte nachtrust | Alleen *Avond*, hooguit 5 min, "niets doen is ook prima" | H1 |
| Hoge belasting | Niets extra | H3 |
| Zware kracht | Alleen de warming-up uit je plan | P2 |
| Na de lange duurloop | Optioneel *Na de duurloop* | D1 |
| Interval | Warming-up en cooldown uit je plan, verder niets | P2, I1 |
| Lange rit | Optioneel *Na een lange rit* | F1 |
| Zwemmen | Droge warming-up (voorstel) | P4 |
| Brick | Warming-up fiets en de wissel-routine | P2, P3 |
| Wedstrijd | Alleen de wedstrijdwarming-up | P1 |
| Dag voor bergtocht | Bekijken of oefenen, morgen vóór vertrek uitvoeren | B1 |
| Meerdaagse berg | Comfort na de tocht, niets excentrisch | M1 |
| Pijn (rug 5) | Niets extra | V1 |
| Geen ochtendcheck | Alleen de planitems, met de uitleg waarom | P2 |
| Tegenstrijdig (check goed, Oura laag) | Check leidend, Oura genoemd | C1, A1 |
| Dosis gehaald | Niets | A2 |

**De drempels zijn keuzes, geen vastgestelde waarden:** slaap ≤ 2, spierpijn ≥ 6, belasting ×1,3, 90 min, 120 min en 600 hm. Ze staan in de lijst van open validaties.

### Het weekdoel

Het algemene doel "30 min mobiliteit per week" uit V2 is weg: daar was geen onderbouwing voor. Wat ervoor in de plaats komt:

- Een **weekdosis alleen voor een gebied met een persoonlijk aandachtspunt**, nu enkel en kuit links: 5 min per week.
- **Onzeker:** ik meen dat een overzicht van Thomas en anderen (2018) ongeveer 5 min statisch rekken per spiergroep per week noemde als dosis voor bewegingsuitslag. **Ik kan die bron hier niet controleren.** Controleer het, of laat de coach beslissen.
- Het bestaande `staticGoal` in `plan.json` (5 min voor heupbuiger, kuit, hamstring en bil) zou ik als **voorstel aan de coach** beperken tot gebieden met een aandachtspunt.
- De streefwaarden in `mobTests` ("≥ 10 cm", "≥ 60 s") zijn voor jou niet onderbouwd. Voorstel: weglaten en alleen je eigen verloop tonen.

---

## 8. Speler

Getest in Chromium: 24 scenariotests en 18 integratietests, allemaal geslaagd.

- **Getest:**
  - **Timer:** de tijd volgt de klok, ook als de telefoon hapert.
  - **Pauze en hervatten:** pauze bevriest de tijd; na een venster hervat de speler nooit vanzelf; "Verder" hervat via 3-2-1.
  - **Onderbrekingen:** scherm uit, app verlaten, vergrendelen (pagehide) en een binnenkomend gesprek (onderbroken audio) pauzeren allemaal.
  - **Herhalingen:** handmatig bevestigen, of automatisch op tempo met het label "telt op tempo" (dus geen meting).
  - **Links en rechts:** wisselen met een eigen stap.
  - **Pijn:** "pijnlijk" na afloop geeft het advies om het te laten beoordelen.
  - **Beweging beperken:** de figuur staat stil tot je "Beweging afspelen" kiest.
  - **Offline:** na het laden blijven Studio en speler werken.
  - **Prestaties:** 2D is begrensd op 30 fps om batterij te sparen.
  - **Naam en duur:** komen uit dezelfde berekening (`SPELER_DUUR`), dus op elke kaart en in de speler hetzelfde. De test daarvoor bevestigt dat ze dezelfde functie delen; die toets is per definitie geslaagd, het echte bewijs is dat de UI geen tweede bron heeft.
- **Niet getest op iOS:** spraak (Nederlandse stem aanwezig?), wake lock (in een beginscherm-app pas vanaf iOS 18.4, als ik het goed heb), geluid na vergrendelen, warmte bij 10 minuten. Trillen werkt niet op iOS.
- **Nieuw: oefenen-modus** voor een routine van morgen (75% tempo, telt niet als gedaan).

---

## 9. Ontwikkeling zonder schijnprecisie

In Studio → Ontwikkeling staan:

- open aandachtspunten met waar ze vandaan komen;
- uitgevoerde routines per week: uit je plan, optioneel, overgeslagen;
- knie-naar-muur per trainingsblok, met links, rechts en een band voor de aangenomen meetfout van ±2 cm;
- ervaren vrijheid en stijfheid na een routine (je eigen indruk, 1–5);
- je eigen opmerkingen;
- een blok **Voor de weekreview**: alleen feiten, met een kopieerknop. De coach trekt de conclusie.

Er staat **geen** totaalscore, geen streefwaarde, geen "verbeterd met x%". De tekst zegt expliciet wanneer een verschil binnen de meetfout valt. De meetfout van ±2 cm is een **aanname**; drie herhaalmetingen op één dag geven een betere schatting voor jou.

---

## 10. Open validaties

Ook zichtbaar in Studio → Overzicht:

1. **Bewegingen:** 9 animaties naast een echte uitvoering leggen (fysio of trainer).
2. **Doelgebieden per oefening:** het paars is een indicatie (fysio).
3. **Kwaliteitsstandaard van de figuur:** jouw keuze, op de iPhone.
4. **Prestaties op de iPhone:** de testpagina.
5. **Drempels van de beslisregels:** jij en de coach.
6. **Meetfout knie-naar-muur:** aanname.
7. **Streefwaarden in `mobTests`:** coach.
8. **`staticGoal`:** coach.
9. **Afwijkende duur van RUG, MOB_THOR_C en WU_RACE:** coach.
10. **Spraak, wake lock en geluid op iOS:** jij, met de testpagina.

---

## 11. Implementatieplan

Alleen na je goedkeuring, per fase, met screenshots vooraf. Elke release volgt de vaste regels: CACHE in `sw.js`, `APP_VERSION`, `?v=`, `git pull` vooraf, en de upgradetest `--prev HEAD`. De volgende vrije versie is v4.61.0 / coach-v126 (dat moet ik dan opnieuw controleren). De `localStorage`-sleutel blijft `yorick-coach`; `migrate()` wordt alleen uitgebreid.

| Fase | Inhoud | Uren (schatting) | Complexiteit | Regressierisico |
|---|---|---|---|---|
| 1 | Duur altijd berekenen (`rtDur`) op alle routinekaarten; afwijking melden. Geen data-wijziging. | 3–5 | Laag | Laag: alleen weergave |
| 2 | Warming-up en cooldown in de trainingskaart en in Voorbereiden en Evalueren, op basis van de bestaande `wuFor()` | 6–10 | Middel | Middel: raakt `views.js` (Vandaag, sessie). Tests op de sessiestappen nodig. |
| 3 | Nieuwe speler in plaats van `#rp` (zelfde data, nieuwe bediening en pauzeregels) | 10–16 | Middel-hoog | Middel: de afvinklogica van routines (`rtDone`) moet gelijk blijven. Upgradetest met lopende routine. |
| 4 | Meer → Herstel en mobiliteit (Studio) met lichaamskaart, bibliotheek, routines, favorieten en eigen routine. Nieuwe velden `S.rm = {fav, eigen, gevoel}` via `migrate()`. | 14–22 | Middel | Laag-middel: nieuwe velden, bestaande blijven. Opslag beperkt houden. |
| 5 | Beslisregels (laag 0–4) in `coach.js` als aparte functie, met "Waarom?"; maximaal één item in Nog te doen; Morgen-tag | 10–16 | Hoog | Middel: mag nooit botsen met de rugregels. Scenariotests worden onderdeel van `tests/`. |
| 6 | Ontwikkeling (tests verhuizen of verwijzen, gevoel na routine, weekreview-blok) | 8–12 | Middel | Middel: bestaande `S.mob`-gegevens moeten zichtbaar blijven. Alleen lezen, niet omzetten. |
| 7 | Bewegingsfiguur pad B: één oefening als maatstaf, daarna per oefening | 25–40 basis, plus 1,5–3 per oefening | Hoog | Laag voor de app (losse videobestanden), maar de service-worker-cache groeit: per video ±150–400 kB (schatting) |
| — | Wijzigingen in `plan.json` (splitsing loopscholing, dubbelingen, `staticGoal`, `mobTests`) | Coach-chat | — | Codes niet hergebruiken; de oude code blijft geldig |

**Onderhoudbaarheid.** De module blijft uit klassieke scripts bestaan, zonder framework. De kaart is één SVG-bestand van ±9 kB. De regels zijn één pure functie met een tabel van scenario's als test. Het grootste onderhoudsrisico zit in de animaties; daarom eerst de standaard, dan pas uitbreiden.

**Totaal fase 1–6:** ±50–80 uur, verspreid over 6 releases. Fase 7 staat apart en hangt af van je keuze na de iPhone-test.

---

## 12. Wat ik van je nodig heb

1. De uitkomst van `iphone-test.html` op je iPhone: één keer in Safari, en één keer vanaf je beginscherm als je dat gebruikt. Plus je voorkeur tussen 2D en 3D.
2. Een besluit: mobiliteitstests in Voortgang laten, of naar Studio → Ontwikkeling met een verwijzing.
3. Een besluit over pad B (geskind model met video) als volgende stap voor de figuur, of eerst iets anders.
4. Toestemming per fase uit §11. Tot die tijd blijft alles een zelfstandig prototype.
