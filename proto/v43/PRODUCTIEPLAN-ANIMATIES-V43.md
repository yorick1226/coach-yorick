# Productieplan beeld V4.3

Stand 24 december 2026. Dit is het plan voor beeld bij de 85 oefeningen in de bibliotheek. Het telt wat er nu is, legt de eisen vast en zet de volgorde op een rij.

## Wat er nu is

Er zijn vier soorten beeld. Ze staan ook zo in de app, op de oefenkaart en in de speler.

| Soort | Wat het is | Aantal (van 85) |
|---|---|---|
| **Video** | 3D-figuur, gerenderd in Blender. Zelfde figuur, licht en camera-afspraken voor elke oefening, 24 beelden per seconde, 600 × 750. Speelt in een lus, met een beginbeeld als vaste afbeelding eronder. | 7, in V4.3 met bird dog erbij 8 |
| **Animatie** | 2D-figuur, in de browser getekend (canvas). Lichter, minder precies: geen diepte, en handen en voeten zijn schematisch. | 7 |
| **Statische illustratie** | Eén begin- en eindhouding, zonder beweging. | 0. Bewust niet gemaakt: zie hieronder. |
| **Professioneel beoordeeld** | Een fysiotherapeut of trainer heeft het beeld naast de uitvoering gelegd en goedgekeurd. | **0.** Geen enkel beeld is beoordeeld. In de app staat bij elk beeld "niet beoordeeld". |

