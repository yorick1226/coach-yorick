'use strict';
/* ---------- inzicht ---------- */
function barSvg(vals, labels, opt){
  opt = opt||{}; const W = 320, H = 110, pb = 16, max = Math.max(1, ...vals, opt.target||0); const bw = W/vals.length;
  let s = '<svg viewBox="0 0 '+W+' '+(H+pb)+'" width="100%" role="img">';
  vals.forEach((v,i) => { const h = v/max*(H-12); s += '<rect x="'+(i*bw+3)+'" y="'+(H-h)+'" width="'+(bw-6)+'" height="'+h+'" rx="3" fill="'+(i===vals.length-1?'#60a5fa':'#22c55e')+'"/>';
    if(v && vals.length <= 16) s += '<text x="'+(i*bw+bw/2)+'" y="'+(H-h-3)+'" text-anchor="middle">'+(opt.fmt?opt.fmt(v):Math.round(v))+'</text>';
    if(vals.length <= 16 || i % Math.ceil(vals.length/13) === 0) s += '<text x="'+(i*bw+bw/2)+'" y="'+(H+12)+'" text-anchor="middle">'+labels[i]+'</text>'; });
  return s+'</svg>';
}
function stackSvg(splits, labels){ const W = 320, H = 100, bw = W/splits.length; let s = '<svg viewBox="0 0 '+W+' '+(H+16)+'" width="100%">';
  splits.forEach((sp,i) => { if(!sp.tot){ s += '<text x="'+(i*bw+bw/2)+'" y="'+(H+12)+'" text-anchor="middle">'+labels[i]+'</text>'; return; } let y = H;
    for(const [k,c] of [['rustig','#22c55e'],['matig','#f5b942'],['hard','#f87171']]){ const h = sp.t[k]/sp.tot*H; y -= h; s += '<rect x="'+(i*bw+2)+'" y="'+y+'" width="'+(bw-4)+'" height="'+h+'" fill="'+c+'"/>'; }
    s += '<text x="'+(i*bw+bw/2)+'" y="'+(H+12)+'" text-anchor="middle">'+labels[i]+'</text>'; });
  return s+'</svg>'; }
function lineSvg(series){
  const W = 320, H = 110; const all = series.flatMap(x=>x.pts.map(p=>p[1])); if(!all.length) return '';
  const xs = series.flatMap(x=>x.pts.map(p=>p[0])); const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const lo = Math.min(...all)*0.95, hi = Math.max(...all)*1.05; const X = v => x1===x0 ? W/2 : (v-x0)/(x1-x0)*(W-40)+10; const Y = v => H-10-(v-lo)/((hi-lo)||1)*(H-20);
  let s = '<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img">';
  for(const sr of series){ if(!sr.pts.length) continue; s += '<polyline fill="none" stroke="'+sr.c+'" stroke-width="2" points="'+sr.pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')+'"/>';
    sr.pts.forEach(p => s += '<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="2.5" fill="'+sr.c+'"/>');
    const l = sr.pts[sr.pts.length-1]; s += '<text x="'+(X(l[0])+5)+'" y="'+(Y(l[1])+4)+'">'+fmtN(l[1])+'</text>'; }
  return s+'</svg>';
}
/* Fitheid/vermoeidheid (Banister-achtig impuls-responsmodel) op sessie-RPE × minuten (Foster).
   RPE onbekend → schatting uit gem. HF t.o.v. drempel-HF, anders per sport. Trend, geen voorspeller van blessures. */
function estRpe(a){ const l = Number(setting('lthr')) || (PLAN && PLAN.athlete && PLAN.athlete.lthr) || 173;
  if(a.hr){ const r = a.hr/l; return r < 0.8 ? 3 : r < 0.87 ? 4 : r < 0.92 ? 5 : r < 0.97 ? 7 : 8; }
  return /Ride/.test(a.sport||'') ? 3 : a.sport==='WeightTraining' ? 5 : RUNS.includes(a.sport) ? 4 : 4; }
function loadSeries(days){ const t = today(), start = addDays(t, -days-60), L = {}; const add = (d, v) => { if(d >= start && d <= t) L[d] = (L[d]||0) + v; };
  const sidOf = {}; for(let m = mondayOf(start); m <= t; m = addDays(m, 7)){ const w = weekByStart(m); if(!w) continue; const mw = matchWeek(w); for(const [sid, a] of Object.entries(mw.by)) if(a && a.id) sidOf[a.id] = sid; }
  for(const a of (STRAVA.activities||[])){ const min = (a.sec||a.el||0)/60; if(!min) continue; const sid = sidOf[a.id]; const rpe = sid && S.done[sid] && S.done[sid].rpe; add(a.date, min*(rpe || estRpe(a))); }
  for(const c of S.cardio) if(!c.del && !c.sid && c.sec) add(c.date, c.sec/60*(c.rpe||4));
  for(const [sid, v] of Object.entries(S.done)){ if(!v.d || v.skip) continue; const f = sessById(sid); if(!f || Object.values(sidOf).includes(sid)) continue; const min = num(v.min) || f.s.min || 0; if(min) add(f.date, min*(v.rpe||5)); }
  for(const [sid, v] of Object.entries(S.done)){ if(!v.inst || !v.inst.min) continue; const f = sessById(sid); if(f) add(f.date, v.inst.min*(v.inst.rpe||3)); }
  const k1 = 1-Math.exp(-1/42), k2 = 1-Math.exp(-1/7); let ctl = 0, atl = 0; const out = [];
  for(let d = start; d <= t; d = addDays(d, 1)){ const x = L[d]||0; ctl += (x-ctl)*k1; atl += (x-atl)*k2; out.push({d, x, ctl, atl}); }
  return out.slice(-days); }
function loadCard(){ const s = loadSeries(84); if(!s.length || !s.some(x => x.x)) return ''; const L = s[s.length-1]; const tsb = L.ctl - L.atl, r = L.ctl ? tsb/L.ctl : 0;
  const st = r < -0.3 ? ['Zwaar belast', 'var(--bad)', 'Vermoeidheid ligt ruim boven je fitheid. Prima voor een korte overload-week, maar niet langer dan 1–2 weken achter elkaar.']
    : r < -0.1 ? ['Opbouw', 'var(--warn)', 'Je traint meer dan je gewend bent: zo bouw je fitheid op. Let op slaap en rustige dagen.']
    : r < 0.15 ? ['In balans', 'var(--acc)', 'Belasting en herstel in evenwicht.'] : ['Fris', 'var(--blue)', 'Minder belast dan je gewend bent: goed vóór een wedstrijd, maar langer zo = fitheid zakt.'];
  const pts = k => s.filter((x, i) => i % 3 === 0 || i === s.length-1).map((x, i) => [i, Math.round(x[k])]);
  return '<div class="card" id="loadcurve"><h3>Fitheid & vermoeidheid</h3><div class="kv" style="border:0;padding:0"><span>Vorm nu</span><b style="color:'+st[1]+'">'+st[0]+'</b></div><div class="small">'+st[2]+'</div>'
    + lineSvg([{pts:pts('ctl'), c:'#22c55e'}, {pts:pts('atl'), c:'#f59e0b'}])
    + '<div class="small"><span style="color:#22c55e">■</span> fitheid (42-daags gem.) <span style="color:#f59e0b">■</span> vermoeidheid (7-daags gem.) · laatste 12 weken</div>'
    + '<details><summary class="small">Hoe wordt dit berekend?</summary><div class="small">Belasting per sessie = minuten × RPE (sessie-RPE, Foster). Zonder RPE schat de app RPE uit je gemiddelde hartslag t.o.v. je drempel-HF. Fitheid en vermoeidheid zijn voortschrijdende gemiddelden over 42 en 7 dagen (impuls-responsmodel, Banister). Bruikbaar als trend; dat zulke modellen blessures of prestaties precies voorspellen is niet goed aangetoond. Hoe vaker je RPE invult, hoe beter het klopt.</div></details></div>'; }
