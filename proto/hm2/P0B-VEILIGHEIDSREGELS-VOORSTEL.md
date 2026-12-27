# P0b: veiligheidsregels en pijnflow, ter goedkeuring

Voorstel, 27 december 2026. Er is nog niets gebouwd. Elke regel komt uit §2 van je opdracht.

**De status van deze regels:**
- Het zijn **productkeuzes, geen klinisch gevalideerde grenzen**.
- Ik heb de bronnen S1–S14 niet zelf gecontroleerd.
- Ze gaan pas aan na jouw akkoord per regel. Daarna staan ze achter een vlag die uit blijft tot een fysio of huisarts ze heeft bekeken.

Kies per regel: **akkoord**, **anders** (met je wijziging) of **niet**.

## A. Eén veiligheidspoort

| # | Regel | Wat verandert ten opzichte van nu |
|---|---|---|
| A1 | Eén functie beslist vóór elk advies, handmatig starten, hervatten, een directe link en progressie. Een geblokkeerde stap blijft geblokkeerd; er is geen "toch doorgaan". | Nu beslist `VW.mag`; handmatig starten mag na een waarschuwing. |
| A2 | Uitkomsten in deze volgorde: urgent, geblokkeerd, meer informatie nodig, aanpassen of uitstellen, optioneel of aanbevolen. | Nieuw. |
| A3 | Vaste tekst onder elk advies: "Geen gemeld alarmsignaal is geen medische vrijgave." | Nieuw. |

## B. Alarmsignalen (tabel §2.3)

| # | Gemeld signaal | Actie in de app |
|---|---|---|
| B1 | Ernstige benauwdheid, pijn op de borst met benauwdheid, flauwvallen | Stop; toon 112. Geen trainingsscherm. |
| B2 | Nieuwe problemen met plassen of ontlasting, gevoelloosheid rond het kruis, plots krachtsverlies bij rugklachten | Stop; direct huisarts of huisartsenpost (112 bij levensgevaar). |
| B3 | Onverklaard dik, warm, rood of pijnlijk onderbeen | Stop training, foamrollen en massage; direct huisarts of huisartsenpost. |
| B4 | Knap in de achillespees, of plots niet meer kunnen afzetten of op de tenen staan | Geen rek, heel-drop, sprong of zelftest; dezelfde dag huisarts. |
| B5 | Ernstig trauma, vervorming, niet kunnen belasten, snel toenemende zwelling | Stop; urgente beoordeling. |
| B6 | Heet, gezwollen gewricht met koorts | Stop; direct medische beoordeling. |
| B7 | Nieuwe, sterk plaatselijke botpijn bij impact (scheen, voet, heup) | Geen hardlopen of sprongen; laten beoordelen. |
| B8 | Nieuwe of toenemende uitstraling of tintelingen, rust- of nachtpijn | Geen oorzaakspecifieke routine; professionele beoordeling. |

B1, B2, B3, B5 en B6 blokkeren alles. B4, B7 en B8 blokkeren alleen het gebied.

## C. Pijnscore in plaats van de vaste grens van 4

Dit vervangt regel V1 (pijn 4 of hoger: geen extra routine), die je op 26 december goedkeurde. Ook `js/coach.js:59` gebruikt 4; die laat ik ongemoeid, tenzij je anders kiest.

| # | Regel |
|---|---|
| C1 | Nieuwe, scherpe, plaatselijke botachtige pijn, functieverlies of een alarmsignaal: stop, ongeacht het cijfer. |
| C2 | Een nieuwe klacht, ook bij 1/10: geen belaste routine voor dat gebied. |
| C3 | Een bekende, stabiele klacht met 0–2: alleen monitoren. |
| C4 | Een bekende klacht met 3–4: alleen binnen grenzen die een behandelaar vastlegde; anders geen belaste routine voor dat gebied. |
| C5 | Vanaf 5: geen belaste routine voor dat gebied. |
| C6 | Gewone spierpijn zonder alarmsignaal: rustig bewegen blijft mogelijk; geen nieuwe zware prikkel bij duidelijk functieverlies. |
| C7 | Geen score is "onbekend", nooit 0. |

## D. Achillespees (§2.4)

| # | Regel |
|---|---|
| D1 | Pijn bij de hielaanhechting of een onbekende achillesklacht: geen heel-drops onder neutraal, diepe of gewogen ankle rocks, stevige kuitrek of sprongen voor dat gebied. Geen vervangend schema. |
| D2 | Pijn in de kuit wordt niet automatisch als achilles behandeld. |
| D3 | `calfslow` wordt twee varianten: "calf raise – vloer" (standaard) en "eccentric heel drop – trede" (alleen expliciet gekozen). |

## E. Rug, zenuw en comfort (§2.5)

| # | Regel | Botst met |
|---|---|---|
| E1 | Prone press-up uit de standaard rugroutine; alleen nog als apart, door een behandelaar geadviseerd onderdeel. | De rugregels ("niet wijzigen zonder jouw akkoord"). |
| E2 | Hamstring flossing uit de gewone routines. | — |
| E3 | Foamrollen en massagegun: niet bij een acute blessure, zwelling, blauwe plek, op bot of pees, of bij een vermoeden van trombose. | — |

## F. Progressie (§4.4)

| # | Regel | Botst met |
|---|---|---|
| F1 | Geen +10 s na zes keer. Een voorstel komt pas na 2–3 vergelijkbare, comfortabele uitvoeringen met ruime reserve, en verandert één ding. | Besluit B4b (24 december): na 6 keer vragen, +10 s na jouw ja. |

## G. Nieuwe gegevens in de pijnflow

Deze gegevens worden nieuw opgeslagen, alleen op je telefoon en in je eigen Sheet:
- zijde;
- aard van de pijn;
- begin: plots of geleidelijk;
- rust- of nachtpijn;
- zwelling, warmte of roodheid;
- trauma of een knap;
- krachtsverlies;
- de alarmvragen.

`Anders` blijft zoals het is opgeslagen (S12). Ze komen niet in de openbare repo en gaan niet naar een taalmodel.

| # | Vraag |
|---|---|
| G1 | Akkoord met deze nieuwe velden? |
| G2 | Mogen ze mee in de back-up naar je Sheet? |
