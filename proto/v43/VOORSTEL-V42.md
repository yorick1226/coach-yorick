# Voorstel V4.2: progressie, hybride belasting, onderhoud en coachinformatie

Prototype. Niets hieronder is in de app, `plan.json`, de coachlogica, de Google Sheet of de synchronisatie doorgevoerd. Waar een voorstel een bestaande beslisregel raakt, staat dat erbij: die regels veranderen alleen met jouw akkoord.

## 1. Persoonlijk mobiliteitstraject

In het prototype te zien onder Studio, tab Ontwikkeling, bovenaan ("Je traject"). Alle cijfers zijn fictief.

**Opbouw van één traject**

| Onderdeel | Wat het is | Wie beslist |
|---|---|---|
| Aanleiding | Wat je merkte, plus wat de meting liet zien. | Jij |
| Functioneel doel | In jouw woorden, over iets wat je wilt kunnen ("steile klimmen zonder dat de linkerhiel loskomt"). Geen centimeters als doel. | Jij |
| Nulmeting | Eén test met een vaste meetwijze. Voor de enkel: knie-naar-muur, drie pogingen per kant, de beste telt. | Jij meet |
| Meetfout | Voor de knie-naar-muur thuis ±2 cm. Dat is een **aanname**: de test is betrouwbaar met een getrainde beoordelaar (Bennell 1998, 13 proefpersonen), maar thuis is de fout waarschijnlijk groter. Ik heb geen studie gevonden die de fout bij zelfmeting thuis vaststelt. | Vast in het traject |
| Routine en frequentie | Eén routine die jij hebt goedgekeurd, met een vaste frequentie. | Jij |
| Per sessie | Eén tik na afloop: hoe vrij bewoog het (1–5). Pijn melden kan altijd tijdens de routine. | Jij |
| Hertest | Elke 3 weken, of per trainingsblok. Zelfde omstandigheden als de nulmeting. | Jij meet |
| Evaluatie | Vaste regels (zie hieronder). De AI-coach leest de uitkomst in de weekreview. | Module en coach stellen voor |
| Besluit | Doorgaan, onderhouden, aanpassen of stoppen. | Alleen jij |

**Evaluatieregels, in volgorde van voorrang**

1. Pijn in twee of meer weken tijdens dezelfde routine: **laten beoordelen**. De module stelt in dat gebied niets meer voor tot iemand het heeft bekeken. Dit is geen diagnose.
2. Minder dan de helft gedaan: **aanpassen** (korter, of een vast moment). De meting zegt dan weinig over de routine.
3. Het hindert je niet meer: **onderhouden**, ook als links nog minder ver komt dan rechts.
4. Na drie hertesten geen verandering groter dan de meetfout, en het hindert je nog: **aanpassen** (zwaardere variant), of een fysiotherapeut laten kijken als het je klimmen beperkt.
5. Na drie hertesten geen verandering, en je zegt niet dat het hindert: **onderhouden of stoppen**, jij kiest.
6. Anders: **doorgaan** tot de volgende hertest.

**Wat het systeem bewust niet doet**

- Het stelt geen diagnose en noemt geen oorzaken.
- Het behandelt een verschil tussen links en rechts niet als iets wat weg moet. Dat verschil is pas een reden voor een traject als jij merkt dat het je hindert.
- Het geeft geen totaalscore en geen streefwaarde in centimeters.
- Het noemt een verandering binnen de meetfout geen vooruitgang, ook niet als het gevoel beter wordt. Het gevoel staat er wel naast, als indruk.
- Het wijzigt nooit zelf een routine, de frequentie of je trainingsplan. Het voorstel komt in de weekreview, en de knoppen "goedkeuren" en "zelf iets anders kiezen" zijn de enige weg naar een verandering. In het prototype doen die knoppen niets.

**Open vragen voor jou**

- Wil je maximaal één traject tegelijk? Ik raad één aan: twee trajecten verdubbelen de meetmomenten en maken de weekreview langer.
- Hertest elke 3 weken, of alleen aan het eind van elk blok? Per blok sluit beter aan bij je plan; elke 3 weken geeft eerder een signaal.

## 2. Hybride belasting

### Hoe elke sport de module raakt

