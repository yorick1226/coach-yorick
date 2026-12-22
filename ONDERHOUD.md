# ONDERHOUD — regels voor elke wijziging

Deze regels gelden voor elke release, ook kleine. Ze beschermen de data op de telefoon.

## Harde regels

1. **Opslagsleutel nooit wijzigen.** `KEY = 'yorick-coach'` in `js/core.js`. Een nieuwe sleutel = lege app.
2. **Oefeningcodes nooit wijzigen of hergebruiken.** Codes (`BP`, `SQ`, `RDL`, …) staan in `plan.json → exercises`. Hernoemen mag alleen via het veld `n` (weergavenaam). Een nieuwe oefening krijgt een nieuwe code. Een code die niet meer gebruikt wordt, blijft in de lijst staan.
3. **Sessie-id's zijn datum + letter** (`2026-11-17-a`) en worden nooit hergebruikt voor een andere sessie. Data hangt aan id's en datums, nooit aan posities in een lijst.
4. **Check-invragen van een lopende of afgesloten week niet aanpassen.** Elke check-in bewaart zijn vragensetversie (`qv`). Een bestaande versie in `QSETS` wordt nooit bewerkt. Voor wijzigingen voeg je een nieuwe versie toe en hoog je `QV_CURRENT` op. Dat doe je alleen op een maandag, voordat er iets voor die week is ingevuld.
5. **Cachenummer ophogen bij elke release.** `const CACHE = 'coach-vN'` in `sw.js` bij elke wijziging van app-bestanden of `plan.json`; `APP_VERSION` in `js/core.js` bij codewijzigingen. Zet bij een nieuwe `APP_VERSION` ook `?v=<versie>` achter alle `js/` en `css/` in `index.html` (de test controleert dat); anders blijft de telefoon oude scripts uit de browsercache laden. Wijzig je het plan, hoog dan ook `updated` (of `version`) bovenin `plan.json` op, anders verschijnt de banner "Plan bijgewerkt" niet.
6. **`migrate()` alleen uitbreiden**: velden toevoegen met een standaardwaarde, nooit velden verwijderen of hernoemen. Onbekende velden blijven bewaard.
7. **Geen gezondheidsdetails in `plan.json` of `strava.json`.** De repo en de site zijn openbaar. Strava-namen/omschrijvingen met persoonlijke info weglaten. Hartslag (`hr`, `dec`, HF per ronde) staat sinds v4.8 alleen verzegeld in `strava.json` (zie *Hartslag versleuteld*); de releasetest faalt op leesbare hartslag.
8. **Test-selectors stabiel houden.** De regressietest vult de *vorige* versie in met: `data-tab`, `data-done`, `data-min`, `data-note`, `data-logger`, `data-kg`, `data-rep`/`data-r`, `data-cardio`, `#c_km #c_time #c_hr #c_save`, `data-rpe`, `data-ck`/`data-cv`/`data-cvs`, `data-ct`, `#s_ftp #s_save`. Deze nooit hernoemen. Sinds v2.1 staan invulvelden achter `data-open` ("Details & invullen"); de test klapt die zelf uit.
9. **Alternatieven:** per sessie kan het plan `"alts": ["…"]` meegeven; anders gelden de standaardalternatieven per type in `altOptions()`. Gekozen alternatief staat in `done[sid].alt`.
10. **Eigen oefeningen** krijgen in de app een code `U_<base36-tijd>` (in `custom`). Plancodes beginnen nooit met `U_`. Toegevoegde oefeningen staan in `extra[sid]`, overgeslagen oefeningen in `exskip['sid|code']`. Wil de coach een eigen oefening opnemen in het plan, dan krijgt die een nieuwe plancode; de `U_`-historie blijft los staan.
11. **Neven-sleutel** `yorick-coach.undo` bevat alleen de stand vóór het laatste herstel. Geen andere sleutels toevoegen.

## Weekritme (zondag)

**Yorick, in de app:**
1. Elke ochtend: *Vandaag → Ochtendcheck* (Oura Readiness + Slaap, benen, pijn).
2. Na elke sessie: RPE tikken; kracht via de Logger (kg × reps, RIR).
3. Zondag: *Check-in* invullen, inclusief **Beschikbaarheid volgende week** (per dag Niet / 1× / 2× / Alleen ochtend / Alleen avond / Lang + max. minuten), dan **Kopieer zondag-export** → plakken in de chat.

**Coach:**
1. Strava ophalen (Strava-connector): activiteiten van de afgelopen week, plus details (HF, ronden) van kwaliteitssessies.
2. `strava.json` bijwerken (formaat hieronder) met `tools/strava_build.py`; dat verzegelt de hartslag zelf. Voeg je met de hand HF, HF-drift of ronden-HF toe, draai daarna `python3 tools/strava_seal.py`. `updated` = datum van ophalen.
3. Evalueren: gepland vs. Strava vs. export; Oura-trend; pijntjes; beschikbaarheid.
4. Volgende week in `plan.json` uitwerken → `status: "definitief"`; `updated` ophogen (dan ziet de app "Plan bijgewerkt"). Sessies krijgen `km`/`hm`/`min` waar zinvol; week krijgt `vert` (doel hoogtemeters).
5. `python3 tools/build_ics.py` → `python3 tests/run_tests.py --prev <vorige commit>` → push → live check.

Toekomstige weken blijven `concept`. Komt er geen update, dan opent de app gewoon de conceptweek met een gele banner.

## strava.json (v2.4)

Bouwen/bijwerken met `tools/strava_build.py <connector-lijst.json …> [--hr id=bpm …] [--best best.json]`. Bestaande `hr`/`laps` blijven behouden. Velden: `id, date, t, sport, name, km, sec (moving), el (elapsed, alleen als > 5% hoger), hm, hr, w, laps[{m,sec,hr}], race (bool), kind ('mobility'|'hyrox')`, plus `best` (Strava-beste prestaties per afstand). Zondag: lijst van de afgelopen week ophalen, HF + ronden van runs via `get_activity_performance`, best efforts bijwerken.

Plan-velden: `w.note` (coachnotitie bovenaan de week), sessie `tgt.pace = [snelst, langzaamst]` in s/km voor intervalbeoordeling op ronden.

## Hartslag versleuteld (v4.8)

De repo en site zijn openbaar, dus `hr`, `dec` en `laps[].hr` staan niet leesbaar in `strava.json`.
- `tools/strava_seal.py` verzegelt ze per activiteit in `x` (lijst met base64-stukken) en zet in `xk` welke velden erin zitten (`hr`, `dec`, `lhr` = HF per ronde in volgorde van `laps`). `xk` gebruik je om te zien of iets al bekend is (bijv. geen nieuwe HF-drift berekenen als `"dec"` in `xk` staat).
- Methode: ECIES (P-256 ECDH + HKDF-SHA256 + AES-256-GCM). De **publieke** sleutel staat in `tools/strava_pub.txt`; verzegelen vraagt geen geheim. De **privésleutel** (`YK1:…`) staat alleen in de app (*Meer → Instellingen → Sleutel hartslag*) en in Yoricks wachtwoordkluis. Nooit in de repo, een commit of een geplande taak.
- De app ontsleutelt bij het laden (`openStrava` in core.js, WebCrypto) en zet de velden terug op de activiteiten; de rest van de code ziet `a.hr`, `a.dec`, `l.hr` zoals voorheen. Zonder sleutel ontbreekt alleen hartslag.
- `python3 tools/strava_seal.py --check` faalt bij leesbare hartslag. Nieuwe sleutel: `--keygen` (oude verzegelde data is dan niet meer te openen; opnieuw ophalen uit Strava).
- Vóór v4.8 stond hartslag leesbaar in de repo; die staat nog in de git-geschiedenis.

