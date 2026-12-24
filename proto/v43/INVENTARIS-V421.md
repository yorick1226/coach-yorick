# Inventaris oefenbibliotheek en animaties · V4.2.1

Stand 24 december 2026, prototype `proto/v421`. Fictieve gebruikersgegevens; de gebruikscijfers komen uit `plan.json` op `main` (alleen gelezen).

## Hoe "gebruik" is berekend, en waarom het een schatting is

- Per sessie in `plan.json` (73 sessies in 30 weken) de warming-up en cooldown die de productie-app kiest (`wuFor` in `js/core.js`), plus de dagelijkse routines (`dailyRoutines`: MOB, RUGX, MOB_LANG).
- Welke van de 12 mobiliteitsvarianten de app op een dag kiest, hangt af van je geschiedenis (`chooseMob`). Ik heb ze **gelijk verdeeld** aangenomen. In werkelijkheid krijgt enkel en kuit extra gewicht vóór snelheid, plyo en lower; die cijfers zijn dus waarschijnlijk te laag. Je kunt dit controleren met je echte `S.rt`-registraties, die niet in de repo staan.
- Een routine telt één keer per sessie; een oefening telt zo vaak als de routines waarin ze staat. Of je de routine echt deed, zit er niet in.

## Samenvatting

| | aantal |
|---|---|
| Oefeningen in totaal | 85 |
| waarvan in je plan | 67 |
| waarvan alleen voorgesteld | 18 |
| Met video | 4 |
| Met alleen 2D-animatie | 6 |
| Zonder beeld | 75 |
| Met een volledige fiche | 19 |
| Door een fysio of trainer beoordeeld | 0 |
| Routines (prototype) | 39 |
| Routines in `plan.json` | 26 gebruikt in het schema |

**Geen enkele oefening, animatie of fiche is professioneel beoordeeld.** In V4.2.1 staat daarom bij elke video en elke 2D-animatie "niet beoordeeld", in de speler en op de oefeningkaart. In `matrix41.js` betekent "compleet" bij *Professionele validatie* alleen dat het veld is ingevuld (bijvoorbeeld "niet nodig"), niet dat iemand het heeft gecontroleerd. Bij step-down en excentrische calf drop staat in dat veld zelfs dat beoordeling gewenst is.

## Top 15 op gebruik: wat ontbreekt

| # | Oefening | Code | Gebruik (schatting) | In routines | Beeld | Fiche | Ontbreekt | Prioriteit |
|---|---|---|---|---|---|---|---|---|
| 1 | Kuit + hamstring tegen muur | `wallcalf` | 48× | 3 | video (1 camera) | fiche V4.2 | beoordeling fysio of trainer | hoog |
| 2 | Heupbuiger met reach | `hfreach` | 38× | 2 | geen (lichaamskaart) | fiche V4.2 | beeld, 1 matrixvelden, beoordeling fysio of trainer | hoog |
| 3 | Leg swings | `legswing` | 38× | 4 | geen (lichaamskaart) | fiche V4.2 | beeld, beoordeling fysio of trainer | hoog |
| 4 | Ankle rocks | `anklerock` | 31× | 3 | video (1 camera) | fiche V4.2 | beoordeling fysio of trainer | hoog |
| 5 | Cat-cow | `catcow` | 30× | 3 | geen (lichaamskaart) | fiche V4.2 | beeld, 7 matrixvelden, beoordeling fysio of trainer | hoog |
| 6 | Soleus-stretch (gebogen knie) | `soleus` | 25× | 3 | geen (lichaamskaart) | fiche V4.2 | beeld, beoordeling fysio of trainer | hoog |
| 7 | 90/90 hip switches | `9090` | 20× | 2 | 2D-animatie | geen | video (nu 2D), fiche, 6 matrixvelden, beoordeling fysio of trainer | hoog |
| 8 | Bird dog | `birddog` | 20× | 2 | geen (lichaamskaart) | fiche V4.2 | beeld, 8 matrixvelden, beoordeling fysio of trainer | hoog |
| 9 | Diepe squat hold | `deepsq` | 20× | 2 | geen (lichaamskaart) | geen | beeld, fiche, 8 matrixvelden, beoordeling fysio of trainer | hoog |
| 10 | Downward dog pedal | `dogpedal` | 20× | 2 | geen (lichaamskaart) | geen | beeld, fiche, 7 matrixvelden, beoordeling fysio of trainer | hoog |
| 11 | Glute bridge | `bridge` | 20× | 2 | geen (lichaamskaart) | fiche V4.2 | beeld, 1 matrixvelden, beoordeling fysio of trainer | hoog |
| 12 | Hamstring flossing | `floss` | 20× | 2 | geen (lichaamskaart) | geen | beeld, fiche, 7 matrixvelden, beoordeling fysio of trainer | hoog |
| 13 | Hamstringstretch tegen deurpost | `doorham` | 20× | 2 | geen (lichaamskaart) | geen | beeld, fiche, 6 matrixvelden, beoordeling fysio of trainer | hoog |
| 14 | Heupbuiger-stretch (halve knielstand) | `hfkneel` | 20× | 2 | geen (lichaamskaart) | geen | beeld, fiche, 7 matrixvelden, beoordeling fysio of trainer | hoog |
| 15 | Side plank | `sideplank` | 20× | 2 | geen (lichaamskaart) | fiche V4.2 | beeld, 7 matrixvelden, beoordeling fysio of trainer | hoog |

