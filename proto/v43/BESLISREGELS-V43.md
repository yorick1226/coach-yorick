# Beslisregels V4.3: goedgekeurd op 24 december 2026

Stand 24 december 2026. Alles hieronder werkt alleen in het prototype (`proto/v43`). De productie-app, `plan.json`, de coachlogica in `js/`, de Google Sheet en de synchronisatie zijn niet veranderd.

**Eerst dit:** je vroeg om "overal dezelfde goedgekeurde beslisregels". Er zijn nog geen goedgekeurde regels. De regels uit V4.2.1 (VW, Q1, K1, K1t, K2, C1, P5, A1, V3, V4, D1, W1) en de besluiten B1 tot en met B5 wachten nog op je antwoord. V4.3 gebruikt ze nu wel overal op dezelfde manier, maar het blijven voorstellen. Hieronder staan alleen de regels die in V4.3 nieuw zijn of zijn aangevuld. Antwoord per code met *akkoord*, *aanpassen*, *afwijzen* of *bespreken*.

## De fout die je zag

In het scenario "Mozart-blok: dag na een lange bergtraining" (morgen 28 km met heuvels) raadde Vandaag alleen comfort aan. Studio → Aandachtspunt startte toch de kuit- en achillespeesroutine, zonder waarschuwing. Er waren drie oorzaken:

1. Alleen Vandaag vroeg de voorwaarden op. De focuskaart, favorieten, recent, de lichaamskaart, de bibliotheek, de eigen routine, "oefenen" en directe links naar `speler.html` startten zonder controle. De focuskaart gaf alleen een tekstwaarschuwing.
2. De kuitroutine was op de dag ná een lange of bergtraining niet uitgesloten. K1 sloot alleen "kracht onderlichaam" en "zwaar" uit.
3. Losse belastende oefeningen vielen buiten elke regel: de langzame calf raise, de excentrische calf drop, tibialis raises en de Nordic. Ook routines die ze bevatten maar "mobiliteit" heten, zoals Enkel & kuit A en C, vielen erbuiten.

## Jouw besluiten van 24 december 2026

Je antwoord: "b1 a b2 a b3 a b4 B b5 b b6 A b7 A b8 A". Daarmee zijn de regels VW, Q1, K1, K1t, C1, P5, A1, V3, V4, D1, W1, V5, V5k, K1g en V5h goedgekeurd, met deze aanpassingen:

| # | Besluit | Wat er in het prototype veranderde | Getest |
|---|---|---|---|
| B1 a | Mobiliteit mag de dag vóór kwaliteit, zoals productie. De kuitroutine niet. | **K2 vervalt.** `MOB_*` blokkeert alleen nog de dag vóór een lange training of wedstrijd, en vlak vóór een lange training. | v43: B1a |
| B2 a | Kwaliteit = `isQuality` | Was al zo. | regels3, vw421 |
| B3 a | Pijnblokkade per gebied, indeling voorlopig | De tekst in de speler zegt nu "goedgekeurd, indeling voorlopig tot een fysio ernaar kijkt". | reg4_basis, v421 |
| B4 b | Na 6 keer eerst vragen of de houdtijd 10 s langer mag | Het prototype verlengt niets automatisch, dus hier verandert niets. Dit is een wijziging in productie (`mobLevel`) en komt in de integratie. | n.v.t. |
| B5 b | Taper voor kuitbelasting: één week | Kuitbelasting (`KUIT_NA` en elke routine met kracht of belastbaarheid) stopt 7 dagen vóór de A-wedstrijd. Mobiliteit (`MOB_*`) ook: op je aanvullende antwoord ("een week is prima"). | v43: B5b |
| B6 a | Hard voor kracht en belastbaarheid, waarschuwing voor mobiliteit | Was al zo. | v43 |
| B7 a | Kuitbelasting uit de drie routines | Uit Enkel & kuit A: langzame kuitheffen. Tibialis raises blijft erin (zie hieronder). Uit C: kuitdrop. Uit Onderhoud drukke week: excentrische kuitheffen. In `besluiten43.js`. | v43: B7a |
| B8 a | Klassen voorlopig gebruiken, vóór integratie laten nakijken | Status in `VW` zegt "klassen voorlopig tot fysio-controle". | v43 |

**Aanvullend op 24 december:**
- Taper voor mobiliteit: één week, net als kuitbelasting.
- Tibialis raises: klasse van kracht naar stabiliteit, en terug in Enkel & kuit A. (Ik schreef eerst dat hij in de klasse belastbaarheid zat; dat was fout, het was kracht.)
- **Onderhoud, rustige week** houdt de excentrische kuitheffen. Die routine blijft daardoor op de meeste dagen geblokt; dat is zo bedoeld.

## Nieuw en aangevuld

