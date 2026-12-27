# Herstel en mobiliteit: inventarisatie en traceability-matrix

Gegenereerd uit de live data van v4.72.0 (`plan.json` en de module in `js/hm/`), 27 december 2026. Dit is preflight-stap 1–4 uit de opdracht. Er is **niets** aan de app veranderd.

## 1. Werkelijke aantallen

- Routines: **39** (export v4.70: 39). Allemaal in `plan.json` → `routines`.
- Oefeningen in routines: **71** (export: 71). Losse beschrijvingen in `plan.json` → `mobex`: **83**.
- In `mobex`, maar in geen routine: askip, bandevert, calfbent, calfdrop, hikestep, pallof, shortfoot, sidelegab, slbridge, streamline, wrist, zitenkel. Die zijn niet weggelaten; ze staan klaar voor P2.
- Inline stappen zonder oefening-id: **21** (onder §4).
- Krachtbibliotheek (`plan.json` → `exercises`): 92 oefeningen. SCR, TIB, SLR en POGO bestaan daar (koppeling met de mobiliteitsoefeningen tibraise, slrdl en pogo ontbreekt: dubbel advies mogelijk, test L02).
- Beeld: video bij 8, eigen animatie bij 9, geen beeld bij 57 van de 71.
- Pijnkaart: 13 vaste plekken (`PAIN_LOCS` in `js/core.js`), met `Anders`, en de lichaamskaart van de module (`js/hm/kaart2.js`). Geen zijde voor heup, onderrug, voet en schouder; geen aard, begin of alarmsignalen.
- De pijngrens 4/10 zit op twee plekken: `js/hm/data3.js:108` (regel V1) en `js/coach.js:59`.

## 2. Gevonden fouten uit §3.1 (automatisch gecontroleerd)

| Routine | Stap | Nu | Fout |
|---|---|---|---|
| WU_RUNQ | A-skip | 2× 10 s (20 m) | afstand én tijd |
| WU_RUNQ | B-skip | 2× 10 s (20 m) | afstand én tijd |
| WU_RUNQ | Hakken-billen | 2× 10 s (20 m) | afstand én tijd |
| WU_RUNE | Eerste 10 min bewust traag | 140 reps (HF onder 140) | duur 10 min als 140 reps; moet 600 s |
| WU_RUNE | Eerste 10 min bewust traag | 140 reps (HF onder 140) | vaste hartslag; moet instelbaar/RPE |
| WU_LONG | Eerste 15 min trager dan je wilt | 140 reps (HF onder 140) | duur 15 min als 140 reps; moet 900 s |
| WU_LONG | Eerste 15 min trager dan je wilt | 140 reps (HF onder 140) | vaste hartslag; moet instelbaar/RPE |
| WU_LONG | Eerste 15 min trager dan je wilt | 140 reps (HF onder 140) | voedingsadvies in een timerstap |
| WU_LOWER | Opwarmsets eerste oefening | 2 reps (2–3 sets oplopend) | sets geteld als reps |
| WU_UPPER | Opwarmsets eerste oefening | 2 reps (2 sets oplopend) | sets geteld als reps |
| WU_RACE | A-skip | 2× 10 s (20 m) | afstand én tijd |
| WU_RACE | B-skip | 2× 10 s (20 m) | afstand én tijd |
| WU_RACE | Laatste 5 min: wandelen, gel 15 min voor start | 30 s (—) | tekst 5 min, timer 30 s |
| WU_RACE | Laatste 5 min: wandelen, gel 15 min voor start | 30 s (—) | voedingsadvies in een timerstap |

Niet automatisch te vinden, wel nagekeken in de data: Y-T-W, bird dog, dead bug en bridge march hebben geen apart veld voor "per letter" of "houdduur per rep"; de duur telt daardoor te kort of te lang (T03, T04). Routine `RUG` heet nog "McGill" (§3.1).

## 3. Oefeningen

