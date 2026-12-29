/* v4.74 (P0b): één veiligheidspoort voor herstel en mobiliteit. ACHTER EEN VLAG: S.settings.veilig2, standaard uit.
   Staat de vlag uit, dan verandert er niets: de bestaande productieregels (VW.mag, V1, de rug- en pijnregels van de app) blijven actief.

   Opbouw (zie proto/hm2/VEILIGHEID-P0B.md, per regel: bron, soort, test en status):
   - SIG: de alarmsignalen. 'globaal' blokkeert alles; anders alleen het gebied.
   - ZORG: wie je belt. 112 / huisarts of huisartsenpost / vandaag nog / afspraak.
   - EX: per oefening het gebied en de belasting (licht, belast, impact, achilles, comfort, therapeutisch).
   - evalueer(ctx, routine): pure functie, geen opslag. Uitkomst in vaste volgorde: URGENT > BLOCK_LOCAL > NEED_INFO > MODIFY > OPTIONAL.
   - Opslag in S.veilig: meldingen en blokkades. Een blokkade verdwijnt nooit vanzelf (geen datum, geen versie, geen week);
     alleen een herbeoordeling door jou sluit hem, en dat is nooit een medische vrijgave.
   Readiness, Oura, Strava, het plan en progressie zijn GEEN invoer van deze functie: ze kunnen een alarmsignaal dus niet overrulen. */