| Code | Soort | Regel | Wat het doet | Bron of keuze | Onzeker |
|---|---|---|---|---|---|
| **V5** | nieuw | Eén startpoort met drie standen | Elke ingang vraagt `VW.startStatus` om een stand. **Aanbevolen**: Vandaag stelt de routine voor. **Zelf gekozen**: past vandaag, en jij kiest hem. Stelt de module hem niet voor (bijvoorbeeld mobiliteit de dag vóór kwaliteit), dan staat de reden erbij en mag je toch starten. **Past vandaag niet**: geen startknop, alleen de reden en een alternatief. Ook "oefenen", hervatten en directe links gaan door de poort. De warming-up uit je plan blijft vrij (`bron: plan`). | Coachkeuze | Of "past vandaag niet" echt hard moet zijn, of een bewuste "toch starten" met bevestiging moet krijgen, beslis jij (besluit B6). |
| **V5k** | nieuw | Belastingsklasse per oefening | Elke oefening krijgt één klasse: bewegingsbereik, stabiliteit, spierkracht, belastbaarheid (pees en excentrisch), voorbereiding of subjectief herstel. Alleen **spierkracht** en **belastbaarheid** gelden als trainingsprikkel met hersteltijd. Een routine met zo'n oefening erin, of een losse oefening van die klasse, krijgt dezelfde harde voorwaarden als de kuitroutine. | De indeling is een coachkeuze. Dat zware langzame en excentrische kuitbelasting een prikkel is waar het lichaam van moet herstellen, volgt uit het peesonderzoek (Alfredson 1998, Beyer 2015). Dat die prikkel niet vlak vóór een lange duurloop moet vallen, is een coachkeuze. | De grens tussen "stabiliteit" en "spierkracht" is grof. Een side plank van 60 s is voor de één stabiliteit en voor de ander kracht. |
| **K1g** | aanvulling op K1 | Kuit: de dag ná | Ook niet de dag na een lange training (≥ 18 km, ≥ 90 min lopen, ≥ 120 min fietsen) of ≥ 600 hm. | Coachkeuze, in lijn met D1 uit V4.2 ("geen extra excentrische belasting na een zware dag") | Zelfde drempels als K1, dus zelfde onzekerheid. |
| **V5h** | gewijzigd gedrag | Hervatten | Een onderbroken routine hervatten gaat ook door de poort. De dag kan veranderd zijn sinds je stopte, bijvoorbeeld door een pijnmelding of een nieuwe ochtendcheck. | Coachkeuze | Nee |

## Wat V5 in het Mozart-scenario doet (getest)

| Ingang | V4.2.1 | V4.3 |
|---|---|---|
| Vandaag | geen kuitroutine | geen kuitroutine; het comfortblok "Na de duurloop" start |
| Studio, aandachtspunt | startte de kuitroutine | "Past vandaag niet": lang, bergtraining, morgen lang |
| Favoriet en recent | startte | kaart zegt "past vandaag niet", geen startknop |
| Lichaamskaart (kuit links) | startte | zelfde status |
| Bibliotheek, routines en "Voor jou" | startte | zelfde status; geblokte routines staan onderaan |
| Losse oefening (calf raise op trede) | startte | geblokt; bird dog en cat-cow starten gewoon |
| Eigen routine met calf raise | startte | geblokt; zonder calf raise start hij |
| Enkel & kuit A (bevat calf raise en tibialis raise) | startte als mobiliteit | geblokt |
| Directe link `speler.html?r=KUIT_NA` | startte | uitleg en een link terug naar de Studio |
| Warming-up uit je plan | startte | startte (vrij) |

In alle 22 scenario's geldt: wat Vandaag aanbeveelt, is nooit geblokt, en wat geblokt is, heeft nergens een startknop. Dat controleert `tests/v43.js`.

## Bevindingen die een besluit vragen

- **Enkel & kuit A en C** heten mobiliteit, maar bevatten een belastbaarheidsoefening (calf raise, tibialis raise of calf drop). V4.3 behandelt ze als belastend. Twee opties: de belastende oefening eruit halen (dan blijft het echte mobiliteit), of de routine onder "belastbaarheid" zetten. Mijn voorkeur is eruit halen, zodat er één plek is voor kuitbelasting: KUIT_NA.
- **ONDH_DRUK** ("onderhoud in een drukke week") bevat een excentrische kuitoefening en is daardoor op veel dagen geblokt. Dat past slecht bij de naam. Hetzelfde voorstel: eruit halen.
- **Productie, ter informatie (niet aangeraakt):** `chooseMob` in `js/views.js` geeft enkel en kuit juist extra gewicht op de dag vóór of van kwaliteit. Dat botst met K1, K2 en V5 (zie besluit B1 uit V4.2.1).

## Besluiten die ik van je nodig heb

| Code | Vraag | Mijn voorstel |
|---|---|---|
| B1–B5 | Openstaand uit V4.2.1 (productie `chooseMob` tegenover K2, isQuality, drempels, pijngebieden, taper) | zie BESLISREGELS-V421.md |
| **B6** | Moet "Past vandaag niet" hard zijn, of mag je met een extra bevestiging toch starten? | Hard voor belastbaarheid en kracht. Voor gewone mobiliteit staat er nu al een zachte waarschuwing en mag starten. |
| **B7** | Enkel & kuit A en C en ONDH_DRUK: belastende oefening eruit, of de routine omdopen naar belastbaarheid? | Eruit |
| **B8** | Klopt de klasse-indeling (zie tabel in RAPPORT-V4.3.md, onderdeel 5)? Vooral side plank, Copenhagen en Nordic. | Laten nakijken door een fysio of trainer vóór integratie |
