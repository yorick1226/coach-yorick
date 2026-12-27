/* V3 · inhoud en beslisregels. FICTIEVE scenario's en voortgang; niets komt uit je echte data. Er wordt niets opgeslagen.
   Bouwt voort op studio/bibliotheek.js (LIB, LIB_NIEUW, ROUT_HUIDIG uit plan.json) en studio/oefeningen.js (EXS, ROUTINES). */
(function(){
'use strict';
const LIB = window.LIB, EXS = window.EXS;

/* ---------- lichaamskaart ↔ bibliotheek ---------- */
const MAPG = {nek:['nek'], schouder:['schouder'], borst:['borst'], buik:['buik','schuine buik','romp','flank'], heupbuiger:['heupbuiger','heup'], adductoren:['adductoren'],
  quadriceps:['quadriceps','knie'], scheen:['scheen','wreef'], bovenrug:['bovenrug','wervelkolom'], lat:['brede rugspier','flank'], onderrug:['onderrug','wervelkolom'], bil:['bil','heup'],
  hamstring:['hamstring'], kuit:['kuit','achillespees'], enkel:['enkel'], voet:['voet','tenen']};
const regionsFor = g => Object.keys(MAPG).filter(r => (g||[]).some(x => MAPG[r].includes(x)));

/* ---------- animaties: één beweging = één illustratie ----------
   V2 koppelde 'askip' (A-skip, B-skip én hakken-billen) aan één A-skip-animatie. V3 splitst: de A-skip-animatie hoort alleen bij de A-skip. */
const ANIM3 = {'9090':'hip9090', anklerock:'anklerock', wgs:'wgs', openbook:'openbook', deadbug:'deadbug', couch:'couch', calfslow:'calfecc', stepdown:'stepdown', drill_a:'askip'};

/* ---------- voorgestelde aanvullingen (V2-lijst + V3) ---------- */
const EXTRA = [
  {k:'drill_a', n:'A-skip', g:['heupbuiger','kuit'], pat:'loopscholing', soort:'techniek', sport:['hard','trail','tri'], waarom:'Nu één kaart met drie verschillende oefeningen. Elke loopscholingsoefening krijgt een eigen kaart en een eigen illustratie.', bew:'praktijk', split:'askip', how:['Huppel licht vooruit op de voorvoet.','Knie om de beurt tot heuphoogte, voet landt onder je heup.','Armen tegengesteld, romp lang, kort grondcontact.']},
  {k:'drill_b', n:'B-skip', g:['hamstring','heupbuiger'], pat:'loopscholing', soort:'techniek', sport:['hard','trail','tri'], waarom:'Andere beweging dan de A-skip (onderbeen zwaait uit en trekt terug). Heeft een eigen illustratie nodig; die is er nog niet.', bew:'praktijk', split:'askip', how:['Begin als een A-skip: knie omhoog.','Zwaai het onderbeen naar voren uit.','Trek de voet actief terug en zet hem onder je heup neer.']},
  {k:'drill_hb', n:'Hakken-billen', g:['hamstring','quadriceps'], pat:'loopscholing', soort:'techniek', sport:['hard','trail','tri'], waarom:'Snelle hak naar de bil, korte grondcontacten. Eigen illustratie nodig.', bew:'praktijk', split:'askip', how:['Jog rustig vooruit met kleine passen.','Hak snel richting bil, knie wijst naar beneden.','Licht op de voorvoet, hoog tempo, weinig afstand.']},
  {k:'bander', n:'Buitenwaartse rotatie met band', g:['schouder'], pat:'rotatie', soort:'activatie', sport:['zwem','tri','kracht','hyrox'], waarom:'Zwemmen en bovenhands werk vragen veel van de rotatorcuff. Niets in je bibliotheek activeert die gericht.', bew:'beperkt'},
  {k:'streamline', n:'Gestrekte armen boven het hoofd tegen de muur', g:['schouder','brede rugspier','bovenrug'], pat:'reiken', soort:'mobiliteit', sport:['zwem','tri'], waarom:'Overhead-bereik zonder holle rug: de houding van de afzet en het glijden. Wall slides komen in de buurt, maar trainen het eindbereik niet.', bew:'praktijk'},
  {k:'zitenkel', n:'Op de hielen zitten, voetrug lang', g:['scheen','wreef','enkel'], pat:'rek', soort:'flex', sport:['zwem','tri'], waarom:'Een gestrekte voet helpt de beenslag. Zit al als scheenstretch (shin) in je bibliotheek: dus geen nieuwe oefening, alleen het label zwemmen erbij.', bew:'praktijk', bestaand:'shin'}
];
const NIEUW = (window.LIB_NIEUW||[]).map(x => Object.assign({bron:'V2-voorstel'}, x)).concat(EXTRA.map(x => Object.assign({bron:'V3-voorstel'}, x)));

/* ---------- mogelijke dubbelingen in je bibliotheek ---------- */
const DUBBEL = [
  {ks:['couch','hfkneel','hfreach'], n:'Heupbuiger in kniestand', advies:'Eén oefening met drie uitvoeringen: halve knielstand (basis), met reik (variant), couch stretch (zwaarste, ook voorkant dij).'},
  {ks:['fig4','pigeon','fig4sup'], n:'Bilspier-rek', advies:'"Figure-4 / pigeon" heet al naar beide. Eén kaart met drie houdingen: op de rug (makkelijkst), zittend, pigeon.'},
  {ks:['calfslow','calfdrop'], n:'Langzaam zakken op een trede', advies:'Zelfde beweging. Eén oefening met dosering, en apart zetten als belastbaarheid, niet als mobiliteit.'},
  {ks:['anklerock','wankle'], n:'Enkel naar voren', advies:'Geen dubbeling maar progressie: met gewicht als stap 2 binnen dezelfde kaart.'},
  {ks:['floss','doorham','hamrock','wallcalf','dogpedal'], n:'Vijf hamstringvarianten', advies:'Twee zijn genoeg: één actief (floss of hamrock), één rustig (doorham). Dog pedal en wallcalf zijn vooral kuit.'},
  {ks:['openbook','qrot','threadneedle'], n:'Rotatie bovenrug', advies:'Open book (zijlig) en thread the needle (viervoeters) verschillen genoeg. Thoracale rotatie viervoeters overlapt met thread the needle.'},
  {ks:['sidereach','puppy','childpose'], n:'Rug en zijkant in kniestand', advies:'Child\'s pose is ontspanning, puppy en zijwaartse reik zijn lat-rek. Houd ze, maar niet alle drie in één routine.'}
];

/* ---------- sporten ---------- */
const PLAN_N = {run:28, strength:24, bike:8, hyrox:3, swim:0};   // telling uit plan.json (main), alleen sessietypen
const SPORT = [
  {id:'hard', n:'Hardlopen', plan:'run', eisen:['enkel naar voren (dorsaalflexie)','heupstrekking','kuit en achillespees belastbaar'], tags:['hard','alle']},
  {id:'marathon', n:'Marathon', plan:'run', eisen:['kuit en soleus over lange duur','heupstrekking','romp die niet inzakt'], tags:['hard','alle'], noot:'Hoort onder hardlopen; het verschil zit in duur en belastbaarheid, niet in andere mobiliteit. Gat: kuitheffing met gebogen knie (soleus).'},
  {id:'trail', n:'Ultratrail', plan:'run', eisen:['excentrisch quadriceps (afdalen)','enkelstabiliteit','voet','lange duur'], tags:['trail','alle'], noot:'Gat: excentrische step-down (nu voorgesteld) en enkel naar buiten tegen een band.'},
  {id:'berg', n:'Berglopen en bergwandelen', plan:'run', eisen:['enkel naar voren (klimmen)','kuit','quadriceps bergaf','heupbuigers bij steil klimmen'], tags:['trail','alle']},
  {id:'fiets', n:'Wielrennen', plan:'bike', eisen:['heupbuigers en bovenrug na lang zitten','nek','polsen'], tags:['fiets','alle'], noot:'Gat: nek (kin intrekken) en polsen. Geen enkele oefening nu.'},
  {id:'zwem', n:'Zwemmen', plan:'swim', eisen:['schouder boven het hoofd','rotatorcuff','rotatie bovenrug','gestrekte voet'], tags:['zwem'], noot:'Nu 0 zwemsessies in je plan. Je schouder- en bovenrugoefeningen dekken het grootste deel; een droge warming-up is voorgesteld, verder niets bouwen tot zwemmen in je plan komt.'},
  {id:'tri', n:'Triatlon', plan:'swim', eisen:['alles van zwemmen, fietsen en lopen','de wissel fiets naar lopen'], tags:['zwem','fiets','hard'], noot:'Geen eigen oefeningen nodig. Wel een korte wissel-routine (fiets naar lopen), en alleen als er een brick in je plan staat.'},
  {id:'hyrox', n:'Hyrox', plan:'hyrox', eisen:['polsen en schouders (wall balls, sled)','diepe squat','kuiten (sled push)'], tags:['hyrox','alle'], noot:'Gat: polsen voorbereiden.'},
  {id:'kracht', n:'Krachttraining', plan:'strength', eisen:['diepte squat (enkel, heup)','bovenhands (bovenrug, schouder)','heupscharnier'], tags:['kracht','alle']}
];

/* ---------- status per oefening ---------- */
function status(k){ const lib = LIB.find(x => x.k === k), nw = NIEUW.find(x => x.k === k);
  return {bestaand: !!lib, voorgesteld: !lib && !!nw, illustratie: ANIM3[k] ? 'animatie' : (k === 'askip' ? 'gesplitst' : 'ontbreekt'), gecontroleerd: false}; }
const STATS = (() => { const all = LIB.map(x => x.k).concat(NIEUW.filter(x => !x.bestaand).map(x => x.k));
  return {bestaand: LIB.length, voorgesteld: NIEUW.filter(x => !x.bestaand && !LIB.some(l => l.k === x.k)).length, geanimeerd: Object.keys(ANIM3).length, gecontroleerd: 0, totaal: all.length}; })();

/* ---------- routines in V3 ---------- */
const R2 = window.ROUTINES || {};
const ROUT = Object.assign({}, R2, {
  NA_FIETS:{id:'NA_FIETS', n:'Na een lange rit', soort:'comfort', items:[{ex:'couch', sec:40, side:true}, {ex:'openbook', reps:5, side:true}, {k:'chintuck', n:'Kin intrekken en nek draaien', sec:40}],
    doel:'Heupbuigers, bovenrug en nek na lang in fietshouding.', waarom:'Comfort na lang zitten in een gebogen houding. Geen hersteltechniek; een herstelvoordeel is niet aangetoond.', voorstel:true},
  BRICK_T:{id:'BRICK_T', n:'Wissel fiets naar lopen', soort:'warming-up', items:[{k:'legswing', reps:8, side:true}, {ex:'anklerock', reps:6, side:true}],
    doel:'Benen losmaken na het zadel, in ongeveer een minuut.', waarom:'De wissel zelf is de training. Dit is hooguit een minuut, alleen als je stijf uit het zadel komt; niet verplicht.', voorstel:true},
  ZWEM_DROOG:{id:'ZWEM_DROOG', n:'Droge warming-up zwemmen', soort:'warming-up', items:[{k:'shcar', reps:3, side:true}, {k:'wallslide', reps:8}, {k:'bander', n:'Buitenwaartse rotatie met band', reps:10, side:true}, {k:'sidereach', sec:20, side:true}],
    doel:'Schouders en bovenrug klaar voor bovenhands werk.', waarom:'Voorstel. Nu staat er geen zwemsessie in je plan, dus deze routine komt pas in beeld als die er komt.', voorstel:true}
});
/* routines uit je plan omzetten naar het spelerformaat (herhalingen als getal; tekst blijft als aanwijzing) */
/* v4.67 (I3): je plan is de bron. Staat een routine in plan.json, dan komen naam en samenstelling daaruit; de module voegt alleen eigen uitleg toe (soort, doel, waarom). */
for(const [id, r] of Object.entries(window.PLAN_ROUT||{})){ const eigen = ROUT[id] ? Object.assign({}, ROUT[id]) : null;
  const its = []; for(const x of (r.items||[])){ if(x.k === 'askip'){ const welke = /hakken/i.test(x.reps) || !/A-skip/.test(x.reps) ? ['drill_a','drill_b','drill_hb'] : ['drill_a','drill_b'];
      for(const d of welke) its.push({k:d, n:{drill_a:'A-skip', drill_b:'B-skip', drill_hb:'Hakken-billen'}[d], sets:2, sec:10, reps:'2 × 20 m', gesplitst:true}); } else its.push(x); }
  ROUT[id] = {id, n:r.n, soort:r.tag, plan:!eigen, opgegeven:r.min, note:r.note, gesplitst: its.some(x => x.gesplitst), items:its.map(x => { const o = {k:x.k, n:x.n, sets:x.sets, side:x.side, rest:x.rest, cue:x.cue};
      /* v4.73 (P0a): alleen een kaal aantal ('10×') is een aantal herhalingen. Voorheen werd het eerste getal uit elke tekst gepakt:
         'HF onder 140' werd 140 herhalingen, '2–3 sets oplopend' werd 2, en '6× elk' (Y-T-W) telde maar één letter.
         Nu gaat de tekst ongewijzigd naar de speler, die houdtijd, afstand en minuten zelf leest; zonder telbare dosis wordt het een aanwijzing zonder timer. */
      const raw = x.reps == null ? '' : String(x.reps).trim(), kaal = typeof x.reps === 'number' ? x.reps : ((raw.match(/^(\d+)\s*×?$/) || [])[1]);
      if(x.sec) o.sec = x.sec; else if(kaal != null) o.reps = +kaal; else if(raw) o.reps = raw; else o.sec = 30;
      if(x.letters && o.reps != null){ const n = parseInt(o.reps, 10); if(n) o.reps = (n * x.letters)+'×'; }
      if(raw && !/^\d+×?$/.test(raw)) o.restTxt = raw; if(x.gesplitst) o.restTxt = '20 m (ca. 10 s)'; return o; })};
  if(eigen){ const c = ROUT[id]; ROUT[id] = Object.assign(eigen, {n:c.n, items:c.items, opgegeven:c.opgegeven, note:c.note || eigen.note, gesplitst:c.gesplitst, uitPlan:true}); } }
for(const [k, r] of Object.entries(ROUT)) if(!r.id) r.id = k;
/* duur altijd uit de samenstelling (zelfde berekening als de speler) */
const duurMin = (rt, tempo) => window.SPELER_DUUR ? Math.max(1, Math.round(window.SPELER_DUUR(rt, tempo)/60)) : null;

/* ---------- beslisregels ----------
   Lagen, van hoog naar laag. Een hogere laag kan lagere lagen blokkeren. Binnen een laag: eerste regel die vuurt.
   Leidend = bepaalt de uitkomst. Ondersteunend = mag een uitkomst afzwakken of toelichten, nooit zelf iets toevoegen. */
const LAGEN = [
  {id:0, n:'Veiligheid', leidend:'ochtendcheck (pijn)', uitleg:'Pijn gaat altijd voor. De bestaande pijn- en rugregels van de app blijven ongewijzigd.'},
  {id:1, n:'Plan', leidend:'trainingsplan', uitleg:'Wat in je plan staat (warming-up bij een sessie, wedstrijd) is geen advies maar onderdeel van de training.'},
  {id:2, n:'Herstel', leidend:'ochtendcheck', ondersteunend:'Oura, weekbelasting', uitleg:'Bepaalt alleen of er iets af mag. Voegt nooit iets toe.'},
  {id:3, n:'Context', leidend:'Strava (gisteren), plan (morgen)', uitleg:'Wat je gisteren deed en morgen gaat doen.'},
  {id:4, n:'Aandachtspunten', leidend:'herhaalde test buiten de meetfout', ondersteunend:'je eigen gevoel na routines', uitleg:'Alleen bij een persoonlijk aandachtspunt, en alleen als niets hogers iets anders zegt.'}
];
const BESLIST = {
  app:['tonen wat in je plan staat','een optionele routine voorstellen volgens deze regels','niets voorstellen als een regel dat zegt'],
  jij:['of je een optionele routine doet','of je een aandachtspunt wilt houden of sluiten','de ochtendcheck en je gevoel na een routine'],
  coach:['de dosering per week en welke routines in je plan staan','of een aandachtspunt een plaats in het plan krijgt','wat er gebeurt bij aanhoudende klachten (samen met een arts of fysio)']
};
/* V4.2.1: alle voorwaarden komen uit window.VW (voorwaarden421.js). Deze functie bepaalt alleen de volgorde van de regels;
   of een routine vandaag past, beslist VW.mag. Sessieherkenning (kwaliteit, lang) = kopie van de productie-app. */
function advies3(c, F){
  const T = []; const it = []; const ontbreekt = []; const leidend = new Set(), steun = new Set(); let rem = null, geblokt = null;
  const fire = (id, laag, n, data, effect, bron, bewijs, nieuw) => { T.push({id, laag, n, vuurt:true, data, effect, bron, bewijs, nieuw}); };
  const skip = (id, laag, n, waarom, nieuw) => { T.push({id, laag, n, vuurt:false, data:waarom, nieuw}); };
  const VW = window.VW, ck = c.check, pijn = ck ? Math.max(ck.pijn||0, ck.rug||0) : null;
  const sessies = VW.lijst(c.vandaag).concat(VW.lijst(c.ook)); const v = sessies[0] || {};
  const ctxVW = {gisteren:c.gisteren, vandaag:sessies, morgen:c.morgen, check:ck, belasting:c.belasting};
  const vd = VW.dag(sessies), mo = VW.dag(c.morgen), gi = VW.dag(c.gisteren);
  /* laag 0 */
  if(!ck) ontbreekt.push('ochtendcheck');
  if(ck && pijn >= 4){ fire('V1', 0, 'Pijn gaat voor', 'pijn '+pijn+'/10'+(ck.rug >= 4 ? ' (onderrug)' : ''), 'geen extra routine', ['ochtendcheck'], 'veiligheid'); leidend.add('ochtendcheck');
    return out('geen', 'Vandaag geen extra routine', ck.rug >= 4 ? 'Je meldt rugpijn '+ck.rug+'/10. De bestaande rugregels van de app bepalen wat je doet. Deze module voegt niets toe.' : 'Je meldt pijn '+pijn+'/10. Doe vandaag geen extra routine. Houdt het aan, overleg dan met je coach of een fysio.'); }
  skip('V1', 0, 'Pijn gaat voor', ck ? 'pijn '+pijn+'/10' : 'geen ochtendcheck: niet te beoordelen');
  /* laag 1: wat bij de sessies in je plan hoort (alle sessies van vandaag) */
  if(vd.has('wedstrijd')){ const r = sessies.find(x => x.t === 'race'); fire('P1', 1, 'Wedstrijd vandaag', r.n || r.title, 'alleen de warming-up uit je plan', ['plan'], 'praktijk'); leidend.add('plan');
    it.push({rt: r.wu || 'WU_RACE', wanneer:'vóór de start', modus:'uitvoeren', plan:true});
    return out('plan', 'Alleen je wedstrijdwarming-up', 'Op een wedstrijddag niets nieuws. De warming-up uit je plan staat bij de wedstrijd.'); }
  for(const x of sessies){ const nm = x.n || x.title;
    if(x.wu){ fire('P2', 1, 'Warming-up hoort bij de sessie', nm+' → '+x.wu, 'staat in de trainingskaart, onder Voorbereiden', ['plan'], 'praktijk'); leidend.add('plan');
      it.push({rt: x.wu, wanneer: sessies.length > 1 ? 'vóór '+nm : 'in je warming-up', modus:'uitvoeren', plan:true});
      if(x.cd) it.push({rt: x.cd, wanneer: sessies.length > 1 ? 'na '+nm : 'na afloop', modus:'uitvoeren', plan:true}); }
    if(x.t === 'brick'){ fire('P3', 1, 'Brick vandaag', nm, 'wissel-routine optioneel in de sessie', ['plan'], 'praktijk'); it.push({rt:'BRICK_T', wanneer:'in de wissel', modus:'uitvoeren', plan:true, opt:true}); }
    if(x.t === 'swim'){ fire('P4', 1, 'Zwemsessie vandaag', nm, 'droge warming-up bij de sessie (voorstel)', ['plan'], 'praktijk'); it.push({rt:'ZWEM_DROOG', wanneer:'vóór het zwemmen', modus:'uitvoeren', plan:true}); } }
  if(sessies.length > 1) fire('P5', 1, 'Twee sessies vandaag', sessies.map(x => x.n || x.title).join(' + '), 'voorwaarden gelden voor beide sessies samen', ['plan'], 'keuze', true);
  /* laag 0b: pijn gemeld in een routine vandaag (voorstel). Plan-warming-up blijft staan; niets extra. */
  const vg = F && F.veilig ? F.veilig() : null;
  if(vg){ fire('V2', 0, 'Pijn gemeld in een routine', vg.naam+': '+vg.bron, 'vandaag niets extra; warming-up uit je plan blijft, met de pijnregel erbij', ['registratie'], 'veiligheid'); leidend.add('registratie');
    for(const x of it) x.pijnNoot = true;
    return out(it.length ? 'plan' : 'geen', 'Vandaag niets extra', 'Je meldde pijn bij '+vg.naam+'. Herstel en mobiliteit stelt vandaag niets meer voor.'+(it.length ? ' De warming-up bij je training blijft staan: doe daarvan alleen wat geen pijn doet.' : '')+' Bij je volgende ochtendcheck beslist je pijnscore weer. Houdt het aan, laat het dan beoordelen.'); }
  skip('V2', 0, 'Pijn gemeld in een routine', 'vandaag geen pijn gemeld in een routine');
  /* laag 2: herstelsignalen (alleen afzwakken). Welke routine daardoor wegvalt, staat in VW.R[..].herstel. */
  if(!ck){ skip('L2', 2, 'geen herstelregel van toepassing', 'geen ochtendcheck'); return out(it.length ? 'plan' : 'onbekend', it.length ? 'Alleen wat in je plan staat' : 'Eerst je ochtendcheck', 'Zonder ochtendcheck stelt de module niets extra voor: slaap, spierpijn en pijn zijn onbekend.'+(it.length ? ' De warming-up bij je training blijft gewoon staan.' : '')); }
  leidend.add('ochtendcheck');
  if(c.oura){ steun.add('Oura'); if(c.oura.ready === 'laag' && ck.slaap >= 4) fire('C1', 2, 'Gegevens spreken elkaar tegen', 'slaap '+ck.slaap+'/5, Oura laag', 'jouw ochtendcheck is leidend; Oura alleen genoemd', ['ochtendcheck','Oura'], 'keuze');
    if(c.oura.ready === 'hoog' && ck.slaap <= 2) fire('C2', 2, 'Gegevens spreken elkaar tegen', 'slaap '+ck.slaap+'/5, Oura hoog', 'jouw ochtendcheck is leidend: rustig aan', ['ochtendcheck','Oura'], 'keuze'); }
  else ontbreekt.push('Oura');
  const H = VW.HERSTEL, ook = [H.benen.f(ck) ? 'benen '+ck.benen+'/5' : null, H.spier.f(ck) ? 'spierpijn '+ck.spier+'/10' : null, H.week.f(ck, c) ? 'zwaardere week' : null].filter(Boolean);
  if(H.slaap.f(ck) && ook.length){ fire('H5', 2, 'Meerdere herstelsignalen tegelijk', 'slaap '+ck.slaap+'/5, '+ook.join(', '), 'niets extra; de bestaande coach beslist over de training', ['ochtendcheck'], 'keuze'); rem = 'H5'; }
  else if(H.slaap.f(ck)){ fire('H1', 2, 'Slecht geslapen', 'slaap '+ck.slaap+'/5', 'hooguit 5 min rustig', ['ochtendcheck'], 'praktijk'); rem = 'H1'; }
  else if(H.benen.f(ck)){ fire('H4', 2, 'Zware benen', 'benen '+ck.benen+'/5 (ochtendcheck)', 'niets extra, geen rekken', ['ochtendcheck'], 'praktijk'); rem = 'H4'; }
  else if(H.spier.f(ck)){ fire('H2', 2, 'Veel spierpijn', 'spierpijn '+ck.spier+'/10', 'rustig bewegen, niet rekken', ['ochtendcheck'], 'beperkt'); rem = 'H2'; }
  else if(H.week.f(ck, c)){ fire('H3', 2, 'Zwaardere week dan normaal', 'belasting ×'+String(c.belasting.ratio).replace('.', ',')+' t.o.v. je laatste 4 weken', 'niets extra toevoegen', ['app (Strava, RPE)'], 'keuze'); steun.add('weekbelasting'); rem = 'H3'; }
  else skip('L2', 2, 'geen herstelregel van toepassing', 'slaap '+ck.slaap+'/5, spierpijn '+(ck.spier||0)+'/10'+(c.belasting ? ', belasting '+c.belasting.week : ''));
  /* laag 3: context (kenmerken uit VW, dus dezelfde herkenning als de productie-app) */
  const g = c.gisteren || {}, m = c.morgen || {}; let ctx = null; const nm = x => x.n || x.title;
  if((c.meerdaags||0) >= 2){ ctx = {id:'M1', n:'Meerdere bergdagen achter elkaar', data:'dag '+(c.meerdaags+1)+' op rij', eff:'geen extra excentrisch werk; na afloop alleen comfort', rt:'NA_DUUR', wanneer:'na de tocht', modus:'uitvoeren', bewijs:'beperkt'}; }
  else if(mo.has('berg')) ctx = {id:'B1', n:'Morgen bergop en bergaf', data:nm(m)+', '+m.hm+' hm', eff:'vandaag bekijken of oefenen, morgen vóór vertrek uitvoeren', rt:'WU_BERG2', wanneer:'morgen vóór vertrek', modus:'bekijken', bewijs:'beperkt'};
  if(!ctx && g.t !== 'bike' && (gi.has('lang') || gi.has('zwaar')) && !gi.has('kracht_onder')) ctx = {id:'D1', n:'Lange of zware training gisteren', data:(g.km ? g.km+' km, ' : '')+(g.min ? g.min+' min' : '')+(g.rpe ? ', RPE '+g.rpe : '')+' (Strava)', eff:'optioneel comfort', rt:'NA_DUUR', wanneer:'vandaag, als je wilt', modus:'uitvoeren', bewijs:'beperkt'};
  if(!ctx && g.t === 'bike' && gi.has('lang')) ctx = {id:'F1', n:'Lange rit gisteren', data:g.min+' min (Strava)', eff:'optioneel comfort', rt:'NA_FIETS', wanneer:'vandaag, als je wilt', modus:'uitvoeren', bewijs:'beperkt'};
  if(!ctx && (gi.has('kwaliteit') || vd.has('kwaliteit'))) ctx = {id:'I1', n:'Kwaliteitstraining', data:(vd.has('kwaliteit') ? 'vandaag: '+nm(sessies.find(x => VW.kenmerk(x).has('kwaliteit'))) : 'gisteren: '+nm(g)), eff:'niets extra: de cooldown hoort bij de sessie', rt:null, bewijs:'praktijk'};
  if(!ctx && gi.has('kracht_onder')) ctx = {id:'K1', n:'Zware kracht onderlichaam gisteren', data:nm(g), eff:'geen extra kuit- of beenwerk vandaag', rt:null, bewijs:'praktijk'};
  if(ctx){ const mg = ctx.rt && ctx.modus === 'uitvoeren' ? VW.mag(ctx.rt, ctxVW) : {ok:true};
    if(!mg.ok){ skip(ctx.id, 3, ctx.n, 'vuurt, maar '+naam(ctx.rt)+' past vandaag niet: '+mg.redenen.join('; ')); ctx.weg = true; }
    else { fire(ctx.id, 3, ctx.n, ctx.data, ctx.eff, ctx.id === 'B1' ? ['plan'] : ['Strava'], ctx.bewijs); leidend.add(ctx.id === 'B1' ? 'plan' : 'Strava'); if(ctx.rt) it.push({rt:ctx.rt, wanneer:ctx.wanneer, modus:ctx.modus, opt:true}); } }
  else skip('L3', 3, 'geen contextregel van toepassing', 'niets bijzonders gisteren, vandaag of morgen');
  /* laag 4: aandachtspunten. Of de routine vandaag past, beslist VW.mag (ook morgen en gisteren tellen mee). */
  const open = (c.aandacht||[]).filter(a => a.status !== 'gesloten'); const d = c.dosis || {};
  for(const a of open){ const dz = d[a.id]; steun.add('tests');
    if(dz && dz.gedaan >= dz.doel){ fire('A2', 4, 'Aandachtspunt: genoeg deze week', a.n+': '+dz.gedaan+' van '+dz.doel+' min', 'niets extra', ['app'], 'beperkt'); continue; }
    if(it.some(x => !x.plan)){ skip('A1', 4, 'Aandachtspunt '+a.n, 'er staat al iets voor vandaag'); continue; }
    const mg = VW.mag(a.rt, ctxVW);
    if(!mg.ok){ skip('A1', 4, 'Aandachtspunt '+a.n, naam(a.rt)+' past vandaag niet: '+mg.redenen.join('; '), true); geblokt = {a, dz, r:mg.redenen}; continue; }
    fire('A1', 4, 'Aandachtspunt '+a.n, a.bron+(dz ? '; '+dz.gedaan+' van '+dz.doel+' min deze week' : ''), 'korte routine voor dit gebied, optioneel', ['tests'], 'beperkt'); it.push({rt:a.rt, wanneer:'vanavond of op een vrij moment', modus:'uitvoeren', opt:true, focus:a, dz}); break; }
  if(rem === 'H1' && !it.some(x => x.rt === 'AVOND')) it.push({rt:'AVOND', wanneer:'als je wilt, rustig', modus:'uitvoeren', opt:true});
  /* eindcontrole: elke voorgestelde (niet-plan) routine moet door VW.mag; zo kan geen regel iets voorstellen wat de voorwaarden uitsluiten */
  for(let i = it.length - 1; i >= 0; i--){ const x = it[i]; if(x.plan || x.modus === 'bekijken') continue; const mg = VW.mag(x.rt, ctxVW);
    if(!mg.ok){ skip('VW', 9, 'Voorwaarden van '+naam(x.rt), 'weggelaten: '+mg.redenen.join('; '), true); it.splice(i, 1); } }
  const plan = it.filter(x => x.plan), opt = it.filter(x => !x.plan); const rust = !sessies.length || sessies.every(x => x.t === 'rest');
  if(!plan.length && !opt.length){
    if(rem === 'H4') return out('geen', 'Rustig bewegen, niet rekken', 'Je benen voelen zwaar ('+ck.benen+'/5). Herstel en mobiliteit voegt niets toe. Wandelen of rustig fietsen voelt vaak prettiger dan rekken; dat rekken herstel versnelt, is niet aangetoond.');
    if(rem === 'H5') return out('geen', 'Niets extra vandaag', 'Slecht geslapen en '+ook.join(' en ')+'. Herstel en mobiliteit voegt niets toe.'+(v.t && !rust && !['easy'].includes(v.t) ? ' Of je '+nm(v)+' aanpast, beslist de bestaande coachlogica, niet deze module.' : ''));
    if(geblokt && !rem) return out('geen', naam(geblokt.a.rt)+' past vandaag niet', 'Je aandachtspunt '+geblokt.a.n+' staat open'+(geblokt.dz ? ' ('+geblokt.dz.gedaan+' van '+geblokt.dz.doel+' min deze week)' : '')+', maar: '+geblokt.r.join('; ')+'. Dit is belastbaarheidswerk: dat doe je op een rustige dag waarna geen kwaliteit, lange training of wedstrijd volgt. Een wandeling is vandaag genoeg.');
    return out('geen', rem === 'H2' ? 'Rustig bewegen, niet rekken' : rem === 'H3' ? 'Niets extra deze week' : rust ? 'Niets nodig vandaag' : 'Alleen je training', rem === 'H2' ? 'Spierpijn '+ck.spier+'/10. Wandelen of rustig fietsen voelt vaak prettiger dan rekken; een herstelvoordeel van rekken is niet aangetoond.' : rem === 'H3' ? 'Je week is zwaarder dan normaal. Extra mobiliteit maakt je niet beter voorbereid; houd het bij je plan.' : (ctx && ctx.id === 'I1') ? 'De cooldown hoort bij je kwaliteitstraining. Extra rekken voegt daar niets aan toe.' : (ctx && ctx.id === 'K1') ? 'Gisteren zwaar onderlichaam. Geen extra beenwerk; rustig bewegen mag.' : rust ? 'Een wandeling is genoeg. Er is geen regel die vandaag iets vraagt.' : 'Er is vandaag niets extra nodig naast je training.'); }
  const first = opt[0];
  if(first && first.modus === 'bekijken') return out(plan.length ? 'plan' : 'later', 'Morgen: '+naam(first.rt), 'Niet vandaag uitvoeren. Bekijk hem nu, oefen de bewegingen eventueel één keer rustig, en doe hem morgen vlak voor vertrek.');
  if(first) return out('optioneel', rem === 'H1' ? 'Hooguit 5 minuten, rustig bewegen' : naam(first.rt), rem === 'H1' ? 'Slaap '+ck.slaap+'/5. Geen extra belasting; als je iets doet, dan rustig bewegen. Niets doen is ook prima.' : (ctx && ctx.rt === first.rt) ? 'Optioneel, '+ctx.eff+'. '+(ROUT[first.rt] && ROUT[first.rt].waarom || '') : first.focus ? 'Voor je aandachtspunt '+first.focus.n+'. Deze week '+(first.dz ? first.dz.gedaan+' van '+first.dz.doel+' min' : 'nog niets')+'. Vandaag en morgen staat er niets wat hem uitsluit.' : 'Optioneel.');
  return out('plan', 'Alleen de warming-up bij je training', 'Staat in je trainingskaart onder Voorbereiden. Verder vandaag niets extra.'+(rem === 'H5' ? ' Slecht geslapen en '+ook.join(' en ')+': of je '+nm(v)+' aanpast, beslist de bestaande coachlogica, niet deze module.' : '')+(geblokt ? ' '+naam(geblokt.a.rt)+' past vandaag niet: '+geblokt.r.join('; ')+'.' : ''));
  function out(st, k, t){ return {status:st, kop:k, tekst:t, items:it, trace:T, leidend:[...leidend], ondersteunend:[...steun], ontbreekt, geblokt: geblokt ? {rt:geblokt.a.rt, n:geblokt.a.n, redenen:geblokt.r} : null}; }
}
const naam = id => (ROUT[id] && ROUT[id].n) || ({WU_RACE:'Warming-up wedstrijd', WU_LOWER:'Warming-up kracht onderlichaam', WU_RUNQ:'Warming-up kwaliteit', WU_BIKE:'Warming-up fiets'})[id] || id;

/* ---------- scenario's (FICTIEF) ---------- */
const FOCUS = [{id:'enkel', side:'L', n:'enkel links', bron:window.VG.aanleidingZin('2026-W44'), rt:'KUIT_NA', sinds:window.VG.label('2026-W44')}];
const SCEN3 = {
  rustdag:{n:'Rustdag', gisteren:{t:'run', n:'Rustige duurloop', km:9, min:52, rpe:3}, vandaag:{t:'rest', n:'Rustdag'}, morgen:{t:'run', n:'Drempel 4 × 8 min'}, check:{slaap:4, spier:2, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'-', nietVoorgesteld:'KUIT_NA', noot:'V4.2.1: in V4.2 stelde de module hier ten onrechte de kuitroutine voor, terwijl morgen een drempeltraining staat.'},
  rustigmorgen:{n:'Rustdag, morgen rustig', gisteren:{t:'run', n:'Rustige duurloop', km:9, min:52, rpe:3}, vandaag:{t:'rest', n:'Rustdag'}, morgen:{t:'easy', n:'Easy 8 km'}, check:{slaap:4, spier:2, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'A1'},
  tweesessies:{n:'Twee sessies op één dag', gisteren:{t:'rest', n:'Rustdag'}, vandaag:{t:'run', n:'3 × 2 km @ 4:40–4:45', km:10, min:55, wu:'WU_RUNQ', cd:'CD_RUN'}, ook:[{t:'strength_upper', n:'Upper A (chest-focus)', min:60, wu:'WU_UPPER'}], morgen:{t:'bike', n:'KICKR easy 45–60 min', min:50}, check:{slaap:4, spier:2, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'P5', noot:'Zoals di 10 nov in je plan: kwaliteit lopen en Upper A op één dag.'},
  slaap:{n:'Slechte nachtrust', gisteren:{t:'run', n:'Rustige duurloop', km:8, min:46, rpe:3}, vandaag:{t:'easy', n:'Easy 6 km'}, morgen:{t:'strength_upper', n:'Upper A'}, check:{slaap:1, spier:3, pijn:0, rug:0}, oura:{ready:'laag'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'H1'},
  belasting:{n:'Hoge trainingsbelasting', gisteren:{t:'run', n:'Duurloop', km:14, min:78, rpe:5}, vandaag:{t:'easy', n:'Easy 8 km'}, morgen:{t:'interval', n:'Intervallen'}, check:{slaap:3, spier:4, pijn:0, rug:0}, oura:{ready:'normaal'}, belasting:{week:'hoger', ratio:1.35}, aandacht:FOCUS, dosis:{enkel:{gedaan:1, doel:5}}, verwacht:'H3'},
  kracht:{n:'Zware krachttraining', gisteren:{t:'rest', n:'Rustdag'}, vandaag:{t:'strength_lower', n:'Lower B zwaar', wu:'WU_LOWER'}, morgen:{t:'easy', n:'Rustige duurloop'}, check:{slaap:4, spier:1, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'P2'},
  duurloop:{n:'Na de lange duurloop', gisteren:{t:'run', n:'Lange duurloop', km:24, min:131, rpe:7}, vandaag:{t:'rest', n:'Rustdag'}, morgen:{t:'strength_lower', n:'Lower A'}, check:{slaap:3, spier:5, pijn:0, rug:1}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'D1'},
  interval:{n:'Intervaltraining', gisteren:{t:'easy', n:'Easy 6 km', min:34}, vandaag:{t:'interval', n:'Drempel 4 × 8 min', wu:'WU_RUNQ', cd:'CD_RUN'}, morgen:{t:'strength_upper', n:'Upper B'}, check:{slaap:4, spier:2, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'I1'},
  fiets:{n:'Na een lange fietsrit', gisteren:{t:'bike', n:'Duurrit', min:165, rpe:5}, vandaag:{t:'rest', n:'Rustdag'}, morgen:{t:'run', n:'Rustige duurloop'}, check:{slaap:4, spier:3, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'F1'},
  zwem:{n:'Zwemtraining', gisteren:{t:'run', n:'Rustige duurloop', km:8, min:45, rpe:3}, vandaag:{t:'swim', n:'Zwemmen 2 km techniek'}, morgen:{t:'bike', n:'KICKR Z2'}, check:{slaap:4, spier:2, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'P4', noot:'Er staan nu geen zwemsessies in je plan. Dit scenario laat zien wat er gebeurt als dat verandert.'},
  brick:{n:'Bricktraining', gisteren:{t:'rest', n:'Rustdag'}, vandaag:{t:'brick', n:'Fiets 60 min + loop 20 min', wu:'WU_BIKE'}, morgen:{t:'rest', n:'Rustdag'}, check:{slaap:4, spier:2, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'P3'},
  wedstrijd:{n:'Wedstrijddag', gisteren:{t:'rest', n:'Rustdag'}, vandaag:{t:'race', n:'Vondelparkloop 10 km', wu:'WU_RACE', cd:'CD_RUN'}, morgen:{t:'rest', n:'Rustdag'}, check:{slaap:3, spier:1, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'P1'},
  bergdag:{n:'Dag voor de bergtocht', gisteren:{t:'run', n:'Rustige duurloop', km:10, min:58, rpe:4}, vandaag:{t:'rest', n:'Rustdag'}, morgen:{t:'hike', n:'Bergtocht', hm:1200, km:22}, check:{slaap:4, spier:2, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'B1'},
  meerdaags:{n:'Meerdaagse bergbelasting', gisteren:{t:'hike', n:'Bergtocht dag 2', hm:1400, min:390}, vandaag:{t:'hike', n:'Bergtocht dag 3', hm:900}, morgen:{t:'rest', n:'Rustdag'}, meerdaags:2, check:{slaap:3, spier:5, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:0, doel:5}}, verwacht:'M1'},
  pijn:{n:'Gemelde pijn', gisteren:{t:'strength_lower', n:'Lower A'}, vandaag:{t:'easy', n:'Easy 6 km'}, morgen:{t:'rest', n:'Rustdag'}, check:{slaap:3, spier:3, pijn:0, rug:5}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'V1'},
  geendata:{n:'Onvoldoende gegevens', gisteren:{t:'run', n:'Rustige duurloop', km:9, min:51, rpe:null}, vandaag:{t:'interval', n:'Drempel 4 × 8 min', wu:'WU_RUNQ'}, morgen:{t:'rest', n:'Rustdag'}, check:null, oura:null, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'P2'},
  tegenstrijdig:{n:'Tegenstrijdige gegevens', gisteren:{t:'run', n:'Rustige duurloop', km:8, min:46, rpe:3}, vandaag:{t:'rest', n:'Rustdag'}, morgen:{t:'run', n:'Duurloop'}, check:{slaap:4, spier:2, pijn:0, rug:0}, oura:{ready:'laag'}, aandacht:FOCUS, dosis:{enkel:{gedaan:2, doel:5}}, verwacht:'C1'},
  genoeg:{n:'Aandachtspunt al genoeg gedaan', gisteren:{t:'run', n:'Rustige duurloop', km:8, min:46, rpe:3}, vandaag:{t:'rest', n:'Rustdag'}, morgen:{t:'run', n:'Duurloop'}, check:{slaap:4, spier:2, pijn:0, rug:0}, oura:{ready:'normaal'}, aandacht:FOCUS, dosis:{enkel:{gedaan:6, doel:5}}, verwacht:'A2'}
};

/* ---------- voortgang (FICTIEF) ----------
   V4.2.1: alles komt uit voortgang421.js (VG). Hier staan geen eigen cijfers of conclusies meer. */
const G = window.VG;
const BLOKKEN = G.BLOKKEN;
const KTW = G.METINGEN;
const GEDAAN = G.GEDAAN;
/* gevoel enkel links per week uit de sessies; null = niet getikt (geen nul, geen gemiddelde) */
const GEVOEL = G.weken('2026-W45', G.VANDAAG).map(k => { const w = G.week(k); return {wk:k, id:'enkel', side:'L', vrij:w.vrij, stijf:w.stijf, gedaan:w.gedaan, getikt:w.getikt, pijn:G.pijnStatus(w), lopend:w.lopend}; })
  .concat(G.GEVOEL_HEUP.map(x => Object.assign({id:'heupbuiger'}, x)));
const FEEDBACK = [{wk:'2026-W52', rt:'KUIT_NA', t:'Tweede set links zwaar, rechts makkelijk.'}, {wk:'2026-W51', rt:'NA_DUUR', t:'Fijn na de lange duurloop, couch stretch links strak.'}, {wk:'2026-W50', rt:'WU_BERG2', t:'Step-down links wiebelig.'}];
function weekReview(){ const w = GEDAAN[GEDAAN.length-1], vorig = GEDAAN[GEDAAN.length-2]; const g = GEVOEL.filter(x => x.id === 'enkel' && x.vrij != null && !x.lopend); const k = KTW[KTW.length-1];
  const wd = G.week(G.VANDAAG), open = G.weken('2026-W45', G.VANDAAG).map(k => G.week(k)).filter(x => x.pijnOnbekend);
  return [
    'Routines '+G.label(w.wk)+(w.lopend ? ' (loopt nog, '+G.bereik(w.wk)+')' : '')+': '+w.plan+' uit je plan, '+w.opt+' optioneel, '+w.skip+' overgeslagen. Vorige week: '+vorig.plan+', '+vorig.opt+', '+vorig.skip+'.',
    'Knie-naar-muur, laatste meting '+G.label(k.wk)+': links '+G.f1(k.L)+' cm, rechts '+G.f1(k.R)+' cm. '+G.metingZin(),
    'Ervaren bewegingsvrijheid enkel links (afgeronde weken): '+G.f1(g[g.length-1].vrij)+'/5 in '+G.label(g[g.length-1].wk)+', was '+G.f1(g[0].vrij)+'/5 in '+G.label(g[0].wk)+'. Eigen indruk, geen meting.',
    'Pijn bij Kuit en achillespees: deze week '+wd.pijnNee+' keer "geen pijn" gemeld, '+wd.pijnJa+' keer pijn.'+(open.length ? ' Niet gevraagd of niet beantwoord: '+open.map(x => x.pijnOnbekend+'× in '+G.label(x.wk)).join(', ')+'. Dat telt niet als "geen klachten".' : ''),
    'Eigen opmerking ('+G.label(FEEDBACK[0].wk)+'): "'+FEEDBACK[0].t+'"'
  ]; }

/* ---------- validaties die nog open staan ---------- */
const VALIDATIE = [
  {n:'Bewegingen', st:'open', wie:'fysio of trainer', t:'9 animaties in alle aanzichten naast een echte uitvoering leggen: richting, gewrichtshoeken, waar de rek zit.'},
  {n:'Doelgebieden', st:'open', wie:'fysio', t:'Klopt het paars per oefening? Het is een indicatie, geen gemeten spieractiviteit.'},
  {n:'Kwaliteitsstandaard figuur', st:'open', wie:'jij', t:'Kies op een echte iPhone tussen de canvas-2D, live 3D en vooraf gerenderde video. Pas daarna meer animaties maken.'},
  {n:'Prestaties op je iPhone', st:'open', wie:'jij (testpagina)', t:'Beelden per seconde en warmte bij 10 minuten speler, in Safari en als app op het beginscherm.'},
  {n:'Beslisregels en drempels', st:'open', wie:'jij en de coach', t:'Slaap ≤ 2, spierpijn ≥ 6, belasting ×1,3, duurloop ≥ 90 min, rit ≥ 120 min, bergtocht ≥ 600 hm: redelijke keuzes, geen vastgestelde waarden.'},
  {n:'Meetfout knie-naar-muur', st:'aanname', wie:'—', t:'±2 cm is een aanname. Je eigen herhaalmetingen (3× op één dag) geven een betere schatting.'},
  {n:'Streefwaarden in plan.json', st:'open', wie:'coach', t:'mobTests heeft doelen als "≥ 10 cm" en "≥ 60 s". Die zijn niet onderbouwd voor jou; voorstel: weglaten en alleen je eigen verloop tonen.'},
  {n:'Weekdoel staticGoal', st:'open', wie:'coach', t:'5 min per week voor heupbuiger, kuit, hamstring en bil. Voorstel: alleen houden voor gebieden met een aandachtspunt (nu enkel en kuit links).'},
  {n:'Duur van bestaande routines', st:'open', wie:'—', t:'Drie routines wijken af van hun samenstelling (RUG, RUG_C, MOB_THOR_C). In V3 wordt de duur altijd berekend.'},
  {n:'Spraak, wake lock, geluid', st:'open', wie:'jij', t:'Alleen in Chromium getest. iOS: geen trillen; wake lock in een PWA vanaf iOS 18.4.'}
];

window.V3 = {MAPG, regionsFor, ANIM3, NIEUW, EXTRA, DUBBEL, PLAN_N, SPORT, status, STATS, ROUT, duurMin, LAGEN, BESLIST, advies3, naam, SCEN3, FOCUS, BLOKKEN, KTW, GEDAAN, GEVOEL, FEEDBACK, weekReview, VALIDATIE};
})();

(function(){
'use strict';
/* ---------- V3.1: bibliotheek afronden (alleen prototypedata; bibliotheek.js en plan.json blijven ongewijzigd) ---------- */
// zwemmen: bestaande oefeningen die het bovenhands werk en de beenslag dekken. Eerst stond er niets onder "zwem".
const SPORTX = {zwem: ['wallslide', 'ytw', 'shcar', 'scappu', 'pullapart', 'dislocate', 'openbook', 'threadneedle', 'rollthor', 'sidereach', 'puppy', 'doorpec', 'shin', 'deadbug', 'birddog']};
const sportTags = x => { const t = (x.sport || []).slice(); for(const [sp, ks] of Object.entries(SPORTX)) if(ks.includes(x.k) && !t.includes(sp)) t.push(sp); return t; };
// soort: de bibliotheek schrijft voluit, het filter gebruikte afkortingen. Daardoor vond "Rekken", "Stabiliteit" en "Belastbaarheid" geen enkele bestaande oefening.
const SOORT_NORM = {flexibiliteit:'flex', stabiliteit:'stab', belastbaarheid:'belast'};
const soortVan = x => SOORT_NORM[x.soort] || x.soort;
const KLASSE = [
  {id:'mobiliteit', n:'Mobiliteit', def:'Actief bereik dat je zelf beheerst, in beweging. Doel: bereik bruikbaar maken (bijv. enkel naar voren onder controle).', meet:'knie-naar-muur, actieve beenheffing'},
  {id:'flex', n:'Rekken (flexibiliteit)', def:'Passief bereik vergroten door vast te houden. Effect vooral op rektolerantie; niet als warming-up vlak voor sprint of sprongen.', meet:'bereik in rust'},
  {id:'belast', n:'Belastbaarheid', def:'Weefsel sterker maken met opbouwende belasting (pees, spier). Geeft vermoeidheid: niet vlak voor een training, wel na een rustige of op een losse dag.', meet:'aantal herhalingen of gewicht, pijn de dag erna'},
  {id:'stab', n:'Stabiliteit', def:'Houding vasthouden tegen een verstoring.', meet:'tijd of herhalingen zonder compensatie'},
  {id:'activatie', n:'Activatie', def:'Spieren aanzetten vlak voor belasting, licht en kort.', meet:'geen'},
  {id:'techniek', n:'Techniek', def:'Bewegingspatroon oefenen (loopscholing, scharnieren).', meet:'kwaliteit, liefst op video'},
  {id:'ontspanning', n:'Ontspanning', def:'Afschakelen. Geen fysiek doel.', meet:'geen'}];
const HERKLASSE = [
  {k:'askip', van:'activatie', naar:'techniek', waarom:'Loopscholing traint het patroon; activatie is bijzaak.'},
  {k:'strides', van:'activatie', naar:'techniek', waarom:'Versnellingen zijn loopsnelheid en techniek, geen aanzetoefening.'},
  {k:'calfdrop', van:'belastbaarheid', naar:'samenvoegen met calfslow', waarom:'Zelfde beweging; één kaart met dosering.'},
  {k:'wankle', van:'mobiliteit', naar:'mobiliteit, stap 2 van ankle rocks', waarom:'Geen eigen oefening maar progressie.'},
  {k:'cossack', van:'mobiliteit', naar:'mobiliteit (onder belasting)', waarom:'Klopt, maar zwaarder dan de rest: niet in een warming-up voor een rustige loop.'}];
// dubbelingen: per groep een besluit, niet alleen een signaal
const BESLUIT_DUBBEL = {
  'Heupbuiger in kniestand': {besluit:'samenvoegen', tot:'Heupbuiger in kniestand, 3 niveaus', houd:['hfkneel','hfreach','couch'], waarom:'Eén kaart, niveau kies je. hfreach blijft de standaard in je warming-up (4× per week in je plan).'},
  'Bilspier-rek': {besluit:'samenvoegen', tot:'Bilspier-rek, 3 houdingen', houd:['fig4sup','fig4','pigeon'], waarom:'Zelfde doel. Pigeon alleen als de knie het toelaat.'},
  'Langzaam zakken op een trede': {besluit:'samenvoegen', tot:'Langzame calf raise op trede', houd:['calfslow'], waarom:'calfdrop wordt een variant (alleen zakken). Blijft belastbaarheid.'},
  'Enkel naar voren': {besluit:'houden als progressie', tot:'Ankle rocks, stap 1 en 2', houd:['anklerock','wankle'], waarom:'Gewicht is stap 2.'},
  'Vijf hamstringvarianten': {besluit:'terug naar twee plus kuit', tot:'Hamstring actief (floss) en rustig (doorham)', houd:['floss','doorham'], waarom:'hamrock gaat op in floss; wallcalf en dogpedal horen bij kuit. wallcalf staat 4× per week in je plan, dus die blijft zeker.'},
  'Rotatie bovenrug': {besluit:'twee houden', tot:'Open book en thread the needle', houd:['openbook','threadneedle'], waarom:'qrot overlapt met thread the needle en vervalt als aparte kaart.'},
  'Rug en zijkant in kniestand': {besluit:'houden, niet stapelen', tot:'Drie kaarten, maximaal één per routine', houd:['sidereach','puppy','childpose'], waarom:'Verschillend doel, maar te veel gelijk in één routine.'}};
// weekdosis: wat de 5 minuten per week onderbouwt, en hoe zeker dat is
const DOSIS = [
  {n:'Enkel links, 5 min per week mobiliteit', basis:'Aanname, geen norm. Er is geen vastgestelde weekdosis voor enkelmobiliteit. Voor statisch rekken noemt een overzichtsstudie (Thomas e.a., 2018, Int J Sports Med) ongeveer 5 minuten per spiergroep per week als ondergrens voor meer bereik; die bron heb ik niet opnieuw nagelezen. Controleer hem voordat je erop bouwt.', zeker:'laag', toets:'knie-naar-muur elke 2 weken; blijft het verschil 3,5 cm na 6 weken, dan dosis of aanpak herzien.'},
  {n:'Kuit en achillespees, 2–3× per week belastbaarheid', basis:'Opbouwende kuitprogramma\'s gebruiken in onderzoek vaak 2–3 sessies per week. Dat cijfer heb ik niet per bron gecontroleerd.', zeker:'matig', toets:'pijn de ochtend erna ≤ 2/10; zo niet, een stap terug.'},
  {n:'Warming-ups', basis:'Geen weekdosis: ze horen bij de sessie. Ze tellen niet mee voor een aandachtspunt, behalve de oefeningen die er letterlijk in zitten (ankle rocks in WU_RUNE en WU_LONG).', zeker:'n.v.t.', toets:'—'}];
// prioriteit animeren en valideren: gebruik in je plan (gemiddeld per week, wk 46–52) plus belang voor de Mozart Ultra (5 juni 2027)
const PRIO = [
  {k:'anklerock', pw:3.4, moz:'hoog', waarom:'aandachtspunt enkel links; klimmen en dalen', stand:'kwaliteitsproef gemaakt'},
  {k:'wallcalf', pw:4.2, moz:'hoog', waarom:'meest gebruikte oefening (WU_RUNE, WU_LONG, CD_RUN)', stand:'nog niet'},
  {k:'hfreach', pw:4.1, moz:'midden', waarom:'in bijna elke loopwarming-up', stand:'nog niet'},
  {k:'legswing', pw:4.1, moz:'midden', waarom:'in bijna elke loopwarming-up', stand:'nog niet'},
  {k:'calfslow', pw:0, moz:'hoog', waarom:'enige echte belastbaarheidsoefening voor de achillespees; KUIT_NA', stand:'nog niet'},
  {k:'stepdown', pw:0, moz:'hoog', waarom:'excentrisch bovenbeen voor lange afdalingen; nu niet in je plan', stand:'voorgesteld, niet in de bibliotheek'},
  {k:'hinge', pw:1.6, moz:'laag', waarom:'WU_LOWER, techniekrisico bij zware deadlifts', stand:'nog niet'},
  {k:'bridge', pw:1.9, moz:'laag', waarom:'veel gebruikt, eenvoudig, laag risico', stand:'nog niet'},
  {k:'wgs', pw:0.5, moz:'midden', waarom:'complex, veel foutkans zonder beeld', stand:'kwaliteitsproef gemaakt'},
  {k:'askip', pw:1.0, moz:'laag', waarom:'WU_RUNQ; drie drills, techniek', stand:'2D-animatie bestaat'},
  {k:'soleus', pw:0.9, moz:'hoog', waarom:'kuit bij gebogen knie, klimmen', stand:'nog niet'},
  {k:'pullapart', pw:1.9, moz:'laag', waarom:'WU_UPPER; eenvoudig, tekst volstaat', stand:'geen animatie nodig'}];
const ROUT_NAAM = {AVOND:'Avond, rustig'};   // heette "5 minuten" terwijl de samenstelling 3 min is
const PRAKTISCH = [
  {rt:'WU_BERG2', punt:'Vraagt een muur en 20 m ruimte. Bij een parkeerplaats of trailstart: boom, hek of auto als steun noemen.'},
  {rt:'REC_ROLL', punt:'Vraagt foamroller en massagegun; de materiaalregel zegt nu "niets" omdat de stappen niet in de bibliotheek staan.'},
  {rt:'WU_LOWER', punt:'Begint op fiets of roeier: alleen in de sportschool. Thuis: 5 min touwtjespringen of trap.'},
  {rt:'WU_UPPER', punt:'Roeier of SkiErg en band: sportschool.'},
  {rt:'WU_RUNQ', punt:'Strides vragen 80 m vlak. Op de baan of een fietspad, niet op een trail.'},
  {rt:'AVOND', punt:'Naam zei 5 minuten, samenstelling is 3 minuten. Hernoemd.'},
  {rt:'NA_DUUR', punt:'Opgegeven 6 min, samenstelling 3 min. Opgegeven duur moet weg; de app rekent altijd.'},
  {rt:'KRACHT_ON', punt:'Opgegeven 6 min, samenstelling 3 min. Idem.'}];
{ const R3 = window.V3.ROUT; if(R3.AVOND) R3.AVOND = Object.assign({}, R3.AVOND, {n: ROUT_NAAM.AVOND}); }
Object.assign(window.V3, {SPORTX, sportTags, SOORT_NORM, soortVan, KLASSE, HERKLASSE, BESLUIT_DUBBEL, DOSIS, PRIO, ROUT_NAAM, PRAKTISCH});
})();

/* V4: gecombineerde omstandigheden en ontbrekende gegevens (fictief) */
(function(){ const S = window.V3.SCEN3, b = S.rustdag;
  const mk = o => Object.assign({}, b, o);
  Object.assign(S, {
    combi: mk({verwacht:'H5', n:'Slecht geslapen, zware benen, kwaliteit gepland', gisteren:{t:'run', n:'Duurloop', km:12, min:66, rpe:5}, vandaag:{t:'interval', n:'Drempel 4 × 8 min', wu:'WU_RUNQ', cd:'CD_RUN'}, morgen:{t:'easy', n:'Rustige duurloop'}, check:{slaap:2, spier:4, pijn:0, rug:0, benen:2}, oura:{ready:'laag'}, noot:'Drie signalen tegelijk. De module voegt niets toe; de bestaande coach beslist over de drempeltraining.'}),
    benen: mk({verwacht:'H4', n:'Zware benen, verder goed', gisteren:{t:'strength_lower', n:'Lower A'}, vandaag:{t:'easy', n:'Easy 8 km'}, morgen:{t:'rest', n:'Rustdag'}, check:{slaap:4, spier:3, pijn:0, rug:0, benen:2}, oura:{ready:'normaal'}}),
    mozart: mk({verwacht:'D1', n:'Mozart-blok: dag na een lange bergtraining', gisteren:{t:'hike', n:'Lange bergtraining', hm:1100, km:26, min:250, rpe:6}, vandaag:{t:'rest', n:'Rustdag'}, morgen:{t:'run', n:'Lange duur 28 km, heuvels'}, check:{slaap:4, spier:5, pijn:0, rug:0, benen:3}, oura:{ready:'normaal'},
      noot:'Voorbereiding op de Mozart Ultra (84 km, 4.800 hm). Bergaf belast vooral kuit en voorkant dij; de module voegt na zo\'n dag alleen comfort toe, geen extra excentrisch werk.'}),
    leeg: mk({verwacht:'-', n:'Ontbrekende gegevens', gisteren:{}, vandaag:{t:'easy', n:'Easy 6 km'}, morgen:{t:'rest', n:'Rustdag'}, check:null, oura:null, belasting:null})
  });
})();
