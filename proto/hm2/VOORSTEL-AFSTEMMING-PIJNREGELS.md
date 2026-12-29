# Voorstel: pijnregels in de app op één lijn met de veiligheidspoort

29 december 2026. **Status: door Yorick goedgekeurd op 29 december 2026 en gebouwd in v4.74.2.** Alles geldt alleen als de vlag `veilig2` aan staat, behalve de tekstfout "/8" → "/10". Met de vlag uit blijft alles zoals het is.

## Uitgangspunt

**De strengste regel wint.** De poort mag een bestaande regel alleen strenger maken, nooit losser. Geen enkele bestaande grens gaat omlaag of omhoog.

Een tweede principe: **Coach gaat over de training, de poort over routines**. Dat blijft zo, met één uitzondering: een open alarmsignaal (K2).

## Waar pijn nu een beslissing stuurt

| # | Plek | Regel nu | Botst met de poort? |
|---|---|---|---|
| 1 | `advice()` in `js/core.js:641` (ochtendcheck) | pijn ≥ 4 → rode dag | **Ja, ernstig.** Een gemeld alarmsignaal (bijv. trombose) kent de ochtendcheck niet. Hij kan dus "plan uitvoeren zoals geschreven" zeggen terwijl de poort zegt: bel je huisarts. |
| 2 | V1 in `js/hm/data3.js:114` (kaart Herstel vandaag) | pijn ≥ 4 → geen extra routine | **Ja.** Bij een nieuwe klacht van 1–3 raadt de kaart een routine aan die de poort daarna blokkeert. |
| 3 | Rugkaart en -banner in `js/views.js:186` en `:210` | onderrug ≥ 4 → rug & core A (McGill) | **Ja.** Raadt een routine aan die de poort kan blokkeren. Er staat ook "/8" terwijl de schaal 0–10 is; dat lijkt een tekstfout. |
| 4 | Wisselknop RDL/squat in `js/views.js:58` | onderrug ≥ 4 → banner "rugvriendelijk wisselen" | Nee: wordt hooguit vaker nuttig. |
| 5 | Als-dan in Coach, `js/coach.js:59` | pijn ≥ 4 → regel "stoppen of omzetten" gemarkeerd | Klein: een alarmsignaal komt daar niet in voor. |
| 6 | Weekoverzicht in `js/dash.js:59` | pijn ≥ 4 → herstel "let op" | Nee, alleen een signaal. |
| 7 | Weeksignaal in `js/core.js:839` | pijn ≥ 3 op 2 dagen → signaal | Nee, alleen een signaal. |

## Het voorstel, per punt

| Code | Wat verandert (alleen met de vlag aan) | Soort | Raakt |
|---|---|---|---|
| **K1** | De kaart Herstel vandaag vraagt de poort om een oordeel over de routine die hij wil aanraden. Zegt de poort nee, dan toont de kaart de reden van de poort en raadt hij die routine niet aan. **V1 (≥ 4) blijft** als extra, strengere regel. | product | `hmAdvies` in de module (`data3.js`) |
| **K2** | Een open **alarmsignaal** maakt de ochtendcheck rood: "Niet trainen. Volg het zorgadvies bij je melding." Dit gebeurt bovenop de bestaande regels, ook als readiness en slaap goed zijn. | **coachregel**: wijzigt het advies over de training | `advice()` in `js/core.js` |
| **K3** | Een open **gebiedsblokkade** (bijv. botpijn of achilles) geeft in de ochtendcheck een regel "niet belasten op: onderbeen", zonder de kleur te veranderen. | coachregel (alleen informatie) | `advice()` |
| **K4** | De rugkaart en de rugbanner vragen de poort ook. Blokkeert die de rugroutine, dan toont de kaart de reden in plaats van de startknop. De tekstfout "/8" wordt "/10". | product en tekst | `v6RugCard` en de banner in `js/views.js` |
| **K5** | In Coach komt een alarmsignaal in de als-dan-regel "stoppen of omzetten" te staan. | coachregel (alleen tekst) | `js/coach.js:59` |
| — | Punten 4, 6 en 7 blijven zoals ze zijn. | — | — |

## Wat ik bewust niet voorstel

- **Een nieuwe klacht van 1–3 laat de trainingsdag ongemoeid.** De poort blokkeert alleen de belastende routine-oefeningen in dat gebied. Een run gaat dus wel door, ook bij een nieuwe achillesklacht van 2/10.
  - Dat is een gat. Of de training bij zo'n klacht ook moet worden aangepast, is een medische en trainingsinhoudelijke keuze die ik niet zelf maak.
  - Zie open vraag O1.
- **Geen grens gaat omlaag.** De ochtendcheck blijft rood bij ≥ 4, ook voor een bekende, stabiele klacht waarvoor een behandelaar grenzen heeft afgesproken. Losser maken vraagt eerst een professioneel oordeel.

## Open vragen

- **O1.** Moet een nieuwe of onbekende klacht in het onderbeen (score 1–3) de loopdag oranje maken in de ochtendcheck? Mijn advies: laat dit meenemen in de professionele review, niet nu beslissen.
- **O2.** Is "/8" in de rugtekst inderdaad een tekstfout, en geen bewust gekozen andere schaal? Ik ga ervan uit dat het een fout is, omdat de app overal 0–10 vraagt. Controleer dit.

## Testen (als je akkoord geeft)

- Vlag uit: ochtendcheck, Coach, Herstel vandaag en de rugkaart geven exact hetzelfde als nu (bestaande tests plus een vergelijkingstest).
- Vlag aan, trombose gemeld, readiness 90 → ochtendcheck rood met de zorgregel (K2).
- Vlag aan, nieuwe kuitklacht 2/10 → de kaart Herstel vandaag raadt geen kuitroutine aan, en toont de reden (K1).
- Vlag aan, botpijn scheen → de ochtendcheck noemt het gebied, de kleur blijft gelijk (K3).
- Vlag aan, onderrug nieuw 5/10 → de rugkaart toont de reden in plaats van de startknop (K4).