## strava.json (formaat v2.0, `hr` en `laps[].hr` sinds v4.8 verzegeld)

```json
{"updated":"2026-11-11","source":"Strava (opgehaald door coach)","activities":[
  {"id":"20930811055","date":"2026-11-10","sport":"Run","name":"…","km":10.01,"sec":3021,"hm":18,"hr":133,
   "laps":[{"m":1000,"sec":322,"hr":131}]}
]}
```
`sport` = Strava `sport_type`. `sec` = moving time. `w` alleen bij fietsen. De app koppelt een activiteit aan een geplande sessie op **datum + sporttype** (run/race ↔ Run/TrailRun, bike ↔ Ride, strength ↔ WeightTraining, hyrox ↔ Workout/HIIT/WeightTraining). Niet-gekoppelde activiteiten verschijnen als "niet gepland". Handmatige duurlogs die aan een Strava-gekoppelde sessie hangen, tellen niet dubbel in de weekcijfers.

## Plan-velden die de app gebruikt (v2.3)

- `setTargets`: harde sets per spiergroep per week (doel), getoond in de weekcijfers. Basis: dosis-respons tot ≥ 10 sets/spiergroep/week (Schoenfeld e.a. 2017, meta-analyse); benen bewust lager vanwege loopbelasting. Per blok bijsturen.
- `races`: de eerstvolgende wedstrijd wordt bovenaan Vandaag afgeteld.
- `updated` + `version`: wijzigen = banner "Plan bijgewerkt".
- Belastingwaarschuwing (vuistregel, geen harde grens): weekkm > 120% van het gemiddelde van de 3 weken ervoor, langste loop > 125% van de langste in 4 weken, hoogtemeters > 150% van het weekmaximum van 4 weken.

## Oura

Er is (nov 2026) geen Oura-connector. Scores worden handmatig ingevuld in de ochtendcheck. Advieslogica (vuistregel, geen diagnose): tot 21 ochtendchecks vaste grenzen (pijn ≥ 4 of readiness < 60 → rood; readiness < 70, slaap < 60, benen ≤ 2 of ≥ 10 onder 7-daags gemiddelde → oranje). Daarna persoonlijke baseline over 60 dagen: < gemiddelde − 2 sd → rood, < gemiddelde − 1 sd → oranje (slaap: − 1,5 sd). Pijn per plek staat in `daily[d].pains` ({plek: 1–8}); `daily[d].pain` = maximum, voor compatibiliteit.

## Releasechecklist (verplicht vóór elke push)

```
python3 tools/build_ics.py
python3 tests/run_tests.py --prev <vorige-commit-of-tag>
```

De test doet het volgende:
1. Syntaxcheck (`node --check`) van alle JS die `index.html` laadt (inline en `js/*.js`), `sw.js`, en JSON-validatie van `plan.json` en `strava.json`.
2. Planchecks: unieke sessie-id's, alle gebruikte oefeningcodes bestaan, en geen bestaande code verdwenen ten opzichte van de vorige versie.
3. **Regressietest (Playwright), in Chromium én WebKit (Safari-engine):** start de *vorige* versie, vult data in, laadt de *nieuwe* versie op dezelfde origin en controleert dat alles er nog is. Daarna alle functies: ochtendcheck/advies, RPE, verplaatsen/overslaan, Strava-koppeling + ronden, komma-invoer, RIR, oefening wisselen, Hyrox-tijd, voeding, inzicht, beschikbaarheid, zondag-export, back-up/herstel/ongedaan maken, agenda-link.
4. Offline-check (service worker) en telefoon-screenshots (iPhone-formaat) in `tests/out/`.

Git-tags worden door de koppeling niet gepusht; gebruik commit-hashes voor `--prev`.

Faalt iets, dan wordt er niet gepusht.

## Google Sheet-koppeling (optioneel)

1. Maak een nieuwe Google Sheet aan en kies *Extensies → Apps Script*.
2. Plak `sync/Code.gs` en sla op.
3. Kies *Implementeren → Nieuwe implementatie → Web-app*. Uitvoeren als: **ik**. Toegang: **iedereen**.
4. Kopieer de `/exec`-URL naar de app via *Meer → Instellingen → Google Sheet web-app-URL*.

De app verstuurt met `no-cors` en kan het antwoord dus niet lezen. Daarom (v4.8, script v2): de app post met `?n=<nonce>`, het script onthoudt de laatste 40 verwerkte batches (scripteigenschap `ACKS`), en de app vraagt daarna `?ack=<nonce>`. Pas na bevestiging gaat de batch uit de wachtrij; anders opnieuw proberen na 5 minuten. Dubbel versturen kan geen kwaad door de upsert op `id`. Verwijderde items komen in de sheet met `"del":true`.
- `?ping=1` geeft `{v:2}`; de app controleert dat 1× per dag (`settings.sheetV`). Een oud script (v1) werkt nog, zonder bevestiging, met een melding in Meer om bij te werken.
- Meer toont "Laatst bevestigd door je Sheet" en een eventuele fout; Vandaag toont een waarschuwing als het oudste item in de wachtrij > 48 uur oud is.
- Na elke wijziging van `sync/Code.gs`: plakken in Apps Script en *Implementeren → Implementaties beheren → bewerken → Nieuwe versie* (de URL blijft gelijk).

Let op: iedereen met de URL kan naar je sheet schrijven. Deel de URL niet.

## Bestanden

| Bestand | Rol |
|---|---|
| `index.html` | Opmaak en laadvolgorde van de scripts |
| `css/app.css` | Stijl (palet in `:root`) |
| `js/core.js`, `views.js`, `insight.js`, `coach.js`, `checkin.js`, `app.js` | App-logica, in deze volgorde geladen (gedeelde globale scope) |
| `fonts/archivo.woff2` | Lettertype |
| `plan.json` | Plan, oefeningen, records-startwaarden |
| `sw.js` | Offline: netwerk eerst, cache als terugval |
| `manifest.webmanifest`, `*.png` | Beginscherm-app |
| `strava.json` | Uitgevoerde activiteiten, door de coach uit Strava gezet |
| `ics/<week>.ics`, `ics/all.ics` | Agenda per week en abonneerbare feed (gegenereerd) |
| `tools/build_ics.py` | ICS-generator |
| `tools/strava_seal.py`, `tools/strava_pub.txt` | Hartslag verzegelen; publieke sleutel |
| `tools/strava_build.py`, `tools/decoupling.py` | strava.json bouwen, HF-drift berekenen |
| `tests/run_tests.py` | Releasetest |
| `sync/Code.gs` | Google Apps Script voor de sheet en Oura |
| `.github/workflows/pages.yml` | Test en publicatie bij push naar `main` |


## v2.5 (nov 2026)
- **Opwarmsets**: `wu:true` op een set. Tellen niet mee in suggesties, ‘vorige keer’, records, volume en weekcijfers (helper `work(x)`). In de export voorafgegaan door `W`.
- **Lichaam** (`S.body`, kind `body` in de Sheet): weekmeting via Check-in, InBody via formulier of importcode `YB1:` + base64(JSON-array). Echte metingen staan NOOIT in de repo (regel 7); de importcode gaat via de chat.
- **Blokrapport**: Inzicht → blokken op basis van `phase` (deel vóór ` · `, zonder taper/deload). Kopieerbaar.
- **Herstel uit Google Sheet**: vereist `doGet` in sync/Code.gs (opnieuw implementeren als nieuwe versie). App vraagt bevestiging, bewaart vorige stand in de undo-sleutel, instellingen blijven lokaal.
- **Vandaag compact**: ingevulde ochtendcheck = één regel (`#dailysum`, knop `data-dailyedit`); pijnchips achter `data-painopen`; afgeronde sessies ingeklapt.
- Tests bevatten nu rekenkern-unittests (suggest, altKm, weekIdOf, parseTime, num, advice, easyFlag, matchScore, intervalEval).

