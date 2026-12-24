# Herstel en mobiliteit V3.1: perfectioneren en valideren

Alleen het losse prototype is veranderd (`proto/v3`). De productie-app, coachlogica, `plan.json`, synchronisatie en trainingsdata zijn ongewijzigd. Niets is gecommit, gepusht of gepubliceerd.

## 1. Registratiefout: opgelost

**Wat er misging.** Het eindscherm telde `stappen − overgeslagen`. Wie startte, pauzeerde, één oefening oversloeg en stopte, kreeg "7 van 8 stappen gedaan" terwijl er niets was gedaan.

**Hoe het nu werkt.** De speler legt per stap vast wat er echt gebeurde: actieve werktijd, of de stap afliep of met "klaar" werd bevestigd, en of hij werd overgeslagen, met reden. Het resultaat wordt alleen daaruit berekend.

| Status | Wanneer | Telt als gedaan | Naar de coach |
|---|---|---|---|
| Voltooid | alle niet-optionele stappen voltooid | ja | ja |
| Deels gedaan | einde gehaald, minstens één stap overgeslagen of deels | nee | ja, met wat er wel gebeurde |
| Afgebroken | gestopt via stoppen of pijn | nee | ja, met stap en reden |
| Niets gedaan | einde gehaald, alles overgeslagen | nee | ja |
| Niet gestart | gesloten vóór de start | nee | nee |
| Geoefend | oefenmodus | nee, nooit | nee |

Per stap: voltooid, deels (≥ 3 s werk, dan gestopt of overgeslagen), overgeslagen of niet gestart.

**Na het eindscherm:**
- Vandaag toont de status op de kaart ("Afgebroken bij stap 1 · telt niet als gedaan", met de knop "Opnieuw").
- De coach krijgt één feitelijke zin.

Ook gerepareerd, gevonden tijdens het hertesten:
- De kop zei "klaar" en "Routine klaar" bij een afgebroken routine. Nu staat er "afgebroken" en "Routine gestopt".
- Het eindscherm viel bovenaan van het scherm af, zodat de status onleesbaar was. Dat was een flexbox-overloopfout.
- Na één overgeslagen stap meldde het scherm "gestopt bij stap 2". Dat is nu stap 1.

## 2. 3D-fout op de iPhone: oorzaak en oplossing

**Oorzaak.** Een bouwfout, geen WebGL-probleem. Het publicatiescript maakte van `import('../studio/render3d.js')` de kale specifier `import('v2/render3d.js')`, die een browser niet als pad mag lezen. Daardoor ontstond "Failed to resolve module specifier".

**Opgelost:**
- Het pad wordt nu opgebouwd vanaf het eigen bestand (`new URL(…, import.meta.url)`).
- De testpagina meldt laden en starten nu apart: `laden 3d`, `start 3d` en `beeld 3d vak`.
- Lukt een van beide niet, dan toont het 3D-vak dezelfde oefening in de 2D-weergave, met een label dat het een terugval is.
- De speler doet hetzelfde en meldt "3D werkt hier niet. Je ziet hetzelfde beeld in 2D."

Getest op de lokale versie en op de gebouwde publicatieversie, telkens in drie situaties: normaal, laadfout en geen WebGL. Op een echte iPhone heb ik het niet kunnen testen.

## 3. Bewegingsmodel, pad B

