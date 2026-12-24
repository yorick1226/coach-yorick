# Animaties V4.2

Uitgangspunt: een paar uitzonderlijke voorbeelden in plaats van veel middelmatige. Er zijn in V4.2 geen nieuwe oefeningen geanimeerd. De drie bestaande zijn opnieuw gerenderd, en de step-down heeft een tweede camera gekregen.

## Wat er veranderd is

| | V4.1 | V4.2 |
|---|---|---|
| Materiaal | Glanzende stof, plastic huid, lichte vloer | Matte gebreide stof met titaniumglans op de randen, huid met fijne ruis en minder glans, vloer bijna zwart en mat |
| Licht | Vaste lampen in de scène | Lampen meegedraaid met de camera: hoofdlicht schuin boven, amethist randlicht, titanium tweede randlicht, zwak vullicht. Elke camera krijgt hetzelfde licht. |
| World's greatest stretch | Rotatie de verkeerde kant op: de borst draaide dícht, naar de camera. Blik naar de grond. | Rotatie verdeeld over de bovenrug (vier wervelsegmenten), borst open, arm verticaal, steunhand plat, blik volgt de hand. |
| Ankle rocks | De knie ging door de muur heen (de knie kwam 23 cm naar voren, de muur stond op 21 cm) | Knie stopt 7 cm vóór de muur (gemeten in Blender: knie y −0,46, muur −0,53). |
| Step-down | Eén camera, schuin voor | Twee camera's: schuin voor, en recht van voren op kniehoogte. In de speler wissel je met "Camera". |
| Bewegingslijnen | Amethist, alleen ankle rocks en step-down | Ongewijzigd van stijl; de pijl bij de frontale step-down staat naast de heup, niet op de knie (op de knie leest een pijl door het perspectief als "knie naar binnen"). |

## Eerlijke beoordeling per video

**Ankle rocks.** Het beste van de drie. Houding, camera en beweging kloppen. Minpunten: het model is duidelijk een generiek, wat androgyn CC0-model, en het gezicht oogt als een etalagepop. Met het nieuwe licht werd de muur een lichtgrijs vlak dat meer aandacht trok dan de figuur. De muur is daarom donkerder en matter gemaakt en opnieuw gerenderd.

**World's greatest stretch.** De rotatie is nu juist, en dat was de belangrijkste fout. Twee zwakke punten:
- Het hoofd kantelt ver naar achteren, waardoor een deel van de "rotatie" als nekstrekking leest. Een echte uitvoering kijkt mee, maar met een neutralere nek.
- De overgang van elleboog naar hand op de grond is wat houterig.

**Step-down, schuin voor.** Opnieuw gerenderd met het matte materiaal en hetzelfde licht als de frontale versie, zodat de camerawissel niet meer van look verspringt. Zwak punt: de rand van de legging onder de knie, net als bij de frontale versie.

**Step-down, van voren.** Wat je moet zien (knie boven de tweede teen, bekken vlak), zie je nu goed. Zwakke punten:
- Opnieuw gerenderd met de camera dichterbij. Er is geen uitsnede of opschaling meer nodig, dus het beeld is even scherp als de andere video's.
- De legging eindigt onder de knie met een rafelige rand: een gat in het kledingmodel, geen schaduw.
- De schouders van het shirt zijn hoekig.
- De vloer was in de render te licht en lila. Dat heb ik in de kleurcorrectie (verzadiging en helderheid) opgelost in plaats van in de scène. Dat is een noodgreep.

**Wat ik niet bereik met dit model.** "Natuurlijk" en "premium sportkleding" lukt maar half. De kleding is geen echte kleding maar een gekleurd deel van het lichaamsmodel, zonder naden, plooien of stofdikte. Een tweede, betere stap kan alleen met een ander model of echte kleding (zie hieronder).

## Mocap en eigen referenties

Wat ik heb uitgezocht, en wat niet:

- **CMU-mocapdatabase.** Veel gebruikt, maar de licentie die ik vond is tegenstrijdig: bronnen zeggen "vrij voor alle gebruik" en "vrij voor onderzoek". De FBX-conversie op 4TU heeft een eigen licentie, CC BY-NC 4.0, dus niet voor commercieel gebruik. De FAQ van CMU zelf heb ik niet kunnen lezen. Bovendien weet ik niet of er mobiliteitsoefeningen als WGS of ankle rocks in zitten: het zijn vooral loop-, sport- en alledaagse bewegingen.
- **AMASS.** Heeft een eigen licentiepagina. Die heb ik niet gelezen; ik weet dus niet of gebruik in een persoonlijke app mag.
- **Mocap uit je eigen telefoonvideo.** Move One (Move.ai) en Rokoko Video maken van een telefoonvideo een FBX- of BVH-bestand voor Blender. De voorwaarden van de gratis versies spreken elkaar in de bronnen tegen (bijvoorbeeld een limiet van 15 of 60 seconden, en credits per maand). Prijzen heb ik niet gecontroleerd. Bekend probleem bij video-mocap is voetglijden, dus opschonen blijft nodig.
- **FreeMoCap** (open source): niet kunnen verifiëren.

**Mijn advies.** Neem zelf de referentie op: jij voert de vijf belangrijkste oefeningen uit, gefilmd met je telefoon van opzij en van voren, op een vaste plek met goed licht. Dat dient twee doelen:
1. Het is de beste controle op de animaties. Een fysiotherapeut of trainer kan jouw video beoordelen, en de animatie moet daar dan op lijken.
2. Het is de invoer voor video-mocap (Rokoko of Move), met daarna opschonen in Blender en renderen met het V4.2-licht.

Wat ik niet weet: hoe goed video-mocap grondhoudingen als WGS vastlegt, waar het lichaam zichzelf afschermt. Probeer daarom eerst één oefening.

## Kwaliteitslat voor een nieuwe animatie

Een animatie komt alleen in de module als alle punten kloppen:
1. De begin- en eindhouding zijn door een vakmens bekeken (of vergeleken met jouw beoordeelde video).
2. Er zijn geen gewrichten in een onmogelijke stand: de knie gaat niet door de muur, de hand ligt plat op de grond, en de rotatie komt uit het juiste segment.
3. De camera laat het belangrijkste foutpunt zien. Bij de knie is dat van voren, bij de enkel van opzij.
4. Licht, vloer en kleding zijn gelijk aan de andere video's.
5. Er is een duidelijke start- en eindpose, en de loop sluit naadloos aan.
6. De bestanden zijn klein genoeg: MP4 en WebM elk onder ongeveer 200 kB.
