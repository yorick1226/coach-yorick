# Veiligheidsregels Coach Yorick: verzoek om medische beoordeling

| | |
|---|---|
| **Versie van de regels** | 4.74.6 (codetabel `SIG` in `js/veilig.js`) |
| **Datum van dit document** | 29 december 2026 |
| **Status in de app** | sinds v4.76.0 (29 december 2026) aan. Yorick heeft op 29 december 2026 afgezien van een medische beoordeling. Bij een klacht adviseert de app en beslist hij zelf; alleen alarmsignalen stoppen. Dit document blijft bruikbaar als hij later toch een oordeel wil. |
| **Geldigheid van uw oordeel** | **alleen voor deze versie.** Verandert er later een regel, dan vraag ik opnieuw om een oordeel voor die regel. |

## Waarom ik u dit voorleg

Ik gebruik een eigen trainingsapp voor hardlopen, kracht en mobiliteit. Daarin zitten veiligheidsregels: wanneer stopt de app een training of oefening, en wanneer zegt hij dat ik een zorgverlener bel?

Ik vraag u per regel: klopt hij, is hij te streng of te los, en is de tekst duidelijk? Een vorige versie is extern bekeken. Wat daaruit kwam, is in deze versie verwerkt.

**Wat de app niet doet:**
- Hij stelt geen diagnose.
- Hij geeft nooit een "vrijgave". Ontbreken alarmsignalen, dan zegt hij: "Geen gemeld alarmsignaal is geen medische vrijgave."
- Een blokkade verdwijnt niet door de tijd, een update of een nieuwe week.
- Een acuut alarmsignaal sluit pas als ik vastleg dat een zorgverlener het heeft beoordeeld.
- Readiness (Oura), Strava, het trainingsplan en de progressieregel zijn geen invoer van de veiligheidsregels. Ze kunnen een blokkade dus niet opheffen; dat is ook getest.

## Hoe u de regels leest

Elke regel heeft een soort:

| Code | Soort | Betekenis |
|---|---|---|
| **R** | Richtlijn | Gebaseerd op Thuisarts.nl (NHG). Pagina's gelezen op 29 december 2026; de datum is de "aangepast op"-datum van de pagina. |
| **O** | Onderzoek | Gebaseerd op een wetenschappelijke publicatie, met de beperkingen die erbij staan. |
| **A** | Appregel | Een conservatieve keuze van mij, zonder richtlijn of onderzoek erachter. |
| **V** | Open vraag | Hierover vraag ik uw medisch oordeel; ik heb geen keuze gemaakt. |