Zie `beweging.html` (video's naast de huidige 2D-figuur).

**Haalbaarheid: ja, met deze middelen:**
- Model: MakeHuman-basismodel, skelet (163 botten), huidgewichten en vormdoelen.
- Software: Blender 5.3.1 als Python-module, headless op de CPU, met de Cycles-renderer.
- Uitvoer: een korte lus als mp4 (H.264) en webm, plus een stilstaand beeld.
- In de app: `<video muted playsinline loop>`, dus geen WebGL nodig.

**Licentie.**
- De MakeHuman-bestanden die ik gebruik vermelden zelf CC0: de mesh, `default.mhskel`, `default_weights.mhw` en de vormdoelen. Gecontroleerd in de bestandskoppen.
- CC0 mag in een openbare repo, zonder naamsvermelding (al raad ik die aan).
- Blender is GPL. Voor zover ik weet valt gerenderde uitvoer daar niet onder. Controleer dat in Blenders eigen licentie-FAQ voordat je het in productie gebruikt.
- Mixamo, CMU-mocap en Quaternius heb ik niet gebruikt. Bij de eerste twee is herverspreiding onduidelijk; de site van Quaternius is vanuit deze omgeving niet bereikbaar.

**Gemaakt:**
- **Ankle rocks** (eenvoudig): zoals je plan ze beschrijft, in uitvalspas voor een muur met de voorste voet 10 cm ervan. De hiel blijft liggen en de knie gaat ±13 cm naar voren, richting de muur. 3 s lus.
  - Mijn eerste versie was in halve kniestand. Die week af van je eigen instructie en heb ik vervangen.
- **World's greatest stretch** (complex, rotatie): lange uitvalspas, handen binnen de voorste voet, borstkas 50° open, arm verticaal, steunhand op de vloer. 4 s lus.
  - De stap "elleboog naar de wreef" heb ik weggelaten: met dit skelet oogde die niet goed.
  - In de eerste render ging de hand op weg omhoog door het hoofd. De hand volgt nu een boog opzij.

**Kwaliteit, eerlijk:**
- De anatomie, het vloercontact en de gewrichtshoeken zijn duidelijk beter dan de huidige figuur.
- Premium is het nog niet:
  - de huid is te licht en te egaal;
  - de kleding komt uit een grof sjabloon (hoekige hals, een plek huid onder de knie);
  - het hoofd is kaal en zonder detail;
  - bij de rotatie zijn hoofd en blik niet overtuigend.
- Wat nodig is om dat op te lossen:
  - een echt kledingmodel (sportshirt en tight; MakeHuman heeft CC0-kleding, maar die repo was hier niet bereikbaar);
  - een huidshader met wat variatie;
  - eventueel een eenvoudig haar- of capmodel;
  - per oefening een paar uur afstellen.

**Middelen per oefening.** Mijn inschatting, niet gemeten over meer dan twee oefeningen:
- afstellen: 1–3 uur;
- renderen: 15–30 min CPU op 600×750 px;
- bestand: 30–150 kB.

**Hergebruik:**
- *Voorbereiden en warming-up in de trainingskaart:* de stilstaande beelden als miniatuur en de lus in de speler. Zelfde bestand, geen extra werk.
- *Krachtlogger:* hetzelfde skelet en dezelfde pijplijn werken voor squat, RDL en lunge. Nodig zijn een eenvoudige stang of dumbbell als voorwerp, en een camerahoek per oefening. De krachtoefeningen in `plan.json` (92) zou ik niet allemaal animeren, alleen die met een techniekrisico (RDL, squat, Bulgarian split squat). Dat is een voorstel; ik heb er niets voor gebouwd.

**Mijn advies:** eerst de kleding- en huidverbetering op deze twee, en pas na jouw oordeel meer oefeningen.

## 4. Bibliotheek

**Zwemfilter.** Er stond geen enkele bestaande oefening onder zwemmen. Nu zijn er 15 bestaande oefeningen bij gezet, vooral schouder, bovenrug en gestrekte voet. Er zijn geen nieuwe oefeningen gemaakt.

**Nog een filterfout.** De filters Rekken, Stabiliteit en Belastbaarheid vonden geen enkele bestaande oefening, omdat de bibliotheek die soorten voluit schrijft. Opgelost.

**Dubbelingen**, per groep een besluit (in de Studio onder Bibliotheek):

| Groep | Besluit |
|---|---|
| Heupbuiger in kniestand | Samenvoegen: één kaart met drie niveaus. |
| Bilspier-rek | Samenvoegen: één kaart met drie houdingen. |
| Langzaam zakken op een trede | Samenvoegen: calfdrop wordt een variant van calfslow. |
| Enkel naar voren | Houden als progressie. |
| Hamstringvarianten | Terug naar floss en doorham. Wallcalf en dogpedal horen bij kuit. |
| Rotatie bovenrug | Open book en thread the needle houden. qrot vervalt als aparte kaart. |
| Rug en zijkant in kniestand | Houden, maar maximaal één per routine. |

Codes blijven bestaan en worden nooit hergebruikt.

**Indeling.** Er zijn nu definities voor mobiliteit, rekken en belastbaarheid. Vijf oefeningen zou ik anders indelen:
- A-skip en strides: techniek.
- calfdrop: samenvoegen met calfslow.
- gewogen ankle rocks: stap 2 van ankle rocks.
- cossack: mobiliteit onder belasting.

**Instructies zonder animatie.** Alle 67 hebben minstens drie regels uitleg. Zonder beeld toont de speler de lichaamskaart met waar je het hoort te voelen.

**Materiaal en uitvoerbaarheid.** Elke routinekaart toont nu wat je nodig hebt. Wat niet klopte:
- **WU_BERG2:** vraagt een muur. Bij een trailstart: boom, hek of auto noemen.
- **REC_ROLL:** materiaal stond op "niets"; foamroller en massagegun ontbraken.
- **WU_LOWER en WU_UPPER:** werken alleen in de sportschool.
- **AVOND:** heette "5 minuten", maar duurt 3 minuten. Hernoemd.
- **NA_DUUR en KRACHT_ON:** opgegeven 6 min, samengesteld 3 min.

**Weekdoses.**
- Enkel links, 5 min per week: een aanname, zekerheid laag.
  - Er is geen vastgestelde dosis voor enkelmobiliteit.
  - De 5 min leunt op een overzichtsstudie over rekken (Thomas e.a., 2018, Int J Sports Med). Die heb ik niet opnieuw nagelezen: controleer haar.
- Kuit en achillespees, 2–3× per week: zekerheid matig. Ook niet per bron gecontroleerd.
- Per dosis staat er een toets bij, bijvoorbeeld knie-naar-muur elke 2 weken en herzien na 6 weken zonder verandering.

**Prioriteit animeren en controleren.**

Gebruik is het gemiddelde per week in je plan, wk 46–52, berekend uit de toewijzing van warming-ups en cooldowns in de app. Na week 52 staan er nog geen sessies in je plan, dus dit is een momentopname.

| # | Oefening | Gebruik per week | Belang Mozart Ultra | Stand |
|---|---|---|---|---|
| 1 | ankle rocks | 3,4× | hoog, aandachtspunt | proef gemaakt |
| 2 | kuit + hamstring tegen muur | 4,2× | hoog | – |
| 3 | heupbuiger met reach | 4,1× | midden | – |
| 4 | leg swings | 4,1× | midden | – |
| 5 | langzame calf raise | niet in plan | hoog, achillespees | – |
| 6 | step-down | niet in plan | hoog, afdalen | voorgesteld |
| 7 | hip hinge | 1,6× | laag, techniekrisico | – |
| 8 | glute bridge | 1,9× | laag | – |
| 9 | world's greatest stretch | 0,5× | midden, foutgevoelig | proef gemaakt |
| 10 | soleus-stretch | 0,9× | hoog | – |

Band pull-apart (1,9×) heeft geen animatie nodig: tekst volstaat.

## 5. UX

- **Optionele routine.**
  - Staat niet meer onder "Nog te doen" en telt niet mee in de teller. Nu onder "Als je wilt", met een gestippelde rand en een secundaire knop.
  - "Niet vandaag" is terug te draaien.
  - Een voltooide routine verliest haar startknop.
- **RPE-vraag.** Alleen als gisteren een sessie was en de RPE nog ontbreekt. Op rustdagen en na kracht met bekende RPE verschijnt hij niet meer.
- **Koppeling met Plan, Voortgang en Coach** (in het prototype nagebootst, alleen de verwijzende delen):
  - Plan: één regel per sessie met de warming-up of cooldown, uit dezelfde bron als de trainingskaart, zonder eigen startknop.
  - Voortgang: alleen een verwijzing naar Ontwikkeling, zodat niets dubbel staat. Of de mobiliteitstests verhuizen, is jouw keus.
  - Coach: de weekreview plus per gestarte routine de feitelijke zin. Oefenen en niet gestarte routines komen er niet in.

## 6. Gereedheid voor implementatie

**1. Blokkerende fouten**

| Onderdeel | Stand |
|---|---|
| Registratie (afgebroken telde als gedaan) | opgelost in het prototype, 17 regressietests |
| 3D-laadfout | opgelost; terugval getest |
| Filters soort en zwemmen | opgelost |
| Op een echte iPhone testen (speler, wake lock, audio, video) | **open: kan alleen jij** |

**2. Nodig voor de eerste release**

| Onderdeel | Stand |
|---|---|
| Speler met registratie en eindscherm | technisch klaar (prototype) |
| Contextuele aanbeveling op Vandaag (max. één, optioneel) | technisch klaar |
| Warming-up en cooldown in de trainingskaart, Voorbereiden | technisch klaar |
| Herstel en mobiliteit via Meer, één bibliotheek | technisch klaar |
| Bibliotheek samenvoegen volgens de besluiten | moet jij bevestigen |
| Opslag van resultaten (nu niets opgeslagen) | nog te ontwerpen: alleen uitbreiden in `migrate()`, de sleutel `yorick-coach` blijft gelijk |
| Coachzin in de echte coachlogica | nog te ontwerpen; de coachlogica is niet aangeraakt |
| Validatie oefeningen en doses door fysio of trainer | open, 0 gecontroleerd |

**3. Visuele kwaliteit**
- Bewegingsmodel: kleding, huid en hoofd verbeteren op de twee proeven, daarna de top-10 hierboven.
- Daarna de lichaamskaart afstemmen op hetzelfde lichaam, zodat de kaart en de video één figuur zijn.

**4. Later**
- Krachtlogger-animaties voor 3 tot 5 techniekoefeningen.
- Zwem- en triatlonroutines, alleen als die sessies in je plan komen.
- Eigen routines.
- Uitleg over de Waarom-regels per aanbeveling.

## 7. Tests (24 december, Chromium)

| Test | Resultaat |
|---|---|
| Beslisregels, 16 scenario's (node) | 16 goed, 0 fout |
| Integratie V3 | 18 goed, 0 fout |
| Speler | 24 goed, 0 fout |
| Registratie (nieuw) | 17 goed, 0 fout |
| 3D en terugval, lokaal | 5 goed, 0 fout |
| 3D en terugval, gebouwde publicatie | 5 goed, 0 fout |

Wat niet getest is:
- WebKit: lokaal niet te draaien.
- Een echte iPhone.
- De upgradetest van de productie-app (`tests/run_tests.py`): niet relevant, want er is niets aan de app veranderd.

Eén registratietest faalde eerst onder zware CPU-belasting door Blender. De stap had toen al 3 s gelopen en telde terecht als "deels". De test controleert nu het resultaat in plaats van de exacte timing.

## 8. Wat ik van je nodig heb

1. Je oordeel over de twee video's: is dit de richting, en moeten eerst kleding en huid beter?
2. Akkoord op de dubbelingsbesluiten.
3. Of de mobiliteitstests van Voortgang naar Ontwikkeling verhuizen.
4. Een run van `iphone-test.html` op je iPhone, als je de pagina opnieuw publiceert. Daarvoor heb ik je toestemming nodig.