const e1 = x => x.reps<=12 && x.kg ? x.kg*(1+x.reps/30) : null;
/* Prognose uit je beste recente wedstrijd (Riegel, T2 = T1 × (D2/D1)^1,06). Tot de halve marathon goed gekalibreerd;
   marathon met exponent 1,07 en toch vaak te snel voor recreanten (Vickers & Vertosick 2016). */
function bestRace(){ const t = today(); const rs = (STRAVA.activities||[]).filter(a => a.race && RUNS.includes(a.sport) && a.km >= 4.5 && a.km <= 22 && diffD(t, a.date) <= 240)
  .concat(S.cardio.filter(c => !c.del && c.race && ['run'].includes(c.sport) && c.km >= 4.5 && c.km <= 22 && c.sec && diffD(t, c.date) <= 240).map(c => ({date:c.date, km:c.km, sec:c.sec, name:'Handmatig'})));
  if(!rs.length) return null; const eq = a => (a.el||a.sec) * Math.pow(10/a.km, 1.06); return rs.sort((a,b) => eq(a)-eq(b))[0]; }
/* drempel herijken: ≈ 1-uurs wedstrijdtempo uit je beste recente wedstrijd (≤ 10 weken). Alleen een voorstel; jij beslist. */
function tpSuggest(){ const br = bestRace(); if(!br || diffD(today(), br.date) > 70) return null; const T = br.el||br.sec; const d60 = br.km * Math.pow(3600/T, 1/1.06); const nw = Math.round(3600/d60);
  const tp = Number(setting('tpace')) || 263; if(Math.abs(nw - tp) < 6) return null; if(S.settings.tpSkip === nw) return null; return {nw, tp, br}; }
function tpCard(){ const x = tpSuggest(); if(!x) return '';
  return '<div class="card" id="tpcard"><b>Drempeltempo herijken?</b><div class="small" style="margin-top:4px">Ingesteld: <b>'+fmtPace(x.tp)+'</b>. Je '+esc(x.br.name)+' ('+fmtDay(x.br.date)+', '+fmtN(x.br.km,1)+' km in '+fmtSec(x.br.el||x.br.sec)+') wijst op ≈ <b>'+fmtPace(x.nw)+'</b> (1-uurstempo via Riegel). Een heuvelachtig of warm parcours geeft een tragere schatting dan je echt kunt; twijfel je, wacht dan op een vlakke wedstrijd of drempeltraining.</div><div class="row"><button class="btn sm pri" data-settp="'+x.nw+'">Zet op '+fmtPace(x.nw)+'</button><button class="btn sm" data-skiptp="'+x.nw+'">Niet nu</button></div></div>'; }
function riegel(t1, d1, d2, k){ return t1 * Math.pow(d2/d1, k||1.06); }
function perfCard(){ const br = bestRace(); const tp = Number(setting('tpace')) || 263; const ftp = num(S.settings.ftp) || (PLAN.athlete||{}).ftp || 230;
  let h = '<div class="card" id="perf"><h3>Prestatie & tempo’s</h3>';
  if(br){ const T = br.el||br.sec; h += '<div class="small">Uit je beste recente wedstrijd: <b>'+esc(br.name)+'</b> ('+fmtDay(br.date)+', '+fmtN(br.km,1)+' km in '+fmtSec(T)+').</div><table><tr><th>Afstand</th><th class="r">Prognose</th><th class="r">Tempo</th></tr>'
    + [[5,'5 km',1.06],[10,'10 km',1.06],[21.0975,'Halve marathon',1.06],[42.195,'Marathon (Parijs)',1.07]].map(([d,l,k]) => { const x = riegel(T, br.km, d, k); return '<tr><td>'+l+'</td><td class="r">'+fmtSec(x)+(d>40?'*':'')+'</td><td class="r">'+fmtPace(x/d)+'</td></tr>'; }).join('')
    + '</table>'+why('Riegel-formule: tot de halve marathon goed op gemiddelde, maar de *marathonprognose is een optimistische bovengrens: voor de helft van de recreanten 10+ min te snel (Vickers & Vertosick 2016). Reken voor Parijs op een marge erbij.')+'';
    const d60 = br.km * Math.pow(3600/T, 1/1.06); h += '<div class="small" style="margin-top:6px">Drempeltempo afgeleid (≈ 1 uur wedstrijdtempo): <b>'+fmtPace(3600/d60)+'</b>. Ingesteld: <b>'+fmtPace(tp)+'</b>'+(Math.abs(3600/d60 - tp) > 8 ? ' — wijkt af; heuvelachtig parcours geeft een tragere schatting.' : '.')+'</div>'; }
  const z = [['Herstel / easy', tp/0.78, tp/0.70],['Marathontempo', tp/0.92, tp/0.88],['Drempel', tp/1.02, tp/0.98],['Interval (VO2max, 3–5 min)', tp/1.08, tp/1.05],['Snelle herhalingen (200–400 m)', tp/1.15, tp/1.11]];
  if(v6On()) h += '<details class="v6fold"><summary>Looptempo’s en fietszones</summary>';
  h += '<table style="margin-top:8px"><tr><th>Looptempo’s</th><th class="r">min/km</th></tr>'+z.map(([n,a,b]) => '<tr><td>'+n+'</td><td class="r">'+fmtPace(a)+'–'+fmtPace(b)+'</td></tr>').join('')+'</table>';
  const fz = [['Z1 herstel',0,.55],['Z2 duur',.56,.75],['Z3 tempo',.76,.90],['Sweet spot',.88,.94],['Z4 drempel',.91,1.05],['Z5 VO2max',1.06,1.20]];
  h += '<table style="margin-top:8px"><tr><th>Fietszones (FTP '+ftp+' W)</th><th class="r">watt</th></tr>'+fz.map(([n,a,b]) => '<tr><td>'+n+'</td><td class="r">'+(a?Math.round(ftp*a):0)+'–'+Math.round(ftp*b)+'</td></tr>').join('')+'</table>';
  h += why('Looptempo’s als percentage van je drempelsnelheid en fietszones volgens Coggan (% FTP): schattingen, geen labwaarden. Werk FTP en drempeltempo bij onder Meer na een test.</div>');
  if(v6On()) h += '</details>';
  return h; }
/* Aerobe efficiëntie: meters per hartslag op rustige, vlakke runs; mediaan per maand. Hoger = fitter.
   Label = tempo dat daarbij hoort op je rustig-grens (easyHr). Alleen zichtbaar met ontsleutelde hartslag. */
function aeroRuns(acts){ const top = easyHr() + 5;
  return (acts||[]).filter(a => a.sport === 'Run' && !a.race && a.hr >= 115 && a.hr <= top && (a.km||0) >= 5 && a.sec && (a.hm||0)/a.km <= 10 && a.sec/a.km <= 450)
    .map(a => ({date:a.date, eff: a.km*1000/(a.sec/60*a.hr)})); }
