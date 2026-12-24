# Routines V4.1: vier doelen, omgeving en materiaal

Dit is een **voorstel**. De beslisregels (wanneer de app iets voorstelt) zijn niet gewijzigd; deze indeling bepaalt nu alleen wat de routinekaart in het prototype toont. Overnemen in de regels kan pas na jouw akkoord.

## De vier doelen

| Doel | Wat | Wanneer | Extra belasting | Niet doen als |
|---|---|---|---|---|
| Voorbereiden | Lichaam en bewegingen klaarzetten voor de sessie die direct volgt. | 0–10 min vóór de sessie, of als begin van de sessie. | laag | Als de sessie niet doorgaat. Geen extra oefeningen bovenop de plan-warming-up op een wedstrijddag of in de taper. |
| Herstellen (comfort) | Prettig afsluiten of tot rust komen. Een sneller lichamelijk herstel is niet aangetoond; de naam belooft niet meer dan comfort. | Direct na de training of in de avond. | geen | Geen zware rek op spieren met spierpijn 6 of hoger, of na een wedstrijd met spierschade (eerst 1–2 dagen niets). Mag altijd worden overgeslagen. |
| Ontwikkelen | Bereik of belastbaarheid over weken vergroten, gericht op een aandachtspunt of sportdoel. | Los moment, minstens 6 uur na of 24 uur vóór een kwaliteitstraining of lange duurloop; 2–3 keer per week. | midden tot hoog | Benen 2 of lager, slaap 2 of lager, spierpijn 6 of hoger, dag vóór een kwaliteitstraining, wedstrijd of lange duurloop, taper (laatste twee weken). |
| Onderhouden | Wat je hebt opgebouwd vasthouden met de kleinste dosis: kort, licht, vaak. | Op rustige dagen of na een korte training; ook in de taper. | laag | Op een wedstrijddag. Niet opvoeren: zodra het zwaarder wordt, is het ontwikkelen. |

**Waarom vier en niet drie.** V4 had "belastbaarheid trainen" en "mobiliteit ontwikkelen" als twee aparte groepen. Voor de beslissing (mag het vandaag?) gedragen ze zich hetzelfde: allebei geven ze vermoeidheid en horen ze niet vlak voor kwaliteit. Daarom samen "ontwikkelen". Daartegenover staat "onderhouden": de kleinste dosis die het bereik vasthoudt. Die ontbrak in V4 en is precies wat je in de taper en de trail-fase nodig hebt.

**Zwak punt van dit voorstel.** Op dit moment is er geen enkele routine speciaal ontworpen als onderhoud; alleen de rugroutines passen erin. Een onderhoudsversie van de mobiliteitsroutines (bijvoorbeeld 1 ronde in plaats van 2) is een nieuwe beslissing en staat in de besluitenlijst.

## Per fase richting de Mozart Ultra (5 juni 2027)

- **Voorbereiden:** Alle fasen, bij de sessie waar hij bij hoort.
- **Herstellen (comfort):** Alle fasen. Na de wedstrijden (Vondelpark 17 jan, Bouillon 13 feb, Sangliers 20–21 mrt, Parijs 4 apr, Mozart 5 jun) de eerste 1–2 dagen alleen dit, en licht.
- **Ontwikkelen:** Basis (7 dec–3 jan) en marathonblok (25 jan–4 apr): hier hoort het. Snelheid (4–24 jan): alleen op rustige dagen. Trail (5 apr–22 mei): enkel en heup ja, de rest naar onderhouden. Taper (vanaf 23 mei): niet.
- **Onderhouden:** Alle fasen; in de taper de enige vorm van mobiliteit naast de warming-up.

Fasen en data komen uit plan.json (alleen gelezen).

## Per routine

Sportrelevantie: ●● hoog, ● midden, · laag. Handmatig ingeschat op basis van de oefeningen en het moment; dit is geen onderzoeksuitkomst.

