/* V3 · geïntegreerd prototype. Bootst de bestaande app na (kopie van de stylesheet van main) en laat zien waar herstel en mobiliteit landen:
   Vandaag (trainingskaart, Nog te doen, Morgen), het sessiescherm (Voorbereiden), Meer → Herstel en mobiliteit (de Studio).
   Fictieve gegevens. Niets wordt opgeslagen. */
(function(){
'use strict';
const VG = window.VG;
const $ = s => document.querySelector(s); const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const V = window.V3, LIB = window.LIB, R = V.ROUT; window.ANIM = V.ANIM3; const F = window.FEIT;
const Q = new URLSearchParams(location.search);
const st = {scen: Q.get('s') || 'rustdag', stab: 'overzicht', btab: 'kies', map: {view:'achter', sel:{id:'kuit', side:'L'}}, q:'', f:{sport:null, soort:null, status:null, regio:null, klasse:null, beeld:null, fav:null}, k:{doel:null, omg:null, sport:null}, meer:0,
  fav: new Set(['anklerock', 'couch', '9090', 'KUIT_NA', 'WU_BERG2']), res: {}, log: [], recent: ['KUIT_NA', 'NA_DUUR', 'WU_BERG2'], eigen: [], weg: false};
const NAAM_T = {run:'Lopen', easy:'Lopen', interval:'Lopen', rest:'Rust', strength_lower:'Kracht', strength_upper:'Kracht', bike:'Fietsen', swim:'Zwemmen', brick:'Fietsen en lopen', race:'Wedstrijd', hike:'Bergtocht'};
const TC = {run:'#8CC7A1', easy:'#8CC7A1', interval:'#8CC7A1', rest:'#6b7280', strength_lower:'#A58AD8', strength_upper:'#A58AD8', bike:'#BBA5E4', swim:'#8EC5E8', brick:'#BBA5E4', race:'#D98C5F', hike:'#D98C5F'};
const scen = () => V.SCEN3[st.scen]; const adv = () => V.advies3(scen(), F);
const res = id => F.status(id);
const dur = id => R[id] ? V.duurMin(R[id]) : null;
const naam = id => V.naam(id);
const libOf = k => LIB.find(x => x.k === k) || V.NIEUW.find(x => x.k === k);

/* wat vandaag over een routine vaststaat, in één korte regel: voor tegels (favorieten, recent, Meer) */
const vandaagTxt = id => { const r = res(id), v = F.veilig(); const parts = [];
  if(r) parts.push(r.status === 'voltooid' ? 'vandaag gedaan' : r.status === 'oefenmodus' ? 'vandaag geoefend' : 'vandaag '+({gedeeltelijk:'deels gedaan', afgebroken:'afgebroken', overgeslagen:'niets gedaan'}[r.status] || r.status));
  if(F.verborgen(id)) parts.push('niet vandaag');
  if(R[id] && staatId(id) && staatId(id).staat === 'geblokt') parts.push('past vandaag niet');
  if(v && R[id] && ksVan(R[id]).some(k => v.ks.includes(k))) parts.push('bevat een oefening met pijn');
  return parts.join(' · '); };
const resTxt = r => r.status === 'voltooid' ? 'Gedaan · '+r.voltooid+' van '+r.totaal+' stappen'
  : r.status === 'gedeeltelijk' ? 'Deels gedaan · '+r.voltooid+' van '+r.totaal+' stappen, telt niet als gedaan'
  : r.status === 'afgebroken' ? 'Afgebroken bij stap '+r.gestoptBij+(r.gestoptFase === 'prep' ? ' (voorbereiding)' : '')+(r.gestoptDoor === 'pijn' ? ' wegens pijn' : r.gestoptDoor === 'onderbroken' ? ', onderbroken' : '')+' · telt niet als gedaan'
  : r.status === 'oefenmodus' ? 'Geoefend · telt niet als gedaan' : r.status === 'overgeslagen' ? 'Niets gedaan · alles overgeslagen' : '';

/* ---------- miniaturen (eindhouding, gecachet) ---------- */
const TH = {};
function thumb(exId){ if(TH[exId]) return TH[exId]; const ex = window.EXS[exId]; if(!ex) return null; const cv = document.createElement('canvas'); cv.width = 160; cv.height = 160;
  cv.style.width = '80px'; cv.style.height = '80px'; document.body.appendChild(cv); const f = new R2C.Fig2C(cv, ex, {ghost:false, arrow:false, dpr:2, pad:4}); f.render(f.kt.end);
  const u = cv.toDataURL('image/png'); cv.remove(); return TH[exId] = u; }
const KLGLYF = {bereik:'↺', stabiliteit:'▣', kracht:'▲', belastbaarheid:'◆', voorbereiding:'›', herstel:'◌'};
const thHtml = k => { const v = window.VID4 && VID4[k]; if(v) return '<span class="th th-v"><img src="'+v.src+'.jpg" alt="" width="64" height="64" loading="lazy"></span>';
  const a = BEELD.exId(k); const u = a && thumb(a); const kl = window.VW && VW.klasse(k);
  return '<span class="th">'+(u ? '<img src="'+u+'" alt="" width="64" height="64" style="width:100%;height:100%">' : '<span class="no" aria-hidden="true"><i>'+(KLGLYF[kl] || '·')+'</i></span>')+'</span>'; };

/* ---------- schil ---------- */
const TABS = {vandaag:'Vandaag', week:'Plan', coach:'Coach', inzicht:'Voortgang', seizoen:'Seizoen', meer:'Meer'};
function route(){ const h = (location.hash || '#vandaag').slice(1); return ['vandaag','sessie','meer','studio','elders'].includes(h) ? h : 'vandaag'; }
function go(h){ if(location.hash === '#'+h) render(); else location.hash = h; window.scrollTo(0, 0); }
function render(){ const r = route(); const back = $('#back'); back.style.display = ['sessie','studio'].includes(r) ? '' : 'none';
  $('#prev').style.display = $('#next').style.display = r === 'vandaag' ? '' : 'none';
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === ({vandaag:'vandaag', sessie:'vandaag', meer:'meer', studio:'meer', elders:st.elders})[r]));
  const v = $('#view'); v.innerHTML = r === 'vandaag' ? vVandaag() : r === 'sessie' ? vSessie() : r === 'meer' ? vMeer() : r === 'studio' ? vStudio() : vElders();
  $('#htitle').textContent = r === 'vandaag' ? 'Vandaag, do 24 dec · week 52' : r === 'sessie' ? 'Training' : r === 'meer' ? 'Meer' : r === 'studio' ? 'Herstel en mobiliteit' : TABS[st.elders];
  after(r); }

/* ---------- Vandaag ---------- */
function strip(){ const d = [['ma',21],['di',22],['wo',23],['do',24],['vr',25],['za',26],['zo',27]];
  return '<div class="strip">'+d.map(([a, n], i) => '<button class="'+(n === 24 ? 'sel td' : '')+'">'+a+'<b>'+n+'</b><span class="terr"><i style="height:'+[27,72,77,60,30,85,0][i]+'%"><u style="height:'+(i < 3 ? 100 : 0)+'%"></u></i></span><span class="dot '+(i < 3 ? 'ok' : 'todo')+'"></span></button>').join('')+'</div>'; }
function status(){ const c = scen().check;
  const dial = n => '<svg class="v6dial" viewBox="0 0 96 96" width="96" height="96" aria-hidden="true"><circle cx="48" cy="48" r="38" fill="none" stroke="var(--line)" stroke-width="6"/>'+(n != null ? '<circle cx="48" cy="48" r="38" fill="none" stroke="var(--pur)" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="'+n+' 100" transform="rotate(-90 48 48)"/>' : '')+'<text x="48" y="53" text-anchor="middle" class="v6dn">'+(n == null ? '–' : n)+'</text><text x="48" y="69" text-anchor="middle" class="v6ds">readiness</text></svg>';
  if(!c) return '<section class="v6status"><div class="v6dw">'+dial(null)+'</div><div class="v6t"><h2 class="v6h1">Eerst je ochtendcheck</h2><p class="v6sub">Twintig seconden. Daarna staat het advies klaar.</p><div class="row"><button class="btn pri">Ochtendcheck invullen</button></div></div></section>';
  const n = Math.round(30 + c.slaap*10 - (c.spier||0)*2); return '<section class="v6status"><div class="v6dw">'+dial(n)+'</div><div class="v6t"><h2 class="v6h1">'+(c.slaap <= 2 ? 'Rustig aan vandaag' : 'Klaar voor je dag')+'</h2><p class="v6sub">Slaap '+c.slaap+'/5, spierpijn '+(c.spier||0)+'/10'+(scen().oura ? ', Oura '+scen().oura.ready : '')+'. <span class="fict">fictief</span></p></div></section>'; }
function vVandaag(){ const s = scen(), a = adv(), v = s.vandaag; let h = strip() + status();
  const plan = a.items.filter(x => x.plan);
  const vg = F.veilig(); const lp = F.lopend();
  if(lp && R[lp.rt]) h += '<div class="card rm-lopend" role="status"><div class="rk"><i></i>Herstel en mobiliteit · onderbroken</div><h3>'+esc(lp.naam)+'</h3><p>Gestopt bij stap '+lp.stap+' van '+lp.totaal+', niet afgerond. Telt pas als je hem afmaakt.</p><div class="row"><button class="btn pri" data-hervat="1">Hervatten</button><button class="btn" data-afsluit="1">Afsluiten als afgebroken</button></div></div>';
  if(vg) h += '<div class="card rm-pijn" role="status"><div class="rk"><i></i>Pijn gemeld</div><p>Bij '+esc(vg.naam)+' ('+esc(vg.bron)+'). Herstel en mobiliteit stelt vandaag niets meer voor. Bij je volgende ochtendcheck beslist je pijnscore weer.</p><button class="btn link" data-nieuwecheck="1">Prototype: volgende ochtendcheck nabootsen</button></div>';
  h += '<div class="day today"><h2>Training vandaag</h2>';
  const alle = [v].concat(s.ook || []);
  if(v.t === 'rest') h += '<div class="card"><b>Rustdag</b><div class="small">Niets gepland.</div></div>';
  else for(const v of alle){ const plan = alle.length > 1 ? a.items.filter(x => x.plan && (x.wanneer === 'vóór '+v.n || x.wanneer === 'na '+v.n)) : a.items.filter(x => x.plan); h += '<article class="v6spec" style="--tc:'+(TC[v.t]||'#6b7280')+'"><div class="v6k"><span>'+esc(NAAM_T[v.t]||'')+'</span><button class="v6chk" aria-pressed="false" aria-label="Afvinken als gedaan"><span aria-hidden="true">✓</span></button></div><h3 class="v6tt s"><button class="v6tb" data-go="sessie">'+esc(v.n)+'</button></h3>';
    for(const p of plan.filter(x => x.wanneer !== 'na afloop' && !/^na /.test(x.wanneer))) h += '<button class="wu-line" data-go="sessie" style="width:100%;text-align:left;color:inherit;font:inherit;cursor:pointer"><span class="wl-ic" aria-hidden="true">'+ICON.wu+'</span><span><b>'+esc((p.wanneer === 'in je warming-up' || /^vóór /.test(p.wanneer)) && !/^Warming-up/.test(naam(p.rt)) ? 'Warming-up: '+naam(p.rt) : naam(p.rt)+(p.opt ? ' (optioneel)' : ''))+'</b><span>'+(res(p.rt) ? resTxt(res(p.rt)) : (dur(p.rt) ? dur(p.rt)+' min · ' : '')+'staat bij Voorbereiden')+(p.pijnNoot ? ' · doe alleen wat geen pijn doet' : '')+'</span></span></button>';
    h += '<div class="v6cta"><button class="btn pri" data-go="sessie">Voorbereiding</button><button class="btn link">Details en opties</button></div></article>'; }
  if(a.geblokt && !a.items.some(x => !x.plan)) h += '<p class="small rm-geblokt" role="note"><b>'+esc(naam(a.geblokt.rt))+'</b> (je aandachtspunt '+esc(a.geblokt.n)+') past vandaag niet: '+esc(a.geblokt.redenen.join('; '))+'. <button class="btn link" data-rt="'+a.geblokt.rt+'">Voorwaarden</button></p>';
  if(a.trace.some(t => t.id === 'V1' && t.vuurt)) h += '<div class="card" style="opacity:.7"><div class="small">Bestaande rugkaart, ongewijzigd</div><b>Rug &amp; core A</b><div class="small">De app toont deze kaart al bij onderrugpijn ≥ 4. Herstel en mobiliteit voegt niets toe.</div></div>';
  h += '</div>';
  // Nog te doen: maximaal één item, alleen als er echt iets is
  // Nog te doen: alleen echte taken (bestaand). Een optionele routine is geen taak en staat er los onder, zonder teller.
  const opt = a.items.find(x => !x.plan); const todo = []; const g = s.gisteren || {};
  if(s.check) todo.push('<div class="card legs"><span class="small">Benen vandaag? · bestaand (v4.61)</span><div class="chips xs">'+[1,2,3,4,5].map(v => '<button class="chip" disabled>'+v+'</button>').join('')+'</div></div>');
  if(g.t && g.t !== 'rest' && g.rpe == null) todo.push('<div class="card"><div class="small">Gisteren · uit Strava</div><b>Hoe zwaar was '+esc(g.n || 'je training')+'?</b> <span class="small">RPE 1–10 · bestaand</span></div>');
  if(todo.length) h += '<section class="v6todo"><div class="secttl">Nog te doen <span class="v6cnt">'+todo.length+'</span></div>'+todo.join('')+'</section>';
  if(opt && !F.verborgen(opt.rt)) h += '<section class="rm-opt" aria-label="Optioneel"><div class="secttl">Als je wilt</div>'+recCard(a, opt)+'</section>';
  else if(opt) h += '<p class="small rm-weg">Optionele routine verborgen voor vandaag. <button class="btn link" data-weg="0" data-wrt="'+opt.rt+'">Toch tonen</button></p>';
  const tm = a.items.find(x => x.modus === 'bekijken');
  h += '<div class="secttl">Morgen</div><div class="list"><div class="li"><span>'+esc(s.morgen.n)+(tm ? '<span class="tm-tag">warming-up vóór vertrek</span>' : '')+'</span><span class="r">'+(s.morgen.hm ? s.morgen.hm+' hm' : '')+'</span></div></div>';
  h += '<p class="small" style="margin:18px 2px">Scenario "'+esc(s.n)+'", fictief.'+(s.noot ? ' '+esc(s.noot) : '')+' Wat er níet staat, is ook advies: als geen regel iets vraagt, verschijnt er niets.</p>';
  return h; }
