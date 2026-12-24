# Herstel en mobiliteit · rapport V4.2

Prototype. Er is niets veranderd aan de productie-app, de repository, `plan.json`, de coachlogica, de Google Sheet, de synchronisatie of je trainingsgegevens. Er is niets gecommit of gepusht. Alles staat in `proto/v42/`.

Bijbehorende documenten:
- `INHOUD-V42.md`: fiches, bronnen en dubbelingen
- `VOORSTEL-V42.md`: progressie, hybride belasting, onderhoud en coachinformatie
- `ANIMATIE-V42.md`: animaties en mocap
- `ROUTINES-V42.md`: materiaal, grond en omgeving per routine

## Eerst wat nog niet goed is

1. **Niet getest op een echte iPhone of in Safari.** Ik heb Chromium (Playwright) en WebKitGTK (de WebKit-engine op Linux) gebruikt. Schermvergrendeling, iOS-mediabeleid, echte touch en een telefoon op de grond op 1,5 meter heb ik niet kunnen testen. De iPhone-testpagina (`iphone-v42.html`) is er wel voor.
2. **Geen enkele fiche is door een fysiotherapeut of trainer beoordeeld.** Van de 10 bronnen heb ik er 8 op 24 december nagekeken: bestaat de studie, en zegt de samenvatting wat de fiche zegt? De volledige teksten heb ik niet gelezen. De andere 2 (Alfredson 1998, Silbernagel 2007) staan als "niet opnieuw nagekeken".
3. **De animaties zijn beter, maar niet uitzonderlijk.** De rotatiefout in de WGS en de knie door de muur bij ankle rocks zijn weg. Het model en de "kleding" blijven het zwakke punt: een gekleurd lichaam, geen echte stof. Zie `ANIMATIE-V42.md`.
4. **De body map bij de side plank klopt inhoudelijk niet helemaal.** Hij kleurt de bilspieren op een staande achteraanzicht. Voor de side plank hoort de zijkant van de romp erbij. Dit komt uit de regio-indeling van de bibliotheek, die ik niet heb aangepast.
5. **De onderhoudsfrequenties en de meetfout van ±2 cm zijn aannames.** Ze staan zo gemarkeerd.

## 1. Gemelde fouten: oorzaak en alle vergelijkbare gevallen