| Routine | Doel | marathon | ultratrail | triatlon | hardlopen | kracht | fietsen | zwemmen | hyrox |
|---|---|---|---|---|---|---|---|---|---|
| Wissel fiets naar lopen (`BRICK_T`) | Voorbereiden | · | · | ●● | · | · | ● | · | · |
| Voor kracht onderlichaam (`KRACHT_ON`) | Voorbereiden | · | ● | · | · | ●● | · | · | ● |
| Warming-up berg (`WU_BERG2`) | Voorbereiden | ● | ●● | · | ● | · | · | · | · |
| Warming-up fiets (`WU_BIKE`) | Voorbereiden | · | · | ●● | · | · | ●● | · | · |
| Warming-up Hyrox (`WU_HYROX`) | Voorbereiden | · | · | · | · | ● | · | · | ●● |
| Warming-up lange duur (`WU_LONG`) | Voorbereiden | ●● | ●● | ● | ● | · | · | · | · |
| Warming-up lower (`WU_LOWER`) | Voorbereiden | · | ● | · | · | ●● | · | · | ●● |
| Warming-up plyo (`WU_PLYO`) | Voorbereiden | ● | ● | · | ● | ● | · | · | ● |
| Warming-up wedstrijd (`WU_RACE`) | Voorbereiden | ●● | ● | ● | ●● | · | · | · | ● |
| Warming-up easy (`WU_RUNE`) | Voorbereiden | ● | ● | ● | ●● | · | · | · | · |
| Warming-up kwaliteit (`WU_RUNQ`) | Voorbereiden | ●● | ● | ● | ●● | · | · | · | ● |
| Warming-up upper (`WU_UPPER`) | Voorbereiden | · | · | ● | · | ●● | · | ● | ●● |
| Droge warming-up zwemmen (`ZWEM_DROOG`) | Voorbereiden | · | · | ●● | · | · | · | ●● | · |
| Avond, rustig (`AVOND`) | Herstellen (comfort) | ● | ● | ● | ● | ● | ● | ● | ● |
| Cooldown lange duur (`CD_LONG`) | Herstellen (comfort) | ●● | ●● | ● | ● | · | · | · | · |
| Cooldown lopen (`CD_RUN`) | Herstellen (comfort) | ● | ● | ● | ● | · | · | · | · |
| Na de duurloop (`NA_DUUR`) | Herstellen (comfort) | ● | ● | ● | ● | · | · | · | · |
| Na een lange rit (`NA_FIETS`) | Herstellen (comfort) | · | · | ●● | · | · | ●● | · | · |
| Ontspannen (avond) (`REC_DOWN`) | Herstellen (comfort) | ● | ● | ● | ● | ● | ● | ● | ● |
| Foamrollen & gun (`REC_ROLL`) | Herstellen (comfort) | ● | ● | ● | ● | ● | ● | · | ● |
| Kuit en achillespees (`KUIT_NA`) | Ontwikkelen | ●● | ●● | ● | ●● | · | · | · | ● |
| Mobiliteit · Hamstring & achterketen A (`MOB_ACHTER_A`) | Ontwikkelen | ● | ● | · | ● | ● | ● | · | · |
| Mobiliteit · Hamstring & achterketen B (`MOB_ACHTER_B`) | Ontwikkelen | ● | ● | · | ● | ●● | · | · | ● |
| Mobiliteit · Hamstring & achterketen C (`MOB_ACHTER_C`) | Ontwikkelen | ● | ● | · | ● | ● | · | · | · |
| Mobiliteit · Enkel & kuit A (`MOB_ENKEL_A`) | Ontwikkelen | ●● | ●● | ● | ●● | ● | · | · | ● |
| Mobiliteit · Enkel & kuit B (`MOB_ENKEL_B`) | Ontwikkelen | ● | ●● | · | ● | · | · | · | · |
| Mobiliteit · Enkel & kuit C (`MOB_ENKEL_C`) | Ontwikkelen | ● | ●● | · | ● | ● | · | · | · |
| Mobiliteit · Heup A (`MOB_HEUP_A`) | Ontwikkelen | ● | ● | ● | ● | ●● | ● | · | ● |
| Mobiliteit · Heup B (`MOB_HEUP_B`) | Ontwikkelen | ● | ●● | · | ● | ●● | · | · | ● |
| Mobiliteit · Heup C (`MOB_HEUP_C`) | Ontwikkelen | · | ● | · | · | ●● | · | · | ● |
| Mobiliteit · Bovenrug & schouder A (`MOB_THOR_A`) | Ontwikkelen | · | · | ● | · | ● | ● | ●● | ● |
| Mobiliteit · Bovenrug & schouder B (`MOB_THOR_B`) | Ontwikkelen | · | · | ● | · | ● | ● | ●● | ● |
| Mobiliteit · Bovenrug & schouder C (`MOB_THOR_C`) | Ontwikkelen | · | ● | ● | · | ● | · | ●● | ● |
| Rug & core A (McGill) (`RUG`) | Onderhouden | ● | ● | ● | ● | ●● | ● | ● | ●● |
| Rug & core B (Pilates-stijl) (`RUG_B`) | Onderhouden | ● | ● | ● | ● | ● | ● | ● | ● |
| Rug & core C (stabiliteit staand) (`RUG_C`) | Onderhouden | ● | ● | ● | ● | ●● | · | · | ●● |

