# Herstel & Mobiliteit V4.3.2: iPhone-bevindingen en overgang naar integratie

26 december 2026. Alleen het prototype (`proto/v43`) is gewijzigd. Productie-app, `plan.json`, coachlogica, Sheet, sync en trainingsgegevens zijn niet aangeraakt. V4.3.2 is nog niet gecommit of gepubliceerd.

## 1 · Wat jouw iPhone-test (run R-MY3MGPHE-2P6G) aantoont

| Bevinding | Wat ik eruit afleid | Zekerheid |
|---|---|---|
| Range: 206 | De host levert video in stukken; dit is geen oorzaak. | bewezen |
| Alle 8 video's geladen in 100–723 ms, eerste beeld zonder afspelen | Bestanden, codec en netwerk zijn in orde. | bewezen |
| Ankle rocks speelt op 1× en ¼×; video 2 tot en met 8 geven bij elke snelheid NotAllowedError | **Afspelen werd geweigerd**, niet laden. Ankle rocks was de eerste video na jouw tik op Start; de rest kwam later, elk in een nieuw element dat nooit een tik had gehad. De meest waarschijnlijke oorzaak is dat iOS hier gebruikersactivatie eist voor afspelen, ook bij een gedempte video. Waarom het daar strenger is dan gewoonlijk, weet ik niet zeker: het kan het kader van de artifact zijn, of de energiebesparingsmodus (die blokkeert automatisch afspelen, volgens mij ook gedempt). | oorzaak "geen activatie": sterk aannemelijk; waarom streng: niet bewezen |
| Ankle rocks staat stil op ½× | Niet bewezen. Mijn hypothese: de ½×-meting liep over het einde van de video. Daar zet mijn eigen lus de video terug en roept `play()` opnieuw aan, buiten een tik, en dat werd mogelijk geweigerd. De nieuwe test meet ½× vanaf het begin en test de lusgrens apart. | hypothese |
| Bird dog: eindhouding time-out | Niet bewezen. Waarschijnlijk had de video nooit gespeeld (NotAllowed), waardoor iOS het deel na het eerste beeld niet had geladen. Spoelen naar 1,5 s wacht dan op data die niet komt. | hypothese |
| AudioContext blijft suspended | De testpagina maakte de audio aan ná de tik, niet erin. Dat is een fout in de testmethode. iOS hervat audio alleen binnen een tik. | bewezen dat de test het verkeerd deed; of het nu werkt, moet jouw volgende test laten zien |
| Spraak: geen bevestigde afronding | Ook gestart buiten een tik. Ik geloof dat iOS de eerste spraak alleen binnen een tik toestaat, maar dat weet ik niet zeker. | testmethode; iOS-gedrag niet zeker |
| Wake lock: NotAllowedError | In een kader mag wake lock alleen als het kader dat toestaat (Permissions-Policy). Of het kader van Claude dat toestaat, kan ik niet nagaan. Pas te bewijzen in de app zonder kader. | niet bewezen |

**Wat dit voor de routinespeler zelf betekent:** de speler had een echte fout, die zich met deze uitslag op iOS zou voordoen.
- Hij startte de video pas na het aftellen van 3 s, dus buiten jouw tik. Bij een weigering gebeurde er niets: geen melding, geen beweging.
- Je zag dan wel de foto van de beginhouding, maar de oefening bewoog niet.
- Audio en spraak werden ook niet binnen de tik aangezet.

## 2 · Correcties

**Speler**
- **Binnen jouw tik op Start/Hervat:**
  - audio hervatten met een stille buffer;
  - spraak één keer aanzetten;
  - de video één keer laten spelen.
  - WebKit onthoudt per element dat jij het hebt gestart. De speler gebruikt één element voor alle oefeningen, dus de volgende video's zouden daarna zonder tik moeten spelen. Dat laatste is het iOS-gedrag zoals ik het ken, niet op jouw toestel bewezen.
- **Weigert iOS toch:** de melding "Tik op het beeld om de beweging te laten lopen". Eén tik op het beeld laat hem lopen. De routine pauzeert daar niet van en valt niet terug naar 2D. De bewaking tegen haperen telt een geblokkeerde video niet als bevroren.
- **Elke video heeft nu ook een foto van de eindhouding** (9 bestanden, samen ongeveer 110 KB). Uitleg → Eind toont die meteen. De video komt er pas weer overheen als het spoelen gelukt is, dus mislukt spoelen (zoals bij bird dog), dan blijft de juiste houding staan.
- `play()` wordt niet meer elke frame opnieuw geprobeerd na een weigering.
- **Diagnose** (`?diag=1`, alleen prototype): de speler noteert of de video speelde, geblokkeerd werd of pas na een tik liep, en hoe het met audio, spraak, wake lock en pauzes ging. Dat komt automatisch in het rapport van de testpagina.