function recCard(a, it){ const later = it.modus === 'bekijken';
  return '<div class="card rm-card"><div class="rk"><i></i>Herstel en mobiliteit · optioneel</div>'
    +(later ? '<div class="when">'+ICON.clock+' Uitvoeren: '+esc(it.wanneer)+'</div>' : '')
    +'<h3>'+esc(a.kop)+'</h3><p>'+esc(a.tekst)+'</p><div class="row">'
    +(res(it.rt) && !later ? '<p class="rm-res" data-status="'+esc(res(it.rt).status)+'">'+esc(resTxt(res(it.rt)))+'</p>' : '')
    +(later ? '<button class="btn" data-rt="'+it.rt+'">Bekijk</button>'+(staatId(it.rt).staat === 'geblokt' ? '' : '<button class="btn" data-oefen="'+it.rt+'">Oefen één keer rustig</button>')+(res(it.rt) ? '<span class="small" style="align-self:center">'+esc(resTxt(res(it.rt)))+'</span>' : '') : res(it.rt) && res(it.rt).status === 'voltooid' ? '' : startKnop(it.rt, (res(it.rt) ? 'Opnieuw' : 'Start')+' · '+dur(it.rt)+' min', {pri:false}))
    +'<button class="btn link" data-why="1">Waarom?</button><button class="btn link" data-weg="1" data-wrt="'+it.rt+'">Niet vandaag</button></div></div>'; }

/* ---------- sessiescherm, stap Voorbereiden ---------- */
function vSessie(){ const s = scen(), v = s.vandaag, a = adv(); const plan = a.items.filter(x => x.plan);
  let h = '<div class="v6sess" style="--tc:'+(TC[v.t]||'#6b7280')+'"><div class="v6k"><span>'+esc((NAAM_T[v.t]||'')+', donderdag 24 december')+'</span><span class="pill">gepland</span></div><h2 class="v6sth">'+esc(v.n)+'</h2>'
    +'<nav class="v6jr" aria-label="Trainingsstappen"><button aria-current="step" class="on"><b>1</b>Voorbereiden</button><button><b>2</b>Trainen</button><span aria-disabled="true"><b>3</b>Registreren</span><span aria-disabled="true"><b>4</b>Evalueren</span></nav>';
  h += '<div class="card"><span class="eyebrow">Doel</span><div class="small">Bestaande voorbereiding van de app (doel, tempo, als-dan-regels) blijft zoals hij is.</div></div>';
  if(!plan.length) h += '<div class="card"><span class="eyebrow">Warming-up</span><div class="small">Bij deze sessie staat geen warming-up in je plan.</div></div>';
  for(const p of plan){ const rt = R[p.rt]; h += '<div class="card"><span class="eyebrow">'+(p.wanneer === 'in de wissel' ? 'In de wissel' : p.wanneer === 'na afloop' ? 'Cooldown · na afloop, bij Evalueren' : 'Warming-up')+(p.opt ? ' · optioneel' : '')+'</span><h3 style="margin:4px 0 2px">'+esc(naam(p.rt))+'</h3>'
      +'<div class="small">'+(rt ? dur(p.rt)+' min, berekend uit de oefeningen hieronder'+(rt.opgegeven && Math.abs(rt.opgegeven - dur(p.rt)) / rt.opgegeven > 0.25 ? ' (in je plan staat '+rt.opgegeven+' min)' : '') : '')+'</div>'
      +(rt ? '<div class="xl">'+rt.items.map(itemRow).join('')+'</div>' : '')+(rt && rt.gesplitst ? '<p class="small" style="margin:8px 0 0">In je plan staat loopscholing als één oefening. Hier zijn het aparte oefeningen, elk met een eigen kaart. Alleen de A-skip heeft al een illustratie.</p>' : '')
      +'<div class="row" style="margin-top:10px"><button class="btn pri" data-play="'+p.rt+'" data-bron="plan">Start '+(p.wanneer === 'in de wissel' ? 'wissel-routine' : p.wanneer === 'na afloop' ? 'cooldown' : 'warming-up')+'</button><button class="btn" data-rt="'+p.rt+'">Waarom deze volgorde?</button></div></div>'; }
  h += '<div class="row" style="margin-top:14px"><button class="btn pri" style="flex:1">Start training</button></div></div>';
  return h; }
function itemRow(it){ const k = BEELD.sleutel(it); const l = libOf(k); const ex = it.ex ? window.EXS[it.ex] : null;
  const n = ex ? ex.n : l ? l.n : it.n; const tijd = sec => sec >= 120 ? Math.round(sec/60)+' min' : sec+' s'; const dose = it.restTxt === '20 m' ? (it.sets||1)+' × 20 m' : (it.sets > 1 ? it.sets+' × ' : '')+(it.sec ? tijd(it.sec) : it.reps ? it.reps+'×' : '')+(it.side ? ' per kant' : '');
  return '<button class="xc" data-ex="'+esc(k||'')+'"'+(k ? '' : ' disabled')+'>'+thHtml(k)+'<span><b>'+esc(n)+'</b><span class="m">'+esc(dose)+(it.restTxt && it.restTxt !== '20 m' ? ' · '+esc(it.restTxt) : '')+(it.opt ? ' · optioneel' : '')+'</span></span><span class="tail">›</span></button>'; }

/* ---------- Meer ---------- */
function li(att, ic, t, sub){ return '<button class="v6li v6mi" '+att+'><span class="v6mic" aria-hidden="true">'+ic+'</span><span class="v6mt"><b>'+t+'</b><span class="small">'+sub+'</span></span><span class="v6mtail" aria-hidden="true">›</span></button>'; }
function vMeer(){ return '<section class="card v6menu"><h3>Snel loggen</h3>'+li('', '⇄', 'Krachtsessie loggen', 'opent de logger')+li('', '☼', 'Ochtendcheck', 'bestaand')+'</section>'
  + '<section class="card v6menu"><h3>Herstel en mobiliteit</h3>'+li('data-go="studio"', '◎', 'Studio', 'lichaamskaart, oefeningen, routines, ontwikkeling')
  + st.recent.slice(0, 2).map(id => staatId(id).staat === 'geblokt' ? li('data-blok="'+id+'"', '⊘', esc(naam(id)), dur(id)+' min · recent · past vandaag niet') : li('data-play="'+id+'" data-bron="handmatig"', '▷', esc(naam(id)), dur(id)+' min · recent'+(vandaagTxt(id) ? ' · '+esc(vandaagTxt(id)) : ''))).join('')+'</section>'
  + '<section class="card v6menu"><h3>Koppelingen</h3><div class="small" style="padding:6px 2px">Strava, Google Sheet, Oura: ongewijzigd.</div></section>'
  + '<p class="small" style="margin:14px 2px">In de huidige app staat hier het blok Routines (Rug, Foamrollen, Ontspannen). V3 vervangt dat door één ingang; de routines staan in de Studio.</p>'
  + '<div style="text-align:center;margin:26px 0"><img src="img/logo-mark.png" alt="YW" width="96" height="68"></div>'; }
function vElders(){ const t = st.elders, s = scen(), a = adv(); const note = '<p class="small" style="margin:14px 2px">Nagebootst: alleen het deel dat naar herstel en mobiliteit verwijst. De rest van dit tabblad blijft zoals het is.</p>';
  if(t === 'week'){ const wu = a.items.filter(x => x.plan);
    return note + '<div class="card"><p class="lbl">Plan · do 24 dec</p><b>'+esc(s.vandaag.n)+'</b>'+(wu.length ? wu.map(x => '<div class="small" style="margin-top:4px">'+(x.wanneer === 'na afloop' ? 'Cooldown' : 'Warming-up')+': '+esc(naam(x.rt))+' · '+dur(x.rt)+' min</div>').join('') : '<div class="small">Geen warming-up in je plan.</div>')
      + '<p class="small" style="margin-top:8px">Eén regel per sessie, uit dezelfde bron als de trainingskaart. Geen eigen knoppen of advies in Plan: starten doe je vanuit Vandaag.</p></div>'
      + '<div class="card"><p class="lbl">Plan · vr 25 dec</p><b>'+esc(s.morgen.n)+'</b>'+(a.items.some(x => x.modus === 'bekijken') ? '<div class="small" style="margin-top:4px">Warming-up vóór vertrek: '+esc(naam('WU_BERG2'))+' · '+dur('WU_BERG2')+' min</div>' : '')+'</div>'; }
  if(t === 'inzicht') return note + '<div class="card"><p class="lbl">Voortgang · lichaam</p><b>Mobiliteit en tests</b><p class="small" style="margin:4px 0 8px">Knie-naar-muur, je aandachtspunten en hoe routines voelden staan in Herstel en mobiliteit. Hier staat alleen deze verwijzing, zodat niets dubbel staat. (Beslispunt: of de tests hierheen verhuizen, kies jij.)</p><button class="btn" data-ontw="1">Naar Ontwikkeling</button></div>';
  if(t === 'coach'){ const rs = F.coachRegels(zin); return note + '<div class="card"><p class="lbl">Coach · weekreview</p><b>Herstel en mobiliteit deze week</b><ul class="obs">'+V.weekReview().map(x => '<li>'+esc(x)+'</li>').join('')
      + (rs.length ? rs.map(r => '<li class="cx">'+esc(r)+'</li>').join('') : '<li>Vandaag nog geen routine gestart in dit prototype.</li>')+'</ul>'
      + '<p class="small" style="margin-top:8px">Alleen "voltooid" telt als gedaan. Deels gedaan, afgebroken en geoefend staan er zo bij, met wat er wel gebeurde. Oefenen en niet gestarte routines gaan niet naar de coach.</p></div>'; }
  return '<div class="card"><b>'+esc(TABS[t])+'</b><p class="small">Herstel en mobiliteit verandert niets aan dit tabblad.</p></div>'; }

/* ---------- Studio ---------- */
function vStudio(){ const t = st.stab;
  let h = '<div class="st-head"><div class="st-mark"><img src="img/logo-mark.png" alt="" width="34" height="24"><span>Coach Yorick</span></div><h2 class="disp st-title">Studio</h2><p class="st-sub">Beweging, herstel en belastbaarheid. Op jouw plan afgestemd.</p></div>'
    + '<div class="st-tabs" role="tablist">'+[['overzicht','Overzicht'],['bieb','Bibliotheek'],['ontw','Ontwikkeling']].map(([k, n]) => '<button role="tab" aria-selected="'+(t === k)+'" data-stab="'+k+'">'+n+'</button>').join('')+'</div>';
  return h + (t === 'overzicht' ? sOverzicht() : t === 'bieb' ? sBieb() : sOntw()); }