## Omgeving en materiaal

**ja** = kan zo · **alt** = kan met het voorgestelde alternatief · **beperkt** = een oefening valt weg · **?** = materiaal onbekend.

| Routine | Materiaal | thuis | sportschool | hotel | buiten | berg |
|---|---|---|---|---|---|---|
| Wissel fiets naar lopen | muur of vaste steun | ja | ja | ja | alt | alt |
| Voor kracht onderlichaam | muur of vaste steun, mat of zachte ondergrond | ja | ja | alt | alt | beperkt |
| Warming-up berg | muur of vaste steun, verhoging 15–20 cm, 20 m vlak | alt | ja | alt | alt | alt |
| Warming-up fiets | fiets, roeier of SkiErg | alt | ja | alt | alt | alt |
| Warming-up Hyrox | fiets, roeier of SkiErg | alt | ja | alt | alt | beperkt |
| Warming-up lange duur | muur of vaste steun | ja | ja | ja | alt | alt |
| Warming-up lower | mat of zachte ondergrond, stok, fiets, roeier of SkiErg | alt | ja | alt | alt | beperkt |
| Warming-up plyo | niets | ja | ja | ja | ja | ja |
| Warming-up wedstrijd | 80 m vlak | alt | alt | alt | ja | alt |
| Warming-up easy | muur of vaste steun | ja | ja | ja | alt | alt |
| Warming-up kwaliteit | muur of vaste steun, 80 m vlak | alt | alt | alt | alt | alt |
| Warming-up upper | weerstandsband, fiets, roeier of SkiErg | alt | ja | beperkt | beperkt | beperkt |
| Droge warming-up zwemmen | muur of vaste steun, weerstandsband, mat of zachte ondergrond | alt | ja | beperkt | beperkt | beperkt |
| Avond, rustig | mat of zachte ondergrond, muur of vaste steun, kussen onder de knie | ja | alt | alt | alt | beperkt |
| Cooldown lange duur | muur of vaste steun, mat of zachte ondergrond | ja | ja | alt | alt | beperkt |
| Cooldown lopen | muur of vaste steun, kussen onder de knie | ja | alt | alt | alt | beperkt |
| Na de duurloop | muur of vaste steun, kussen onder de knie, mat of zachte ondergrond | ja | alt | alt | alt | beperkt |
| Na een lange rit | muur of vaste steun, kussen onder de knie, mat of zachte ondergrond | ja | alt | alt | alt | beperkt |
| Ontspannen (avond) | muur of vaste steun, mat of zachte ondergrond | ja | ja | alt | alt | beperkt |
| Foamrollen & gun | foamroller, massagegun (of overslaan) | alt | ja | beperkt | beperkt | beperkt |
| Kuit en achillespees | muur of vaste steun, verhoging 15–20 cm | ja | ja | alt | alt | alt |
| Mobiliteit · Hamstring & achterketen A | mat of zachte ondergrond, deurpost | ja | alt | alt | alt | beperkt |
| Mobiliteit · Hamstring & achterketen B | kussen onder de knie, muur of vaste steun, deurpost, mat of zachte ondergrond | ja | alt | alt | alt | beperkt |
| Mobiliteit · Hamstring & achterketen C | mat of zachte ondergrond, kussen onder de knie | ja | alt | alt | alt | beperkt |
| Mobiliteit · Enkel & kuit A | muur of vaste steun, verhoging 15–20 cm | ja | ja | alt | alt | alt |
| Mobiliteit · Enkel & kuit B | kettlebell of dumbbell, kussen onder de knie, mat of zachte ondergrond, 20 m vlak, muur of vaste steun | alt | alt | alt | alt | beperkt |
| Mobiliteit · Enkel & kuit C | mat of zachte ondergrond, verhoging 15–20 cm, muur of vaste steun | ja | ja | alt | alt | beperkt |
| Mobiliteit · Heup A | mat of zachte ondergrond, muur of vaste steun, kussen onder de knie | ja | alt | alt | alt | beperkt |
| Mobiliteit · Heup B | muur of vaste steun, kussen onder de knie, mat of zachte ondergrond | ja | alt | alt | alt | beperkt |
| Mobiliteit · Heup C | muur of vaste steun, mat of zachte ondergrond | ja | ja | alt | alt | beperkt |
| Mobiliteit · Bovenrug & schouder A | mat of zachte ondergrond, deurpost, muur of vaste steun | ja | alt | alt | alt | beperkt |
| Mobiliteit · Bovenrug & schouder B | foamroller, mat of zachte ondergrond | alt | ja | beperkt | beperkt | beperkt |
| Mobiliteit · Bovenrug & schouder C | mat of zachte ondergrond | ja | ja | alt | alt | beperkt |
| Rug & core A (McGill) | mat of zachte ondergrond | ja | ja | alt | alt | beperkt |
| Rug & core B (Pilates-stijl) | mat of zachte ondergrond | ja | ja | alt | alt | beperkt |
| Rug & core C (stabiliteit staand) | mat of zachte ondergrond, kettlebell of dumbbell | alt | ja | alt | alt | beperkt |