**Testpagina**
- **Eén video-element voor alle videotests, zoals de speler.** Jouw tik op Start ontgrendelt het, en audio (met een piep), spraak en wake lock worden ook in die tik gestart. Voorheen kreeg elke video een nieuw element zonder tik. Dat was een fout in de testmethode.
- **Weigert de browser toch:** dan verschijnt een grote knop "Tik hier om verder te gaan" en wordt het binnen die tik opnieuw geprobeerd. Zo'n video staat daarna op **mislukt**, met als oorzaak *browserbeperking*. Hij wordt dus niet groen gemaakt.
- Elke snelheidsmeting begint bij het begin van de video. De lusgrens op ½× is een aparte test.
- De eindhouding wordt pas getest nadat de video gespeeld heeft, en de spoeltijd staat erbij.
- **Nieuw: de praktijktest in de echte speler**, met jouw acht stappen. Zie 4.

## 3 · Resultaten (Chromium en WebKitGTK; geen iOS)

Alle suites draaiden na elkaar, na de laatste wijziging.

| Suite | Resultaat |
|---|---|
| v43, 390×844 en 320×568 | 35/35 en 35/35 |
| regels3_v4 · vw421 · v421 · v4 · v4b · reg4_basis | 22 · alles goed · 15 · 28 · 5 · 17 |
| v3extra_v4 · speler3_test_v4 · e2e42 · breed42 | 18 · 24 · 23 · 27 |
| v42, 390×844 en 320×568 | 20/20 en 20/20 |
| acc431 (testpagina, speler, iOS-nabootsing), 6 nieuwe tests | 16/16 |
| WebKitGTK, kernroutes | 7/7 |
| WebKitGTK, volledige testpagina | 14 geslaagd; piep, stem en wake lock mislukt (geen geluid, geen stemmen, geen toestemming in die omgeving); vergrendelen niet getest |

**De nieuwe tests in acc431:**
- In een nabootsing **per element** (zoals ik verwacht dat WebKit werkt) speelt na de ene starttik ook de volgende video in de routine, zonder extra tik.
- In een **strenge** nabootsing, waarin elke `play()` een tik vraagt, toont de speler "Tik op het beeld". Eén tik laat hem lopen, zonder pauze en zonder terugval naar 2D.
- Uitleg → Eind toont meteen de eindfoto, ook als spoelen niet lukt.
- De testpagina vraagt dan om een tik, meet daarna verder en zet de video eerlijk op mislukt, met als oorzaak browserbeperking.
- De diagnose van de speler komt in het rapport.

Beide nabootsingen zijn Chromium met een omwikkelde `play()`. **Ze tonen dat de speler en de test goed reageren op elk van die twee gedragingen, maar niet welk gedrag jouw iPhone heeft.**

**Wat technisch bewezen is en wat jij moet bevestigen**

| Onderdeel | Technisch bewezen (hier) | Op je iPhone te bevestigen |
|---|---|---|
| Video laden, Range, codecs, eerste beeld | ja, ook op jouw iPhone | — |
| Na de starttik spelen de volgende video's zonder tik | alleen in een nabootsing in Chromium | **ja**, dit is de kernvraag |
| Melding plus tik als iOS toch blokkeert | in een strenge nabootsing in Chromium | ja |
| 1×, ½×, ¼×, pauze, hervatten, begin, eind | Chromium en WebKitGTK | ja |
| Eindfoto bij mislukt spoelen | Chromium, met een nagebootst spoelprobleem | ja (Uitleg → Eind bij bird dog) |
| Piep en spraak | nee: hier is geen geluid | ja, alleen jij kunt het horen |
| Wake lock | nee: in het kader geweigerd, en hier ook | ja, in de app zonder kader |
| Vergrendelen geeft pauze, en hervatten alleen door jou | logica getest in Chromium | ja |
| Afronden telt, afbreken telt niet | Chromium | ja (praktijktest stap 8) |

## 4 · De korte praktijktest

Open `iphone-v43.html` in Safari en doe eerst de automatische test. Daarna, onder "Praktijktest in de echte speler":