const VEILIG = (() => {
  const ZORG = {
    '112': {n: 'Bel 112', t: 'Dit kan levensbedreigend zijn. Bel 112.', r: 0},
    hap: {n: 'Bel direct je huisarts', t: 'Bel nu je huisarts. Buiten kantoortijd: de huisartsenpost. Bij levensgevaar: 112.', r: 1},
    dag: {n: 'Vandaag nog beoordelen', t: 'Laat dit vandaag nog beoordelen: bel je huisarts, buiten kantoortijd de huisartsenpost.', r: 2},
    regulier: {n: 'Laat het beoordelen', t: 'Maak een afspraak bij je huisarts, sportarts of fysiotherapeut. Tot dan geen belasting voor dit gebied.', r: 3}};
  const SIG = {
    /* v4.74.4: getoetst aan Thuisarts (NHG), gelezen op 29 december 2026. bron = pagina en "aangepast op"-datum; zonder bron = appregel.
       soort: 'alarm' = medisch alarmsignaal volgens die bron; 'appregel' = conservatieve keuze van de app; 'voorstel' = geen Nederlandse bron gevonden. */
    levens: {t: 'Levensgevaar: iemand is bewusteloos of reageert bijna niet, ademt bijna niet meer of is zo benauwd dat ademen bijna niet lukt, of de huid wordt blauw-paars', zorg: '112', globaal: true, soort: 'alarm', extra: 'Bel 112, of laat iemand anders bellen. Bij twijfel over levensgevaar ook 112.', bron: 'Thuisarts, Spoed: wie bel je; Astma: erg benauwd (28 jul 2026); Zonnesteek (14 dec 2026)'},
    borst: {t: 'Nu pijn of een zware druk op je borst die niet weggaat als je rustig zit', zorg: '112', globaal: true, soort: 'alarm', bron: 'Thuisarts, Pijn op de borst (16 nov 2026)'},
    adem: {t: 'Je ademt opeens snel of moeilijk, of ademen doet pijn', zorg: 'hap', globaal: true, soort: 'alarm', bron: 'Thuisarts, Pijn op de borst (16 nov 2026); Longembolie (20 jul 2026)'},
    flauw: {t: 'Flauwgevallen tijdens het sporten, of langer dan 3 minuten bewusteloos geweest', zorg: 'hap', globaal: true, soort: 'alarm', bron: 'Thuisarts, Flauwvallen (28 jul 2026)'},
    hart: {t: 'Tijdens of vlak na het sporten: druk of pijn op je borst, of hartkloppingen samen met moeilijk ademen of het gevoel dat je flauwvalt (ook als het weer overgaat)', zorg: 'hap', globaal: true, soort: 'alarm', extra: 'Stop met sporten. Blijft de druk, of ben je ook onrustig, misselijk en zweet je: bel 112.', bron: 'Thuisarts, Hartkloppingen (20 jul 2026); Hartkramp (23 jun 2026). "Tijdens of vlak na het sporten" is een appkeuze.'},
    trombose: {t: 'Je kuit is dik, glanst, doet pijn en is warmer dan normaal', zorg: 'hap', globaal: true, soort: 'alarm', extra: 'Ademen gaat ook moeilijker of doet pijn? Zeg dat meteen als je belt: dit kan een bloedprop in een long zijn.', geenComfort: true, bron: 'Thuisarts, Trombosebeen (6 jul 2026); Longembolie (20 jul 2026)'},
    cauda: {t: 'Je kunt niet meer plassen terwijl je moet, je kunt je plas of poep niet ophouden, of je hebt een doof gevoel rond je anus of geslachtsdelen', zorg: 'hap', globaal: true, soort: 'alarm', bron: 'Thuisarts, Pijn in je onderrug (15 jun 2026); Rug-hernia (24 dec 2026)'},
    beroerte: {t: 'Opeens een scheve mond, niet goed kunnen praten, zien of slikken, erg duizelig, of een arm of been minder goed kunnen gebruiken (ook als het weer overgaat)', zorg: '112', globaal: true, soort: 'alarm', extra: 'Schrijf op hoe laat het begon.', bron: 'Thuisarts, Beroerte herkennen (1 dec 2026); Verlamde arm of been'},
    kracht: {t: 'Rugpijn of uitstralende pijn en opeens minder kracht in je been: op je tenen of hakken staan lukt niet', zorg: 'hap', globaal: true, soort: 'alarm', bron: 'Thuisarts, Rug-hernia (24 dec 2026)'},
    achilles: {t: 'Iets voelen knappen in je achillespees, plotselinge pijn bij één stap, een kuiltje in de pees, of niet meer op je tenen kunnen staan', zorg: 'dag', globaal: true, soort: 'alarm', bron: 'Thuisarts, Achillespees-blessure (25 mrt 2026)'},
    trauma: {t: 'Gevallen of verdraaid en nu niet op je voet kunnen staan, of geen 4 stappen kunnen zetten zonder hulp', zorg: 'dag', globaal: true, soort: 'alarm', bron: 'Thuisarts, Verzwikte enkel (4 jun 2026)'},
    gewricht: {t: 'Veel pijn in een gewricht en je voelt je ziek of hebt koorts', zorg: 'hap', globaal: true, soort: 'alarm', bron: 'Thuisarts, Bacteriële gewrichtsontsteking (22 jun 2023)'},
    hoofd: {t: 'Na een val of klap op je hoofd: even bewusteloos geweest, steeds overgeven, dubbel zien of niet goed praten, hoofdpijn die steeds erger wordt, gevallen van meer dan 1 meter of 5 traptreden, of je gebruikt bloedverdunners', zorg: 'hap', globaal: true, soort: 'alarm', extra: 'Bewusteloos of een aanval na de klap: iemand anders belt 112.', bron: 'Thuisarts, Val of klap op je hoofd (17 feb 2025)'},
    hitte: {t: 'Na inspanning in de warmte: in de war, steeds overgeven, of bijna niet reageren', zorg: '112', globaal: true, soort: 'alarm', bron: 'Thuisarts, Zonnesteek (14 dec 2026); Warm weer (25 jun 2026) noemt bij verwardheid de huisarts'},
    spier: {t: 'Na zware inspanning: hele donkere (cola- of theekleurige) urine, of spierpijn, zwakte of zwelling die veel erger is dan je van die inspanning verwacht', zorg: 'hap', globaal: true, soort: 'voorstel', bron: 'geen Thuisarts-pagina gevonden; CDC/NIOSH Rhabdomyolysis signs and symptoms (alleen via zoekresultaat gezien)'},
    ziek: {t: 'Koorts of griepachtig ziek', zorg: null, globaal: true, soort: 'appregel', uitleg: 'Bij koorts geen training en geen extra routine.', bron: 'appregel; Thuisarts Koorts (2 nov 2026) voor wanneer je belt'},
    bot: {t: 'Nieuwe, plaatselijke pijn op een bot (scheen, voet, heup of lies) die erger wordt bij lopen of springen, of ook in rust', zorg: 'regulier', globaal: false, soort: 'alarm', bron: 'Thuisarts, Scheenbeenklachten (7 jul 2026); Kleine breuk in scheen- of kuitbeen (5 nov 2024)'},
    neuro: {t: 'Nieuwe of toenemende tintelingen, uitstraling of een doof gevoel', zorg: 'regulier', globaal: false, soort: 'appregel', bron: 'appregel'},
    nacht: {t: 'Pijn in rust of \u2019s nachts die aanhoudt', zorg: 'regulier', globaal: false, soort: 'appregel', bron: 'appregel'}};
  /* plek uit de pijnkaart → gebied (zelfde indeling als VW.gebieden) */
  const PLEK = {'Kuit L': 'onderbeen', 'Kuit R': 'onderbeen', 'Scheen L': 'onderbeen', 'Scheen R': 'onderbeen', 'Achilles/hiel L': 'onderbeen', 'Achilles/hiel R': 'onderbeen',
    'Knie L': 'knie', 'Knie R': 'knie', 'Heup/lies': 'heup', 'Onderrug': 'romp', 'Voet': 'onderbeen', 'Schouder': 'boven'};
  /* per oefening: gebieden en belasting. l = licht, b = belast, i = impact, a = achillesbelasting (dorsiflexie, rek of pees), c = comfort (rollen, gun), t = therapeutisch (alleen op advies) */
  const EX = {'9090': ['heup', 'l'], '9090lift': ['heup', 'b'], addrock: ['heup', 'l'], airplane: ['heup knie', 'b'], anklecar: ['onderbeen', 'l'], anklerock: ['onderbeen', 'la'],
    aslr: ['knie heup', 'l'], bander: ['boven', 'b'], birddog: ['romp', 'l'], breath: ['', 'l'], bridge: ['heup romp', 'b'], bridgemarch: ['heup romp', 'b'], calfslow: ['onderbeen', 'ba'],
    catcow: ['romp', 'l'], childpose: ['romp', 'l'], chintuck: ['boven', 'l'], clam: ['heup', 'b'], cossack: ['heup knie', 'l'], couch: ['heup knie', 'l'], curlup: ['romp', 'b'],
    deadbug: ['romp', 'l'], deepsq: ['heup knie onderbeen', 'la'], dislocate: ['boven', 'l'], dogpedal: ['onderbeen knie', 'la'], doorham: ['knie', 'l'], doorpec: ['boven', 'l'],
    drill_a: ['onderbeen knie', 'ia'], drill_b: ['onderbeen knie', 'ia'], drill_hb: ['onderbeen knie', 'ia'], fig4: ['heup', 'l'], fig4sup: ['heup', 'l'], floss: ['knie romp', 't'],
    frog: ['heup', 'l'], hamrock: ['knie', 'l'], heelslide: ['romp', 'l'], heeltoe: ['onderbeen', 'ba'], hfkneel: ['heup', 'l'], hfreach: ['heup', 'l'], hinge: ['romp heup', 'l'],
    hipcar: ['heup', 'l'], legswall: ['', 'l'], legswing: ['heup', 'l'], lungerot: ['heup knie', 'l'], openbook: ['boven', 'l'], pigeon: ['heup knie', 'l'], pogo: ['onderbeen', 'ia'],
    pressup: ['romp', 't'], pullapart: ['boven', 'b'], puppy: ['boven', 'l'], qrot: ['boven', 'l'], rollthor: ['boven', 'c'], scappu: ['boven', 'b'], shcar: ['boven', 'l'],
    shin: ['onderbeen', 'l'], sideplank: ['romp', 'b'], sidereach: ['boven', 'l'], slbalance: ['onderbeen', 'l'], slrdl: ['knie heup', 'b'], snapdown: ['knie onderbeen', 'i'],
    soleus: ['onderbeen', 'la'], stepdown: ['knie', 'b'], strides: ['onderbeen knie heup', 'ia'], suitcase: ['romp', 'b'], threadneedle: ['boven', 'l'], tibraise: ['onderbeen', 'b'],
    toesit: ['onderbeen', 'l'], wallcalf: ['onderbeen', 'la'], wallslide: ['boven', 'l'], wankle: ['onderbeen', 'ba'], wgs: ['heup', 'l'], ytw: ['boven', 'b']};
  /* stappen zonder id (foamrollen, gun, hops, joggen) herkennen aan de naam */
  function profiel(it){ const k = it && (it.k || it.ex); if(k && EX[k]) return {k, g: EX[k][0] ? EX[k][0].split(' ') : [], b: EX[k][1]};
    const n = ((it && it.n) || '').toLowerCase();
    if(/foamroller|massagegun/.test(n)) return {k: null, g: /kuit/.test(n) ? ['onderbeen'] : /quad|hamstring/.test(n) ? ['knie'] : /bil/.test(n) ? ['heup'] : ['boven'], b: 'c'};
    if(/hops|huppel|jog|inlopen|uitlopen|eerste|strides/.test(n)) return {k: null, g: ['onderbeen', 'knie', 'heup'], b: 'ia'};
    if(/lunges|squat|opwarmset/.test(n)) return {k: null, g: ['knie', 'heup'], b: 'b'};
    return {k: null, g: [], b: 'l'}; }
  const leeg = () => ({meld: [], blok: []});
  const st = S => (S && S.veilig) || leeg();
  /* ---------- de beslissing (pure functie) ----------
     ctx = {meld: [...], blok: [...]} (uit S.veilig). Andere velden worden bewust genegeerd. */
  function evalueer(ctx, rt){
    const items = (rt && rt.items) || [], out = {status: 'OPTIONAL', zorg: null, stappen: [], redenen: [], vraag: [], disclaimer: 'Geen gemeld alarmsignaal is geen medische vrijgave.'};
    const open = (ctx && ctx.blok || []).filter(b => b.open);
    const zet = s => { const R = {URGENT: 5, BLOCK_LOCAL: 4, NEED_INFO: 3, MODIFY: 2, OPTIONAL: 1}; if(R[s] > R[out.status]) out.status = s; };
    /* 1. alarmsignalen: globaal = alles stopt */
    for(const b of open){ const s = SIG[b.sig]; if(!s || !s.globaal) continue; zet('URGENT');
      if(s.zorg && (!out.zorg || ZORG[s.zorg].r < ZORG[out.zorg].r)) out.zorg = s.zorg; out.redenen.push({code: 'SIG_'+b.sig, t: s.t, extra: s.extra || s.uitleg || null}); }
    /* 2. per stap: gebiedsblokkades en klachten */
    const lok = open.filter(b => SIG[b.sig] && !SIG[b.sig].globaal), meld = (ctx && ctx.meld || []).filter(m => m.open !== false);
    items.forEach((it, i) => { const p = profiel(it), r = []; let s = 'OPTIONAL';
      const raakt = g => g === '*' || p.g.includes(g);
      if(out.status === 'URGENT') { s = 'BLOCK'; r.push('alarmsignaal'); }
      if(p.b.includes('t')){ s = 'BLOCK'; r.push('alleen op advies van een behandelaar'); }
      for(const b of lok) if(raakt(b.gebied)){ if(b.sig === 'bot' && /[ib]/.test(p.b)) { s = 'BLOCK'; r.push('mogelijke botpijn: geen impact of belasting'); }
        else if(b.sig !== 'bot'){ s = 'BLOCK'; r.push(SIG[b.sig].t.toLowerCase()); } }
      for(const m of meld){ if(!raakt(m.gebied)) continue; const belast = /[bi]/.test(p.b), sc = m.score;
        if(p.b.includes('c') && (m.zwelling || m.nieuw)){ s = 'BLOCK'; r.push('niet rollen of masseren op een nieuwe of gezwollen plek'); continue; }
        if(m.achilles && p.b.includes('a') && !(m.grenzen && m.achilles === 'midden')){ s = 'BLOCK'; r.push('achillesklacht'+(m.achilles === 'insertie' ? ' bij de hiel' : m.achilles === 'onbekend' ? ' (plek onbekend)' : '')+': geen rek, diepe enkelbuiging, heel-drop of sprongen'); continue; }
        if(m.aard === 'scherp' || m.aard === 'bot' || m.functie){ s = 'BLOCK'; r.push(m.functie ? 'je kunt minder dan normaal' : m.aard === 'bot' ? 'pijn op het bot' : 'scherpe pijn'); continue; }
        if(m.soort === 'spierpijn'){ if(belast && m.functie) { s = 'BLOCK'; r.push('spierpijn met minder functie'); } continue; }
        if(sc == null){ if(belast){ s = s === 'BLOCK' ? s : 'NEED_INFO'; r.push('pijnscore ontbreekt'); out.vraag.push('score'); } continue; }
        if(m.nieuw === undefined && !m.verloop){ if(belast){ s = s === 'BLOCK' ? s : 'NEED_INFO'; r.push('nieuw of bekend?'); out.vraag.push('nieuw'); } continue; }
        if(m.nieuw || m.verloop === 'slechter'){ if(belast){ s = 'BLOCK'; r.push(m.nieuw ? 'nieuwe klacht ('+sc+'/10)' : 'klacht wordt erger'); } else if(s !== 'BLOCK'){ s = 'MODIFY'; r.push('alleen als het niets oproept; stop bij toename'); } continue; }
        if(sc >= 5 || (sc >= 3 && !m.grenzen)){ if(belast){ s = 'BLOCK'; r.push('bekende klacht '+sc+'/10'+(sc < 5 ? ', geen vastgelegde grenzen van een behandelaar' : '')); } continue; }
        if(s === 'OPTIONAL'){ s = 'MODIFY'; r.push('bekende klacht '+sc+'/10: let op hoe het reageert'); } }
      out.stappen.push({i, k: p.k, n: it.n || p.k, s, r});
      if(s === 'BLOCK' && out.status !== 'URGENT') zet('BLOCK_LOCAL'); else if(s === 'NEED_INFO') zet('NEED_INFO'); else if(s === 'MODIFY') zet('MODIFY'); });
    for(const m of meld) if(m.plek && !m.gebied){ zet('NEED_INFO'); out.vraag.push('gebied'); }
    for(const b of lok) if(!b.gebied){ zet('NEED_INFO'); out.vraag.push('gebied'); }
    out.stop = out.status === 'URGENT' || out.status === 'BLOCK_LOCAL' || out.status === 'NEED_INFO';
    return out; }
  /* v4.74.2 (K2, K3): wat de ochtendcheck van de poort moet weten. Pure functie: open alarmsignalen (alles stopt)
     en gebieden met een open blokkade of een achillesklacht zonder vastgelegde grenzen. */
  function dag(ctx){ const open = (ctx && ctx.blok || []).filter(b => b.open), out = {alarm: [], zorg: null, gebieden: []};
    for(const b of open){ const s = SIG[b.sig]; if(!s) continue;
      if(s.globaal){ out.alarm.push({sig: b.sig, t: s.t, extra: s.extra || s.uitleg || null}); if(s.zorg && (!out.zorg || ZORG[s.zorg].r < ZORG[out.zorg].r)) out.zorg = s.zorg; }
      else if(b.gebied && !out.gebieden.includes(b.gebied)) out.gebieden.push(b.gebied); }
    for(const m of (ctx && ctx.meld || [])) if(m.open !== false && m.achilles && !(m.grenzen && m.achilles === 'midden') && !out.gebieden.includes('onderbeen')) out.gebieden.push('onderbeen');
    return out; }
  /* progressie: alleen een voorstel, en alleen als alles bekend en rustig is. De app past nooit zelf iets aan. */
  function progressie(ctx, h){ const why = [];
    if((ctx.blok || []).some(b => b.open)) why.push('er is een open blokkade');
    const G = h && (h.gebieden || (h.gebied ? [h.gebied] : null));   /* v4.74.3: een mobiliteitsgebied kan meer lichaamsgebieden raken */
    if((ctx.meld || []).some(m => m.open !== false && (!G || !m.gebied || G.includes(m.gebied)))) why.push('er is een klacht in dit gebied');
    if(!h || (h.vergelijkbaar || 0) < 2) why.push('minder dan 2 vergelijkbare uitvoeringen');
    if(!h || h.reserve !== 'ruim') why.push('reserve onbekend of niet ruim');
    if(!h || h.ochtend == null) why.push('reactie de ochtend erna onbekend');
    else if(h.ochtend === 'slechter') why.push('de ochtend erna slechter');
    if(h && h.fase === 'taper') why.push('taper');
    return {mag: why.length === 0, why, wat: 'hooguit één ding: 1–2 herhalingen, óf 5 s langer, óf minder steun',
      let: 'Uitvoering en bewegingskwaliteit meet de app niet; dat beoordeel je zelf.'}; }
  /* ---------- opslag (S.veilig) ---------- */
  const id = () => 'v'+Date.now().toString(36)+Math.random().toString(36).slice(2, 6);
  function meld(S, m){ S.veilig = S.veilig || leeg(); const r = Object.assign({id: id(), ts: new Date().toISOString(), open: true}, m);
    if(r.score !== null && r.score !== undefined && !(r.score >= 0 && r.score <= 10)) r.score = null;
    r.gebied = r.gebied || PLEK[r.plek] || null;
    S.veilig.meld.push(r);
    for(const sg of (m.signalen || [])) if(SIG[sg] && !S.veilig.blok.some(b => b.open && b.sig === sg && (SIG[sg].globaal || b.gebied === r.gebied)))
      S.veilig.blok.push({id: id(), sig: sg, gebied: SIG[sg].globaal ? '*' : r.gebied, sinds: r.ts, meld: r.id, open: true, herb: []});
    return r; }
  /* herbeoordeling: jij legt vast wie het beoordeelde en wat er is afgesproken. Een acuut alarmsignaal sluit alleen na een zorgverlener. */
  function herbeoordeel(S, blokId, h){ const b = st(S).blok.find(x => x.id === blokId); if(!b) return {ok: false, why: 'niet gevonden'};
    const s = SIG[b.sig] || {}, acuut = s.zorg === '112' || s.zorg === 'hap' || s.zorg === 'dag';
    if(acuut && !(h && h.door === 'zorgverlener')) return {ok: false, why: 'Dit signaal sluit pas als een zorgverlener het heeft beoordeeld.'};
    if(!h || !h.tekst) return {ok: false, why: 'Schrijf kort op wat er is afgesproken.'};
    b.herb.push({ts: new Date().toISOString(), door: h.door, tekst: h.tekst}); b.open = false; b.dicht = new Date().toISOString();
    return {ok: true, let: 'Vastgelegd. Dit is geen medische vrijgave: volg wat je behandelaar zei.'}; }
  function sluitMelding(S, mid, tekst){ const m = st(S).meld.find(x => x.id === mid); if(!m || !tekst) return false; m.open = false; m.dicht = {ts: new Date().toISOString(), tekst}; return true; }
  const aan = S => !!(S && S.settings && S.settings.veilig2);
  return {ZORG, SIG, EX, PLEK, profiel, evalueer, dag, progressie, meld, herbeoordeel, sluitMelding, aan, leeg};
})();
if(typeof module !== 'undefined') module.exports = VEILIG;