### Alternatieven die ik voorstel (vooraf goed te keuren)

| Materiaal | thuis | sportschool | hotel | buiten | berg |
|---|---|---|---|---|---|
| massagegun (of overslaan) | ja (als je er een hebt; anders overslaan) | ja (als je er een hebt; anders overslaan) | nee (overslaan) | nee (overslaan) | nee (overslaan) |
| droge plek op de grond (knie, handen of liggen) | ja | ja | ja | ja (handdoek of jas onder de knie) | nee (nat, koud of steen: kies de staande variant of sla over) |
| muur of vaste steun | ja | ja | ja | boom, hek of auto | rots of boom (wandelstok alleen voor je balans) |
| mat of zachte ondergrond | ja | ja | handdoek of bed | gras of jas (droog) | nee: staande variant |
| kussen onder de knie | ja | opgevouwen mat | het hotelkussen of een opgerolde handdoek | opgevouwen jas | opgevouwen jas of muts |
| weerstandsband | als je er een hebt | ja | nee: handdoek strak (alleen dislocates), anders overslaan | nee: overslaan | nee: overslaan |
| verhoging 15–20 cm | ja (traptree) | ja (step of box) | traptree in het trappenhuis | stoeprand of bankje | boomstam of stevige rots (vlak, stil) |
| kettlebell of dumbbell | als je er een hebt; anders rugzak met water | ja | rugzak met flessen | rugzak | rugzak |
| deurpost | ja | rek of paal | ja | boom of paal | boom of rots |
| stok | bezemsteel | ja | handdoek langs de rug | tak of wandelstok | wandelstok |
| foamroller | als je er een hebt | ja | nee: overslaan (tennisbal voor de voet) | nee: overslaan | nee: overslaan |
| 20 m vlak | gang of tuin; anders op de plaats | ja | op de plaats | ja | vlak stuk pad; anders weglaten |
| 80 m vlak | straat of park | loopband of buiten | buiten of loopband | ja | vlak stuk pad; anders weglaten |
| iemand of iets dat je hielen vasthoudt | bank of bed waar je voeten onder passen | ja (bank of partner) | bed | nee: overslaan | nee: overslaan |
| fiets, roeier of SkiErg | als je een trainer hebt; anders 5 min wandelen of rustig joggen | ja | fitnessruimte of 5 min wandelen | 5 min rustig inlopen | 5 min rustig wandelen bergop |

