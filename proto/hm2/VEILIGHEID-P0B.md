# Veiligheid herstel en mobiliteit (P0b): definitief document

Versie 4.74.0, branch `claude/p0b-veiligheid`, 27 december 2026. Dit vervangt `P0B-VEILIGHEIDSREGELS-VOORSTEL.md`.

**Status**
- **Aan of uit:** gebouwd achter de vlag `S.settings.veilig2`, die standaard **uit** staat. Staat hij uit, dan blijven de huidige productieregels gelden (`VW.mag`, V1 4/10, de rugregels en `js/coach.js`).
- **Beoordeling:** geen enkele regel is professioneel beoordeeld. Alle formuleringen moeten nog door een huisarts of sportarts worden getoetst.
- **Activeren:** de vlag gaat pas aan na die beoordeling en jouw akkoord.
- **Update v4.76.0 (29 december 2026):** de vlag staat nu standaard aan. Yorick heeft op 29 december 2026 afgezien van een medische beoordeling. Bij een klacht adviseert de poort met de knop "Voelt goed, toch doen"; alleen alarmsignalen (URGENT) stoppen. De regels hieronder over BLOCK_LOCAL en NEED_INFO beschrijven nog de uitkomst van `evalueer`, maar de app laat je nu zelf kiezen. Zie `ONDERHOUD.md`, v4.76.0.

## 1. Bronnen: wat ik echt heb nagekeken

Ik heb in deze sessie alleen zoekresultaten en samenvattingen gezien, **geen volledige teksten**. Daarom claim ik nergens dat een bron volledig geverifieerd is.