function sOverzicht(){ const a = adv(); const s = scen(); let h = '';
  const op = a.items.find(x => !x.plan); const weg = op && F.verborgen(op.rt); const r0 = op && res(op.rt);
  h += '<div class="card st-vandaag" style="display:flex;gap:12px;align-items:center"><div style="flex:1"><p class="lbl">Vandaag</p><b>'+esc(weg ? 'Verborgen voor vandaag' : a.kop)+'</b><div class="small">'+(weg ? esc(naam(op.rt))+' heb je op Vandaag verborgen. Hij staat nergens anders als advies.' : r0 ? esc(resTxt(r0)) : 'Hetzelfde advies als op Vandaag'+(a.items.some(x => x.plan) ? ' en in je trainingskaart' : '')+'.')+'</div></div>'+(weg ? '<button class="btn sm" data-weg="0" data-wrt="'+op.rt+'">Toch tonen</button>' : '<button class="btn sm" data-why="1">Waarom?</button>')+'</div>';
  h += '<div class="sec"><h2>Aandachtspunt</h2><span class="small">'+V.FOCUS.length+' open</span></div>';
  for(const f of V.FOCUS) h += '<div class="focus"><div class="fm" data-fmap="'+f.id+':'+f.side+'"></div><div><p class="lbl">Open sinds '+esc(f.sinds)+' <span class="fict">fictief</span></p><h3>'+esc(f.n[0].toUpperCase()+f.n.slice(1))+'</h3><p>'+esc(f.bron)+'.</p><p style="margin-top:6px">Helpt: '+esc(naam(f.rt))+', '+dur(f.rt)+' min. Sluiten doe jij of je coach, niet de app.</p><div class="row" style="margin-top:8px">'+(F.verborgen(f.rt) ? '<span class="small">Niet vandaag: je hebt dit voorstel verborgen.</span><button class="btn sm link" data-weg="0" data-wrt="'+f.rt+'">Toch tonen</button>' : F.veilig() ? '<span class="small">Vandaag geen voorstel: je meldde pijn.</span>' : staatId(f.rt).staat === 'geblokt' ? '<span class="small stt-inl">'+esc(cap(staatId(f.rt).hard[0]))+'.</span>'+startKnop(f.rt, 'Start', {sm:true}) : startKnop(f.rt, 'Start', {sm:true})+'<button class="btn sm link" data-weg="1" data-wrt="'+f.rt+'">Niet vandaag</button>')+'<button class="btn sm" data-rt="'+f.rt+'">Bekijk</button></div></div></div>';
  h += '<div class="sec"><h2>Lichaamskaart</h2><span class="small">tik een gebied</span></div>';
  h += '<div class="stage"><div class="stage-top"><div class="segc" role="group" aria-label="Aanzicht">'+[['voor','Voor'],['achter','Achter']].map(([k, n]) => '<button aria-pressed="'+(st.map.view === k)+'" data-mview="'+k+'">'+n+'</button>').join('')+'</div>'
    + '<span class="bd" style="background:rgba(8,9,12,.7)">'+ICON.dot+' aandachtspunt</span></div><div id="bmap" style="padding:56px 0 10px"></div></div><p class="stage-note">Waar oefeningen op gericht zijn. Geen diagnose en geen gemeten spieractiviteit. Links en rechts staan onder de voeten.</p>';
  const cnt = {}; for(const x of LIB) for(const r of V.regionsFor(x.g)) cnt[r] = (cnt[r]||0)+1;
  h += '<div class="rchips" role="group" aria-label="Gebieden (zelfde als de kaart)">'+Object.keys(V.MAPG).map(r => '<button data-reg="'+r+'" aria-pressed="'+(st.map.sel && st.map.sel.id === r)+'"'+(cnt[r] ? '' : ' disabled title="Nog geen oefening voor dit gebied"')+'>'+esc(KaartV3.NAAM[r])+'<span class="n">'+(cnt[r]||0)+'</span></button>').join('')+'</div>';
  if(st.map.sel) h += regionPanel(st.map.sel);
  h += '<div class="sec"><h2>Favorieten en recent</h2></div><div class="grid2">'+[...new Set(st.recent.concat([...st.fav].filter(k => R[k])))].slice(0, 4).map(id => '<button class="rtc" data-rt="'+id+'"><b>'+esc(naam(id))+'</b><span class="m">'+dur(id)+' min'+(st.fav.has(id) ? ' · ★' : '')+'</span>'+(vandaagTxt(id) ? '<span class="m rtc-st">'+esc(vandaagTxt(id))+'</span>' : '')+'</button>').join('')+'</div>';
  h += '<details class="card" style="margin-top:18px"><summary><b>Wat nog gecontroleerd moet worden</b> <span class="small">'+V.VALIDATIE.length+' punten</span></summary><ul class="val">'+V.VALIDATIE.map(x => '<li><span class="w">'+esc(x.wie)+'</span><b>'+esc(x.n)+'</b>'+esc(x.t)+'</li>').join('')+'</ul></details>';
  return h; }
function regionPanel(sel){ const id = sel.id; const xs = LIB.filter(x => V.regionsFor(x.g).includes(id)); const nw = V.NIEUW.filter(x => !LIB.some(l => l.k === x.k) && V.regionsFor(x.g).includes(id));
  const rts = Object.values(R).filter(r => r.items && r.items.some(it => { const l = libOf(it.k || ''); return l && V.regionsFor(l.g).includes(id); })).slice(0, 4);
  const meas = id === 'enkel' || id === 'kuit'; const k = V.KTW[V.KTW.length-1];
  return '<div class="rpanel"><p class="lbl">'+(sel.side ? (sel.side === 'L' ? 'Linkerkant' : 'Rechterkant')+' · ' : '')+xs.length+' oefeningen</p><h3>'+esc(KaartV3.NAAM[id])+'</h3>'
    + '<div class="lr-note">'+(meas ? '<span><b>Links en rechts</b><br>Knie-naar-muur ('+VG.label(k.wk)+'): links '+String(k.L).replace('.', ',')+' cm, rechts '+String(k.R).replace('.', ',')+' cm. Herhaald groter dan de aangenomen meetfout van ±2 cm, dus een aandachtspunt. <span class="fict">fictief</span></span>'
      : '<span><b>Links en rechts</b><br>Voor dit gebied is er geen betrouwbare meting, dus de kaart vergelijkt hier geen kanten. Wat je zelf voelt, noteer je na een routine.</span>')+'</div>'
    + '<div class="xl">'+xs.slice(0, 5).map(x => exCard(x)).join('')+'</div>'
    + (xs.length > 5 ? '<button class="btn link" data-biebreg="'+id+'">Alle '+xs.length+' in de bibliotheek</button>' : '')
    + (nw.length ? '<p class="small" style="margin:10px 0 0">Voorgesteld voor dit gebied: '+nw.map(x => esc(x.n)).join(', ')+'.</p>' : '')
    + (rts.length ? '<p class="lbl" style="margin-top:14px">Routines met dit gebied</p><div class="grid2" style="margin-top:6px">'+rts.map(r => '<button class="rtc" data-rt="'+r.id+'"><b>'+esc(r.n)+'</b><span class="m">'+dur(r.id)+' min</span></button>').join('')+'</div>' : '')+'</div>'; }
function exCard(x){ const s = V.status(x.k); const bl = beeldLabel(x.k), kl = VW.klasse(x.k); const bd = (kl ? '<span class="bd kl kl-'+kl+'">'+esc(VW.KLNAAM[kl].replace(/ \(.*\)$/, ''))+'</span>' : '') + '<span class="bd'+(bl === 'Geen beeld' ? ' no' : '')+'">'+bl+(bl === 'Geen beeld' ? '' : ' · niet beoordeeld')+'</span>' + (s.bestaand ? '' : '<span class="bd new">voorgesteld</span>');
  return '<div class="xc xc2"><button class="xc-main" data-ex="'+esc(x.k)+'">'+thHtml(x.k)+'<span><b>'+esc(x.n)+'</b><span class="m">'+esc((V.regionsFor(x.g).map(r => KaartV3.NAAM[r]).join(', ') || (x.g||[]).join(', ')))+'</span><span class="bds">'+bd+'</span></span></button><span class="tail"><button class="star" data-fav="'+esc(x.k)+'" aria-pressed="'+st.fav.has(x.k)+'" aria-label="Favoriet">★</button></span></div>'; }
/* bibliotheek */
const SOORTN = {mobiliteit:'Mobiliteit', flex:'Rekken', stab:'Stabiliteit', activatie:'Activatie', belast:'Belastbaarheid', ontspanning:'Ontspanning', techniek:'Techniek'};
function sBieb(){ const t = st.btab; let h = '<div class="segc" role="group" aria-label="Onderdeel" style="margin-bottom:12px">'+[['kies','Voor jou'],['rt','Routines'],['oef','Oefeningen'],['eigen','Eigen']].map(([k, n]) => '<button aria-pressed="'+(t === k)+'" data-btab="'+k+'">'+n+'</button>').join('')+'</div>';
  if(t === 'kies') return h + biebKies(); if(t === 'rt') return h + biebRt(); if(t === 'eigen') return h + biebEigen();
  const all = LIB.map(x => Object.assign({}, x)).concat(V.NIEUW.filter(x => !LIB.some(l => l.k === x.k) && !x.bestaand));
  const f = st.f, q = st.q.toLowerCase().trim();
  const SP = {hard:['hard','alle'], marathon:['hard','alle'], trail:['trail','alle'], berg:['trail','alle'], fiets:['fiets','alle'], zwem:['zwem'], tri:['zwem','fiets','hard','tri'], hyrox:['hyrox','alle'], kracht:['kracht','alle']};
  const xs = all.filter(x => (!q || (x.n+' '+(x.g||[]).join(' ')+' '+(x.pat||'')).toLowerCase().includes(q)) && (!f.sport || V.sportTags(x).some(s => SP[f.sport].includes(s)))
    && (!f.soort || V.soortVan(x) === f.soort) && (!f.regio || V.regionsFor(x.g).includes(f.regio))
    && (!f.status || (f.status === 'bestaand' ? V.status(x.k).bestaand : f.status === 'voorgesteld' ? !V.status(x.k).bestaand : f.status === 'illustratie' ? V.status(x.k).illustratie === 'animatie' : false))
    && (!f.klasse || VW.klasse(x.k) === f.klasse) && (!f.beeld || beeldLabel(x.k) === f.beeld) && (!f.fav || st.fav.has(x.k)));
  const S = V.STATS;
  h += '<input class="srch" type="search" id="q" placeholder="Zoek op naam of gebied" value="'+esc(st.q)+'" aria-label="Zoek oefeningen">';
  const chip = (k, v, n) => '<button data-f="'+k+'" data-v="'+v+'" aria-pressed="'+(f[k] === v)+'">'+n+'</button>';
  const fsel = (key, lab, opts) => '<label class="ksel"><span>'+lab+'</span><select data-fs="'+key+'"><option value="">alle</option>'+opts.map(([v, n]) => '<option value="'+esc(v)+'"'+(f[key] === v ? ' selected' : '')+'>'+esc(n)+'</option>').join('')+'</select></label>';
  const nB = b => all.filter(x => beeldLabel(x.k) === b).length;
  h += '<div class="ksels ksels3">'+fsel('klasse', 'Belasting', Object.entries(VW.KLNAAM).map(([k, n]) => [k, n[0].toUpperCase()+n.slice(1)]))+fsel('beeld', 'Beeld', [['Video', 'Video ('+nB('Video')+')'], ['Animatie', 'Animatie ('+nB('Animatie')+')'], ['Geen beeld', 'Geen beeld ('+nB('Geen beeld')+')']])+fsel('sport', 'Sport', V.SPORT.map(s => [s.id, s.n]))+'</div>';
  h += '<div class="fl" aria-label="Snel">'+chip('fav', '1', '★ Favorieten '+[...st.fav].filter(k => libOf(k)).length)+chip('status', 'voorgesteld', 'Voorgesteld '+S.voorgesteld)+chip('status', 'gecontroleerd', 'Beoordeeld door fysio 0')+'</div>';
  if(f.regio) h += '<p class="small">Gebied: <b>'+esc(KaartV3.NAAM[f.regio])+'</b> <button class="btn link" data-f="regio" data-v="'+f.regio+'">wissen</button></p>';
  const sp = f.sport && V.SPORT.find(s => s.id === f.sport);
  if(sp) h += '<div class="lr-note"><span><b>'+esc(sp.n)+'</b>: '+esc(sp.eisen.join(', '))+'. '+(sp.noot ? esc(sp.noot)+' ' : '')+'<span class="small">In je plan nu: '+V.PLAN_N[sp.plan]+' sessies van dit type.</span></span></div>';
  if(f.status === 'gecontroleerd') h += '<div class="lr-note"><span><b>Nog niets gecontroleerd.</b> Geen enkele oefening of animatie is tot nu toe door een fysio of trainer bekeken. Daarom staat "gecontroleerd" overal op nul.</span></div>';
  const N = 12 + st.meer * 24;
  h += '<p class="small" style="margin:6px 2px">'+xs.length+' van '+all.length+(xs.length === all.length ? ' · kies een belasting of zoek om te verfijnen' : '')+'</p><div class="xl">'+xs.slice(0, N).map(exCard).join('')+'</div>'+(xs.length > N ? '<button class="btn link" data-meer="1">Toon nog '+Math.min(24, xs.length - N)+'</button>' : '');
  const nm = k => esc((libOf(k)||{n:k}).n);
  h += '<details class="card" style="margin-top:16px"><summary><b>Dubbelingen: besluit</b> <span class="small">'+V.DUBBEL.length+' groepen</span></summary>'+V.DUBBEL.map(d => { const b = V.BESLUIT_DUBBEL[d.n] || {}; return '<div class="dub"><b>'+esc(d.n)+'</b> <span class="pill">'+esc(b.besluit || 'open')+'</span><div class="small">'+d.ks.map(k => (b.houd||[]).includes(k) ? '<b>'+nm(k)+'</b>' : '<s>'+nm(k)+'</s>').join(' · ')+'</div><div style="font-size:14px;color:var(--tx2);margin-top:2px">'+esc(b.tot ? b.tot+'. ' : '')+esc(b.waarom || d.advies)+'</div></div>'; }).join('')+'<p class="small" style="margin-top:10px">Doorgestreept verdwijnt als losse kaart; de code blijft bestaan (codes worden nooit hergebruikt). Voorstel, niet uitgevoerd.</p></details>';
  h += '<details class="card"><summary><b>Indeling: mobiliteit, rekken, belastbaarheid</b></summary>'+V.KLASSE.map(c => '<div class="dub"><b>'+esc(c.n)+'</b><div style="font-size:14px;color:var(--tx2)">'+esc(c.def)+'</div><div class="small">Meet je met: '+esc(c.meet)+'</div></div>').join('')+'<h3 style="margin-top:12px">Anders indelen</h3>'+V.HERKLASSE.map(r => '<div class="small" style="margin-top:6px"><b>'+nm(r.k)+'</b>: '+esc(r.van)+' → '+esc(r.naar)+'. '+esc(r.waarom)+'</div>').join('')+'</details>';
  h += '<details class="card"><summary><b>Prioriteit animeren en controleren</b></summary><p class="small">Volgorde op gebruik in je plan (gemiddeld per week, wk 46–52) en belang voor de Mozart Ultra. Geen nieuwe oefeningen om de bibliotheek te vullen.</p><ol class="prio">'+V.PRIO.map(x => '<li><b>'+nm(x.k)+'</b> <span class="small">'+(x.pw ? x.pw.toString().replace('.', ',')+'× per week' : 'niet in je plan')+' · Mozart '+esc(x.moz)+'</span><div class="small">'+esc(x.waarom)+'. '+esc(window.VID4 && VID4[x.k] ? 'Video'+((VID4[x.k].cams || []).length > 1 ? ' met '+VID4[x.k].cams.length+' camera\'s' : '')+', niet beoordeeld' : V.ANIM3[x.k] ? '2D-animatie, niet beoordeeld' : 'Nog geen beeld')+'.</div></li>').join('')+'</ol></details>';
  h += '<details class="card"><summary><b>Sporten en dekking</b></summary><table class="cov"><thead><tr><th>Sport</th><th>Vraagt vooral</th><th>Plan</th></tr></thead><tbody>'+V.SPORT.map(s => '<tr><td><b>'+esc(s.n)+'</b>'+(s.noot ? '<div class="small">'+esc(s.noot)+'</div>' : '')+'</td><td>'+esc(s.eisen.join(', '))+'</td><td>'+V.PLAN_N[s.plan]+'</td></tr>').join('')+'</tbody></table></details>';
  return h; }
