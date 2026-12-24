# Beslisregels V4.2.1: ter goedkeuring

Stand 24 december 2026. Alles hieronder werkt alleen in het prototype (`proto/v421`). In de productie-app, `plan.json`, de Google Sheet en de synchronisatie is niets veranderd. Elke regel heeft een code, zodat je per regel kunt antwoorden met *akkoord*, *aanpassen*, *afwijzen* of *bespreken*.

Een **nieuwe** regel bestond nog niet. Een **gewijzigde** regel bestond als tekst of als code, maar deed iets anders dan de tekst zei. Een **ongewijzigde** regel wordt nu alleen centraal gecontroleerd.

## Waarom dit nodig was

De tegenstrijdigheid die je zag (kuitroutine voorgesteld op een rustdag vóór een drempeltraining, terwijl de kaart zei "niet vlak vóór een training") had drie oorzaken:

1. De voorwaarden op de kaart waren alleen tekst. Geen enkele regel controleerde ze.
2. De regelmotor herkende kwaliteit alleen aan het type `interval`. "Drempel 4 × 8 min" heeft type `run` en werd gemist.
3. Het testscenario verwachtte het foute advies (`verwacht: A1`), dus de test bevestigde de fout.

Op de V4.2-motor vond de nieuwe eigenschapstest (50.400 combinaties) 2.122 fouten:
- 168 keer werd de kuitroutine voorgesteld terwijl de eigen voorwaarden hem uitsloten;
- 154 keer werd hij voorgesteld vóór een zware dag;
- 1.800 keer werd een tweede sessie op dezelfde dag genegeerd.

Op V4.2.1 vindt dezelfde test er nul.

## Nieuwe en gewijzigde regels

| Code | Soort | Regel | Wat het doet | Waarom | Onzeker |
|---|---|---|---|---|---|
| **VW** | nieuw | Eén bron voor voorwaarden | `voorwaarden421.js` bevat per routine wanneer hij past en wanneer niet. Kaarttekst, advies en controle lezen allemaal daaruit. Als laatste stap haalt het advies elk voorstel weg dat de voorwaarden niet doorstaat (laag 9). | Tekst en gedrag kunnen niet meer uit elkaar lopen. | Nee |
| **Q1** | gewijzigd | Wat is kwaliteit | Gebruikt dezelfde herkenning als de productie-app (`isQuality` in `js/core.js`: titel met ×, drempel, tempo, interval, heuvel enz.), niet het type. | Zelfde woord, zelfde betekenis als in je app. Komt op alle 73 sessies in `plan.json` overeen. | Productie gebruikt intern twee definities. `wuFor` geeft "Easy 5 km + 3 × 1 min racegevoel" een gewone warming-up, `isQuality` noemt het kwaliteit. Welke moet gelden? |
| **K1** | gewijzigd | Kuit en achillespees: wanneer | Alleen op een rustdag of een dag met alleen een rustige loop. Niet de dag vóór kwaliteit, een lange training (≥ 18 km, ≥ 90 min lopen, ≥ 120 min fietsen), ≥ 600 hm, een wedstrijd of een brick. Niet de dag na kracht onderlichaam of een zware training. | De kaart zei "niet vlak vóór een training"; dat is nu "niet de dag vóór een zware dag" en wordt echt gecontroleerd. | De drempels (18 km, 90 min, 600 hm) zijn redelijke keuzes, geen vastgestelde waarden. |
| **K1t** | nieuw | Kuit: taper | Niet in de laatste twee weken vóór een A-wedstrijd. | Stond in `routines42.js` als doel "ontwikkelen", niet in de regels. | Of twee weken de juiste grens is, weet ik niet zeker. |
| **K2** | gewijzigd, **keuze nodig** | Mobiliteit (MOB_*): de dag ervoor | De twee teksten spraken elkaar tegen ("vlak vóór" en "dag vóór, niet in taper"). Ik heb de strengste gekozen: niet de dag vóór kwaliteit, lang of een wedstrijd. | Zekerheid boven gemak, tot jij kiest. | **Botst met productie.** `chooseMob` in `js/views.js` geeft enkel en kuit juist *extra* gewicht als er vandaag of morgen snelheid, plyo of lower is. Een van de twee moet wijken; zie besluit B1. |
| **C1** | gewijzigd | Comfortroutines na een wedstrijd | Na-duurloop, fiets, avond, cooldowns en herstel (rollen, afbouwen): niet de dag na een wedstrijd. Bij slaap ≤ 2 alleen de avondroutine. | Stond als "niet na wedstrijd" bij het doel herstellen. De kaart zei eerder "mag altijd". | Nee |
| **P5** | nieuw | Twee sessies op één dag | Elke sessie krijgt een eigen kaart met een eigen warming-up en cooldown. De volgorde staat erbij ("vóór Upper A", "na de intervallen"). | Op 23 dagen in je schema staan twee sessies; de tweede werd genegeerd. | Nee |
| **A1** | gewijzigd | Aandachtspunt | Het aandachtspunt (nu enkel links) wordt alleen voorgesteld als de voorwaarden van zijn routine het toelaten. Anders staat er "past vandaag niet", met de reden. | Dit is de fout die je zag. | Nee |
| **V3** | nieuw | Na pijn: geen automatische volgende belasting voor hetzelfde gebied | Na een pijnmelding begint de speler geen volgende oefening voor hetzelfde lichaamsgebied vanzelf. Dat geldt aan dezelfde kant, of aan beide kanten als de kant onbekend is. Je kiest dan: overslaan (aanbevolen), toch doen (alleen zolang het geen pijn doet) of de routine beëindigen. Dat geldt ook voor pijn die je eerder vandaag meldde. | Je vroeg erom. | De indeling in gebieden (onderbeen, knie, heup, romp, boven) is grof. Een oefening voor "heup" kan door de knie gaan. Een fysio zou dit moeten nakijken. |
| **V4** | nieuw | Geen automatische verzwaring | Blijft vooruitgang uit, dan noemt het traject keuzes: uitvoering laten nakijken, meting laten herhalen, of bewust kiezen voor een zwaardere variant. Het verzwaart nooit zelf. | Je vroeg erom. Eerder stond er als voorstel: "de zwaardere variant". | Nee |
| **D1** | nieuw | Ontbrekend is geen "geen klachten" | Een pijnvraag die niet gesteld of niet beantwoord is, telt als onbekend en nooit als "geen pijn". Een gevoelstik die ontbreekt, staat als gat in de grafiek, niet als nul. De lopende week telt niet mee in percentages. | Je vroeg erom. | Nee |
| **W1** | gewijzigd | Weken | ISO-weken (zoals `plan.json`: "2026-W52"). 2026 heeft 53 weken. De hertest na wk 52 valt in wk 2 van 2027, niet in "wk 55". | Fout in V4.2. | Nee |

