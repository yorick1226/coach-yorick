# Herstel en mobiliteit · V4.1 · kwaliteitsronde

24 december 2026. Alles staat in `proto/v41/`. Er is niets gewijzigd aan de productie-app, plan.json, coachlogica, synchronisatie of trainingsgegevens, en er is niets gecommit, gepusht of gepubliceerd. De beslisregels (wanneer de app iets voorstelt) zijn niet aangepast. Alles wat daar wel aan zou raken, staat als voorstel in de besluitenlijst (§10).

Begin met de screenshots in `shots/`. Daarna dit rapport, en daarna de drie losse documenten:
- `KWALITEITSMATRIX-V41.md`: 85 oefeningen × 15 velden;
- `ROUTINES-V41.md`: vier doelen, omgeving en materiaal;
- `ANIMATIE-V41.md`: beoordeling en productieplan.

## 1. Eerst het eerlijke deel: wat mijn V4-tests misten

**De video werkte in V4 niet vanuit Vandaag.** De oorzaak:
- Routines uit het prototype verwijzen naar oefeningen met `ex:'anklerock'`, routines uit je plan met `k:'anklerock'`. De speler keek alleen naar `k`.
- Daardoor kreeg ankle rocks vanuit het Vandaag-voorstel ("Kuit en achillespees") geen sleutel. De speler viel stil terug op 2D, zonder melding.
- Daarbovenop bestonden er twee vertaaltabellen voor animaties (`ANIM` en `V3.ANIM3`). De losse speler stond bovendien standaard op 2D.

Mijn V4-test startte alleen plan-routines, die `k` gebruiken, en zag dit dus niet. Om te bewijzen dat de nieuwe test wél het goede test, heb ik hem ook tegen V4 gedraaid: in V4 faalt hij op 15 van de 19 punten, in V4.1 slaagt alles.

**Een V4-test die niets bewees.** "3D-figuur laadt (of valt terug op 2D)" slaagde ook als 3D nooit werd gevraagd. Hij vraagt nu echt om 3D en controleert dat 3D laadt, of dat er een zichtbare melding met reden staat.

## 2. Opgeloste fouten

| # | Fout | Oorzaak | Oplossing | Getest met |
|---|---|---|---|---|
| 1 | Vanuit Vandaag geen video, wel op de testpagina | Zie §1 | Eén beeldmodule (`beeld4.js`): één functie bepaalt de sleutel, één functie kiest video, 2D, 3D of lichaamskaart, en geeft de reden | e2e41: 7 startroutes via echte klikken |
| 2 | Terugval zonder uitleg | Meldingen per weergave verspreid | Bronlabel in elke stap ("Video · van opzij", "2D · nog geen video voor deze oefening"). Bij een fout staat de reden in oranje, wordt hij voorgelezen en gelogd | e2e41: video 404 |
| 3 | Na pijn via Favorieten zonder waarschuwing opnieuw starten | Alleen het automatische voorstel werd verborgen | Eén startpoort voor alle knoppen. Na een pijnmelding komt eerst de vraag "Je meldde vandaag pijn", met welke oefening en of het dezelfde routine is. Bij de stap zelf staat (en klinkt) "Hier meldde je eerder vandaag pijn". Plan en advies blijven ongewijzigd | e2e41: 5 tests, WebKitGTK |
| 4 | Niet vandaag gold alleen op Vandaag | Per plek een eigen status | Eén status uit `FEIT`. Verborgen op Vandaag betekent ook verborgen bij het aandachtspunt in de Studio; de tegels in Favorieten zeggen "niet vandaag"; "Toch tonen" werkt overal | e2e41: 3 tests |
| 5 | Handmatige start na pijn onzichtbaar voor de coach | Geen bron in de registratie | Registratie bevat de bron (advies, plan, handmatig, oefenen) en of het na een pijnmelding was. De coachzin krijgt ". Zelf gestart nadat eerder vandaag pijn was gemeld" | e2e41 |
| 6 | Aftelring over de voeten (bij enkeloefeningen juist het belangrijke deel), lege ring vóór de start | Plaatsing midden-onder | Ring rechtsboven, geen ring vóór de start | screenshots |
| 7 | Op 320 × 568 en liggend sneed de video hoofd en voeten weg | `object-fit: cover` | `contain`; pijlposities rekenen mee | breed41 + screenshots |
| 8 | Lege band tussen titel en uitleg tijdens het werk | Uitlegtekst werd verborgen | Tekst blijft gedimd staan (gedragswijziging, oude test aangepast) | v4.js |
| 9 | Camera-icoon leek op een laadrondje; cameraknop ook zichtbaar bij video | Oud icoon | Echt camera-icoon; bij video geen cameraknop (een video heeft één hoek) | screenshots |
| 10 | Knop in een knop in de bibliotheek (toegankelijkheid) | Kaart met `role=button` en een sterknop erin | Rij met twee echte knoppen | axe: 0 serieuze of kritieke bevindingen |
| 11 | Materiaal klopt niet met de tekst bij 13 oefeningen | Handmatig ingevuld | Gemeld in de matrix, niet in plan.json aangepast | handcontrole |
| 12 | Richtingspijl bij step-down leek "knie naar binnen" te zeggen | Perspectief | Pijl naast de heup, omlaag | screenshot |