function aeroMonths(runs, t){ if(!runs.length) return [];
  const med = v => { const s = v.slice().sort((p,q)=>p-q), m = s.length>>1; return s.length%2 ? s[m] : (s[m-1]+s[m])/2; };
  let m = runs.reduce((p,r) => r.date < p ? r.date : p, t).slice(0,7); const end = t.slice(0,7), out = [];
  while(m <= end){ const v = runs.filter(r => r.date.startsWith(m)).map(r => r.eff); out.push({m, v, med: v.length ? med(v) : null});
    const [y, mo] = m.split('-').map(Number); m = mo === 12 ? (y+1)+'-01' : y+'-'+String(mo+1).padStart(2,'0'); }
  return out.slice(-12); }
function aeroSvg(ms, ref){ const all = ms.flatMap(x => x.v); if(!all.length) return '';
  const lo = Math.min(...all) - 0.03, hi = Math.max(...all) + 0.06, W = 320, top = 16, base = 96, H = base + 30, n = ms.length, pad = 24;
  const X = i => n > 1 ? pad + i*(W-2*pad)/(n-1) : W/2, Y = e => base - (e-lo)/(hi-lo)*(base-top);
  let g = '<svg class="aero" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Aerobe efficiëntie per maand">';
  const pts = ms.map((x,i) => x.med != null && x.v.length >= 2 ? X(i).toFixed(1)+','+Y(x.med).toFixed(1) : null).filter(Boolean);
  if(pts.length > 1) g += '<polyline class="ln" points="'+pts.join(' ')+'"/>';
  ms.forEach((x,i) => { x.v.forEach((e,j) => g += '<circle class="r" cx="'+(X(i) + (j%2 ? 1 : -1)*Math.min(9, 2+j*1.5)).toFixed(1)+'" cy="'+Y(e).toFixed(1)+'" r="2.5"/>');
    if(x.med != null){ const few = x.v.length < 3; g += '<circle class="m'+(few?' few':'')+'" cx="'+X(i).toFixed(1)+'" cy="'+Y(x.med).toFixed(1)+'" r="6"/>';
      g += '<text class="p" x="'+X(i).toFixed(1)+'" y="'+(Y(x.med)-10).toFixed(1)+'">'+fmtPace(60000/(x.med*ref))+'</text>'; }
    g += '<text x="'+X(i).toFixed(1)+'" y="'+(base+16)+'">'+MND[+x.m.slice(5)-1]+'</text><text x="'+X(i).toFixed(1)+'" y="'+(base+27)+'">'+(x.v.length ? x.v.length+'×' : '–')+'</text>'; });
  return g+'</svg>'; }
function aeroCard(){ const ref = easyHr(), t = today(); const ms = aeroMonths(aeroRuns(STRAVA.activities), t);
  let h = '<div class="card" id="aeff"><h3>Aerobe efficiëntie <span class="small">per maand</span></h3>';
  if(!ms.length) return h + '<div class="small">'+(HRSTATE.st === 'ok' ? 'Nog geen rustige vlakke runs met hartslag.' : 'Hiervoor is je hartslag nodig: vul je sleutel in onder Meer.')+'</div></div>';
  const ok = ms.filter(x => x.v.length >= 3), a = ok[0], b = ok[ok.length-1];
  if(a && b && a !== b){ const d = (b.med/a.med - 1)*100;
    h += '<div class="small" style="margin-bottom:2px">Bij hartslag '+ref+' loop je nu ± <b>'+fmtPace(60000/(b.med*ref))+'/km</b>, in '+MND[+a.m.slice(5)-1]+' was dat '+fmtPace(60000/(a.med*ref))+' ('+(d >= 0 ? '+' : '')+fmtN(d)+'% efficiënter).</div>'; }
  return h + aeroSvg(ms, ref) + '<div class="small">Meters per hartslag op rustige, vlakke runs (HF ≤ '+(ref+5)+', ≥ 5 km, geen wedstrijden). Grote stip: mediaan van de maand, met het tempo dat daarbij hoort op HF '+ref+'. Hoger is fitter. Warmte en een polsmeter maken losse runs ruisig: kijk naar de trend. Holle stip: minder dan 3 runs.</div></div>'; }