**Wat ik wel en niet heb gelezen:**
- Thuisarts: de volledige pagina's gelezen.
- NHG-Standaarden: niet afzonderlijk gelezen. Thuisarts zegt dat de teksten met die standaarden zijn gemaakt.
- JOSPT 2024 en Pringels 2025: volledig gelezen (pdf's van Yorick). Zie §3.

**Zorgniveaus in de app:**
- **112:** direct 112.
- **Direct:** direct je huisarts, buiten kantoortijd de huisartsenpost.
- **Vandaag:** vandaag nog je huisarts of de huisartsenpost.
- **Afspraak:** gewone afspraak. Tot dan stopt de app alleen de belasting voor dat lichaamsgebied.

## 1. Alarmsignalen: dit moet u beoordelen

Ik vink een signaal zelf aan. De app stopt dan alle trainingen en oefeningen en toont het zorgniveau. Bij "Afspraak" stopt hij alleen de oefeningen voor dat gebied.

| # | Tekst in de app | Niveau | Soort en bron | ✓ / ✗ / opmerking |
|---|---|---|---|---|
| L | Levensgevaar: iemand is bewusteloos of reageert bijna niet, ademt bijna niet meer of is zo benauwd dat ademen bijna niet lukt, of de huid wordt blauw-paars. Extra tekst: bel 112 of laat iemand bellen; bij twijfel ook 112. | 112 | R: Spoed: wie bel je ("bij levensgevaar: bel 112"); Astma: erg benauwd (28 jul 2026); Zonnesteek (14 dec 2026: langer dan 2 minuten niet reageren). De criteria komen deels van de astmapagina en zijn hier algemeen toegepast. | |
| 1 | Nu pijn of een zware druk op je borst die niet weggaat als je rustig zit | 112 | R: Pijn op de borst (16 nov 2026) | |
| H | Tijdens of vlak na het sporten: druk of pijn op je borst, of hartkloppingen samen met moeilijk ademen of het gevoel dat je flauwvalt (ook als het weer overgaat). Extra tekst: stop met sporten; blijft de druk, of ben je ook onrustig, misselijk en zweet je, bel 112. | Direct | R en A: Hartkloppingen (20 jul 2026: met druk op de borst, moeilijk ademen of bijna flauwvallen direct de huisarts); Hartkramp (23 jun 2026: onrustig, misselijk en zweten bij druk op de borst: 112). "Tijdens of vlak na het sporten" is een appkeuze; de hartkramppagina is geschreven voor mensen met bekende hartkramp. | |
| 2 | Je ademt opeens snel of moeilijk, of ademen doet pijn | Direct | R: Pijn op de borst (16 nov 2026); Longembolie (20 jul 2026) | |
| 3 | Flauwgevallen tijdens het sporten, of langer dan 3 minuten bewusteloos geweest | Direct | R: Flauwvallen (28 jul 2026) | |
| 4 | Je kuit is dik, glanst, doet pijn en is warmer dan normaal. Extra tekst: bij ademklachten meteen melden, mogelijk een bloedprop in een long. Ook foamrollen en massagegun stoppen. | Direct | R: Trombosebeen (6 jul 2026) | |
| 5 | Niet meer kunnen plassen terwijl je moet, plas of poep niet kunnen ophouden, of een doof gevoel rond anus of geslachtsdelen | Direct | R: Pijn in je onderrug (15 jun 2026); Rug-hernia (24 dec 2026) | |
| 6 | Opeens een scheve mond, niet goed kunnen praten, zien of slikken, erg duizelig, of een arm of been minder goed kunnen gebruiken (ook als het weer overgaat) | 112 | R: Beroerte herkennen (1 dec 2026). Thuisarts zegt "112, je huisarts of de huisartsen-spoedpost"; de app kiest 112. | |
| 7 | Rugpijn of uitstralende pijn en opeens minder kracht in je been: op tenen of hakken staan lukt niet | Direct | R: Rug-hernia (24 dec 2026) | |
| 8 | Iets voelen knappen in de achillespees, plotselinge pijn bij één stap, een kuiltje in de pees, of niet meer op je tenen kunnen staan | Vandaag | R: Achillespees-blessure (25 mrt 2026) | |
| 9 | Gevallen of verdraaid en nu niet op je voet kunnen staan, of geen 4 stappen kunnen zetten zonder hulp | Vandaag | R: Verzwikte enkel (4 jun 2026). Thuisarts zegt "huisarts of huisartsenpost", zonder "direct". | |
| 10 | Veel pijn in een gewricht en je voelt je ziek of hebt koorts | Direct | R: Bacteriële gewrichtsontsteking (22 jun 2023) | |
| 11 | Na een val of klap op je hoofd: even bewusteloos geweest, steeds overgeven, dubbel zien of niet goed praten, hoofdpijn die steeds erger wordt, gevallen van meer dan 1 meter of 5 traptreden, of je gebruikt bloedverdunners. Extra tekst: bewusteloos of een aanval na de klap, dan belt iemand anders 112. | Direct | R: Val of klap op je hoofd (17 feb 2025) | |
| 12 | Na inspanning in de warmte: in de war, steeds overgeven, of bijna niet reageren | 112 | R, met een tegenstrijdigheid: Zonnesteek (14 dec 2026) zegt 112, Warm weer (25 jun 2026) zegt bij verwardheid direct de huisarts. De app kiest het strengste. | |
| 13 | Na zware inspanning: hele donkere (cola- of theekleurige) urine, **of** spierpijn, zwakte of zwelling die veel erger is dan je van die inspanning verwacht | Direct | **V:** geen Thuisarts-pagina gevonden. Een Amerikaanse bron (CDC/NIOSH) zegt "direct medische hulp"; die heb ik alleen via een zoekresultaat gezien. | |
| 14 | Koorts of griepachtig ziek: geen training | — | A. Thuisarts Koorts (2 nov 2026) zegt wanneer je belt, niet of je mag trainen. | |
| 15 | Nieuwe plaatselijke pijn op een bot (scheen, voet, heup of lies), erger bij lopen of springen, of ook in rust | Afspraak | R: Scheenbeenklachten (7 jul 2026); Kleine breuk in scheen- of kuitbeen (5 nov 2024): "gaat alleen over door rust" | |
| 16 | Nieuwe of toenemende tintelingen, uitstraling of een doof gevoel | Afspraak | A | |
| 17 | Pijn in rust of 's nachts die aanhoudt | Afspraak | A | |

**Gewijzigd in 4.74.6** (na een AI-review, die geen medische beoordeling is):
- **H (nieuw):** hartklachten tijdens of vlak na het sporten. Signaal 1 gold alleen voor pijn die blijft als je stilzit.
- **6:** zien, slikken en erg duizelig toegevoegd, zoals Thuisarts ze noemt.
- **11:** een val van meer dan 1 meter of 5 traptreden en bloedverdunners toegevoegd, zoals Thuisarts ze noemt.

**Gewijzigd in 4.74.5:**
- **L (nieuw):** een eigen 112-route voor bewusteloosheid, ernstige benauwdheid en andere levensgevaar. Signaal 2 (direct de huisarts) blijft voor ademklachten die niet zo ernstig zijn.
- **13:** de klachten mogen ook los van elkaar voorkomen ("of" in plaats van "en").

**Gewijzigd in 4.74.4:**
- **Borst (1, 2):** benauwdheid is apart gezet. Thuisarts noemt bij snel of moeilijk ademen direct de huisarts, niet 112.
- **Trombose (4):** de extra tekst noemt geen 112 meer bij benauwdheid. Thuisarts zegt bij die klachten direct de huisarts of de huisartsen-spoedpost.
- **Neurologische uitval (6, 7):** gesplitst in beroerte (112) en krachtverlies bij rugpijn (direct de huisarts).
- **Verzwikken (9):** van "direct" naar "vandaag".
- **Hoofdletsel (11):** de criteria van Thuisarts zijn overgenomen. Bewusteloosheid valt onder 3 en 11.
- **Bot (15):** "ook in rust" is toegevoegd.

**Vragen aan u:**
- Mist er een signaal dat voor een recreatieve duursporter echt belangrijk is?
- Zijn signaal 13 (mogelijke rabdomyolyse) en de keuze voor 112 bij signaal 6 juist?

## 2. Pijn en belasting

**De cijfergrenzen 3 en 5 zijn appregels (A). Ze zijn niet wetenschappelijk bewezen en gelden niet voor iedereen.** De score beslist nooit alleen. Ook nieuw of bekend, soort pijn, verloop, minder kunnen dan normaal en afspraken met een behandelaar tellen mee.

**Belastend** betekent hier: kracht, sprongen, of een eindstand onder belasting. Zachte mobiliteit telt niet als belastend.

| # | Regel | Soort | ✓ / ✗ / opmerking |
|---|---|---|---|
| P1 | Scherpe pijn, pijn op het bot of minder kunnen dan normaal: alle oefeningen voor dat gebied stoppen | A | |
| P2 | Nieuwe klacht, ook bij 1/10: geen belastende oefeningen voor dat gebied; zachte mobiliteit alleen als het niets oproept | A | |
| P3 | Bekende, stabiele klacht 0–2/10: doorgaan en letten op de reactie | A | |
| P4 | Bekende klacht 3–4/10: belastend alleen binnen afgesproken grenzen van een behandelaar | A | |
| P5 | Vanaf 5/10: geen belastende oefeningen voor dat gebied | A | |
| P6 | Klacht wordt erger, ook de ochtend erna: geen belastende oefeningen, ook bij een laag cijfer | A | |
| P7 | Gewone spierpijn: zachte mobiliteit mag; belastend niet als ik minder kan dan normaal | A | |
| P8 | Geen score of onbekend of het nieuw is: eerst een vraag. Nooit als 0 behandeld. | A | |

## 3. Achillespees

Beide publicaties zijn op 29 december 2026 volledig gelezen, inclusief tabellen, bijlagen en de beslisboom. Yorick leverde de pdf's aan.

| # | Regel | Soort, en wat de publicaties erover zeggen | ✓ / ✗ / opmerking |
|---|---|---|---|
| A1a | Klacht bij de hiel (aanhechting): geen kuitrek, geen diepe of gewogen enkelbuiging, geen heel-drops en geen sprongen | **O (Pringels).** Klopt met de onderdelen van de groep met weinig compressie: beperkte dorsiflexie, geen kuitrek en hakverhoging. In beide groepen werd peesbelastende sport pas in de laatste fase hervat. Beperking: daar werd wel actief belast onder wekelijkse begeleiding; de app laat alleen weg. | |
| A1b | Plek onbekend of acuut: zoals A1a | **A.** Geen van beide publicaties gaat over acute klachten of klachten met een onbekende plek. Wel past het bij de JOSPT-beslisboom: eerst medische screening en een differentiaaldiagnose. Die noemt onder meer een gedeeltelijke peesruptuur en een stressfractuur van hielbeen of scheenbeen. | |
| A2 | Klacht in het midden van de pees zonder afgesproken grenzen: zoals A1 | **A, strenger dan de richtlijn.** JOSPT: volledige rust is niet nodig en je gaat door binnen je pijngrens (graad B). Rekken mag bij een beperkte enkelbuiging (graad C). De app blokkeert toch, omdat hij de plek, de prikkelbaarheid en een ruptuur niet kan beoordelen. **Zie vraag 7.** | |
| A3 | Klacht in het midden met afgesproken grenzen: volgens de behandelaar | **O (JOSPT).** Belasten "zo hoog als verdragen" is de eerste keus (graad A), minstens 3 keer per week (graad E). | |
| A4 | Geen eigen revalidatieschema; de app verwijst naar een behandelaar | **A.** Beide publicaties beschrijven een behandeling die een behandelaar op maat maakt en bijstuurt. | |
| A5 | Bij een nieuwe of onbekende achillesklacht ook geen rustig inlopen en geen loopscholing in de warming-up | **A, strenger dan de richtlijn** voor klachten in het midden (zie A2). Bij een klacht aan de aanhechting past het bij Pringels: geen peesbelastende sport in de eerste drie fasen. **Zie vraag 7.** | |

**JOSPT 2024.** Chimenti e.a., J Orthop Sports Phys Ther 2024;54(12):CPG1–CPG32, doi 10.2519/jospt.2024.0302.
- **Toepassingsgebied:**
  - alleen klachten in het midden van de pees (2–6 cm boven de aanhechting), geen insertionele klachten;
  - voor insertionele klachten verwijst de richtlijn naar de Nederlandse multidisciplinaire richtlijn (de Vos e.a., BJSM 2021);
  - alleen fysiotherapeutische behandeling; medicijnen, operatie en shockwave vallen erbuiten;
  - mensen "zonder vermoede kwetsbaarheid van de pees".
- **Onderbouwing:** een systematische review van onderzoek van november 2017 tot maart 2024. Bij elke aanbeveling staat een graad, van A (sterk bewijs) tot F (mening van experts).
- **Beperkingen:**
  - het onderzoek gaat vooral over klachten van langer dan 3 maanden bij actieve mensen; voor acute klachten is het "beperkt" te generaliseren;
  - de richtlijn noemt geen pijngrens in cijfers, alleen "binnen je pijngrens";
  - pijn meten op een schaal van 0–10 is een advies van experts (graad F).
- **Klinische relevantie voor de app:**
  - de richtlijn raadt volledige rust af;
  - ze maakt onderscheid tussen hoge prikkelbaarheid (roodheid, warmte, zwelling, pijn bij gewoon lopen: lichte belasting) en lage prikkelbaarheid (pijn pas na springen of hardlopen: zware belasting).

  De app kan die indeling niet zelf maken.

**Pringels e.a. 2025.** Br J Sports Med 2025;59:640–650, doi 10.1136/bjsports-2024-109138.
- **Toepassingsgebied:**
  - een gerandomiseerd onderzoek bij 42 sporters (18–60 jaar, minstens 2 keer per week een loopsport) met chronische insertionele klachten van 3 maanden tot 3 jaar;
  - de diagnose was bevestigd met onderzoek en echo;
  - uitgesloten: klachten in het midden van de pees en een eerdere ruptuur.
- **Onderbouwing:**
  - na 12 weken scoorde de groep met weinig compressie 12,9 punten beter op de VISA-A (95%-BI 6,2–19,6);
  - na 24 weken 10,4 punten beter (95%-BI 3,7–17,1);
  - het verschil dat klinisch telt, is 10 punten.
- **Beperkingen:**
  - klein onderzoek;
  - de deelnemers wisten in welke groep ze zaten;
  - de onderdelen (minder dorsiflexie, geen rek, hakverhoging, uitleg) zijn niet los onderzocht;
  - de ondergrens van de betrouwbaarheidsintervallen ligt onder het verschil dat klinisch telt;
  - de resultaten gelden niet voor acute of prikkelbare klachten, of voor mensen die niet sporten;
  - beide programma's werden wekelijks begeleid door een fysiotherapeut.
- **Klinische relevantie voor de app:**
  - het steunt A1a;
  - de doorgroeiregel in het onderzoek was: pijn onder de 5/10 tijdens de oefening, een uur erna en de volgende ochtend, geen toename van week tot week, en minstens 2 weken per fase. Dat lijkt op P5 en P6, maar het is een regel binnen een begeleid programma, geen gevalideerde grens voor een app.

**Niet gelezen:** de Nederlandse multidisciplinaire richtlijn achillespeestendinopathie (de Vos e.a., Br J Sports Med 2021;55:1125–1134), waar beide publicaties naar verwijzen. Die past waarschijnlijk het best bij een Nederlandse beoordelaar.

## 4. Rug, zenuw en comfort

| # | Regel | Soort | ✓ / ✗ / opmerking |
|---|---|---|---|
| R1 | De prone press-up (McKenzie) slaat de app in de rugroutine altijd over; alleen op advies van een behandelaar | A | |
| R2 | Hamstring flossing (zenuwmobilisatie) slaat de app ook altijd over; alleen op advies van een behandelaar | A | |
| R3 | Foamroller en massagegun zijn alleen comfort. Niet op een nieuwe of gezwollen plek en niet bij een vermoeden van trombose. De app belooft er geen effect van. | A | |

## 5. Langer vasthouden (optioneel)

**Dit is een optionele progressieregel (A), geen gevalideerd protocol.**

Na zes keer hetzelfde mobiliteitsgebied stelt de app voor om rekoefeningen 10 seconden langer vast te houden, met een maximum van +20 seconden. Dat gebeurt alleen als:
- er geen open klacht in dat gebied is;
- ik zelf aangeef dat ik ruim over had;
- de ochtend erna gelijk of beter was;
- het geen week vlak voor een wedstrijd is.

Alleen mijn "ja" verandert iets. De app meet uitvoering en kwaliteit niet.

| ✓ / ✗ / opmerking |
|---|
| |

## 6. Waar de regels gelden, en de open vragen

| Onderdeel | Open alarmsignaal (L, H en 1–14) | Klacht of gebiedsblokkade (15–17, P1–P8, A1–A5) |
|---|---|---|
| Warming-up, cooldown, herstel, mobiliteit | gestopt | gestopt voor dat gebied |
| Ochtendcheck (dagadvies) | rood: "Niet trainen. Volg het zorgadvies." | bij signaal 15–17 of een achillesklacht: noemt het gebied, met "belast dat gebied niet, ook niet in je training; twijfel je, sla dat deel over". De kleur blijft gelijk. Bij pijn vanaf 4/10: rood (bestaande regel). |
| Coach (als-dan-regels bij hardlopen en kracht) | bovenaan: "Niet trainen" | bovenaan: "dat gebied niet belasten; twijfel je, sla dat deel over" (sinds 4.74.5) |
| **Hardlopen en krachttraining zelf** | geadviseerd: niet trainen. De app blokkeert het vastleggen niet. | het schema verandert niet, maar ochtendcheck en Coach zeggen nu hetzelfde: niet belasten. **Of de looptraining dan helemaal moet vervallen: zie V1.** |

**V1. Hardlopen en andere impact bij een nieuwe onderbeenklacht.** Nu verandert het advies voor de looptraining pas bij pijn vanaf 4/10. Dat geldt ook bij:
- mogelijke botpijn (signaal 15);
- een nieuwe of onbekende achillesklacht;
- een nieuwe klacht van 1–3/10 in het onderbeen.

Vraag aan u: moet de app in die gevallen ook hardlopen, sprongen en andere impact afraden?

Mijn voorstel (A, aangescherpt na de AI-review; niet gebouwd):
- bij mogelijke botpijn en bij een nieuwe of onbekende achillesklacht: geen hardlopen, sprongen of andere impact in het dagadvies, tot een zorgverlener heeft gekeken;
- bij een andere nieuwe klacht van 1–3/10 in het onderbeen: geen intervallen, sprongen of lange duurloop. Wel een vraag naar plek, verloop, zwelling en of ik minder kan dan normaal. Een rustige duurloop alleen als niets daarvan speelt.

| ✓ / ✗ / opmerking |
|---|
| |

**Bekende rest van een tegenstrijdigheid:** de warming-upknop bij een training blijft zichtbaar. Tik je erop, dan legt de poort uit waarom die oefeningen vandaag niet kunnen.

**V2.** Is een gewone afspraak het juiste niveau bij mogelijke botpijn (signaal 15)?

Voorstel (A, uit de AI-review; niet gebouwd, de bronnen ervan heb ik niet gelezen):
- standaard: binnen een paar dagen naar de huisarts, niet "een gewone afspraak";
- **vandaag:** nieuwe pijn in heup of lies bij belasten, niet op het been kunnen staan, of pijn die snel erger wordt;
- **ook sneller:** pijn aan de voorkant van het scheenbeen, midden in de voet of aan de buitenkant van de voet (basis van het vijfde middenvoetsbeen).

| ✓ / ✗ / opmerking |
|---|
| |

## 7. Sportmedische vragen die alleen een arts kan beantwoorden

Dit zijn de vragen die na deze versie nog openstaan. De rest van de regels is vooral een kwestie van "akkoord of niet".

1. **V1:** moet de app hardlopen, sprongen en andere impact afraden bij mogelijke botpijn, bij een nieuwe of onbekende achillesklacht, of bij een nieuwe klacht van 1–3/10 in het onderbeen?
2. **V2:** is een gewone afspraak het juiste niveau bij mogelijke botpijn (signaal 15), of moet dat sneller?
3. **Signaal 13 (mogelijke rabdomyolyse):** is "direct de huisarts" juist, en is de formulering specifiek genoeg om gewone spierpijn na een wedstrijd niet mee te tellen?
4. **Signaal 6 (beroerte):** is 112 de juiste keuze, waar Thuisarts ook de huisarts noemt?
5. **Signaal 12 (hitte):** 112 of direct de huisarts? Twee Thuisarts-pagina's verschillen hierin.
6. **Signaal L:** zijn de 112-criteria, die deels van de astmapagina komen, algemeen bruikbaar?
7. **Achillespees (A1–A5):** past de indeling naar plek (aanhechting, midden of onbekend) bij hoe u een nieuwe klacht bij een hardloper zou beoordelen? A2 en A5 zijn strenger dan JOSPT, dat volledige rust afraadt bij klachten in het midden van de pees. Is dat terecht zolang de app de plek en de prikkelbaarheid niet kent, of moet de app bij een bekende, rustige klacht in het midden van de pees licht belasten toestaan?
8. **Pijngrenzen 3 en 5 (P3–P5):** zijn dit redelijke uitgangspunten voor een app, of liever een andere grens?
9. **Hervatten:** wat moet ik vastleggen na uw beoordeling (bijvoorbeeld "rustig opbouwen, maximaal 3/10 tijdens en de ochtend erna")?
10. **Signaal 4 (trombose):** Thuisarts noemt de klachten samen ("dik, glanst, doet pijn en is warmer"). Moet de app ook alarm geven bij één nieuwe, onverklaarde klacht aan één kuit, zoals bij signaal 13? Dat is strenger dan Thuisarts.
11. **Ontbrekende signalen:** zijn er ook alarmsignalen nodig voor (a) een strak gezwollen onderbeen met heel veel pijn na of tijdens inspanning (mogelijk compartimentsyndroom) en (b) verward, suf of steeds overgeven na een lange inspanning, ook zonder hitte (mogelijk te weinig zout in het bloed, hyponatriëmie)? Voor beide heb ik geen Thuisarts-pagina gelezen.
12. **Signaal H:** is "direct de huisarts" juist bij hartklachten tijdens het sporten die weer overgaan, en mag ik daarna pas weer sporten na beoordeling?

## 8. Wat getest is (technisch, niet medisch)

De regels zijn automatisch getest (Node en browser). Onder meer:
- ontbrekende score;
- meerdere alarmsignalen tegelijk (het dringendste niveau wint, alles stopt);
- tegenstrijdige adviezen (ochtendcheck, Coach, dagkaart en rugkaart zeggen hetzelfde);
- readiness 99 met een open alarm (de dag blijft rood);
- een blokkade die blijft na herladen en 9 dagen later;
- zelf sluiten van een acuut signaal (geweigerd);
- hervatten na beoordeling door een zorgverlener (mag weer; vastgelegd wie het beoordeelde);
- levensgevaar (L) geeft 112;
- hartklachten bij inspanning (H) geven direct de huisarts, met 112 in de extra tekst;
- bij een gebiedsblokkade zeggen ochtendcheck en Coach hetzelfde, bij hardlopen en bij kracht.

Dit zegt alleen dat de app doet wat hier staat, niet dat het medisch juist is.

## 9. Bronnen

Thuisarts.nl (NHG), gelezen op 29 december 2026. Tussen haakjes de "aangepast op"-datum.

- Pijn op je borst: wat kan het zijn (16 nov 2026), https://www.thuisarts.nl/pijn-op-je-borst/pijn-op-borst-wat-kan-het-zijn
- Heb ik longembolie (20 jul 2026), https://www.thuisarts.nl/longembolie/heb-ik-longembolie
- Ik ben flauwgevallen (28 jul 2026), https://www.thuisarts.nl/flauwvallen/ik-ben-flauwgevallen
- Ik denk dat ik trombosebeen heb (6 jul 2026), https://www.thuisarts.nl/trombosebeen/ik-denk-dat-ik-trombosebeen-heb
- Ik heb pijn in mijn onderrug (15 jun 2026), https://www.thuisarts.nl/pijn-in-je-onderrug/ik-heb-pijn-onderrug
- Ik heb rug-hernia (24 dec 2026), https://www.thuisarts.nl/rug-hernia/ik-heb-rug-hernia
- TIA, herseninfarct of hersenbloeding herkennen (1 dec 2026), https://www.thuisarts.nl/beroerte/tia-herseninfarct-hersenbloeding-herkennen
- Ik heb last van mijn achillespees (25 mrt 2026), https://www.thuisarts.nl/achillespees-blessure/ik-heb-last-van-mijn-achillespees
- Ik heb mijn enkel verzwikt (4 jun 2026), https://www.thuisarts.nl/verzwikte-enkel/ik-heb-mijn-enkel-verzwikt
- Ontsteking in mijn gewricht door een bacterie (22 jun 2023), https://www.thuisarts.nl/bacteri%C3%ABle-gewrichtsontsteking/ik-heb-ontsteking-in-mijn-gewricht-door-bacterie
- Op mijn hoofd gevallen of klap gehad, vanaf 16 jaar (17 feb 2025), https://www.thuisarts.nl/val-of-klap-op-hoofd/ik-ben-op-mijn-hoofd-gevallen-of-heb-klap-op-mijn-hoofd-gehad-vanaf-16-jaar
- Hoe herken ik een zonnesteek (14 dec 2026), https://www.thuisarts.nl/zonnesteek/hoe-herken-ik-zonnesteek
- Wat kan ik doen bij warm weer (25 jun 2026), https://www.thuisarts.nl/omgaan-met-warm-weer/wat-kan-ik-doen-bij-warm-weer
- Ik heb koorts (2 nov 2026), https://www.thuisarts.nl/koorts/ik-heb-koorts
- Spoed: wie bel je (geen datum op de pagina), https://www.thuisarts.nl/spoed-wie-bel-je
- Ik heb hartkloppingen (20 jul 2026), https://www.thuisarts.nl/hartkloppingen/ik-heb-hartkloppingen
- Ik heb hartkramp (angina pectoris) (23 jun 2026), https://www.thuisarts.nl/angina-pectoris/ik-heb-angina-pectoris
- Ik heb astma en voel me erg benauwd (28 jul 2026), https://www.thuisarts.nl/astma-bij-volwassenen/ik-heb-astma-en-voel-me-erg-benauwd-wat-moet-ik-doen
- Ik heb scheenbeenklachten (7 jul 2026), https://www.thuisarts.nl/scheenbeenklachten/ik-heb-scheenbeenklachten
- Kleine breuk in scheenbeen of kuitbeen door sporten of werken (5 nov 2024), https://www.thuisarts.nl/pijn-in-onderbeen-bij-sporten-of-werken/ik-heb-kleine-breuk-in-mijn-scheenbeen-of-kuitbeen-door

Overig:
- Chimenti e.a., Achilles pain, stiffness, and muscle power deficits: midportion Achilles tendinopathy revision – 2024. J Orthop Sports Phys Ther 2024;54(12):CPG1–CPG32, doi 10.2519/jospt.2024.0302. Volledig gelezen.
- Pringels e.a., Effectiveness of reducing tendon compression in the rehabilitation of insertional Achilles tendinopathy: a randomised clinical trial. Br J Sports Med 2025;59:640–650, doi 10.1136/bjsports-2024-109138. Volledig gelezen.
- de Vos e.a., Dutch multidisciplinary guideline on Achilles tendinopathy. Br J Sports Med 2021;55:1125–1134, doi 10.1136/bjsports-2020-103867. Niet gelezen; genoemd in beide publicaties.
- CDC/NIOSH, Signs and symptoms of rhabdomyolysis, https://www.cdc.gov/niosh/rhabdo/signs-symptoms. Alleen via een zoekresultaat gezien.

## 10. Oordeel

Dit oordeel geldt alleen voor **versie 4.74.6** van deze regels, zoals in dit document beschreven.

- [ ] De regels kunnen zo aan.
- [ ] De regels kunnen aan na de aanpassingen die ik hierboven heb aangegeven.
- [ ] Nog niet aanzetten. Reden:

| | |
|---|---|
| Gebruiker (naam) | |
| Beoordelaar (naam) | |
| Functie (bijv. huisarts, sportarts) | |
| Datum | |
| Handtekening of akkoord per e-mail | |
