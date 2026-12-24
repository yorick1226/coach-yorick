# Animaties V4.1: beoordeling en productieplan

Alle cijfers in dit document zijn hier gemeten (bestandsgrootte, rendertijd op deze container met 4 CPU-kernen). Prijzen van commerciële diensten heb ik niet gecontroleerd; die staan er daarom niet in.

## 1. Wat er nu is

| Video | Camera | Lengte herhaling | mp4 | webm | Poster |
|---|---|---|---|---|---|
| Ankle rocks | van opzij | 2,96 s | 68 kB | 41 kB | 21 kB |
| World's greatest stretch (V4.1, blik aangepast) | schuin voor | 5,96 s | 142 kB | 114 kB | 17 kB |
| Excentrische step-down (nieuw) | schuin voor, kniehoogte | 4,96 s | 91 kB | 63 kB | 19 kB |

Gemaakt met: MakeHuman-model (CC0), Blender 5.3 met Cycles, 600 × 750 px, 40 samples met ruisonderdrukking, 24 beelden per seconde. Kleding en licht volgen de huisstijl: zwart sporttextiel met titanium glans, obsidiaan vloer, amethist randlicht.

## 2. Kritische beoordeling per video

**Ankle rocks.** De beste van de drie. Begin- en eindhouding zijn duidelijk, de hiel blijft liggen en de knie gaat recht naar de muur. Zwak punt: de handen staan iets te hoog en stijf tegen de muur, en het bovenlichaam beweegt minimaal mee. Dat is anatomisch niet fout, maar het oogt iets houterig.

**World's greatest stretch.** Verbeterd, maar nog niet goed genoeg:
- De elleboogstap is opgelost: de onderarm ligt nu op de grond, waar hij eerst 10 cm erboven zweefde.
- Het hoofd draait nu mee met de borstkas. Toch kijkt het gezicht in de openstand naar de camera en niet naar de hand. Dat is precies de cue "kijk mee naar je hand".
- De borstkas draait te weinig open. De arm staat verticaal, maar de schouders blijven te veel naar de grond gericht.
- De pols van de opgeheven hand knikt naar achter. Dat oogt als zwaaien.

Mijn oordeel: bruikbaar als prototype, niet als eindversie. De oorzaak zit in het rig. Wervelkolom en nek draaien elk apart, er is geen kijkdoel, en de borstkasrotatie is begrensd om vervorming van de huid te voorkomen. Echt oplossen vraagt een kijkdoel (damped track op het hoofd), een betere verdeling van de rotatie over de borstwervels, en een pols die vast staat ten opzichte van de onderarm. Ik schat een tot twee extra rondes van elk 35 minuten renderen.

**Step-down.** Nieuw, zie §4 voor de beoordeling van de volledige render. De stilstaande proefbeelden lieten zien:
- Handen in de zij oogt rustiger dan armen naar voren. De eerste proef leek op een zombie.
- De knie blijft zichtbaar boven de voet.
- De vrije hiel tikt de grond voor de verhoging.

Zwak punt: bij 18 cm verhoging is de kniebuiging beperkt (ongeveer 45–50°). Dat is realistisch voor die hoogte, maar laat de excentrische fase minder zien dan een hogere verhoging zou doen.

## 3. Wat ik in de speler heb toegevoegd

