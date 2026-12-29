'use strict';
/* ==== VASTE AFSPRAKEN — zie ONDERHOUD.md. NOOIT WIJZIGEN: KEY, oefeningcodes, bestaande QSETS-versies. ==== */
const KEY = 'yorick-coach';
const APP_VERSION = '4.76.0';
const SCHEMA = 2;

/* Check-in vragen per versie. Een bestaande versie NOOIT aanpassen; voeg een nieuwe versie toe. */
const QSETS = {
  1: [
    {k:'cijfer', q:'Cijfer voor deze week', t:'scale', min:1, max:10},
    {k:'zwaarte', q:'Zwaarte van de week (gem. sessie-RPE)', t:'scale', min:1, max:10},
    {k:'herstel', q:'Slaap & herstel (1 slecht – 5 top)', t:'scale', min:1, max:5},
    {k:'oura', q:'Oura: gem. HRV / rust-HF (optioneel)', t:'text'},
    {k:'pijn', q:'Pijntjes: waar, 0–10, wanneer (leeg = geen)', t:'area'},
    {k:'besch', q:'Beschikbaarheid volgende week', t:'avail'},
    {k:'richting', q:'Volgende week', t:'pick', opts:['Tandje erbij','Zo laten','Terug']},
    {k:'opm', q:'Overig voor de coach', t:'area'}
  ],
  2: [
    {k:'cijfer', q:'Cijfer voor deze week', t:'scale', min:1, max:10},
    {k:'benen', q:'Benen aan het eind van de week (1 kapot – 5 fris)', t:'scale', min:1, max:5},
    {k:'pijn', q:'Pijntjes: waar, 0–10, wanneer (leeg = geen)', t:'area'},
    {k:'richting', q:'Volgende week', t:'pick', opts:['Tandje erbij','Zo laten','Terug']},
    {k:'opm', q:'Overig voor de coach', t:'area'}
  ]
};
QSETS[3] = [
  {k:'cijfer', q:'Cijfer voor deze week', t:'scale', min:1, max:10},
  {k:'benen', q:'Benen aan het eind van de week (1 kapot – 5 fris)', t:'scale', min:1, max:5},
  {k:'richting', q:'Volgende week', t:'pick', opts:['Tandje erbij','Zo laten','Terug']},
  {k:'opm', q:'Opmerkingen voor de coach (optioneel)', t:'area'}
];
const QV_CURRENT = 3;
/* R3b (besluit 27 december 2026): rust, actief herstel (walk), mobiliteit en training zijn vier soorten dagen.
   CALM = geen training: geen sessiestatus, geen belasting, geen voorbereiding. */
const CALM = ['rest','mobility','walk'];
const TYPE_LABEL = {walk:'Wandelen',run:'Lopen',bike:'Fiets',swim:'Zwem',strength:'Kracht',plyo:'Plyo',hyrox:'Hyrox',mobility:'Mobiliteit',rest:'Rust',race:'Wedstrijd',sport:'Sport'};
const DAYS = ['ma','di','wo','do','vr','za','zo'];
const SLOTS = ['Niet','1×','2×','Alleen ochtend','Alleen avond','Lang'];
const SKIPS = ['Ziek','Agenda','Vermoeid','Pijn','Weer','Anders'];
const ICO = {today:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',plan:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h3M7 17h6"/>',progress:'<path d="M3 20h18"/><path d="M5 16l4-5 4 3 6-8"/><path d="M15 6h4v4"/>',more:'<circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/>',run:'<circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v5M6 11l3-3h4l3 4 3 1M11 15l2-5"/>',bike:'<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5L9 9h6l3.5 7.5M9 9l3 7.5h-6.5M14 5h2.5l-1.5 4"/>',swim:'<path d="M2 18c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M2 14c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5"/><circle cx="16" cy="6" r="2"/><path d="M5 11l5-4 4 3"/>',strength:'<path d="M6 8v8M3.5 10v4M18 8v8M20.5 10v4M6 12h12"/>',plyo:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',hyrox:'<path d="M12 22c4 0 7-2.7 7-6.5 0-3.5-2.5-5.5-4-8-1 2-2 3-3.5 3.5C11 8 10 5 8 2.5 7.5 6 5 9 5 15.5 5 19.3 8 22 12 22z"/>',mobility:'<circle cx="12" cy="4.5" r="2"/><path d="M4 9l8 2 8-2M12 11v5l-4 5M12 16l4 5"/>',rest:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',race:'<path d="M5 22V4M5 4h11l-2 4 2 4H5"/>'};
const ic = (k, sz) => '<svg class="ico" viewBox="0 0 24 24" width="'+(sz||18)+'" height="'+(sz||18)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICO[k]||'')+'</svg>';
const TYPE_ICON = new Proxy({}, {get: (o, k) => ICO[k] ? ic(k, 15) : ''});
const TYPE_COLOR = {walk:'#8fbf9a',run:'#4ade80',bike:'#60a5fa',swim:'#22d3ee',strength:'#a78bfa',plyo:'#f472b6',hyrox:'#fb923c',mobility:'#2dd4bf',rest:'#6b7280',race:'#f5b942',sport:'#94a3b8'};
const PAIN_LOCS = ['Kuit L','Kuit R','Scheen L','Scheen R','Achilles/hiel L','Achilles/hiel R','Knie L','Knie R','Heup/lies','Onderrug','Voet','Schouder','Anders'];
const INFO = {
  rpe:'Sessie-RPE (schaal 0–10), ± 30 min na afloop: hoe zwaar was de héle training? 1–2 heel licht · 3–4 rustig, praten gaat · 5–6 stevig · 7–8 zwaar · 9 bijna maximaal · 10 maximaal. RPE × minuten = belasting.',
  rir:'RIR = reps in reserve: hoeveel nette herhalingen had je nog gekund? 0 = falen · 1 = nog één · 2 = nog twee · 3–4 = ruim over. Doel staat bij de oefening; eerlijk inschatten is belangrijker dan zwaar.'
};
/* Standaard-alternatieven per sessietype. Het plan kan per sessie eigen 'alts' meegeven. */
function altOptions(s){
  if(Array.isArray(s.alts) && s.alts.length) return s.alts;
  const long = (s.km||0) >= 18;
  return ({
    run: long ? ['Ingekort: 60–70% van de afstand, zelfde rustige tempo','KICKR 2 u Z2 (60–70% FTP) i.p.v. lopen','Easy 45–60 min, HF ≤ 145']
              : ['Ingekort: helft van de hoofdset, zelfde tempo','Easy 30–40 min, HF ≤ 145','KICKR 45–60 min Z2 i.p.v. lopen'],
    bike: ['Ingekort: 45 min Z2','Easy run 30–40 min, HF ≤ 145','Zwemmen 1500 m rustig'],
    swim: ['KICKR 45 min Z2','Mobiliteit 20 min'],
    strength: ['Mini: eerste 3 oefeningen, 2 werksets, zelfde gewicht','Thuis 25 min: push-ups, split squats, elastiek-rows, calf raises, 3 rondes'],
    plyo: ['Alleen pogo’s 2×15 + 3 box jumps','Overslaan, alleen warming-up + loopscholing'],
    hyrox: ['Engine op KICKR: 6 × 3 min hard / 2 min rustig','Mini: 2 rondes i.p.v. 4','Upper B + core i.p.v. Hyrox'],
    mobility: ['Kort: 5 min couch stretch + 90/90'],
    race: []
  })[s.t] || [];
}
/* "Pas vandaag aan": zet open sessies van een dag om naar de rustige variant, op basis van het ochtendadvies */
const QUAL_RX = /×|drempel|heuvel|interval|tempo|vo2|strides?\b.*×|fartlek|progress/i;
function isQuality(s){ return (s.t==='run' && (QUAL_RX.test(s.title) || (s.tgt && s.tgt.pace))) || s.t==='hyrox' || s.t==='plyo'; }
function adaptPlan(d, lvl){ const out = []; const w = weekByStart(mondayOf(d)); const m = matchWeek(w);
  for(const it of weekItems(w).filter(i => i.date===d)){ const s = it.s, st = S.done[s.id]||{};
    if(st.d || m.by[s.id] || st.skip || st.alt || st.inst || s.t==='race' || s.t==='rest' || s.t==='mobility') continue;
    const long = s.t==='run' && (s.km||0) >= 18; let alt = null;
    if(lvl==='oranje'){
      if(s.t==='run' && isQuality(s)) alt = 'Ingekort: helft van de hoofdset, zelfde tempo';
      else if(long) alt = 'Ingekort: 60–70% van de afstand, zelfde rustige tempo';
      else if(s.t==='hyrox') alt = 'Mini: 2 rondes i.p.v. 4';
      else if(s.t==='plyo') alt = 'Alleen pogo’s 2×15 + 3 box jumps'; }
    else if(lvl==='rood'){
      if(s.t==='run') alt = long ? 'Easy 45–60 min, HF ≤ 145' : isQuality(s) ? 'Easy 30–40 min, HF ≤ 145' : 'KICKR 45–60 min Z2 i.p.v. lopen';
      else if(s.t==='hyrox') alt = 'Easy 30–45 min fietsen Z1–Z2 i.p.v. Hyrox';
      else if(s.t==='strength') alt = 'Mini: eerste 3 oefeningen, 2 werksets, zelfde gewicht';
      else if(s.t==='plyo') alt = 'Overslaan, alleen warming-up + loopscholing';
      else if(s.t==='bike' && /interval|×|ftp|vo2|drempel/i.test(s.title)) alt = 'Ingekort: 45 min Z2'; }
    if(alt) out.push({it, alt}); }
  return out; }
const MAIN_LIFTS = ['SQ','RDL','BSS','HT','BP','OHP','PU','LP'];
const SPORTMAP = {run:['Run','TrailRun','VirtualRun'], race:['Run','TrailRun','VirtualRun'], bike:['Ride','VirtualRide','GravelRide','MountainBikeRide'],
  swim:['Swim'], walk:['Walk','Hike'], strength:['WeightTraining'], hyrox:['Workout','HighIntensityIntervalTraining','Crossfit','WeightTraining'], mobility:['WeightTraining','Yoga']};
const RUNS = ['Run','TrailRun','VirtualRun'];

/* ---------- Oura (via eigen Google Apps Script; client-secret staat alleen in het script) ---------- */
const OURA_CLIENT_ID = 'fd8a9b7a-c1bb-4291-90e1-217c981b902a';
const APP_URL = 'https://yorick1226.github.io/coach-yorick/';
function ouraAuthUrl(){ const st = Math.random().toString(36).slice(2); sessionStorage.setItem('ouraState', st);
  return 'https://cloud.ouraring.com/oauth/authorize?response_type=code&client_id='+OURA_CLIENT_ID+'&redirect_uri='+encodeURIComponent(APP_URL)+'&scope='+encodeURIComponent('daily heartrate')+'&state='+st; }
/* vult de ochtendcheck aan met Oura-waarden; zelf ingevulde waarden worden nooit overschreven */
function applyOura(days){ let n = 0;
  for(const o of days||[]){ if(!o.day) continue; const x = S.daily[o.day] || (S.daily[o.day] = {}); let ch = false;
    for(const [k, v] of [['rd',o.rd],['sl',o.sl],['hrv',o.hrv!=null?Math.round(o.hrv):null],['rhr',o.rhr]]) if(v!=null && x[k]==null){ x[k] = v; ch = true; }
    if(o.temp!=null) x.temp = o.temp;
    if(ch){ x.src = 'oura'; x.ts = Date.now(); enqueue('daily', o.day, o.day, x); n++; } }
  return n; }
/* alle verkeer naar je eigen Sheet-script gaat met je geheime sleutel (APP_KEY in het script) */
function sheetU(params, url, key){ url = url || S.settings.sheetUrl; key = key ?? S.settings.sheetKey; if(!url) return '';
  return url + (url.includes('?') ? '&' : '?') + (key ? 'k='+encodeURIComponent(key) + (params ? '&' : '') : '') + (params||''); }
function newKey(){ const a = new Uint8Array(18); crypto.getRandomValues(a); return Array.from(a, b => 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 56]).join(''); }
function isFresh(){ return !S.sets.length && !Object.keys(S.done).length && !Object.keys(S.daily).length && !S.cardio.length; }
/* v4.65: lezen uit je Sheet. Met script v4 (post:1) gaat de sleutel in de body van een POST, niet in de URL. Oudere scripts: GET met ?k=. */
const sheetPostReq = (key, body) => ({method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(Object.assign({k:key||''}, body))});
async function sheetProbe(url, key){ try { const d = await (await fetch(url, sheetPostReq(key, {get:'ping=1'}))).json(); if(d && d.v >= 4 && d.post) return d; } catch(e){} return null; }
async function sheetGet(params, url, key){ const own = !url || url === S.settings.sheetUrl; url = url || S.settings.sheetUrl; key = key ?? S.settings.sheetKey; if(!url) throw new Error('geen Sheet ingesteld');
  const post = own ? S.settings.sheetPost : !!(await sheetProbe(url, key));
  if(post) return (await fetch(url, sheetPostReq(key, {get:params}))).json();
  return (await fetch(sheetU(params, url, key))).json(); }
async function restoreFromSheet(url, key){ const d = await sheetGet('all=1', url, key); if(d && d.error) throw new Error(d.error);
  const o = fromSheet(d); try { localStorage.setItem(KEY+'.undo', JSON.stringify(S)); } catch(_){} o.settings = Object.assign({}, S.settings, {sheetUrl:url, sheetKey:key||''}); S = o; save(); return S; }
/* v4.66.3 (R4): per koppeling 'laatst gelukt' en 'laatste fout', in S.settings (niet in de Sheet-wachtrij). Geen stille fouten. */
function linkOk(src, extra){ const st = S.settings; st[src+'Last'] = Date.now(); st[src+'Err'] = ''; st[src+'ErrTs'] = 0; Object.assign(st, extra||{}); save(); }
function linkErr(src, msg, extra){ const st = S.settings; st[src+'Err'] = String(msg || 'onbekende fout').slice(0, 160); st[src+'ErrTs'] = Date.now(); Object.assign(st, extra||{}); save(); }
/* script-status (v4.66.3 en nieuwer): fout van de geplande taak die nieuwer is dan de laatste geslaagde ronde */
const scriptErr = s => s && s.err && (s.errTs||0) > (s.ok||0) ? s.err : '';
function linkInfo(src, now){ const st = S.settings, t = now || Date.now(), last = st[src+'Last']||0, err = st[src+'Err'] ? {m:st[src+'Err'], ts:st[src+'ErrTs']||0} : null;
  const o = {last, err, bad: !!err && err.ts >= last, wait: src === 'strava' && (st.stravaRetryAt||0) > t ? st.stravaRetryAt : 0};
  if(src === 'oura'){ o.day = st.ouraDay || ''; o.stale = !!st.oura && last > 0 && !o.bad && o.day && o.day < addDays(today(), -1); }
  return o; }