| Live id | Naam | Bestand | Klasse nu | Nieuw profiel (voorstel) | Belasting (ordinaal) | Dosering in routines | Veiligheid | Beeld | Test | Migratieactie |
|---|---|---|---|---|---|---|---|---|---|---|
| `9090` | 90/90 hip switches | plan.json mobex | bereik | actieve mobiliteit | licht | 10 reps; 6 reps (3×: NA_DUUR, MOB_HEUP_A, MOB_ACHTER_C) | — | animatie | — | switch = één zijde definiëren |
| `9090lift` | 90/90 met lift-off | plan.json mobex | bereik | actieve mobiliteit + eindstandkracht | matig | 5 reps /kant (5× · 2 s) (1×: MOB_HEUP_C) | — | tekst | — | techniek nalopen (§6) |
| `addrock` | Adductor rocks | plan.json mobex | bereik | actieve mobiliteit | licht | 10 reps /kant (1×: MOB_HEUP_A) | — | tekst | — | techniek nalopen (§6) |
| `airplane` | Hip airplane (ondersteund) | plan.json mobex | stabiliteit | balans + motorische controle | licht–matig | 5 reps /kant (1×: MOB_HEUP_C) | — | tekst | — | techniek nalopen (§6) |
| `anklecar` | Ankle CARs | plan.json mobex | bereik | actieve mobiliteit | licht | 5 reps /kant (1×: MOB_ENKEL_C) | — | tekst | — | techniek nalopen (§6) |
| `anklerock` | Ankle rocks | plan.json mobex | bereik | actieve mobiliteit | licht | 10 reps /kant; 15 reps /kant; 6 reps /kant; 8 reps /kant (10×: WU_BERG2, KRACHT_ON, KUIT_NA, ONDH_RUST, ONDH_DRUK, ONDH_TAP) | — | video | — | techniek nalopen (§6) |
| `aslr` | Actieve beenheffing | plan.json mobex | bereik | actieve mobiliteit | licht | 8 reps /kant (1×: MOB_ACHTER_C) | — | tekst | — | techniek nalopen (§6) |
| `bander` | Buitenwaartse rotatie met band | plan.json mobex | stabiliteit | kracht (schouder) | licht | 10 reps /kant (1×: ZWEM_DROOG) | — | tekst | M02 | echte techniek + licht vs kracht |
| `birddog` | Bird dog | plan.json mobex | stabiliteit | motorische controle + isometrie | licht | 2× 6 reps /kant (6× · 5 s vast); 3× 6 reps /kant (6× · 5 s vast); 6 reps /kant (3×: ONDH_RUST, RUG, RUG_C) | — | video | T03 | reps per zijde + hold correct tellen |
| `breath` | Ademhaling 4 s in, 6 s uit | plan.json mobex | herstel | comfort | geen | 180 s (1×: REC_DOWN) | — | tekst | — | techniek nalopen (§6) |
| `bridge` | Glute bridge | plan.json mobex | voorbereiding | kracht (heup) | licht | 10 reps; 2× 10 reps (10× · 2 s knijpen) (2×: RUG, WU_LOWER) | — | tekst | — | techniek nalopen (§6) |
| `bridgemarch` | Glute bridge march | plan.json mobex | stabiliteit | motorische controle | licht–matig | 2× 8 reps (8× per kant) (1×: RUG_B) | — | tekst | T03 | reps per zijde correct tellen |
| `calfslow` | Langzame calf raise op trede | plan.json mobex | belastbaarheid | kracht (kuit/pees) | matig–zwaar, pees | 2× 10 reps /kant rust 45 s (2×: KUIT_NA, ONDH_RUST) | achilles (S1–S4) | animatie | S03,S07,M02 | splitsen: calf raise vloer (standaard) / eccentric heel drop – step (expliciet); gebogen knie apart |
| `catcow` | Cat-cow | plan.json mobex | bereik | actieve mobiliteit | licht | 10 reps; 8 reps (4×: ONDH_TAPER, RUG, RUG_B, RUG_C) | — | video | — | techniek nalopen (§6) |
| `childpose` | Child's pose | plan.json mobex | herstel | comfort | geen | 60 s (1×: REC_DOWN) | — | tekst | — | techniek nalopen (§6) |
| `chintuck` | Kin intrekken en nekrotatie | plan.json mobex | bereik | actieve mobiliteit (nek) | licht | 40 s (1×: NA_FIETS) | stop bij duizeligheid | tekst | — | echte techniek toevoegen |
| `clam` | Clamshell | plan.json mobex | voorbereiding | kracht (heup) | licht | 2× 12 reps /kant (1×: RUG_B) | — | tekst | — | techniek nalopen (§6) |
| `cossack` | Cossack squat (ondersteund) | plan.json mobex | bereik | actieve mobiliteit | licht–matig | 6 reps /kant (1×: MOB_HEUP_B) | — | tekst | — | techniek nalopen (§6) |
| `couch` | Couch stretch | plan.json mobex | bereik | flexibiliteit | licht | 2× 45 s /kant; 40 s /kant (4×: NA_DUUR, AVOND, NA_FIETS, MOB_HEUP_A) | — | animatie | — | techniek nalopen (§6) |
| `curlup` | McGill curl-up | plan.json mobex | stabiliteit | isometrie (romp) | licht | 5× 8 s rust 5 s (1×: RUG) | — | tekst | — | geen therapieclaim (McGill-label weg) |
| `deadbug` | Dead bug | plan.json mobex | stabiliteit | motorische controle | licht | 2× 6 reps (6× per kant); 8 reps (2×: KRACHT_ON, RUG_B) | — | animatie | T03 | reps per zijde correct tellen; heel slide als regressie |
| `deepsq` | Diepe squat hold | plan.json mobex | bereik | flexibiliteit/hold | licht | 45 s; 60 s (2×: MOB_HEUP_C, MOB_ENKEL_C) | — | tekst | — | techniek nalopen (§6) |
| `dislocate` | Band dislocates | plan.json mobex | bereik | actieve mobiliteit | licht | 10 reps (1×: WU_UPPER) | — | tekst | — | hernoemen naar pass-through |
| `dogpedal` | Downward dog pedal | plan.json mobex | bereik | flexibiliteit | licht, achillesgate | 10 reps (2×: MOB_ACHTER_A, MOB_ACHTER_C) | achilles | tekst | — | achillesgate |
| `doorham` | Hamstringstretch tegen deurpost | plan.json mobex | bereik | flexibiliteit | licht | 2× 45 s /kant (2×: MOB_ACHTER_A, MOB_ACHTER_B) | — | tekst | — | techniek nalopen (§6) |
| `doorpec` | Borststretch in deuropening | plan.json mobex | bereik | flexibiliteit | licht | 30 s /kant (1×: MOB_THOR_A) | — | tekst | — | techniek nalopen (§6) |
| `drill_a` | A-skip | plan.json mobex | voorbereiding | techniek + impact | licht–matig, impact | 2× 10 s (20 m); 2× 20 s rust 15 s (3×: WU_BERG2, WU_RUNQ, WU_RACE) | impact | animatie | — | techniek nalopen (§6) |
| `drill_b` | B-skip | plan.json mobex | voorbereiding | techniek + impact | licht–matig, impact | 2× 10 s (20 m) (2×: WU_RUNQ, WU_RACE) | impact | tekst | — | techniek nalopen (§6) |
| `drill_hb` | Hakken-billen | plan.json mobex | voorbereiding | techniek + impact | licht, impact | 2× 10 s (20 m) (1×: WU_RUNQ) | impact | tekst | — | techniek nalopen (§6) |
| `fig4` | Figure-4 / pigeon | plan.json mobex | bereik | flexibiliteit | licht | 2× 40 s /kant (1×: MOB_HEUP_A) | — | tekst | — | liggend als standaard, pigeon alternatief |
| `fig4sup` | Figure-4 op de rug | plan.json mobex | bereik | flexibiliteit | licht | 2× 40 s /kant (1×: MOB_ACHTER_A) | — | tekst | — | techniek nalopen (§6) |
| `floss` | Hamstring flossing | plan.json mobex | bereik | zenuwmobilisatie (clinician-only) | onbekend | 10 reps /kant (2×: MOB_ACHTER_A, MOB_ACHTER_C) | neuro, clinician-only | tekst | — | uit routines; clinician-only slider of weg |
| `frog` | Frog rocks | plan.json mobex | bereik | flexibiliteit | licht | 10 reps (1×: MOB_HEUP_B) | — | tekst | — | techniek nalopen (§6) |
| `hamrock` | Halve knielstand hamstring rock | plan.json mobex | bereik | actieve mobiliteit | licht | 8 reps /kant (1×: MOB_ACHTER_B) | — | tekst | — | techniek nalopen (§6) |
| `heelslide` | Heel slides met neutrale rug | plan.json mobex | stabiliteit | motorische controle | licht | 8 reps (8× per kant) (1×: RUG_B) | — | tekst | — | techniek nalopen (§6) |
| `heeltoe` | Hiel- en teenloop | plan.json mobex | voorbereiding | kracht onderbeen + techniek | licht–matig | 2 reps (2 × 20 m) (1×: MOB_ENKEL_B) | — | tekst | T07 | 20 m hiel + 20 m teen per ronde; geen dubbele 2× |
| `hfkneel` | Heupbuiger-stretch (halve knielstand) | plan.json mobex | bereik | flexibiliteit | licht | 2× 45 s /kant (2×: MOB_HEUP_B, MOB_ACHTER_C) | — | tekst | — | techniek nalopen (§6) |
| `hfreach` | Heupbuiger met reach | plan.json mobex | bereik | actieve mobiliteit | licht | 30 s /kant; 6 reps /kant (4×: ONDH_RUST, ONDH_TAPER, CD_RUN, MOB_HEUP_B) | — | video | — | dynamisch 5–8/kant; statische knielstand apart |
| `hinge` | Hip hinge met stok | plan.json mobex | voorbereiding | techniek | licht | 8 reps (1×: WU_LOWER) | — | tekst | — | techniek nalopen (§6) |
| `hipcar` | Hip CARs (staand) | plan.json mobex | bereik | actieve mobiliteit | licht | 5 reps /kant (1×: MOB_HEUP_B) | — | tekst | — | techniek nalopen (§6) |
| `legswall` | Benen tegen de muur | plan.json mobex | herstel | comfort | geen | 180 s (2×: CD_LONG, REC_DOWN) | — | tekst | — | techniek nalopen (§6) |
| `legswing` | Leg swings | plan.json mobex | bereik | actieve mobiliteit | licht | 10 reps /kant; 10 reps /kant (10× elk); 8 reps /kant (6×: ONDH_TAPER, BRICK_T, WU_RUNQ, WU_RUNE, WU_LONG, MOB_ACHTER_B) | — | video | — | voor/achter en lateraal apart |
| `lungerot` | Staande uitvalspas met rotatie | plan.json mobex | bereik | actieve mobiliteit | licht | 4 reps /kant (2×: WU_BERG2, ONDH_DRUK) | — | tekst | — | techniek nalopen (§6) |
| `openbook` | Open book | plan.json mobex | bereik | actieve mobiliteit | licht | 5 reps /kant; 8 reps /kant (4×: NA_DUUR, AVOND, NA_FIETS, MOB_THOR_A) | — | animatie | — | techniek nalopen (§6) |
| `pigeon` | Pigeon stretch | plan.json mobex | bereik | flexibiliteit | licht–matig | 2× 45 s /kant (1×: MOB_HEUP_C) | — | tekst | — | optioneel, regressie liggende figure-4 |
| `pogo` | Pogo jumps | plan.json mobex | belastbaarheid | reactieve belasting/plyometrie | matig, impact | 2× 15 reps (15 contacten) (1×: WU_PLYO) | impact, botpijn | tekst | S04 | contacten loggen; impact-tag |
| `pressup` | Prone press-up (McKenzie) | plan.json mobex | bereik | clinician-only | onbekend | 8 reps (8× rustig) (1×: RUG_C) | rug, clinician-only | tekst | S02 | uit standaard rugroutine; clinician-only |
| `pullapart` | Band pull-apart | plan.json mobex | voorbereiding | kracht (schouder) | licht | 15 reps (1×: WU_UPPER) | — | tekst | — | techniek nalopen (§6) |
| `puppy` | Puppy pose (lat-stretch) | plan.json mobex | bereik | flexibiliteit | licht | 40 s (1×: MOB_THOR_C) | — | tekst | — | techniek nalopen (§6) |
| `qrot` | Thoracale rotatie (viervoeters) | plan.json mobex | bereik | actieve mobiliteit | licht | 8 reps /kant (1×: MOB_THOR_A) | — | tekst | — | techniek nalopen (§6) |
| `rollthor` | Foamroller thoracale extensie | plan.json mobex | bereik | comfort/mobiliteit | licht | 60 s (1×: MOB_THOR_B) | — | tekst | — | techniek nalopen (§6) |
| `scappu` | Scapula push-ups | plan.json mobex | voorbereiding | motorische controle | licht | 12 reps (1×: MOB_THOR_C) | — | tekst | — | techniek nalopen (§6) |
| `shcar` | Shoulder CARs | plan.json mobex | bereik | actieve mobiliteit | licht | 3 reps /kant; 5 reps /kant (2×: ZWEM_DROOG, MOB_THOR_C) | — | tekst | — | techniek nalopen (§6) |
| `shin` | Scheenstretch (zit op hielen) | plan.json mobex | bereik | flexibiliteit | licht | 45 s (1×: MOB_ENKEL_C) | — | tekst | — | techniek nalopen (§6) |
| `sideplank` | Side plank | plan.json mobex | stabiliteit | isometrie (romp) | licht–zwaar, per variant | 2× 20 s /kant rust 10 s; 2× 25 s /kant rust 10 s; 3× 10 s /kant rust 10 s (3×: ONDH_RUST, RUG, RUG_C) | — | tekst | L01 | varianten knie/voet apart profileren |
| `sidereach` | Child's pose met zijwaartse reach | plan.json mobex | bereik | flexibiliteit | licht | 20 s /kant; 30 s /kant (2×: ZWEM_DROOG, MOB_THOR_B) | — | tekst | — | techniek nalopen (§6) |
| `slbalance` | Eenbeensbalans, ogen dicht | plan.json mobex | stabiliteit | balans | licht | 30 s /kant (1×: MOB_ENKEL_B) | — | tekst | — | techniek nalopen (§6) |
| `slrdl` | Eenbeens RDL (lichaamsgewicht) | plan.json mobex | stabiliteit | kracht/balans | licht–matig | 6 reps /kant (1×: MOB_ACHTER_B) | — | tekst | — | techniek nalopen (§6) |
| `snapdown` | Snap-downs | plan.json mobex | voorbereiding | landingstechniek | licht, impact | 5 reps (1×: WU_PLYO) | impact | tekst | — | techniek nalopen (§6) |
| `soleus` | Soleus-stretch (gebogen knie) | plan.json mobex | bereik | flexibiliteit | licht, achillesgate | 2× 45 s /kant; 30 s /kant (3×: CD_LONG, MOB_ENKEL_A, MOB_ENKEL_C) | achilles | tekst | S07 | achillesgate |
| `stepdown` | Excentrische step-down | plan.json mobex | belastbaarheid | kracht excentrisch (quadriceps) | matig–zwaar | 6 reps /kant (1×: WU_BERG2) | knie | video | M02 | warming-up- en krachtvariant apart; lage trede |
| `strides` | Strides | plan.json mobex | voorbereiding | techniek + snelheid | matig | 4× 15 s rust 45 s; 4× 20 s rust 40 s (2×: WU_RUNQ, WU_RACE) | impact | tekst | — | techniek nalopen (§6) |
| `suitcase` | Suitcase hold (één hand) | plan.json mobex | stabiliteit | isometrie (romp) | matig | 2× 30 s /kant rust 10 s (1×: RUG_C) | — | tekst | — | techniek nalopen (§6) |
| `threadneedle` | Thread the needle | plan.json mobex | bereik | actieve mobiliteit | licht | 8 reps /kant (1×: MOB_THOR_B) | — | tekst | — | techniek nalopen (§6) |
| `tibraise` | Tibialis raises | plan.json mobex | stabiliteit | kracht (scheen) | matig | 2× 15 reps (1×: MOB_ENKEL_A) | scheen (spier ≠ botpijn) | tekst | L02 | techniek nalopen (§6) |
| `toesit` | Toe sit (kniel op tenen) | plan.json mobex | bereik | flexibiliteit (voet) | licht | 30 s (1×: MOB_ENKEL_B) | — | tekst | — | techniek nalopen (§6) |
| `wallcalf` | Kuit + hamstring tegen muur | plan.json mobex | bereik | flexibiliteit | licht, achillesgate | 2× 45 s /kant; 30 s /kant (4×: ONDH_TAPER, CD_RUN, MOB_ENKEL_B, MOB_ACHTER_B) | achilles | video | — | hernoemen gastrocnemius-stretch; hamstring apart |
| `wallslide` | Wall slides | plan.json mobex | voorbereiding | motorische controle | licht | 10 reps; 8 reps (2×: ZWEM_DROOG, MOB_THOR_A) | — | tekst | — | techniek nalopen (§6) |
| `wankle` | Gewogen ankle rocks | plan.json mobex | bereik | actieve mobiliteit (belast) | matig, achillesgate | 10 reps /kant (10× · 2 s) (1×: MOB_ENKEL_B) | achilles | tekst | S07 | eerst ongewogen; achillesgate |
| `wgs` | World's greatest stretch | plan.json mobex | bereik | actieve mobiliteit | licht | 3 reps /kant; 4 reps /kant (4×: KRACHT_ON, ONDH_RUST, WU_HYROX, MOB_THOR_C) | — | video | — | techniek nalopen (§6) |
| `ytw` | Prone Y-T-W | plan.json mobex | voorbereiding | kracht (schouder) | licht | 2× 6 reps (6× elk) (1×: MOB_THOR_B) | — | tekst | T04,M02 | totaal = reps × 3 letters × sets |

