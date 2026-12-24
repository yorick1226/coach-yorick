# Acceptatieplan iPhone en PWA, V4.3

Wat hier staat, kan ik niet zelf testen. Ik heb geen iPhone, en WebKitGTK op Linux is niet hetzelfde als Safari op iOS. De automatische tests draaien in Chromium en, voor een deel, in WebKitGTK. Dit plan is voor jou, op je eigen telefoon. Reken op ongeveer 25 minuten.

**Voorbereiding**
- iPhone met de iOS-versie die je dagelijks gebruikt. Noteer de versie.
- Eén keer in Safari, en één keer vanaf het beginscherm (via Deel → Zet op beginscherm).
- Wifi aan. Voor ronde C zet je de vliegtuigmodus aan.
- Open `iphone-v43.html` uit de gepubliceerde versie, tik op "Start de automatische test", vink onderaan af wat je zelf ziet, en kopieer het resultaat naar mij.

## A · Automatisch (de testpagina)

| # | Controle | Goed als |
|---|---|---|
| A1 | Beginbeeld zonder afspelen | De regel zegt welke van de twee jouw iPhone doet. Allebei is goed; het vertelt alleen of de vaste beginafbeelding nodig is. |
| A2 | Zeven video's laden en spelen in de pagina | Alle zeven "goed", niet schermvullend |
| A3 | ½× vertraagd en terugspoelen naar het begin | Goed |
| A4 | Geluid, gesproken aanwijzing en scherm aan | Geluid hoorbaar; stem Nederlands of de melding dat die ontbreekt; wake lock goed (iOS 16.4 of nieuwer) |
| A5 | Tussenstand bewaren | Goed |
| A6 | Vergrendelen en terugkomen | Wordt groen na 5 s vergrendelen |

## B · Zelf beoordelen

| # | Stap | Goed als |
|---|---|---|
| B1 | Link "Mozart-scenario: Studio en aandachtspunt" | Kaart "Enkel links" toont de reden en de knop "Past vandaag niet". Tikken geeft uitleg en een alternatief, geen speler. |
| B2 | In hetzelfde scenario: Bibliotheek → Voor jou → Ontwikkelen | Kuit en achillespees staat onderaan met "Past vandaag niet" |
| B3 | Link "Directe link kuitroutine" | Geen speler, wel uitleg en een link naar de Studio |
| B4 | Speler ankle rocks openen (link "Enkel & kuit A"), niet op start tikken | De beginhouding is meteen zichtbaar. Geen zwart vlak, ook niet even. |
| B5 | Uitleg, start- en eindhouding (ankle rocks, daarna de heupbuiger in een cooldown) | Voeten en hielen volledig in beeld; de hand boven het hoofd niet afgesneden. Draai de telefoon liggend: nog steeds alles in beeld. |
| B6 | Een stap met herhalingen (Warming-up berg) | Bij de teller staat "begeleid" en "je beweging wordt niet gemeten" |
| B7 | Pauze, vergrendelen 20 s, terug | De tijd is doorgelopen of netjes gepauzeerd, niet versprongen |
| B8 | Pijn melden tijdens ankle rocks links | De volgende oefening voor het onderbeen begint niet vanzelf; je krijgt drie keuzes |
| B9 | Speler op het kleinste scherm (iPhone SE of mini, als je die hebt) | Startknop, naam en beeld passen zonder te scrollen |
| B10 | Bibliotheek → Oefeningen → filter Beeld = Video | Acht oefeningen met een foto als miniatuur; overal "niet beoordeeld" |

## C · Offline en PWA (pas na integratie zinvol)

Het prototype heeft geen eigen service worker. Wat hieronder staat, kan pas in de echte app, na integratiestap I-9.

| # | Stap | Goed als |
|---|---|---|
| C1 | App vanaf het beginscherm, één video online afspelen, dan vliegtuigmodus | Die video speelt offline |
| C2 | Een video die je nog nooit zag, offline | Terugval op 2D of de lichaamskaart, met een melding. Geen zwart vlak. |
| C3 | Een routine offline afronden | Registratie zichtbaar op Vandaag; na wifi gaat de synchronisatie gewoon door |

## Wat je stuurt

De gekopieerde tekst van de testpagina, plus bij elke "fout" of twijfel een schermafbeelding. Op basis daarvan pas ik het prototype aan. Pas als A en B goed zijn, vraag ik je om akkoord voor de eerste integratiestap.