async function ouraPull(force){ const url = S.settings.sheetUrl; if(!url || !S.settings.oura || !navigator.onLine) return;
  const last = Number(sessionStorage.getItem('ouraPull')||0); if(!force && Date.now()-last < 20*60000) return; sessionStorage.setItem('ouraPull', Date.now());
  let d; try { d = await sheetGet('oura=1&days=21'); } catch(e){ linkErr('oura', 'je Sheet-script is niet bereikbaar'); return null; }
  if(!d || d.error){ linkErr('oura', 'Sheet: '+(d && d.error || 'leeg antwoord')); return null; }
  const n = applyOura(d.days), day = (d.days||[]).reduce((p, o) => o.day && (o.rd != null || o.sl != null) && o.day > p ? o.day : p, S.settings.ouraDay || '');
  const se = scriptErr(d.status); if(se) linkErr('oura', (/^oura/i.test(se) ? '' : 'Oura: ')+se, {ouraDay: day, ouraLast: Date.now()}); else linkOk('oura', {ouraDay: day});
  if(n && typeof rerender==='function') rerender(); return d; }
/* ---------- Strava direct (via je Sheet-script; secret en tokens staan alleen in het script) ----------
   Na afvinken haalt de app je laatste activiteiten op en voegt ze samen met strava.json (avondsync, repo).
   Live-data (met leesbare hartslag) staat alleen in localStorage onder KEY+'.strava' en in je eigen Sheet, nooit in de repo. */
const STRAVA_LIVE = KEY+'.strava';
/* v4.69.0 (R8): velden die het Sheet-script per run en rit toevoegt (details en afgeleide waarden uit de streams; geen ruwe streams).
   mx max HF · cad cadans (spm) · wn gewogen vermogen · re Relative Effort · kcal · wt wedstrijdtype · spl km-splits [m, sec, hf, Δhoogte]
   be beste prestaties [naam, sec, m] · dv {hz: sec per 5 bpm, pz: sec per 25 W, ef, dec} · dec HF-drift % · det/str = opgehaald */
const R8F = ['mx','cad','wn','re','kcal','wt','spl','be','dv','dec','det','str','strv','race'];
/* beste prestaties uit Strava (per activiteit) → records per afstand van de app */
const BE_MAP = {'1k':'1 km', '1 mile':'1 mijl', '5k':'5 km', '10k':'10 km', '15k':'15 km', 'half-marathon':'21,1 km', '30k':'30 km', 'marathon':'42,2 km', '50k':'50 km'};
function beBest(){ const by = {};
  for(const a of (STRAVA.activities||[])) if(a.be && RUNS.includes(a.sport)) for(const [nm, sec] of a.be){ const d = BE_MAP[String(nm).toLowerCase()];
    if(d && sec > 0 && (!by[d] || sec < by[d].sec)) by[d] = {dist:d, sec, date:a.date}; }
  return Object.values(by); }
/* tijd in hartslagzones, berekend met je bevestigde LTHR (vijf zones op % LTHR, indeling naar Friel; uit het hoofd, zie ONDERHOUD).
   Zonder bevestigde LTHR of zonder streams: null ("onvoldoende gegevens"). */
const HRZ = [[0, 0.85], [0.85, 0.90], [0.90, 0.95], [0.95, 1.00], [1.00, 9]];
function hrZones(a){ const hz = a && a.dv && a.dv.hz; if(!hz) return null; const t = thrState('lthr'); if(t.st !== 'bevestigd') return null;
  const z = [0,0,0,0,0]; for(const [b, sec] of Object.entries(hz)){ const mid = (Number(b) + 2.5) / t.v; const i = HRZ.findIndex(([lo, hi]) => mid >= lo && mid < hi); if(i >= 0) z[i] += sec; }
  return {z, lthr: t.v, tot: z.reduce((p, q) => p+q, 0)}; }
/* v4.71.0 (R8b): tijd in zones als balk; alleen met streams én bevestigde LTHR, anders een eerlijke regel */
function zonesHtml(a){ if(!a || !(RUNS.includes(a.sport) || /Ride/.test(a.sport||''))) return '';
  /* v4.71.1: niet meer stil. Zeg waarom er geen balk is. */
  if(!a.dv || !a.dv.hz){ const why = !a.det && !a.str ? 'nog niet opgehaald door je Sheet-script' : !a.str ? (diffD(today(), a.date) > 90 ? 'alleen voor de laatste 90 dagen' : 'hartslag per seconde nog niet opgehaald') : 'geen hartslag per seconde bij deze activiteit';
    return '<div class="small" data-zones="none">Tijd in zones: '+why+'.</div>'; }
  const z = hrZones(a); if(!z) return '<div class="small" data-zones="0">Tijd in zones: onvoldoende gegevens (bevestig je LTHR in Meer).</div>';
  if(z.tot < 300) return '';
  const pct = z.z.map(x => Math.round(x / z.tot * 100)), col = ['var(--moss)', 'var(--glac)', 'var(--pur)', 'var(--trail)', 'var(--bad)'];
  return '<div class="zones" data-zones="1" style="margin-top:6px"><div class="small">Tijd in zones (berekend, LTHR '+z.lthr+')</div>'
    + '<div role="img" aria-label="'+z.z.map((x, i) => 'Z'+(i+1)+' '+Math.round(x/60)+' min').join(', ')+'" style="display:flex;height:8px;border-radius:4px;overflow:hidden;margin:4px 0">'
    + z.z.map((x, i) => x ? '<span style="flex:'+x+';background:'+col[i]+'"></span>' : '').join('')+'</div>'
    + '<div class="small">'+z.z.map((x, i) => 'Z'+(i+1)+' '+Math.round(x/60)+' min').join(' · ')+'</div></div>'; }
/* v4.71.0 (R8b): drempelvoorstellen uit de trend. Nooit automatisch overnemen (CLAUDE.md).
   Alleen omhoog: een gewone training is geen maximale inspanning, dus een lagere waarde zegt niets; omlaag alleen na een test.
   FTP: 95% van de beste 20 minuten (vuistregel, schatting) uit ritten buiten in 6 weken; minstens 2 ritten > 3% boven je FTP; voorstel = de op één na beste.
   LTHR: beste 20 minuten gemiddelde hartslag uit runs in 8 weken; minstens 2 runs > 2 slagen boven je LTHR; voorstel = de op één na beste.
   Binnen (VirtualRide) apart als melding: daar meet je vaak anders. */
const OUT_RIDE = ['Ride', 'GravelRide'];
function thrTrend(k, now){ now = now || today(); const s = thrState(k), cur = s.v, acts = STRAVA.activities || [];
  if(k === 'ftp'){ const r = acts.filter(a => OUT_RIDE.includes(a.sport) && a.dv && a.dv.p20 && diffD(now, a.date) <= 42 && a.date <= now).map(a => ({v: Math.round(a.dv.p20 * 0.95), a}));
    const ind = acts.filter(a => a.sport === 'VirtualRide' && a.dv && a.dv.p20 && diffD(now, a.date) <= 42 && a.date <= now).map(a => Math.round(a.dv.p20 * 0.95)).sort((p, q) => q - p);
    const out = {k, n: r.length, need: 2, ind: ind.length >= 2 && cur ? {v: ind[1], pct: Math.round((ind[1] / cur - 1) * 100)} : null};
    if(cur == null || r.length < 2){ out.st = 'onvoldoende'; return out; }
    const up = r.filter(x => x.v > cur * 1.03).sort((p, q) => q.v - p.v); if(up.length < 2){ out.st = 'geen'; return out; }
    return Object.assign(out, {st: 'voorstel', v: up[1].v, n2: up.length, why: up.length+' ritten buiten in 6 weken boven je FTP; 95% van je beste 20 minuten (schatting) is '+up[1].v+' W of meer'}); }
  if(k === 'lthr'){ const r = acts.filter(a => RUNS.includes(a.sport) && a.dv && okHr(a.dv.h20) && diffD(now, a.date) <= 56 && a.date <= now).map(a => ({v: a.dv.h20, a}));
    const out = {k, n: r.length, need: 2}; if(cur == null || r.length < 2){ out.st = 'onvoldoende'; return out; }
    const up = r.filter(x => x.v > cur + 2).sort((p, q) => q.v - p.v); if(up.length < 2){ out.st = 'geen'; return out; }
    return Object.assign(out, {st: 'voorstel', v: up[1].v, n2: up.length, why: up.length+' runs in 8 weken met 20 minuten gemiddeld boven je LTHR; de op één na hoogste is '+up[1].v+' bpm'}); }
  return {k, st: 'n.v.t.'}; }
function thrProposals(now){ const sk = S.settings.thrSkip || {}; return ['ftp', 'lthr'].map(k => thrTrend(k, now)).filter(p => p.st === 'voorstel' && sk[p.k] !== p.v); }
function r8Line(){ const r = S.settings.stravaR8; if(!r) return '';
  return '<br><span data-lk="r8">Details: '+r.det+' van '+r.all+' runs en ritten; hartslag en vermogen per seconde (laatste 90 dagen): '+r.str+' van '+r.rec+'; Strava-verzoeken vandaag '+r.use+' (de motor stopt bij '+r.max+' van de 1000)</span>'; }
function liveLoad(){ try { return JSON.parse(localStorage.getItem(STRAVA_LIVE)||'[]'); } catch(e){ return []; } }
function mergeLive(list){ const acts = STRAVA.activities = STRAVA.activities || []; let added = 0;
  const by = {}; for(const a of acts) by[String(a.id)] = a;
  for(const l of list||[]){ if(!l || !l.id || !l.date) continue; const old = by[String(l.id)];
    if(old){ for(const k of ['hr','w','laps','el','hm','km']) if(old[k] == null && l[k] != null) old[k] = l[k];
      for(const k of R8F) if(l[k] != null) old[k] = l[k];   /* v4.69.0 (R8): verrijkte waarden uit je Sheet gaan voor */
      if(l.det && l.laps) old.laps = l.laps;
      if(old.live){ for(const k of ['name','sec','sport','t']) if(l[k] != null) old[k] = l[k]; } }
    else { const n = Object.assign({}, l, {live:true}); acts.push(n); by[String(l.id)] = n; added++; } }
  if(added) acts.sort((p, q) => (p.date+(p.t||'')).localeCompare(q.date+(q.t||'')));
  return added; }
async function stravaCfg(){ const d = await sheetGet('strava_cfg=1'); if(d && d.error) throw new Error(d.error); return d; }
async function stravaAuthUrl(){ const d = await stravaCfg(); if(!d.client_id) throw new Error('STRAVA_CLIENT_ID ontbreekt in je script');
  const st = Math.random().toString(36).slice(2); sessionStorage.setItem('stravaState', st);
  return 'https://www.strava.com/oauth/authorize?client_id='+encodeURIComponent(d.client_id)+'&response_type=code&approval_prompt=auto&scope='+encodeURIComponent('read,activity:read_all')+'&redirect_uri='+encodeURIComponent(APP_URL)+'&state='+st; }
/* v4.66.4 (R5): trainingsgeschiedenis vanaf 1 januari 2024 uit je eigen Sheet (het script haalt hem in delen op).
   Bewaard onder KEY+'.strava.hist' op dit toestel; nooit in de repo of op de site. Alleen rijen die sinds de vorige keer veranderd zijn. */
const STRAVA_HIST = KEY+'.strava.hist';
function histLoad(){ try { return JSON.parse(localStorage.getItem(STRAVA_HIST)||'[]'); } catch(e){ return []; } }
async function histPull(force){ const st = S.settings; if(!st.sheetUrl || !st.strava || !navigator.onLine) return null;
  if(!force && Date.now() - (st.histTry||0) < 6*36e5) return null; st.histTry = Date.now(); save();
  if(!st.sheetHist){ const p = await sheetProbe(st.sheetUrl, st.sheetKey); st.sheetHist = !!(p && p.hist); save();
    if(!st.sheetHist){ linkErr('hist', 'je Sheet-script kent de geschiedenis nog niet; rol het nieuwe script uit'); return null; } }
  let d; try { d = await sheetGet('strava_hist=1&since='+(st.histSince||0)); } catch(e){ linkErr('hist', 'je Sheet-script is niet bereikbaar'); return null; }
  if(!d || d.error || !Array.isArray(d.acts)){ linkErr('hist', d && d.error || 'onverwacht antwoord van je Sheet'); return null; }
  const by = {}; for(const a of histLoad()) by[String(a.id)] = a; for(const a of d.acts) if(a && a.id) by[String(a.id)] = a;
  const all = Object.values(by).sort((a, b) => (a.date+(a.t||'')).localeCompare(b.date+(b.t||'')));
  try { localStorage.setItem(STRAVA_HIST, JSON.stringify(all)); } catch(e){ linkErr('hist', 'opslag op dit toestel is vol'); return null; }
  const n = mergeLive(d.acts), bf = d.bf || {}, info = {histSince: d.ts || Date.now(), stravaBf: {n: all.length, from: bf.from || '', done: !!bf.done, left: bf.lapsLeft || 0, finished: bf.finished || 0, ts: bf.ts || 0}};
  if(d.r8) info.stravaR8 = d.r8;
  const se = scriptErr(d.status) || scriptErr(d.r8status); if(se) linkErr('hist', se, info); else linkOk('hist', info);
  if(n && typeof rerender==='function') rerender(); return {n, total: all.length}; }
let stravaRetryT = null;
async function stravaPull(force){ const url = S.settings.sheetUrl; if(!url || !S.settings.strava || !navigator.onLine) return null;
  const wait = (S.settings.stravaRetryAt||0) - Date.now(); if(wait > 0){ stravaRetryLater(wait); return {wait: S.settings.stravaRetryAt}; }   /* v4.66.3: na 429 niet eerder opnieuw */
  const last = Number(sessionStorage.getItem('stravaPull')||0); if(!force && Date.now()-last < 20*60000) return null; sessionStorage.setItem('stravaPull', Date.now());
  let d; try { d = await sheetGet('strava=1&days=10'); } catch(e){ linkErr('strava', 'je Sheet-script is niet bereikbaar'); return null; }
  if(!d || d.error){ const r = Number(d && d.retry) || 0; linkErr('strava', d && d.error || 'leeg antwoord', r ? {stravaRetryAt: Date.now() + r*1000} : {}); if(r) stravaRetryLater(r*1000); return null; }
  if(d.connected === false){ S.settings.strava = false; linkErr('strava', 'niet meer verbonden; verbind Strava opnieuw'); return null; }
  const keep = liveLoad().filter(a => a.date >= addDays(today(), -21) && !(d.acts||[]).some(x => String(x.id) === String(a.id)));
  try { localStorage.setItem(STRAVA_LIVE, JSON.stringify(keep.concat(d.acts||[]))); } catch(e){}
  const n = mergeLive(d.acts); linkOk('strava', {stravaRetryAt: 0});
  if(n && !force && typeof rerender==='function') rerender(); return {n, acts:d.acts||[]}; }