## 4. Inline stappen (geen oefening-id)

| Stap | In routines | Dosering | Soort (voorstel) |
|---|---|---|---|
| Bodyweight squat met pauze | WU_LOWER | 8 reps | kracht/opwarmset |
| Eerste 10 min bewust traag | WU_RUNE | 140 reps (HF onder 140) | cardio/instructie |
| Eerste 15 min trager dan je wilt | WU_LONG | 140 reps (HF onder 140) | cardio/instructie |
| Fiets of roeier | WU_LOWER | 300 s | cardio/instructie |
| Foamroller bilspieren | REC_ROLL | 60 s /kant | comfort (foamrollen/gun) |
| Foamroller bovenrug (thoracaal) | REC_ROLL | 60 s | comfort (foamrollen/gun) |
| Foamroller kuiten | REC_ROLL | 60 s /kant | comfort (foamrollen/gun) |
| Foamroller quads | REC_ROLL | 60 s /kant | comfort (foamrollen/gun) |
| Inlopen easy | WU_RUNQ, WU_RACE | 600 s | cardio/instructie |
| Joggen / huppelen | WU_PLYO | 180 s | cardio/instructie |
| Laatste 5 min: wandelen, gel 15 min voor start | WU_RACE | 30 s (—) | cardio/instructie |
| Laterale ankle hops | WU_PLYO | 10 reps | impact |
| Massagegun hamstrings | REC_ROLL | 45 s /kant | comfort (foamrollen/gun) |
| Oplopend Z1 → Z2 | WU_BIKE | 600 s | cardio/instructie |
| Opwarmsets eerste oefening | WU_LOWER, WU_UPPER | 2 reps (2 sets oplopend); 2 reps (2–3 sets oplopend) | cardio/instructie |
| Roeier of SkiErg | WU_UPPER | 180 s | cardio/instructie |
| Roeier oplopend | WU_HYROX | 240 s | cardio/instructie |
| SkiErg versnelling | WU_HYROX | 2× 15 s rust 45 s | cardio/instructie |
| Uitlopen of wandelen | CD_RUN | 240 s | cardio/instructie |
| Walking lunges | WU_HYROX | 10 reps | kracht/opwarmset |
| Wandelen | CD_LONG | 300 s | cardio/instructie |