| Bron | Gezien | Wat het steunt | Beperking |
|---|---|---|---|
| S1 JOSPT, midportion Achilles CPG, revisie 2024, doi 10.2519/jospt.2024.0302 (J Orthop Sports Phys Ther 54(12)) | Volledig gelezen op 29 dec 2026 (pdf van Yorick); zie REVIEW-ZORGVERLENER.md §3. Eerder: samenvatting via de uitgever ([orthopt.org](https://www.orthopt.org/content/s/achilles-pain-stiffness-and-muscle-power-deficits-midportion-achilles-tendinopathy-revision-2024)) en [APTA](https://www.apta.org/patient-care/evidence-based-practice-resources/cpgs/achilles-pain-stiffness-and-muscle-power-deficits-midportion-achilles-tendinopathy-revision-2024-cpg) | Bij midportion is belasten plus uitleg de kern; actief blijven binnen pijntolerantie | Alleen midportion (meer dan ca. 2 cm boven de aanhechting); niet over te zetten op insertioneel. Een behandelrichtlijn voor clinici, geen regel voor een app. |
| S4 Pringels e.a. 2025, BJSM 59:640–650, doi 10.1136/bjsports-2024-109138 | Volledig gelezen op 29 dec 2026 (pdf van Yorick); zie REVIEW-ZORGVERLENER.md §3. Eerder: samenvatting via de [BJSM-blog](https://blogs.bmj.com/bjsm/?p=11637) en de registratie [NCT05456620](https://clinicaltrials.gov/study/NCT05456620) | Bij chronische insertionele klachten deed een programma met minder compressie het beter (geen diepe dorsiflexie, geen kuitrek, hakverhoging) | Klein onderzoek: 42 patiënten met klachten langer dan 3 maanden. Niet over te zetten op acute klachten. |
| Trombose | Patiëntinformatie van de [Trombosestichting](https://www.trombosestichting.nl/wp-content/uploads/2023/05/Trombosestichting-brochure-2023.pdf) en [ziekenhuisfolders](https://www.catharinaziekenhuis.nl/files/Patient/Patientenfolders/_ScreensPages/Behandelingen/SEH-013-Trombosebeen_of_trombosearm.pdf) | Dik, pijnlijk, warm been: snel naar de huisarts. Plots benauwd of pijn bij ademen: 112. | De Thuisarts-pagina zelf heb ik niet kunnen lezen. |
| Lage rugpijn, alarmsignalen | [Thuisarts](https://www.thuisarts.nl/lage-rugpijn) (alleen de titel en een kort fragment) en andere Nederlandse sites | Niet kunnen plassen, ontlasting niet kunnen ophouden, gevoelloos rond zitvlak of liezen, plots krachtsverlies: direct bellen | De volledige Thuisarts- en NHG-tekst is niet gelezen. |
| S2, S3, S5–S14 | Niet nagekeken in deze sessie | — | Status: **niet geverifieerd**. |

**Ook nog te verifiëren** (de signalen hoofd, hitte en spier, nu met soort "voorstel"):
- hoofdletsel na een val;
- hitteklachten;
- ernstige spierklachten na inspanning (mogelijke rabdomyolyse).

Het zijn bekende alarmsignalen, maar ik heb er in deze sessie geen Nederlandse bron voor gelezen.

## 2. De regels

**Soorten regels:**
- **alarm:** medisch alarmsignaal;
- **product:** conservatieve productkeuze;
- **coach:** individuele coachregel.

**Validatiestatus**, van laag naar hoog:
- **voorstel:** bron nog niet nagekeken;
- **getest:** werkt technisch;
- **review open:** wacht op beoordeling door een zorgprofessional;
- **goedgekeurd.**

**Geen enkele regel is goedgekeurd.**

### A. Eén poort

| # | Regel | Soort | Code | Test | Status |
|---|---|---|---|---|---|
| A1 | Eén functie voor elke start. Gekoppeld: module (advies, handmatig, favoriet, bibliotheek, directe link), Vandaag (warming-up en cooldown), pijn tijdens een routine. | product | `VEILIG.evalueer` in `js/veilig.js`; `veiligPoort` in `js/veilig-ui.js`, aangeroepen in `play()` (`js/hm/hm-app.js`) en `rpStart()` (`js/views.js`) | I1, I7, I8 | getest |
| A1b | Ook gekoppeld: <ul><li>een losse oefening uit de bibliotheek, een favoriet of een alternatief (`data-ex`, via dezelfde `play()`);</li><li>hervatten na pauze of vergrendelen (`SP.resume`): alleen de stappen die nog komen;</li><li>herstel van een opgeslagen stand (`SP.herstel`).</li></ul> | product | `js/hm/speler3.js`, `veiligPoort(rt, bron, {vanaf, stil})` | I9, I10 | getest |
| A2 | Volgorde: URGENT > BLOCK_LOCAL > NEED_INFO > MODIFY > OPTIONAL | product | `zet()` in `evalueer` | node: I2 | getest |
| A3 | "Geen gemeld alarmsignaal is geen medische vrijgave." Niet bij een gemeld alarm. | product | `veiligToon` | screenshot 2 | getest |
| A4 | Een blokkade verdwijnt niet door middernacht, een update, herladen of een nieuwe week. Hij staat in `S.veilig.blok` zonder datumgrens. | product | `S.veilig` | I11 (browser: herladen en 9 dagen later) | getest |
| A5 | **Herbeoordeling.** Je legt vast wie het beoordeelde en wat er is afgesproken. Een acuut signaal (112, huisarts direct, zelfde dag) sluit alleen met "zorgverlener". De app zegt altijd "geen medische vrijgave". | product | `VEILIG.herbeoordeel` | node + browser | getest |
| A6 | Onderscheid tussen: <ul><li>acuut alarm (`SIG` met `globaal`);</li><li>gebiedsbeperking (`SIG` zonder `globaal`, of een melding);</li><li>ontbrekende info (NEED_INFO);</li><li>bekende klacht met behandelbeleid (`grenzen`).</li></ul> | product | `SIG`, `meld` | I3–I5 | getest |
| A7 | Readiness, Oura, Strava, het plan en progressie zijn geen invoer van de poort, dus ze kunnen een alarm niet overrulen. | product | de signatuur van `evalueer` | node "overrulen kan niet" | getest |

### B. Alarmsignalen

> **Bijgewerkt in v4.74.4 (29 december 2026), na een externe review.** De tabel hieronder is de oude versie. De geldende tekst, het zorgniveau en de bron per signaal staan in `REVIEW-ZORGVERLENER.md` §1 en in `SIG` in `js/veilig.js`. Die twee zijn dezelfde bron.
 (`SIG` in `js/veilig.js`)

**Zorgniveaus:**
- **112:** direct levensgevaar;
- **hap:** direct je huisarts, buiten kantoortijd de huisartsenpost;
- **dag:** vandaag nog beoordelen;
- **regulier:** afspraak bij huisarts, sportarts of fysio.

| # | Signaal (tekst in de app) | Zorg | Blokkeert | Soort / status |
|---|---|---|---|---|
| B1a | Nu pijn of druk op de borst, of ernstig benauwd | 112 | alles | alarm / review open |
| B1b | Flauwgevallen tijdens of vlak na inspanning | hap | alles | alarm / review open. Een eerdere flauwte buiten inspanning staat er bewust niet in. |
| B2a | Sinds kort niet kunnen plassen of je ontlasting niet ophouden, of geen gevoel rond zitvlak of liezen | hap | alles | alarm / review open. Gewone veranderingen in de ontlasting vallen er niet onder. |
| B2b | Plotseling minder kracht in een been of voet | hap | alles | alarm / review open |
| B3 | Onderbeen onverklaard dik, warm, rood of pijnlijk. Met benauwdheid: 112. | hap | alles, ook foamrollen en gun | alarm / review open |
| B4 | Knap of trap achter de enkel, of plots niet meer kunnen afzetten | dag | alles: geen rek, sprong of zelftest | alarm / review open |
| B5 | Gevallen of verdraaid en niet kunnen steunen, iets staat scheef of wordt snel dik | hap | alles | alarm / review open |
| B6 | Heet, dik gewricht met koorts of ziek | hap | alles | alarm / review open |
| B7 | Nieuwe plaatselijke botpijn (scheen, voet, heup of lies), erger bij lopen of springen | regulier | impact en belasting in dat gebied | alarm / review open |
| B8a | Nieuwe of toenemende tintelingen, uitstraling of doof gevoel | regulier | het gebied | alarm / review open. Plots krachtsverlies valt onder B2b. |
| B8b | Pijn in rust of 's nachts die aanhoudt | regulier | het gebied | alarm / review open |
| B9 | Na een val of ongeluk op je hoofd: hoofdpijn, misselijk, suf of verward | hap | alles | **voorstel**, bron te verifiëren |
| B10 | Na inspanning in de warmte: verward, flauw, niet goed aanspreekbaar | 112 | alles | **voorstel** |
| B11 | Na zware inspanning: hele donkere urine en ongewoon hevige spierpijn of zwakte | hap | alles | **voorstel** |
| B12 | Koorts of griepachtig ziek | — | alles (geen training) | product / voorstel |

Ontbreekt een alarmsignaal, dan is dat geen vrijgave (A3).

### C. Pijn en belastbaarheid

De pijnscore beslist nooit alleen. Mee tellen: nieuw of bekend, plek, aard, verloop, functie en de grenzen van een behandelaar. Alle cijfergrenzen hieronder zijn productkeuzes.

**Belast** betekent een oefening met kracht, impact of een eindstand onder belasting (`b` of `i` in `EX`). **Licht** is rustige mobiliteit (`l`).

| # | Regel | Test |
|---|---|---|
| C1 | Scherp, op het bot of minder functie: alles in dat gebied stopt, ongeacht het cijfer | node |
| C2 | Nieuwe klacht, ook bij 1/10: belast in dat gebied geblokkeerd; licht alleen "als het niets oproept" | I3 |
| C3 | Bekende stabiele klacht 0–2: let op hoe het reageert; geen blokkade | I4 |
| C4 | Bekend 3–4: alleen met vastgelegde grenzen van een behandelaar (aangepast); zonder grenzen is belast geblokkeerd | node |
| C5 | Vanaf 5: belast geblokkeerd | node |
| C6 | Gewone spierpijn: licht mag; belast niet bij minder functie | I6 |
| C7 | Geen score is onbekend, nooit 0 → eerst een vraag | I5 |
| C8 | Klacht wordt erger: belast geblokkeerd, ook bij een lage score | I13 |
| C9 | Nieuw of bekend onbekend (bijv. alleen uit de ochtendcheck) → eerst een vraag | I15 |
| C10 | `Anders` blijft `Anders`; de app vraagt waar | node |

**Tegenstrijdigheden met bestaande regels.** Bij een vlag die aan staat:

| Plek | Nu | Met P0b | Voorstel (apart te beslissen) |
|---|---|---|---|
| `js/coach.js:59` | pijn ≥ 4 = rode dag | ongewijzigd | Coach blijft leidend voor de training. De poort gaat alleen over routines. Het verschil: bij 1–3 kan de poort strenger zijn dan Coach. |
| V1 in `js/hm/data3.js` (kaart Herstel vandaag) | pijn ≥ 4: geen extra routine | ongewijzigd; de poort beslist bij de start | Bij een vlag die aan staat V1 laten vervallen ten gunste van de poort, zodat de kaart en de start hetzelfde zeggen. |
| Rugbanner `js/views.js:210` | onderrug ≥ 4: rug & core A (McGill) | ongewijzigd | E1 raakt deze tekst; aanpassen na jouw akkoord. |

**Afgestemd in v4.74.2 (K1–K5, goedgekeurd op 29 december 2026), zie `VOORSTEL-AFSTEMMING-PIJNREGELS.md`.** V1 en Coach blijven gelden; met de vlag aan komt de poort erbovenop.

### D. Achillespees

| # | Regel | Bron | Test |
|---|---|---|---|
| D1 | Hiel (insertie), onbekend of acuut: geen rek, diepe of gewogen enkelbuiging, heel-drop of sprongen. Midden zonder vastgelegde grenzen: idem. Midden met grenzen: volgens de behandelaar. | S4 (insertie, chronisch) en S1 (midportion), alleen als principe | I12 |
| D2 | Pijn in de kuit is geen achillesklacht | product | node |
| D3 | Geen vervangend schema; de app verwijst naar een behandelaar | S1, S2 | — |
| D3b | `calfslow` splitsen in "calf raise – vloer" en "eccentric heel drop – trede" | §2.4 van de opdracht | **open (P1)**; vraagt een wijziging in `plan.json` |

### E. Rug, zenuw en comfort

| # | Regel | Code | Status |
|---|---|---|---|
| E1 | Prone press-up is "alleen op advies van een behandelaar" (`t` in `EX`); de poort blokkeert hem altijd | `EX.pressup` | getest. Uit de routine halen (`plan.json`) wacht op jouw akkoord op de rugregels. |
| E2 | Hamstring flossing is therapeutisch (`t`) | `EX.floss` | getest; uit de routine halen is P1 |
| E3 | Foamrollen en gun zijn comfort (`c`). Niet op een nieuwe of gezwollen plek, niet bij trombose. Geen claims over herstel of genezing. | `profiel()` | getest |

### F. Progressie

| # | Regel | Code | Status |
|---|---|---|---|
| F1 | Een voorstel alleen bij: <ul><li>geen open blokkade of klacht;</li><li>minstens 2 vergelijkbare uitvoeringen;</li><li>ruime reserve;</li><li>een bekende reactie de ochtend erna, die niet slechter is;</li><li>geen taper.</li></ul> Hooguit één ding. De app past nooit zelf aan. De app meet geen uitvoering of bewegingskwaliteit. | `VEILIG.progressie`, `veiligProgVraag` (`js/veilig-ui.js`), `rpFinish` (`js/views.js`) | **gekoppeld in v4.74.3.** Met de vlag aan stelt de app eerst twee vragen (reserve en de ochtend erna). De stap blijft +10 s, zoals goedgekeurd in B4b; de "5 s" uit de tekst van F1 is niet doorgevoerd, omdat dat de dosis zou wijzigen. Getest. |

### G. Gegevens en privacy

| # | Wat | Status |
|---|---|---|
| G1 | **Nieuwe velden per melding:** <ul><li>plek;</li><li>nieuw of bekend;</li><li>score (leeg = onbekend);</li><li>soort;</li><li>aard;</li><li>verloop;</li><li>achillesplek;</li><li>functie;</li><li>zwelling;</li><li>grenzen van de behandelaar;</li><li>signalen;</li><li>tijdstip.</li></ul> Geen andere persoonsgegevens. | gebouwd |
| G2 | **Opslag:** in `localStorage` (`yorick-coach` → `veilig`), dus in de gewone back-up naar je Sheet. | **nog te controleren door jou:** wie toegang heeft tot de Sheet. De Sheet is niet versleuteld; de back-upcode wel. |
| G3 | Niet in de repo: de tests gebruiken alleen nepmeldingen. Niet naar een taalmodel: er is geen export gekoppeld. | getest (I17: in de opslag) |
| G4 | Een melding wissen kan alleen via "klacht is over" (met reden). Volledig wissen kan nog niet. | open |

### H. Gebruik

- Geen vragenlijst bij elke routine. Het formulier opent alleen als je zelf meldt, of als de poort een vraag heeft.
- Bij een alarm: één kaart met wie je belt. Bij 112 staat er een belknop.
- Screenshots: `tests/out/p0b/`.

## 3. Acceptatietests (jouw lijst I1–I18)

| # | Test | Waar | Resultaat |
|---|---|---|---|
| 1 | Ernstig alarm | node + browser | ✓ |
| 2 | Meerdere alarmen | node | ✓ (het dringendste niveau wint) |
| 3 | Nieuwe klacht score 1 | node | ✓ |
| 4 | Bekende stabiele klacht | node | ✓ |
| 5 | Score ontbreekt | node | ✓ |
| 6 | Gewone spierpijn | node | ✓ |
| 7 | Nieuwe klacht tijdens een routine | browser | ✓ (speler pauzeert) |
| 8 | Directe link | browser | ✓ |
| 9 | Favoriet of alternatief | browser | ✓ (losse oefening via `data-ex`) |
| 10 | Hervatten na vergrendelen | browser | ✓ (speler blijft gepauzeerd; herstel van een opgeslagen stand ook geblokkeerd; zonder klacht hervat hij gewoon). Een echte vergrendeling op een iPhone heb ik niet getest. |
| 11 | Herladen, update, datumovergang | browser | ✓ |
| 12 | Achilles nieuw of onbekend | node | ✓ |
| 13 | Erger de ochtend erna | node | ✓ |
| 14 | Strava of Oura ontbreekt | node | ✓ (zijn geen invoer) |
| 15 | Tegenstrijdige onderdelen | browser | ✓ ochtendcheck, Coach, Herstel vandaag en de rugkaart (K1–K5) |
| 16 | Progressie zonder bewijs | node | ✓ |
| 17 | Back-up en herstel | browser | opslag ✓; terugzetten uit de Sheet niet getest |
| 18 | Offline | sw.js | bestanden staan in de cache-lijst; offline niet apart getest |

## 4. Wat jij nog moet doen of beslissen

1. Laat B1–B12, C en D1 toetsen door een huisarts of sportarts. Pas daarna kan de vlag aan.
2. Beslis apart:
   - V1 vervalt bij een vlag die aan staat;
   - Coach blijft zoals het is;
   - de tekst van de rugbanner;
   - prone press-up en flossing uit `plan.json` halen.
3. Controleer wie toegang heeft tot je Google Sheet (G2).