/* één herhaling, zolang de app open is; anders probeert de app het bij het volgende openen */
function stravaRetryLater(ms){ if(stravaRetryT) return; stravaRetryT = setTimeout(() => { stravaRetryT = null; stravaPull(true).then(r => { if(r && r.acts && typeof rerender==='function') rerender(); }); }, Math.max(1000, ms) + 2000); }
/* na afvinken: Strava een paar keer proberen (Garmin → Strava duurt soms even) en dan de evaluatie openen */
function stravaAfterDone(sid){ if(!S.settings.sheetUrl || !S.settings.strava) return; const f0 = sessById(sid); if(!f0 || !SPORTMAP[f0.s.t]) return;
  if(f0.date < addDays(today(), -9)) return;
  const tab0 = ui.tab, waits = [0, 45000, 120000, 300000]; let i = 0;
  const found = () => { const f = sessById(sid); return f && matchWeek(f.w).by[sid]; };
  const step = async () => { if(found()) return done(); await stravaPull(true); if(found()) return done(); if(++i < waits.length) setTimeout(step, waits[i]); else if(ui.tab === tab0) toast('Nog niet in Strava. Het komt vanzelf binnen bij openen van de app.'); };
  const done = () => { if(ui.tab === tab0 && typeof go === 'function'){ go(() => { ui.tab = 'brief'; ui.sid = sid; ui.sstepFor = null; }); toast('Strava binnen, evaluatie staat klaar'); }
    else { toast('Strava binnen voor '+f0.s.title); if(typeof rerender==='function') rerender(); } };
  setTimeout(step, 1500); }
/* ---------- opslag ---------- */
function blank(){ return {schema:SCHEMA, done:{}, moves:{}, swaps:{}, extra:{}, exskip:{}, custom:{}, body:[], rt:{}, mob:[], sets:[], cardio:[], checkins:{}, avail:{}, daily:{}, thr:{},
  settings:{ftp:null,lthr:null,tpace:null,sheetUrl:'',lastBackup:null,seenPlan:null,hrKey:'',syncOk:null,syncErr:'',pullOk:0,pullErr:'',sheetV:null,sheetVts:0,sheetPost:false,look:'',veilig2:true,veilig2v:1 /* v4.74 P0b: nieuwe veiligheidsregels, standaard uit */,hm:false /* sinds v4.69 niet meer gebruikt; blijft staan zodat oude back-ups gelijk blijven */}, veilig:{meld:[], blok:[]}, queue:[]}; }
function migrate(o){
  const b = blank();
  if(!o || typeof o !== 'object') return b;
  /* v4.70 (I4, besluit B4b): het niveau per mobiliteitsgebied wordt eenmalig vastgelegd zoals het tot nu toe automatisch was
     (1 stap per 6 sessies, max. 2), zodat er bij de overgang niets verandert. Daarna gaat het alleen omhoog als jij ja zegt.
     Let op: migrate draait vóór de hulpfuncties verderop (pad, iso, today) bestaan; daarom de datum hier zelf, en een vangnet zodat dit het laden nooit breekt. */
  /* v4.74 (P0b): meldingen en blokkades van de veiligheidspoort. Leeg tot je de vlag aanzet en iets meldt. */
  if(!o.veilig || !Array.isArray(o.veilig.meld) || !Array.isArray(o.veilig.blok)) o.veilig = {meld: (o.veilig && o.veilig.meld) || [], blok: (o.veilig && o.veilig.blok) || []};
  if(o.settings && o.settings.veilig2 === undefined) o.settings.veilig2 = false;
  if(o.settings && !o.settings.veilig2v){ o.settings.veilig2 = true; o.settings.veilig2v = 1; }   /* v4.74.7: veiligheidsregels één keer standaard aan; daarna blijft jouw keuze in Meer staan */
  if(o.mobLvl === undefined){ try { const c = {}; for(const x of Object.values(o.rt || {})) for(const k of Object.keys(x || {})){ const m = k.match(/^MOB_([A-Z]+)_[A-C]$/); if(m) c[m[1]] = (c[m[1]] || 0) + 1; }
    const z = new Date(), p2 = n => String(n).padStart(2, '0'), t = z.getFullYear()+'-'+p2(z.getMonth()+1)+'-'+p2(z.getDate());
    const L = {}; for(const [f, n] of Object.entries(c)){ const l = Math.min(2, Math.floor(n / 6)); L[f] = {l, n, h:[[t, l]]}; } o.mobLvl = L; } catch(e){ /* blijft undefined: bij de volgende start opnieuw */ } }
  for(const k of Object.keys(b)) if(o[k] === undefined || o[k] === null) o[k] = b[k];
  if(typeof o.settings!=='object') o.settings = b.settings;
  for(const k of Object.keys(b.settings)) if(o.settings[k] === undefined) o.settings[k] = b.settings[k];
  for(const k of ['sets','cardio','queue','body','mob']) if(!Array.isArray(o[k])) o[k] = [];
  o.schema = Math.max(o.schema||1, SCHEMA);
  return o; // onbekende velden blijven bewaard
}
function load(){ try { return migrate(JSON.parse(localStorage.getItem(KEY))); } catch(e){ return blank(); } }
let S = load();
/* weergave. '' of 'amethyst' = nieuw ontwerp (standaard sinds v4.32), 'classic' = oude ontwerp, zelf gekozen in Meer → Weergave. */
/* v4.32: het nieuwe ontwerp is standaard; alleen 'classic' (zelf uitgezet) geeft het oude */
function applyLook(){ const on = S.settings.look !== 'classic'; document.documentElement.dataset.look = on ? 'amethyst' : '';
  const m = document.querySelector('meta[name="theme-color"]'); if(m) m.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || m.content; }
applyLook();
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){ toast('Opslaan mislukt: '+e.message); } }
function enqueue(kind, id, date, data){
  S.queue = S.queue.filter(q => !(q.kind===kind && q.id===id));
  S.queue.push({kind, id, date, data, ts:Date.now()});
  save(); scheduleSync();
}

/* ---------- data ---------- */
let PLAN = null, STRAVA = {activities:[]};
/* v4.65 (R2): het schema staat versleuteld in plan.sealed.json (tools/plan_seal.py, zelfde methode als de hartslag).
   Alleen met je sleutel (Meer → Instellingen, YK1:…) opent de app het. plan.json blijft tijdelijk als openbare reserve;
   die gebruikt de app alleen als het versleutelde schema niet open gaat. */
let PLANSRC = {st:'', why:''};
async function loadPlan(){ let sealed = null, why = '';
  try { const r = await fetch('plan.sealed.json', {cache:'no-cache'}); if(r.ok) sealed = await r.json(); } catch(e){}
  if(sealed && sealed.x){
    if(S.settings.hrKey){ try { PLAN = await unsealHr(await hrKeyImport(S.settings.hrKey), sealed.x, 'coach-plan-v1'); PLANSRC = {st:'versleuteld', why:''}; return; }
      catch(e){ why = 'sleutel past niet'; } }
    else why = 'geen sleutel'; }
  try { const r = await fetch('plan.json', {cache:'no-cache'}); if(r.ok){ PLAN = await r.json(); PLANSRC = {st: sealed ? 'reserve' : 'openbaar', why}; return; } } catch(e){}
  PLAN = null; PLANSRC = {st:'geen', why}; }
async function loadData(){
  await loadPlan();
  /* v4.63: strava.json staat niet meer op de site (privacy fase 0); online geeft dit 404 en blijft STRAVA leeg. Activiteiten komen dan alleen via je Sheet (laatste 10 dagen). */
  try { const r = await fetch('strava.json', {cache:'no-cache'}); if(r.ok) STRAVA = await r.json(); } catch(e){}
  try { await openStrava(STRAVA, S.settings.hrKey); } catch(e){ HRSTATE = {st:'fout', n:0}; }
  try { mergeLive(histLoad()); mergeLive(liveLoad()); } catch(e){}
}
/* ---------- hartslag uit strava.json ontsleutelen ----------
   De repo is openbaar: hr, dec en HF per ronde staan verzegeld in a.x (zie tools/strava_seal.py).
   Alleen met de privésleutel (YK1:…, Meer → Instellingen) zet de app ze terug in de activiteiten. */
let HRSTATE = {st:'n.v.t.', n:0};
const ub64 = s => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/') + '==='.slice((s.length+3)%4)), c => c.charCodeAt(0));
const b64u = u => btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
/* plakken op een telefoon kan spaties, regeleinden of andere streepjes toevoegen: die halen we weg */
function hrKeyClean(code){ return String(code||'').replace(/[\s\u200b\u00ad]/g, '').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/^yk1:/i, 'YK1:'); }
async function hrKeyImport(code){ code = hrKeyClean(code); const m = /^YK1:([A-Za-z0-9_-]+)$/.exec(code);
  if(!m) throw new Error(code.startsWith('YK1:') ? 'bevat ongeldige tekens' : 'moet beginnen met YK1:');
  if(m[1].length !== 128) throw new Error(m[1].length+' tekens na YK1:, verwacht 128');
  const r = ub64(m[1]);
  return crypto.subtle.importKey('jwk', {kty:'EC', crv:'P-256', d:b64u(r.slice(0,32)), x:b64u(r.slice(32,64)), y:b64u(r.slice(64)), ext:true}, {name:'ECDH', namedCurve:'P-256'}, false, ['deriveBits']); }