## 3. Eén speler, één beeldlogica, alle startroutes

| Route | Bron in registratie | Pijnvraag na pijnmelding | Video waar die bestaat | Getest |
|---|---|---|---|---|
| Vandaag → voorstel → Start | advies | voorstel verdwijnt | ja | klik |
| Vandaag → "Oefen één keer rustig" | oefenen (telt niet) | ja | ja | klik |
| Vandaag → training → warming-up uit je plan | plan | ja, met de zin "hoort bij je training" | ja | klik |
| Vandaag → hervatten na onderbreking | de oorspronkelijke bron | nee (je zat er al in) | ja | klik, ook WebKitGTK |
| Studio → aandachtspunt → Start | advies | aandachtspunt toont geen start | ja | klik |
| Studio → Favorieten/recent → routinekaart → Start | handmatig | ja | ja | klik |
| Studio → Bibliotheek → oefening → Start deze oefening | handmatig | ja (zegt of het die oefening is) | ja | klik |
| Studio → Mijn routine | handmatig | ja | ja | niet apart geklikt |
| Meer → recent | handmatig | ja | ja | klik |
| Losse speler (`speler.html`) | geen registratie | n.v.t. | ja (standaard nu video) | klik |

## 4. Inhoud: kwaliteitsmatrix (samenvatting)

Van de 1275 velden (85 oefeningen × 15):

| Status | Aantal |
|---|---|
| Compleet | 400 |
| Onvolledig | 199 |
| Onzeker | 91 |
| Onvoldoende onderbouwd | 77 |
| Ontbreekt | 508 |

- Vijftien oefeningen hebben nu een volledige fiche, gekozen op waarde voor jou richting Mozart. Ook daar is de dosering soms een aanname, en dat staat er dan bij.
- Ademhaling, specifieke stopcriteria, fouten en fase ontbreken bij de meeste andere oefeningen.
- In de bibliotheek toont elke oefening nu hoeveel onderdelen beschreven zijn en wat er ontbreekt.
- Gecontroleerde bronnen staan onderaan de matrix. Bronnen die ik niet kon vinden, heb ik niet genoemd.

## 5. Routines: vier doelen en omgeving (voorstel)

**Vier doelen.**
- Voorbereiden: 13 routines.
- Herstellen, als comfort: 7. De naam belooft niet meer dan comfort.
- Ontwikkelen: 13. Mobiliteit en belastbaarheid samen, omdat ze voor "mag het vandaag?" hetzelfde gedrag hebben.
- Onderhouden: 3, de rugroutines. Hier zit een gat: er is nog geen onderhoudsversie van de mobiliteitsroutines, terwijl je die in de taper juist nodig hebt.

**De routinekaart toont nu:** doel, wanneer, extra belasting, niet doen als, wat het betekent richting Mozart per fase (uit plan.json), en "Waar ben je?" met thuis, sportschool, hotel, buiten of berg.

**Omgeving en alternatieven.**
- Het alternatief verschijnt in de speler bij de stap, als tekst en gesproken. Bijvoorbeeld: "Muur of vaste steun: rots of boom (wandelstok alleen voor je balans)."
- Ontbreekt het materiaal en is er geen gelijkwaardig alternatief, dan zegt de speler "sla deze over". Hij vervangt nooit door iets zwaarders.
- De gekozen omgeving wordt niet bewaard en gaat niet naar de coach.

**Haalbaarheid.** Van de 180 combinaties van routine en omgeving kunnen er 54 zo, 94 met een alternatief, en bij 32 valt een oefening weg. Het meest beperkt is de berg, door oefeningen op de grond.

## 6. Speler: handenvrij en buiten

**Nieuw.**
- Bij het begin van elke oefening wordt alles uitgesproken wat je anders van het scherm moet lezen: naam, dosering, kant, pijnmelding en het alternatief voor materiaal.
- Richtingspijl en techniekhint over de video (uit te zetten).
- Bronlabel.
- Pijn- en alternatiefregel bij de stap.