Video's: ankle rocks, world's greatest stretch, kuitstretch tegen de muur, step-down (twee camera's), plus nieuw in V4.3 leg swings, heupbuiger in kniestand met reik, cat-cow en bird dog.
Animaties: 90/90, couch stretch, langzame calf raise, open book, A-skip, dead bug en de looptechniekdrill.

In V4.2.1 telde ik 9 van de 85 met beeld. Het zijn er nu 15 met bird dog erbij. Dat is nog steeds een minderheid.

## Eisen per opname

Elke nieuwe video moet aan al deze eisen voldoen. Het is geen kwaliteitslabel: ook een video die eraan voldoet, is pas "beoordeeld" als een fysio of trainer ernaar gekeken heeft.

1. **Eén figuur.** Steeds hetzelfde 3D-model (MakeHuman-basis, CC0) en dezelfde kleding, belichting en kleurcorrectie.
2. **Realistische gewrichten.** Benen en armen bewegen via inverse kinematica, zodat voeten en handen op de grond blijven waar dat moet. Geen gewricht buigt verder dan normaal. Bij twijfel kiezen we voor een kleiner bereik, niet een groter.
3. **Camera op het kritieke punt.** De camera kijkt van de kant waar je de fout ziet. Bij een kniefout is dat van voren, bij een rug- of heupfout van opzij. De kant staat in de app ("van opzij", "van voren").
4. **Bereik zichtbaar.** Het hele lichaam blijft in beeld, ook de voeten en de handen boven het hoofd. Dat is getest op 320 × 568, 375 × 667, 390 × 844, 430 × 932 en liggend 844 × 390.
5. **Links en rechts.** Eén kant wordt gerenderd. De andere kant wordt gespiegeld, en dat staat in de app. Voor oefeningen waar spiegelen misleidt (asymmetrische houding of materiaal), komt er een tweede render.
6. **Fases.** Elke video heeft hints per fase (begin, beweging, eind) die met de lus meelopen. Waar het helpt, staat er een richtingspijl die uit de echte gewrichtsposities in de render is berekend (`--proj`), niet op het oog geplaatst.
7. **Beginbeeld.** Een jpg van het eerste beeld staat altijd onder de video. Zo is de beginhouding direct zichtbaar, ook op een iPhone die de video pas bij het afspelen decodeert.
8. **Onzekerheden benoemd.** Wat ik in de render niet goed krijg, staat in `video43.js` onder `onzeker` en in dit plan.

Geen statische illustraties: een begin- en eindbeeld zonder beweging laat precies het deel weg waar de fouten zitten. De video heeft "Begin" en "Eind" als stilstaande stand, en dat dekt hetzelfde.

## Volgorde

De volgorde volgt drie dingen: hoe vaak de oefening in je plan staat (gemiddeld per week, wk 46–52), hoe belangrijk hij is voor de Mozart Ultra (lang klimmen en dalen), en hoeveel kans er is op een fout zonder beeld.

### Fase 1: gedaan in V4.3

| Oefening | Per week | Mozart | Waarom eerst | Stand |
|---|---|---|---|---|
| Leg swings | 4,1 | midden | in bijna elke loopwarming-up | video, niet beoordeeld |
| Heupbuiger met reik | 4,1 | midden | in bijna elke cooldown | video, niet beoordeeld (armbaan hersteld op 25 december) |
| Cat-cow | rugroutine, wekelijks | laag | eerste oefening van de rugroutine | video, niet beoordeeld |
| Bird dog | rugroutine, wekelijks | laag | rugroutine A en C, veel foutkans (bekken draait) | video, niet beoordeeld; alleen links-arm/rechts-been gerenderd |

### Fase 2: rugroutine afmaken en kuitbelasting

| Oefening | Waarom | Camera | Moeilijkheid |
|---|---|---|---|
| McGill curl-up | rugroutine A, B en C; fout (nek trekken) is zonder beeld lastig uit te leggen | van opzij | laag |
| Side plank | rugroutine; bekken zakt | van voren én van opzij | laag |
| Glute bridge | veel gebruikt, eenvoudig | van opzij | laag |
| Langzame calf raise op trede (video in plaats van 2D) | enige echte belastbaarheidsoefening voor de achillespees; de 2D-animatie toont de trede niet goed | van opzij, op enkelhoogte | midden (trede, hielzak onder de rand) |
| Soleus-stretch (gebogen knie) | kuit bij gebogen knie, klimmen | van opzij | laag |

### Fase 3: Mozart-specifiek

| Oefening | Waarom | Camera |
|---|---|---|
| Excentrische calf drop | afdalen; nu tekst | van opzij |
| Spanish squat of step-down-variant | excentrisch bovenbeen voor lange afdalingen | van voren |
| Copenhagen (kort) | adductoren; preventief effect bij voetballers (Harøy 2019) | van voren |
| Nordic (ondersteund) | hamstrings; preventief effect in teamsporten (van Dyk 2019) | van opzij |
| Eenbeensbalans | enkelstabiliteit op technisch terrein | van voren |

### Fase 4: beoordeling

- Een fysiotherapeut of trainer bekijkt alle video's uit fase 1 en 2 naast de tekst.
- Per video: goedgekeurd, aanpassen (met wat), of eruit.
- Pas daarna mag er "beoordeeld" bij staan, met naam en datum. Tot die tijd blijft overal "niet beoordeeld" staan.
- Kosten en planning hiervan kan ik niet inschatten. Dat is aan jou.

### Bewust zonder beeld

Ademhaling, benen tegen de muur, child's pose, pull-aparts en wrist mobility hebben weinig foutkans en een duidelijke tekst. Beeld kost daar meer dan het oplevert.

## Wat in de V4.3-renders nog niet goed is

- **Heupbuiger met reik (opgelost op 25 december):** de arm ging met een gebogen elleboog vóór het gezicht langs. Nu gaat hij gestrekt in een boog voorwaarts omhoog, met sleutelbeelden om de 3 frames en een elleboog die naar buiten wijst. Opnieuw gerenderd. Zijwaarts omhoog was ook mogelijk geweest; welke variant beter is, is een coachkeuze.
- **Leg swings (opgelost op 25 december):** het steunbeen staat nu met de knie ongeveer 17° gebogen. De knie van het zwaaibeen buigt meer als het been onderdoor gaat, zodat de voet niet door de vloer gaat (gemeten: laagste punt 0,0 cm in alle gecontroleerde frames). Opnieuw gerenderd. Of 17° genoeg is, moet een trainer beoordelen.
- **Cat-cow:** de holle stand is kleiner dan de bolle. Dat klopt voor veel mensen, maar het is niet nagekeken.
- **Bird dog:** het figuur is vrij klein in beeld omdat arm en been samen de breedte vragen.
- **Richtingspijlen (toegevoegd op 25 december):** nu ook bij de heupbuiger (heup naar voren), cat-cow (midden van de rug omlaag en omhoog) en bird dog (eerst de arm, dan het been). De plaats volgt uit de gewrichtsprojectie van de render. De speler toont één pijl tegelijk, dus bij bird dog komen arm en been na elkaar in beeld, terwijl ze in werkelijkheid samen bewegen.