| Gemeld | Oorzaak | Oplossing | Vergelijkbare gevallen |
|---|---|---|---|
| Pijn bij ankle rocks links → "verder zonder die oefening" start rechts | De speler kent stappen per kant en per set. "Overslaan" sloeg één stap over, niet de oefening. | Drie aparte keuzes na een pijnmelding: <br>• de hele oefening overslaan (alle kanten en sets die nog komen) <br>• alleen deze kant of set <br>• de routine beëindigen <br>De voorzichtigste keuze staat bovenaan. De tekst zegt precies wat er nog komt ("rechts ook", "volgende sets", "andere kant en volgende sets"). | Alle oefeningen met kanten en/of sets (getest: 2 sets × 2 kanten, laatste stap, pijn tijdens de rust tussen sets). "Stoppen wegens pijn" in het stopmenu is "Pijn bij deze oefening" geworden, met dezelfde drie keuzes. |
| Warming-up berg "alles staand", maar de WGS vraagt grondcontact | De routinetekst was met de hand geschreven en niet afgeleid van de oefeningen. | Nieuwe oefening: staande uitvalspas met rotatie (nieuwe code `lungerot`). De WGS mag op een droge, vlakke plek. Elke routinekaart toont nu "Op de grond: …" of "Alles staand", afgeleid van de oefeningen. | Alle 39 routines doorgelopen. Kracht onderbeen (dead bug, WGS), rug en core, Hyrox, zwemmen droog en kracht onderlichaam hebben grondoefeningen. Die claimden niet dat ze staand waren, maar tonen het nu wel. |
| Kuit en achillespees noemt alleen een muur, de matrix ook een verhoging | Twee bronnen voor materiaal: een handtekst (CAT4) en een afleiding (RT41). Die verschilden bij 35 van de 36 routines. | Eén bron: de afleiding uit de oefeningen. Ook gecorrigeerd: <br>• massagegun telde als foamroller <br>• inlopen telde als "80 m ruimte" | Alle routines: test 10 controleert dat kaart en matrix bij elke routine hetzelfde materiaal noemen. |
| Legenda, bronlabel en kantlabel overlappen | Drie los gepositioneerde labels. | Eén balk bovenin (kant, bron, camera) die op smalle schermen netjes afbreekt. Kortere tekst voor de lichaamskaart. | Overlap gemeten op alle beeldsoorten (video, 2D, lichaamskaart, tekstkaart) en op 320, 390 en 430 px en liggend. Daarbij nog gevonden: <br>• de cameraknop was in de voorbereiding niet aan te tikken, omdat de overlay erover lag <br>• de teller werd onder de video gedimd |
| Vóór elke oefening dosering, sets, kant en rust tonen | Niet getoond. Ook: herhalingen werden stil 40 seconden ("10×" leg swings duurde 40 s). | Doseringsregel onder de naam, bijvoorbeeld "10× per kant · 2 sets · 45 s rust tussen sets · eerst links". De gesproken aankondiging zegt hetzelfde. Herhalingen blijven herhalingen, met "Klaar" om eerder door te gaan. De geschatte tijd is ruim (2,5 s per herhaling plus vasthoudtijd). | Alle 128 routine-items doorgerekend: geen lege of foute dosering. Aanwijzingen zonder telbare dosis ("HF onder 140", "Opwarmsets eerste oefening") krijgen geen verzonnen timer meer, alleen "Tik op klaar". Inlopen en strides tonen geen lege lichaamskaart meer, maar de dosering. |

Daarnaast gevonden en opgelost:
- De speler crashte bij een onbekende routinecode. Nu verschijnt een melding, en er wordt niets geregistreerd.
- Bij meerdere pijnmeldingen op één dag gaf de coach alleen de eerste door, zonder oefening en kant. Nu krijgt elke melding een eigen regel met oefening, kant en set, ook als hij tijdens oefenen kwam.

## 2. Inhoud

- **Volgorde op gebruik.** Ik heb geteld hoe vaak elke routine in je 30 weken verschijnt, met dezelfde regels als de app. De cooldown na het lopen komt 28 keer voor, de warming-up easy 16 keer, rug en core ongeveer 30 keer. Daaruit volgen de 14 oefeningen die je het vaakst gaat doen.
- **15 volledige fiches.** De 14 meest gebruikte oefeningen, plus de nieuwe staande uitvalspas. Elke fiche beantwoordt:
  - waarom, en welk probleem de oefening aanpakt
  - wanneer
  - hoe, en zo weet je dat het goed is
  - dosering en tempo
  - stoppen als, en veelgemaakte fouten
  - makkelijker en zwaarder
  - samenhang met je training
  - bewijs, met een sterkte-label
  
  In de app staan ze in de oefenkaart.
- **Drie statussen per fiche**, apart zichtbaar:
  - ingevuld
  - bron nagekeken (met datum)
  - professioneel beoordeeld (bij geen enkele)
- **Dubbelingen.** 8 groepen oefeningen en 5 groepen routines staan in `INHOUD-V42.md`, met een voorstel per groep. Niets is verwijderd en er is geen code hergebruikt.

## 3–4–7. Progressie, hybride belasting, onderhoud, coachinformatie

Volledig uitgewerkt in `VOORSTEL-V42.md`. In het prototype te zien:

- **Je traject** (Studio → Ontwikkeling). Fictieve cijfers. Het traject bestaat uit:
  - een functioneel doel in jouw woorden
  - een nulmeting
  - een meetfout
  - een goedgekeurde routine met frequentie
  - een tik na elke sessie
  - een hertest
  
  Daarna volgt een voorstel uit vaste regels: doorgaan, onderhouden, aanpassen, stoppen of laten beoordelen. Een verschil tussen links en rechts is geen doel op zich. De knoppen om goed te keuren werken in het prototype bewust niet.