## 5. Routines: bestaand → voorstel (§5 van de opdracht)

Kolom "getest" staat overal op **nee**: er is nog niets aangepast.

| Id | Naam | Nu (min) | Stappen nu | Wat verandert | Getest |
|---|---|---|---|---|---|
| WU_BERG2 | Warming-up berg | 4 | Ankle rocks 10 reps /kant; Staande uitvalspas met rotatie 4 reps /kant; Excentrische step-down 6 reps /kant; A-skip 2× 20 s rust 15 s | zie §5, rij "Warming-up berg" | nee |
| NA_DUUR | Na de duurloop | 3 | Couch stretch 40 s /kant; Open book 5 reps /kant; 90/90 hip switches 6 reps | zie §5, rij "Na de duurloop" | nee |
| KRACHT_ON | Voor kracht onderlichaam | 3 | Ankle rocks 8 reps /kant; World's greatest stretch 3 reps /kant; Dead bug 8 reps | zie §5, rij "Voor kracht onderlichaam" | nee |
| KUIT_NA | Kuit en achillespees | 6 | Ankle rocks 8 reps /kant; Langzame calf raise op trede 2× 10 reps /kant rust 45 s | zie §5, rij "Kuit en achillespees" | nee |
| AVOND | Avond, rustig | 3 | Open book 5 reps /kant; Couch stretch 40 s /kant | zie §5, rij "Avond, rustig" | nee |
| ONDH_RUST | Onderhoud, rustige week | 11 | Ankle rocks 10 reps /kant; Heupbuiger met reach 30 s /kant; World's greatest stretch 4 reps /kant; Langzame calf raise op trede 2× 10 reps /kant rust 45 s; Side plank 3× 10 s /kant rust 10 s; Bird dog 6 reps /kant | zie §5, rij "Onderhoud, rustige week" | nee |
| ONDH_DRUK | Onderhoud, drukke week | 2 | Ankle rocks 10 reps /kant; Staande uitvalspas met rotatie 4 reps /kant | zie §5, rij "Onderhoud, drukke week" | nee |
| ONDH_TAPER | Onderhoud, taper | 5 | Ankle rocks 10 reps /kant; Leg swings 10 reps /kant; Heupbuiger met reach 30 s /kant; Kuit + hamstring tegen muur 30 s /kant; Cat-cow 8 reps | zie §5, rij "Onderhoud, taper" | nee |
| NA_FIETS | Na een lange rit | 4 | Couch stretch 40 s /kant; Open book 5 reps /kant; Kin intrekken en nekrotatie 40 s | zie §5, rij "Na een lange rit" | nee |
| BRICK_T | Wissel fiets naar lopen | 2 | Leg swings 8 reps /kant; Ankle rocks 6 reps /kant | zie §5, rij "Wissel fiets naar lopen" | nee |
| ZWEM_DROOG | Droge warming-up zwemmen | 3 | Shoulder CARs 3 reps /kant; Wall slides 8 reps; Buitenwaartse rotatie met band 10 reps /kant; Child's pose met zijwaartse reach 20 s /kant | zie §5, rij "Droge warming-up zwemmen" | nee |
| RUG | Rug & core A (McGill) | 7 | Cat-cow 10 reps; McGill curl-up 5× 8 s rust 5 s; Side plank 2× 20 s /kant rust 10 s; Bird dog 3× 6 reps /kant (6× · 5 s vast); Glute bridge 2× 10 reps (10× · 2 s knijpen) | zie §5, rij "Rug & core A (McGill)" | nee |
| WU_RUNQ | Warming-up kwaliteit | 17 | Inlopen easy 600 s; Leg swings 10 reps /kant; A-skip 2× 10 s (20 m); B-skip 2× 10 s (20 m); Hakken-billen 2× 10 s (20 m); Strides 4× 20 s rust 40 s | zie §5, rij "Warming-up kwaliteit" | nee |
| WU_RUNE | Warming-up easy | 9 | Leg swings 10 reps /kant; Ankle rocks 10 reps /kant; Eerste 10 min bewust traag 140 reps (HF onder 140) | zie §5, rij "Warming-up easy" | nee |
| WU_LONG | Warming-up lange duur | 9 | Leg swings 10 reps /kant; Ankle rocks 10 reps /kant; Eerste 15 min trager dan je wilt 140 reps (HF onder 140) | zie §5, rij "Warming-up lange duur" | nee |
| WU_LOWER | Warming-up lower | 7 | Fiets of roeier 300 s; Glute bridge 10 reps; Bodyweight squat met pauze 8 reps; Hip hinge met stok 8 reps; Opwarmsets eerste oefening 2 reps (2–3 sets oplopend) | zie §5, rij "Warming-up lower" | nee |
| WU_UPPER | Warming-up upper | 5 | Roeier of SkiErg 180 s; Band pull-apart 15 reps; Band dislocates 10 reps; Opwarmsets eerste oefening 2 reps (2 sets oplopend) | zie §5, rij "Warming-up upper" | nee |
| WU_PLYO | Warming-up plyo | 6 | Joggen / huppelen 180 s; Pogo jumps 2× 15 reps (15 contacten); Laterale ankle hops 10 reps; Snap-downs 5 reps | zie §5, rij "Warming-up plyo" | nee |
| WU_HYROX | Warming-up Hyrox | 7 | Roeier oplopend 240 s; World's greatest stretch 3 reps /kant; Walking lunges 10 reps; SkiErg versnelling 2× 15 s rust 45 s | zie §5, rij "Warming-up Hyrox" | nee |
| WU_BIKE | Warming-up fiets | 10 | Oplopend Z1 → Z2 600 s | zie §5, rij "Warming-up fiets" | nee |
| WU_RACE | Warming-up wedstrijd | 16 | Inlopen easy 600 s; A-skip 2× 10 s (20 m); B-skip 2× 10 s (20 m); Strides 4× 15 s rust 45 s; Laatste 5 min: wandelen, gel 15 min voor start 30 s (—) | zie §5, rij "Warming-up wedstrijd" | nee |
| CD_RUN | Cooldown lopen | 7 | Uitlopen of wandelen 240 s; Kuit + hamstring tegen muur 30 s /kant; Heupbuiger met reach 30 s /kant | zie §5, rij "Cooldown lopen" | nee |
| CD_LONG | Cooldown lange duur | 9 | Wandelen 300 s; Benen tegen de muur 180 s; Soleus-stretch (gebogen knie) 30 s /kant | zie §5, rij "Cooldown lange duur" | nee |
| REC_ROLL | Foamrollen & gun | 10 | Foamroller kuiten 60 s /kant; Foamroller quads 60 s /kant; Foamroller bilspieren 60 s /kant; Foamroller bovenrug (thoracaal) 60 s; Massagegun hamstrings 45 s /kant | zie §5, rij "Foamrollen & gun" | nee |
| REC_DOWN | Ontspannen (avond) | 7 | Ademhaling 4 s in, 6 s uit 180 s; Benen tegen de muur 180 s; Child's pose 60 s | zie §5, rij "Ontspannen (avond)" | nee |
| MOB_HEUP_A | Mobiliteit · Heup A | 8 | 90/90 hip switches 10 reps; Adductor rocks 10 reps /kant; Couch stretch 2× 45 s /kant; Figure-4 / pigeon 2× 40 s /kant | zie §5, rij "Heup A" | nee |
| MOB_HEUP_B | Mobiliteit · Heup B | 6 | Hip CARs (staand) 5 reps /kant; Cossack squat (ondersteund) 6 reps /kant; Heupbuiger met reach 6 reps /kant; Frog rocks 10 reps; Heupbuiger-stretch (halve knielstand) 2× 45 s /kant | zie §5, rij "Heup B" | nee |
| MOB_HEUP_C | Mobiliteit · Heup C | 6 | 90/90 met lift-off 5 reps /kant (5× · 2 s); Diepe squat hold 60 s; Hip airplane (ondersteund) 5 reps /kant; Pigeon stretch 2× 45 s /kant | zie §5, rij "Heup C" | nee |
| MOB_ENKEL_A | Mobiliteit · Enkel & kuit A | 7 | Ankle rocks 15 reps /kant; Soleus-stretch (gebogen knie) 2× 45 s /kant; Tibialis raises 2× 15 reps | zie §5, rij "Enkel & kuit A" | nee |
| MOB_ENKEL_B | Mobiliteit · Enkel & kuit B | 7 | Gewogen ankle rocks 10 reps /kant (10× · 2 s); Toe sit (kniel op tenen) 30 s; Hiel- en teenloop 2 reps (2 × 20 m); Eenbeensbalans, ogen dicht 30 s /kant; Kuit + hamstring tegen muur 2× 45 s /kant | zie §5, rij "Enkel & kuit B" | nee |
| MOB_ENKEL_C | Mobiliteit · Enkel & kuit C | 6 | Ankle CARs 5 reps /kant; Scheenstretch (zit op hielen) 45 s; Diepe squat hold 45 s; Soleus-stretch (gebogen knie) 2× 45 s /kant | zie §5, rij "Enkel & kuit C" | nee |
| MOB_THOR_A | Mobiliteit · Bovenrug & schouder A | 5 | Open book 8 reps /kant; Thoracale rotatie (viervoeters) 8 reps /kant; Borststretch in deuropening 30 s /kant; Wall slides 10 reps | zie §5, rij "Bovenrug & schouder A" | nee |
| MOB_THOR_B | Mobiliteit · Bovenrug & schouder B | 4 | Foamroller thoracale extensie 60 s; Thread the needle 8 reps /kant; Prone Y-T-W 2× 6 reps (6× elk); Child's pose met zijwaartse reach 30 s /kant | zie §5, rij "Bovenrug & schouder B" | nee |
| MOB_THOR_C | Mobiliteit · Bovenrug & schouder C | 3 | World's greatest stretch 4 reps /kant; Shoulder CARs 5 reps /kant; Puppy pose (lat-stretch) 40 s; Scapula push-ups 12 reps | zie §5, rij "Bovenrug & schouder C" | nee |
| MOB_ACHTER_A | Mobiliteit · Hamstring & achterketen A | 8 | Hamstring flossing 10 reps /kant; Hamstringstretch tegen deurpost 2× 45 s /kant; Downward dog pedal 10 reps; Figure-4 op de rug 2× 40 s /kant | zie §5, rij "Hamstring & achterketen A" | nee |
| MOB_ACHTER_B | Mobiliteit · Hamstring & achterketen B | 10 | Halve knielstand hamstring rock 8 reps /kant; Eenbeens RDL (lichaamsgewicht) 6 reps /kant; Kuit + hamstring tegen muur 2× 45 s /kant; Leg swings 10 reps /kant (10× elk); Hamstringstretch tegen deurpost 2× 45 s /kant | zie §5, rij "Hamstring & achterketen B" | nee |
| MOB_ACHTER_C | Mobiliteit · Hamstring & achterketen C | 7 | Actieve beenheffing 8 reps /kant; Hamstring flossing 10 reps /kant; Downward dog pedal 10 reps; 90/90 hip switches 10 reps; Heupbuiger-stretch (halve knielstand) 2× 45 s /kant | zie §5, rij "Hamstring & achterketen C" | nee |
| RUG_B | Rug & core B (Pilates-stijl) | 6 | Cat-cow 8 reps; Dead bug 2× 6 reps (6× per kant); Glute bridge march 2× 8 reps (8× per kant); Clamshell 2× 12 reps /kant; Heel slides met neutrale rug 8 reps (8× per kant) | zie §5, rij "Rug & core B (Pilates-stijl)" | nee |
| RUG_C | Rug & core C (stabiliteit staand) | 7 | Cat-cow 8 reps; Bird dog 2× 6 reps /kant (6× · 5 s vast); Side plank 2× 25 s /kant rust 10 s; Suitcase hold (één hand) 2× 30 s /kant rust 10 s; Prone press-up (McKenzie) 8 reps (8× rustig) | zie §5, rij "Rug & core C (stabiliteit staand)" | nee |