async function unsealHr(priv, blob, info){ const r = ub64(blob), te = s => new TextEncoder().encode(s);
  const eph = await crypto.subtle.importKey('raw', r.slice(0,65), {name:'ECDH', namedCurve:'P-256'}, false, []);
  const bits = await crypto.subtle.deriveBits({name:'ECDH', public:eph}, priv, 256);
  const hk = await crypto.subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  const k = await crypto.subtle.deriveKey({name:'HKDF', hash:'SHA-256', salt:te('coach-yorick'), info:te(info || 'coach-strava-v1')}, hk, {name:'AES-GCM', length:256}, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM', iv:r.slice(65,77)}, k, r.slice(77)))); }
/* Zelftest bij 'verkeerde sleutel': ligt het aan de browser of aan de sleutel? HR_KAT is een openbare TESTsleutel met een
   verzegeld voorbeeld (geen echte data). Daarna: hoort het geheime deel bij het publieke deel, en hoort de sleutel bij tools/strava_pub.txt? */
const HR_KAT = {key:'YK1:Runpm9SmjS8o39vgXAf1GCrxfb6t-UQfd9Cc8cVPJMZYgQsL2ArjbAC3UiibOyqQD6bcwtczj6oxebMftFoZKykCsMPu7dWVx-xImMtvNe0sGsIh7y_MW8wo3H5sco05',
  blob:'BE7Uk5N0PsIdq8oVydRDTBNPak5vhyjlBlFYBdcn-GAbsav6QQt62DmNhsHb5QbjrGRyJ4gAh6hcxewttSJIFNNX2Kvro4Ynhqv8FBbqQFTnAtrIP491rnCkJTA8kW9OkzCk49KY1w'};
const errTxt = e => ((e && e.name && e.name !== 'Error' ? e.name+': ' : '') + (e && e.message || e)).slice(0, 120);
async function hrDiag(code){
  try { const o = await unsealHr(await hrKeyImport(HR_KAT.key), HR_KAT.blob); if(!o || o.kat !== 42) throw new Error('onjuiste uitkomst'); }
  catch(e){ return 'de zelftest van deze browser mislukt ('+errTxt(e)+'). Ontsleutelen werkt op dit toestel niet zoals verwacht; stuur deze melding naar de coach'; }
  const r = ub64(hrKeyClean(code).slice(4)), P = {name:'ECDH', namedCurve:'P-256'};
  try { const priv = await hrKeyImport(code);
    const own = await crypto.subtle.importKey('raw', new Uint8Array([4, ...r.slice(32)]), P, false, []);
    const eph = await crypto.subtle.generateKey(P, true, ['deriveBits']);
    const ephPub = await crypto.subtle.importKey('raw', await crypto.subtle.exportKey('raw', eph.publicKey), P, false, []);
    const a = new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH', public:own}, eph.privateKey, 256));
    const b = new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH', public:ephPub}, priv, 256));
    if(b64u(a) !== b64u(b)) return 'het eerste (geheime) deel van je sleutel is beschadigd, waarschijnlijk bij het kopiëren';
  } catch(e){ return 'je sleutel is niet bruikbaar ('+errTxt(e)+')'; }
  try { const pub = (await (await fetch('tools/strava_pub.txt', {cache:'no-cache'})).text()).trim();
    if(/^[A-Za-z0-9_-]{80,}$/.test(pub) && b64u(r.slice(32)) !== b64u(ub64(pub).slice(1))) return 'deze sleutel hoort niet bij de publieke sleutel van de app (verkeerde sleutel of kopieerfout in het tweede deel)'; } catch(e){}
  return 'sleutel en browser zijn in orde, maar de hartslagdata is met een andere sleutel versleuteld'; }
async function openStrava(st, code){
  const sealed = ((st && st.activities) || []).filter(a => a.x && a.x.length);
  if(!sealed.length){ HRSTATE = {st:'n.v.t.', n:0}; return 0; }
  if(!code){ HRSTATE = {st:'geen sleutel', n:0}; return 0; }
  let priv = null; try { priv = await hrKeyImport(code); } catch(e){ HRSTATE = {st:'ongeldig', n:0, why:String(e && e.message || e)}; return 0; }
  let n = 0, bad = 0, err = null;
  for(const a of sealed){ let got = false;
    for(const b of a.x){ try { const o = await unsealHr(priv, b); got = true;
      if(o.hr != null) a.hr = o.hr; if(o.dec != null) a.dec = o.dec;
      if(o.lhr && a.laps) o.lhr.forEach((h, i) => { if(h != null && a.laps[i]) a.laps[i].hr = h; }); } catch(e){ bad++; err = err || e; } }
    if(got) n++; }
  if(n){ HRSTATE = {st:'ok', n}; return n; }
  let why = ''; try { why = await hrDiag(code); } catch(e){ why = errTxt(e); }
  HRSTATE = {st:'verkeerde sleutel', n:0, why, err: errTxt(err)}; return 0; }
const EXN = c => (PLAN && PLAN.exercises[c]) || (S.custom||{})[c] || {n:c, inc:2.5};
const GROUPS = ['borst','rug','schouders','biceps','triceps','quads','hamstrings','bilspieren','adductoren','kuiten','scheen','core','plyo','hyrox','overig'];
/* Oefeningen van een sessie = plan + zelf toegevoegd. Wissels via S.swaps; overgeslagen via S.exskip. */
const hasEx = s => !!((s.ex&&s.ex.length) || (s.bl&&s.bl.length));
function sessEx(s){ return (s.ex||[]).concat(blocksOf(s), (S.extra[s.id]||[])); }
/* spiergroep-blokken: plan schrijft groep + reps/RIR/rust voor, jij kiest de oefening (laatst gekozen = standaard) */
function blocksOf(s){ return (s.bl||[]).map((b, i) => Object.assign({c:'B'+i, blk:true, dflt: lastPick(b)}, b)); }
/* harde sets per spiergroep deze week vs doel; benendoelen lager in weken met veel loopbelasting of een wedstrijd */
const MG = [['borst','Borst'],['rug','Rug'],['schouders','Schouders'],['biceps','Biceps'],['triceps','Triceps'],['quads','Quads'],['hamstrings','Hamstrings'],['bilspieren','Bil'],['kuiten','Kuiten'],['adductoren','Adductoren'],['core','Core']];
function groupTargets(wstart){ const tg = Object.assign({}, PLAN.setTargets||{}); const w = weekByStart(wstart); if(!w) return {tg, why:''};
  const its = weekItems(w); const km = its.reduce((p,i) => p + (['run','race'].includes(i.s.t) ? (i.s.km||0) : 0), 0); const race = its.some(i => i.s.t==='race');
  let f = 1, why = ''; if(race){ f = 0.6; why = 'wedstrijdweek'; } else if(km >= 50){ f = 0.75; why = fmtN(km)+' km lopen gepland'; }
  if(f < 1) for(const g of ['quads','hamstrings','bilspieren','adductoren']) if(tg[g]) tg[g] = Math.round(tg[g]*f);
  return {tg, why}; }
/* R3b (besluit 27 december 2026): krachtvolume in vier soorten, per spiergroep.
   reg  = werkelijk geregistreerd (gelogde harde werksets);
   bev  = bevestigd zonder exacte registratie (sessie of blok afgevinkt, of Strava, zonder gelogde sets: de sets van het plan);
   sch  = geschat (alternatief gekozen: eerste 3 oefeningen × max 2 sets);
   plan = gepland (voorgeschreven sets van de week, zonder overgeslagen sessies en oefeningen).
   Naar het weekdoel tellen reg + bev; sch telt niet mee. Progressie (e1RM, records) komt alleen uit reg. */
function setKinds(wstart){ const b = addDays(wstart,6), o = {reg:{}, bev:{}, sch:{}, plan:{}}, add = (k, g, n) => { if(g && n) o[k][g] = (o[k][g]||0)+n; };
  for(const x of S.sets) if(work(x) && x.date>=wstart && x.date<=b && (x.rir==null||x.rir<=4)) add('reg', EXN(x.code).g, 1);
  const t = plannedSetsTicked(wstart); for(const g in t.bev) add('bev', g, t.bev[g]); for(const g in t.sch) add('sch', g, t.sch[g]);
  const w = weekByStart(wstart); if(w) for(const it of weekItems(w)){ const s = it.s; if(!hasEx(s) || (S.done[s.id]||{}).skip) continue;
    for(const e of sessEx(s)){ if(S.exskip[s.id+'|'+e.c]) continue; const g = EXN(cOf(s.id, e)).g; if(g && !['plyo','hyrox'].includes(g)) add('plan', g, e.s||0); } }
  return o; }
const sumK = o => Object.entries(o).filter(([g]) => !['plyo','hyrox','overig'].includes(g)).reduce((p, [, v]) => p+v, 0);
/* naar het weekdoel: geregistreerd + bevestigd (geen schattingen) */
function weekGroupSets(wstart){ const k = setKinds(wstart), per = {}; for(const src of [k.reg, k.bev]) for(const g in src) per[g] = (per[g]||0)+src[g]; return per; }
/* één regel voor schermen en export: "12 geregistreerd, 6 bevestigd zonder registratie, 2 geschat, 30 gepland" */
function setKindsLine(k){ const r = sumK(k.reg), b = sumK(k.bev), s = sumK(k.sch), p = sumK(k.plan);
  return [r+' geregistreerd', b ? b+' bevestigd zonder registratie' : '', s ? s+' geschat (niet meegeteld)' : '', p ? p+' gepland' : ''].filter(Boolean).join(', '); }
/* afgevinkte (of via Strava gekoppelde) krachtsessie zonder gelogde sets telt als uitgevoerd volgens plan; bij een gekozen alternatief: eerste 3 oefeningen × max 2 sets */
/* v4.47: blokken zonder "log" in een sessie waar het plan wél "log" gebruikt, vink je af in plaats van te loggen.
   Telling: per blok tellen gelogde sets (via S.sets); zonder gelogde sets tellen de voorgeschreven sets als het blok is
   afgevinkt (S.done[sid].tk) of de hele sessie is afgerond. Sessies zonder "log" in het plan: alles loggen, zoals voorheen. */
const tickMode = s => (s.bl||[]).some(b => b.log);
const isTickBlk = (s, e) => !!(e.blk && !e.log && tickMode(s));
const blkTicked = (sid, e) => !!(((S.done[sid]||{}).tk||{})[e.c]);
function plannedSetsTicked(wstart){ const w = weekByStart(wstart); const per = {}, sch = {}, out = {bev:per, sch}; if(!w) return out; const m = matchWeek(w);
  for(const it of weekItems(w)){ const s = it.s, st = S.done[s.id]||{}; if(!hasEx(s) || st.skip) continue;
    const sessDone = !!(st.d || m.by[s.id]);
    if(tickMode(s)){ for(const e of sessEx(s)){ if(S.exskip[s.id+'|'+e.c]) continue; const code = cOf(s.id, e), g = EXN(code).g; if(!g || ['plyo','hyrox'].includes(g)) continue;
        if(S.sets.some(x => x.sid===s.id && x.code===code && !x.del)) continue;
        if(blkTicked(s.id, e) || sessDone) per[g] = (per[g]||0) + (e.s||0); }
      continue; }
    if(!sessDone) continue;
    if(S.sets.some(x => x.sid===s.id && !x.del)) continue;
    let L = sessEx(s).filter(e => !S.exskip[s.id+'|'+e.c]); if(st.alt) L = L.slice(0,3);
    for(const e of L){ const g = EXN(cOf(s.id, e)).g; if(!g || ['plyo','hyrox'].includes(g)) continue; const T = st.alt ? sch : per; T[g] = (T[g]||0) + (st.alt ? Math.min(2, e.s||2) : (e.s||0)); } }
  return out; }
/* spiergroepcel met status: gehaald (mos), op schema (paars), achter (oranje) t.o.v. de dag van de week */
function gsCell(n, v, t, ws, date, me){ const day = Math.min(7, Math.max(1, Math.round((parseD(date) - parseD(ws))/864e5) + 1));
  const st = v >= t ? 'ok' : v >= t*day/7 - 1 ? 'on' : 'low';
  return '<div class="gs '+st+(me?' me':'')+'"><span>'+n+'</span><b>'+v+'<i>/'+t+'</i></b><div class="bar"><i style="width:'+Math.min(100, Math.round(v/t*100))+'%"></i></div></div>'; }
function groupStrip(s, date){ const ws = mondayOf(date); const {tg, why} = groupTargets(ws); const per = weekGroupSets(ws); const mine = new Set(sessEx(s).map(e => EXN(cOf(s.id, e)).g));
  const cells = MG.filter(([g]) => tg[g]).map(([g,n]) => gsCell(n, per[g]||0, tg[g], ws, date, mine.has(g))).join('');
  return '<details class="card"'+(ui.gsOpen?' open':'')+' data-gsopen="1"><summary><b>Spiergroepen deze week</b> <span class="small">harde sets / doel'+(why?' · benen lager: '+esc(why):'')+'</span></summary><div class="gsg">'+cells+'</div><div class="small" data-setkinds="1" style="margin-top:6px">'+esc(setKindsLine(setKinds(ws)))+'.</div><div class="small" style="margin-top:6px">Omlijnd = deze sessie. Groen: gehaald, paars: op schema, oranje: achter voor deze dag van de week. Richtlijn 6–10+ harde sets per spiergroep per week voor groei; benen lager omdat lopen en fietsen ze al belasten.</div></details>'; }
function lastPick(b){ let best = null; for(const x of S.sets) if(!x.del && b.opts.includes(x.code) && (!best || x.ts > best.ts)) best = x; return best ? best.code : b.opts[0]; }
function cOf(sid, e){ return S.swaps[sid+'|'+e.c] || e.dflt || e.c; }
const EQ = {bb:'Barbell', db:'Dumbbells', m:'Machine', c:'Kabel', bw:'Lichaamsgewicht', sm:'Smith', kb:'Kettlebell', bal:'Bal'};
function kgLabel(code){ const q = EXN(code).eq; return q==='db' ? 'kg per dumbbell' : q==='bb' ? 'kg totaal (incl. stang)' : q==='sm' ? 'kg op de stang' : q==='bw' ? '+ extra kg' : q==='kb' ? 'kg per kettlebell' : 'kg'; }
function allExercises(){ const all = Object.assign({}, (PLAN&&PLAN.exercises)||{}, S.custom||{}); return Object.keys(all).map(c => ({c, x:all[c]})).sort((a,b)=> a.x.n.localeCompare(b.x.n)); }
function defaultsFor(code){ const u = unitOf(code); return u==='kg' ? {s:3,lo:8,hi:12,rir:2,rest:90} : u==='s' ? {s:3,lo:30,hi:45,rir:0,rest:45} : u==='m' ? {s:3,lo:20,hi:40,rir:0,rest:60} : {s:3,lo:8,hi:12,rir:0,rest:60}; }
const unitOf = c => EXN(c).u || 'kg';
const setting = k => S.settings[k] ?? (PLAN && PLAN.athlete[k]);
/* v4.66.5 (R6): drempels, één bron per waarde. De waarde die de app gebruikt blijft setting(k) (Instellingen, anders het schema);
   daar verandert niets aan. Nieuw: per waarde bron, datum en status, en een melding als bronnen elkaar tegenspreken.
   De app neemt nooit zelf een waarde over: bevestigen doe jij (S.thr[k] = {v, m, date}). */
const THR = [
  {k:'ftp', l:'FTP fiets', f:v => Math.round(v)+' W', tol:v => v*0.03},
  {k:'lthr', l:'Drempelhartslag (LTHR)', f:v => Math.round(v)+' bpm', tol:() => 2},
  {k:'tpace', l:'Drempeltempo', f:v => fmtPace(v)+'/km', tol:() => 3},
  {k:'easyHr', l:'Rustig-grens (max gem. HF)', f:v => Math.round(v)+' bpm', tol:() => 2, def:145},
  {k:'maxHr', l:'Maximale hartslag', f:v => Math.round(v)+' bpm', tol:() => 2}];
const THR_M = ['test', 'wedstrijd', 'labmeting', 'schatting', 'coach'];
function thrState(k, now){ const D = THR.find(x => x.k === k), st = S.settings[k], pl = PLAN && PLAN.athlete ? PLAN.athlete[k] : null, c = (S.thr||{})[k];
  const src = [];
  if(num(st)) src.push({v:Number(st), s:'Instellingen'});
  if(num(pl)) src.push({v:Number(pl), s:'trainingsschema van de coach'+(PLAN.updated ? ' ('+PLAN.updated+')' : '')});
  if(D.def != null) src.push({v:D.def, s:'standaard van de app'});
  const use = src[0] || null, v = use ? use.v : null;
  const conf = c && num(c.v) && v != null && Math.abs(c.v - v) <= D.tol(v) / 4 ? c : null;
  const others = use ? src.slice(1).filter(x => x.s !== 'standaard van de app' && Math.abs(x.v - v) > D.tol(v)) : [];
  if(c && num(c.v) && v != null && !conf) others.unshift({v:c.v, s:'eerder door jou bevestigd ('+c.date+')'});
  return {k, l:D.l, f:D.f, v, from: use ? use.s : '', st: v == null ? 'ontbreekt' : conf ? 'bevestigd' : 'voorstel', conf, conflicts: others}; }
function thrConfirm(k, m, v){ const s = thrState(k); v = num(v) ? Number(v) : s.v; if(v == null) return null;
  const e = {v, m: m || 'zelf ingevuld', date: today(), ts: Date.now()};
  S.thr = S.thr || {}; S.thr[k] = e; S.settings[k] = v;   /* bevestigd = ook de waarde in Instellingen, zodat er één bron is */
  enqueue('thr', k, today(), e); save(); return e; }
/* bevestiging van een ander toestel: die waarde gaat ook gelden (jij hebt hem daar bevestigd) */
function thrApplyRemote(){ for(const [k, e] of Object.entries(S.thr||{})) if(e && num(e.v)) S.settings[k] = Number(e.v); }
const work = x => !x.del && !x.wu; // werksets: niet verwijderd, geen opwarmset
const num = v => { if(v===null || v===undefined) return null; const s = String(v).trim().replace(',', '.'); if(s==='') return null; const n = Number(s); return isNaN(n) ? null : n; };

/* ---------- datum ---------- */
const pad = n => String(n).padStart(2,'0');
function iso(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
function today(){ return iso(new Date()); }
function parseD(s){ const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d, 12); }
function addDays(s, n){ const d = parseD(s); d.setDate(d.getDate()+n); return iso(d); }
function weekIdOf(s){ const d = parseD(s); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dn = (t.getUTCDay()+6)%7; t.setUTCDate(t.getUTCDate()-dn+3); const fy = t.getUTCFullYear();
  const f = new Date(Date.UTC(fy,0,4)); const w = 1 + Math.round(((t - f)/864e5 - 3 + ((f.getUTCDay()+6)%7))/7);
  return fy+'-W'+pad(w); }
function mondayOf(s){ const d = parseD(s); const dn = (d.getDay()+6)%7; return addDays(s, -dn); }
const MND = ['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
function fmtDay(s){ const d = parseD(s); return DAYS[(d.getDay()+6)%7]+' '+d.getDate()+' '+MND[d.getMonth()]; }
function fmtPace(sec){ sec = Math.round(sec); return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'); }
function fmtSec(t){ t = Math.round(t); const h = Math.floor(t/3600), m = Math.floor(t%3600/60), s = t%60; return h ? h+':'+pad(m)+':'+pad(s) : m+':'+pad(s); }
const fmtN = (n, d=1) => (Math.round(n*Math.pow(10,d))/Math.pow(10,d)).toString().replace('.', ',');
const fmtH = sec => fmtN(sec/3600)+' u';
const fmtKg = k => fmtN(k, 2);
/* tijdvelden: alleen cijfers typen (numeriek toetsenbord heeft geen ':'), de app zet de dubbele punten zelf. 5230 → 52:30, 14512 → 1:45:12 */
function tmFormat(v){ const d = String(v).replace(/\D/g, '').replace(/^0+(?=\d{3})/, '').slice(0, 6); if(d.length <= 2) return d; if(d.length <= 4) return d.slice(0,-2)+':'+d.slice(-2); return d.slice(0,-4)+':'+d.slice(-4,-2)+':'+d.slice(-2); }
/* mode h: losse 1–2 cijfers = minuten (duur); mode s: = seconden (holds, tempo) */
function tmParse(v, mode){ const t = String(v||'').trim(); if(!t) return NaN; if(!t.includes(':')){ const n = Number(t.replace(',', '.')); return isNaN(n) ? NaN : (mode==='s' ? n : n*60); } return parseTime(t); }
function tmHint(sec){ if(isNaN(sec)) return 'Typ alleen cijfers'; const h = Math.floor(sec/3600), m = Math.floor(sec%3600/60), x = Math.round(sec%60); return '= '+[h?h+' u':'', m?m+' min':'', x?x+' s':''].filter(Boolean).join(' '); }
function parseTime(str){ if(!str) return NaN; const p = String(str).trim().replace(',', '.').split(':').map(Number); if(p.some(isNaN)) return NaN;
  return p.length===3 ? p[0]*3600+p[1]*60+p[2] : p.length===2 ? p[0]*60+p[1] : p[0]*60; }

/* ---------- plan-hulpfuncties ---------- */
function weekByStart(start){ return PLAN && PLAN.weeks.find(w => w.start === start); }
function sessById(sid){ if(!PLAN) return null; for(const w of PLAN.weeks) for(const d of w.days) for(const s of d.s) if(s.id===sid) return {w, d, s, date:S.moves[sid]||d.date}; return null; }
function weekItems(w){ const out = []; if(!w) return out;
  for(const d of w.days) for(const s of d.s) out.push({s, orig:d.date, date:S.moves[s.id]||d.date});
  return out.sort((a,b)=> a.date.localeCompare(b.date) || a.s.id.localeCompare(b.s.id)); }
/* R3b: dekt Strava deze datum? Alleen tot de laatste geslaagde ophaalronde. De recente ronde haalt 10 dagen op;
   de geschiedenis telt pas als hij compleet is (stravaBf.done). strava.json (oud, alleen nog in tests) dekt tot 'updated'. */
function stravaCovers(d){ const st = S.settings; if(STRAVA.updated && d <= String(STRAVA.updated).slice(0, 10)) return true;
  if(!st.strava) return false;
  const L = st.stravaLast ? iso(new Date(st.stravaLast)) : ''; if(L && d <= L && d >= addDays(L, -10)) return true;
  const H = st.histLast ? iso(new Date(st.histLast)) : '', bf = st.stravaBf || {}; return !!(H && bf.done && bf.from && d >= bf.from && d <= H); }
/* R3b: staat deze dag in het plan? Een week zonder dagen (concept) is "nog niet gepland", geen rustdag.
   Een rustdag staat altijd zelf in het plan (sessie met t 'rest'). */
function dayPlanned(d){ const w = PLAN && weekByStart(mondayOf(d)); return !!(w && (w.days.some(x => x.date === d) || weekItems(w).some(i => i.date === d))); }
const UNPLANNED = ['Nog niet gepland', 'Deze dag staat nog niet in je schema. Dit is geen rustdag: je coach zet de week klaar na je weekcheck-in.'];
const isSkipped = sid => !!(S.done[sid]||{}).skip;

/* ---------- Strava-koppeling ---------- */
function actsIn(a, b){ return (STRAVA.activities||[]).filter(x => x.date>=a && x.date<=b); }
const KW = ['push','pull','upper','lower','leg','benen','chest','borst','rug','back','hyrox','hrx','interval','drempel','tempo','lange','long','easy','recovery','trail','zwem','swim'];
function matchScore(s, a){
  if(!SPORTMAP[s.t] || !SPORTMAP[s.t].includes(a.sport)) return -1;
  if(a.kind==='mobility' && s.t!=='mobility') return -1;
  let sc = 1; const tn = s.title.toLowerCase(), an = (a.name||'').toLowerCase();
  if(s.t==='hyrox' && a.kind==='hyrox') sc += 3; if(s.t==='strength' && a.kind==='hyrox') sc -= 2;
  if(s.t==='hyrox' && a.sport!=='WeightTraining') sc += 1;
  for(const k of KW) if(tn.includes(k) && an.includes(k)) sc += 2;
  if(s.km && a.km) sc += Math.max(0, 2 - Math.abs(a.km - s.km)/Math.max(3, s.km*0.25));
  return sc;
}
function matchWeek(w){
  const res = {by:{}, extra:[]}; if(!w) return res;
  const acts = actsIn(w.start, addDays(w.start,6)); const used = new Set();
  const items = weekItems(w).filter(i => SPORTMAP[i.s.t] && !isSkipped(i.s.id));
  const pairs = [];
  for(const it of items) for(const a of acts) if(a.date===it.date){ const sc = matchScore(it.s, a); if(sc > 0) pairs.push({it, a, sc}); }
  pairs.sort((x,y)=> y.sc - x.sc);
  for(const p of pairs) if(!used.has(p.a.id) && !res.by[p.it.s.id]){ used.add(p.a.id); res.by[p.it.s.id] = p.a; }
  res.extra = acts.filter(x => !used.has(x.id)).sort((a,b)=> a.date.localeCompare(b.date));
  return res;
}
/* Intensiteit per run (grof: gemiddelde HF per sessie, of tempo als HF ontbreekt). */
const EASY_RX = /easy|rustig|recovery|herstel|lange duur|shake|loslopen|z2/i;
function easyHr(){ return Number(S.settings.easyHr) || 145; }
/* R3b (besluit Yorick 27 december 2026): één definitie van de hartslaggrens per sessie, voor alle schermen.
   {doel:[laag, hoog] | null, waarschuw, max, min, per, bron, basis}. Volgorde van bronnen:
   1. tgt.hr in het plan (bron 'coach'): {doel:[165,171], waarschuw:171, max:173, per:'eind blok'};
   2. de plantekst (bron 'plan'): "HF ≤ 145" en "HF < 140" (gemiddeld), "HF eind blok 165–171", "HF eind blok max 171", "HF mag oplopen tot 165–172";
   3. afgeleid van je bevestigde drempels (bron 'afgeleid'), zichtbaar als "afgeleid, niet bevestigd door je coach".
   De app verzint geen nieuwe grens: 3 is dezelfde rekenregel als vóór R3b, nu op één plek. Waarschuwen gebeurt op 'waarschuw', anders op 'max'. */
function hrPlan(s){ const t = s && s.tgt && s.tgt.hr;
  if(t && (t.doel || t.max != null || t.waarschuw != null)){ const doel = Array.isArray(t.doel) ? t.doel.map(Number) : null, max = t.max != null ? Number(t.max) : doel ? doel[1] : null;
    return {doel, waarschuw: t.waarschuw != null ? Number(t.waarschuw) : null, max, per: t.per || 'eind blok', bron:'coach', basis:'vastgelegd door je coach'}; }
  const d = (s && s.detail) || '', P = [
    [/HF\s*eind\s*blok\s*max\.?\s*(\d{3})/i, m => ({max:+m[1], per:'eind blok'})],
    [/HF\s*eind\s*blok\s*(\d{3})\s*[–-]\s*(\d{3})/i, m => ({doel:[+m[1], +m[2]], max:+m[2], per:'eind blok'})],
    [/HF\s*mag\s*oplopen\s*tot\s*(\d{3})\s*[–-]\s*(\d{3})/i, m => ({doel:[+m[1], +m[2]], max:+m[2], per:'eind blok'})],
    [/HF\s*[≤<]\s*(\d{3})/, m => ({max:+m[1], per:'gemiddeld'})]];
  let best = null; for(const [rx, f] of P){ const m = d.match(rx); if(m && (!best || m.index < best.i)) best = {i:m.index, o:f(m)}; }
  return best ? Object.assign({doel:null, waarschuw:null}, best.o, {bron:'plan', basis:'uit de tekst van je plan'}) : null; }
function sessHr(s, k){ const p = hrPlan(s); if(p) return p;
  k = k || (typeof sessKind === 'function' ? sessKind(s) : ''); const lt = typeof lthrOf === 'function' ? lthrOf() : Number(setting('lthr'));
  const ab = 'afgeleid van je bevestigde LTHR ('+lt+'), niet bevestigd door je coach';
  if(k === 'drempel' && lt) return {doel:[lt-8, lt-1], waarschuw:null, max:lt, per:'eind blok', bron:'afgeleid', basis:ab};
  if(['easy','lang','herstel','fietsz2'].includes(k)) return {doel:null, waarschuw:null, max: k === 'fietsz2' ? Math.min(140, easyHr()) : easyHr(), per:'hele sessie', bron:'afgeleid', basis:'je rustig-grens uit Meer, Drempels'};
  if(k === 'interval' && lt) return {doel:null, waarschuw:null, max:null, min:lt-3, per:'eind rep', bron:'afgeleid', basis:ab};
  return null; }
const hrWarn = H => H ? (H.waarschuw != null ? H.waarschuw : H.max) : null;
/* korte weergave: "165–171 · max 173" of "≤ 145" */
function hrText(H){ if(!H) return ''; if(H.min != null && H.max == null) return '> '+H.min;
  return H.doel ? H.doel[0]+'–'+H.doel[1]+(H.max != null && H.max !== H.doel[1] ? ' · max '+H.max : '') : '≤ '+H.max; }
function runClass(a){ if(!RUNS.includes(a.sport) || !a.sec) return null; const tp = Number(setting('tpace'))||263;
  if(a.hr) return a.hr <= easyHr() ? 'rustig' : a.hr >= 160 ? 'hard' : 'matig';
  if(!a.km) return null; const p = a.sec/a.km; return p >= tp*1.17 ? 'rustig' : p <= tp*1.05 ? 'hard' : 'matig'; }
function easyFlag(s, a){ if(!a || !['run'].includes(s.t) || !EASY_RX.test(s.title)) return null;
  if(okHr(a.hr) && a.hr > easyHr()) return 'Te hard voor een rustige run: gem. HF '+Math.round(a.hr)+' (> '+easyHr()+')';
  if(!okHr(a.hr) && a.km && a.sec && a.sec/a.km < (Number(setting('tpace'))||263)*1.13) return 'Mogelijk te snel voor rustig: '+fmtSec(a.sec/a.km)+'/km';
  return null; }
function lapClass(l, tp){ const p = l.sec/(l.m/1000); if(p <= tp*1.03) return 'hard'; if(p <= tp*1.12) return 'matig'; return (okHr(l.hr) && l.hr > easyHr()) ? 'matig' : 'rustig'; }
function intensitySplit(acts){ const t = {rustig:0, matig:0, hard:0}; const tp = Number(setting('tpace'))||263;
  for(const a of acts){ if(!RUNS.includes(a.sport)) continue;
    if(a.laps && a.laps.length > 2){ for(const l of a.laps) if(l.m > 50) t[lapClass(l, tp)] += l.sec; }
    else { const c = runClass(a); if(c) t[c] += a.sec; } }
  const tot = t.rustig+t.matig+t.hard; return {t, tot}; }
/* B8: intervalbeoordeling op basis van ronden en doeltempo uit het plan (tgt.pace = [snelst, langzaamst] in s/km). */
function intervalEval(s, a){ if(!s.tgt || !s.tgt.pace || !a || !a.laps) return null; const [lo, hi] = s.tgt.pace;
  /* bewegende tijd (mv) als die er is: stilstaan in de pauze telt niet mee; een herhaling die over een auto-lap heen loopt (1000 m + rest) wordt samengevoegd */
  const t = l => l.mv || l.sec, q = l => l.m >= 150 && t(l)/(l.m/1000) <= hi*1.06; const reps = [];
  /* samenvoegen alleen als een herhaling langer is dan één auto-lap (bv. 2 km of 6 min); bij 1000 m-herhalingen is elke lap een eigen herhaling */
  const rm = (s.title||'').match(/×\s*(\d+(?:[.,]\d+)?)\s*(km|m|min)\b/); const rl = rm ? (rm[2]==='km' ? +rm[1].replace(',','.')*1000 : rm[2]==='m' ? +rm[1] : +rm[1]*60*1000/hi) : 2000; const mergeOk = rl > 1100;
  a.laps.forEach((l, i) => { if(!q(l)) return; const prev = mergeOk && i && q(a.laps[i-1]) && a.laps[i-1].m >= 990 ? reps[reps.length-1] : null;
    if(prev) { prev.m += l.m; prev.s += t(l); } else reps.push({m:l.m, s:t(l)}); });
  if(!reps.length) return null;
  const pc = reps.map(r => r.s/(r.m/1000));
  /* andere training gedaan dan gepland (bv. 8 × 400 m i.p.v. 5 × 6 min): geen oordeel over het tempo, dat zou een verkeerde les opleveren */
  const nx = Number(((s.title||'').match(/(\d+)\s*×/)||[])[1]), avgM = reps.reduce((p, r) => p + r.m, 0)/reps.length;
  if((rm && (avgM < rl*0.5 || avgM > rl*2)) || (nx && (reps.length > Math.ceil(nx*1.5) || reps.length < Math.ceil(nx*0.5))))
    return {txt:'Ronden passen niet bij de geplande set ('+reps.length+' × ±'+Math.round(avgM/10)*10+' m'+(nx && rm ? ' i.p.v. '+nx+' × '+rm[1]+' '+rm[2] : '')+'): andere training gedaan of ronden niet te scheiden. Geen oordeel over het tempo.', good:null, other:true, pc, lo, hi};
  /* ± 3 s/km = binnen; daarbuiten tot ± 1,5% is 'net buiten', binnen de meetfout van GPS-ronden (schatting): geen fout */
  const mf = Math.max(3, Math.round(hi*0.015)); const fast = [], slow = [], near = []; let ok = 0;
  pc.forEach((v,i) => { if(v < lo-3-mf) fast.push(i+1); else if(v > hi+3+mf) slow.push(i+1); else if(v < lo-3 || v > hi+3) near.push(i+1); else ok++; });
  const drift = pc.length>1 ? pc[pc.length-1]-pc[0] : 0;
  let txt = reps.length+' werkronden · '+ok+' binnen '+fmtSec(lo)+'–'+fmtSec(hi);
  if(near.length) txt += ' · net buiten (binnen meetfout): rep '+near.join(', ');
  if(fast.length) txt += ' · te snel: rep '+fast.join(', ')+' ('+fast.map(i=>fmtSec(pc[i-1])).join(', ')+')';
  if(slow.length) txt += ' · te langzaam: rep '+slow.join(', ');
  if(Math.abs(drift) >= 5) txt += ' · '+(drift>0?'verval':'versnelling')+' '+Math.round(Math.abs(drift))+' s/km van eerste naar laatste';
  return {txt, good: !fast.length && !slow.length, pc, lo, hi}; }
const ivCls = iv => iv.other ? 'info' : iv.good ? 'groen' : 'oranje';
/* intervallen als stippen: per herhaling het tempo (hoger = sneller), verbonden door een lijn zodat verval zichtbaar is;
   de doelzone (± 3 s) als band. Groen = in de zone, oranje = te langzaam, trail-oranje = te snel. */
function ivBars(iv){ if(!iv || iv.other || !iv.pc || iv.pc.length < 2) return '';
  const {pc, lo, hi} = iv, n = pc.length, zl = lo-3, zh = hi+3, w = Math.max(zh-zl, 12);
  const fast = Math.min(zl - w*0.4, ...pc.map(p => p-4)), slow = Math.max(zh + w*0.4, ...pc.map(p => p+4));
  const W = 320, top = 10, base = 80, H = base + 30, pad = 22, step = n > 1 ? (W - 2*pad)/(n-1) : 0;
  const Y = p => top + (p - fast)/(slow - fast)*(base - top), X = i => pad + i*step;
  let g = '<svg class="ivb" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Tempo per herhaling tegen de doelzone '+fmtSec(lo)+'–'+fmtSec(hi)+'">';
  g += '<rect class="band" x="0" y="'+Y(zl).toFixed(1)+'" width="'+W+'" height="'+(Y(zh)-Y(zl)).toFixed(1)+'" rx="4"/>';
  g += '<text class="z" x="'+(W-4)+'" y="'+(Y(zl)+11).toFixed(1)+'">doel</text>';
  g += '<polyline class="ln" points="'+pc.map((p,i) => X(i).toFixed(1)+','+Y(p).toFixed(1)).join(' ')+'"/>';
  pc.forEach((p, i) => { const c = p < zl ? 'f' : p > zh ? 's' : 'ok';
    g += '<circle class="'+c+'" cx="'+X(i).toFixed(1)+'" cy="'+Y(p).toFixed(1)+'" r="6"/>';
    g += '<text class="p" x="'+X(i).toFixed(1)+'" y="'+(base+16)+'">'+fmtSec(p)+'</text><text x="'+X(i).toFixed(1)+'" y="'+(base+28)+'">'+(i+1)+'</text>'; });
  return g+'</svg><div class="small">Tempo per herhaling (hoger = sneller); de band is je doelzone '+fmtSec(lo)+'–'+fmtSec(hi)+'/km.</div>'; }
function actLine(a){
  const p = [];
  if(a.km) p.push(fmtN(a.km,2)+' km'); if(a.sec) p.push(fmtSec(a.sec));
  if(a.km && a.sec && RUNS.includes(a.sport)) p.push(fmtSec(a.sec/a.km)+'/km');
  if(a.km && a.sec && a.sport.includes('Ride')) p.push(fmtN(a.km/(a.sec/3600))+' km/u');
  if(okHr(a.hr)) p.push('HF '+Math.round(a.hr)); if(okW(a.w)) p.push(a.w+' W'); if(a.hm) p.push(a.hm+' hm');
  if(a.dec != null) p.push('HF-drift '+fmtN(a.dec)+'%');
  if(okHr(a.mx)) p.push('max HF '+a.mx); if(a.cad) p.push('cadans '+a.cad); if(a.re != null) p.push('Relative Effort '+a.re);
  return p.join(' · ');
}
/* gepland ↔ uitgevoerd voor duursessies */
function planPace(s){ if(s.tgt && s.tgt.pace) return s.tgt.pace; const m = (s.detail||'').match(/(\d):(\d\d)\s*[–-]\s*(\d):(\d\d)\s*\/km/); return m ? [m[1]*60+ +m[2], m[3]*60+ +m[4]] : null; }
function planVsDone(s, a){ if(!a || !['run','bike'].includes(s.t)) return ''; const rows = [];
  if(s.km && a.km){ const r = a.km/s.km; rows.push(['Afstand', fmtN(s.km)+' km', fmtN(a.km,1)+' km', r >= 0.9 && r <= 1.15]); }
  else if(s.min && (a.el||a.sec)){ const mm = (a.el||a.sec)/60; rows.push(['Duur', s.min+' min', Math.round(mm)+' min', mm >= s.min*0.85 && mm <= s.min*1.2]); }
  const pp = planPace(s); const iv = /×/.test(s.title) || (s.zwo && s.zwo.some(b => b.rep));
  if(s.t==='run' && pp && !iv && a.km && a.sec){ const p = a.sec/a.km; rows.push(['Tempo', fmtPace(pp[0])+'–'+fmtPace(pp[1]), fmtPace(p)+'/km', p >= pp[0]-10 && p <= pp[1]+15]); }
  const H = hrPlan(s); if(H && H.per === 'gemiddeld' && H.max && okHr(a.hr)) rows.push(['Hartslag', '≤ '+H.max, Math.round(a.hr)+' gem.', a.hr <= H.max+2]);   /* R3b: zelfde grens als de voorbereiding */
  const wm = (s.detail||'').match(/(\d{2,3})\s*[–-]\s*(\d{2,3})\s*W\b/); if(s.t==='bike' && wm && okW(a.w)) rows.push(['Vermogen', wm[1]+'–'+wm[2]+' W', a.w+' W', a.w >= wm[1]*0.95 && a.w <= wm[2]*1.05]);
  if(!rows.length) return '';
  return '<div class="cmp"><span class="h"></span><span class="h">Plan</span><span class="h">Gedaan</span>'+rows.map(([l,p,d,ok]) => '<span>'+l+'</span><span>'+p+'</span><b class="'+(ok?'good':'off')+'">'+d+(ok?' ✓':'')+'</b>').join('')+'</div>'; }
/* één coachadvies voor de week, op basis van wat er echt gebeurde */
function coachAdvice(){ const t = today(), mon = mondayOf(t), w = weekByStart(mon); const out = [];
  const dow = (parseD(t).getDay()+6)%7; const lw = weekByStart(addDays(mon,-7));
  const nr = (PLAN.races||[]).find(r => r.date >= t); const nd = nr ? Math.round((parseD(nr.date)-parseD(t))/864e5) : 99;
  if(nd <= 7) out.push('Raceweek '+esc(nr.name.split(' – ')[0])+': niets nieuws meer proberen, rustige runs écht rustig en vroeg naar bed. Kwaliteit zit erin, vermoeidheid moet eruit.');
  const st = w ? weekStats(w) : null, ls = lw ? weekStats(lw) : null;
  const flags = (st ? st.easyFlags.length : 0) + (dow <= 1 && ls ? ls.easyFlags.length : 0);
  if(flags) out.push('Rustige runs te hard ('+flags+'×): houd de hartslag onder '+easyHr()+'. Langzamer lopen op rustige dagen maakt de harde dagen beter.');
  const sp = intensitySplit(actsIn(addDays(mon,-14), t)); if(sp.tot > 3*3600){ const r = Math.round(sp.t.rustig/sp.tot*100); if(r < 70) out.push('Afgelopen 2 weken '+r+'% van je looptijd rustig; richting 75–80%. Minder grijze zone, meer echt rustig.'); }
  if(w){ const wn = loadWarnings(w); if(wn.length) out.push(esc(wn[0])+'. Houd de rest van de week rustig.'); }
  if(dow >= 3){ const {tg} = groupTargets(mon), per = weekGroupSets(mon); const low = MG.filter(([g]) => tg[g] && (per[g]||0) < tg[g]*0.4).map(([,n]) => n);
    /* R3b: alleen als de app weet wat er gedaan is; een krachtsessie met status onbekend maakt dit oordeel onmogelijk */
    const mw = w && matchWeek(w), unk = w && weekItems(w).some(it => hasEx(it.s) && it.date < t && (sessStatus(it, mw.by[it.s.id])||{}).k === 'onbekend');
    if(low.length >= 2 && !unk) out.push('Kracht loopt achter: '+low.slice(0,3).join(', ')+' nog onder 40% van het weekdoel. Geen inhaalslag, wel de volgende sessie(s) afmaken.'); }
  const rd = []; for(let i=0;i<3;i++){ const y = dailyOf(addDays(t,-i)); if(y.rd!=null) rd.push(y.rd); }
  if(rd.length >= 2){ const avg = rd.reduce((a,b)=>a+b,0)/rd.length; if(avg < 65) out.push('Readiness gemiddeld '+Math.round(avg)+' de laatste dagen: kwaliteit pas doen als de warming-up goed voelt, anders easy.'); }
  if(!out.length && st) out.push('Op schema: '+st.sessDone+'/'+st.sessPlan+' sessies en '+fmtN(st.runDone)+' van '+fmtN(st.runPlan)+' km. Zo doorgaan.');
  return out.slice(0,2); }
function lapsTable(a){
  if(!a.laps) return '';
  return '<table style="margin-top:6px"><tr><th>#</th><th class="r">m</th><th class="r">tijd</th><th class="r">tempo</th><th class="r">HF</th></tr>'+a.laps.map((l,i)=>
    '<tr><td>'+(i+1)+'</td><td class="r">'+l.m+'</td><td class="r">'+fmtSec(l.sec)+'</td><td class="r">'+(l.m?fmtSec(l.sec/(l.m/1000)):'')+'</td><td class="r">'+(l.hr||'')+'</td></tr>').join('')+'</table>';
}

/* ---------- UI-status ---------- */
const ui = {rv:{}, tkLog:{}, xrows:{}, stack:[], dailyEdit:{}, painOpen:false, wu:{}, tab:'vandaag', week:mondayOf(today()), day:null, sid:null, prefill:null, chkWeek:null, restoreArmed:false, open:{}, menu:{}, laps:{}, swap:{}, rir:{}, sw:{}, exFocus:{}, info:{}};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(msg){ const t = $('toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(()=> t.style.display='none', 1800); }

/* ---------- rusttimer, flits, scherm aan ---------- */
let tEnd = 0, tInt = null, actx = null, wake = null;
function beep(){ try { actx = actx || new (window.AudioContext||window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain();
  o.frequency.value = 880; o.connect(g); g.connect(actx.destination); g.gain.value = .25; o.start(); o.stop(actx.currentTime + .4); } catch(e){} }
function unlockAudio(){ try { actx = actx || new (window.AudioContext||window.webkitAudioContext)(); if(actx.state==='suspended') actx.resume(); } catch(e){} }
let tDur = 0;
function startTimer(sec){ if(!sec) return; document.body.classList.add('timeron'); tDur = sec; sessionStorage.setItem('tDur', sec); tEnd = Date.now() + sec*1000; sessionStorage.setItem('tEnd', tEnd); $('timer').classList.add('show'); $('timer').classList.remove('end'); tick(); startTicker(); }
function startTicker(){ clearInterval(tInt); tInt = setInterval(tick, 250); }
function tick(){
  if(tEnd){ const left = Math.ceil((tEnd - Date.now())/1000);
    if(left <= 0){ $('tval').textContent = 'Go!'; if(!$('timer').classList.contains('end')){ $('timer').classList.add('end'); beep(); if(navigator.vibrate) navigator.vibrate([200,100,200]);
      const f = $('flash'); f.classList.remove('show'); void f.offsetWidth; f.classList.add('show'); setTimeout(()=> f.classList.remove('show'), 1700); }
      if(left <= -10) stopTimer(); }
    else $('tval').textContent = fmtSec(left);
    const dur = tDur || Number(sessionStorage.getItem('tDur')) || 90; $('tfill').style.width = (100*Math.max(0,left)/dur)+'%'; }
  document.querySelectorAll('[data-swlive]').forEach(el => { const t0 = ui.sw[el.dataset.swlive]; if(t0) el.textContent = '■ Stop · '+fmtSec((Date.now()-t0)/1000); });
}
function stopTimer(){ document.body.classList.remove('timeron'); tEnd = 0; sessionStorage.removeItem('tEnd'); $('timer').classList.remove('show','end'); }
async function keepAwake(on){ try { if(on && 'wakeLock' in navigator && !wake){ wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', ()=> wake = null); }
  else if(!on && wake){ await wake.release(); wake = null; } } catch(e){} }
document.addEventListener('visibilitychange', ()=> { if(document.visibilityState==='visible'){ if(ui.tab==='log') keepAwake(true); ouraPull(); stravaPull(); histPull(); } });

/* ---------- zones (berekend) ---------- */
function hrZone(hr){ const l = Number(setting('lthr')); if(!hr || !l) return null; const p = hr/l*100;
  const z = p<85?'Z1 herstel':p<90?'Z2 aeroob':p<95?'Z3 tempo':p<100?'Z4 sub-drempel':p<=102?'Z5a drempel':p<=106?'Z5b VO2':'Z5c anaeroob';
  return z+' ('+Math.round(p)+'% LTHR)'; }
function paceZone(sec){ const t = Number(setting('tpace')); if(!sec || !t) return null; const r = sec/t;
  return r>1.29?'Z1 herstel':r>1.13?'Z2 aeroob':r>1.05?'Z3 tempo':r>1.00?'Z4 sub-drempel':r>=0.97?'Z5a drempel':r>=0.90?'Z5b VO2':'Z5c snelheid'; }
function powZone(w){ const f = Number(setting('ftp')); if(!w || !f) return null; const p = w/f*100;
  const z = p<=55?'Z1 herstel':p<=75?'Z2 duur':p<=90?'Z3 tempo':p<=105?'Z4 drempel':p<=120?'Z5 VO2':p<=150?'Z6 anaeroob':'Z7';
  return z+' ('+Math.round(p)+'% FTP)'; }
function calcCardio(c){
  const out = []; const sec = c.sec, km = c.km; const sp = c.sport==='trail' ? 'run' : c.sport;
  if(sec && km){ if(sp==='bike') out.push('Snelheid <b>'+fmtN(km/(sec/3600))+' km/u</b>');
    else if(sp==='swim') out.push('Tempo <b>'+fmtSec(sec/(km*10))+' /100 m</b>');
    else { const p = sec/km; out.push('Tempo <b>'+fmtSec(p)+' /km</b>'); const pz = paceZone(p); if(pz) out.push('Tempozone '+pz+' <span class="small">(vlak)</span>'); } }
  const hz = hrZone(c.hr); if(hz) out.push('HF-zone '+hz);
  const pw = powZone(c.w); if(pw && sp==='bike') out.push('Vermogen '+pw);
  if(c.rpe && sec) out.push('Belasting (RPE × min) <b>'+Math.round(c.rpe*sec/60)+'</b>');
  return out;
}

/* ---------- ochtendcheck (Oura) ---------- */
const dailyOf = d => S.daily[d] || {};
function baseline(d, k){ const v = []; for(let i=1;i<=60;i++){ const y = dailyOf(addDays(d,-i)); if(y[k]!=null) v.push(y[k]); }
  if(v.length < 21) return null; const m = v.reduce((a,b)=>a+b,0)/v.length; const sd = Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/(v.length-1)); return {m, sd:Math.max(sd, 3), n:v.length}; }
function advice(d){
  const x = dailyOf(d), vd = (d === today() && typeof veiligDag === 'function') ? veiligDag() : null;   /* v4.74.2 K2/K3: alleen met de vlag veilig2 aan */
  const vAlarm = !!(vd && vd.alarm.length), vGeb = vd ? vd.gebieden : [];
  if(x.rd==null && x.sl==null && x.legs==null && x.pain==null && !vAlarm && !vGeb.length) return null;
  const prev = []; for(let i=1;i<=7;i++){ const y = dailyOf(addDays(d,-i)); if(y.rd!=null) prev.push(y.rd); }
  const av = prev.length ? prev.reduce((a,b)=>a+b,0)/prev.length : null; const why = [];
  let lvl = 'groen'; const up = l => { if(l==='rood' || (l==='oranje' && lvl==='groen')) lvl = l; };
  const bR = baseline(d,'rd'), bS = baseline(d,'sl'); let basis = 'vaste grenzen (60/70) tot er 21 ochtendchecks zijn';
  if(vAlarm){ up('rood'); why.push('open alarmsignaal: '+vd.alarm.map(a => a.t.charAt(0).toLowerCase()+a.t.slice(1)).join('; ')); }
  if(vGeb.length) why.push('rustig aan met: '+vGeb.join(', ')+' (open melding)');
  if(x.pain!=null && x.pain>=4){ up('rood'); why.push('pijn '+x.pain+'/10'+(x.pains?' ('+Object.entries(x.pains).filter(([,v])=>v>=4).map(([k])=>k).join(', ')+')':'')); }
  if(x.rd!=null){ if(bR){ basis = 'jouw baseline: readiness '+Math.round(bR.m)+' ± '+Math.round(bR.sd)+' ('+bR.n+' dagen)';
      if(x.rd < bR.m-2*bR.sd || x.rd<55){ up('rood'); why.push('readiness '+x.rd+' (ver onder jouw normaal)'); } else if(x.rd < bR.m-bR.sd){ up('oranje'); why.push('readiness '+x.rd+' (onder jouw normaal)'); } }
    else if(x.rd<60){ up('rood'); why.push('readiness '+x.rd); } else if(x.rd<70){ up('oranje'); why.push('readiness '+x.rd); } }
  if(x.sl!=null){ if(bS ? x.sl < bS.m-1.5*bS.sd : x.sl<60){ up('oranje'); why.push('slaap '+x.sl); } }
  if(x.legs!=null && x.legs<=2){ up('oranje'); why.push('benen '+x.legs+'/5'); }
  if(av!=null && x.rd!=null && x.rd <= av-10){ up('oranje'); why.push('readiness '+Math.round(av-x.rd)+' onder je 7-daags gemiddelde'); }
  const txt = {groen:'Plan uitvoeren zoals geschreven.',
    oranje:'Plan uitvoeren, maar kwaliteit op de onderkant van de tempo’s en RPE max. 1 lager. Voelt de warming-up zwaar: kwaliteit vervangen door easy.',
    rood:'Kwaliteit vandaag schrappen: 30–45 min easy (fiets/zwem) of rust. Bij pijn ≥ 4: niet belasten op die plek en melden in de notitie.'}[lvl];
  if(vAlarm) return {lvl, txt:'Vandaag niet trainen. Bel eerst even'+(vd.zorg ? ' ('+VEILIG.ZORG[vd.zorg].n.toLowerCase()+')' : '')+'; daarna kijken we verder.', why, basis};
  if(vGeb.length) return {lvl, txt: txt+' Let wel op je '+vGeb.join(' en ')+': doe wat goed voelt en sla over wat pijn doet.', why, basis};   /* v4.74.5: geen "zoals geschreven" naast een gebiedsblokkade */
  return {lvl, txt, why, basis};
}

/* ---------- dubbele progressie met RIR ---------- */
function prevGroup(code, sid, date){
  const xs = S.sets.filter(x => x.code===code && x.sid!==sid && x.date<=date && work(x));
  if(!xs.length) return null;
  const last = xs.reduce((a,b)=> a.date>b.date || (a.date===b.date && a.ts>b.ts) ? a : b);
  return S.sets.filter(x => x.code===code && x.sid===last.sid && work(x)).sort((a,b)=>a.ts-b.ts);
}
function suggest(e, code, prev){
  const u = unitOf(code), inc = EXN(code).inc, tgt = e.rir ?? 2;
  if(!prev && EXN(code).eq==='bw' && u==='kg') return {kg:null, txt:'Eerste keer: lichaamsgewicht (kg leeg laten). Haal je '+e.hi+' reps bij RIR '+tgt+', voeg dan gewicht toe.'};
  if(!prev) return {kg:null, txt: u==='kg' && !EXN(code).time ? 'Eerste keer: kies een gewicht waarmee je '+e.lo+'–'+e.hi+' haalt bij RIR '+tgt+'.' : 'Doel: '+e.lo+(e.hi!==e.lo?'–'+e.hi:'')+' '+(u==='kg'?'reps':u)+'.'};
  if(EXN(code).time){ const t = prev.filter(x=>x.sec).map(x=>x.sec); return {kg: Math.max(...prev.map(x=>Number(x.kg)||0)) || null, txt: t.length ? 'Vorige keer '+t.map(fmtSec).join(', ')+'. Doel: gelijk of sneller bij zelfde RPE.' : 'Doel: '+e.lo+' '+u+'.'}; }
  const kg = Math.max(...prev.map(x=>Number(x.kg)||0));
  const top = prev.filter(x => (Number(x.kg)||0)===kg); const rir = x => x.rir ?? tgt;
  const minR = Math.min(...top.map(x=>x.reps)); const minRir = Math.min(...top.map(rir)), maxRir = Math.max(...top.map(rir));
  if(u!=='kg') return {kg: kg||null, txt:'Vorige keer '+top.map(x=>x.reps).join(', ')+' '+u+(kg?' @ '+fmtKg(kg)+' kg':'')+'. Doel: gelijk of +1.'};
  if(!inc) return {kg: kg||null, txt:'Vorige keer '+top.map(x=>x.reps).join(', ')+'. Doel +1 rep per set.'};
  const allHi = top.length >= e.s && top.every(x => x.reps >= e.hi);
  if(allHi && minRir >= tgt) return {kg: +(kg+inc).toFixed(2), txt:'Alle sets op '+e.hi+' bij RIR ≥ '+tgt+' → <b>'+fmtKg(kg+inc)+' kg</b> × '+e.lo+'–'+e.hi};
  if(minR >= e.lo && top.every(x => rir(x) >= tgt+2)) return {kg: +(kg+inc).toFixed(2), txt:'Te licht (RIR '+maxRir+') → <b>'+fmtKg(kg+inc)+' kg</b>'};
  if(allHi && minRir < tgt) return {kg, txt:'Reps gehaald maar zwaarder dan bedoeld (RIR '+minRir+'). Blijf op <b>'+fmtKg(kg)+' kg</b> tot het op RIR '+tgt+' lukt.'};
  if(minR < e.lo && minRir <= 0) return {kg: Math.max(0, +(kg-inc).toFixed(2)), txt:'Onder het bereik op falen → <b>'+fmtKg(Math.max(0,kg-inc))+' kg</b>'};
  return {kg: kg||null, txt:'Zelfde gewicht <b>'+fmtKg(kg)+' kg</b>, mik op '+Math.min(e.hi, minR+1)+'+ reps bij RIR '+tgt};
}

/* ---------- weekcijfers ---------- */
function altKm(s, alt){ const km = s.km||0; if(!alt) return km; if(/helft/i.test(alt)) return km*0.5; if(/^Ingekort/i.test(alt)) return km*0.65;
  const mm = alt.match(/Easy (\d+)–(\d+) min/i); if(mm) return Math.round((+mm[1] + +mm[2])/2/6); return /KICKR|fiets|zwem|Upper|Mobiliteit/i.test(alt) ? 0 : km; }
function manualUnlinked(a, b, m){ return S.cardio.filter(c => !c.del && c.date>=a && c.date<=b && !(c.sid && m.by[c.sid])); }
function weekStats(w){
  const a = w.start, b = addDays(w.start,6), m = matchWeek(w), items = weekItems(w);
  const st = {runPlan:0, runDone:0, vertPlan:w.vert||0, vertDone:0, minPlan:0, secDone:0, sessPlan:0, sessDone:0, load:0, groups:{}, rd:[], sl:[]};
  st.easyFlags = []; st.intv = [];
  for(const it of items){ const s = it.s; if(CALM.includes(s.t)) continue; const dn = S.done[s.id]||{};
    if(dn.skip){ st.skipped = (st.skipped||0)+1; continue; }
    st.sessPlan++; if(dn.d || m.by[s.id] || dn.inst) st.sessDone++;   /* v4.64: anders gedaan telt als uitgevoerd (bewust aangepast) */
    if(['run','race'].includes(s.t)) st.runPlan += altKm(s, dn.alt);
    st.minPlan += s.min||0;
    const ef = easyFlag(s, m.by[s.id]); if(ef) st.easyFlags.push({date:it.date, s, txt:ef, est:!okHr((m.by[s.id]||{}).hr)});   /* est: alleen tempo, geen hartslag gemeten */
    const iv = intervalEval(s, m.by[s.id]); if(iv) st.intv.push({date:it.date, s, iv});
    const d = S.done[s.id]||{}; const mins = num(d.min) || (m.by[s.id] ? m.by[s.id].sec/60 : 0); if(d.rpe && mins) st.load += d.rpe*mins; }
  for(const x of actsIn(a,b)){ st.secDone += x.sec||0; if(RUNS.includes(x.sport)){ st.runDone += x.km||0; st.vertDone += x.hm||0; } }
  for(const c of manualUnlinked(a,b,m)){ st.secDone += c.sec||0; if(['run','trail'].includes(c.sport)) st.runDone += c.km||0; st.vertDone += c.hm||0;
    if(c.rpe && c.sec && !(c.sid && (S.done[c.sid]||{}).rpe)) st.load += c.rpe*c.sec/60; }
  for(const x of S.sets) if(work(x) && x.date>=a && x.date<=b && (x.rir==null || x.rir<=4)){ const g = EXN(x.code).g || 'overig'; st.groups[g] = (st.groups[g]||0)+1; }
  { const pt = plannedSetsTicked(a); for(const [g, n] of Object.entries(pt.bev)) st.groups[g] = (st.groups[g]||0)+n; }   /* R3b: geschatte sets tellen niet mee */
  st.setKinds = setKinds(a);
  for(let i=0;i<7;i++){ const y = dailyOf(addDays(a,i)); if(y.rd!=null) st.rd.push(y.rd); if(y.sl!=null) st.sl.push(y.sl); }
  st.split = intensitySplit(actsIn(a,b));
  return st;
}
const avg = xs => xs.length ? Math.round(xs.reduce((p,q)=>p+q,0)/xs.length) : null;
function statsCard(w){
  const st = weekStats(w); const pct = (d,p) => p ? Math.min(100, Math.round(d/p*100)) : (d?100:0);
  let h = '<div class="card" id="stats"><div class="kv" style="border:0;padding:0;align-items:center"><span><b>Week</b> <span class="small">gedaan / gepland (na wijzigingen)</span><br>'+st.sessDone+'/'+st.sessPlan+' sessies · '+fmtN(st.runDone)+'/'+fmtN(st.runPlan)+' km'+(st.vertPlan?' · '+Math.round(st.vertDone)+'/'+st.vertPlan+' hm':'')+'</span><button class="btn link" data-stats="1">'+(ui.stats?'▴':'Meer ▾')+'</button></div>';
  if(!ui.stats) return h+'</div>';
  const kv = (l, p, d) => '<div class="kv"><span>'+l+'</span><span>'+p+' → <b>'+d+'</b></span></div>';
  h += kv('Sessies', st.sessPlan+(st.skipped?' <span class="small">(+'+st.skipped+' vervallen)</span>':''), st.sessDone);
  if(st.split.tot){ const p = k => Math.round(st.split.t[k]/st.split.tot*100); h += '<div class="kv"><span>Looptijd rustig / matig / hard</span><span><b>'+p('rustig')+'</b> / '+p('matig')+' / '+p('hard')+' %</span></div><div class="bar" style="display:flex"><i style="width:'+p('rustig')+'%;background:#22c55e"></i><i style="width:'+p('matig')+'%;background:#f5b942"></i><i style="width:'+p('hard')+'%;background:#f87171"></i></div>'; }
  h += kv('Hardlopen', fmtN(st.runPlan)+' km', fmtN(st.runDone)+' km'); h += '<div class="bar"><i style="width:'+pct(st.runDone,st.runPlan)+'%"></i></div>';
  h += kv('Hoogtemeters', st.vertPlan+' m', Math.round(st.vertDone)+' m'); if(st.vertPlan) h += '<div class="bar"><i style="width:'+pct(st.vertDone,st.vertPlan)+'%"></i></div>';
  h += kv('Tijd', fmtH(st.minPlan*60), fmtH(st.secDone));
  h += '<div class="kv"><span>Belasting (sRPE)</span><span><b>'+Math.round(st.load)+'</b></span></div>';
  const tg = PLAN.setTargets || {}; const gk = Object.keys(tg).concat(Object.keys(st.groups).filter(g => !(g in tg) && !['plyo','hyrox'].includes(g)));
  h += '<div style="margin-top:8px"><b style="font-size:15px">Harde sets per spiergroep</b> <span class="small">gedaan / doel</span>';
  for(const g of gk){ const n = st.groups[g]||0, t = tg[g]||0; h += '<div class="kv" style="padding:3px 0;border:0"><span>'+g+'</span><span>'+n+(t?' / '+t:'')+'</span></div>'+(t?'<div class="bar" style="height:6px;margin-top:0"><i style="width:'+Math.min(100,Math.round(n/t*100))+'%;background:'+(n>=t?'#22c55e':'#f5b942')+'"></i></div>':''); }
  h += '<div class="small">Richtlijn ≥ 10 harde sets/spiergroep/week voor spiergroei (Schoenfeld e.a. 2017); benen lager omdat lopen al belast. Alleen gelogde sets tellen.</div></div>';
  if(st.rd.length || st.sl.length) h += '<div class="kv"><span>Oura gem.</span><span>Readiness <b>'+(avg(st.rd)??'–')+'</b> · Slaap <b>'+(avg(st.sl)??'–')+'</b></span></div>';
  h += '<div class="small" style="margin-top:6px">Gedaan = Strava (bijgewerkt '+esc(STRAVA.updated||'–')+') + handmatige logs die niet aan een Strava-sessie gekoppeld zijn.</div></div>';
  return h;
}

/* ---------- weekstrip ---------- */
function dayStatus(date){
  const w = weekByStart(mondayOf(date)); if(!w) return 'rest'; const m = matchWeek(w);
  const its = weekItems(w).filter(i => i.date===date && !CALM.includes(i.s.t)); if(!its.length) return 'rest';
  let done = 0, alt = 0, skip = 0; for(const i of its){ const st = S.done[i.s.id]||{}; if(st.skip) skip++; else if(st.d || m.by[i.s.id]) done++; else if(st.alt || st.inst) alt++; }
  if(done === its.length) return 'ok'; if(skip === its.length) return 'miss';
  if(date < today()){ return done+alt ? 'part' : 'miss'; } if(alt && !done) return 'alt'; return done ? 'part' : 'todo';
}
/* geplande belasting per sessie: minuten × intensiteit (ruwe schatting, alleen voor de vorm van de week) */
function sessLoad(s){ if(CALM.includes(s.t) || s.rt) return 0; const k = typeof sessKind==='function' ? sessKind(s) : s.t;
  const min = s.min || (s.km ? s.km*5.6 : s.t==='strength' ? 60 : 45);
  const f = {race:2, drempel:1.6, interval:1.7, heuvel:1.6, fietskwal:1.4, hyrox:1.6, lang:1.15, strength:1.1, plyo:0.9, easy:1, herstel:0.5, sport:0.6, activatie:0.7, fietsz2:0.75, swim:0.8}[k] ?? 1; return min*f; }
function weekStrip(start, sel, mode){
  const t = today(); let h = '<div class="strip">';
  const L = []; for(let i=0;i<7;i++){ const d = addDays(start,i); const its = dayItems(d).filter(x => !isSkipped(x.s.id)); const w = weekByStart(mondayOf(d)); const m = w ? matchWeek(w) : {by:{}};
    L.push({d, pl: its.reduce((p,x) => p+sessLoad(x.s), 0), dn: its.filter(x => (S.done[x.s.id]||{}).d || m.by[x.s.id]).reduce((p,x) => p+sessLoad(x.s), 0)}); }
  const mx = Math.max(60, ...L.map(x => x.pl));
  for(let i=0;i<7;i++){ const {d, pl, dn} = L[i]; const st = dayStatus(d); const hp = pl ? Math.max(10, pl/mx*100) : 0;
    h += '<button data-strip="'+d+'" data-mode="'+mode+'" class="'+(d===sel?'sel ':'')+(d===t?'td':'')+'">'+DAYS[i]+'<b>'+parseD(d).getDate()+'</b><span class="terr">'+(pl ? '<i style="height:'+hp.toFixed(0)+'%"><u style="height:'+Math.min(100, dn/pl*100).toFixed(0)+'%"></u></i>' : '')+'</span><span class="dot '+st+(ui.popDay===d?' pop':'')+'"></span></button>'; }
  return h+'</div>';
}
function nextRace(){ const t = today(); const r = (PLAN.races||[]).filter(x => x.date>=t).sort((a,b)=>a.date.localeCompare(b.date))[0]; if(!r) return '';
  const n = Math.round((parseD(r.date)-parseD(t))/864e5); return '<span class="race">'+ic('race',14)+' '+esc(r.name.split(' (')[0])+' · '+(n===0?'vandaag':n===1?'morgen':'over '+n+' dagen')+'</span>'; }
function infoBtn(k){ return '<button class="ib" data-info="'+k+'" aria-label="Uitleg">i</button>'; }
function infoBox(k){ return ui.info[k] ? '<div class="info">'+INFO[k]+'</div>' : ''; }
/* Voedingsherinnering: lange sessies (> 75 min) zonder gelogde koolhydraten, vandaag of gisteren. */
function fuelTodo(){ const out = []; const t = today();
  for(const d of [addDays(t,-1), t]){ const w = weekByStart(mondayOf(d)); if(!w) continue; const m = matchWeek(w);
    for(const it of weekItems(w).filter(i => i.date===d && ['run','bike','race'].includes(i.s.t))){ const st = S.done[it.s.id]||{}; const a = m.by[it.s.id];
      const mins = a ? a.sec/60 : (num(st.min) || 0); if(!(st.d || a) || st.skip || mins <= 75) continue;
      if(S.cardio.some(c => !c.del && c.sid===it.s.id && (c.kh || c.wat))) continue; out.push(it); } }
  return out; }
/* Belastingwaarschuwing (vuistregels): weekkm, langste duurloop en hoogtemeters t.o.v. de weken ervoor. */
function weekDone(a){ const b = addDays(a,6); const pw = weekByStart(a); const m = matchWeek(pw); let km = 0, hm = 0, long = 0;
  for(const x of actsIn(a,b)) if(RUNS.includes(x.sport)){ km += x.km||0; hm += x.hm||0; long = Math.max(long, x.km||0); }
  for(const c of manualUnlinked(a,b,m)) if(['run','trail'].includes(c.sport)){ km += c.km||0; hm += c.hm||0; long = Math.max(long, c.km||0); }
  return {km, hm, long}; }
/* v4.17 (fase 6, D2): ijkmomenten. Vergelijken alleen binnen dezelfde vorm en bij vergelijkbare omstandigheden; geen kleur, geen oordeel.
   drempel: herkend aan de titel ("Drempel 4 × 8 min"), HF en tempo uit Strava-ronden (herhaling 2 t/m laatste);
   klim: sessie met "ijk":"klim", HF min 10–20 handmatig; kracht: topset back squat (SQ) of bankdrukken (BP), vergelijken bij hetzelfde gewicht en RIR. */
const IJK_FLAGS = [['warm','warm (> 20 °C)'],['wind','harde wind'],['benen','dag na zware benen'],['slaap','slecht geslapen'],['ziek','ziek'],['anders','ander parcours of loopband']];
const IJK_LIFTS = ['SQ','BP'];
function drempelVorm(s){ const m = (s.title||'').match(/(\d+)\s*×\s*(\d+(?:[.,]\d+)?)\s*min/); return m ? {n:+m[1], min:+m[2].replace(',','.'), key:m[1]+' × '+m[2]+' min'} : null; }
function ijkKind(s){ if(!s) return null; if(s.ijk) return s.ijk; if(s.t==='run' && /drempel/i.test(s.title||'') && drempelVorm(s)) return 'drempel'; return null; }
function ijkAutoFlags(date){ const out = []; const y = addDays(date,-1); const w = weekByStart(mondayOf(y));
  for(const it of weekItems(w)) if(it.date===y && it.s.t==='strength' && /lower|benen/i.test(it.s.title||'') && ((S.done[it.s.id]||{}).d || S.sets.some(x => x.sid===it.s.id && work(x)))) out.push('benen');
  return out; }
function ijkFlags(sid, date){ const d = S.done[sid]||{}; const f = new Set(d.ijc||[]); if(!(d.ijx||[]).includes('benen')) for(const x of ijkAutoFlags(date)) f.add(x); return [...f]; }
function ijkMeasurements(upto){ upto = upto || today(); const out = [];
  for(const w of (PLAN.weeks||[])){ if(!w.days.length || w.start > upto) continue; const m = matchWeek(w);
    for(const it of weekItems(w)){ const s = it.s, k = ijkKind(s), d = S.done[s.id]||{}; if(!k || k==='kracht' || it.date > upto || d.skip) continue;
      if(k==='drempel'){ const v = drempelVorm(s), a = m.by[s.id]; const r = {kind:'drempel', key:v.key, date:it.date, sid:s.id, flags:ijkFlags(s.id, it.date), val:null, unit:'bpm', pace:null, note:''};
        if(!a){ if(d.d){ r.note = 'geen Strava-activiteit'; out.push(r); } continue; }
        /* werkronden = tempo ≤ bovengrens + 6%; aaneengesloten werkronden (auto-laps van 1 km) samenvoegen tot één herhaling */
        const T = l => l.mv || l.sec, hi = ((s.tgt||{}).pace||[])[1] || Number(setting('tpace')) || 275; const segs = []; let cur = null;
        for(const l of (a.laps||[])){ if(l.m >= 150 && T(l)/(l.m/1000) <= hi*1.06){ if(!cur) segs.push(cur = {m:0, t:0, hs:0, ht:0}); cur.m += l.m; cur.t += T(l); if(l.hr != null){ cur.hs += l.hr*T(l); cur.ht += T(l); } } else cur = null; }
        const reps = segs.filter(r => r.t >= v.min*60*0.75 && r.t <= v.min*60*1.3).map(r => ({m:r.m, sec:r.t, hr: r.ht >= r.t*0.9 ? r.hs/r.ht : null}));
        if(reps.length < 2){ r.note = 'herhalingen niet als ronden te vinden'; out.push(r); continue; }
        const use = reps.slice(1), hs = use.map(l => l.hr).filter(h => h != null); r.reps = reps.length;
        r.pace = use.reduce((p,l) => p+l.sec, 0) / (use.reduce((p,l) => p+l.m, 0)/1000);
        if(hs.length === use.length) r.val = Math.round(hs.reduce((p,q) => p+q, 0)/hs.length); else r.note = 'HF niet leesbaar (sleutel?)';
        out.push(r); }
      else if(k==='klim'){ const hr = num(d.ijhr); if(d.d || hr) out.push({kind:'klim', key:'20 min · anker', date:it.date, sid:s.id, flags:ijkFlags(s.id, it.date), val:hr||null, unit:'bpm', note: hr ? '' : 'HF min 10–20 niet ingevuld'}); } } }
  const byDay = {}; for(const x of S.sets) if(work(x) && IJK_LIFTS.includes(x.code) && x.kg && x.date <= upto){ const k = x.date+'|'+x.code; (byDay[k] = byDay[k] || []).push(x); }
  for(const k in byDay){ const xs = byDay[k], kg = Math.max(...xs.map(x => x.kg)), top = xs.filter(x => x.kg===kg).sort((p,q) => q.reps-p.reps)[0];
    out.push({kind:'kracht', key:EXN(top.code).n.replace(/ \(.*\)$/,'')+' '+fmtKg(kg)+' kg'+(top.rir!=null ? ' @RIR '+top.rir : ''), date:top.date, sid:top.sid, flags:top.sid ? ijkFlags(top.sid, top.date) : [], val:top.reps, unit:'reps', note:''}); }
  return out.sort((p,q) => p.date.localeCompare(q.date)); }
/* Per groep (soort + vorm): verschil met de vorige vergelijkbare meting en of het 2× op rij dezelfde kant op gaat (drempel HF ≥ 3, kracht ≥ 2 reps). */
function ijkCompare(ms){ const G = {}; for(const x of ms) (G[x.kind+'|'+x.key] = G[x.kind+'|'+x.key] || []).push(x);
  const thr = k => k==='kracht' ? 2 : 3;
  for(const g of Object.values(G)){ let prev = null, lastDiff = null;
    for(const x of g){ x.cmp = x.val != null && !x.flags.length; if(!x.cmp){ x.diff = null; continue; }
      if(prev){ x.diff = x.val - prev.val; x.prevDate = prev.date; x.prevVal = prev.val;
        x.twice = lastDiff != null && Math.abs(x.diff) >= thr(x.kind) && Math.abs(lastDiff) >= thr(x.kind) && Math.sign(x.diff) === Math.sign(lastDiff) ? (x.diff < 0 ? 'lager' : 'hoger') : null;
        lastDiff = x.diff; } else x.diff = null;
      prev = x; } }
  return G; }
function ijkLine(x){ const fl = x.flags.map(f => (IJK_FLAGS.find(z => z[0]===f)||[f,f])[1]);
  const v = x.unit==='bpm' ? 'HF '+(x.val != null ? x.val : '–') : (x.val != null ? x.val+' '+x.unit : '–');
  return fmtDay(x.date)+': '+v+(x.pace ? ', '+fmtPace(x.pace)+'/km' : '')+(x.reps ? ' · '+x.reps+' herhalingen herkend, gemeten vanaf de 2e' : '')+(x.note ? ' · '+x.note : '')
    +(fl.length ? ' · niet vergelijkbaar: '+fl.join(', ') : x.diff != null ? ' · vorige vergelijkbare '+fmtDay(x.prevDate)+' '+x.prevVal+' → '+(x.diff > 0 ? '+' : '')+x.diff+(x.twice ? ' · 2× op rij '+x.twice : '') : x.cmp ? ' · eerste vergelijkbare meting' : ''); }
function loadWarnings(w){
  const st = weekStats(w); const prev = [1,2,3,4].map(i => weekDone(addDays(w.start, -7*i))); const out = [];
  const avg3 = (prev[0].km + prev[1].km + prev[2].km)/3; const base = Math.max(st.runPlan, st.runDone);
  if(avg3 > 0 && base > avg3*1.3 && base - avg3 > 5) out.push('Lopen: '+fmtN(base)+' km deze week tegen gem. '+fmtN(avg3)+' km in de 3 weken ervoor (+'+Math.round((base/avg3-1)*100)+'%).');
  const longPlan = Math.max(0, ...weekItems(w).filter(i => ['run','race'].includes(i.s.t)).map(i => i.s.km||0)); const longPrev = Math.max(...prev.map(x=>x.long));
  if(longPlan > 15 && longPrev > 0 && longPlan > longPrev*1.25) out.push('Langste loop '+fmtN(longPlan)+' km tegen max. '+fmtN(longPrev)+' km in de 4 weken ervoor.');
  const vb = Math.max(st.vertPlan, st.vertDone), vp = Math.max(...prev.map(x=>x.hm));
  if(vb > 400 && vb > vp*1.5) out.push('Hoogtemeters '+Math.round(vb)+' m tegen max. '+Math.round(vp)+' m per week in de 4 weken ervoor.');
  return out; }
/* v4.16 (fase 5): belastingsignalen uit coach-instructies §5a. Elk signaal is een vraag, geen verbod; de 30%-grens (loadWarnings) blijft apart.
   Geeft [{k, txt}] terug, voor gepland én gedaan. */
function runsUntil(){ const acts = (STRAVA.activities||[]).filter(x => RUNS.includes(x.sport)).map(x => ({date:x.date, km:x.km||0}));
  const days = new Set(acts.map(a => a.date));
  return acts.concat(S.cardio.filter(c => !c.del && ['run','trail'].includes(c.sport) && !days.has(c.date)).map(c => ({date:c.date, km:c.km||0}))); }
function loadSignals(w){ if(!w || !w.days.length) return []; const out = []; const t = today(), a = w.start, b = addDays(a,6); const runs = runsUntil(); const m = matchWeek(w);
  const long30 = d => runs.filter(r => r.date >= addDays(d,-30) && r.date < d).reduce((p, r) => Math.max(p, r.km), 0);
  // 1. sessiesprong: per loop (gedaan of gepland) t.o.v. de langste loop in de 30 dagen ervoor
  const cand = []; for(const it of weekItems(w)){ const s = it.s; if(!['run','race'].includes(s.t) || (S.done[s.id]||{}).skip) continue; const act = m.by[s.id];
      const km = act ? act.km||0 : s.km||0; if(km) cand.push({date:it.date, km, plan:!act && it.date >= t, name:s.title}); }
  for(const r of runs) if(r.date >= a && r.date <= b && !cand.some(c => c.date===r.date && Math.abs(c.km-r.km) < 0.5)) cand.push({date:r.date, km:r.km, plan:false});
  for(const c of cand){ const L = long30(c.date); if(c.km >= 10 && L > 0 && c.km > L*1.1) out.push({k:'sprong', txt:(c.plan ? 'Gepland: ' : '')+fmtDay(c.date)+' '+fmtN(c.km)+' km is '+Math.round(c.km/L*100)+'% van je langste loop in de 30 dagen ervoor ('+fmtN(L)+' km).'}); }
  // 2. weekvolume boven de hoogste week van de laatste 12 weken
  const st = weekStats(w); const base = Math.max(st.runPlan, st.runDone); const prev = []; for(let i=1;i<=12;i++) prev.push(weekDone(addDays(a,-7*i)));
  const top = Math.max(0, ...prev.map(x => x.km)); if(top > 0 && base > top) out.push({k:'volume', txt:'Lopen '+fmtN(base)+' km deze week, boven je hoogste week van de laatste 12 weken ('+fmtN(top)+' km).'});
  // 3. hoogtemeters > 2× het gemiddelde van de vorige 4 weken
  const hm4 = prev.slice(0,4).reduce((p,x) => p+x.hm, 0)/4, vb = Math.max(st.vertPlan, st.vertDone);
  if(vb >= 300 && hm4 > 0 && vb > hm4*2) out.push({k:'hm', txt:'Hoogtemeters '+Math.round(vb)+' m deze week, '+fmtN(vb/hm4)+'× je gemiddelde van de vorige 4 weken ('+Math.round(hm4)+' m).'});
  // 4. intensiteit: > 3 harde sessies (RPE ≥ 7) of 2 harde dagen op rij
  const hard = {}; for(const it of weekItems(w)){ if(Number((S.done[it.s.id]||{}).rpe) >= 7) hard[it.date] = (hard[it.date]||0)+1; }
  for(const c of S.cardio) if(!c.del && !c.sid && Number(c.rpe) >= 7 && c.date >= a && c.date <= b) hard[c.date] = (hard[c.date]||0)+1;
  const hn = Object.values(hard).reduce((p,q) => p+q, 0); if(hn > 3) out.push({k:'hard', txt:hn+' harde sessies (RPE ≥ 7) deze week.'});
  const hd = Object.keys(hard).sort(); for(let i=1;i<hd.length;i++) if(addDays(hd[i-1],1)===hd[i]){ out.push({k:'hard', txt:'Twee harde dagen op rij: '+fmtDay(hd[i-1])+' en '+fmtDay(hd[i])+'.'}); break; }
  // 5. lichaam: benen ≤ 2 of pijn ≥ 3 op 2 of meer dagen (in deze week, t/m vandaag)
  const bad = []; for(let d = a; d <= b && d <= t; d = addDays(d,1)){ const y = dailyOf(d); const pm = Math.max(y.pain||0, ...Object.values(y.pains||{}).map(Number)); if((y.legs!=null && y.legs<=2) || pm >= 3) bad.push(d); }
  if(bad.length >= 2) out.push({k:'lichaam', txt:'Benen ≤ 2 of pijn ≥ 3 op '+bad.length+' dagen ('+bad.map(fmtDay).join(', ')+').'});
  return out; }

/* v4.44: uitleg en bronnen in het nieuwe ontwerp achter "Waarom?"; het oude ontwerp toont ze zoals altijd */
function why(html, style){ return v6On() ? '<details class="v6why"'+(style ? ' style="'+style+'"' : '')+'><summary>Waarom?</summary><div class="small">'+html+'</div></details>' : '<div class="small"'+(style ? ' style="'+style+'"' : '')+'>'+html+'</div>'; }