Regels voor alternatieven: alleen vervangen als de beweging dezelfde blijft (steun blijft steun, verhoging blijft een stabiele verhoging). Waar dat niet kan, valt de oefening weg en zegt de speler dat; hij vervangt nooit door iets zwaarders (dus geen sprongen in plaats van een step-down).

### Opvallend

- **Na de duurloop**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (90/90 hip switches, Couch stretch, Open book) mat of zachte ondergrond:  staande variant (Open book)
- **Voor kracht onderlichaam**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Dead bug, World's greatest stretch) mat of zachte ondergrond:  staande variant (Dead bug)
- **Avond, rustig**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Couch stretch, Open book) mat of zachte ondergrond:  staande variant (Open book)
- **Na een lange rit**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Couch stretch, Open book) mat of zachte ondergrond:  staande variant (Open book)
- **Droge warming-up zwemmen**: beperkt in hotel, buiten, berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Child's pose met zijwaartse reach) mat of zachte ondergrond:  staande variant (Child's pose met zijwaartse reach) weerstandsband:  handdoek strak (alleen dislocates), anders overslaan (Buitenwaartse rotatie met band) weerstandsband:  overslaan (Buitenwaartse rotatie met band)
- **Rug & core A (McGill)**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Bird dog, Cat-cow, Glute bridge, McGill curl-up, Side plank) mat of zachte ondergrond:  staande variant (Bird dog, Cat-cow, Glute bridge, McGill curl-up, Side plank)
- **Warming-up lower**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Glute bridge) mat of zachte ondergrond:  staande variant (Glute bridge)
- **Warming-up upper**: beperkt in hotel, buiten, berg. weerstandsband:  handdoek strak (alleen dislocates), anders overslaan (Band dislocates, Band pull-apart) weerstandsband:  overslaan (Band dislocates, Band pull-apart)
- **Warming-up Hyrox**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (World's greatest stretch)
- **Cooldown lopen**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Heupbuiger met reach)
- **Cooldown lange duur**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Benen tegen de muur) mat of zachte ondergrond:  staande variant (Benen tegen de muur)
- **Foamrollen & gun**: beperkt in hotel, buiten, berg. foamroller:  overslaan ((stap zonder oefening)) foamroller:  overslaan (tennisbal voor de voet) ((stap zonder oefening)) massagegun (of overslaan): (overslaan) ((stap zonder oefening))
- **Ontspannen (avond)**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Benen tegen de muur, Child's pose) mat of zachte ondergrond:  staande variant (Benen tegen de muur, Child's pose)
- **Mobiliteit · Heup A**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (90/90 hip switches, Adductor rocks, Couch stretch, Figure-4 / pigeon) mat of zachte ondergrond:  staande variant (Adductor rocks, Figure-4 / pigeon)
- **Mobiliteit · Heup B**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Frog rocks, Heupbuiger met reach, Heupbuiger-stretch (halve knielstand)) mat of zachte ondergrond:  staande variant (Frog rocks)
- **Mobiliteit · Heup C**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (90/90 met lift-off, Pigeon stretch) mat of zachte ondergrond:  staande variant (Pigeon stretch)
- **Mobiliteit · Enkel & kuit B**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Gewogen ankle rocks, Toe sit (kniel op tenen)) mat of zachte ondergrond:  staande variant (Toe sit (kniel op tenen))
- **Mobiliteit · Enkel & kuit C**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Scheenstretch (zit op hielen)) mat of zachte ondergrond:  staande variant (Scheenstretch (zit op hielen))
- **Mobiliteit · Bovenrug & schouder A**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Open book, Thoracale rotatie (viervoeters)) mat of zachte ondergrond:  staande variant (Open book, Thoracale rotatie (viervoeters))
- **Mobiliteit · Bovenrug & schouder B**: beperkt in hotel, buiten, berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Child's pose met zijwaartse reach, Foamroller thoracale extensie, Prone Y-T-W, Thread the needle) foamroller:  overslaan (Foamroller thoracale extensie) foamroller:  overslaan (tennisbal voor de voet) (Foamroller thoracale extensie) mat of zachte ondergrond:  staande variant (Child's pose met zijwaartse reach, Prone Y-T-W, Thread the needle)
- **Mobiliteit · Bovenrug & schouder C**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Puppy pose (lat-stretch), Scapula push-ups, World's greatest stretch) mat of zachte ondergrond:  staande variant (Puppy pose (lat-stretch))
- **Mobiliteit · Hamstring & achterketen A**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Downward dog pedal, Figure-4 op de rug, Hamstring flossing, Hamstringstretch tegen deurpost) mat of zachte ondergrond:  staande variant (Figure-4 op de rug, Hamstring flossing, Hamstringstretch tegen deurpost)
- **Mobiliteit · Hamstring & achterketen B**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Halve knielstand hamstring rock, Hamstringstretch tegen deurpost) mat of zachte ondergrond:  staande variant (Hamstringstretch tegen deurpost)
- **Mobiliteit · Hamstring & achterketen C**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (90/90 hip switches, Actieve beenheffing, Downward dog pedal, Hamstring flossing, Heupbuiger-stretch (halve knielstand)) mat of zachte ondergrond:  staande variant (Actieve beenheffing, Hamstring flossing)
- **Rug & core B (Pilates-stijl)**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Cat-cow, Clamshell, Dead bug, Glute bridge march, Heel slides met neutrale rug) mat of zachte ondergrond:  staande variant (Cat-cow, Clamshell, Dead bug, Glute bridge march, Heel slides met neutrale rug)
- **Rug & core C (stabiliteit staand)**: beperkt in berg. droge plek op de grond (knie, handen of liggen): (nat, koud of steen: kies de staande variant of sla over) (Bird dog, Cat-cow, Prone press-up (McKenzie), Side plank) mat of zachte ondergrond:  staande variant (Bird dog, Cat-cow, Prone press-up (McKenzie), Side plank)
- **Warming-up berg**: Ontwikkelt niets: de step-down staat er als prikkel van 6 per kant, niet om op te bouwen. In de trail-fase nuttig; in de taper alleen bij een bergsessie.
- **Kuit en achillespees**: Is belastbaarheid, geen comfort: telt als lichte krachttraining voor de kuit. Daarom "ontwikkelen", ook al heet hij "na".
- **Rug & core A (McGill)**: Blijft zoals in je plan (huisarts-advies). De indeling als "onderhouden" verandert niets aan inhoud of frequentie.
- **Foamrollen & gun**: Foamrollen: kleine effecten, eerder nuttig als warming-up dan als herstel (Wiewelhove e.a. 2019). Ik stel geen verplaatsing voor; dat is jouw keuze.
- **Avond, rustig**: Bevat de couch stretch: een intense rekhouding, past slecht bij "rustig". Voorstel uit V4 blijft open.
- **Na de duurloop**: Couch stretch na een lange duurloop is comfort, geen herstel.