1. **Routine 1** (warming-up berg, drie video's): start zelf.
2. Open Uitleg en speel 1×, ½× en ¼×. Tik daarna op Begin en Eind.
3. Ga naar de volgende oefening: beweegt de video zonder tik?
4. Wissel links en rechts: is het beeld gespiegeld en staat er Rechts?
5. Pauzeer en hervat.
6. Hoor je de piepjes en de Nederlandse stem?
7. Vergrendel 10 s en ontgrendel: staat de routine op pauze? Bleef het scherm aan zolang je niet vergrendelde?
8. Rond routine 1 af. Open dan **routine 2** en breek die halverwege af.

Na elke routine kom je terug op de testpagina, en de diagnose van de speler staat er dan bij. Kopieer het rapport en stuur het mij.

Het iframe-probleem blijft: deze test loopt nog in het kader van de artifact. Wat daar faalt (vooral wake lock), bewijst niets over de app zelf. Dat test je in de staging hieronder.

## 5 · Afgeschermde staging binnen Coach Yorick

**Mijn advies: geen losse stagingsite, maar de module als feature flag in de echte app.** De reden zit in de opslag.

- **Een losse staging op GitHub Pages deelt de opslag met de app.** Elke GitHub Pages-site van jou draait op hetzelfde adres (`yorick1226.github.io`), ook in een aparte repo of map, en `localStorage` hoort bij dat adres. Een staging leest en schrijft dan dezelfde `yorick-coach`-gegevens als je echte app. Met een eigen sleutel zou het wel gescheiden zijn, maar dat verbiedt regel 11 van ONDERHOUD ("Geen andere sleutels toevoegen"). Een andere host (een eigen domein of een andere dienst) kan wel, maar dan heb je een tweede app met een tweede kopie van je gegevens. Dat wilde je juist niet.
  - Of iOS de opslag van een app op het beginscherm scheidt van Safari, weet ik niet zeker. Ik ga er niet op bouwen.
  - GitHub Pages rolt maar één site per repo uit, en alleen vanaf main. Een stagingmap moet dus ook via main.
- **Een feature flag in de echte app** geeft één architectuur, één datamodel en één sync. Je test daarmee echt:
  - Safari zonder kader en de PWA op je beginscherm;
  - offline werking en de service worker;
  - video, timer, audio en wake lock;
  - de koppeling met planning, ochtendcheck, pijn, historie en coachfeedback.

  De flag staat standaard uit. Je zet hem alleen op je eigen toestel aan via een verborgen schakelaar in Instellingen, opgeslagen als nieuw veld via `migrate()` (standaard uit). Met de flag uit verandert er niets aan de app.

**Wat dat betekent:** de code komt wel in productie terecht, onzichtbaar. Dat is een productie-deploy, en die doe ik alleen met jouw aparte akkoord.

**Wat ik al heb voorbereid** (alleen beschreven, geen code in de app):

| Stap | Bestanden in de app | Wat er gebeurt | Controle |
|---|---|---|---|
| I0 | — | `git pull`; back-up: een tag op main plus jouw export van `yorick-coach`; de pijngebieden afbeelden op `PAIN_LOCS` (ter goedkeuring); de nieuwe routine-id's en oefeningcodes vastleggen. | Jij keurt de afbeelding en de id's goed. |
| I1 | `index.html` (scripts met `?v=`), `js/` (module), `css/`, nieuwe map `media/` (video's en foto's, 1 MB), `tools/build_site.py` (allowlist: `media`), `sw.js` (`CACHE` omhoog; media niet in `CORE`, maar gecachet bij eerste gebruik), `js/core.js` (`APP_VERSION`; `migrate()` krijgt alleen `ui.hm = false`) | De module staat in de app; de flag staat uit. | `tests/run_tests.py --prev HEAD` (Chromium en WebKit, upgrade vanaf de vorige versie) groen, en een nieuwe test "met de flag uit is de app identiek". |
| I2 | — | Jij zet de flag aan op je telefoon. | Ronde A (Safari) en ronde B (PWA), offline, service worker, wake lock, en de praktijktest met de echte data. |
| I3 | `chooseMob`, pijn naar `S.daily[d].pains`, registratie in `S.rt`, exportregel | De koppeling met planning, historie en coach. Eén registratie per routine via de bestaande wachtrij (`enqueue('routine')`), zodat er niets dubbel komt. | Een test: één routine afronden geeft precies één registratie in de wachtrij en één regel in de export. |
| I4 | `mobLevel` | B4b: eerst vragen. Dit is een aparte stap, omdat het een bestaande regel verandert. | Jouw akkoord op de tekst. |
| I5 | — | De flag eruit (standaard aan of weg) en `proto/` afsluiten. | Een week gebruik zonder problemen. |

Ik voer elke stap pas uit na jouw akkoord voor die stap. Voor I1 en I2 is dat ook een akkoord op een productie-deploy, met de flag uit.

## 6 · Blokkades die overblijven

1. **iOS:** dat de volgende video's na één tik spelen, is niet bewezen op je iPhone, net als piep, spraak en wake lock. De praktijktest hierboven is daarvoor bedoeld. Wake lock is in het kader waarschijnlijk niet te bewijzen.
2. **Professionele beoordeling:** de 15 bewegingsvisualisaties, de belastingsklassen en de pijngebieden zijn niet gevalideerd. Ze staan in de app als "niet beoordeeld" en "voorlopig". Dat blijft zo tot een fysio of trainer ze heeft gezien.
3. **Uitbreiding van de visualisaties** (15 van de 85 oefeningen) is een apart vervolgtraject, met voorrang voor wat je richting de Mozart Ultra het meest doet. Welke dat zijn, lees ik bij I3 af uit je eigen routinehistorie (`S.rt`), in plaats van het nu te raden. Pas daarna maak ik een voorstel.
4. **Roadmap:** de schermen van R9, R15 en R16 wachten op deze integratie. Main staat op v4.66.2, en R7 is daar al gedaan.
5. **"Coach Yorick V2.3"** heb ik niet als document gevonden. Ik ga uit van de huidige app (v4.66.2, met plan-schema v2.3).