function rtCard(id){ const r = R[id]; const d = dur(id); const mis = r.opgegeven && Math.abs(r.opgegeven - d) / r.opgegeven > 0.25;
  return '<button class="rtc" data-rt="'+id+'"><b>'+esc(r.n)+'</b><span class="m">'+d+' min'+(mis ? ' <span class="mx">· in je plan '+r.opgegeven+' min</span>' : '')+(r.voorstel ? ' · voorstel' : '')+(r.plan ? '' : ' · nieuw')+'</span></button>'; }
/* V4.2.1: 'Wanneer', 'Niet doen als' en 'Vandaag' komen uit één bron (voorwaarden421.js); dezelfde regels als de beslisregels. */
function vwRijen(id){ const t = window.VW && VW.tekst(id); if(!t) return '<div><dt>Wanneer</dt><dd>Geen voorwaarden vastgelegd.</dd></div>';
  const m = VW.mag(id, VW.ctxVan(scen())), plan = VW.R[id].soort === 'plan';
  return '<div><dt>Wanneer</dt><dd>'+esc(t.wanneer)+'</dd></div><div><dt>Niet doen als</dt><dd><ul class="vw-niet">'+t.niet.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul>'+(t.def.length ? '<p class="small vw-def">'+esc(t.def.join(' '))+'</p>' : '')+'</dd></div>'
    +(plan ? '' : (() => { const s2 = staatId(id); return '<div class="vw-nu" data-ok="'+(s2.staat !== 'geblokt')+'"><dt>Vandaag</dt><dd>'+(s2.staat === 'geblokt' ? 'Past vandaag niet: '+esc(s2.hard.join('; '))+'. De app start hem vandaag niet.' : s2.zacht.length ? 'De module stelt hem vandaag niet voor ('+esc(s2.zacht.join('; '))+'). Zelf starten mag.' : 'Past vandaag: niets in je plan of ochtendcheck sluit hem uit.')+'</dd></div>'; })()); }
/* V4.3 · 'Voor jou': bruikbare keuzes in plaats van alle oefeningen. Doel, omgeving en sport uit de routinegegevens (routines42.js); of hij vandaag past uit VW.startStatus. */
const META = id => (window.RT41 && RT41.rt[id]) || null;
const DOELN = {voorbereiden:'Voorbereiden', herstellen:'Herstellen', ontwikkelen:'Ontwikkelen', onderhouden:'Onderhouden'};
const DOELW = {voorbereiden:'vóór een sessie', herstellen:'comfort na afloop', ontwikkelen:'bereik of belastbaarheid opbouwen', onderhouden:'kort bijhouden'};
const OMGN = {thuis:'Thuis', sportschool:'Sportschool', hotel:'Hotel', buiten:'Buiten', berg:'In de bergen'};
const SPN = {marathon:'Marathon', ultratrail:'Ultratrail', triatlon:'Triatlon', hardlopen:'Hardlopen', kracht:'Kracht', fietsen:'Fietsen', zwemmen:'Zwemmen', hyrox:'Hyrox'};
const doelVan = id => { const m = META(id); if(m) return m.doel; const v = VW.R[id]; return v ? ({plan:'voorbereiden', comfort:'herstellen', belastend:'ontwikkelen', mobiliteit:'ontwikkelen', onderhoud:'onderhouden'})[v.soort] : null; };
function kiesRij(id){ const r = R[id], m = META(id), stt = staatId(id); const omg = st.k.omg && m && m.omg && m.omg[st.k.omg];
  const sub = [dur(id)+' min', DOELN[doelVan(id)] || ''].concat(omg && omg.st !== 'ja' ? [omg.st] : []).filter(Boolean).join(' · ');
  return '<button class="kr kr-'+stt.staat+'" data-rt="'+id+'"><span class="kr-t"><b>'+esc(r.n)+'</b><span class="m">'+esc(sub)+'</span></span><span class="kr-s">'+(stt.staat === 'aanbevolen' ? 'Aanbevolen' : stt.staat === 'geblokt' ? 'Past vandaag niet' : stt.staat === 'plan' ? 'Bij je training' : stt.zacht.length ? 'Niet voorgesteld' : 'Past vandaag')+'</span></button>'; }
function biebKies(){ const k = st.k; const SI = window.RT41 ? RT41.sport : [];
  const kandidaat = Object.keys(R).filter(id => !/^EIGEN/.test(id) && doelVan(id) && (!k.doel || doelVan(id) === k.doel)
    && (!k.omg || !META(id) || !META(id).omg || (META(id).omg[k.omg] || {}).st !== 'nee')
    && (!k.sport || !META(id) || !META(id).rel || META(id).rel[SI.indexOf(k.sport)] > 0));
  const rang = id => { const s = staatId(id); return (s.staat === 'aanbevolen' ? 0 : s.staat === 'geblokt' ? 3 : s.zacht.length ? 2 : 1) * 10 - ((k.sport && META(id) && META(id).rel ? META(id).rel[SI.indexOf(k.sport)] : 0) || 0) + (st.fav.has(id) ? -0.5 : 0); };
  const lijst = kandidaat.filter(id => doelVan(id) !== 'voorbereiden' || k.doel === 'voorbereiden').sort((a, b) => rang(a) - rang(b));
  let h = '<p class="kies-lead">Kies waarvoor je het nodig hebt. Je ziet eerst wat vandaag past.</p>';
  h += '<div class="kies-doel" role="group" aria-label="Doel">'+Object.entries(DOELN).map(([d, n]) => '<button data-kd="doel" data-kv="'+d+'" aria-pressed="'+(k.doel === d)+'"><b>'+n+'</b><span>'+DOELW[d]+'</span></button>').join('')+'</div>';
  const sel = (key, lab, opts) => '<label class="ksel"><span>'+lab+'</span><select data-ks="'+key+'"><option value="">alle</option>'+Object.entries(opts).map(([v, n]) => '<option value="'+v+'"'+(k[key] === v ? ' selected' : '')+'>'+n+'</option>').join('')+'</select></label>';
  h += '<div class="ksels">'+sel('omg', 'Waar', OMGN)+sel('sport', 'Voor', SPN)+'</div>';
  const top = lijst.slice(0, 6);
  h += '<div class="sec"><h2>'+(k.doel ? DOELN[k.doel] : 'Vandaag en daarna')+'</h2><span class="small">'+top.length+' van '+lijst.length+'</span></div><div class="krs">'+(top.length ? top.map(kiesRij).join('') : '<p class="small">Niets dat hier past. Kies een ander doel of een andere plek.</p>')+'</div>';
  if(lijst.length > 6) h += '<button class="btn link" data-btab="rt">Alle '+lijst.length+' routines met deze keuze</button>';
  if(!k.doel) h += '<p class="small kies-noot">Warming-ups staan bij je training en verschijnen hier alleen als je "Voorbereiden" kiest.</p>';
  const fav = [...st.fav]; if(fav.length) h += '<div class="sec"><h2>Favorieten</h2><span class="small">'+fav.length+'</span></div><div class="krs">'+fav.map(id => R[id] ? kiesRij(id) : libOf(id) ? '<button class="kr" data-ex="'+esc(id)+'"><span class="kr-t"><b>'+esc(libOf(id).n)+'</b><span class="m">oefening · '+esc(VW.KLNAAM[VW.klasse(id)] || '')+'</span></span><span class="kr-s">'+esc(beeldLabel(id))+'</span></button>' : '').join('')+'</div>';
  return h; }
const beeldLabel = k => { const kz = BEELD.kies(k); return kz.soort === 'video' ? 'Video' : kz.soort === '2d' ? 'Animatie' : 'Geen beeld'; };
function biebRt(){ const G = [['Bij je training (warming-up)', id => /^WU_/.test(id) || ['KRACHT_ON','BRICK_T','ZWEM_DROOG'].includes(id)], ['Na de training (comfort)', id => /^CD_|^REC_|^NA_/.test(id) || id === 'AVOND'], ['Belastbaarheid', id => id === 'KUIT_NA'], ['Onderhoud (voorstel V4.2)', id => /^ONDH_/.test(id)], ['Rug (bestaande regels)', id => /^RUG/.test(id)], ['Mobiliteit per gebied', id => /^MOB_/.test(id)]];
  const used = new Set(); let h = '<p class="small" style="margin:0 2px 8px">Duur is overal berekend uit de samenstelling, met dezelfde berekening als de speler. Waar je plan iets anders zegt, staat dat erbij.</p>';
  for(const [n, f] of G){ const ids = Object.keys(R).filter(id => !used.has(id) && f(id)); ids.forEach(i => used.add(i)); if(!ids.length) continue; h += '<div class="sec"><h2>'+n+'</h2><span class="small">'+ids.length+'</span></div><div class="grid2">'+ids.map(rtCard).join('')+'</div>'; }
  return h; }