function rInsight(opt){
  if(!(opt && opt.mozart)) $('htitle').textContent = 'Voortgang';
  const t = today(); const thisMon = mondayOf(t); const weeks = []; const NW = ui.range||12; for(let i=NW-1;i>=0;i--) weeks.push(addDays(thisMon, -7*i));
  const lab = weeks.map(w => weekIdOf(w).split('-W')[1]);
  const wk = weeks.map(a => { const b = addDays(a,6); const pw = weekByStart(a); const m = matchWeek(pw);
    let km=0, hm=0, sec=0; for(const x of actsIn(a,b)){ sec += x.sec||0; if(RUNS.includes(x.sport)){ km += x.km||0; hm += x.hm||0; } }
    for(const c of manualUnlinked(a,b,m)){ sec += c.sec||0; if(['run','trail'].includes(c.sport)) km += c.km||0; hm += c.hm||0; }
    return {km, hm, sec, load: pw ? weekStats(pw).load : 0}; });
  const MZ = PLAN.mozart || {};
  const runs = (STRAVA.activities||[]).filter(x => RUNS.includes(x.sport)).map(x => ({date:x.date, km:x.km||0, sec:x.sec||0, hm:x.hm||0}))
    .concat(S.cardio.filter(c => !c.del && ['run','trail'].includes(c.sport)).map(c => ({date:c.date, km:c.km||0, sec:c.sec||0, hm:c.hm||0})));
  /* Mozart-gereedheid telt alleen de laatste 12 weken: wat je nu kunt, niet je beste ooit. 'Beste ooit' staat er grijs bij. */
  const MZ_SINCE = addDays(t, -83);
  const mzMax = rs => { const byDay = {}; rs.forEach(r => byDay[r.date] = (byDay[r.date]||0) + r.km); let b2b = 0, b2bD = null; for(const d in byDay){ const n = byDay[addDays(d,1)]; if(n && byDay[d]+n > b2b){ b2b = byDay[d]+n; b2bD = d; } }
    const top = k => rs.reduce((b, r) => !b || r[k] > b[k] ? r : b, null);
    return {km: top('km'), sec: top('sec'), hm: top('hm'), b2b, b2bD}; };
  const mzNow = mzMax(runs.filter(r => r.date >= MZ_SINCE)), mzEver = mzMax(runs);
  const longKm = mzNow.km ? mzNow.km.km : 0, longH = mzNow.sec ? mzNow.sec.sec/3600 : 0, sessHm = mzNow.hm ? mzNow.hm.hm : 0, b2b = mzNow.b2b;
  const mzWk = []; for(let m = mondayOf(MZ_SINCE); m <= thisMon; m = addDays(m, 7)) mzWk.push({m, hm: weekDone(m).hm});
  const mzWkTop = mzWk.reduce((b, x) => x.hm > (b ? b.hm : 0) ? x : b, null), maxWkHm = mzWkTop ? mzWkTop.hm : 0;
  const splits = weeks.map(a => intensitySplit(actsIn(a, addDays(a,6))));
  const fuel = S.cardio.filter(c => !c.del && c.kh && c.sec >= (MZ.fuelH||4)*3600 && (c.maag||5) >= 3); const fuelTop = fuel.reduce((b, c) => !b || c.kh > b.kh ? c : b, null), fuelBest = fuelTop ? fuelTop.kh : 0;
  const days = Math.round((parseD(MZ.date||'2027-06-05') - parseD(t))/864e5);
  if(v6On() && ui.ins === 'seizoen') ui.ins = 'overzicht';   /* nieuw ontwerp: seizoen is een eigen tab */
  const IT = ui.ins || 'overzicht';
  const PER = '<div class="per"><span>Periode</span><div class="seg sm">'+[[12,'12 weken'],[26,'half jaar'],[52,'jaar']].map(([n,l]) => '<button class="'+((ui.range||12)===n?'on':'')+'" data-range="'+n+'">'+l+'</button>').join('')+'</div></div>';
  const NL = NW===12 ? '12 weken' : NW===26 ? 'half jaar' : 'jaar';
  const w12 = wk.slice(-12), l12 = lab.slice(-12); let h = ''; const B = {}; let curT = 'overzicht'; const sec = t => { B[curT] = (B[curT]||'') + h; h = ''; curT = t; };
  { const cur = wk[wk.length-1], prev = wk.slice(-5,-1); const avg = f => prev.reduce((p,x)=>p+f(x),0)/Math.max(1,prev.length);
    const rideH = a => actsIn(a, addDays(a,6)).filter(x => /Ride/.test(x.sport||'')).reduce((p,x) => p+(x.sec||0)/3600, 0);
    const rh = rideH(thisMon), rhA = weeks.slice(-5,-1).reduce((p,a)=>p+rideH(a),0)/4;
    const gs = weekGroupSets(thisMon), hs = Object.entries(gs).filter(([g]) => !['plyo','hyrox'].includes(g)).reduce((p,[,v])=>p+v,0);
    const tile = (l, v, sub, tone) => '<div class="kpi"><span>'+l+'</span><b'+(tone?' style="color:'+tone+'"':'')+'>'+v+'</b><i>'+sub+'</i></div>';
    const nr = (PLAN.races||[]).find(r => r.date >= t); const nd = nr ? Math.round((parseD(nr.date)-parseD(t))/864e5) : null;
    const over = avg(x=>x.km) > 0 && cur.km > avg(x=>x.km)*1.3;
    { const pw = weekByStart(thisMon), pl = pw ? weekStats(pw).runPlan : 0, av = avg(x=>x.km), mx = Math.max(pl, av, cur.km, 1)*1.08;
      const pc = v => Math.min(100, v/mx*100).toFixed(1);
      h += '<div class="wkhero" id="wkhero"><span class="meta-l">Lopen deze week</span><div class="big"><b'+(over?' style="color:var(--warn)"':'')+'>'+fmtN(cur.km)+'</b><span>'+(pl ? 'van '+fmtN(pl)+' km' : 'km')+'</span></div>'
        +'<div class="pbar"><i style="width:'+pc(cur.km)+'%"></i>'+(pl ? '<em class="pl" style="left:'+pc(pl)+'%"></em>' : '')+(av ? '<em class="av" style="left:'+pc(av)+'%"></em>' : '')+'</div>'
        +'<div class="small">'+(pl ? 'Streep: plan. ' : '')+'Stip: gemiddelde vorige 4 weken ('+fmtN(av)+' km)'+(over ? '. Meer dan 30% boven je gemiddelde.' : '.')+'</div>'
        +'<div class="subk"><div><b>'+fmtH(cur.sec)+'</b><span>trainingstijd<br>gem. '+fmtH(avg(x=>x.sec))+'</span></div><div><b>'+fmtN(rh)+' u</b><span>fietsen<br>gem. '+fmtN(rhA)+' u</span></div><div><b>'+hs+'</b><span>harde krachtsets<br>deze week</span></div></div></div>'; }
    { const ca = coachAdvice(); if(ca.length) h += '<div class="card" id="coachadv"><div class="coachline">'+ic('progress',18)+'<div><b>Uit je regels</b><div class="v6auto" style="margin:0 0 4px">Automatisch berekend, niet door je coach beoordeeld.</div>'+ca.map(x => '<div class="advice1" style="margin-top:4px">'+x+'</div>').join('')+'</div></div></div>'; }
    { const ph = (PLAN.season||[]).find(x => x.from <= t && t <= x.to); const i = ph ? PLAN.season.indexOf(ph) : -1;
      if(ph && !v6On()) h += '<div class="card" id="phasecard"><span class="small">Seizoensfase '+(i+1)+'/'+PLAN.season.length+' · t/m '+fmtDay(ph.to)+'</span><b style="display:block;font-size:17px;margin:2px 0">'+esc(ph.name)+'</b><div class="small">'+esc(ph.goal)+'</div><div class="small" style="margin-top:4px">Lopen '+ph.km[0]+'–'+ph.km[1]+' km/week'+(PLAN.season[i+1] ? ' · daarna: '+esc(PLAN.season[i+1].name) : '')+'</div><button class="btn link" data-ins="seizoen">Bekijk seizoen</button></div>'; }
    if(!v6On()) h += reviewHtml(reviewWeek(), true);
    h += loadCard();
    if(nr) h += '<div class="card nextrace"><span class="small">Volgende wedstrijd</span><b>'+esc(nr.name)+'</b><span class="small">'+fmtDay(nr.date)+' · over '+nd+' dagen</span></div>'; }
  sec('lopen'); h += tpCard() + aeroCard() + perfCard();
  h += '\u0001MZ\u0001'; sec('mozart');   /* v4.44: in het nieuwe ontwerp staat deze kaart op Seizoen */
  h += '<div class="card" id="mozart"><h3>Richting Mozart'+(v6On() ? '' : ' <span class="small">nog '+days+' dagen</span>')+'</h3>';
  /* v4.13 (fase 3): geen balken of percentages. Per richtlijn: je beste in de laatste 12 weken met datum, en de richtlijn als tekst.
     Een getal halen betekent niet 'klaar'; de kaart laat zien waar je staat en wanneer je het laatst deed. */
  const dy = d => d ? (fmtDay(d)+' '+d.slice(2,4)).replace(/ /g, '\u00a0') : '';
  const pr = (l, v, tg, u, f, d, ever) => '<div class="kv mzrow"><span>'+l+'<div class="small mut">richtlijn '+tg+' '+u+(ever ? ' · '+ever : '')+'</div></span><span style="text-align:right"><b>'+(v ? (f?f(v):Math.round(v))+' '+u : '—')+'</b>'+(d ? '<div class="small mut">'+dy(d)+'</div>' : '')+'</span></div>';
  const evr = (x, val) => x && x.date < MZ_SINCE ? 'beste ooit '+val+' ('+dy(x.date)+')' : '';
  h += v6On() ? '<p class="small">Je beste in de laatste 12 weken, tegen de richtlijn voor juni.</p>' : '<div class="small">Je beste in de laatste 12 weken (vanaf '+fmtDay(MZ_SINCE)+'), met de datum. De richtlijnen zijn voor juni; een getal halen betekent nog niet dat je klaar bent.</div>';
  h += pr('Langste duurloop', longKm, MZ.longRunKm||50, 'km', v=>fmtN(v), mzNow.km && mzNow.km.date, evr(mzEver.km, mzEver.km && fmtN(mzEver.km.km)+' km'));
  h += pr('Langste tijd op de benen', longH, MZ.timeOnFeetH||8, 'u', v=>fmtN(v), mzNow.sec && mzNow.sec.date, evr(mzEver.sec, mzEver.sec && fmtN(mzEver.sec.sec/3600)+' u'));
  h += pr('Meeste hoogtemeters in een week', maxWkHm, MZ.weekVert||4000, 'm', null, mzWkTop && maxWkHm ? mzWkTop.m : null);
  h += pr('Meeste hoogtemeters in één sessie', sessHm, MZ.sessionVert||2500, 'm', null, mzNow.hm && sessHm ? mzNow.hm.date : null, evr(mzEver.hm, mzEver.hm && mzEver.hm.hm+' m'));
  h += pr('Back-to-back (2 dagen)', b2b, MZ.b2bKm||60, 'km', v=>fmtN(v), mzNow.b2bD, mzEver.b2b > b2b ? 'beste ooit '+fmtN(mzEver.b2b)+' km' : '');
  if(fuelBest) h += pr('Geteste voeding ≥ '+(MZ.fuelH||4)+' u (maag ≥ 3)', fuelBest, MZ.fuelGph||80, 'g/u', null, fuelTop && fuelTop.date);
  { const since = '2026-11-01'; const ecc = new Set(); for(const x of S.sets) if(work(x) && x.date >= since && ['NH','SU','PDK','RNH'].includes(x.code)) ecc.add(x.date);
    for(const a of (STRAVA.activities||[])) if(RUNS.includes(a.sport) && a.date >= since && (a.hm||0) >= 300) ecc.add(a.date);
    const eL = [...ecc].sort().pop();
    const cnt = (l, n, tg, last) => '<div class="kv mzrow"><span>'+l+'<div class="small mut">richtlijn '+tg+' sessies vóór juni</div></span><span style="text-align:right"><b>'+n+'</b>'+(last ? '<div class="small mut">laatst '+dy(last)+'</div>' : '')+'</span></div>';
    h += cnt('Afdaal-/excentrische prikkels sinds nov', ecc.size, 20, eL);
    const gut = S.cardio.filter(c => !c.del && c.kh >= 60 && (c.sec||0) >= 5400 && c.date >= since); const gL = gut.map(c => c.date).sort().pop();
    if(gut.length) h += cnt('Gut training (≥ 60 g/u, ≥ 1,5 u)', gut.length, 12, gL);   /* v4.60: alleen als er ooit voeding gelogd is */
    h += why('Een getal halen betekent nog niet dat je klaar bent. Afdalen: na 10 bergaf-sessies was de spierpijn in de quadriceps na een gestandaardiseerde afdaling lager (Bontemps 2024). Maag: 2 weken dagelijks 90 g/u oefenen verminderde maagklachten (Costa 2017). Bouw dus ruim vóór juni op. Bron: Strava + handmatige logs.'); }
  const hilly = (STRAVA.activities||[]).filter(a => RUNS.includes(a.sport) && a.km && a.hm >= 300).map(a => ({a, t:(a.el||a.sec), ek:(a.km + a.hm/100), vph: a.hm/((a.sec)/3600), mpk: a.hm/a.km})).map(x => Object.assign(x, {rate: x.ek/(x.t/3600)})).filter(x => x.rate >= 4.5 && x.vph < 1500).sort((x,y)=> y.a.date.localeCompare(x.a.date));
  /* v4.13 (fase 3): geen tijdsvoorspelling meer. De kaart toont wat Mozart vraagt (132 effort-km binnen de limiet, incl. posten)
     naast je tempo in lange heuvelsessies (≥ 3 u, ≥ 25 hm/km, laatste 400 dagen), incl. stops. Geen kleur: een kortere sessie zegt weinig over uur 15. */
  const MZ_EK = 84 + 48, MZ_LIM = MZ.limitH || 19, MZ_REQ = MZ_EK / MZ_LIM;
  const refs = hilly.filter(x => x.t >= 3*3600 && x.mpk >= 25 && diffD(t, x.a.date) <= 400);
  h += '<div class="banner info" style="margin-top:10px" id="mzmaat"><b>Mozart vraagt gemiddeld '+fmtN(MZ_REQ)+' effort-km/u</b>, inclusief posten'+(v6On() ? '' : '<div class="small" style="color:inherit">'+MZ_EK+' effort-km (84 km + 4800 hm/100) binnen de limiet van '+MZ_LIM+' u. Dat is een gemiddelde over de hele dag, stilstand meegeteld.</div>')+''
    + (refs.length ? '<div class="small" style="color:inherit;margin-top:4px">Jouw lange heuvelsessies (incl. stops):<br>'+refs.slice(0,6).map(x => dy(x.a.date)+' · '+esc(x.a.name.slice(0,30))+' ('+fmtH(x.t)+'): <b>'+fmtN(x.rate)+'</b>').join('<br>')+'</div>' : '<div class="small" style="color:inherit;margin-top:4px">Nog geen heuvelsessie van ≥ 3 u om naast te leggen.</div>')
    + (v6On() ? why(MZ_EK+' effort-km (84 km + 4800 hm/100) binnen de limiet van '+MZ_LIM+' u: een gemiddelde over de hele dag, stilstand meegeteld. Geen voorspelling: een sessie van 5 u op die maat zegt nog niets over uur 15. Het meest zeggen lange wedstrijden.') : '<div class="small" style="color:inherit;margin-top:4px">Geen voorspelling: een sessie van 5 u op die maat zegt nog niets over uur 15. Het meest zeggen lange wedstrijden.</div>')+'</div>';
  if(hilly.length) h += '<details style="margin-top:10px"><summary><b style="font-size:15px">Klimsessies (≥ 300 hm)</b></summary><table><tr><th>Datum</th><th class="r">hm</th><th class="r">hm/u</th><th class="r">effort-km/u</th></tr>'+hilly.slice(0,6).map(x => '<tr><td>'+fmtDay(x.a.date)+' '+x.a.date.slice(2,4)+'<div class="small">'+esc(x.a.name.slice(0,34))+'</div></td><td class="r">'+x.a.hm+'</td><td class="r">'+Math.round(x.vph)+'</td><td class="r">'+fmtN(x.rate)+'</td></tr>').join('')+'</table><div class="small">hm/u = hoogtemeters per bewegend uur over de hele sessie (inclusief vlak/dalen), geen pure klimsnelheid.</div></details>';
  h += '</div>'; sec('lopen');
  h += PER + '<div class="card" id="runwk"><h3>Hardlopen km/week</h3>'+barSvg(wk.map(x=>x.km), lab)+'</div>';
  h += '<div class="card"><h3>Looptijd rustig / matig / hard</h3>'+stackSvg(splits, lab)+''+why('Per ronde ingedeeld waar ronden bekend zijn (tempo t.o.v. drempel), anders per sessie op gemiddelde HF (rustig ≤ '+easyHr()+', hard ≥ 160) of tempo. Grof, maar laat het patroon zien. Richting ≥ 75–80% rustig.')+'<i hidden></i></div>';
  h += '<div class="card"><h3>Hoogtemeters/week</h3>'+barSvg(wk.map(x=>x.hm), lab)+'</div>';
  sec(v6On() ? 'lopen' : 'overzicht'); { const ms = ijkMeasurements(t); const G = ijkCompare(ms); const keys = Object.keys(G).sort();
    const NM = {drempel:'Drempel', klim:'Klim', kracht:'Kracht'};
    h += '<div class="card" id="ijkcard"><h3>IJkmomenten</h3>'+why('Vergeleken binnen dezelfde vorm, alleen bij vergelijkbare omstandigheden. Een verschil telt pas als het 2× op rij dezelfde kant op gaat (HF ≥ 3 slagen, kracht ≥ 2 reps). Geen oordeel: dat doen jij en de coach.');
    if(!keys.length) h += '<div class="mut" style="margin-top:6px">Nog geen ijkmomenten. Drempelsessies met een vorm in de titel ("4 × 8 min") tellen vanzelf mee; klim via het plan; kracht via back squat en bankdrukken in de logger.</div>';
    for(const k of keys){ const [kind, key] = k.split('|'); const g = G[k].slice(-5).reverse();
      h += '<div style="margin-top:10px"><b>'+NM[kind]+' · '+esc(key)+'</b>'+g.map(x => '<div class="small">'+esc(ijkLine(x))+'</div>').join('')+'</div>'; }
    h += (v6On() ? '' : '<div class="small" style="margin-top:8px">Aeroob: zie de kaart aerobe efficiëntie onder Lopen.</div>')+'</div>'; }
  sec('overzicht'); h += '<div class="card"><h3>Trainingsuren per week <span class="small">12 weken</span></h3>'+barSvg(w12.map(x=>x.sec/3600), l12, {fmt:v=>fmtN(v)})+'</div>';
  sec('fietsen'); { const bk = weeks.map(a => actsIn(a, addDays(a,6)).filter(x => /Ride/.test(x.sport||'')).reduce((p,x) => p + (x.sec||0)/3600, 0)
      + S.cardio.filter(c => !c.del && c.sport==='bike' && c.date >= a && c.date <= addDays(a,6) && !c.sid).reduce((p,c) => p + (c.sec||0)/3600, 0));
    const rides = (STRAVA.activities||[]).filter(x => /Ride/.test(x.sport||'') && x.w).sort((p,q) => q.date.localeCompare(p.date)).slice(0,5);
    h += PER + '<div class="card" id="bikewk"><h3>Fietsen: uren/week</h3>'+barSvg(bk, lab, {fmt:v=>fmtN(v)})+(rides.length ? '<table><tr><th>Recente ritten met vermogen</th><th class="r">W gem.</th></tr>'+rides.map(x => '<tr><td>'+fmtDay(x.date)+' · '+esc(x.name)+'</td><td class="r">'+x.w+'</td></tr>').join('')+'</table>' : '')+'</div>'; }
  sec('overzicht'); if(w12.some(x=>x.load)) h += '<div class="card"><h3>Belasting (sRPE) per week <span class="small">12 weken</span></h3>'+barSvg(w12.map(x=>x.load), l12)+'<div class="small">Alleen weken waarin je RPE per sessie invult.</div></div>';
  const rdp = [], slp = []; for(let i=27;i>=0;i--){ const y = dailyOf(addDays(t,-i)); if(y.rd!=null) rdp.push([28-i, y.rd]); if(y.sl!=null) slp.push([28-i, y.sl]); }
  if(rdp.length + slp.length >= 2) h += '<div class="card"><h3>Oura, 28 dagen</h3>'+lineSvg([{pts:rdp,c:'#22c55e'},{pts:slp,c:'#60a5fa'}])+'<div class="small"><span style="color:#22c55e">■</span> Readiness <span style="color:#60a5fa">■</span> Slaap</div></div>';
  let tr = ''; const few = [];
  for(const c of MAIN_LIFTS){ const byD = {}; for(const x of S.sets) if(work(x) && x.code===c){ const v = e1(x); if(v) byD[x.date] = Math.max(byD[x.date]||0, v); }
    const ds = Object.keys(byD).sort(); if(ds.length >= 2 && ds.length < 4) few.push(EXN(c).n); if(ds.length >= 4){ const d0 = parseD(ds[0]); tr += '<div style="margin-top:8px"><b>'+esc(EXN(c).n)+'</b>'+lineSvg([{pts:ds.map(d => [(parseD(d)-d0)/864e5, byD[d]]), c:'#f5b942'}])+'</div>'; } }
  sec('kracht'); if(tr || few.length) h += '<div class="card"><h3>Kracht: geschatte 1RM</h3>'+tr+'<div class="small">Schatting (Epley), geen gemeten 1RM. Een lijn verschijnt vanaf 4 trainingsdagen'+(few.length ? '; nog te weinig voor '+esc(few.join(', ')) : '')+'.</div></div>';
  const pl = {}; for(let i=27;i>=0;i--){ const d = addDays(t,-i); const y = dailyOf(d); for(const [k,v] of Object.entries(y.pains||{})){ const r = pl[k] || (pl[k] = {n:0, max:0, last:null, lv:0}); r.n++; r.max = Math.max(r.max, v); r.last = d; r.lv = v; } }
  sec('overzicht'); const pk = Object.keys(pl);
  if(pk.length) h += '<div class="card"><h3>Pijn per plek, 28 dagen</h3>'+(pk.length ? '<table><tr><th>Plek</th><th class="r">Dagen</th><th class="r">Max</th><th>Laatst</th></tr>'+pk.sort((a,b)=>pl[b].n-pl[a].n).map(k => '<tr><td>'+esc(k)+'</td><td class="r">'+pl[k].n+'</td><td class="r">'+pl[k].max+'</td><td>'+fmtDay(pl[k].last)+' ('+pl[k].lv+')</td></tr>').join('')+'</table><div class="small">Meer dan 3 dagen achter elkaar op dezelfde plek, of een stijgende score: zeg het zondag.</div>' : '<div class="mut">Geen pijn gemeld. Mooi.</div>')+'</div>';
  sec('lichaam'); const bd = S.body.slice().sort((p,q)=> p.date.localeCompare(q.date));
  if(bd.length){ const t0 = parseD(bd[0].date); const W = bd.filter(x=>x.w).map(x => [(parseD(x.date)-t0)/864e5, x.w]); const SM = bd.filter(x=>x.ssm).map(x => [(parseD(x.date)-t0)/864e5, x.ssm]);
    const ib = bd.filter(x=>x.ssm); const f = ib[0], l = ib[ib.length-1]; const seg = bd.filter(x=>x.seg).pop();
    h += '<div class="card" id="bodyins"><h3>Lichaam</h3>'+lineSvg([{pts:W,c:'#60a5fa'}])+'<div class="small"><span style="color:#60a5fa">■</span> gewicht (kg)'+(PLAN.bodyGoal?' · doel: '+esc(PLAN.bodyGoal):'')+'</div>';
    if(SM.length > 1) h += lineSvg([{pts:SM,c:'#a78bfa'}])+'<div class="small"><span style="color:#a78bfa">■</span> skeletspiermassa (InBody, kg)</div>';
    if(f && l && f!==l) h += '<div class="kv"><span>InBody '+fmtDay(f.date)+' → '+fmtDay(l.date)+'</span><span>SSM '+(l.ssm-f.ssm>=0?'+':'')+fmtN(l.ssm-f.ssm)+' kg · vet '+(l.fatp-f.fatp>=0?'+':'')+fmtN(l.fatp-f.fatp)+'%-punt</span></div>';
    if(seg) h += '<div class="kv"><span>Segmenten ('+fmtDay(seg.date)+')</span><span class="small">armen '+seg.seg.arm+'% · romp '+seg.seg.trunk+'% · benen '+seg.seg.leg+'% van InBody-norm</span></div>';
    const mz = bd.filter(x => x.waist || x.arm || x.thigh || x.chest).pop(); if(mz) h += '<div class="kv"><span>Maten ('+fmtDay(mz.date)+')</span><span>'+[['taille','waist'],['borst','chest'],['arm','arm'],['bovenbeen','thigh']].filter(([,k])=>mz[k]).map(([n,k])=>n+' '+fmtN(mz[k])).join(' · ')+' cm</span></div>';
    h += '<div class="small">InBody-sprongen van dag tot dag zijn vaak vocht/glycogeen; kijk naar de trend over maanden. Meet onder gelijke omstandigheden (ochtend, nuchter).</div></div>'; }
  sec('kracht'); const vol = weeks.map(a => { const b2 = addDays(a,6); return S.sets.filter(x => work(x) && x.date>=a && x.date<=b2 && (x.rir==null||x.rir<=4) && !['plyo','hyrox'].includes(EXN(x.code).g)).length; });
  if(vol.some(Boolean)){ const tg = PLAN.setTargets||{}; const last4 = weeks.slice(-4); const per = {}; for(const x of S.sets) if(work(x) && x.date>=last4[0] && (x.rir==null||x.rir<=4)){ const g = EXN(x.code).g; if(g && !['plyo','hyrox'].includes(g)) per[g] = (per[g]||0)+1; }
    h += PER + '<div class="card" id="volins"><h3>Krachtvolume: harde sets/week</h3>'+barSvg(vol, lab)+'<table><tr><th>Spiergroep</th><th class="r">gem./wk (4 wk)</th><th class="r">doel</th></tr>'+Object.keys(Object.assign({}, tg, per)).map(g => '<tr><td>'+g+'</td><td class="r">'+fmtN((per[g]||0)/4)+'</td><td class="r">'+(tg[g]||'–')+'</td></tr>').join('')+'</table></div>'; }
  sec('lichaam'); { const T = PLAN.mobTests||[]; const L = (S.mob||[]).slice().sort((a,b)=>a.date.localeCompare(b.date));
    const cnt = {}; for(const x of Object.values(S.rt||{})) for(const k of Object.keys(x)){ const m = k.match(/^MOB_([A-Z]+)_/); if(m) cnt[m[1]] = (cnt[m[1]]||0)+1; }
    if(L.length || Object.keys(cnt).length){ h += '<div class="card" id="mobins"><h3>Mobiliteit</h3>';
      if(Object.keys(cnt).length) h += '<div class="small">Gedaan per gebied: '+Object.entries(PLAN.mobFocus||{}).map(([f,v]) => v.n+' '+(cnt[f]||0)+'×').join(' · ')+'</div>';
      if(L.length) h += '<table><tr><th>Test</th>'+L.slice(-4).map(x => '<th class="r">'+fmtDay(x.date).split(' ').slice(1).join(' ')+'</th>').join('')+'<th class="r">doel</th></tr>'+T.map(t => '<tr><td>'+esc(t.n.split(' (')[0])+'</td>'+L.slice(-4).map(x => '<td class="r">'+(x[t.k]!=null?fmtN(x[t.k]):'–')+'</td>').join('')+'<td class="r">'+esc(t.goal)+'</td></tr>').join('')+'</table>';
      h += '</div>'; } }
  sec('lopen'); { const dr = (STRAVA.activities||[]).filter(a => a.dec != null && RUNS.includes(a.sport)).sort((p,q) => q.date.localeCompare(p.date)).slice(0,8);
    h += '<div class="card" id="drift"><h3>Duurvermogen: HF-drift lange duurlopen</h3>'+(dr.length ? '<table><tr><th>Run</th><th class="r">km</th><th class="r">drift</th></tr>'+dr.map(a => '<tr><td>'+fmtDay(a.date)+' · '+esc(a.name)+'</td><td class="r">'+fmtN(a.km)+'</td><td class="r" style="color:'+(a.dec < 5 ? 'var(--acc)' : a.dec < 8 ? 'var(--warn)' : 'var(--bad)')+'">'+fmtN(a.dec)+'%</td></tr>').join('')+'</table>' : '<div class="mut">Wordt vanaf nu elke avond berekend voor vlakke duurlopen van ≥ 75 min.</div>')
      +why('Hoeveel je hartslag in de tweede helft oploopt bij hetzelfde tempo (snelheid/HF, eerste 10 min niet meegeteld). Vuistregel uit de coachpraktijk: < 5% = goed aeroob fundament, > 8% = duur nog te lang of te snel voor je huidige basis. Alleen op vlakke runs; warmte, wind en voeding beïnvloeden het ook.')+'</div>'; }
  sec('overzicht'); h += blockHtml(); sec('lopen');
  h += recordsHtml();
  const fl = S.cardio.filter(c => !c.del && (c.kh || c.wat)).sort((a,b)=> b.date.localeCompare(a.date)).slice(0,10);
  if(fl.length) h += '<div class="card"><h3>Voedingslog</h3>'+(fl.length ? '<table><tr><th>Datum</th><th>Duur</th><th class="r">g/u</th><th class="r">Maag</th></tr>'+fl.map(c => '<tr><td>'+fmtDay(c.date)+'<div class="small">'+esc(c.wat||'')+'</div></td><td>'+(c.sec?fmtSec(c.sec):'')+'</td><td class="r">'+(c.kh||'')+'</td><td class="r">'+(c.maag||'')+'</td></tr>').join('')+'</table>' : '<div class="mut">Log voeding via “Log duur” bij lange sessies.</div>')+'</div>';
  h += '<div class="row"><button class="btn" data-manual="1">＋ Handmatige duursessie</button></div>';
  sec('end');
  { const ws = thisMon, {tg, why} = groupTargets(ws), per = weekGroupSets(ws);
    B.kracht = '<div class="card" id="grpwk"><h3>Deze week per spiergroep</h3><div class="gsg">'+MG.filter(([g]) => tg[g]).map(([g,n]) => gsCell(n, per[g]||0, tg[g], ws, t)).join('')+'</div><div class="small" data-setkinds="1" style="margin-top:6px">'+esc(setKindsLine(setKinds(ws)))+'.</div><div class="small" style="margin-top:6px">Harde sets (RIR ≤ 4, geen opwarmsets). Groen: gehaald, paars: op schema, oranje: achter voor deze dag van de week.'+(why?' Benendoel lager: '+esc(why)+'.':'')+'</div></div>' + (B.kracht||''); }
  { const mz = B.mozart || ''; delete B.mozart; if(opt && opt.mozart) return mz; for(const k in B) B[k] = B[k].replace('\u0001MZ\u0001', v6On() ? '' : mz); }
  B.seizoen = seasonHtml();
  const TABS = [['overzicht','Overzicht'],...(v6On() ? [] : [['seizoen','Seizoen']]),['lopen','Lopen'],['fietsen','Fiets'],['kracht','Kracht'],['lichaam','Lichaam']];
  let top = '<div class="seg" role="tablist">'+TABS.map(([k,l]) => '<button role="tab" class="'+(IT===k?'on':'')+'" data-ins="'+k+'">'+l+'</button>').join('')+'</div>';
  $('view').innerHTML = top + ((B[IT]||'').trim() || '<div class="card mut">Nog geen gegevens hier.</div>');
  if(v6On()) v6Insight();
}
const STD = [['1 km',1],['1 mijl',1.609],['5 km',5],['10 km',10],['15 km',15],['21,1 km',21.0975],['30 km',30],['42,2 km',42.195],['50 km',50]];
function blocks(){ const bl = []; for(const w of PLAN.weeks){ const n = w.phase.split(' · ')[0].replace(/ (taper|deload).*$/,'').trim(); let b = bl.find(x => x.n===n); if(!b){ b = {n, weeks:[]}; bl.push(b); } b.weeks.push(w); } return bl.filter(b => b.weeks[0].start <= today()); }
function blockReport(b){
  const a = b.weeks[0].start, z = addDays(b.weeks[b.weeks.length-1].start, 6); const L = []; let sp=0, sd=0, km=0, hm=0, sec=0, flags=0, skips=0; const rd=[], sl=[]; const pains = {};
  for(const w of b.weeks){ if(w.start > today()) continue; const st = weekStats(w); sp += st.sessPlan; sd += st.sessDone; km += st.runDone; hm += st.vertDone; sec += st.secDone; flags += st.easyFlags.length; skips += st.skipped||0; rd.push(...st.rd); sl.push(...st.sl);
    for(let i=0;i<7;i++){ const y = dailyOf(addDays(w.start,i)); for(const [k,v] of Object.entries(y.pains||{})) pains[k] = Math.max(pains[k]||0, v); } }
  const split = intensitySplit(actsIn(a, z)); const nW = b.weeks.filter(w => w.start <= today()).length;
  L.push('BLOKRAPPORT '+b.n+' ('+fmtDay(a)+' – '+fmtDay(z)+', '+nW+' wk)');
  L.push('- Naleving: '+sd+'/'+sp+' sessies'+(skips?' ('+skips+' vervallen)':'')+' · lopen '+fmtN(km)+' km ('+fmtN(km/Math.max(1,nW))+'/wk) · '+Math.round(hm)+' hm · '+fmtH(sec));
  if(split.tot) L.push('- Looptijd rustig/matig/hard: '+['rustig','matig','hard'].map(k=>Math.round(split.t[k]/split.tot*100)).join('/')+' % · rustige runs te hard: '+flags+'×');
  const lifts = []; for(const c of MAIN_LIFTS){ const xs = S.sets.filter(x => work(x) && x.code===c && x.date>=a && x.date<=z && e1(x)); if(xs.length < 2) continue; const ds = [...new Set(xs.map(x=>x.date))].sort();
    const best = d => Math.max(...xs.filter(x=>x.date===d).map(e1)); lifts.push(EXN(c).n+' '+fmtN(best(ds[0]))+' → '+fmtN(best(ds[ds.length-1]))+' kg e1RM'); }
  L.push('- Kracht: '+(lifts.length ? lifts.join('; ') : 'te weinig gelogd voor een trend'));
  const sets = S.sets.filter(x => work(x) && x.date>=a && x.date<=z && (x.rir==null||x.rir<=4)); const per = {}; for(const x of sets){ const g = EXN(x.code).g; if(g && !['plyo','hyrox'].includes(g)) per[g] = (per[g]||0)+1; }
  if(Object.keys(per).length) L.push('- Harde sets/week: '+Object.entries(per).map(([g,n]) => g+' '+fmtN(n/Math.max(1,nW))).join(', '));
  const bd = S.body.filter(x => x.w && x.date>=addDays(a,-7) && x.date<=z).sort((p,q)=>p.date.localeCompare(q.date)); if(bd.length > 1) L.push('- Gewicht: '+fmtN(bd[0].w)+' → '+fmtN(bd[bd.length-1].w)+' kg');
  if(rd.length||sl.length) L.push('- Oura gem.: readiness '+(avg(rd)??'–')+', slaap '+(avg(sl)??'–'));
  L.push('- Pijn: '+(Object.keys(pains).length ? Object.entries(pains).map(([k,v])=>k+' max '+v).join(', ') : 'geen gemeld'));
  const races = (STRAVA.activities||[]).filter(x => x.race && x.date>=a && x.date<=z); if(races.length) L.push('- Wedstrijden: '+races.map(x => x.name+' '+fmtSec(x.el||x.sec)).join('; '));
  return L.join('\n'); }