## Wat V4.2.1 hiervan heeft opgelost, en wat niet

- Opgelost: geen enkel beeld wordt nog als gecontroleerd getoond (label "niet beoordeeld" plus uitleg in de tooltip). De bronregel in de speler blijft op 320 px binnen twee regels (test `breed42`).
- Opgelost in V4.2.1: **kuitrek tegen de muur** (`wallcalf`, de meest gebruikte oefening, ±48× in het schema) heeft nu een video in dezelfde kwaliteit als ankle rocks: zelfde model, licht en kleur, van opzij. Gecontroleerd in het model: voorste knie 0,4° gebogen (dus gestrekt), voorvoet ±23° omhoog tegen de muur, hiel op de vloer (laagste punt −0,4 cm), achterste voet plat. De heup beweegt ±5 cm naar de muur; dat is klein, zoals bij een statische rek. Niet beoordeeld door een fysio.
- **Niet** opgelost: leg swings, hip flexor reach en cat-cow (samen ±106× in het schema) hebben nog geen bewegend beeld. Per oefening kost dat een paar uur model en controle plus ±35 minuten renderen. Leg swings is het lastigst: een zwaaibeweging met een heupbuiging van ±60° tot ±20° strekking, en daar heb ik geen gemeten referentie voor. Volgorde als je het wilt: leg swings, hip flexor reach, cat-cow.
- Anatomische onzekerheid die per video blijft staan: zie het overzicht hieronder.

## Animaties: bekende onzekerheden