## v2.7 routines (nov 2026)
- `plan.json` → `routines` {ID: {n, min, tag rug|mob|wu|cd|rec, note, items[{n, sets, sec|reps, side, rest, cue}]} of `of:[ID…]`}, `dailyRoutines` (index 0 = maandag), `recoveryTips`.
- Sessie met `rt: ID` = routine-sessie (knop ▶ Start routine; afronden vinkt de sessie af). Op die dag vervalt de korte MOB-routine.
- Warming-up/cooldown per sessie via `wuFor(s)` (type + titel). Afvinken: `S.rt[datum][ID@sessieId]`; dagroutines: `S.rt[datum][ID]`. Sheet-kind `routine`.
- Onderrugpijn ≥ 4 in de ochtendcheck: rugadvies op Vandaag en knop RDL→HT, SQ→LP in krachtsessies.
- Zondag-export: regel "Routines: rug x/y · mobiliteit · warming-ups · herstel".
- v2.8: `mobex` = oefenbibliotheek {k: {n, how[], q (YouTube-zoekterm)}}; routine-items verwijzen met `k`. `mobFocus` = 4 gebieden × 3 varianten (A/B/C) die rouleren; `chooseMob(d)` kiest per dag op basis van dagen sinds laatst + trainingen gisteren/vandaag/morgen + onderrugpijn. Holds +10 s per 6 keer per gebied (max +20). `MOB_LANG` = 3 minst recente gebieden. `mobTests` + `S.mob` = maandelijkse test (check-in, inzicht).
- v2.9: beschikbaarheid = per dag {am, pm, no} (+ `slot` afgeleid via `slotOf`) en één bijzonderhedenveld. Planregel: lange trainingen altijd in het weekend; de coach plant de rest rond ochtend/avond.
- Tijdvelden (`data-tm`): alleen cijfers typen, de app zet ':' (5230 → 52:30). `tmParse(v,'h')`: losse cijfers = minuten; `'s'`: = seconden.
- v3.0: herstel & mobiliteit op maat. `RUGX` → `chooseRug` (RUG/RUG_B/RUG_C roteren; onderrug ≥4 → RUG). `mobex[k].tg` = doelspier statisch rekken; `staticWeek(maandag)` telt minuten per kant; `staticGoal` (8 min/week, Ingram 2025: 5–10). Tekort weegt mee in `chooseMob`. `dayKind` bepaalt herstel: lange duur → boots + gun + ontspannen; lower → gun, geen ijsbad; rustige dag → sauna (2–3×/wk). Afvinkbare herstelitems: `S.rt[datum].X_GUN/X_BOOTS/X_SAUNA`. Onderbouwing in `recoveryTips`.
- Coachprioriteit (Yorick): hardlopen en fietsen eerst, dan mobiliteit en fitheid; kracht is aanvullend.
- v3.1: Inzicht → sectienavigatie (`data-jump`), `perfCard` (Riegel-prognose uit beste race ≤ 240 d; tempo's als % drempelsnelheid; Coggan-fietszones), fietskaart, Mozart telt afdaal-/excentrische prikkels en gut-trainingsessies. Belastingswaarschuwing nu bij > +30% loopvolume (Nielsen 2014). Taperbanner in Week als een race binnen 14 dagen valt (doel −41–60% volume, Bosquet 2007). Vandaag: training eerst, herstel & mobiliteit eronder. Coachnotitie: eerste 2 regels, rest uitklapbaar.
- Planregel: loopvolume per week max ~30% boven het gemiddelde van de 3 weken ervoor.
- v3.4: `glance(s)` = doelregel op de dichte kaart (tempo/HF/watt/RIR uit tgt of detail). Zwift: sessie-veld `zwo` = [{min,pct} | {min,pct:[van,naar]} | {rep,on:{min,pct},off:{min,pct}}] (% FTP) → knop "Zwift-bestand" (.zwo). Alleen toevoegen bij intervaltrainingen op de fiets. HF-drift: strava.json-veld `dec` (%), berekend door tools/decoupling.py in de avondsync (vlakke runs ≥ 75 min, hm/km < 10). Check-in vragenset v3 (cijfer, benen, richting, opmerkingen); v1/v2 blijven leesbaar.

## v4.0.0 (18 nov 2026) — opgeschoond front-end, spiergroep-blokken
- Trainingskaarten ingeklapt: alleen titel, type en afstand/duur (of Strava-km/tijd). Alles anders (doel, warming-up, logger-knop, details) pas na uitklappen.
- Kracht: sessies kunnen `bl` (blokken) hebben i.p.v. `ex`: `{g, lbl, s, lo, hi, rir, rest, opts[], note}`. Het plan schrijft spiergroep + sets/reps/RIR/rust voor; Yorick kiest de oefening (laatst gekozen uit `opts` = standaard). Blok-id = `B0..Bn`, keuze in `S.swaps[sid|Bi]`. Gebruik altijd `cOf(sid, e)` om de echte oefeningcode te krijgen.
- Sjablonen staan in `plan.blockTemplates` (UA, UB, LA, LB). Oefeningen hebben `eq` (bb/db/m/c/bw/sm/kb/bal). Dumbbells: kg = per dumbbell.
- `setTargets` = harde sets/week; `groupTargets()` verlaagt benen ×0,75 bij ≥ 50 km lopen gepland en ×0,6 in een wedstrijdweek.
- Inzicht: tabbladen Overzicht/Lopen/Fietsen/Kracht/Lichaam (`ui.ins`), KPI-tegels bovenaan.

## v4.1.0 (18 nov 2026) — structuur, logger, coachlaag
- Code staat nu in `css/app.css` en `js/{core,views,insight,checkin,app}.js` (gewone scripts, gedeelde globale scope; volgorde in index.html is belangrijk). Nieuwe bestanden ook in `CORE` van sw.js zetten.
- 4 tabbladen: Vandaag, Plan (`week`), Voortgang (`inzicht`), Meer. Logger (`log`), duur (`duur`) en check-in (`check`) zijn schermen zonder tab; openen via kaarten/Meer.
- Logger: setrijen (`setTable`, `ui.rv[sid|code]` = openstaande rijen). ✓ = set loggen, setnummer = opwarmset, kg-wijziging loopt door naar volgende rijen. Schijvencalculator bij barbell.
- Rusttimer is een balk boven de tabbalk.
- `coachAdvice()` (Voortgang), `planVsDone()` (uitgeklapte duursessie), RPE-vraag op Vandaag na een Strava-sessie (`rpeTodo`, overslaan = `done.norpe`).
- Kleuren via CSS-variabelen; lichte modus volgt de systeeminstelling. Geen hex-kleuren meer in JS/CSS buiten :root.
- Release-regel: tests draaien maakt `tests/out/ui_{light,dark}_*.png`; bekijk die vóór elke push.

## v4.2.0 — Oura-koppeling
- Loopt via `sync/Code.gs` (Google Apps Script), niet rechtstreeks vanuit de app: het client-secret en de refresh-token staan alleen in de scripteigenschappen. Oura-data komt in tabblad `oura` van de eigen Sheet en in localStorage, nooit in de repo.
- App: knop "Verbind Oura" (Meer) → Oura-login → terug naar de app met `?code=` → app geeft de code aan het script (`?oura_code=`) → script wisselt in en bewaart tokens. Daarna haalt de app bij openen (max 1× per 20 min) `?oura=1` op; `applyOura()` vult alleen lege velden.
- Script: `installOuraTrigger()` éénmalig uitvoeren; haalt elk half uur tussen 05 en 12 u op. Redirect-URI in de Oura-app moet exact `https://yorick1226.github.io/coach-yorick/` zijn.
- Scopes die de app vraagt: `daily heartrate`.

## v4.3.0 — dag aanpassen + fitheid/vermoeidheid
- `adaptPlan(d, lvl)` (core.js): bij oranje/rood ochtendadvies voorstel per open sessie; knop "Pas vandaag aan" zet `done.alt` + `done.auto`; "Terug naar plan" wist die. Alleen voor vandaag; al gedane (of Strava-gekoppelde) sessies blijven staan.
- `loadSeries()/loadCard()` (insight.js): minuten × RPE (Foster); zonder RPE geschat uit gem. HF / drempel-HF. CTL 42 d, ATL 7 d. Vorm = (CTL−ATL)/CTL: < −0,3 zwaar, < −0,1 opbouw, < 0,15 in balans, anders fris. Alleen trend.

## v4.4.0 — kracht zonder invullen, vaste routinemomenten, drempelvoorstel, beveiligd script, CI
- Kracht: "✓ Hele sessie" / "✓ Rest zoals voorgesteld" (`logAsPlanned`, sets krijgen `pl:<batch>`, ongedaan via `data-unplan`). Afgevinkte of Strava-gekoppelde krachtsessie zonder sets telt in spiergroepen/export als gepland (`plannedSetsTicked`; bij alternatief: eerste 3 oefeningen × 2 sets).
- Routines: `plan.dailyRoutines` = vaste momenten (ma MOB, wo RUGX, zo MOB_LANG). Export telt per week.
- `tpSuggest()/tpCard()`: drempelvoorstel uit beste wedstrijd ≤ 10 weken (Riegel naar 60 min), afwijking ≥ 6 s/km; accepteren zet `settings.tpace`.
- Sheet-script: `APP_KEY` in scripteigenschappen; app stuurt `k` mee (`sheetU()`), sleutel in Meer → Instellingen. Zonder APP_KEY blijft het script open (oud gedrag). Volgorde bij instellen: nieuwe Code.gs + nieuwe versie implementeren → sleutel in app bewaren → APP_KEY zetten.
- Lege installatie: kaart op Vandaag om alles uit de Sheet terug te zetten (`restoreFromSheet`).
- CI: `.github/workflows/pages.yml` draait de releasetest (Chromium + WebKit, prev = HEAD~1) vóór publicatie. Cachenummer hoeft alleen omhoog als app-bestanden wijzigen (niet bij alleen strava.json/ics).

## v4.5.0 — coachschermen + alleen donker
- Nieuw `js/coach.js` (laden ná insight.js): `rBrief` (Training vooraf, knop "Vooraf ›" op elke sessiekaart), `rReview`/`reviewHtml` (weekevaluatie; knop onder Plan, compact op Voortgang), `seasonHtml` (tabblad Seizoen op Voortgang).
- Sessietype via `sessKind(s)`; standaardteksten in `KIND`. Per sessie te overschrijven in plan.json: `why`, `cues`, `ifthen` ([[als, dan]]), `success`. Per week: `review: {changes:[[input, actie]], focus}`.
- plan.json: `season` (fases met km-band) en `milestones` (kind: long | hmweek | weekkm | race; auto-afgevinkt uit Strava).
- App is altijd donker (geen licht thema meer); test controleert dat.

## v4.6.0 — nieuw ontwerp
- Palet in `:root` (css/app.css): leisteen/basalt, paars `--pur` = merkkleur (primaire knop, actief tabblad, vandaag), `--trail` oranje = wedstrijden, `--glac` = coach, `--moss` = gedaan.
- Lettertype Archivo (variabele breedte) zelf gehost in `fonts/archivo.woff2` (in sw CORE): smal/zwaar voor cijfers en titels, normaal voor tekst.
- Kopjes in zinsvorm, geen hoofdletterlabels. Vandaag: sessies als `.sess.hero` zonder kader; morgen als `.list`.
- Seizoen: volumeprofiel (`profileSvg`) + hoogtelijnen (`CONTOUR`). Afvinken: animatie `pop` (respecteert reduced motion).

## v4.7.0 — structuur
- Weekstrip = terrein: `sessLoad(s)` (minuten × intensiteit) bepaalt balkhoogte, paars gevuld = gedaan; statuslijn eronder (`.dot`).
- Plan: `sessCard(.., {compact:true})` = regels met rond vinkje; Vandaag blijft `hero`.
- Voortgang-overzicht: `#wkhero` (lopen vs plan + gemiddelde) i.p.v. 4 tegels; kop heet "Voortgang".
- Melding (`toast`) onderin; rustdag-toestand `#restday` met volgende training.

## v4.8.0 — hartslag versleuteld, Sheet-bevestiging
- `strava.json`: `hr`, `dec`, `laps[].hr` verzegeld in `x`/`xk` (zie *Hartslag versleuteld*). Sleutel in de app: `settings.hrKey`, veld `#s_hrkey`. Status in `HRSTATE`.
- Sheet-sync met ontvangstbevestiging (`?n=`, `?ack=`, `?ping=`). Nieuwe instellingen: `syncOk`, `syncErr`, `sheetV`, `sheetVts`. Een geweigerde sleutel laat items nu in de wachtrij (voorheen stil weg).
- `sync/Code.gs`: bevestiging + fix in `ouraSync` (`const i` stond per ongeluk in een commentaarregel, waardoor bijwerken van de oura-tab in de repoversie faalde).
- CI installeert ook `cryptography` (test verzegelt en ontsleutelt een voorbeeld).
- v4.8.1: *Sync nu* (`flush(true)`) stuurt ook met een lege wachtrij een lege batch en bepaalt de scriptversie opnieuw, zodat je direct ziet of de koppeling werkt. Voorheen deed de knop niets bij een lege wachtrij en bleef "oude versie" een dag onthouden.
- v4.8.2: sleutel hartslag wordt opgeschoond bij plakken (`hrKeyClean`: spaties, regeleinden, andere streepjes); foutmelding zegt wat er mis is; veld is zichtbaar (type text).
- v4.8.3: bij "verkeerde sleutel" draait `hrDiag()`: zelftest met een openbare testsleutel (`HR_KAT`, geen echte data), controle of het geheime deel bij het publieke deel hoort, en of de sleutel bij `tools/strava_pub.txt` hoort. De uitkomst staat onder het sleutelveld. Nieuw sleutelpaar (`--keygen`) vraagt geen codewijziging.
- v4.8.4 (alleen sw.js): service worker vraagt elk bestand na bij de server (`cache: 'no-cache'`, installatie met `cache: 'reload'`). Voorheen kon de telefoon tot 10 minuten na elke opening oude bestanden uit de browsercache blijven laden (GitHub Pages stuurt max-age=600), waardoor een nieuwe versie lang wegbleef. Belangrijkste oplossing: `?v=<APP_VERSION>` achter scripts en css in index.html, zodat een nieuwe versie nieuwe adressen heeft.
- v4.9.0 (grafieken die iets beslissen): intervallen krijgen een stippengrafiek per herhaling met de doelzone als band (`ivBars` in core.js, ook in 'Vorige keer' en 'Uitgevoerd'; `intervalEval` geeft nu ook `pc`, `lo`, `hi`). Weekreview toont de intensiteitsverdeling als balk met doellijn (`splitBar` in coach.js). Mijlpalen krijgen een voortgangsbalk (`.msbar`, niet voor wedstrijden of behaalde mijlpalen). Seizoensprofiel: wedstrijden dicht bij elkaar delen één label ("Vondelpark · Hyrox"), stippellijn 'nu' als vandaag in het seizoen valt, fasenamen als legenda (`.phleg`) in plaats van nummers.
- v4.10.0 (aerobe efficiëntie): kaart `#aeff` onder Voortgang → lopen. Meters per hartslag op rustige, vlakke runs (`aeroRuns` in insight.js: Run, geen wedstrijd, HF 115 t/m easyHr+5, ≥ 5 km, ≤ 10 hm/km, tempo ≤ 7:30), mediaan per maand (`aeroMonths`, max 12 maanden), label = tempo bij easyHr. Werkt alleen met ontsleutelde hartslag; hartslag van rustige vlakke runs jan–sep 2026 is achteraf aangevuld (gemiddelde van 40 meetpunten uit de Strava-reeks, ±1 slag; okt–dec is Strava's eigen gemiddelde).
- v4.11.0 (rust en ritme): rusttimer slanker en meldingen (toast) staan erboven in plaats van eroverheen; 'Rust voorbij' zonder hoofdletters. Training vooraf: 'Let op' (`#bcues`) en 'Als het anders loopt' (`#bifs`) zijn inklapbaar; open als er een les van vorige keer is of een als-dan-regel vandaag geldt. Kaarttitels 19 px. Spiergroepen krijgen een status via `gsCell` (core.js): gehaald (mos), op schema (paars), achter (oranje), afgezet tegen de dag van de week. 1RM-lijn pas vanaf 4 trainingsdagen.
- v4.12.0 (audit, P0): **Mozart-gereedheid** (Voortgang → Lopen) telt alleen de laatste 12 weken (`MZ_SINCE`); 'beste ooit' staat grijs eronder. Voorheen telden maxima over alle tijd, waardoor doelen 'gehaald' leken door een wedstrijd van maanden terug. **Mozart-prognose** is een bandbreedte over alle bruikbare heuvelsessies (≥ 3 u, ≥ 25 hm/km, ≤ 400 dagen), hele uren, met de referenties erbij; limiet uit `mozart.limitH` (standaard 19). **`intervalEval`**: geeft geen tempo-oordeel als de uitgevoerde set duidelijk afwijkt van de titel (gem. herhalingslengte < 50% of > 200%, of aantal buiten 50–150%): `other:true`, banner `info`, geen plus/min in de weekreview. Tussen ± 3 s/km en ± 1,5% van het tempo heet een herhaling 'net buiten (binnen meetfout)' en telt niet als fout. Kleur via `ivCls(iv)`. **Taperbanner** alleen voor races met `prio` A of B (geen prio = C).
- v4.13.0 (fase 2, A1): **Back-upcode zonder geheimen.** `backupCode()` laat `settings.hrKey`, `sheetUrl` en `sheetKey` weg (`BK_SECRET` in `js/checkin.js`). `parseBackup()` houdt bij herstel de sleutels en URL van het toestel; alleen als die leeg zijn, gebruikt hij wat een oude code nog bevat. Op een nieuw toestel vul je sleutels en Sheet-URL na herstel opnieuw in. Tekst daarover op Meer → Week exporteren. Test controleert de inhoud van de code.
- v4.14.0 (fase 3, A2 + A3): **Mozart-kaart zonder balken, percentages of tijdsvoorspelling.** Per richtlijn je beste van de laatste 12 weken mét datum (`.mzrow`), richtlijn als tekst; tellers (afdalen, gut training) met 'laatst'. De prognoseband (`#mzprog`) is vervangen door de **vereiste maat** (`#mzmaat`, banner `info`): 132 effort-km / limiet = gemiddeld 6,9 effort-km/u incl. posten, naast je lange heuvelsessies (≥ 3 u, ≥ 25 hm/km, ≤ 400 dagen) incl. stops. **Riegel-marathon** in de vormcheck (`#fcmar`) zonder kleur en met 'optimistische bovengrens'; zelfde label in de prestatiekaart.
- v4.15.0 (fase 4, B1 deel 1): **FEITEN-blok bovenaan de zondag-export** (`factsBlock(start)` in `js/checkin.js`). Alleen getallen, geen oordelen: lopen km/week over 12 weken; deze week tegen gem. vorige 3/4/11 weken (+% en 'grens +30%', niet bij een lopende week); langste loop tegen de langste in de 30 dagen ervoor (verhouding, signaal > 110%); hoogtemeters tegen gem. vorige 4 weken (factor, signaal > 2×); uren per sport tegen gem. 4 weken (kracht = Strava-krachtsessies); harde sessies (RPE ≥ 7) en harde dagen op rij; trouw per sessietype over 4 weken; datakwaliteit (ochtendchecks, RPE, krachtsessies zonder sets, Strava-datum, hartslagstatus). De coach neemt deze getallen over (coach-instructies §18).
- v4.16.0 (fase 5, D1): **Signaalpaneel** (`loadSignals(w)` in `js/core.js`, `#signals` in het weekplan, banner `info`) met de signalen uit coach-instructies §5a: sessiesprong > 110% van de langste loop in de 30 dagen ervoor (gedaan én gepland, vanaf 10 km), weekvolume boven de hoogste week van 12 weken, hoogtemeters > 2× het gemiddelde van 4 weken (vanaf 300 m), > 3 harde sessies of 2 harde dagen op rij (RPE ≥ 7), benen ≤ 2 of pijn ≥ 3 op ≥ 2 dagen. Een signaal is een vraag, geen verbod. De bestaande 30%-waarschuwing (`loadWarnings`, `#loadwarn`) blijft ongewijzigd. Ook als regel in het FEITEN-blok. Test: de vier sprongen van 2026 (GRIT, Utrecht, PDA, Cauberg).
- v4.17.0 (fase 6, D2): **IJkmomenten** (`ijkMeasurements`, `ijkCompare`, `ijkLine` in `js/core.js`). Drempel: herkend aan 'drempel' + 'N × M min' in de titel; aaneengesloten werkronden (≤ doeltempo + 6%) worden samengevoegd tot herhalingen; meting = HF (tijdgewogen) en tempo van herhaling 2 t/m laatste. Klim: sessie met `"ijk": "klim"` in `plan.json`, HF min 10–20 handmatig (`done.ijhr`). Kracht: topset back squat (SQ) of bankdrukken (BP) per dag, sleutel = oefening + gewicht + RIR. Omstandigheden met één tik (`done.ijc`; automatisch 'dag na zware benen' na een Lower-sessie, uit te zetten via `done.ijx`). Vergelijken alleen binnen dezelfde vorm en zonder omstandigheden; '2× op rij' bij HF ≥ 3 of ≥ 2 reps. Kaart `#ijkcard` (Voortgang → Overzicht), blok `#ijk_<sid>` bij de sessie, regel in het FEITEN-blok. Geen kleur en geen oordeel.
- v4.18.0 (V6 fase 1, palet): **Amethyst-proefpalet** achter een schakelaar (*Meer → Weergave*, knop `#s_look`, instelling `settings.look`: `''` = huidig, `'amethyst'` = proef; standaard uit, `migrate` vult de standaardwaarde aan). `applyLook()` in `js/core.js` zet `data-look` op `<html>` vóór de eerste render en past `meta theme-color` aan. Het palet staat in `css/app.css` onder `html[data-look="amethyst"]` en geeft alleen de bestaande variabelen andere waarden (plus donkere tekst op `.btn.pri` en `.chip.on`, omdat wit op lichtviolet te weinig contrast heeft). Geen schermwijziging, geen nieuwe opslagsleutel; de app blijft donker. Terugdraaien = schakelaar uit. Test: aan, blijft aan na herladen, statusbalkkleur, uit = oud palet terug; screenshots `tests/out/ui_amethyst_*.png`.
- v4.19.0 (V6 fase 2, Vandaag): schakelaar heet nu **Nieuw ontwerp** (zelfde instelling `settings.look`). Met het nieuwe ontwerp aan toont Vandaag (alleen vandaag, niet bij een andere dag) bovenaan `#v6status` uit `js/v6.js`: wijzerplaat met readiness en jouw normaal (`baseline()` gemiddelde ± sd, dezelfde grens als het advies; zonder 21 checks geen band en dat staat erbij), een oordeel in één zin (`v6Verdict`: check, rustdag, gedaan, aangepast, rood/oranje advies, nog N sessies, zoals gepland) en de vitale cijfers die er zijn (slaap, HRV, rusthart) met streep voor jouw normaal. Daaronder direct de ochtendcheck (`dailyCard(d, isT, noSum)`: zonder samenvattingskaart, met advies en aanpasknop), dan de sessies; de weekstrip staat onderaan. Oude weergave ongewijzigd. Nieuw bestand `js/v6.js` (in `CORE` van sw.js en met `?v=` in index.html). CSS-klassen beginnen met `v6`; `.sr` bestaat al voor setrijen, daarom `.v6sr` voor schermlezertekst.
- v4.19.0 ook: **focusfout ochtendcheck opgelost.** Na readiness invullen bouwde de app het scherm opnieuw op zodra je naar slaap tikte, waardoor die invoer verloren ging. Nu wacht de herbouw tot je de check-velden verlaat (`change`-handler in app.js). Test controleert dat slaap bewaard blijft.
- v4.20.0 (V6 fase 3, logger): met het nieuwe ontwerp aan staat onder elke settabel `.v6step`: een grote stappenteller voor de eerstvolgende open set (kg en reps/contacten/sec), met **Log set**. Die stuurt alleen de bestaande rij 0 aan: −/+ zet de waarde in `[data-rkg]`/`[data-rreps]` van die rij en vuurt een `input`-event (dus de kg-doorvoer naar volgende sets werkt zoals altijd); **Log set** klikt de bestaande `[data-rset][data-k="0"]`. Geen nieuw opslagformaat, geen nieuwe logica. Stapgrootte kg = `EXN(code).inc` (zoals de bestaande kg-knoppen), reps = 1. Rusttimer in het nieuwe palet opnieuw gekleurd (alleen CSS). Supersets uit het prototype zijn **niet** gebouwd: plan.json kent geen supersets, en ze toevoegen zou de trainingsopbouw veranderen.
- v4.21.0 (V6 fase 4, Plan): met het nieuwe ontwerp aan staat op Plan onder de weekstrip `#v6wbar` (`v6WeekBar` in js/v6.js): sessies gedaan van gepland (`weekStats().sessDone/sessPlan`), loopkilometers (`weekDone().km` tegen `weekStats().runPlan`) en het aandeel rustig van je looptijd (`intensitySplit` over Strava van die week; zonder loopjes een streepje). Geen nieuwe berekening. Voortgang krijgt in deze fase **alleen** het palet: dat scherm had al een kop met getal, plan-streep en uitleg per grafiek, en een tweede laag eroverheen zou dubbel zijn.
- v4.22.0 (V6 fase 5 en 6, coach en seizoen): met het nieuwe ontwerp aan heet het cijfer in de weekevaluatie **app** in plaats van coach (stippelrand), met de regel "Automatisch berekend uit je weekregels, geen beoordeling door je coach." Het advies bovenaan Voortgang (`coachAdvice`, regels) heet daar **Uit je regels**. De weeknotitie uit plan.json (`w.note`, geschreven in de coach-chat) blijft "Coach". Seizoen: fasekaart in het nieuwe palet en bij **Alle fases** per fase gedaan / nu / over N weken (uit `PLAN.season`-datums). Geen nep-parcours: het hoogteprofiel en de mijlpalen bestonden al en blijven zoals ze zijn. In de oude weergave is niets veranderd, ook de labels niet.
- v4.23.0: de eerlijke labels uit v4.22 gelden nu **ook in het huidige ontwerp** (op verzoek van Yorick). Weekevaluatie: cijfer heet "app" (`.grade.app`, stippelrand) met de regel "Automatisch berekend uit je weekregels, geen beoordeling door je coach." Voortgang: `#coachadv` heet "Uit je regels" met "Automatisch berekend, niet door je coach beoordeeld." Blijft "Coach": de weeknotitie `w.note` uit plan.json (geschreven in de coach-chat). Regel voor later: tekst die de app uit regels afleidt nooit "Coach" noemen.
- v4.24.0 (V6, Vandaag afgebouwd): met het nieuwe ontwerp aan en alleen op vandaag vervangt `v6Day()` (js/v6.js) de sessiekaarten. **Sessie als specificatie** (`v6Spec`, `.v6spec`): soort, titel groot, tot 4 doelen uit plan.json (km als die niet al in de titel staat, min, hm, tempo uit `tgt.pace` of de detailtekst, HF-grens, watt, aantal oefeningen/blokken en RIR); na afloop de Strava-cijfers. Knoppen: Start logger / Start routine / Voorbereiding, **Gedaan** (`data-done`), **Details en opties** (`data-open`, toont de bestaande `sessCard` eronder zonder dubbele kop). Hoofdsessie = eerste open sessie van vandaag; de rest staat onder "Ook vandaag" als gewone kaarten. Met een alternatief: het alternatief als titel, "was: …" doorgestreept, geen oude doelen. **Beslis-kaart** (`v6Decide`, `#v6decide`): bij oranje/rood advies met een voorstel uit `adaptPlan` bovenaan, plan eronder gedimd, knoppen **Pas vandaag aan** (bestaande `data-adapt`) en **Toch zoals gepland** (`data-v6keep`, alleen `ui.v6kept`, niet opgeslagen: na herladen vraagt de kaart opnieuw; er is bewust geen nieuw veld in de opslag). Zonder voorstel alleen de adviestekst (`#v6advice`). Daaronder steeds: vaste regel van de app, geen oordeel van je coach. De oude adviesbanner verschijnt in het nieuwe ontwerp niet meer naast de beslis-kaart.
- v4.25.0 (V6, logger opgeruimd): in het nieuwe ontwerp is `.v6step` de invoer van de eerstvolgende set en geen tweede bediening meer. Hij bevat de echte velden `[data-rkg="sid|code|0"]` en `[data-rreps="sid|code|0"]` (typen kan, −/+ ook) en de echte knop `[data-rset][data-k="0"]` (**Log set N**); de wrapper heeft klasse `sr` zodat de bestaande handler (`b.closest('.sr')`) de velden vindt. Opwarmset via `data-rwu="…|0"` in de kop. De settabel toont in het nieuwe ontwerp alleen gelogde sets (en verdwijnt zolang er nog niets gelogd is); open rijen k ≥ 1 staan als één regel "Daarna: …". De kg-doorvoer naar volgende sets werkt nog via `ui.rv`, ook zonder zichtbare velden. Oude weergave ongewijzigd. Met kg en reps staan de twee tellers onder elkaar (anders te smal op 360 px). `data-v6log` en `v6Log()` zijn weg.
- v4.26.0 (V6, daglijst op Plan): met het nieuwe ontwerp aan toont Plan per dag `.v6day` (`v6PlanDay` in js/v6.js): links dag en datum, rechts per sessie één regel `.v6row` (`v6Row`) met afvinken (`data-done`), titel (of het alternatief), max. drie korte doelen uit `v6Targets`/`v6Short` of na afloop de Strava-cijfers met "Strava", en een status (vervallen, aangepast, alternatief, anders gedaan, verplaatst). Tik op de regel (`data-open`) toont de bestaande `sessCard` met alle opties; de kop daarvan klapt terug. Id `s_<sid>` staat op de regel én op de open kaart, dus links naar een sessie blijven werken. Oude weergave ongewijzigd.
- v4.27.0: **dagboek** en **inklappen op Vandaag**.
  - Dagboek: korte vrije tekst per dag als `dailyOf(d).note` (max. `NOTE_MAX` = 1000 tekens), in hetzelfde dagrecord als de ochtendcheck. `diaryCard(d)` (checkin.js) staat onder de ochtendcheck in beide ontwerpen: leeg = één regel `[data-noteopen]`, met tekst of na tikken een `textarea#dnote_t[data-dnote]`. Opslaan op `input` zonder herbouw (focus blijft); `enqueue` voegt per dag samen, dus typen geeft geen stortvloed. Datastroom: localStorage → wachtrij → tabblad `daily` in de Sheet (json-kolom, geen wijziging aan Code.gs nodig; Oura schrijft naar tabblad `oura` en de app-merge laat `note` staan) → back-up en herstel → **zondag-export** (`weekText`: regel "Dagboek: …" onder de dag, nieuwe regels als " / ") → coach-chat. Op de weekcheck-in staat "Je dagboek deze week" (`#cknotes`). Geen nieuw veld in `settings`, geen migratie nodig. Nooit in de repo: plan.json en strava.json blijven zonder dagboek.
  - Inklappen: in het nieuwe ontwerp werd de kop van de uitgeklapte kaart verborgen, waardoor tikken op de open training niets deed. De kop staat er weer (`data-open` met `data-isopen=1` klapt dicht) en de titel op de sessiekaart is zelf een schakelaar (`.v6tb`). Tests voor open/dicht in beide ontwerpen.
- Test (geen release): GitHub Pages publiceert sinds 22 dec 2026 via **GitHub Actions** (was "Deploy from a branch", waardoor elke push live ging, ook met falende tests). Nu is de releasetest echt de poort: faalt hij, dan blijft de vorige versie staan, ook bij de Strava-sync. WebKit-race in de test opgelost: na een wissel via de kiezer scrollt `applyPick` na 30 ms; de test wacht nu eerst en wacht daarna tot het zoekveld zichtbaar is, voordat hij "＋ Oefening toevoegen" gebruikt.
- v4.28.0 (weekrapport): in het nieuwe ontwerp staan bovenaan de weekevaluatie drie kerncijfers (`.v6rstat`: sessies gedaan van gepland, loopkilometers tegen plan, % rustig tegen doel 75%), uit `weekStats`/`weekDone`; kop groter. In **beide** ontwerpen staat het dagboek van die week in de evaluatie (`#rvnotes`, uit `dailyOf(d).note`), vóór "Jouw input en wat ik ermee deed".
- v4.29.0 (Voortgang, vraag en antwoord): met het nieuwe ontwerp aan voegt `v6Insight()` (js/v6.js, aangeroepen aan het eind van `rInsight`) onder de titel van een grafiek een vraag en een feitelijk antwoord toe (`.v6qa`). Vergelijking steeds over de laatste 4 **volle** weken tegen de 4 weken daarvoor, met de periode in het antwoord: loopkilometers (`weekDone().km`, #runwk), % rustig (`intensitySplit`, doel 75%, kaart "Looptijd rustig…"), hoogtemeters (#Hoogtemeters), fietsuren (#bikewk), harde krachtsets (zelfde telling als #volins), fitheid/vermoeidheid (`loadSeries`, #loadcurve), readiness 7 dagen tegen de 21 daarvoor (kaart "Oura…", pas vanaf 3 en 7 metingen). Kaarten worden gevonden op id of op het begin van de titel; bestaat een kaart niet, dan geen antwoord. Eén bronregel `#v6qanote`: berekend uit je eigen data, geen oordeel van je coach. Let op: het regeladvies bovenaan (`coachAdvice`) kijkt naar 2 weken plus de lopende week en kan dus een ander % rustig noemen; daarom staat de periode in elk antwoord. Insight.js-grafieken zelf ongewijzigd.
- v4.30.0 (logger, terugkoppeling per set): met het nieuwe ontwerp aan toont elke gelogde werkset onder "Vorige" het verschil met dezelfde set van de vorige keer (`v6SetDelta`/`v6DeltaHtml` in js/v6.js, op basis van `prevGroup`): "+2,5 kg", "−1 rep", "zelfde". Ook de melding na loggen noemt het ("…, +2,5 kg t.o.v. vorige keer"). Opwarmsets en sets zonder vorige keer krijgen niets. Meer is mos-groen, minder en gelijk neutraal grijs: minder is geen fout (RIR-doel, dagvorm). Geen nieuwe data, geen regels.
- v4.31.0 (desktop): alleen met het nieuwe ontwerp aan en vanaf 1024 px breed. De tabbalk wordt een zijbalk links (216 px, alleen CSS, zelfde knoppen en `data-tab`), de inhoud mag breder (760 px; Vandaag 1120 px). Vandaag staat in twee kolommen (`.v6cols`): links status, training en "Ook vandaag"; rechts (sticky, eigen scroll) ochtendcheck, dagboek, RPE-vragen, check-in, routines, morgen en de weekstrip. `v6Wide()` in js/v6.js leest `matchMedia('(min-width:1024px)')` en rendert opnieuw bij wisselen van breedte, behalve als je in een invoerveld zit. Op de telefoon en in het oude ontwerp verandert niets.
- v4.32.0 (nieuw ontwerp standaard): `v6On()` en `applyLook()` zijn aan tenzij `settings.look === 'classic'`. Wie nooit iets koos (`''`) of het nieuwe aan had (`'amethyst'`), krijgt het nieuwe ontwerp; de knop in Meer → Weergave zet `'classic'` (oud) of `'amethyst'` (nieuw). Geen migratie nodig, geen nieuwe velden. Tests: `features()` zet eerst `'classic'` en blijft zo het oude ontwerp testen; de kleurmodustest verwacht nu `rgb(12, 13, 18)`; het oude palet `rgb(18, 22, 27)` wordt gecontroleerd na uitzetten en blijft na herladen staan.
- Test (na v4.32.0): `features(pg, shots, v6)` draait nu in **beide** ontwerpen. Chromium: upgrade + alle functies in het nieuwe ontwerp, daarna een tweede upgrade + alle functies in het oude (`look = 'classic'`). WebKit: nieuw ontwerp, want dat is wat de iPhone standaard toont. Waar de ontwerpen bewust verschillen, kiest de test per check (`SUM` = `#v6status` of `#dailysum`; één stapper in plaats van alle open setrijen; "60 × 6" met spaties). `fill_prev` wacht op `.sess` of `.v6row`, anders faalt de upgradetest zodra de vorige versie het nieuwe ontwerp standaard heeft. Het amethyst-blok (p4) blijft voor wat alleen het nieuwe ontwerp heeft.
- v4.33.0 (één getal voor rustig): het antwoord "Loop je rustig genoeg?" op Voortgang gebruikt nu hetzelfde venster en dezelfde ondergrens als het regeladvies `coachAdvice` (2 weken plus de lopende week, pas vanaf 3 uur looptijd) en dus hetzelfde percentage. Ja vanaf 75%, Bijna bij 70–74%, Nee onder 70% (daar geeft het regeladvies een seintje). Het regeladvies zelf is niet veranderd. De weekevaluatie blijft per week tellen; dat staat er met de week erbij.
- v4.34.0 (beweging, nieuw ontwerp): knoppen, stapper, afvinkrondjes en tabs krimpen kort bij tikken; de readiness-wijzer tekent zich in (één keer per keer openen, `ui.v6dialed`); een zojuist gelogde set licht op (`ui.v6flash`, 900 ms); een sessie met gelogde sets die nog niet gedaan is krijgt de pil "bezig" met een pulserende stip; afvinken op Vandaag of in de logger toont kort een afrondmoment met getekend vinkje (`v6Finish`, `#v6fin`, `pointer-events: none`, weg na 1,4 s; niet in Plan). Alle beweging staat in `prefers-reduced-motion: no-preference`; bij minder beweging geen afrondmoment.
- v4.35.0 (sessiescherm in vier stappen, nieuw ontwerp): `rBrief` toont met het nieuwe ontwerp `v6Session(f)` (js/v6.js): kop met soort, dag en status, stappenbalk `.v6jr` (Voorbereiden, Trainen, Registreren, Evalueren; Registreren pas na starten of gelogde sets, Evalueren pas als gedaan) en een vaste knop onderin (`.v6dock`). Stap in `ui.sstep` (`data-sstep`), een afgeronde sessie opent bij Evalueren. Voorbereiden = `briefHtml(f, true)` (de oude voorbereiding, nu opgesplitst in `briefHtml`, `briefLims`, `briefLessons`; het oude ontwerp is ongewijzigd). Trainen: lopende klok uit `ui.v6live[sid]` (alleen in het geheugen, niet in je data), grenzen, opbouw, let-op en als-dan; kracht gaat naar de logger, routines naar de routine. Registreren: Strava-data of "Zelf invullen" (`data-cardio`), RPE (`data-srpe`), duur (`data-min`, vooringevuld uit de klok) en notitie (`data-note`); "Afronden en evalueren" (`data-v6save`) vinkt af. Evalueren: `planVsDone`, RPE en duur, automatische analyse uit `easyFlag`/`intervalEval`/HF-drift, "Geslaagd als", lessen (`briefLessons`) en de volgende vergelijkbare sessie, en de regel dat de coach pas in de weekcheck-in beoordeelt. Op de sessiekaart van Vandaag staat bij een afgeronde sessie de knop "Evaluatie". Test: `to_prep()` gaat in het nieuwe ontwerp naar stap 1 voor de voorbereidingschecks.
- v4.35.1 (herstel): de titel van het sessiescherm gebruikte klasse `.v6sh`, die al de kop van de stapper in de logger was ("Set 1 van 3" werd 28 px). Titel heet nu `.v6sth`; test bewaakt dat de setkop klein blijft. Regel: kies voor nieuwe v6-klassen een naam die nog niet in css/app.css staat (`grep -n "\.naam" css/app.css`).
- v4.36.0 (ochtendcheck als scherm, nieuw ontwerp): `ui.tab = 'mcheck'` met `rMcheck()` (js/v6.js), datum in `ui.mday`. Bovenaan "Gemeten vannacht" (wijzer en vitals tegen je eigen normaal uit `baseline`, alleen als de ochtend uit Oura komt; anders een regel dat je zelf invult), daaronder dezelfde `dailyCard` met dezelfde velden en opslag, dan "Wat de app hiermee doet" (vaste regel, `advice().basis`, geen coachoordeel). Op Vandaag staat in het statusblok "Ochtendcheck invullen" of "Wijzig check" (`data-mcheck`); `data-dailyedit` op Vandaag gaat in het nieuwe ontwerp ook naar het scherm. "Klaar" (`data-dailydone`) bewaart en brengt je terug naar Vandaag. Vandaag toont in het nieuwe ontwerp geen invulformulier meer; wel de vraag naar je benen als Oura al binnen is, en het dagboek. Geen nieuwe velden.
- v4.37.0 (tabs Coach en Seizoen, nieuw ontwerp): index.html heeft twee extra tabknoppen `data-tab="coach"` en `data-tab="seizoen"` met klasse `.v6tab`; die zijn alleen zichtbaar met het nieuwe ontwerp (dan 6 kolommen, op desktop in de zijbalk). `rCoachTab()`: legenda "wie zegt wat" (gemeten, automatisch berekend, regel in de app, Coach (Claude)), het compacte weekrapport, weekfocus en notitie uit plan.json (Coach), regeladvies van vandaag, beslissingen uit `week.review.changes` (Coach), eerdere rapporten (`data-review`, automatisch) en knoppen naar de weekcheck-in en de weektekst (`#x_sunday`). `rSeasonTab()`: kop met het eerstvolgende A-doel uit `PLAN.races`, daaronder het bestaande `seasonHtml()`. De subtab Seizoen op Voortgang vervalt in het nieuwe ontwerp (`ui.ins = 'seizoen'` valt terug op Overzicht); het weekrapport hoort dan bij de tab Coach. Oude ontwerp: 4 tabs, ongewijzigd. Niet overgenomen uit het prototype (geen data): "wordt het advies opgevolgd", "klopten de voorspellingen", de gerenderde berg.
- v4.38.0 (Plan, nieuw ontwerp): weekbalk `#v6wbar` met vier cijfers (sessies, kilometers, uren, hoogtemeters; gedaan tegen gepland uit `weekStats`/`weekDone`), bij vier cijfers op één rij. Kop `v6PlanHead` met fase, status en schakelaar Compact/Details (`data-v6pd`, `ui.v6pd`; Details toont `s.detail` per regel, `.v6rd`). Per dag de geplande duur onder de datum (`.v6dm`, zonder vervallen sessies). Onder de dagen `v6PlanFoot`: verdeling van je looptijd deze week (gemeten, `splitBar`) en de weekfocus (`#coachnote`) met focus, notitie en beslissingen uit plan.json, gelabeld Coach (Claude), plus link naar de tab Coach. Een week zonder uitwerking toont een lege staat met de knop Weekcheck-in. Oude ontwerp ongewijzigd.
- v4.39.0 (Voortgang, nieuw ontwerp): bovenaan Overzicht de kaart "Wat wijkt af?" (`#v6dev`, `v6Deviate()`), automatisch berekend. Per kerncijfer (fitheid uit `loadSeries`, km en uren per week uit Strava, en weekgemiddelden van readiness, HRV, rusthart en slaapscore uit `S.daily`) de laatste 12 volle weken tegen een band uit de 26 weken daarvoor: gemiddelde ± 1 standaardafwijking. Een cijfer verschijnt pas bij minstens 8 basisweken en 6 recente weken met gegevens; Strava-weken vóór de eerste activiteit tellen niet mee, fitheid pas 6 weken daarna. Alleen bij readiness, HRV, slaap (laag) en rusthart (hoog) noemt de app een kant ongunstig. De periodekeuze (12 weken, half jaar, jaar) en de categorieën bestonden al op de subtabs; 4 weken is niet toegevoegd, omdat meerdere berekeningen een vergelijking met de 4 weken ervoor maken.