function blockHtml(){ const bl = blocks(); if(!bl.length) return ''; const sel = ui.block ?? bl.length-1; const b = bl[Math.min(sel, bl.length-1)];
  return '<div class="card" id="blockrep"><h3>Blokrapport</h3><div class="chips sm">'+bl.map((x,i) => '<button class="chip'+(x===b?' on':'')+'" style="font-size:14px" data-block="'+i+'">'+esc(x.n)+'</button>').join('')+'</div><div class="det" style="font-size:14px">'+esc(blockReport(b))+'</div><div class="row"><button class="btn" id="x_block" data-bi="'+bl.indexOf(b)+'">Kopieer blokrapport</button></div><textarea id="x_out" readonly style="display:none"></textarea></div>'; }
function recordsHtml(){
  let h = '<div class="card"><h3 id="recdist">Records afstanden</h3><table><tr><th>Afstand</th><th>Tijd</th><th>Bron</th></tr>';
  for(const [lab, km] of STD){
    const cands = [];
    for(const p of (PLAN.pr||[])) if(p.dist===lab) cands.push({sec:p.sec, src:p.src});
    for(const p of (STRAVA.best||[]).concat(beBest())) if(p.dist===lab) cands.push({sec:p.sec, src:'Strava · '+fmtDay(p.date)+' '+p.date.slice(0,4)});
    for(const c of S.cardio) if(!c.del && c.race && c.km && c.sec && ['run','trail'].includes(c.sport) && Math.abs(c.km-km)/km <= 0.02) cands.push({sec:c.sec, src:'App · '+fmtDay(c.date)});
    const b = cands.sort((a,b)=>a.sec-b.sec)[0];
    h += '<tr><td>'+lab+'</td><td><b>'+(b?fmtSec(b.sec):'–')+'</b>'+(b?'<div class="small">'+fmtSec(b.sec/km)+' /km</div>':'')+'</td><td class="small">'+(b?esc(b.src):'')+'</td></tr>';
  }
  h += '</table><div class="small" style="margin-top:6px">Bron: Strava-beste prestaties (ook delen van langere runs), bijgewerkt '+esc(STRAVA.updated||'–')+', plus handmatige sessies met vinkje “Wedstrijd/test”.</div></div>';
  const races = (STRAVA.activities||[]).filter(a => a.race && RUNS.includes(a.sport)).sort((a,b)=> b.date.localeCompare(a.date)).slice(0,8);
  const rRow = a => '<tr><td>'+fmtDay(a.date)+' '+a.date.slice(2,4)+'</td><td>'+esc(a.name)+'<div class="small">'+(a.km?fmtN(a.km)+' km':'')+(a.hm?' · '+a.hm+' hm':'')+'</div></td><td class="r">'+fmtSec(a.el||a.sec)+'</td></tr>';
  if(races.length) h += '<div class="card"><h3>Wedstrijden</h3><table><tr><th>Datum</th><th>Wedstrijd</th><th class="r">Tijd</th></tr>'+races.slice(0,3).map(rRow).join('')+'</table>'+(races.length>3?'<details><summary class="small">Meer wedstrijden ('+(races.length-3)+')</summary><table>'+races.slice(3).map(rRow).join('')+'</table></details>':'')+'</div>';
  const by = {};
  for(const x of S.sets) if(work(x) && x.kg && unitOf(x.code)==='kg' && !EXN(x.code).time){
    const v = e1(x); const r = by[x.code] || (by[x.code] = {max:null, e1:null});
    if(!r.max || x.kg>r.max.kg || (x.kg===r.max.kg && x.reps>r.max.reps)) r.max = x;
    if(v && (!r.e1 || v>r.e1)) r.e1 = v; }
  const codes = Object.keys(by);
  if(!codes.length) return h;
  h += '<div class="card" id="recstr"><h3>Records kracht</h3>';
  { h += '<table><tr><th>Oefening</th><th>Zwaarste set</th><th class="r">e1RM*</th></tr>';
    for(const c of codes.sort((a,b)=>EXN(a).n.localeCompare(EXN(b).n))){ const r = by[c];
      h += '<tr><td>'+esc(EXN(c).n)+'</td><td>'+fmtKg(r.max.kg)+' × '+r.max.reps+'<div class="small">'+fmtDay(r.max.date)+'</div></td><td class="r">'+(r.e1?fmtKg(Math.round(r.e1*2)/2):'–')+'</td></tr>'; }
    h += '</table><div class="small" style="margin-top:6px">* Schatting (Epley), sets tot 12 reps.</div>'; }
  return h+'</div>';
}