| Sport | Wat de module ervoor doet | Wat de module juist laat |
|---|---|---|
| Marathon (Parijs 4 apr) | Warming-up per sessietype, cooldown, kuit en achillespees in de basis en het marathonblok | Geen ontwikkelwerk op de dag vóór een kwaliteitstraining of lange duurloop |
| Ultratrail (Mozart 5 jun) | Warming-up berg, enkelbereik, kuit, één excentrische prikkel voor de quadriceps | Het echte opbouwen van excentrische kracht hoort in de krachttraining, niet in de mobiliteitsmodule |
| Triatlon | Wissel fiets naar lopen (1 minuut), droge warming-up zwemmen als er zwemsessies komen | Nu geen zwemsessies in je plan, dus geen zwemroutines in beeld |
| Hardlopen algemeen | Leg swings, ankle rocks, loopscholing vóór kwaliteit | Geen statisch rekken ≥60 s vlak vóór snelheid |
| Kracht | Warming-up boven en onder, bridges en hip hinge als activatie | Geen kuitbelasting op dezelfde dag als plyometrie of een zware beendag |
| Fietsen | Heupbuiger en bovenrug na lange ritten | Niets vóór een rit behalve de bestaande warming-up |
| Zwemmen | Schouder en bovenrug | Geen schouder-eindstanden vlak vóór intensief zwemwerk |
| HYROX | WGS, heup en romp vóór de sessie | Geen extra rompbelasting op de dag vóór een HYROX-wedstrijd |

### Voorstel voor regels die de coach kan meenemen

Deze regels bestaan nog niet in de app. Ze zouden de coachlogica raken, dus alleen met jouw akkoord.

| Situatie | Voorstel |
|---|---|
| Zware kracht onderlichaam | Dezelfde dag geen kuit en achillespees en geen step-down. De dag erna alleen voorbereiden of herstellen. |
| Kwaliteitssessie (interval, drempel, heuvel) | De dag ervoor geen ontwikkelwerk. Ervoor warming-up quality, erna de cooldown. |
| Lange duurloop of bergsessie | De dag ervoor geen ontwikkelwerk aan kuit of quadriceps. Erna 24–48 uur alleen herstellen. |
| Back-to-back weekend (Mozartblok) | Dag 1 normaal. Dag 2 alleen de warming-up berg, zonder step-down. Maandag alleen herstellen. |
| Twee sessies op één dag | Tussen de sessies alleen voorbereiden voor de tweede sessie. Geen ontwikkelwerk tussen twee belastende sessies. Maximaal ongeveer 20 minuten extra per dag, inclusief warming-ups. |
| Wedstrijdvoorbereiding | Taper: onderhoud taper, niets nieuws. De laatste 7 dagen vóór Mozart geen excentrisch werk. De laatste 2 dagen alleen de warming-up wedstrijd. |
| Na een wedstrijd | 1–2 dagen alleen herstellen, licht. Dit staat al in de fasebeschrijving van V4.1. |
| Pijn gemeld | De bestaande pijnregel van de app blijft leidend. De module stelt die dag niets meer voor. |

### Mozart Ultra: wat de module het meest moet doen

Uitgangspunt: 84 km en ongeveer 4.800 hoogtemeters op 5 juni 2027. Afstand en hoogtemeters heb je zelf genoemd; de datum komt uit `plan.json`. Een officieel parcoursprofiel heb ik niet gecontroleerd.

1. **Afdalen**: ongeveer evenveel meters omlaag als omhoog. Dat is de grootste bron van spierschade in de bovenbenen. De module geeft één lage excentrische prikkel (step-down, 6 per kant) in de warming-up berg. Het echte opbouwen hoort in de krachttraining en bij bergaf lopen in de training zelf.
2. **Kuit en achillespees**: veel klimmen vraagt veel van de kuit. Kuit en achillespees 2× per week in de basis en het marathonblok, onderhouden in het Mozartblok, niet zwaarder in de taper.
3. **Enkelbereik**: steile klimmen en technische afdalingen. Ankle rocks in elke warming-up voor lopen en berg.
4. **Heup en bovenrug**: lange tijd voorovergebogen klimmen, eventueel met stokken. Heupbuiger met reik na lange bergsessies. Ik weet niet of je met stokken loopt; als dat zo is, komt er een schouderoefening bij.

### Onderhoudsroutines