function biebEigen(){ let h = '<p class="small" style="margin:0 2px 8px">Maximaal zes oefeningen. Wordt in dit prototype niet bewaard.</p>';
  h += '<div class="card"><b>Mijn routine</b><div class="small">'+(st.eigen.length ? Math.max(1, Math.round(window.SPELER_DUUR(eigenRt())/60))+' min, berekend' : 'nog leeg')+'</div><div class="xl">'+st.eigen.map((k, i) => '<div class="xc">'+thHtml(k)+'<span><b>'+esc((libOf(k)||{n:k}).n)+'</b></span><span class="tail"><button class="btn sm" data-eigdel="'+i+'" aria-label="Verwijder">✕</button></span></div>').join('')+'</div>';
  const w = eigenWarn(); if(w.length) h += '<div class="lr-note"><span>'+w.map(esc).join('<br>')+'</span></div>';
  h += '<div class="row" style="margin-top:10px">'+(st.eigen.length ? startKnop('EIGEN', 'Start', {rt: eigenRt(), attr: 'data-playeigen="1"'}) : '')+'</div></div>';
  h += '<p class="lbl" style="margin:14px 2px 6px">Toevoegen uit favorieten</p><div class="xl">'+[...st.fav].filter(k => libOf(k)).map(k => '<button class="xc" data-eigadd="'+esc(k)+'"'+(st.eigen.length >= 6 || st.eigen.includes(k) ? ' disabled' : '')+'>'+thHtml(k)+'<span><b>'+esc(libOf(k).n)+'</b></span><span class="tail">＋</span></button>').join('')+'</div>';
  return h; }
const eigenRt = () => ({id:'EIGEN', n:'Mijn routine', items: st.eigen.map(k => { const it = BEELD.losRt(k).items[0]; return Object.assign({}, it, {side: it.side || !it.reps}); })});
function eigenWarn(){ const w = []; const L = st.eigen.map(libOf).filter(Boolean); const bi = L.findIndex(x => x.soort === 'belast'); if(bi >= 0 && bi < L.length-1) w.push('Belastbaarheid staat beter aan het eind: daarna is die spier vermoeid.');
  const cnt = {}; for(const x of L) for(const r of V.regionsFor(x.g)) cnt[r] = (cnt[r]||0)+1; for(const [r, n] of Object.entries(cnt)) if(n >= 3) w.push(n+' oefeningen voor '+KaartV3.NAAM[r].toLowerCase()+': waarschijnlijk dubbel.'); return w; }
/* ontwikkeling */
function traject42(){ const P = window.PROG42; if(!P) return ''; const t = P.T, e = P.evalueer(t, {functioneel: st.fun || null}), m = t.metingen;
  const rij = (a, b) => '<div><dt>'+a+'</dt><dd>'+b+'</dd></div>';
  let h = '<div class="sec"><h2>Je traject</h2><span class="small">'+esc(t.gebied)+'</span></div><div class="card tr42">';
  h += '<p class="tr42-doel">'+esc(t.doel)+'</p><p class="small" style="margin:2px 0 10px">Jouw doel, '+esc(t.doelBron)+'. Aanleiding: '+esc(t.aanleiding)+'</p>';
  h += '<dl class="rt4">'+rij('Routine', esc(t.routine.n)+', '+t.routine.freq+'× per week. Goedgekeurd door '+esc(t.routine.door)+' in '+esc(t.routine.goedgekeurd)+'.')
    + rij('Meting', esc(t.meting.n)+', elke '+t.hertest.elk+' '+esc(t.hertest.eenheid)+'. Volgende: '+esc(VG.label(t.hertest.volgende))+' ('+esc(VG.bereik(t.hertest.volgende))+').')
    + rij('Zo meet je', esc(t.meting.hoe)) + rij('Meetfout', '±'+String(t.meting.fout).replace('.', ',')+' cm. '+esc(t.meting.foutUitleg)) + '</dl>';
  h += '<ol class="tr42-tl" aria-label="Metingen links">'+m.map((x, i) => '<li'+(i === 0 ? ' class="nul"' : '')+'><span>'+VG.label(x.wk)+'</span><b>'+String(x.L).replace('.', ',')+'</b><i>rechts '+String(x.R).replace('.', ',')+'</i></li>').join('')+'<li class="next"><span>'+VG.label(t.hertest.volgende)+'</span><b>?</b><i>hertest</i></li></ol><p class="small tr42-wk">Weken zijn ISO-weken. '+esc(VG.label(t.hertest.volgende))+' loopt van '+esc(VG.bereik(t.hertest.volgende))+'.</p>';
  h += '<ul class="obs">'+e.feiten.map(f => '<li>'+esc(f)+'</li>').join('')+'</ul>';
  h += '<div class="tr42-q"><p><b>Hindert het je nog bij klimmen of diep zakken?</b></p><div class="rchips" role="group" aria-label="Hindert het je nog">'+[['ja','Ja'],['minder','Minder'],['nee','Nee']].map(([v, n]) => '<button data-fun="'+v+'" aria-pressed="'+(st.fun === v)+'">'+n+'</button>').join('')+'</div></div>';
  h += '<div class="tr42-vs tr42-'+e.kl+'"><p class="lbl">Voorstel na deze hertest</p><p class="tr42-k">'+esc(e.n)+'</p><p>'+esc(e.waarom)+'</p><p class="small">'+esc(e.grens)+'</p>'
    + '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" disabled>Voorstel goedkeuren</button><button class="btn sm" disabled>Zelf iets anders kiezen</button></div><p class="small" style="margin:6px 0 0">In het prototype werken deze knoppen niet: er wordt niets opgeslagen of doorgevoerd.</p></div>';
  return h + '</div>'; }
function sOntw(){ let h = '<p class="lede" style="margin:0 2px 4px">Wat je doet, wat je meet en wat je voelt. Geen totaalscore, geen streefwaarden, geen conclusies uit kleine verschillen. <span class="fict">alle cijfers fictief</span></p>';
  h += traject42();
  h += '<div class="sec"><h2>Aandachtspunten</h2></div>'+V.FOCUS.map(f => '<div class="card"><b>'+esc(f.n)+'</b> <span class="bd new">open sinds '+esc(f.sinds)+'</span><div class="small" style="margin-top:4px">'+esc(f.bron)+'. Gekoppeld aan '+esc(naam(f.rt))+'.</div></div>').join('');
  const vd = F.vandaag();
  h += '<div class="sec"><h2>Vandaag geregistreerd</h2><span class="small">'+vd.length+'</span></div><div class="card ontw-vandaag">'+(vd.length ? '<ul class="obs">'+vd.map(r => '<li>'+esc(r.naam)+': '+esc(resTxt(r))+'</li>').join('')+'</ul>' : '<p class="small" style="margin:0">Nog niets.</p>')+'<p class="small" style="margin:6px 0 0">Dezelfde registratie als op Vandaag en bij de coach. Alleen voltooid telt als gedaan.</p></div>';
  h += '<div class="sec"><h2>Uitgevoerde routines</h2><span class="small">per week</span></div><div class="card"><div class="bars" role="img" aria-label="Routines per week: uit je plan, optioneel en overgeslagen">'+V.GEDAAN.map(w => '<div class="b'+(w.lopend ? ' lopend' : '')+'"><span class="wk">'+VG.nr(w.wk)+(w.lopend ? '*' : '')+'</span>'+(w.plan ? '<i class="p" style="height:'+w.plan*16+'px"></i>' : '')+(w.opt ? '<i class="o" style="height:'+w.opt*16+'px"></i>' : '')+(w.skip ? '<i class="s" style="height:'+w.skip*16+'px"></i>' : '')+'</div>').join('')+'</div>'
    + '<div class="leg"><span><i style="background:var(--am)"></i>uit je plan</span><span><i style="background:rgba(205,187,242,.42)"></i>optioneel</span><span><i style="background:repeating-linear-gradient(135deg,rgba(201,204,214,.5) 0 2px,transparent 2px 5px)"></i>overgeslagen</span></div>'+(V.GEDAAN.some(w => w.lopend) ? '<p class="small" style="margin:6px 0 0">* loopt nog ('+esc(VG.bereik(VG.VANDAAG))+').</p>' : '')+'</div>';
  h += '<div class="sec"><h2>Knie-naar-muur</h2><span class="small">per trainingsblok</span></div><div class="card"><svg class="ch" id="ktw" role="img" aria-label="Knie-naar-muur links en rechts per meting, met de aangenomen meetfout"></svg><div class="leg"><span><i style="background:#B49BEA"></i>links</span><span><i style="background:#C9CCD6"></i>rechts</span><span><i style="background:rgba(165,138,216,.3)"></i>band: ±2 cm aangenomen meetfout</span></div>'
    + '<details style="margin-top:8px"><summary class="small">Als tabel</summary><table class="cov"><thead><tr><th>Week</th><th>Links</th><th>Rechts</th></tr></thead><tbody>'+V.KTW.map(k => '<tr><td>'+VG.label(k.wk)+'</td><td>'+String(k.L).replace('.', ',')+' cm</td><td>'+String(k.R).replace('.', ',')+' cm</td></tr>').join('')+'</tbody></table></details>'
    + '<p class="small ktw-zin" style="margin:8px 0 0">De enige test die hier meetelt. '+esc(VG.metingZin())+'</p></div>';
  const g = V.GEVOEL.filter(x => x.id === 'enkel');
  const cel = (x, v, rgb, sc) => v == null ? '<i class="gat" title="'+(x.gedaan ? 'niet getikt' : 'geen sessie')+'">–</i>' : '<i style="background:rgba('+rgb+','+(v/5*sc).toFixed(2)+')" title="'+VG.f1(v)+'/5"></i>';
  const pc = x => '<i class="pj pj-'+(x.pijn === 'ja' ? 'ja' : x.pijn === 'nee' ? 'nee' : 'onb')+'" title="'+esc(x.pijn)+'">'+(x.pijn === 'ja' ? '!' : x.pijn === 'nee' ? '✓' : '?')+'</i>';
  h += '<div class="sec"><h2>Hoe het voelt</h2><span class="small">enkel links, eigen indruk</span></div><div class="card"><div class="dots" style="grid-template-columns:auto repeat('+g.length+',minmax(0,1fr))"><span></span>'+g.map(x => '<span style="text-align:center">'+VG.nr(x.wk)+(x.lopend ? '*' : '')+'</span>').join('')
    +'<span>vrijheid</span>'+g.map(x => cel(x, x.vrij, '165,138,216', 0.9)).join('')+'<span>stijfheid</span>'+g.map(x => cel(x, x.stijf, '201,204,214', 0.6)).join('')+'<span>pijn</span>'+g.map(pc).join('')+'</div>'
    +'<p class="small" style="margin:8px 0 0">Na een routine één tik: hoe vrij bewoog het, hoe stijf was het vooraf, en of het pijn deed. Geen meting. Een streep betekent niet getikt. Een vraagteken betekent dat de pijnvraag die week minstens één keer niet beantwoord is: dat is iets anders dan een vinkje voor geen pijn.</p></div>';
  h += '<div class="sec"><h2>Je eigen opmerkingen</h2></div><div class="card">'+V.FEEDBACK.map(f => '<div style="margin:4px 0"><span class="small">'+VG.label(f.wk)+' · '+esc(naam(f.rt))+'</span><div>'+esc(f.t)+'</div></div>').join('')+'</div>';
  h += '<div class="sec"><h2>Voor de weekreview</h2></div><div class="card"><ul class="obs ontw-export">'+coachExport().map(x => '<li>'+esc(x)+'</li>').join('')+'</ul><div class="row" style="margin-top:8px"><button class="btn sm" data-copy="1">Kopieer voor de coach</button></div><p class="small">Alleen feiten. De coach trekt de conclusie.</p></div>';
  h += '<div class="sec"><h2>Andere tests in je plan</h2></div><div class="card"><p class="small" style="margin:0">Vingertoppen–vloer, diepe squat en couch-stretch-afstand: blijven als eigen indruk, zonder streefwaarde. In plan.json staan nu doelen als "≥ 60 s"; voorstel aan de coach om die weg te laten.</p></div>';
  h += '<details class="card"><summary><b>Waar de weekdoses op rusten</b></summary>'+V.DOSIS.map(d => '<div class="dub"><b>'+esc(d.n)+'</b> <span class="pill">zekerheid '+esc(d.zeker)+'</span><div style="font-size:14px;color:var(--tx2);margin-top:2px">'+esc(d.basis)+'</div><div class="small">Toets: '+esc(d.toets)+'</div></div>').join('')+'</details>';
  return h; }