**Al aanwezig sinds V4 en hertest:** pauze en hervatten, herstel na herladen, timer die stilstaat in pauze, scherm aan, groot leesbaar voor buiten, bediening via oordopjes (mediaSession, alleen in code; niet op een echte iPhone getest).

**Niet gedaan.** Spraakbediening ("volgende") heb ik bewust niet gebouwd. Dat is een nieuwe functie, en je vroeg om kwaliteit in plaats van meer functies.

## 7. Testen

**Echt uitgevoerd, in deze container:**

| Suite | Wat | Resultaat |
|---|---|---|
| e2e41 | Alle startroutes via echte klikken: video, 2D-label, 404-terugval, voorkeur onthouden, pijn met handmatige start, Niet vandaag, dubbele registratie, omgeving, hints, coachzin | 23/23 op 390 × 844, 320 × 568 en 844 × 390 |
| breed41 | Alle 20 scenario's via Vandaag; elke startknop daar geklikt (8 knoppen); 5 schermformaten met knoppen ≥ 44 px binnen beeld; axe-core op Vandaag, Studio, routinekaart, speler en pijnvraag | 30/30, 0 serieuze of kritieke axe-bevindingen |
| v4, v4b, reg4_basis, speler3_test_v4, v3extra_v4, regels3_v4 | Regressie uit V4 (registratie, timer, pauze, hervatten, overslaan, 3D, kaart, beslisregels) | 28, 5, 17, 24, 18 en 20: alles groen |
| webkit41 | Kernroutes in **WebKitGTK** (Linux) | 5/5 |

Drie oude tests zijn aangepast omdat het gedrag bewust is veranderd: uitlegtekst gedimd in plaats van verborgen, routinekaart toont "Doel" in plaats van "Soort", en de nieuwe naam van de iPhone-pagina. Eén test is aangepast omdat hij niets bewees (3D, zie §1).

**Gesimuleerd, niet echt:**
- video die niet laadt (onderschepte 404);
- pijnmelding (via de knop in de speler);
- herladen tijdens een routine;
- de omgevingen (alleen de tekst, niet echt buiten);
- de iPhone-schermmaten (Chromium-viewport, geen Safari).

**Nog te doen op je iPhone.** Gebruik `iphone-v41.html`: automatische test plus afvinklijst.
- Video vanuit Vandaag in Safari en als beginscherm-app.
- Of iOS de mp4 kiest.
- Afspelen na het vergrendelen van het scherm.
- Gesproken aanwijzingen met muziek aan.
- Bediening via oordopjes.
- Leesbaarheid op 1,5 m in de zon.
- Of de richtingspijl helpt of afleidt.
- Hoe de step-down en de nieuwe WGS eruitzien.

**WebKit.** Playwright-WebKit is hier niet beschikbaar. Ik heb WebKitGTK met WebKitWebDriver gebruikt. Dat is dezelfde engine, maar niet Safari op iOS: andere mediacodecs, geen iOS-beleid voor autoplay en vergrendelen, geen touch. Opvallend: WebKitGTK kon hier geen mp4 afspelen en koos webm. Op de iPhone verwacht ik het omgekeerde, maar dat heb ik niet getest.

Groene automatische tests betekenen niet dat de ervaring foutloos is. Vier van de twaalf fouten in §2 vond ik pas door naar screenshots te kijken, niet via een test.

## 8. Beperkingen

1. **WGS is nog niet goed genoeg.** De blik volgt de hand niet, de borstkas draait te weinig open en de pols knikt. Bruikbaar als prototype, niet als eindversie.
2. **Step-down.** Vanuit de schuine camera lijkt de knie onderin iets naar binnen te gaan; dat komt door het perspectief, en een frontale tweede video zou het oplossen. De vingers verdwijnen deels in de taille.
3. **Pijlen alleen bij ankle rocks en step-down.** De overige oefeningen hebben geen video. WGS heeft wel hints maar geen pijl: bij een rotatie is een rechte pijl misleidend.
4. **De matrix is mijn beoordeling, niet die van een professional.** De 15 fiches moeten worden nagekeken voordat ze in de app komen, vooral dosering en stopcriteria van calfslow, calfdrop en stepdown.
5. **Sportrelevantie per routine is een inschatting**, geen onderzoeksuitkomst.
6. **Omgevingstabel.** Die gaat uit van wat er "meestal" is. Een hotel zonder trappenhuis of een berg zonder vlak stuk pad ziet de app niet.
7. **Het prototype bewaart alleen met `?bewaar=1`**, en dan in sessionStorage. De echte opslag (`yorick-coach`) is niet geraakt en dus ook niet getest.
8. **Offline is niet getest.** Het prototype heeft geen service worker.
9. **Op 320 breed is de video klein** (figuur ongeveer 110 px hoog). Bruikbaar, niet prettig.