In het prototype staan ze in de bibliotheek, groep "Onderhoud (voorstel V4.2)". Het zijn nieuwe codes (`ONDH_RUST`, `ONDH_DRUK`, `ONDH_TAPER`) die nooit eerder zijn gebruikt.

| Routine | Duur (berekend met de speler) | Hoe vaak | Inhoud | Wanneer niet |
|---|---|---|---|---|
| Rustige week | 11 min | 2× per week | Ankle rocks, heupbuiger met reik, WGS, langzaam zakken 2 sets, side plank 3 × 10 s, bird dog | Dag vóór kwaliteit of een lange bergloop met moe kuiten: dan alleen de eerste drie |
| Drukke week | 4 min | 1–2× per week | Ankle rocks, langzaam zakken 1 set, staande uitvalspas met rotatie. Alles staand. | Als je die week al 2× kuit en achillespees deed |
| Taper | 5 min | 2× per week | Ankle rocks, leg swings, heupbuiger met reik, kuitrek, cat-cow. Niets nieuws, niets zwaarder. | De laatste 2 dagen vóór de wedstrijd |

De frequenties zijn een aanname op basis van gangbare praktijk. Ik ken geen onderzoek dat vaststelt hoe vaak je mobiliteit moet onderhouden om het bereik te behouden.

## 3. Coachinformatie

### Wat de module registreert en wat de coach ziet

| Situatie | Status | Telt als gedaan | Naar de coach |
|---|---|---|---|
| Alles afgemaakt | voltooid | ja | ja |
| Deel gedaan, rest overgeslagen of gestopt | gedeeltelijk, met per stap voltooid / deels / overgeslagen | nee | ja, met welke stappen |
| Overgeslagen met een reden | per stap: reden (pijn, materiaal, tijd, anders) | nee | ja |
| Gestopt | afgebroken, met bij welke stap en waarom | nee | ja |
| Oefenen | oefenmodus | nee | alleen een pijnmelding |
| Pijn tijdens de routine | per oefening: oefening, kant, set, en wat je daarna koos | volgt de rest | **altijd**, ook tijdens oefenen |
| Ervaren bereik | één tik na afloop (1–5), per gebied | n.v.t. | als weekgemiddelde |
| Ontwikkeling over weken | hertest en traject | n.v.t. | alleen bij een hertest, als voorstel |

**Wat in V4.2 is veranderd.** Tot V4.1 gaf de coach bij meerdere pijnmeldingen op een dag alleen de eerste door, zonder oefening en kant. Nu krijgt elke melding een eigen regel met oefening, kant en set, en staat erbij als hij tijdens oefenen kwam. Voorbeeld: "Pijn gemeld bij Kuit en achillespees (Ankle rocks links): oefening overgeslagen wegens pijn."

### Bewaartermijn en privacy (voorstel)

- **Waar**: alleen op je telefoon, in dezelfde opslag als de rest van de app (`yorick-coach`, sleutel ongewijzigd). Het prototype gebruikt een eigen sleutel en standaard alleen het geheugen.
- **Hoe lang**: losse sessies 12 weken, daarna samengevat per week (aantal per status, pijnmeldingen per gebied). Pijnmeldingen met oefening en kant blijven 12 maanden, zodat een terugkerend patroon zichtbaar blijft. Die termijnen zijn een voorstel; kies zelf.
- **Synchronisatie naar de Google Sheet**: nu niet. Als je dat wilt, alleen de weeksamenvatting, nooit losse pijnmeldingen. Dat raakt de synchronisatie en `sync/Code.gs`, dus alleen met jouw akkoord.
- **Repository**: er komt nooit gezondheidsdata in de repository. Die is openbaar.
- **Wissen**: één knop die alle herstel- en mobiliteitsregistratie wist, los van de rest van de app.

### Betekenis voor de weekevaluatie

- De coach krijgt feiten, geen conclusies: wat gedaan is, wat niet, waarom, en elke pijnmelding.
- Eén pijnmelding is een feit voor die dag. Twee of meer in dezelfde regio binnen twee weken is een reden voor de coach om het te benoemen en voor te stellen het te laten beoordelen.
- Weinig gedaan is geen falen: de coach vraagt of de routine moet worden ingekort of verplaatst, en verhoogt nooit zelf de frequentie.
- Wat de coach daarna voorstelt aan training, verandert pas als jij het goedkeurt.