| Animatie | Camera | Wat klopt waarschijnlijk | Wat niet zeker is |
|---|---|---|---|
| Kuitrek tegen de muur (video, nieuw) | van opzij | knie gestrekt, hiel plat, voorvoet tegen de muur | hoe hoog de voorvoet tegen de muur staat (±23° is een aanname); de handen staan wat hoog; de naam in `plan.json` noemt ook de hamstring, de beweging rekt vooral de kuit |
| Ankle rocks (video) | van opzij | richting van de knie over de tweede teen, hiel blijft plat | hoe ver de knie werkelijk komt (afhankelijk van jouw enkel), de stand van de voorvoet, of de muurafstand van ±10 cm klopt |
| World's greatest stretch (video) | schuin voor | volgorde (elleboog, terug, arm open), rotatie vanuit de borstkas | hoe diep de heup zakt; de achterste voet staat in het model iets te recht; schouderstand bij de open arm niet gecontroleerd |
| Step-down (video, 2 camera's) | schuin voor en van voren | knie boven de tweede teen, langzaam zakken, hiel tikt zonder gewicht | bekkenstand aan de vrije kant; diepte; de verhoging van 15–20 cm is een aanname |
| 2D-animaties (9) | zijaanzicht | grove volgorde van de beweging | gewrichtshoeken zijn met de hand ingesteld, niet gemeten; geen rotatie in het horizontale vlak zichtbaar |

## Volledige lijst

| Oefening | Code | Bron | Gebruik | Beeld | Fiche | Matrix: ontbreekt | Matrix: onzeker | Prioriteit |
|---|---|---|---|---|---|---|---|---|
| Kuit + hamstring tegen muur | `wallcalf` | plan | 48× | video (1 camera) | fiche V4.2 | – | – | hoog |
| Heupbuiger met reach | `hfreach` | plan | 38× | geen (lichaamskaart) | fiche V4.2 | bronnen en bewijskracht | – | hoog |
| Leg swings | `legswing` | plan | 38× | geen (lichaamskaart) | fiche V4.2 | – | – | hoog |
| Ankle rocks | `anklerock` | plan | 31× | video (1 camera) | fiche V4.2 | – | – | hoog |
| Cat-cow | `catcow` | plan | 30× | geen (lichaamskaart) | fiche V4.2 | veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | hoog |
| Soleus-stretch (gebogen knie) | `soleus` | plan | 25× | geen (lichaamskaart) | fiche V4.2 | – | – | hoog |
| 90/90 hip switches | `9090` | plan | 20× | 2D-animatie | geen | specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | hoog |
| Bird dog | `birddog` | plan | 20× | geen (lichaamskaart) | fiche V4.2 | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | hoog |
| Diepe squat hold | `deepsq` | plan | 20× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | hoog |
| Downward dog pedal | `dogpedal` | plan | 20× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | hoog |
| Glute bridge | `bridge` | plan | 20× | geen (lichaamskaart) | fiche V4.2 | bronnen en bewijskracht | – | hoog |
| Hamstring flossing | `floss` | plan | 20× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | hoog |
| Hamstringstretch tegen deurpost | `doorham` | plan | 20× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | hoog |
| Heupbuiger-stretch (halve knielstand) | `hfkneel` | plan | 20× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | hoog |
| Side plank | `sideplank` | plan | 20× | geen (lichaamskaart) | fiche V4.2 | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | hoog |
| Band dislocates | `dislocate` | plan | 14× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Band pull-apart | `pullapart` | plan | 14× | geen (lichaamskaart) | fiche V4.1 | bronnen en bewijskracht | – | midden |
| World's greatest stretch | `wgs` | plan | 13× | video (1 camera) | fiche V4.2 | bronnen en bewijskracht | – | midden |
| 90/90 met lift-off | `9090lift` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Actieve beenheffing | `aslr` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Adductor rocks | `addrock` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Ankle CARs | `anklecar` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | hoog |
| Borststretch in deuropening | `doorpec` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | midden |
| Child's pose met zijwaartse reach | `sidereach` | plan | 10× | geen (lichaamskaart) | geen | veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Clamshell | `clam` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | midden |
| Cossack squat (ondersteund) | `cossack` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | hoog |
| Couch stretch | `couch` | plan | 10× | 2D-animatie | geen | specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | midden |
| Dead bug | `deadbug` | plan | 10× | 2D-animatie | fiche V4.2 | specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Eenbeens RDL (lichaamsgewicht) | `slrdl` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Eenbeensbalans, ogen dicht | `slbalance` | plan | 10× | geen (lichaamskaart) | fiche V4.1 | – | – | hoog |
| Excentrische calf drop | `calfdrop` | plan | 10× | geen (lichaamskaart) | fiche V4.1 | – | – | hoog |
| Figure-4 / pigeon | `fig4` | plan | 10× | geen (lichaamskaart) | geen | veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | midden |
| Figure-4 op de rug | `fig4sup` | plan | 10× | geen (lichaamskaart) | geen | veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Foamroller thoracale extensie | `rollthor` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Frog rocks | `frog` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Gewogen ankle rocks | `wankle` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | hoog |
| Glute bridge march | `bridgemarch` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Halve knielstand hamstring rock | `hamrock` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Heel slides met neutrale rug | `heelslide` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Hiel- en teenloop | `heeltoe` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | hoog |
| Hip airplane (ondersteund) | `airplane` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Hip CARs (staand) | `hipcar` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Hip hinge met stok | `hinge` | plan | 10× | geen (lichaamskaart) | fiche V4.1 | bronnen en bewijskracht | – | midden |
| Langzame calf raise op trede | `calfslow` | plan | 10× | 2D-animatie | fiche V4.2 | – | dosering en tempo | hoog |
| McGill curl-up | `curlup` | plan | 10× | geen (lichaamskaart) | geen | veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Open book | `openbook` | plan | 10× | 2D-animatie | geen | specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | midden |
| Pigeon stretch | `pigeon` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | midden |
| Prone press-up (McKenzie) | `pressup` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Prone Y-T-W | `ytw` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Puppy pose (lat-stretch) | `puppy` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | midden |
| Scapula push-ups | `scappu` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Scheenstretch (zit op hielen) | `shin` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Shoulder CARs | `shcar` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Suitcase hold (één hand) | `suitcase` | plan | 10× | geen (lichaamskaart) | geen | veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Thoracale rotatie (viervoeters) | `qrot` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Thread the needle | `threadneedle` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Tibialis raises | `tibraise` | plan | 10× | geen (lichaamskaart) | fiche V4.1 | bronnen en bewijskracht | – | midden |
| Toe sit (kniel op tenen) | `toesit` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Wall slides | `wallslide` | plan | 10× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Loopscholing (A-skip, B-skip, hakken-billen) | `askip` | plan | 9× | geen (lichaamskaart) | fiche V4.2 | bronnen en bewijskracht | materiaal | hoog |
| Strides | `strides` | plan | 9× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | midden |
| Benen tegen de muur | `legswall` | plan | 5× | geen (lichaamskaart) | geen | veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | materiaal, geschikt per sport | laag |
| Pogo jumps | `pogo` | plan | 1× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht | geschikt per sport, professionele validatie | laag |
| Snap-downs | `snapdown` | plan | 1× | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | laag |
| A-skip | `drill_a` | voorgesteld | – | 2D-animatie | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht | geschikt per sport, professionele validatie | pas na besluit |
| Ademhaling 4 s in, 6 s uit | `breath` | plan | – | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | laag |
| B-skip | `drill_b` | voorgesteld | – | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht | geschikt per sport, professionele validatie | pas na besluit |
| Been zijwaarts heffen in zijlig | `sidelegab` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, geschikt per sport, per trainingsfase, bronnen en bewijskracht | professionele validatie | pas na besluit |
| Buitenwaartse rotatie met band | `bander` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht | geschikt per sport, professionele validatie | pas na besluit |
| Child's pose | `childpose` | plan | – | geen (lichaamskaart) | geen | veelgemaakte fouten, specifieke stopcriteria, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | laag |
| Copenhagen adductor (korte hefboom) | `copenhagen` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, geschikt per sport, per trainingsfase, bronnen en bewijskracht | professionele validatie | pas na besluit |
| Enkel naar buiten tegen een band | `bandevert` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, geschikt per sport, per trainingsfase, bronnen en bewijskracht | professionele validatie | pas na besluit |
| Excentrische step-down | `stepdown` | voorgesteld | – | video (2 camera's) | fiche V4.2 | uitvoering, materiaal | dosering en tempo | pas na besluit |
| Gestrekte armen boven het hoofd tegen de muur | `streamline` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht | geschikt per sport, professionele validatie | pas na besluit |
| Glute bridge op één been | `slbridge` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, geschikt per sport, per trainingsfase, bronnen en bewijskracht | professionele validatie | pas na besluit |
| Hakken-billen | `drill_hb` | voorgesteld | – | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht | geschikt per sport, professionele validatie | pas na besluit |
| Kin intrekken en nekrotatie | `chintuck` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, geschikt per sport, per trainingsfase, bronnen en bewijskracht | professionele validatie | pas na besluit |
| Kuitheffing met gebogen knie | `calfbent` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, geschikt per sport, per trainingsfase, bronnen en bewijskracht | professionele validatie | pas na besluit |
| Nordic hamstring (koppelen aan NH) | `nordic` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, geschikt per sport, per trainingsfase, bronnen en bewijskracht | professionele validatie | pas na besluit |
| Op de hielen zitten, voetrug lang | `zitenkel` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | pas na besluit |
| Pallof press (band of kabel) | `pallof` | plan | – | geen (lichaamskaart) | geen | ademhaling, veelgemaakte fouten, specifieke stopcriteria, alternatieven, regressie en progressie, per trainingsfase, bronnen en bewijskracht, professionele validatie | geschikt per sport | laag |
| Polsen voorbereiden (rocks) | `wrist` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, geschikt per sport, per trainingsfase, bronnen en bewijskracht | professionele validatie | pas na besluit |
| Spanish squat of wall sit | `spanish` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, geschikt per sport, per trainingsfase, bronnen en bewijskracht | professionele validatie | pas na besluit |
| Trapwandelen met stok, rustig | `hikestep` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, geschikt per sport, per trainingsfase, bronnen en bewijskracht | professionele validatie | pas na besluit |
| Voetboog opbouwen (short foot) | `shortfoot` | voorgesteld | – | geen (lichaamskaart) | geen | begin- en eindhouding, uitvoering, dosering en tempo, ademhaling, veelgemaakte fouten, specifieke stopcriteria, materiaal, alternatieven, regressie en progressie, geschikt per sport, per trainingsfase, bronnen en bewijskracht | professionele validatie | pas na besluit |

## Routines

| Routine | Code | Soort | Gebruik in schema | Voorwaarden centraal (VW) |
|---|---|---|---|---|
| KUIT_NA | `KUIT_NA` | belastend | niet in schema | ja |
| NA_DUUR | `NA_DUUR` | comfort | niet in schema | ja |
| Na een lange rit | `NA_FIETS` | comfort | niet in schema | ja |
| AVOND | `AVOND` | comfort | niet in schema | ja |
| Cooldown lopen | `CD_RUN` | comfort | 28× | ja |
| Cooldown lange duur | `CD_LONG` | comfort | 5× | ja |
| Foamrollen & gun | `REC_ROLL` | comfort | niet in schema | ja |
| Ontspannen (avond) | `REC_DOWN` | comfort | niet in schema | ja |
| Rug & core A (McGill) | `RUG` | onderhoud | 10× | ja |
| Rug & core B (Pilates-stijl) | `RUG_B` | onderhoud | 10× | ja |
| Rug & core C (stabiliteit staand) | `RUG_C` | onderhoud | 10× | ja |
| ONDH_RUST | `ONDH_RUST` | onderhoud | niet in schema | ja |
| ONDH_DRUK | `ONDH_DRUK` | onderhoud | niet in schema | ja |
| ONDH_TAPER | `ONDH_TAPER` | onderhoud | niet in schema | ja |
| WU_BERG2 | `WU_BERG2` | plan | niet in schema | ja |
| KRACHT_ON | `KRACHT_ON` | plan | niet in schema | ja |
| Wissel fiets naar lopen | `BRICK_T` | plan | niet in schema | ja |
| Droge warming-up zwemmen | `ZWEM_DROOG` | plan | niet in schema | ja |
| Warming-up kwaliteit | `WU_RUNQ` | plan | 7× | ja |
| Warming-up easy | `WU_RUNE` | plan | 16× | ja |
| Warming-up lange duur | `WU_LONG` | plan | 5× | ja |
| Warming-up lower | `WU_LOWER` | plan | 10× | ja |
| Warming-up upper | `WU_UPPER` | plan | 14× | ja |
| Warming-up plyo | `WU_PLYO` | plan | 1× | ja |
| Warming-up Hyrox | `WU_HYROX` | plan | 3× | ja |
| Warming-up fiets | `WU_BIKE` | plan | 8× | ja |
| Warming-up wedstrijd | `WU_RACE` | plan | 2× | ja |
| Mobiliteit · Heup A | `MOB_HEUP_A` | mobiliteit | 10× | ja |
| Mobiliteit · Heup B | `MOB_HEUP_B` | mobiliteit | 10× | ja |
| Mobiliteit · Heup C | `MOB_HEUP_C` | mobiliteit | 10× | ja |
| Mobiliteit · Enkel & kuit A | `MOB_ENKEL_A` | mobiliteit | 10× | ja |
| Mobiliteit · Enkel & kuit B | `MOB_ENKEL_B` | mobiliteit | 10× | ja |
| Mobiliteit · Enkel & kuit C | `MOB_ENKEL_C` | mobiliteit | 10× | ja |
| Mobiliteit · Bovenrug & schouder A | `MOB_THOR_A` | mobiliteit | 10× | ja |
| Mobiliteit · Bovenrug & schouder B | `MOB_THOR_B` | mobiliteit | 10× | ja |
| Mobiliteit · Bovenrug & schouder C | `MOB_THOR_C` | mobiliteit | 10× | ja |
| Mobiliteit · Hamstring & achterketen A | `MOB_ACHTER_A` | mobiliteit | 10× | ja |
| Mobiliteit · Hamstring & achterketen B | `MOB_ACHTER_B` | mobiliteit | 10× | ja |
| Mobiliteit · Hamstring & achterketen C | `MOB_ACHTER_C` | mobiliteit | 10× | ja |