- **Drie onderhoudsroutines**, met de duur berekend met de speler:
  - rustige week: 11 min
  - drukke week: 4 min, alles staand
  - taper: 5 min, niets nieuws
- **Coachinformatie.** Er worden zeven situaties onderscheiden:
  - voltooid
  - gedeeltelijk, per stap
  - overgeslagen met reden
  - afgebroken, met stap en reden
  - oefenen (telt niet)
  - pijn (altijd naar de coach, ook bij oefenen, en blijft na herladen staan)
  - ervaren bereik
  
  Bewaartermijn en privacy staan als voorstel in het document.

## 5. Animaties

Zie `ANIMATIE-V42.md`. Kort:
- **Matter materiaal**, en licht dat met de camera meedraait.
- **WGS-rotatie gecorrigeerd.** Minpunt: de nek strekt nog te ver.
- **Ankle rocks**: de knie gaat niet meer door de muur.
- **Step-down van voren**, als tweede camera (wisselen in de speler).
- **Mocap**: mijn advies is eigen video-opnames als referentie en als invoer voor video-mocap. De licenties van CMU en AMASS kon ik niet sluitend vaststellen.

## 6. Speler

- **Figuur kleiner dan 40% van het scherm.** Op 320 × 568 was dat 28%, nu 37%. Op lage schermen verdwijnt de "Hierna"-regel, en de aanwijzing past op één regel. De dosering blijft altijd staan.
- **Leesbaarheid "groot: buiten of telefoon op de grond".** De teller is 92 px in plaats van 54 px, de naam en de dosering zijn groter.
- **Liggend:** figuur links, tekst en bediening rechts, geen scrollen.
- Geen overlap gemeten op 320, 390, 430 px en liggend 844 × 390.

## 8. Tests

| Suite | Wat | Resultaat |
|---|---|---|
| v42 (nieuw) | 20 tests: <br>• de gemelde fouten <br>• pijn bij links/rechts, bij sets, bij de laatste stap en tijdens de rust <br>• oefenen met pijn <br>• dosering in alle routines <br>• overlap <br>• materiaal <br>• camerawissel <br>• onbekende routine <br>• coachexport met twee pijnmeldingen <br>• traject <br>• onderhoud <br>• fiches <br>• pijn na herladen | 20/20 op 320 × 568, 390 × 844, 430 × 932 en liggend 844 × 390 |
| e2e42 | Alle toegangsroutes via echte klikken, hervatten, dubbele registratie, video-terugval | 23/23 |
| v4 | Regressie V4 | 28/28 |
| v4b | Catalogus, iPhone-pagina, oefenkaart | 5/5 |
| reg4 | Registratielogica | 17/17 |
| v3extra | 16 scenario's | 18/18 |
| regels3 | Beslisregels | 20/20 |
| speler3 | Spelerbasis (toetsenbord, 3D-terugval, zonder animatie) | 24/24 |
| breed42 + axe | Breedtes en toegankelijkheid (Vandaag, Studio, routinekaart, speler, pijnvraag) | 30/30, geen ernstige of kritieke bevindingen |
| axe op de nieuwe schermen | Traject, oefenfiches (WGS, ankle rocks), routinekaart onderhoud | Eerst 1 fout: de volgende meting in de tijdlijn had te weinig contrast (3,8:1). Opgelost, nu geen ernstige of kritieke bevindingen |
| WebKitGTK | Kernroutes in de WebKit-engine | 5/5 |

**Testen die ik moest aanpassen**, omdat het gedrag bewust is veranderd (bij elke aanpassing staat de reden in de test):
- de WGS zit niet meer in de warming-up berg
- "Stoppen wegens pijn" is "Pijn bij deze oefening" geworden, met een keuze erna
- de terugvaltekst staat in de bronbalk
- er zijn 39 routines met een vijfde soort, "onderhouden"