- **Bronlabel.** Onder de kantmarkering staat altijd wat je ziet: "Video · van opzij", "2D · nog geen video voor deze oefening" of "3D". Als het beeld terugvalt omdat de video niet laadt, staat er de reden in oranje. Een schermlezer leest die reden voor, en de speler logt hem.
- **Richtingspijl.** Een dunne amethist boog met pijlpunt, alleen tijdens het werk en alleen in de fase waarin de beweging die kant op gaat. De posities komen uit de Blender-scène (`proj.py` projecteert de botten naar beeldcoördinaten). Ze zijn dus niet op het oog geplaatst. Bij rechts spiegelt de pijl mee.
- **Techniekhint.** Eén korte zin per fase, bijvoorbeeld "Knie over je tweede teen naar de muur", en daarna "Hiel blijft liggen". De hint staat linksonder, zodat hij de teller niet raakt.
- **Uitzetten.** Pijl en hint gaan uit via instellingen, "Richting en techniekhints". Bij "minder beweging" (reduced motion) is er geen fade.
- **Beeld past op elk scherm.** De video gebruikt nu `contain` in plaats van `cover`. Op 320 × 568 en liggend sneed `cover` het hoofd en de voeten weg, en bij ankle rocks verdween daardoor juist de hiel. Nadeel van `contain`: de video staat dan iets kleiner, met een zichtbare rand waar de vloer van de video ophoudt. Productie-oplossing: render met een vignet dat precies uitloopt in de achtergrondkleur van de speler.
- **Aftellen niet over de voeten.** De aftelring stond onderin het beeld, precies over de voeten. Die staat nu rechtsboven, en vóór de start is er geen lege ring meer.

## 4. Step-down: volledige render

Ik heb de volledige render gemaakt: 119 beelden van 600 × 750, in 27,5 minuten (gemiddeld 13,9 s per beeld). Daarna heb ik de beelden 1, 48, 84 en 104 bekeken.

**Goed**
- De herhaling loopt naadloos rond.
- Het tempo klopt: 3 s zakken, korte tik, 1 s omhoog.
- De knie blijft in de scène boven de voet: x 0,11–0,12 m tegen 0,11 m voor de enkel, gemeten in Blender.
- Het bekken blijft recht.

**Matig**
- Vanuit deze camerahoek lijkt de knie onderin iets naar binnen te gaan. Dat komt door het perspectief, niet door de beweging. Toch kan het als de fout lezen die we juist willen voorkomen. Een tweede, recht frontale camera zou dit oplossen, maar dat is een tweede video.
- De vingers verdwijnen deels in de taille.
- De verhoging is een kaal blok. Een traptree of stoeprand zou herkenbaarder zijn.

**Niet beoordeeld**
- Of de diepte (ongeveer 45–50° kniebuiging bij 18 cm) de dosering uit de fiche goed weergeeft. Dat hoort bij de professionele validatie.

## 5. Techniekkeuze voor de hele bibliotheek

| Techniek | Kwaliteit | Onderhoud | Bestandsgrootte | Laadtijd | Offline | Kosten |
|---|---|---|---|---|---|---|
| **A. Vooraf renderen (huidig: Blender + MakeHuman CC0)** | Hoog en voorspelbaar; houterigheid zit in het poseren, niet in de techniek | Elke wijziging is een nieuwe render (25–35 min per video op 4 kernen) | 40–145 kB per video per formaat | Direct na het eerste beeld (faststart) | Goed: gewone bestanden, cache per video | Software gratis; kosten zijn tijd |
| B. Realtime 3D in de browser (glTF + three.js, al geprobeerd in V3) | Lager: huid en licht zijn op een iPhone niet op dit niveau te krijgen zonder zware shaders | Eén model, bewegingen als data; aanpassen is goedkoop | Model 1–3 MB eenmalig, beweging enkele kB | Model laden kost seconden bij de eerste keer | Goed na de eerste keer | Gratis; kost batterij en warmte |
| C. Motion capture (eigen opname of gekochte clips) | Meest natuurlijke beweging | Opschonen per clip; licenties per clip | Zelfde als A of B (wordt daarna gerenderd) | Zelfde als A of B | Zelfde als A of B | Niet uitgezocht; hangt af van de dienst |
| D. 2D-illustratie (huidige canvasfiguur) | Duidelijk maar abstract; geen huid of textiel | Goedkoop | Enkele kB | Direct | Volledig | Gratis |