/* ---------- na het renderen ---------- */
let maps = [];
function after(r){ maps.forEach(m => m.destroy()); maps = [];
  const bm = $('#bmap'); if(bm){ const m = new KaartV3.BodyMap(bm, {view: st.map.view, h: Math.min(470, Math.round(window.innerHeight*0.52)), sel: st.map.sel, focus: V.FOCUS.map(f => ({id:f.id, side:f.side})), onPick(id, side){ st.map.sel = {id, side}; render(); const p = document.querySelector('.rpanel'); p && p.scrollIntoView({block:'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }}); maps.push(m); }
  document.querySelectorAll('[data-fmap]').forEach(el => { const [id, side] = el.dataset.fmap.split(':'); maps.push(new KaartV3.BodyMap(el, {view:'achter', h:150, sel:{id, side}, focus:[{id, side}]})); });
  const k = $('#ktw'); if(k) drawKtw(k);
  document.querySelectorAll('select[data-ks]').forEach(x => x.addEventListener('change', () => { st.k[x.dataset.ks] = x.value || null; render(); }));
  document.querySelectorAll('select[data-fs]').forEach(x => x.addEventListener('change', () => { st.f[x.dataset.fs] = x.value || null; st.meer = 0; render(); }));
  const q = $('#q'); if(q) q.addEventListener('input', () => { st.q = q.value; const pos = q.selectionStart; render(); const q2 = $('#q'); q2.focus(); q2.setSelectionRange(pos, pos); }); }
function drawKtw(svg){ const W = svg.clientWidth || 340, H = 230, pl = 34, pr = 52, pt = 14, pb = 44; const D = V.KTW; const b0 = V.BLOKKEN[0].van, x0 = 0, x1 = VG.tussen(b0, V.BLOKKEN[V.BLOKKEN.length-1].tot);
  const X = w => pl + ((typeof w === 'string' ? VG.tussen(b0, w) : w) - x0)/(x1 - x0)*(W - pl - pr), Y = v => pt + (14 - v)/(14 - 3)*(H - pt - pb);
  let s = ''; V.BLOKKEN.forEach((b, i) => { const a0 = VG.tussen(b0, b.van), a1 = VG.tussen(b0, b.tot); s += '<rect x="'+X(a0-0.5)+'" y="'+pt+'" width="'+(X(a1+0.5)-X(a0-0.5))+'" height="'+(H-pt-pb)+'" fill="'+(i % 2 ? 'rgba(255,255,255,.025)' : 'transparent')+'"/><text x="'+(X((a0+a1)/2))+'" y="'+(H-(i % 2 ? 20 : 6))+'" text-anchor="middle" font-size="11" fill="#8E929F">'+esc(b.n.split(' ')[0])+'</text>'; });
  for(const v of [4, 8, 12]) s += '<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="rgba(201,204,214,.1)"/><text x="'+(pl-6)+'" y="'+(Y(v)+4)+'" text-anchor="end" font-size="11" fill="#8E929F">'+v+'</text>';
  /* V4.3: meetfout als doorlopende band in plaats van losse staafjes; links amethist, rechts titanium; laatste waarde groot */
  for(const [key, col, band] of [['R', '#C9CCD6', 'rgba(201,204,214,.10)'], ['L', '#B49BEA', 'rgba(165,138,216,.16)']]){
    s += '<path d="'+D.map((d, i) => (i ? 'L' : 'M')+X(d.wk).toFixed(1)+' '+Y(d[key]+2).toFixed(1)).join('')+D.slice().reverse().map(d => 'L'+X(d.wk).toFixed(1)+' '+Y(d[key]-2).toFixed(1)).join('')+'Z" fill="'+band+'"/>';
    s += '<path d="'+D.map((d, i) => (i ? 'L' : 'M')+X(d.wk).toFixed(1)+' '+Y(d[key]).toFixed(1)).join('')+'" fill="none" stroke="'+col+'" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>' + D.map((d, i) => '<circle cx="'+X(d.wk)+'" cy="'+Y(d[key])+'" r="'+(i === D.length - 1 ? 4.5 : 3)+'" fill="'+(i === D.length - 1 ? col : '#0E0F15')+'" stroke="'+col+'" stroke-width="1.8"/>').join('');
    const l = D[D.length-1]; s += '<text x="'+(X(l.wk)+9)+'" y="'+(Y(l[key])+1)+'" font-size="15" font-weight="700" fill="'+col+'" style="font-variant-numeric:tabular-nums">'+String(l[key]).replace('.', ',')+'</text><text x="'+(X(l.wk)+9)+'" y="'+(Y(l[key])+14)+'" font-size="11" fill="'+col+'" opacity=".8">'+(key === 'L' ? 'links' : 'rechts')+'</text>'; }
  s += '<text x="'+pl+'" y="10" font-size="11" fill="#8E929F">cm</text>'; svg.setAttribute('viewBox', '0 0 '+W+' '+H); svg.innerHTML = s; }

/* ---------- vensters ---------- */
let lastFocus = null, sheetAnim = null;
function sheet(html){ closeSheet(true); lastFocus = document.activeElement; const sc = document.createElement('div'); sc.className = 'v3scrim'; const sh = document.createElement('div'); sh.className = 'v3sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
  sh.innerHTML = '<div class="grab"></div><button class="ib x btn sm" data-close="1" aria-label="Sluiten">✕</button>'+html; document.body.append(sc, sh); document.body.classList.add('noscroll');
  sh.setAttribute('aria-labelledby', 'shh'); requestAnimationFrame(() => { sc.classList.add('on'); sh.classList.add('on'); const h = sh.querySelector('h2'); if(h){ h.id = 'shh'; h.tabIndex = -1; h.focus(); } });
  sc.addEventListener('click', () => closeSheet()); return sh; }
function closeSheet(quick){ cancelAnimationFrame(sheetAnim); document.querySelectorAll('.v3scrim,.v3sheet').forEach(e => e.remove()); document.body.classList.remove('noscroll'); if(!quick && lastFocus && lastFocus.isConnected) lastFocus.focus(); }
function whySheet(){ const a = adv(), s = scen(); let h = '<h2>Waarom dit advies</h2><p class="small">Scenario "'+esc(s.n)+'" (fictief). Regels in lagen; een hogere laag gaat voor.</p>';
  h += '<dl class="kv"><dt>Leidend</dt><dd>'+(a.leidend.join(', ') || '—')+'</dd><dt>Ondersteunend</dt><dd>'+(a.ondersteunend.join(', ') || '—')+'</dd><dt>Ontbreekt</dt><dd>'+(a.ontbreekt.join(', ') || 'niets')+'</dd></dl>';
  h += '<ul class="trace">'+a.trace.map(t => '<li class="'+(t.vuurt ? 'on' : 'off')+'"><code>'+esc(t.id)+'</code><span><span class="ef">'+esc(V.LAGEN[t.laag].n)+': '+esc(t.n)+'</span><span class="dt">'+esc(t.data)+(t.vuurt ? ' → '+esc(t.effect) : '')+(t.bewijs ? ' · onderbouwing: '+esc(t.bewijs) : '')+'</span></span></li>').join('')+'</ul>';
  h += '<p class="lbl" style="margin-top:14px">Wie beslist wat</p><table class="cov"><tbody>'+[['De app', V.BESLIST.app], ['Jij', V.BESLIST.jij], ['De coach', V.BESLIST.coach]].map(([n, l]) => '<tr><td><b>'+n+'</b></td><td>'+l.map(esc).join('; ')+'</td></tr>').join('')+'</tbody></table>';
  h += '<p class="small" style="margin-top:10px">Geen blessurerisico, geen percentages, geen diagnose. Bij aanhoudende klachten: coach, arts of fysio.</p>'; sheet(h); }
function rtSheet(id){ const r = R[id]; if(!r) return; const a = adv(); const it = a.items.find(x => x.rt === id); const later = it && it.modus === 'bekijken'; const d = dur(id);
  let h = '<p class="lbl">'+esc(r.plan ? 'Uit je plan' : r.voorstel ? 'Voorstel' : 'Prototype')+' · '+d+' min, berekend</p><h2>'+esc(r.n)+'</h2>';
  if(!(it && it.plan)) h += staatHtml(staatId(id));
  if(r.opgegeven && Math.abs(r.opgegeven - d)/r.opgegeven > 0.25) h += '<div class="lr-note"><span>In je plan staat '+r.opgegeven+' min. Uit de oefeningen en de dosering komt ±'+d+' min. Het prototype toont de berekende duur; welke de app toont, beslis jij.</span></div>';
  { const vg = F.veilig(), pj = pijnInfo(r), rr = res(id);
    if(rr) h += '<p class="rm-res" data-status="'+esc(rr.status)+'">Vandaag: '+esc(resTxt(rr))+'</p>';
    if(F.verborgen(id)) h += '<div class="lr-note"><span>Niet vandaag: je hebt dit voorstel verborgen. Het staat nergens meer als voorstel; zelf starten kan. <button class="btn link" data-weg="0" data-wrt="'+id+'">Toch weer voorstellen</button></span></div>';
    if(vg) h += '<div class="lr-note rm-pijnnote"><span>Je meldde vandaag pijn bij '+esc(vg.meldingen.map(m => m.naam).join(', '))+'. '+(pj && pj.ks.length ? 'Deze routine bevat '+esc(pj.ks.map(k => (libOf(k)||{n:k}).n).join(', '))+'.' : 'Deze routine bevat geen oefening waarbij je pijn meldde.')+' Voor je start, vraagt de app het nog een keer.</span></div>'; }
  if(r.doel) h += '<p style="margin:6px 0">'+esc(r.doel)+'</p>'; if(r.waarom) h += '<p class="small">'+esc(r.waarom)+'</p>'; if(r.note) h += '<p class="small">'+esc(r.note)+'</p>';
  { const B = {}; LIB.forEach(x => B[x.k] = x); V.NIEUW.forEach(x => { if(!B[x.k]) B[x.k] = x; }); const m = [...new Set(r.items.map(i => (B[i.k||i.ex]||{}).mat).filter(x => x && x !== 'geen'))]; const pr = (V.PRAKTISCH.find(x => x.rt === id)||{}).punt;
    const c4 = window.CAT4 && CAT4.rt[id];
    const t4 = window.RT41 && RT41.rt[id];
    /* V4.2: één bron voor materiaal (routines42.js, afgeleid uit de oefeningen). Voorheen kwam de kaart uit een losse handtekst (CAT4) en week die bij 35 van de 36 routines af. */
    const mt = t4 ? t4.mat : m; h += '<p class="small rt-mat"><b>Nodig:</b> '+esc(mt.length ? mt.join(', ') : 'niets')+(t4 && t4.grond && t4.grond.length ? '. <b>Op de grond:</b> '+esc(t4.grond.join(', ')) : t4 ? '. Alles staand.' : '')+(pr && !t4 ? ' '+esc(pr) : '')+'</p>';
    if(t4){ const D4 = RT41.doel[t4.doel]; h += '<dl class="rt4"><div><dt>Doel</dt><dd><span class="pill rt4-'+t4.doel+'">'+esc(D4.n)+'</span> '+esc(D4.wat)+'</dd></div>'+vwRijen(id)+'<div><dt>Extra belasting</dt><dd>'+esc(D4.belasting)+'</dd></div><div><dt>Richting Mozart</dt><dd>'+esc(RT41.fase[t4.doel])+'</dd></div>'+(t4.noot ? '<div><dt>Let op</dt><dd>'+esc(t4.noot)+'</dd></div>' : '')+'</dl>';
      h += '<div class="omg"><p class="lbl">Waar ben je?</p><div class="rchips omg-seg" role="group" aria-label="Omgeving">'+RT41.omg.map(o => { const st = t4.omg[o].st; return '<button data-omg="'+o+'" data-wrt="'+id+'" aria-pressed="'+(omgeving === o)+'">'+o+(st === 'beperkt' ? ' ·' : '')+'</button>'; }).join('')+'</div>';
      if(omgeving){ const so = t4.omg[omgeving]; h += '<p class="small omg-st" data-st="'+esc(so.st)+'">'+(so.st === 'ja' ? 'Kan zo, met wat er meestal is.' : so.st === 'beperkt' ? 'Kan, maar niet alles: ' : 'Kan met een alternatief: ')+esc(so.nt.join('; '))+'</p>'; }
      else h += '<p class="small">Kies waar je bent, dan zegt de speler bij elke stap wat je in plaats van het materiaal kunt gebruiken. Dit wordt niet bewaard.</p>';
      h += '</div>'; }
    else if(c4) h += '<dl class="rt4"><div><dt>Soort</dt><dd><span class="pill rt4-'+c4.cat.split(' ')[0]+'">'+esc(c4.cat)+'</span></dd></div>'+vwRijen(id)+'<div><dt>Levert het iets op?</dt><dd>'+esc(c4.meten)+'</dd></div>'+(c4.noot ? '<div><dt>Let op</dt><dd>'+esc(c4.noot)+'</dd></div>' : '')+'</dl>'; }
  h += '<div class="xl">'+r.items.map(itemRow).join('')+'</div>';
  if(r.volgorde) h += '<p class="lbl" style="margin-top:12px">Waarom deze volgorde</p><p style="margin:4px 0;font-size:15px;color:var(--tx2)">'+esc(Array.isArray(r.volgorde) ? r.volgorde.join(' ') : r.volgorde)+'</p>';
  if(r.weg) h += '<p class="lbl" style="margin-top:10px">Bewust weggelaten</p><ul class="how">'+[].concat(r.weg).map(x => '<li>'+esc(typeof x === 'string' ? x : (x.n || '')+(x.w ? ': '+x.w : ''))+'</li>').join('')+'</ul>';
  h += '<div class="row" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">'+(later ? (staatId(id).staat === 'geblokt' ? '' : '<button class="btn" data-oefen="'+id+'">Oefen één keer rustig</button>')+'<span class="small" style="align-self:center">Uitvoeren: '+esc(it.wanneer)+'</span>' : it && it.plan ? '<button class="btn pri" data-play="'+id+'" data-bron="plan">Start</button>' : startKnop(id, 'Start'))+'<button class="btn" data-fav="'+id+'" aria-pressed="'+st.fav.has(id)+'">'+(st.fav.has(id) ? '★ Favoriet' : '☆ Favoriet')+'</button></div>';
  if(later) h += '<p class="small">Oefenen gaat op een rustiger tempo en telt niet als uitgevoerd. Morgen start je hem vanuit de trainingskaart.</p>';
  sheet(h); }
function exSheet(k){ const x = libOf(k); if(!x) return; const s = V.status(k); const kz = BEELD.kies(k, BEELD.voorkeur() === '3d' ? '2d' : BEELD.voorkeur()); const anim = kz.exId; const dub = V.DUBBEL.find(d => d.ks.includes(k)); const ext = V.EXTRA.find(e => e.k === k);
  let h = '<p class="lbl">'+(s.bestaand ? 'Bestaand in je bibliotheek' : 'Voorgesteld')+' · '+esc(SOORTN[x.soort] || x.soort || '')+'</p><h2>'+esc(x.n)+'</h2>';
  { const kl = VW.klasse(k); if(kl) h += '<p class="small ex-klasse">Belasting: <b>'+esc(VW.KLNAAM[kl])+'</b>'+(VW.PRIKKEL.includes(kl) ? '. Een trainingsprikkel met hersteltijd: buiten je plan gelden dezelfde voorwaarden als de kuitroutine.' : '.')+'</p>'; const stt = staatVan(exRt(k)); if(stt && stt.staat === 'geblokt') h += staatHtml(stt); }
  h += kz.soort === 'video' ? '<div class="ex4v"><div class="vbox"><img class="v-still" alt="" aria-hidden="true" src="'+kz.video.src+'.jpg"><video muted playsinline loop autoplay preload="metadata" poster="'+kz.video.src+'.jpg" onloadeddata="this.dataset.klaar=1" onplaying="this.dataset.klaar=1"><source src="'+kz.video.src+'.mp4" type="video/mp4"><source src="'+kz.video.src+'.webm" type="video/webm"></video></div><p class="ex-src">Video · '+esc(kz.video.camKort || '')+' · niet beoordeeld</p></div>'
    : kz.soort === '2d' ? '<div class="ex-stage"><canvas class="ex-anim" data-anim="'+anim+'"></canvas><p class="ex-src">2D'+(kz.reden ? ' · '+esc(kz.reden.toLowerCase()) : '')+'</p></div>' : '<div class="ex-none"><div class="exm"></div><div><b>Nog geen illustratie</b><p class="small" style="margin:4px 0 0">'+(k === 'askip' ? 'Deze kaart bevat drie verschillende oefeningen. In V3 krijgt elk een eigen kaart: A-skip (met illustratie), B-skip en hakken-billen (nog zonder).' : 'Eerst stellen we de kwaliteitsstandaard vast; daarna komen er per oefening eigen illustraties. Het paars toont alleen waar je het hoort te voelen.')+'</p></div></div>';
  h += '<div class="bds">'+(s.bestaand ? '<span class="bd">bestaand</span>' : '<span class="bd new">voorgesteld</span>')+(kz.soort === 'video' ? '<span class="bd">video, nog niet beoordeeld</span>' : anim ? '<span class="bd">2D-illustratie, nog niet gecontroleerd</span>' : '<span class="bd no">geen illustratie</span>')+(window.FICHE42 && FICHE42.f[k] ? '<span class="bd">fiche V4.2</span><span class="bd no">niet professioneel beoordeeld</span>' : '<span class="bd no">niet gecontroleerd</span>')+(x.bew ? '<span class="bd">onderbouwing: '+esc(x.bew)+'</span>' : '')+'</div>';
  if(x.how && x.how.length) h += '<ol class="how">'+x.how.map(t => '<li>'+esc(t)+'</li>').join('')+'</ol>';
  if(x.waarom) h += '<p style="font-size:15px;color:var(--tx2)">'+esc(x.waarom)+'</p>'; if(x.noot) h += '<p class="small">'+esc(x.noot)+'</p>';
  const MX = window.MATRIX41 && MATRIX41.rows.find(r => r.k === k);
  const F42 = window.FICHE42 && FICHE42.f[k];
  if(F42){ const f = F42; const L = [['Waarom', f.waarom], ['Welk probleem', f.probleem], ['Wanneer', f.wanneer], ['Zo weet je dat het goed is', f.goed], ['Dosering', f.dos], ['Tempo', f.tempo], ['Stoppen als', f.stop], ['Veelgemaakte fouten', f.fouten], ['Makkelijker', f.makkelijker], ['Zwaarder', f.zwaarder], ['Samenhang met je training', f.relatie]];
    if(!(x.how && x.how.length)) h += '<ol class="how">'+f.hoe.map(t => '<li>'+esc(t)+'</li>').join('')+'</ol>';
    h += '<dl class="rt4 fiche">'+L.map(([a, b]) => '<div><dt>'+a+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl>';
    h += '<div class="f42-bew"><p><b>'+esc(f.sterkteTxt)+'.</b> '+esc(f.bewijs)+'</p>'+(f.bronnen.length ? '<ul>'+f.bronnen.map(b => '<li>'+esc(FICHE42.bron[b].t)+(FICHE42.bron[b].ok ? ' <span class="bd">nagekeken</span>' : ' <span class="bd no">niet opnieuw nagekeken</span>')+'</li>').join('')+'</ul>' : '')+
      '<ul class="f42-st"><li>'+esc(f.status.ingevuld)+'</li><li'+(/^Bronnen nagekeken/.test(f.status.bron) ? '' : ' class="no"')+'>'+esc(f.status.bron)+'</li><li class="no">'+esc(f.status.validatie)+'</li></ul></div>'; }
  else if(MX && MX.fiche){ const f = MX.fiche; h += '<dl class="rt4 fiche">'+[['Doel', f.doel], ['Begin', f.start], ['Eind', f.eind], ['Dosering', f.dos], ['Tempo', f.tempo], ['Adem', f.adem], ['Fouten', f.fouten], ['Stoppen als', f.stop], ['Zonder materiaal', f.alt], ['Makkelijker', f.regr], ['Zwaarder', f.progr], ['Per sport', f.sport], ['Per fase', f.fase], ['Bewijs', f.bewijsTxt + (f.bewijs.length ? ' ('+f.bewijs.map(b => MATRIX41.bron[b].split(':')[0]).join('; ')+')' : ' Geen bron.')], ['Laten nakijken', f.val]].map(([a, b]) => '<div><dt>'+a+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl>'; }
  else if(MX){ const mis = MATRIX41.velden.filter(([v]) => MX.s[v] === 'x' || MX.s[v] === 'b').map(([, t]) => t.toLowerCase()); const ok = MATRIX41.velden.filter(([v]) => MX.s[v] === 'c').length;
    h += '<p class="small ex4 mx">Beschreven: '+ok+' van 15 onderdelen.'+(mis.length ? ' Ontbreekt of niet onderbouwd: '+esc(mis.join(', '))+'.' : '')+' Tot dat is aangevuld geldt de algemene stopregel: stop bij scherpe of toenemende pijn, tintelingen of duizeligheid.</p>'; }
  if(!F42 && (!MX || !MX.fiche)){ const D = window.CAT4 && CAT4.diep[k], E4 = !MX && window.CAT4 && CAT4.ex[k]; const V4 = window.VID4 && VID4[k];
    if(D) h += '<dl class="rt4"><div><dt>Doel</dt><dd>'+esc(D.doel)+'</dd></div><div><dt>Fouten</dt><dd>'+esc(D.fouten)+'</dd></div><div><dt>Varianten</dt><dd>'+esc(D.var)+'</dd></div><div><dt>Stoppen bij</dt><dd>'+esc(D.stop)+'</dd></div><div><dt>Sport</dt><dd>'+esc(D.sport)+'</dd></div><div><dt>Bewijs</dt><dd>'+esc(D.bewijs)+'</dd></div></dl>';
    else if(E4) h += '<p class="small ex4">Bewijs: '+esc(E4.bewijs)+'. '+(E4.gaten.length ? 'Nog niet gecontroleerd: '+esc(E4.gaten.join(', '))+'. Tot dan geldt de algemene stopregel: stop bij scherpe of toenemende pijn, tintelingen of duizeligheid.' : '')+'</p>';
  }
  if(dub) h += '<div class="lr-note"><span><b>Lijkt op</b> '+dub.ks.filter(c => c !== k).map(c => esc((libOf(c)||{n:c}).n)).join(', ')+'. '+esc(dub.advies)+'</span></div>';
  if(ext && ext.split) h += '<div class="lr-note"><span>Afgesplitst van "Loopscholing (A-skip, B-skip, hakken-billen)". Nieuwe code, de oude code blijft bestaan.</span></div>';
  h += '<div class="row" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">'+(s.bestaand || anim ? startKnop('LOS', 'Start deze oefening', {rt: exRt(k), ex: k, attr: 'data-playex="'+esc(k)+'"'}) : '')+'<button class="btn" data-fav="'+esc(k)+'" aria-pressed="'+st.fav.has(k)+'">'+(st.fav.has(k) ? '★ Favoriet' : '☆ Favoriet')+'</button>'+(s.bestaand ? '<button class="btn" data-eigadd="'+esc(k)+'">＋ Eigen routine</button>' : '')+'</div>';
  const sh = sheet(h);
  const cv = sh.querySelector('.ex-anim'); if(cv){ const f = new R2C.Fig2C(cv, window.EXS[anim], {}); const rm = matchMedia('(prefers-reduced-motion: reduce)').matches; let t = 0, last = performance.now(); if(rm) f.render(f.kt.end); else { const step = tm => { t += (tm - last)/1000; last = tm; f.render(t); sheetAnim = requestAnimationFrame(step); }; sheetAnim = requestAnimationFrame(step); } }
  const em = sh.querySelector('.exm'); if(em){ const rg = V.regionsFor(x.g); new KaartV3.BodyMap(em, {view: rg.some(r => ['bovenrug','lat','onderrug','bil','hamstring','kuit'].includes(r)) ? 'achter' : 'voor', h:196, multi: rg}); } }

/* ---------- speler ---------- */
let omgeving = null; /* sessie: waar je bent; null = niet gekozen, dan toont de speler niets extra */
function play(rt, o){ closeSheet(true); const host = document.createElement('div'); document.body.appendChild(host); document.body.classList.add('noscroll');
  const sp = new window.Speler(host, rt, Object.assign({beeld: BEELD.voorkeur(), omg: omgeving, onSnap(x){ F.snap(Object.assign({}, x, {bron: o && o.bron, pijn: o && o.pijn || null})); }, onClose(s, r){ if(s._dicht){ F.registreer(r); return; } s._dicht = true; s.destroy(); host.remove(); document.body.classList.remove('noscroll'); if(!r || r.status !== 'bezig') F.registreer(r); render(); }}, o||{})); window.__sp = sp;
  if(rt.id && R[rt.id]){ st.recent = [rt.id].concat(st.recent.filter(x => x !== rt.id)).slice(0, 4); } return sp; }
const exRt = k => BEELD.losRt(k);
/* ---------- één startpoort ----------
   Elke knop die een routine start komt hier langs, met de bron: advies (automatisch voorgesteld), plan (warming-up of cooldown uit je plan),
   handmatig (zelf gekozen: favorieten, recent, bibliotheek, eigen routine), oefenen, hervat.
   Na een pijnmelding vandaag: nooit stil starten. Je ziet waar je pijn meldde en kiest zelf. Plan en adviezen van arts, fysio of coach veranderen niet. */
const ksVan = rt => [...new Set((rt.items || []).map(it => BEELD.sleutel(it)).filter(Boolean))];
function pijnInfo(rt){ const v = F.veilig(); if(!v) return null; const ks = ksVan(rt); const raak = ks.filter(k => v.ks.includes(k));
  return {ks: raak, zelfde: v.meldingen.some(m => m.rt === rt.id), meldingen: v.meldingen, plekken: [].concat(...v.meldingen.map(m => m.plekken || []))}; }
/* V4.3 · één startstatus voor elke ingang (Vandaag, Studio, aandachtspunt, favorieten, recent, lichaamskaart, bibliotheek, eigen routine, losse speler).
   Aanbevolen = staat vandaag in het advies; zelf = zelf gekozen en mag; geblokt = een harde voorwaarde sluit hem uit. Bron: VW.startStatus. */
const aanbevolen = id => adv().items.some(x => !x.plan && x.rt === id && x.modus !== 'bekijken');
function staatVan(rt){ if(!rt) return null; const id = rt.id && R[rt.id] && rt.id !== 'EIGEN' ? rt.id : null; return VW.startStatus({id, ks: ksVan(rt), aanbevolen: id ? aanbevolen(id) : false}, VW.ctxVan(scen())); }
const staatId = id => staatVan(R[id]);
const STAAT_TXT = {aanbevolen:'Aanbevolen vandaag', plan:'Hoort bij je training', zelf:'Zelf gekozen', geblokt:'Past vandaag niet'};
function staatHtml(stt){ if(!stt) return ''; const z = stt.zacht.length && stt.staat === 'zelf';
  return '<div class="stt stt-'+stt.staat+'" role="note"><b>'+STAAT_TXT[stt.staat]+'</b>'+(stt.staat === 'geblokt' ? '<span>'+esc(cap(stt.hard.join('; ')))+'.</span><span class="small">Niet starten en ook niet oefenen. Bekijken mag.</span>'
    : z ? '<span>De module stelt hem vandaag niet voor: '+esc(stt.zacht.join('; '))+'. Zelf starten mag.</span>' : stt.staat === 'zelf' ? '<span>Past vandaag. De module stelt hem niet zelf voor.</span>' : '')+'</div>'; }
const cap = t => t ? t[0].toUpperCase()+t.slice(1) : t;
/* startknop: één plek die bepaalt hoe een start eruitziet. Geblokt = geen startknop, wel uitleg. */
function startKnop(id, label, o){ o = o || {}; const stt = o.rt ? staatVan(o.rt) : staatId(id);
  if(stt && stt.staat === 'geblokt') return '<button class="btn'+(o.sm ? ' sm' : '')+' stt-knop" data-blok="'+esc(id)+'"'+(o.rt ? ' data-blokex="'+esc(o.ex || '')+'"' : '')+'>Past vandaag niet</button>';
  return '<button class="btn'+(o.sm ? ' sm' : '')+(o.pri === false ? '' : ' pri')+'" '+(o.attr || 'data-play="'+id+'" data-bron="'+(stt && stt.staat === 'aanbevolen' ? 'advies' : o.bron || 'handmatig')+'"')+'>'+label+'</button>'; }
function blokSheet(rt, stt){ const alt = adv().items.filter(x => !x.plan && x.modus !== 'bekijken' && x.rt !== rt.id && staatId(x.rt).staat !== 'geblokt');
  let h = '<p class="lbl">Herstel en mobiliteit</p><h2>'+esc(rt.n)+' past vandaag niet</h2>';
  h += '<ul class="obs">'+stt.hard.map(x => '<li>'+esc(cap(x))+'</li>').join('')+'</ul>';
  h += '<p class="small">'+(stt.prikkel.length ? 'Bevat '+stt.prikkel.map(k => { const n = (libOf(k) || {n:k}).n; return esc(/^[A-Z][a-z]/.test(n) && !/^(McGill|Copenhagen|Nordic|Spanish)/.test(n) ? n[0].toLowerCase()+n.slice(1) : n); }).join(', ')+': '+esc(VW.KLNAAM[VW.klasse(stt.prikkel[0])])+', een trainingsprikkel met hersteltijd. ' : '')+'Daarom start de app hem vandaag niet, ook niet als oefening. Dit is een voorstel (regel V5) dat jij nog moet goedkeuren.</p>';
  h += '<div class="row" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">'+(alt.length ? alt.map(x => '<button class="btn pri" data-play="'+x.rt+'" data-bron="advies">Wel vandaag: '+esc(naam(x.rt))+'</button>').join('') : '')+(rt.id && R[rt.id] && rt.id !== 'EIGEN' ? '<button class="btn" data-rt="'+rt.id+'">Bekijk uitleg</button>' : '')+'<button class="btn" data-close="1">Sluiten</button></div>';
  sheet(h); }
function start(rt, bron, o){ if(!rt) return; o = Object.assign({}, o || {}, {bron: bron === 'hervat' ? (o && o.herstel && o.herstel.bron) || 'hervat' : bron});
  if(bron !== 'plan'){ /* V4.3: ook hervatten gaat door de poort; de dag kan veranderd zijn sinds je stopte */ const stt = staatVan(rt.oefenvan ? R[rt.oefenvan] : rt); if(stt && stt.staat === 'geblokt'){ blokSheet(rt.oefenvan ? R[rt.oefenvan] : rt, stt); return; }
    if(stt) o.staat = stt.staat; }
  const pj = bron === 'hervat' ? (o.herstel && o.herstel.pijn) || null : pijnInfo(rt);
  if(pj && bron !== 'hervat' && !o.bevestigd){ pijnSheet(rt, bron, o, pj); return; }
  return play(rt, Object.assign(o, {pijn: pj})); }
let wachtStart = null;
function pijnSheet(rt, bron, o, pj){ const m = pj.meldingen; const oefN = k => (libOf(k) || {n:k}).n;
  let h = '<p class="lbl">Herstel en mobiliteit</p><h2>Je meldde vandaag pijn</h2>';
  h += '<ul class="obs">'+m.map(x => '<li>'+esc(x.naam)+': '+esc(x.bron)+'</li>').join('')+'</ul>';
  h += '<p>'+(pj.zelfde ? 'Dit is dezelfde routine.' : pj.ks.length ? 'Deze routine bevat '+pj.ks.map(k => esc(oefN(k))).join(', ')+', waarbij je pijn meldde.' : 'Deze routine bevat geen oefening waarbij je pijn meldde.')+'</p>';
  h += '<p class="small">'+(bron === 'plan' ? 'Deze warming-up hoort bij je training. ' : 'Automatische voorstellen staan uit tot je volgende ochtendcheck. ')+'Zelf starten kan. Doe alleen wat geen pijn doet en stop als het pijn doet. Dit verandert niets aan je plan, je training of wat je arts, fysio of coach adviseert.</p>';
  h += '<div class="row" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" data-startok="1">'+(bron === 'plan' ? 'Start warming-up' : 'Toch starten')+'</button><button class="btn" data-close="1">Niet nu</button></div>';
  wachtStart = {rt, bron, o}; sheet(h); }

/* ---------- interactie ---------- */
document.addEventListener('click', e => { const t = e.target.closest('button,[data-ex],[data-close]'); if(!t) return; const d = t.dataset;
  if(d.close){ closeSheet(); return; }
  if(d.fav){ e.stopPropagation(); st.fav.has(d.fav) ? st.fav.delete(d.fav) : st.fav.add(d.fav); t.setAttribute('aria-pressed', st.fav.has(d.fav)); if(t.classList.contains('btn')) t.textContent = st.fav.has(d.fav) ? '★ Favoriet' : '☆ Favoriet'; return; }
  if(d.go){ go(d.go); return; }
  if(d.tab){ if(d.tab === 'vandaag') go('vandaag'); else if(d.tab === 'meer') go('meer'); else { st.elders = d.tab; go('elders'); } return; }
  if(d.stab){ st.stab = d.stab; render(); return; }
  if(d.btab){ st.btab = d.btab; render(); return; }
  if(d.mview){ st.map.view = d.mview; render(); return; }
  if(d.reg){ st.map.sel = st.map.sel && st.map.sel.id === d.reg ? null : {id:d.reg, side:null}; render(); const p = document.querySelector('.rpanel'); p && p.scrollIntoView({block:'nearest'}); return; }
  if(d.ontw){ st.stab = 'ontw'; go('studio'); return; }
  if(d.biebreg){ st.stab = 'bieb'; st.btab = 'oef'; st.f.regio = d.biebreg; render(); return; }
  if(d.f){ st.f[d.f] = st.f[d.f] === d.v ? null : d.v; st.meer = 0; render(); return; }
  if(d.kd){ st.k[d.kd] = st.k[d.kd] === d.kv ? null : d.kv; render(); return; }
  if(d.meer){ st.meer++; render(); return; }
  if(d.why){ whySheet(); return; }
  if(d.fun){ st.fun = st.fun === d.fun ? null : d.fun; render(); const e = document.querySelector('.tr42'); if(e) e.scrollIntoView({block:'start'}); return; }
  if(d.omg){ omgeving = omgeving === d.omg ? null : d.omg; rtSheet(d.wrt); return; }
  if(d.weg){ F.verberg(d.wrt, d.weg === '1'); render(); return; }
  if(d.nieuwecheck){ F.nieuweOchtendcheck(); render(); return; }
  if(d.startok){ const w = wachtStart; wachtStart = null; closeSheet(true); if(w) start(w.rt, w.bron, Object.assign(w.o, {bevestigd:true})); return; }
  if(d.hervat){ const lp = F.lopend(); if(lp && R[lp.rt]) start(lp.oefenen ? Object.assign({}, R[lp.rt], {n: R[lp.rt].n+' · oefenen'}) : R[lp.rt], 'hervat', {herstel: lp, oefenen: lp.oefenen, tempo: lp.oefenen ? 0.75 : 1}); return; }
  if(d.afsluit){ const lp = F.lopend(); if(lp && R[lp.rt]){ const tmp = document.createElement('div'); tmp.style.display = 'none'; document.body.appendChild(tmp);
      const sp = new window.Speler(tmp, R[lp.rt], {herstel: lp, oefenen: lp.oefenen, beeld:'2d'}); sp.einde = {bij: lp.stap - 1, fase: lp.fase, door: 'onderbroken'}; sp.enter(sp.P.length - 1, true); const r = sp.result(); sp.destroy(); tmp.remove(); F.registreer(r); F.snap(null); } render(); return; }
  if(d.rt){ rtSheet(d.rt); return; }
  if(d.play){ start(R[d.play], d.bron || 'handmatig'); return; }
  if(d.oefen){ start(Object.assign({}, R[d.oefen], {n: R[d.oefen].n+' · oefenen', oefenvan: d.oefen}), 'oefenen', {tempo:0.75, oefenen:true}); return; }
  if(d.blok){ const rt = d.blokex ? exRt(d.blokex) : d.blok === 'EIGEN' ? eigenRt() : R[d.blok]; blokSheet(rt, staatVan(rt)); return; }
  if(d.playex){ start(exRt(d.playex), 'handmatig'); return; }
  if(d.playeigen){ start(eigenRt(), 'handmatig'); return; }
  if(d.eigadd){ if(st.eigen.length < 6 && !st.eigen.includes(d.eigadd)) st.eigen.push(d.eigadd); closeSheet(true); st.stab = 'bieb'; st.btab = 'eigen'; go('studio'); return; }
  if(d.eigdel != null){ st.eigen.splice(+d.eigdel, 1); render(); return; }
  if(d.copy){ const txt = coachExport().join('\n'); try { navigator.clipboard.writeText(txt).then(() => { t.textContent = 'Gekopieerd'; }, () => { t.textContent = 'Kopiëren niet toegestaan'; }); } catch(err){ t.textContent = 'Kopiëren niet toegestaan'; } return; }
  if(d.ex){ exSheet(d.ex); return; }
  if(t.id === 'back'){ go(route() === 'studio' ? 'meer' : 'vandaag'); return; }
});
document.addEventListener('keydown', e => { if(e.key === 'Escape' && document.querySelector('.v3sheet') && !document.querySelector('.sp')){ closeSheet(); } if((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-ex][role=button]')){ e.preventDefault(); exSheet(e.target.dataset.ex); } });
window.addEventListener('hashchange', render);
const ICON = {wu:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 18c3-6 5-9 8-9s5 3 8 9"/><circle cx="12" cy="5" r="2"/></svg>', clock:'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>', dot:'<svg width="10" height="10" viewBox="0 0 10 10"><circle cx="5" cy="5" r="3.5" fill="none" stroke="#CDBBF2"/><circle cx="5" cy="5" r="1.3" fill="#CDBBF2"/></svg>'};
/* scenariokeuze */
const sel = $('#scen'); sel.innerHTML = Object.entries(V.SCEN3).map(([k, s]) => '<option value="'+k+'"'+(k === st.scen ? ' selected' : '')+'>'+esc(s.n)+'</option>').join('');
sel.addEventListener('change', () => { st.scen = sel.value; F.wis(); const u = new URL(location.href); u.searchParams.set('s', st.scen); history.replaceState(null, '', u); render(); });
if(Q.get('tab')){ st.stab = Q.get('tab'); } if(Q.get('btab')) st.btab = Q.get('btab');
const zin = r => window.Speler.prototype.coachZin(r);
function coachExport(){ return V.weekReview().concat(F.coachRegels(zin)); }
window.__v3 = {st, render, play, start, staatVan, staatId, R, exSheet, rtSheet, whySheet, F, coachExport, closeSheet: () => closeSheet(true)};
render();
})();