## Ongewijzigd (nu centraal gecontroleerd)

Deze herstelsignalen sluiten nog steeds voorstellen uit, met dezelfde drempels:
- slaap 2 of lager;
- benen 2 of lager;
- spierpijn 6 of hoger;
- week ×1,3 of zwaarder dan normaal;
- pijn 4 of hoger: niets;
- wedstrijddag: niets extra;
- warming-ups uit je plan blijven altijd staan.

## Wat ik in productie zag en niet heb aangeraakt

- **`mobLevel`** in `js/views.js` maakt de houdtijd van een mobiliteitsroutine na elke 6 keer vanzelf 10 s langer, tot 2 niveaus. Dat is een automatische verzwaring op aantal, los van vooruitgang. Het botst niet letterlijk met V4 (dat gaat over uitblijvende vooruitgang), maar wel met de geest ervan. Zie besluit B4.
- **`chooseMob`** is een tweede plek waar de app beslist welke mobiliteit je vandaag doet. Integreren zonder die te vervangen of te koppelen geeft twee coachlogica's; zie het integratievoorstel in `RAPPORT-V4.2.1.md`.

## Besluiten die ik van je nodig heb

| # | Vraag | Mijn voorstel |
|---|---|---|
| B1 | Enkelmobiliteit de dag vóór kwaliteit: productie zegt "juist wel" (extra gewicht), het prototype zegt "niet" (K2). Welke? | Mobiliteit (bereik, geen belastbaarheid) **wel** de dag ervoor toestaan, zoals productie; alleen de belastende kuitroutine (K1) niet. Dan vervalt K2 en volgt het prototype productie. Ik heb het niet zo gebouwd, omdat het jouw keuze is. |
| B2 | Welke kwaliteitsdefinitie (Q1): `isQuality` of die van `wuFor`? | `isQuality`. Het verschil zit in één sessie ("racegevoel"), en voor een veiligheidsregel is de ruimste herkenning het veiligst. |
| B3 | V3 (pijnblokkade) per gebied: goed genoeg tot een fysio de indeling heeft bekeken? | Ja, met de indeling als voorlopig gemarkeerd. |
| B4 | `mobLevel` (automatisch langer na 6 keer) laten, uitzetten, of eerst voorleggen? | Voorleggen in plaats van automatisch: "Je deed dit 6 keer. Wil je de houdtijd 10 s langer?" Pas na je akkoord, en alleen als het geen pijn deed. |
| B5 | Taper voor de kuitroutine: twee weken? | Twee weken, maar ik weet niet zeker of dat beter is dan één. Laat je coach het zeggen. |