**Advies: A als standaard, D als terugval, C alleen voor de vijf moeilijkste bewegingen.** Dat zijn de bewegingen met rotatie of balans: WGS, Copenhagen, eenbeens RDL, Cossack en de 90-90-wissels.

- **Waarom niet B.** Dat is in V3 geprobeerd. Op een iPhone haalt het niet de kwaliteit die je vraagt, en het kost batterij tijdens een routine waarbij het scherm aan blijft.
- **Waarom C niet voor alles.** De meeste mobiliteitsoefeningen zijn langzame, grotendeels symmetrische bewegingen die met keyframes goed te maken zijn. Voor rotaties en balans geeft poseren met de hand de houterigheid die je nu bij WGS ziet.
- **Onzeker.** Of opgenomen beweging (C) met dit MakeHuman-rig zonder veel opschonen werkt, heb ik niet getest.

## 6. Productieplan

**Volgorde.** Zie de prioriteitenlijst in KWALITEITSMATRIX-V41.md. Eerst de fiche laten nakijken, dan pas animeren: een animatie van een verkeerd gedoseerde of verkeerd uitgelegde oefening is duurder om te herstellen dan een tekst.

**Per video:**
1. Uitvoering en camerahoek vastleggen in de fiche (begin, eind en de cue die zichtbaar moet zijn).
2. Pose-script, drie stilstaande proefbeelden (ongeveer 10 s renderen), beoordelen op anatomie en zichtbaarheid van de cue.
3. Volledige render (25–35 min), sleutelbeelden beoordelen, coderen naar mp4 en webm, poster.
4. Projectie van de belangrijkste gewrichten voor de pijl (`--proj`, 5 s).
5. Hints en tijden invoeren in `video4.js`, controleren in de speler op 320, 390 en 430 breed.
6. Op de iPhone bekijken via de acceptatiepagina.

**Tijd.** Ongeveer 1,5–3 uur per oefening inclusief een correctieronde; de render zelf loopt op de achtergrond. Voor de top 20: ongeveer 30–60 uur werk. Dat is een schatting; WGS liet zien dat een moeilijke beweging drie rondes kan kosten.

**Grootte en laden.**
- Gemiddeld ongeveer 100 kB per video per formaat. Voor alle 85 oefeningen met beide formaten en een poster komt dat op ongeveer 18 MB.
- Dat is te veel om alles vooraf in de cache te zetten. Voorstel:
  - de service worker cachet bij installatie alleen de posters (ongeveer 1,7 MB);
  - video's van favorieten en van routines die deze week in je plan staan, worden op de achtergrond gecachet;
  - de rest pas bij de eerste keer afspelen.
- Zonder verbinding en zonder cache: 2D-figuur met de melding "De video laadt niet". Dat is nu al zo.

**Formaten.**
- mp4 (H.264) is voor de iPhone.
- webm (VP9) is voor browsers zonder H.264. WebKitGTK op Linux koos bij de test hier webm.
- Of iOS de webm ooit kiest, maakt niet uit: mp4 staat eerst. Ik ben er niet zeker van vanaf welke iOS-versie VP9 in webm wordt ondersteund; dat moet je controleren als je webm wilt schrappen.

**Onderhoud.**
- Alle scripts staan als tekst in de repository (pose-scripts, `mhfig.py`, `proj.py`), de renders niet. Een wijziging in het model of de kleding betekent alles opnieuw renderen: ongeveer 45 uur rekentijd voor 85 oefeningen op deze machine, maar zonder handwerk.
- Versie in de bestandsnaam (`anklerock.v2.mp4`) zodat de cache niet de oude toont.

**Licentie.** MakeHuman-basismodellen en de standaardassets zijn CC0. Dat heb ik in de eerste ronde nagezocht, en de keuze voor alleen CC0-assets is daarop gebaseerd. Controleer bij nieuwe assets (haar, kleding) per asset de licentie; niet alles in de MakeHuman-community is CC0.