**Niet getest:**
- een echte iPhone en Safari op iOS
- schermvergrendeling en de app op de achtergrond op iOS
- bediening met handschoenen of zweethanden
- leesbaarheid op 1,5–2 meter met een echte telefoon

## 9. Integratievoorstel

Er wordt pas iets geïntegreerd als jij daar per fase uitdrukkelijk toestemming voor geeft.

### Fase 1: kleine eerste versie van hoge kwaliteit

| Onderdeel | Status |
|---|---|
| Speler met pijnkeuzes, dosering vóór elke oefening, herhalingen als herhalingen, "Klaar"-knop | Klaar |
| Eén registratiebron met de zeven situaties; pijn altijd naar de coach | Klaar; raakt de coachexport en de weekreview, dus met jouw akkoord |
| Materiaal en grond afgeleid uit de oefeningen | Klaar |
| Drie video's (ankle rocks, WGS, step-down met twee camera's) | Moet beter: de WGS-nek corrigeren en de legging-rand bij de step-down |
| Fiches voor de 15 meest gebruikte oefeningen | Hangt af van professionele beoordeling. Zonder die beoordeling kunnen ze erin, met het label "niet beoordeeld" |
| Routines: de bestaande warming-ups, cooldowns, rug en core en mobiliteit uit `plan.json` | Klaar; geen wijziging aan `plan.json` nodig |
| Kuit en achillespees en de warming-up berg met de staande uitvalspas | Hangt af van jouw akkoord: dit zijn nieuwe routines in je plan |

Wat fase 1 in de app vraagt:
- nieuwe scripts in de bestaande volgorde
- `migrate()` alleen uitbreiden
- de `localStorage`-sleutel blijft `yorick-coach`
- `CACHE` en `APP_VERSION` ophogen (volgende: 4.62.0 / coach-v127)
- geen gezondheidsdata in de repository

### Fase 2: na echt gebruik (4–6 weken)

| Onderdeel | Status |
|---|---|
| Traject met nulmeting en hertest (één tegelijk) | Moet beter na jouw keuze over de hertestfrequentie; de meetfout vaststellen met drie herhaalde metingen van jezelf |
| Onderhoudsroutines rustig, druk en taper | Hangt af van jouw akkoord; de frequenties zijn aannames |
| Regels voor hybride belasting in de coach (dag vóór kwaliteit, back-to-back, twee sessies per dag) | Hangt af van jouw akkoord: dit wijzigt beslisregels |
| Synchronisatie van een weeksamenvatting naar de Google Sheet | Hangt af van jouw akkoord: dit raakt `sync/Code.gs` |
| Samenvoegen van dubbelingen | Hangt af van jouw keuze per groep |

### Fase 3: volledige bibliotheek

| Onderdeel | Status |
|---|---|
| Fiches voor de overige ongeveer 70 oefeningen | Moet beter: nu gemiddeld 6 tot 9 van de 15 velden |
| Animaties via eigen opnames en video-mocap, volgens de kwaliteitslat in `ANIMATIE-V42.md` | Hangt af van een proef met één oefening |
| Professionele beoordeling van alle fiches en animaties | Hangt af van een fysiotherapeut of trainer |

## Besluiten voor jou

1. Mag de staande uitvalspas met rotatie (`lungerot`) de WGS vervangen in de warming-up berg, met de WGS als variant op een droge plek?
2. Pijnkeuze: is "de hele oefening overslaan" als bovenste keuze goed, of wil je "routine beëindigen" bovenaan?
3. Traject: één tegelijk? Hertest elke 3 weken of per blok?
4. Bewaartermijn: 12 weken voor losse sessies en 12 maanden voor pijnmeldingen. Akkoord, of anders?
5. Wil je zelf de vijf belangrijkste oefeningen filmen als referentie, en eventueel laten beoordelen?
6. Welke dubbelingen mogen samen? Bijvoorbeeld de drie heupbuigervarianten op één kaart, en WU_RUNE, WU_LONG en BRICK_T als één basis.
7. Fase 1: wanneer wil je die in de app, en zonder of met de nieuwe routines (kuit en achillespees, berg)?