## 9. Integratievoorstel

**Migratie.**
- `localStorage`-sleutel `yorick-coach` blijft.
- `migrate()` wordt alleen uitgebreid met een nieuw, optioneel blok `herstel: {regs: [], verborgen: {}, veilig: null, lopend: null}`. Bestaande velden blijven onaangeraakt.
- Elke registratie heeft een eigen `rid`, zodat dubbel opslaan onmogelijk is.
- Oefeningcodes blijven; nieuwe oefeningen (stepdown e.a.) krijgen nieuwe codes. Geen code wordt hergebruikt.

**Synchronisatie.**
- Alleen registraties met `naarCoach` (dus niet oefenen en niet "niet gestart") gaan mee: status, aantallen, actieve minuten, bron, of het na pijn was, en het gevoel.
- Er gaan geen omgeving, geen schermtijd en geen pijnlocatie mee buiten de oefeningnaam.
- `sync/Code.gs` krijgt dan een eigen tabblad. Dat raakt de backend, dus apart akkoord.

**Offline.**
- Posters in de app-cache (ongeveer 1,7 MB voor alles).
- Video's van favorieten en van de plan-routines van deze week op de achtergrond; de rest bij het eerste gebruik.
- Bij elke release `CACHE` in `sw.js` en `APP_VERSION` ophogen.

**Bewaren van gegevens.** Voorstel: registraties van herstel en mobiliteit 12 weken lokaal; daarna alleen de weektelling. Pijnmeldingen gelden alleen tot de volgende ochtendcheck en worden daarna niet bewaard. Dat is een voorstel; jij kiest de termijn.

**Terugdraaien.**
- Eén instelling `herstelAan` (standaard uit tot jouw akkoord).
- Uit betekent: knoppen en kaarten weg, gegevens blijven staan, de rest van de app werkt zoals nu.
- Terugdraaien van de release is een gewone revert; het nieuwe opslagblok wordt door de oude versie genegeerd.

**Volgorde.**
1. Beeldmodule en speler achter de instelling.
2. Startpoort en pijnregels.
3. Routinekaart met doelen en omgeving.
4. Coach en synchronisatie.
5. Video's in de cache.

Per stap screenshots, en pas na jouw akkoord naar main.

## 10. Besluiten die jouw akkoord nodig hebben

| # | Besluit | Mijn advies |
|---|---|---|
| B1 | Vier doelen (voorbereiden, herstellen, ontwikkelen, onderhouden) overnemen in de beslisregels | Ja; naam "herstellen" alleen met "comfort" erbij |
| B2 | Onderhoudsversie (1 ronde) van de mobiliteitsroutines voor taper en trail-fase | Ja, na B1 |
| B3 | Pijnvraag bij elke handmatige start na een pijnmelding | Ja; het is een vraag, geen blokkade |
| B4 | Coach krijgt "zelf gestart na pijn" mee | Ja; het is relevant voor de coach |
| B5 | Omgevingskeuze en de alternatieventabel (ROUTINES-V41.md) | Tabel per regel nalopen; daarna ja |
| B6 | Materiaal corrigeren bij 13 oefeningen in plan.json | Ja, na handcontrole (lijst in de matrix) |
| B7 | Step-down als nieuwe oefening in plan.json (nieuwe code), dosering laten nakijken | Ja, na professionele check |
| B8 | De 15 fiches laten nakijken door fysio of sportarts vóór gebruik in de app | Ja |
| B9 | Video als standaardweergave; 2D blijft terugval | Ja |
| B10 | Richting en techniekhints standaard aan | Ja, na de iPhone-test |
| B11 | Productie van de volgende video's (top 10 uit de matrix), WGS eerst opnieuw | Ja, één tegelijk, met jouw oordeel per video |
| B12 | Couch stretch uit "Avond, rustig" (open sinds V4) | Vervangen door 90-90 of ademhaling |
| B13 | Rugroutine: plan zegt 7 min, berekend 13 min (open sinds V4) | Jij of de huisarts |
| B14 | Bewaartermijn registraties (12 weken voorgesteld) | Jouw keuze |
| B15 | Coach-synchronisatie via een nieuw tabblad in de Sheet | Pas na B1–B4 |
| B16 | V4.1 publiceren op de bestaande prototypepagina (die is openbaar) | Jouw keuze; ik doe niets zonder akkoord |
