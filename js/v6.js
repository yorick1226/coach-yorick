/* v6.js — nieuw ontwerp (Amethyst), alleen actief met Meer → Weergave aan.
   Leest dezelfde data en regels als de rest van de app; voegt geen regels of data toe.
   Fase 2: statusblok op Vandaag (wijzerplaat, oordeel, vitale cijfers tegen jouw normaal). */

function v6On(){ return S.settings.look !== 'classic'; }

/* wijzerplaat 0–100 met jouw normaal (gemiddelde ± sd uit baseline(), dezelfde grens die het advies gebruikt) */
function v6Dial(v, band, low){
  const S0 = 96, c = S0/2, R = c-5;
  const ang = p => (-225 + 270*Math.max(0, Math.min(100, p))/100) * Math.PI/180;
  const pt = (p, r) => [c + r*Math.cos(ang(p)), c + r*Math.sin(ang(p))];
  let t = '';
  for(let k=0;k<=50;k++){ const p = k*2, a = pt(p, R), b = pt(p, R-(k%5?4:7)); const inb = band && p>=band[0] && p<=band[1];
    t += '<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'" stroke="'+(inb?'var(--pur2)':'var(--line)')+'" stroke-width="'+(inb?1.6:1.1)+'"/>'; }
  const arc = (p0, p1, r) => { const a = pt(p0, r), b = pt(p1, r), large = (p1-p0)*2.7 > 180 ? 1 : 0; return 'M'+a[0].toFixed(1)+','+a[1].toFixed(1)+'A'+r+','+r+' 0 '+large+' 1 '+b[0].toFixed(1)+','+b[1].toFixed(1); };
  const col = low ? 'var(--warn)' : 'var(--pur)';
  if(band) t += '<path d="'+arc(band[0], band[1], R-13)+'" fill="none" stroke="color-mix(in srgb, var(--pur2) 30%, transparent)" stroke-width="6" stroke-linecap="round"/>';
  if(v != null){ const m = pt(v, R-13); const an = !ui.v6dialed ? ' class="v6dv" pathLength="1"' : ''; ui.v6dialed = true; t += '<path'+an+' d="'+arc(0, Math.max(.5, v), R-13)+'" fill="none" stroke="'+col+'" stroke-width="2" stroke-linecap="round"/><circle cx="'+m[0].toFixed(1)+'" cy="'+m[1].toFixed(1)+'" r="3.5" fill="'+col+'"/>'; }
  t += '<text x="'+c+'" y="'+(c+5)+'" text-anchor="middle" class="v6dn">'+(v==null?'–':v)+'</text><text x="'+c+'" y="'+(c+21)+'" text-anchor="middle" class="v6ds">readiness</text>';
  return '<svg class="v6dial" viewBox="0 0 '+S0+' '+S0+'" width="'+S0+'" height="'+S0+'" aria-hidden="true">'+t+'</svg>';
}

/* één vitaal cijfer met een streep voor jouw normaal (gemiddelde ± sd over 60 dagen, pas vanaf 21 metingen) */
function v6Vital(d, k, lbl, unit, invert){
  const x = dailyOf(d)[k]; const b = baseline(d, k);
  if(x == null) return '<div class="v6v none"><dt>'+lbl+'</dt><dd class="n">–</dd><dd class="t"></dd></div>';
  let bar = '', out = false;
  if(b){ const lo = b.m-b.sd, hi = b.m+b.sd; out = invert ? x > hi : x < lo;
    const mn = Math.min(lo, x)-b.sd, mx = Math.max(hi, x)+b.sd, pos = q => ((q-mn)/(mx-mn)*100).toFixed(1);
    bar = '<span class="v6sr">'+(out?'buiten':'binnen')+' jouw normaal van '+Math.round(lo)+' tot '+Math.round(hi)+'</span><i class="bd" style="left:'+pos(lo)+'%;width:'+(pos(hi)-pos(lo)).toFixed(1)+'%"></i><i class="mk" style="left:'+pos(x)+'%"></i>'; }
  return '<div class="v6v'+(out?' out':'')+'"><dt>'+lbl+'</dt><dd class="n">'+esc(x)+(unit?'<span class="u">'+unit+'</span>':'')+'</dd><dd class="t">'+bar+'</dd></div>';
}

/* het oordeel in één regel, afgeleid uit wat de app al weet: ochtendcheck, advies, sessies */
function v6Verdict(d, items, m){
  const x = dailyOf(d), filled = x.rd!=null || x.sl!=null, ad = advice(d);
  const work = items.filter(i => !['rest','walk'].includes(i.s.t) && !(S.done[i.s.id]||{}).skip);
  const isDone = i => { const st = S.done[i.s.id]||{}; return !st.skip && (st.d || !!m.by[i.s.id]); };
  const open = work.filter(i => !isDone(i));
  const b = baseline(d, 'rd'); const norm = b ? 'Herstel ligt binnen je normaal.' : 'Readiness '+(x.rd ?? '–')+'. Jouw normaal is bekend na 21 ochtendchecks.';
  const adapted = Object.entries(S.done).some(([sid, v]) => v.auto && sid.startsWith(d));
  if(!filled) return ['Eerst je ochtendcheck', 'Twintig seconden. Daarna staat het advies klaar.'];
  if(work.length && work.every(isDone)) return [work.length > 1 ? 'Alles gedaan vandaag' : 'Training gedaan', 'Rustig aan de rest van de dag.'];
  if(!items.length && !dayPlanned(d)) return UNPLANNED;
  if(!work.length && items.some(i => i.s.t === 'walk')) return ['Actief herstel', 'Rustig wandelen: doorbloeding zonder trainingsbelasting. Telt als rustdag.'];
  if(!work.length) return ['Rustdag', 'Herstel is training: hiervan word je sterker.'];
  if(adapted) return ['Aangepast: rustiger vandaag', 'Je koos het voorstel van de app. Terug naar plan kan hieronder.'];
  if(ad && ad.lvl === 'rood') return ['Herstel gaat voor', ad.why.length ? 'Vanwege '+ad.why.join(', ')+'.' : 'Advies van de app op basis van je check.'];
  if(ad && ad.lvl === 'oranje') return ['Rustiger aan vandaag', ad.why.length ? 'Vanwege '+ad.why.join(', ')+'.' : 'Advies van de app op basis van je check.'];
  if(open.length < work.length) return [open.length === 1 ? 'Nog één sessie vandaag' : 'Nog '+open.length+' sessies vandaag', (work.length-open.length)+' van '+work.length+' gedaan. '+norm];
  if(work.length > 1) return [work.length+' sessies vandaag', norm];
  return ['Train zoals gepland', norm];
}

function v6Status(d, items, m){
  const x = dailyOf(d), b = baseline(d, 'rd'), ad = advice(d);
  const band = b ? [Math.max(0, Math.round(b.m-b.sd)), Math.min(100, Math.round(b.m+b.sd))] : null;
  const low = !!(ad && ad.lvl !== 'groen');
  const [h1, sub] = v6Verdict(d, items, m);
  const filled = x.rd!=null || x.sl!=null;
  const src = x.src==='oura' ? 'Gemeten, Oura' : filled ? 'Jouw invoer' : '';
  return '<section class="v6status'+(low?' low':'')+'" id="v6status" aria-labelledby="v6h1">'
    + '<div class="v6dw"><span class="v6sr">Readiness '+(x.rd ?? 'onbekend')+(band ? ', jouw normaal '+band[0]+' tot '+band[1] : '')+'</span>'+v6Dial(x.rd ?? null, band, low)+'</div>'
    + '<div class="v6t"><h2 class="v6h1" id="v6h1">'+esc(h1)+'</h2><p class="v6sub">'+esc(sub)+'</p>'
    + (low && !ui.v6kept[d] && !adaptPlan(d, ad.lvl).length && !Object.entries(S.done).some(([sid, v]) => v.auto && sid.startsWith(d)) ? '<p class="v6sub2" id="v6advice">'+ad.txt+'</p>' : '')
    + (filled ? ((vit => vit ? '<dl class="v6vit">'+vit+'</dl>' : '')([['sl', 'Slaap', ''], ['hrv', 'HRV', 'ms'], ['rhr', 'Rusthart', '', true]].filter(q => x[q[0]] != null).map(q => v6Vital(d, q[0], q[1], q[2], q[3])).join('')))
      + '<p class="v6src"><span>'+src+(b ? ', streep: jouw normaal' : '')+'</span><button class="btn link" data-mcheck="'+d+'">Wijzig check</button></p>'
      : '<div class="row"><button class="btn pri" data-mcheck="'+d+'">Ochtendcheck invullen</button></div>')
    + '</div></section>';
}

/* Fase 3 (v4.25 opgeruimd): logger. In het nieuwe ontwerp ís de stappenteller de invoer van de eerstvolgende set:
   hij bevat de echte velden [data-rkg]/[data-rreps] en de echte [data-rset] van rij 0. De tabel toont alleen gelogde sets
   plus een korte regel met wat er nog komt. Zelfde opslag, zelfde logSet, zelfde kg-doorvoer. */
function v6StepBar(s, e, code, R, hasKg, rk, doneN, prev){
  if(!v6On() || !R.length) return '';
  const r = R[0], X = EXN(code), u = unitOf(code), ul = u==='kg' ? 'reps' : u==='s' ? 'sec' : u;
  const p = prev && !r.wu ? prev[doneN] || null : null;
  const cell = (fld, lbl, inp) => '<div class="v6sc"><label class="l" for="v6i_'+esc(rk)+'_'+fld+'">'+lbl+'</label><button class="v6b" data-v6st="'+rk+'|'+fld+'|-1" aria-label="'+lbl+' omlaag">−</button>'+inp+'<button class="v6b" data-v6st="'+rk+'|'+fld+'|1" aria-label="'+lbl+' omhoog">+</button></div>';
  const kgI = '<input id="v6i_'+esc(rk)+'_kg" class="v6in" type="text" inputmode="decimal" data-rkg="'+rk+'|0" value="'+esc(r.kg==null?'':String(r.kg).replace('.', ','))+'" placeholder="'+(X.eq==='bw'?'0':'kg')+'">';
  const rpI = '<input id="v6i_'+esc(rk)+'_reps" class="v6in" type="text" inputmode="numeric" data-rreps="'+rk+'|0" value="'+esc(r.reps==null?'':String(r.reps))+'">';
  const total = Math.max(e.s||0, doneN+R.filter(x => !x.wu).length);
  const rest = R.slice(1);
  return '<div class="v6step sr'+(r.wu?' wu':'')+'" id="v6step_'+esc(code)+'">'
    + '<div class="v6sh"><span>'+(r.wu ? 'Opwarmset' : 'Set '+(doneN+1)+' van '+total)+'</span>'
    + (p ? '<span class="v6pv">vorige keer '+(p.kg?fmtKg(p.kg)+' × ':'')+p.reps+'</span>' : '')
    + '<button class="btn link v6wu" data-rwu="'+rk+'|0" aria-pressed="'+!!r.wu+'">'+(r.wu ? 'Werkset' : 'Opwarmset')+'</button></div>'
    + '<div class="v6sg'+(hasKg ? ' two' : '')+'">'+(hasKg ? cell('kg', 'kg', kgI) : '')+cell('reps', ul, rpI)+'</div>'
    + '<button class="btn pri v6log" data-rset="'+code+'" data-k="0">Log set '+(r.wu ? 'W' : doneN+1)+'</button>'
    + (rest.length ? '<p class="v6next">Daarna: '+rest.map(x => (x.wu?'W ':'')+(hasKg && x.kg!=null ? fmtKg(x.kg)+' × ' : '')+(x.reps??'–')).join(', ')+'</p>' : '')
    + '</div>';
}
function v6Step(ds){ const [sid, c, fld, dir] = ds.v6st.split('|');
  const inp = document.querySelector('[data-r'+(fld==='kg'?'kg':'reps')+'="'+sid+'|'+c+'|0"]'); if(!inp) return;
  const st = fld==='kg' ? (EXN(c).inc || 1) : 1; const cur = num(inp.value);
  let v = (cur==null ? 0 : cur) + Number(dir)*st; v = Math.max(0, Math.round(v*100)/100);
  inp.value = String(v).replace('.', ','); inp.dispatchEvent(new Event('input', {bubbles:true})); }

/* Fase 4: Plan. Weekbalk met wat gedaan is tegen wat gepland staat. Alleen cijfers die al in weekStats/weekDone/intensitySplit zitten. */
function v6WeekBar(w){
  if(!v6On() || !w || !w.days.length) return '';
  const st = weekStats(w), wd = weekDone(w.start), sp = intensitySplit(actsIn(w.start, addDays(w.start, 6)));
  const meter = (lbl, done, plan, fmt) => { const p = plan > 0 ? Math.min(100, done/plan*100) : 0;
    return '<div class="v6m"><dt>'+lbl+'</dt><dd class="n">'+fmt(done)+(plan > 0 ? '<span class="u">van '+fmt(plan)+'</span>' : '')+'</dd><dd class="t" aria-hidden="true"><i style="width:'+p.toFixed(0)+'%"></i></dd></div>'; };
  let h = '<dl class="v6wbar" id="v6wbar">'+meter('Sessies', st.sessDone, st.sessPlan, v => String(v))+meter('Lopen', wd.km, st.runPlan, v => fmtN(v)+' km');
  h += meter('Uren', st.secDone/3600, st.minPlan/60, v => fmtH(v*3600));
  h += meter('Klimmen', Math.round(st.vertDone), st.vertPlan, v => Math.round(v)+' hm');
  return h+'</dl>';
}

/* Vandaag afgebouwd (v4.24): sessie als specificatie en een beslis-kaart.
   Alles komt uit plan.json (titel, km, min, hm, tgt, detail, ex/bl), Strava (matchWeek) en de bestaande regels (advice, adaptPlan). */
ui.v6kept = ui.v6kept || {};
function v6Targets(s, a){ const t = [], d = s.detail || '';
  if(a){ if(a.km) t.push([fmtN(a.km), 'km'+(s.km ? ', van '+fmtN(s.km) : '')]); if(a.el||a.sec) t.push([fmtSec(a.el||a.sec), 'tijd']); if(a.hr) t.push([Math.round(a.hr), 'gem. hartslag']); return t; }
  if(s.km && !new RegExp('\\b'+String(s.km).replace('.', '[.,]')+'\\s*km').test(s.title)) t.push([fmtN(s.km), 'km']);
  if(s.min && !/\d+\s*min/.test(s.title)) t.push([s.min >= 90 ? fmtN(s.min/60)+' u' : s.min, s.min >= 90 ? 'duur' : 'min']);
  if(s.hm) t.push([s.hm, 'hoogtemeters']);
  if(s.tgt && s.tgt.pace) t.push([fmtPace(s.tgt.pace[0])+'–'+fmtPace(s.tgt.pace[1]), 'per km']);
  else { const m = d.match(/(\d:\d\d)\s*[–-]\s*(\d:\d\d)\s*\/km/); if(m) t.push([m[1]+'–'+m[2], 'per km']); }
  const hr = hrPlan(s); if(hr) t.push([hrText(hr), hr.per === 'eind blok' ? 'hartslag eind blok' : 'hartslag']);   /* R3b */
  const w = d.match(/(\d{2,3})\s*[–-]\s*(\d{2,3})\s*W\b/); if(w) t.push([w[1]+'–'+w[2], 'watt']);
  const L = (s.ex||[]).concat(s.bl||[]); if(L.length){ t.push([L.length, s.bl ? 'blokken' : 'oefeningen']); const r = L.map(e => e.rir).filter(x => x > 0); if(r.length) t.push([Math.min(...r)+(Math.max(...r)!==Math.min(...r) ? '–'+Math.max(...r) : ''), 'RIR']); }
  return t.slice(0, 4); }
function v6Spec(it, m, o){ o = o || {}; const s = it.s, st = S.done[s.id] || {}, a = m.by[s.id], done = !st.skip && (st.d || !!a);
  const race = s.t === 'race', alt = st.alt && !done, tt = alt ? [] : v6Targets(s, done ? a : null);
  const kick = (TYPE_ICON[s.t]||'')+'<span>'+(race ? 'Wedstrijd' : TYPE_LABEL[s.t] || s.t)+'</span>'
    + (st.skip ? '<span class="pill o">vervallen</span>' : done ? '' : S.sets.some(x => x.sid===s.id && !x.del) ? '<span class="pill v6live"><i></i>bezig</span>' : st.auto ? '<span class="pill o">aangepast</span>' : st.alt ? '<span class="pill o">alternatief</span>' : it.date!==it.orig ? '<span class="pill o">verplaatst</span>' : '');
  const cta = [];
  if(!o.dim && !st.skip){
    if(hasEx(s)) cta.push('<button class="btn pri" data-logger="'+s.id+'">'+(done ? 'Logger' : 'Start logger')+'</button>');
    else if(s.rt) cta.push('<button class="btn pri" data-rtstart="'+s.rt+'" data-rtkey="'+s.rt+'" data-rtdate="'+it.date+'">Start routine</button>');
    else if(!CALM.includes(s.t) && !done && !alt) cta.push('<button class="btn pri" data-brief="'+s.id+'">Voorbereiding</button>');
    if(done && !CALM.includes(s.t)) cta.push('<button class="btn" data-brief="'+s.id+'">Evaluatie</button>');
    if(st.auto) cta.push('<button class="btn" data-unadapt="'+it.date+'">Terug naar plan</button>'); }
  if(!o.dim){   /* v4.66.1: ook bij een vervallen sessie in- en uitklappen (daar staat 'Terug naar origineel') */
    const open = !!ui.open[s.id]; cta.push('<button class="btn link" data-open="'+s.id+'" data-isopen="'+(open?1:0)+'" aria-expanded="'+open+'">'+(open ? 'Minder' : 'Details en opties')+'</button>'); }
  const L = s.title.length;
  return '<article class="v6spec'+(o.dim?' dim':'')+(done?' done':'')+(race?' race':'')+'" id="v6spec_'+s.id+'" style="--tc:'+(TYPE_COLOR[s.t]||'#6b7280')+'">'
    + '<div class="v6k">'+kick+(!o.dim && !st.skip ? '<button class="v6chk'+(done ? ' on' : '')+(done && ui.pop===s.id ? ' pop' : '')+'" data-done="'+s.id+'" aria-pressed="'+done+'" aria-label="'+(done ? 'Gedaan, tik om terug te zetten' : 'Afvinken als gedaan')+'"><span aria-hidden="true">✓</span></button>' : '')+'</div>'
    + (alt ? '<p class="v6was">was: '+esc(s.title)+'</p>' : '')
    + (alt ? '<h3 class="v6tt'+(st.alt.length > 34 ? ' s' : ' m')+'">'+esc(st.alt)+'</h3>' : '<h3 class="v6tt'+(L > 34 ? ' s' : L > 20 ? ' m' : '')+'">'+(o.dim ? esc(s.title) : '<button class="v6tb" data-open="'+s.id+'" data-isopen="'+(ui.open[s.id]?1:0)+'" aria-expanded="'+!!ui.open[s.id]+'">'+esc(s.title)+'</button>')+'</h3>')
    + (tt.length ? '<dl class="v6tg">'+tt.map(x => '<div><dd>'+esc(x[0])+'</dd><dt>'+esc(x[1])+'</dt></div>').join('')+'</dl>' : '')
    + (done && a ? '<p class="v6src2">Uit Strava</p>' : '')
    + (cta.length ? '<div class="v6cta">'+cta.join('')+'</div>' : '')
    + v6Wu(it, o, st)
    + '</article>'; }
/* v4.72 (Yorick, 26 dec): warming-up en cooldown bij de sessie, ook in het nieuwe ontwerp. Zelfde keuze als het oude ontwerp (wuFor),
   zelfde registratie (sleutel id@sessie). Niet bij een vervallen of gedimde sessie. */
function v6Wu(it, o, st){ if(o.dim || st.skip) return ''; const wc = wuFor(it.s); if(!wc) return '';
  return '<div class="rtchips v6wu">'+rtChip(wc[0], wc[0]+'@'+it.s.id, it.date, 'Warming-up')+(wc[1] ? rtChip(wc[1], wc[1]+'@'+it.s.id, it.date, 'Cooldown') : '')+'</div>'; }
function v6Decide(d, ad){ if(!ad || ad.lvl === 'groen' || ui.v6kept[d]) return '';
  if(Object.entries(S.done).some(([sid, v]) => v.auto && sid.startsWith(d))) return '';
  const pl = adaptPlan(d, ad.lvl); if(!pl.length) return '';   /* v4.46: het advies staat dan al in de status bovenaan */
  return '<section class="v6decide '+ad.lvl+'" id="v6decide"><h3>'+(ad.lvl === 'rood' ? 'Voorstel: kwaliteit schrappen' : 'Voorstel: rustiger aan')+'</h3>'
    + '<ul>'+pl.map(p => '<li><b>'+esc(p.it.s.title)+'</b> wordt '+esc(p.alt)+'</li>').join('')+'</ul>'
    + '<div class="v6cta"><button class="btn pri" data-adapt="'+d+'" data-lvl="'+ad.lvl+'">Pas vandaag aan</button><button class="btn" data-v6keep="'+d+'">Toch zoals gepland</button></div>'
    + '<p class="v6auto">Een vaste regel van de app ('+esc(ad.basis)+'), geen oordeel van je coach. Jij beslist.</p></section>'; }
function v6Day(d, items, m){ const ad = advice(d);
  const work = items.filter(i => i.s.t !== 'rest');
  const isDone = i => { const st = S.done[i.s.id]||{}; return st.skip || st.d || !!m.by[i.s.id]; };
  const key = work.find(i => !isDone(i)) || work[0]; if(!key) return null;
  const dec = v6Decide(d, ad); let h = dec;
  const undecided = dec.includes('data-v6keep');
  if(undecided) h += '<p class="v6lbl">Oorspronkelijk gepland</p>';
  h += v6Spec(key, m, {dim: undecided});
  if(ui.open[key.s.id]) h += sessCard(key, m, {hero:true, open:true, bodyOnly:true});
  const others = work.filter(i => i !== key);
  if(others.length) h += '<div class="secttl">Ook vandaag</div>'+others.map(i => sessCard(i, m, {compact:true})).join('');
  return h; }

/* v4.26: daglijst op Plan. Per dag een kolom met de datum en per sessie één regel: afvinken, titel, doelen of Strava-cijfers.
   Tik op de regel opent de bestaande kaart (sessCard) met alle opties. */
function v6Short(x){ const [v, l] = x;
  if(l === 'hartslag') return 'HF '+v; if(l === 'RIR') return 'RIR '+v; if(l === 'tijd') return String(v); if(l === 'gem. hartslag') return v+' bpm';
  const suf = {km:' km', min:' min', duur:'', hoogtemeters:' hm', 'per km':'/km', watt:' W', oefeningen:' oef.', blokken:' blokken'}[l];
  return v + (suf != null ? suf : l.startsWith('km') ? ' km' : ' '+l); }
function v6Row(it, m){ const s = it.s, st = S.done[s.id] || {}, a = m.by[s.id], skip = st.skip, done = !skip && (st.d || !!a);
  if(ui.open[s.id]) return sessCard(it, m, {compact:true, open:true});
  const tg = v6Targets(s, done ? a : null).map(v6Short).slice(0, 3).join(' · ');
  const sst = sessStatus(it, a), flag = sst && ['overgeslagen','gemist','gedeeltelijk','onbekend'].includes(sst.k) ? statusPill(sst) : st.auto ? '<span class="pill o">aangepast</span>' : st.alt ? '<span class="pill o">alternatief</span>' : st.inst ? '<span class="pill b">anders gedaan</span>' : it.date!==it.orig ? '<span class="pill o">verplaatst</span>' : '';
  return '<div class="v6row'+(done?' done':'')+(skip?' skip':'')+'" id="s_'+s.id+'" style="--tc:'+(TYPE_COLOR[s.t]||'#6b7280')+'">'
    + (s.t==='rest' ? '<span class="v6rchk none"></span>' : '<button class="v6rchk'+(done?' on':'')+'" data-done="'+s.id+'" aria-label="'+(done?'Gedaan, tik om terug te zetten':'Afvinken')+': '+esc(s.title)+'">'+(done?'✓':'')+'</button>')
    + '<button class="v6rb" data-open="'+s.id+'" data-isopen="0" aria-expanded="false"><span class="v6rt">'+(TYPE_ICON[s.t]||'')+'<b>'+esc(st.alt && !done ? st.alt : s.title)+'</b></span>'
    + '<span class="v6rm">'+(tg ? esc(tg) : esc(TYPE_LABEL[s.t]||''))+(done && a ? ' <i>Strava</i>' : '')+flag+'</span>'
    + (ui.v6pd && s.detail && s.t !== 'rest' ? '<span class="v6rd">'+esc(s.detail)+'</span>' : '')+'</button></div>'; }
function v6PlanDay(dd, di, m, t){
  const d = parseD(dd), dow = DAYS[(d.getDay()+6)%7];
  let h = '<section class="v6day day'+(dd===t?' today':'')+(dd<t?' past':'')+'" id="d_'+dd+'" aria-label="'+esc(fmtDay(dd))+'"><h2 class="v6dl"><span>'+dow+'</span><b>'+d.getDate()+'</b>'+(dd===t?'<em>vandaag</em>':'')+(dm => dm ? '<i class="v6dm">'+(dm >= 60 ? fmtH(dm*60) : dm+' min')+'</i>' : '')(di.filter(x => !['rest'].includes(x.s.t) && !(S.done[x.s.id]||{}).skip).reduce((p, x) => p + (x.s.min||0), 0))+'</h2><div class="v6dr">';
  if(!di.length) h += '<p class="v6rest">Rust</p>';
  for(const it of di) h += v6Row(it, m);
  for(const a of m.extra.filter(x => x.date===dd)) h += '<div class="strava"><b>Niet gepland (Strava):</b> '+esc(a.name)+'<div>'+actLine(a)+'</div></div>';
  return h+'</div></section>'; }

/* v4.29: Voortgang met vraag en antwoord. Elk antwoord is een feitelijke vergelijking uit dezelfde data als de grafiek
   (laatste 4 volle weken tegen de 4 weken daarvoor, of een doel dat de app al gebruikt). Geen oordeel, geen voorspelling. */
function v6Insight(){
  if((ui.ins||'overzicht') === 'overzicht' && !document.getElementById('v6dev')){ const sg = $('view').querySelector('.seg'); const dv = v6Deviate(); if(sg && dv) sg.insertAdjacentHTML('afterend', dv); }
  const t = today(), mon = mondayOf(t), wk = k => addDays(mon, -7*k);
  const A = [4,3,2,1].map(wk), B = [8,7,6,5].map(wk);            /* volle weken */
  const from = a => a[0], to = a => addDays(a[a.length-1], 6);
  const avg = (ws, f) => ws.reduce((p, a) => p + f(a), 0) / ws.length;
  const cmp = (x, y, unit, dec) => { const f = v => dec ? fmtN(v) : Math.round(v); if(!(y > 0)) return f(x)+unit+' per week '+per+'; de 4 weken daarvoor geen gegevens.';
    if(!(x > 0)) return 'Nee: '+per+' niets, tegen '+f(y)+unit+' per week de 4 weken daarvoor.';
    const d = (x - y) / y; const w = Math.abs(d) < 0.05 ? 'Ongeveer gelijk' : d > 0 ? 'Ja, '+Math.round(d*100)+'% meer' : 'Nee, '+Math.round(-d*100)+'% minder';
    return w+': '+f(x)+unit+' per week '+per+', tegen '+f(y)+unit+' de 4 weken daarvoor.'; };
  const per = 'van '+fmtDay(from(A))+' t/m '+fmtDay(to(A));
  const Q = [];
  /* lopen */
  { const x = avg(A, a => weekDone(a).km), y = avg(B, a => weekDone(a).km); if(x || y) Q.push(['#runwk', 'Loop je meer dan de maand ervoor?', cmp(x, y, ' km', true)]); }
  /* zelfde venster en drempel als het regeladvies (coachAdvice in core.js): 2 weken + lopende week, pas vanaf 3 uur looptijd */
  { const f0 = addDays(mon, -14), sp = intensitySplit(actsIn(f0, t)); if(sp.tot > 3*3600) { const r = Math.round(sp.t.rustig/sp.tot*100);
      Q.push(['h3:Looptijd rustig', 'Loop je rustig genoeg?', (r >= 75 ? 'Ja' : r >= 70 ? 'Bijna' : 'Nee')+': '+r+'% van je looptijd rustig van '+fmtDay(f0)+' t/m vandaag. Doel van de app: 75–80%; onder 70% geeft het regeladvies een seintje.']); } }
  { const x = avg(A, a => weekDone(a).hm), y = avg(B, a => weekDone(a).hm); if(x || y) Q.push(['h3:Hoogtemeters', 'Klim je meer dan de maand ervoor?', cmp(x, y, ' hm', false)]); }
  /* fietsen */
  { const bh = a => actsIn(a, addDays(a, 6)).filter(z => /Ride/.test(z.sport||'')).reduce((p, z) => p + (z.sec||0)/3600, 0);
    const x = avg(A, bh), y = avg(B, bh); if(x || y) Q.push(['#bikewk', 'Fiets je meer dan de maand ervoor?', cmp(x, y, ' u', true)]); }
  /* kracht: zelfde telling als de grafiek (werksets, RIR ≤ 4, zonder plyo en hyrox) */
  { const hs = a => { const b = addDays(a, 6); return S.sets.filter(z => work(z) && z.date >= a && z.date <= b && (z.rir==null || z.rir <= 4) && !['plyo','hyrox'].includes(EXN(z.code).g)).length; };
    const x = avg(A, hs), y = avg(B, hs); if(x || y) Q.push(['#volins', 'Doe je meer harde krachtsets dan de maand ervoor?', cmp(x, y, ' sets', true)]); }
  /* belasting */
  { const s = loadSeries(84); const L = s[s.length-1]; if(L && s.some(z => z.x)) { const tsb = Math.round(L.ctl - L.atl);
      Q.push(['#loadcurve', 'Ben je fris of vermoeid?', (tsb >= 0 ? 'Meer fitheid dan vermoeidheid' : 'Meer vermoeidheid dan fitheid')+': fitheid '+Math.round(L.ctl)+', vermoeidheid '+Math.round(L.atl)+', verschil '+(tsb > 0 ? '+' : '')+tsb+'.']); } }
  /* herstel */
  { const rd = (a, n) => { const v = []; for(let i = 0; i < n; i++){ const y = dailyOf(addDays(a, i)).rd; if(y != null) v.push(y); } return v; };
    const r7 = rd(addDays(t, -6), 7), r21 = rd(addDays(t, -27), 21); const m = v => v.reduce((p, q) => p + q, 0) / v.length;
    if(r7.length >= 3 && r21.length >= 7){ const x = m(r7), y = m(r21), d = Math.round(x - y);
      Q.push(['h3:Oura', 'Herstel je beter of slechter dan eerder?', (Math.abs(d) < 3 ? 'Ongeveer gelijk' : d > 0 ? 'Beter' : 'Slechter')+': readiness gemiddeld '+Math.round(x)+' de laatste 7 dagen, tegen '+Math.round(y)+' de 21 dagen daarvoor.']); } }
  let n = 0;
  for(const [sel, q, a] of Q){
    let card = null;
    if(sel[0] === '#') card = document.querySelector(sel);
    else { const h3 = [...document.querySelectorAll('#view .card h3')].find(x => x.textContent.startsWith(sel.slice(3))); card = h3 && h3.closest('.card'); }
    if(!card || card.querySelector('.v6qa')) continue;
    const h3 = card.querySelector('h3'); if(!h3) continue;
    h3.insertAdjacentHTML('afterend', '<p class="v6qa"><span class="q">'+esc(q)+'</span><span class="a">'+esc(a)+'</span></p>'); n++; }
  if(n && !document.getElementById('v6qanote')) { const v = $('view'); const first = v.querySelector('.v6qa'); const card = first && first.closest('.card');
    if(card) card.insertAdjacentHTML('beforebegin', '<p class="v6auto" id="v6qanote">De antwoorden zijn berekend uit je eigen data over volle weken, geen oordeel van je coach.</p>'); }
}

/* v4.30: terugkoppeling per set. Vergelijkt een gelogde werkset met dezelfde set van de vorige keer (prevGroup).
   Alleen feiten: kg- en repverschil. Minder is geen fout (RIR-doel of opwarmen kan anders zijn), dus neutrale kleur. */
function v6SetDelta(x, p){ if(!v6On() || !p || x.wu) return null;
  const parts = []; const hasKg = x.kg != null && p.kg != null;
  const dk = hasKg ? Math.round((Number(x.kg) - Number(p.kg))*100)/100 : 0, dr = Number(x.reps) - Number(p.reps);
  if(hasKg && dk) parts.push((dk > 0 ? '+' : '−')+fmtKg(Math.abs(dk))+' kg');
  if(dr) parts.push((dr > 0 ? '+' : '−')+Math.abs(dr)+' '+(Math.abs(dr) === 1 ? 'rep' : 'reps'));
  if(!parts.length) return {txt:'zelfde', cls:'eq'};
  return {txt:parts.join(', '), cls:(dk > 0 || (!dk && dr > 0)) ? 'up' : (dk < 0 || dr < 0) && !(dk > 0) ? 'dn' : 'eq'}; }
function v6DeltaHtml(x, p){ const d = v6SetDelta(x, p); return d ? '<em class="v6d '+d.cls+'">'+esc(d.txt)+'</em>' : ''; }

/* v4.31: desktop. Vanaf 1024 px breed (alleen nieuw ontwerp): zijbalk links in plaats van de tabbalk, Vandaag in twee kolommen. */
const V6MQ = window.matchMedia ? matchMedia('(min-width:1024px)') : null;
function v6Wide(){ return !!(V6MQ && V6MQ.matches); }
if(V6MQ){ const f = () => { if(v6On() && ui.tab === 'vandaag' && typeof rerender === 'function'){ const a = document.activeElement; if(!(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) rerender(); } };
  if(V6MQ.addEventListener) V6MQ.addEventListener('change', f); else if(V6MQ.addListener) V6MQ.addListener(f); }

/* v4.34: afrondmoment. Kort scherm met een getekend vinkje als je een sessie op Vandaag of in de logger afrondt.
   Blokkeert geen tikken (pointer-events: none) en verdwijnt na ruim een seconde; niet bij minder beweging. */
function v6Finish(title){ if(!v6On() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const old = document.getElementById('v6fin'); if(old) old.remove();
  const el = document.createElement('div'); el.id = 'v6fin'; el.className = 'v6fin'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<svg viewBox="0 0 64 64" width="72" height="72"><circle class="r" cx="32" cy="32" r="29" pathLength="1"/><path d="M20 33l8 8 16-17" pathLength="1"/></svg><b>Gedaan</b><span>'+esc(title)+'</span>';
  document.body.appendChild(el); setTimeout(() => el.classList.add('out'), 1000); setTimeout(() => el.remove(), 1400); }

/* v4.35: sessiescherm in vier stappen (nieuw ontwerp): voorbereiden, trainen, registreren, evalueren.
   Alle inhoud komt uit bestaande regels en data (briefHtml, briefLims, briefRules, intervalEval, easyFlag, planVsDone).
   Geen eigen oordeel: de coach beoordeelt in de weekcheck-in. */
const V6STEPS = [['', 'Voorbereiden'], ['start', 'Trainen'], ['log', 'Registreren'], ['eval', 'Evalueren']];
let v6clockT = null;
function v6Live(sid){ ui.v6live = ui.v6live || {}; return ui.v6live[sid]; }
function v6El(L){ return Math.max(0, Math.round((L.acc + (L.paused ? 0 : Date.now() - L.t0)) / 1000)); }
function v6Session(f){ const s = f.s, sid = s.id, st = S.done[sid] || {}, m = matchWeek(f.w), a = m.by[sid], done = !st.skip && (st.d || !!a);
  const k = sessKind(s), K = KIND[k] || KIND.easy, str = hasEx(s), logged = S.sets.filter(x => x.sid===sid && !x.del);
  if(ui.sstepFor !== sid){ ui.sstepFor = sid; ui.sstep = done ? 'eval' : ''; }
  let cur = ui.sstep || ''; if(cur === 'start' && !str && !done && !v6Live(sid)) ui.v6live[sid] = {t0: Date.now(), acc: 0, paused: false};
  const started = done || !!v6Live(sid) || logged.length > 0;
  if(cur === 'eval' && !done) cur = ''; if(cur === 'log' && !started) cur = '';
  if(v6clockT){ clearInterval(v6clockT); v6clockT = null; }
  $('htitle').textContent = 'Training';
  const pill = st.skip ? '<span class="pill o">vervallen</span>' : done ? '<span class="pill g">gedaan</span>' : started ? '<span class="pill v6live"><i></i>bezig</span>' : '<span class="pill">gepland</span>';
  let h = '<div class="v6sess" id="v6sess" style="--tc:'+(TYPE_COLOR[s.t]||'#6b7280')+'"><div class="v6k">'+(TYPE_ICON[s.t]||'')+'<span>'+esc((s.t==='race' ? 'Wedstrijd' : TYPE_LABEL[s.t] || s.t)+', '+fullDay(f.date).toLowerCase())+'</span>'+pill+'</div>';
  h += '<h2 class="v6sth">'+esc(st.alt && !done ? st.alt : s.title)+'</h2>'+(st.alt && !done ? '<p class="small">Aangepast, was '+esc(s.title)+'</p>' : '');
  h += '<nav class="v6jr" aria-label="Trainingsstappen">'+V6STEPS.map(([key, l], i) => { const ok = i < 2 || (i === 2 && started) || (i === 3 && done);
    const on = key === cur; const att = str && key === 'start' ? 'data-logger="'+sid+'"' : 'data-sstep="'+key+'"';
    return ok ? '<button '+att+(on ? ' aria-current="step" class="on"' : '')+'><b>'+(i+1)+'</b>'+l+'</button>' : '<span aria-disabled="true" title="'+(i === 3 ? 'Pas na afronden of Strava' : 'Eerst starten')+'"><b>'+(i+1)+'</b>'+l+'</span>'; }).join('')+'</nav>';
  let body = '', dock = '';
  if(cur === ''){
    body = briefHtml(f, true)+'</div>';
    if(st.skip) dock = '';
    else if(done) dock = '<button class="btn pri" data-sstep="eval">Evaluatie bekijken</button>';
    else if(str) dock = '<button class="btn pri" data-logger="'+sid+'">Start logger</button>';
    else if(s.rt) dock = '<button class="btn pri" data-rtstart="'+s.rt+'" data-rtkey="'+s.rt+'" data-rtdate="'+f.date+'">Start routine</button>';
    else if(!['rest'].includes(s.t)) dock = '<button class="btn pri" data-sstep="start">'+(s.t==='race' ? 'Start wedstrijdmodus' : 'Start training')+'</button>';
  } else if(cur === 'start'){
    let L = v6Live(sid); if(!L){ ui.v6live = ui.v6live || {}; L = ui.v6live[sid] = {t0: Date.now(), acc: 0, paused: false}; }
    const lim = briefLims(s, k), rules = briefRules(s, f.date, k), cues = (s.cues || K.cues).slice(0, 2);
    body = '<div class="v6now"><span class="small">Verstreken</span><div class="v6clock" id="v6clock" aria-live="off">'+fmtSec(v6El(L))+'</div>'
      +'<div class="v6lims">'+lim.map(([l, v, u]) => '<div><span>'+esc(l)+'</span><b>'+esc(v)+'</b><i>'+esc(u)+'</i></div>').join('')+'</div></div>'
      +(s.detail ? '<div class="card"><span class="eyebrow">Opbouw</span><div class="det">'+esc(s.detail)+'</div></div>' : '')
      +(cues.length ? '<div class="card"><span class="eyebrow">Let op</span><ol class="cues">'+cues.map(c => '<li>'+esc(fill(c, s))+'</li>').join('')+'</ol></div>' : '')
      +'<div class="card"><span class="eyebrow">Als het anders loopt</span><div class="ifs">'+rules.map(([x, y, c]) => '<div class="if'+c+'"><span>'+esc(x)+'</span><b>'+esc(y)+'</b></div>').join('')+'</div></div>'
      +'<p class="small">Deze klok loopt alleen zolang de app open is. De meting zelf komt van je horloge en Strava.</p>';
    dock = '<div class="row nw"><button class="btn" data-v6lp="'+sid+'">'+(L.paused ? 'Hervat' : 'Pauze')+'</button><button class="btn pri" data-sstep="log">Training afronden</button></div>';
    if(!L.paused) v6clockT = setInterval(() => { const el = document.getElementById('v6clock'); const LL = v6Live(sid); if(!el || !LL){ clearInterval(v6clockT); v6clockT = null; return; } el.textContent = fmtSec(v6El(LL)); }, 1000);
  } else if(cur === 'log'){
    let data = '';
    if(str){ const ws = logged.filter(x => work(x) && !x.wu), vol = ws.reduce((p, x) => p + (Number(x.kg)||0)*(Number(x.reps)||0), 0);
      data = '<div class="card"><span class="eyebrow">Uit de logger</span><dl class="v6wbar"><div class="v6m"><dt>Werksets</dt><dd class="n">'+ws.length+'</dd></div><div class="v6m"><dt>Volume</dt><dd class="n">'+fmtN(Math.round(vol))+'<span class="u">kg</span></dd></div></dl>'
        +(ws.length ? '' : '<p class="small">Nog geen sets gelogd. <button class="btn link" data-logger="'+sid+'">Naar de logger</button></p>')+'</div>'; }
    else if(a) data = '<div class="card"><span class="eyebrow">Binnengehaald uit Strava</span><div class="small">'+actLine(a)+'</div>'+zonesHtml(a)+'</div>';
    else data = '<div class="card"><span class="eyebrow">Nog niet binnen</span><p class="small">Strava heeft deze training nog niet. Wacht even, of vul hem zelf in.</p><div class="row"><button class="btn" data-cardio="'+sid+'">Zelf invullen</button></div></div>';
    const L = v6Live(sid); const mins = st.min != null ? st.min : L ? String(Math.max(1, Math.round(v6El(L)/60))) : '';
    data += '<div class="card"><span class="eyebrow">Hoe zwaar was het?</span><div class="small" style="display:flex;align-items:center">RPE sessie'+infoBtn('rpe')+'</div>'+infoBox('rpe')
      +'<div class="chips sm">'+[1,2,3,4,5,6,7,8,9,10].map(r => '<button class="chip'+(st.rpe===r?' on':'')+'" data-srpe="'+sid+'" data-v="'+r+'">'+r+'</button>').join('')+'</div>'
      +(a ? '' : '<label class="small" for="v6min">Duur in minuten</label><input class="num" id="v6min" type="text" inputmode="numeric" data-min="'+sid+'" value="'+esc(mins)+'">')
      +'<label class="small" for="v6note">Notitie</label><textarea id="v6note" data-note="'+sid+'" rows="2" placeholder="Wat viel op?">'+esc(st.note||'')+'</textarea></div>';
    data += '<div class="card"><span class="eyebrow">Wat er daarna gebeurt</span><p class="small">De app zet plan en uitvoering naast elkaar (automatisch berekend). Je coach beoordeelt de sessie in de weekcheck-in van zondag.</p></div>';
    body = data; dock = '<button class="btn pri" data-v6save="'+sid+'">'+(done ? 'Opslaan en evalueren' : 'Afronden en evalueren')+'</button>';
  } else {
    const rows = []; const iv = intervalEval(s, a), ef = easyFlag(s, a);
    let ev = '';
    if(a) ev += (planVsDone(s, a) || '<div class="small">'+actLine(a)+'</div>') + zonesHtml(a);
    if(str){ const ws = logged.filter(x => work(x) && !x.wu); ev += '<div class="small">'+ws.length+' werksets gelogd'+(ws.some(x => x.rir!=null) ? ', RIR '+[...new Set(ws.filter(x => x.rir!=null).map(x => x.rir))].sort().join('/') : '')+'.</div>'; }
    ev += '<div class="kv"><span>RPE<div class="small">plan '+esc(((s.detail||'').match(/RPE\s*([\d–-]+)/)||[])[1] || K.rpe)+'</div></span><b>'+(st.rpe ?? '–')+'</b></div>';
    if(st.min && !a) ev += '<div class="kv"><span>Duur<div class="small">plan '+(s.min||'–')+' min</div></span><b>'+esc(String(st.min))+' min</b></div>';
    body = '<div class="card" id="v6plan"><span class="eyebrow">Plan tegen uitvoering</span>'+verdictHtml(judgeSess(f, a))+ev+'</div>';
    const auto = []; if(ef) auto.push(['m', ef]); if(iv) auto.push([iv.good ? 'p' : 'm', iv.txt]);
    if(a && a.dec != null && ['easy','lang'].includes(k)) auto.push(['n', 'Hartslagdrift '+fmtN(a.dec)+'% (richtlijn onder 5%; telt niet mee in het doel).']);   /* v4.64: vuistregel, geen plus of min */
    body += '<div class="card" id="v6auto"><span class="eyebrow">Automatische analyse</span>'+(auto.length ? auto.map(([c, x]) => '<div class="pm '+c+'"><i>'+(c==='p'?'+':c==='n'?'·':'−')+'</i><div>'+esc(x)+'</div></div>').join('') : '<div class="small">Geen afwijkingen gevonden in de regels van de app.</div>')
      +(iv ? ivBars(iv) : '')+(a && a.laps ? '<details class="fold"><summary class="small">Ronden ('+a.laps.length+')</summary>'+lapsTable(a)+'</details>' : '')
      +'<div class="v6auto">Berekend uit je data en de regels van de app, geen oordeel van je coach.</div></div>';
    body += '<div class="card ok"><span class="eyebrow">Geslaagd als</span><div>'+esc(fill(s.success || K.ok, s))+'</div></div>';
    const les = briefLessons(s, a, planPace(s));
    let nx = null; for(const w of PLAN.weeks){ if(addDays(w.start, 6) < f.date) continue; for(const it of weekItems(w)) if(it.date > f.date && sessKind(it.s) === k && !(S.done[it.s.id]||{}).d && (!nx || it.date < nx.date)) nx = it; if(nx) break; }
    if(les.length || nx) body += '<div class="card" id="v6next"><span class="eyebrow">Wat neem je mee</span>'+les.map(x => '<div class="pm a"><i>→</i><div>'+esc(x.replace('Vorige keer', 'Deze keer').replace('Vandaag', 'Volgende keer').replace('Vorige lange duur', 'Deze lange duur'))+'</div></div>').join('')
      +(nx ? '<button class="v6nx" data-brief="'+nx.s.id+'"><b>'+esc(nx.s.title)+'</b><span>volgende vergelijkbare sessie, '+fmtDay(nx.date)+'</span></button>' : '')+'</div>';
    body += '<div class="card coach"><span class="eyebrow">Coach</span><div class="small">Nog niet beoordeeld door je coach. Deze sessie gaat mee in de weekcheck-in van zondag.</div></div>';
  }
  $('view').innerHTML = h + '<div class="v6sb">'+body+'</div>' + (dock ? '<div class="v6dock">'+dock+'</div>' : '') + '</div>';
}

/* v4.36: ochtendcheck als eigen scherm (nieuw ontwerp). Zelfde velden en opslag als de kaart (dailyCard), plus wat er
   vannacht gemeten is tegen je eigen normaal (baseline, vanaf 21 metingen) en wat de app ermee doet (advice). */
function rMcheck(){ const d = ui.mday || today(), x = dailyOf(d), b = baseline(d, 'rd'), ad = advice(d);
  $('htitle').textContent = 'Ochtendcheck';
  ui.dailyEdit[d] = true;
  const band = b ? [Math.max(0, Math.round(b.m-b.sd)), Math.min(100, Math.round(b.m+b.sd))] : null;
  let h = '<div class="v6mc" id="v6mc"><p class="v6mcd">'+esc(fullDay(d))+'</p>';
  if(x.src === 'oura' && x.rd != null){
    const vit = [['sl', 'Slaap', ''], ['hrv', 'HRV', 'ms'], ['rhr', 'Rusthart', '', true]].filter(q => x[q[0]] != null).map(q => v6Vital(d, q[0], q[1], q[2], q[3])).join('');
    h += '<section class="card" id="v6meas"><span class="eyebrow">Gemeten vannacht</span><div class="v6mm">'+v6Dial(x.rd, band, !!(ad && ad.lvl !== 'groen'))+(vit ? '<dl class="v6vit">'+vit+'</dl>' : '')+'</div>'
      +'<p class="small">Gemeten, Oura'+(band ? '. Streep en band: jouw normaal ('+band[0]+' tot '+band[1]+')' : '. Je eigen normaal verschijnt na 21 ochtenden met een meting')+'.</p></section>';
  } else h += '<section class="card" id="v6meas"><span class="eyebrow">Gemeten vannacht</span><p class="small">Geen ringdata voor deze ochtend. Vul readiness en slaapscore zelf in; het advies leunt dan op jouw invoer.</p></section>';
  h += dailyCard(d, d === today(), true);
  h += '<section class="card" id="v6mcwhat"><span class="eyebrow">Wat de app hiermee doet</span>'
    + (ad ? '<p class="small">Het advies hierboven komt uit een vaste regel van de app'+(ad.basis ? ' ('+esc(ad.basis)+')' : '')+'. Vraagt die om een aanpassing, dan staat het voorstel ook op Vandaag. Geen oordeel van je coach; jij beslist.</p>'
      : '<p class="small">Zodra je iets invult, rekent de app met een vaste regel uit of je zoals gepland kunt trainen. Geen oordeel van je coach; jij beslist.</p>') + '</section>';
  $('view').innerHTML = h + '</div>';
}

/* v4.37: tabs Coach en Seizoen (nieuw ontwerp). Alleen bestaande data: weekrapporten (regels van de app), wat de coach in
   het plan schreef (week.note, week.focus, review.changes), het regeladvies van vandaag, en het seizoen uit plan.json. */
const V6SRC = {meet:['Gemeten','v6s-m'], auto:['Automatisch berekend','v6s-a'], regel:['Regel in de app','v6s-r'], coach:['Coach (Claude)','v6s-c']};
function v6Src(k, extra){ const x = V6SRC[k]; return '<span class="v6src2 '+x[1]+'">'+x[0]+(extra ? ', '+esc(extra) : '')+'</span>'; }
/* v4.71.0 (R8b): een drempelvoorstel valt op, bovenaan Coach. Overnemen doe je zelf. */
function thrPropCard(){ const ps = thrProposals(); if(!ps.length) return '';
  return ps.map(p => { const s = thrState(p.k);
    return '<section class="card coach" id="thrprop_'+p.k+'" data-thrpropcard="'+p.k+'"><div class="v6hd"><span class="eyebrow">Voorstel: '+esc(s.l)+' bijstellen</span>'+v6Src('regel')+'</div>'
      + '<p>Nu '+esc(s.f(s.v))+', voorstel <b>'+esc(s.f(p.v))+'</b>.</p><p class="small">'+esc(p.why)+'. Berekend uit je trainingen, geen test. Overnemen verschuift je zones en beoordelingen.</p>'
      + '<div class="row"><button class="btn pri" data-thrprop="'+p.k+'" data-v="'+p.v+'">Neem '+esc(s.f(p.v))+' over</button><button class="btn" data-thrskip="'+p.k+'" data-v="'+p.v+'">Niet nu</button></div></section>'; }).join(''); }
function rCoachTab(){ $('htitle').textContent = 'Coach'; const t = today(), mon = mondayOf(t), w = weekByStart(mon), rw = addDays(mon, -7);   /* v4.43: deze week bovenaan, vorige week eronder */
  let h = '<div class="v6coach" id="v6coach">' + thrPropCard() + coachDash()   /* v4.66: de week in één blik, daarna wat er al stond; v4.71.0: drempelvoorstel bovenaan */
    + '<p class="v6legend">'+['meet','auto','regel','coach'].map(k => v6Src(k)).join('')+'</p>';
  if(w && (w.focus || w.note)) h += '<section class="card coach" id="v6focus"><div class="v6hd"><span class="eyebrow">Weekfocus, week '+Number(weekIdOf(mon).split('-W')[1])+'</span>'+v6Src('coach', 'plan '+PLAN.updated)+'</div>'
    + (w.focus ? '<p class="v6voice">'+esc(w.focus)+'</p>' : '') + (w.note ? '<p class="small" style="white-space:pre-line">'+esc(w.note)+'</p>' : '') + '</section>';
  if(w && w.days.length) h += '<div id="v6cwk">'+v6WeekBar(w)+'</div>';
  const ad = advice(t);
  h += '<section class="card" id="v6advt"><div class="v6hd"><span class="eyebrow">Advies vandaag</span>'+v6Src('regel')+'</div>'
    + (ad ? '<p>'+esc(ad.txt)+'</p><p class="small">'+(ad.why.length ? 'Vanwege '+esc(ad.why.join(', '))+'. ' : '')+'Een vaste regel ('+esc(ad.basis)+'), niet beoordeeld door je coach.</p>' : '<p class="small">Nog geen ochtendcheck vandaag. <button class="btn link" data-mcheck="'+t+'">Invullen</button></p>') + '</section>';
  const dec = []; for(const x of PLAN.weeks.slice().reverse()){ if(x.start > mon) continue; for(const c of ((x.review||{}).changes || [])) dec.push([x.start, c]); if(dec.length >= 5) break; }
  if(dec.length) h += '<section class="card" id="v6dec"><div class="v6hd"><span class="eyebrow">Beslissingen</span>'+v6Src('coach')+'</div>'
    + dec.slice(0, 5).map(([d, c]) => '<div class="io"><span>'+esc(fmtDay(d))+', '+esc(c[0])+'</span><b>'+esc(c[1])+'</b></div>').join('') + '</section>';
  /* v4.48 Wat terugkomt: de weekfocus van je coach van de afgelopen weken letterlijk naast elkaar; de app trekt geen conclusie */
  { const fx = PLAN.weeks.filter(x => x.start < mon && x.start >= addDays(mon, -28) && x.focus).reverse();
    if(fx.length >= 2) h += '<section class="card" id="v6recur"><div class="v6hd"><span class="eyebrow">Wat terugkomt</span>'+v6Src('coach')+'</div>'
      + '<details class="v6fold"><summary>Weekfocus van de afgelopen '+fx.length+' weken</summary>'
      + fx.map(x => '<div class="io"><span>Week '+Number(weekIdOf(x.start).split('-W')[1])+', '+esc(fmtDay(x.start))+'</span><b>'+esc(x.focus)+'</b></div>').join('') + '</details>'
      + why('De weekfocus zoals je coach hem schreef, de laatste weken onder elkaar. De app vergelijkt of beoordeelt niets: wat terugkomt, zie je zelf.') + '</section>'; }
  if(weekByStart(rw)) h += '<h2 class="v6sec" id="v6prev">Vorige week</h2>' + reviewHtml(rw, true);
  const past = []; for(let i = 1; i <= 3; i++){ const a = addDays(rw, -7*i); const R = weekReview(a); if(R) past.push([a, R]); }
  if(past.length) h += '<section class="card" id="v6past"><div class="v6hd"><span class="eyebrow">Eerdere rapporten</span>'+v6Src('auto')+'</div>'
    + past.map(([a, R]) => '<button class="v6li" data-review="'+a+'"><span><b>Week '+Number(weekIdOf(a).split('-W')[1])+'</b><span class="small">'+esc(fmtDay(a))+', '+esc(R.head)+'</span></span><span class="v6sc">'+(R.partial ? '…' : '+'+R.plus.length+' −'+R.minus.length)+'</span></button>').join('') + '</section>';
  h += '<section class="card" id="v6ask"><span class="eyebrow">De coach vragen</span>'
    + '<div class="row"><button class="btn pri" data-tab="check">Weekcheck-in</button><button class="btn" id="x_sunday">Kopieer weektekst</button></div></section>';
  $('view').innerHTML = h + '</div>'; }
/* v4.48: wedstrijden op Seizoen, met een detailpagina per wedstrijd. Alleen wat in plan.json en Strava staat. */
function raceShort(n){ return n.split(' – ')[0].replace(/\s*\(.*\)$/, ''); }
function raceAct(r){ const a = (STRAVA.activities||[]).filter(x => x.date === r.date); return a.find(x => x.race) || a.sort((p, q) => (q.km||0) - (p.km||0))[0] || null; }
function v6RaceList(){ const t = today(), R = (PLAN.races||[]).slice().sort((a, b) => a.date.localeCompare(b.date)); if(!R.length) return '';
  const up = R.filter(r => r.date >= t), past = R.filter(r => r.date < t);
  const row = r => { const dl = diffD(r.date, t);
    return '<button class="li v6race'+(r.prio ? ' p'+r.prio : '')+'" data-raceopen="'+r.date+'"><span class="v6rd">'+esc(fmtDay(r.date))+'</span><span class="grow"><b>'+esc(raceShort(r.name))+'</b>'
      + '<span class="small">'+(dl >= 0 ? (dl === 0 ? 'vandaag' : 'over '+dl+' dagen') : 'geweest')+'</span></span>'+(r.prio ? '<span class="prio">'+r.prio+'</span>' : '')+'</button>'; };
  return '<section class="card" id="v6races"><div class="v6hd"><span class="eyebrow">Wedstrijden</span>'+v6Src('coach', 'plan')+'</div><div class="list">'+up.map(row).join('')+'</div>'
    + (past.length ? '<details class="v6fold"><summary>Geweest ('+past.length+')</summary><div class="list">'+past.reverse().map(row).join('')+'</div></details>' : '')+'</section>'; }
function v6RaceDetail(date){ const t = today(); const r = (PLAN.races||[]).find(x => x.date === date); if(!r) return '';
  const dl = diffD(r.date, t), ph = (PLAN.season||[]).find(x => x.from <= r.date && r.date <= x.to);
  const w = weekByStart(mondayOf(r.date)); const a = r.date <= t ? raceAct(r) : null;
  let h = '<div class="v6rdet" id="v6race"><div class="row v6back" style="margin-top:0"><button class="btn link" data-raceclose="1">← Seizoen</button></div>'
    + '<section class="v6hero"><p class="small">'+esc(fullDay(r.date))+' '+r.date.slice(0, 4)+(r.prio ? ', prioriteit '+r.prio : '')+'</p><h2>'+esc(raceShort(r.name))+'</h2>'
    + (raceShort(r.name) !== r.name ? '<p class="v6hsub">'+esc(r.name)+'</p>' : '')+'<p class="v6hsub">'+(dl > 0 ? 'Over '+dl+' dagen' : dl === 0 ? 'Vandaag' : 'Geweest')+(ph ? ', fase '+esc(ph.name) : '')+'</p></section>';
  if(r.goal) h += '<section class="card coach" id="v6rgoal"><div class="v6hd"><span class="eyebrow">Doel</span>'+v6Src('coach', 'plan '+PLAN.updated)+'</div><p class="v6voice">'+esc(r.goal[0].toUpperCase()+r.goal.slice(1))+'</p></section>';
  if(a) h += '<section class="card" id="v6rres"><div class="v6hd"><span class="eyebrow">Uitslag</span>'+v6Src('meet', 'Strava')+'</div><p><b>'+esc(a.name)+'</b></p><p class="small">'+actLine(a)+'</p></section>';
  else if(r.date < t) h += '<section class="card" id="v6rres"><div class="v6hd"><span class="eyebrow">Uitslag</span></div><p class="small">Geen activiteit op deze dag in Strava.</p></section>';
  if(dl >= 0){ const tap = ['A', 'B'].includes(r.prio);
    h += '<section class="card" id="v6rprep"><div class="v6hd"><span class="eyebrow">Voorbereiding</span>'+v6Src('regel')+'</div>'
      + '<p>'+(tap ? 'Taper in de twee weken ervoor: minder loopvolume, intensiteit en frequentie houden.' : 'Prioriteit '+(r.prio||'C')+': geen taper, de wedstrijd past in de gewone trainingsweek.')+'</p>'
      + (w && w.days.length ? '<p class="small">Raceweek staat in je schema ('+esc(w.phase)+'). <button class="btn link" data-tab="week" data-wk="'+w.start+'">Bekijk de week</button></p>' : '<p class="small">De raceweek is nog niet uitgewerkt; je coach vult hem in als hij dichterbij komt.</p>')+'</section>';
    if(/Mozart/.test(r.name)) h += '<p class="small" style="margin:4px 2px">Mijlpalen richting deze wedstrijd staan op Seizoen.</p>'; }
  h += '<p class="small" id="v6rnoprof" style="margin:10px 2px">Geen hoogteprofiel of parcourskaart: daar zijn geen officiële routegegevens voor.</p>';
  return h + '</div>'; }
/* v4.48 opbouw tot de A-wedstrijd: uitgewerkte weken uit je schema, de rest het midden van de km-bandbreedte van de fase */
function v6PlanTotal(){ const t = today(), SE = PLAN.season||[]; const A = (PLAN.races||[]).find(r => r.prio === 'A' && r.date >= t); if(!A || !SE.length) return '';
  let tot = 0, nw = 0, ndet = 0; for(let m = mondayOf(t); m <= A.date; m = addDays(m, 7)){ const pw = weekByStart(m);
    if(pw && pw.days.length){ tot += weekStats(pw).runPlan; ndet++; } else { const ph = SE.find(x => x.from <= addDays(m, 3) && addDays(m, 3) <= x.to); if(ph && ph.km) tot += (ph.km[0] + ph.km[1]) / 2; } nw++; }
  if(!tot) return '';
  return '<section class="card" id="v6build"><div class="v6hd"><span class="eyebrow">Opbouw tot de start</span>'+v6Src('auto')+'</div>'
    + '<p><b>±'+Math.round(tot/10)*10+' km</b> lopen gepland in '+nw+' weken tot '+esc(raceShort(A.name))+'.</p>'
    + why(ndet+' '+(ndet === 1 ? 'week is' : 'weken zijn')+' uitgewerkt in je schema; voor de andere weken telt het midden van de bandbreedte van de fase. Een plan, geen voorspelling: het verandert na elke evaluatie. De gestippelde lijn in de grafiek hierboven is hetzelfde plan per week.') + '</section>'; }
function rSeasonTab(){ $('htitle').textContent = 'Seizoen'; const t = today();
  if(ui.race){ const d = v6RaceDetail(ui.race); if(d){ $('view').innerHTML = d; return; } ui.race = null; }
  const A = (PLAN.races||[]).find(r => r.prio === 'A' && r.date >= t) || (PLAN.races||[]).filter(r => r.date >= t).slice(-1)[0];
  let h = '<div class="v6season" id="v6season">';
  if(A){
    const nm = A.name.replace(/\s+\d.*$/, ''), sub = (A.name.match(/\d.*$/) || [''])[0];
    /* v4.49: één kop met de berg, en daarin de tellers (stonden eerst dubbel in "Op weg naar Mozart") */
    const left = diffD(A.date, t), nph = (PLAN.season||[]).filter(x => x.to >= t).length;
    h += '<section class="v6hero v6exp" id="v6hero"><img src="img/alps.jpg" alt="" width="1000" height="611" decoding="async"><div class="v6expi"><p class="small">Seizoen, hoofddoel</p><h2>'+esc(nm)+'</h2><p class="v6hsub">'+esc(fullDay(A.date))+(sub ? ', '+esc(sub) : '')+'</p>'
      + '<dl class="v6expc"><div><dd>'+left+'</dd><dt>dagen</dt></div><div><dd>'+Math.floor(left / 7)+'</dd><dt>weken opbouw</dt></div>'+(nph ? '<div><dd>'+nph+'</dd><dt>'+(nph === 1 ? 'fase' : 'fases')+'</dt></div>' : '')+'</dl>'
      + '<p class="v6credit">Beeld gemaakt met code: geen foto, geen bestaande berg en geen parcours.</p></div></section>'; }
  { let sh = seasonHtml() || '<div class="card mut">Nog geen seizoensplan.</div>'; const ix = sh.indexOf('<div class="card coach" id="phasenow"');
    sh = ix > 0 ? sh.slice(0, ix) + v6PlanTotal() + v6RaceList() + sh.slice(ix) : sh + v6PlanTotal() + v6RaceList(); h += sh; }
  { const mz = rInsight({mozart: true}); if(mz){ const ph = h.indexOf('<div class="card" id="formcheck"'); h = ph > 0 ? h.slice(0, ph) + mz + h.slice(ph) : h + mz; } }
  $('view').innerHTML = h + '</div>'; }

/* v4.38: Plan (nieuw ontwerp). Kop met fase en status, schakelaar compact/details, onder de dagen de verdeling van je
   looptijd (gemeten) en de weekfocus met beslissingen van je coach (uit plan.json). */
function v6PlanHead(w){ return '<div class="v6ph2"><span class="hchip">'+esc(w.phase)+'</span><span class="pill '+(w.status==='concept'?'o':'g')+'">'+(w.status==='concept'?'Concept':'Definitief')+'</span>'
  + '<div class="v6seg" role="group" aria-label="Weergave"><button data-v6pd="0" aria-pressed="'+!ui.v6pd+'">Compact</button><button data-v6pd="1" aria-pressed="'+!!ui.v6pd+'">Details</button></div></div>'; }
function v6PlanFoot(w){ let h = ''; const sp = intensitySplit(actsIn(w.start, addDays(w.start, 6)));
  if(sp.tot > 0){ const pc = k => Math.round(sp.t[k]/sp.tot*100);
    h += '<section class="card" id="v6int"><div class="v6hd"><span class="eyebrow">Looptijd deze week, '+pc('rustig')+'% rustig</span>'+v6Src('meet', 'Strava')+'</div>'+splitBar(pc('rustig'), pc('matig'), pc('hard'))+'</section>'; }
  const ch = ((w.review||{}).changes || []);
  if(w.focus || w.note) h += '<section class="card coach" id="coachnote"><div class="v6hd"><span class="eyebrow">Weekfocus</span>'+v6Src('coach', 'plan '+PLAN.updated)+'</div>'
    + '<p class="v6voice">'+esc(w.focus || w.note.split('\n')[0])+'</p>'
    + '<div class="row"><button class="btn link" data-tab="coach">Notitie en beslissingen bij de coach</button></div></section>';
  return h; }

/* v4.39: Wat wijkt af? Per kerncijfer de laatste 12 volle weken (weekgemiddelde) tegen je eigen band uit de 26 weken
   daarvoor: gemiddelde plus en min één standaardafwijking. Pas vanaf 8 weken met gegevens in die 26 weken. Puur rekenwerk. */
function v6Deviate(){ const t = today(), mon = mondayOf(t), N = [4, 12, 26, 52].includes(ui.v6per) ? ui.v6per : 12, NB = 26;   /* v4.49: periode te kiezen */
  const W = []; for(let i = N + NB; i >= 1; i--) W.push(addDays(mon, -7*i));
  const dayAvg = k => a => { const v = []; for(let i = 0; i < 7; i++){ const y = dailyOf(addDays(a, i))[k]; if(y != null) v.push(+y); } return v.length >= 3 ? v.reduce((p, q) => p + q, 0) / v.length : null; };
  /* geen Strava-weken vóór je eerste activiteit meetellen (fitheid is er in v4.42 uit: een trendcijfer past niet in een band) */
  const a0 = mondayOf((STRAVA.activities||[]).reduce((p, z) => z.date < p ? z.date : p, t));
  const M = [
    ['Km per week', 'km', 0, a => a < a0 ? null : weekDone(a).km, 1],
    ['Uren per week', 'u', 0, a => a < a0 ? null : actsIn(a, addDays(a, 6)).reduce((p, z) => p + (z.sec||0)/3600, 0), 1],
    ['Readiness', '', 1, dayAvg('rd'), 0],
    ['HRV', 'ms', 1, dayAvg('hrv'), 0],
    ['Rusthart', 'bpm', -1, dayAvg('rhr'), 1],
    ['Slaapscore', '', 1, dayAvg('sl'), 0]];
  const cells = [];
  for(const [lbl, unit, good, f, dec] of M){
    const vals = W.map(f), base = vals.slice(0, NB).filter(v => v != null), cur = vals.slice(NB);
    if(base.length < 8 || cur.filter(v => v != null).length < Math.min(6, N - 1)) continue;
    const m = base.reduce((p, q) => p + q, 0) / base.length, sd = Math.sqrt(base.reduce((p, q) => p + (q - m) ** 2, 0) / base.length);
    if(!(sd > 0)) continue;
    const lo = m - sd, hi = m + sd, out = cur.map(v => v != null && (v < lo || v > hi));
    const bad = good ? cur.filter(v => v != null && (good > 0 ? v < lo : v > hi)).length : 0, nOut = out.filter(Boolean).length;
    const cv = cur.filter(v => v != null), last4 = cur.slice(-4).filter(v => v != null), prev4 = cur.slice(-8, -4).filter(v => v != null);
    const av = a => a.reduce((p, q) => p + q, 0) / a.length;
    const now = cv[cv.length - 1], d = N >= 8 && last4.length && prev4.length ? av(last4) - av(prev4) : null;
    const fm = v => dec ? fmtN(Math.round(v * 10) / 10) : String(Math.round(v));
    const all = cv.concat([lo, hi]), mn = Math.min(...all), mx = Math.max(...all), rg = (mx - mn) || 1;
    const X = i => (4 + i * 152 / (N - 1)).toFixed(1), Y = v => (36 - (v - mn) / rg * 32).toFixed(1);
    let path = '', pen = false; cur.forEach((v, i) => { if(v == null){ pen = false; return; } path += (pen ? 'L' : 'M') + X(i) + ' ' + Y(v); pen = true; });
    const svg = '<svg viewBox="0 0 160 40" class="v6dvs" aria-hidden="true"><rect x="0" y="'+Y(hi)+'" width="160" height="'+(Y(lo) - Y(hi)).toFixed(1)+'" class="bd"/><path d="'+path+'" class="ln"/>'
      + cur.map((v, i) => v == null ? '' : '<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="'+(out[i] || i === N - 1 ? 2.6 : 0)+'" class="'+(out[i] ? 'o' : 'p')+'"/>').join('') + '</svg>';
    const txt = nOut ? nOut+' '+(nOut === 1 ? 'week' : 'weken')+' buiten je band'+(bad ? ', '+(bad === nOut ? 'allemaal' : bad)+' aan de ongunstige kant' : '') : 'alle weken binnen je band';
    cells.push('<div class="v6dvc'+(nOut ? ' off' : '')+'"><p class="v6dvl">'+esc(lbl)+'</p><p class="v6dvn">'+fm(now)+(unit ? '<span class="u">'+unit+'</span>' : '')
      + (d != null ? '<span class="dl">'+(d >= 0 ? '+' : '−')+fm(Math.abs(d))+'</span>' : '')+'</p>'+svg+'<p class="v6dvt">'+esc(txt)+'</p></div>'); }
  if(!cells.length && N === 12) return '';
  const seg = '<div class="v6seg" role="group" aria-label="Periode" id="v6per">'+[[4, '4 wk'], [12, '12 wk'], [26, '26 wk'], [52, '1 jaar']].map(([n, l]) => '<button data-v6per="'+n+'" aria-pressed="'+(n === N)+'">'+l+'</button>').join('')+'</div>';
  return '<section class="card" id="v6dev"><div class="v6hd"><h3>Wat wijkt af?</h3>'+v6Src('auto')+'</div>' + seg
    + '<p class="small">Je laatste '+(N === 52 ? 'jaar' : N+' weken')+' tegen je eigen normaal uit het halfjaar ervoor. Oranje valt erbuiten.</p>'
    + (cells.length ? '<div class="v6dvg">'+cells.join('')+'</div>' : '<p class="small">Nog te weinig gegevens: voor '+(N === 52 ? '1 jaar' : N+' weken')+' vergelijkt de app met het halfjaar ervóór, dus zijn er ongeveer '+(N+26)+' weken met gegevens nodig.</p>')+why('Per kerncijfer de gekozen volle weken tegen een band uit het halfjaar ervoor: je gemiddelde plus en min de gewone schommeling. Alleen bij readiness, HRV, rusthart en slaap zegt de app welke kant ongunstig is; bij volume niet, want meer of minder kan allebei de bedoeling zijn. Het kleine getal (vanaf 12 weken) is de laatste 4 weken tegen de 4 weken daarvoor. Buiten je band is een signaal om naar te kijken, geen oordeel.')+'</section>'; }

/* v4.40: Meer als lijst (nieuw ontwerp). Snel loggen, routines van vandaag (uit plan.json, zelfde keuze als op Vandaag),
   koppelingen met de echte laatste update. Alles daaronder (export, agenda, herstel, instellingen) blijft zoals het was. */
function v6Li(attrs, ic, t, sub, tail){ return '<button class="v6li v6mi" '+attrs+'><span class="v6mic" aria-hidden="true">'+ic+'</span><span class="v6mt"><b>'+esc(t)+'</b><span class="small">'+sub+'</span></span><span class="v6mtail" aria-hidden="true">'+(tail||'›')+'</span></button>'; }
function v6MeerTop(){ const t = today(), st = S.settings, dx = dailyOf(t), mchk = dx.rd != null || dx.sl != null;
  const ag = ms => { if(!ms) return 'nog nooit'; const d = new Date(ms); return (iso(d) === t ? 'vandaag ' : fmtDay(iso(d))+' ')+d.toLocaleTimeString('nl-NL', {hour:'2-digit', minute:'2-digit'}); };
  let h = '<section class="card v6menu" id="v6quick"><h3>Snel loggen</h3>'
    + v6Li('data-tab="log"', '⇄', 'Krachtsessie loggen', 'opent de logger')
    + v6Li('data-manual="1"', '⟿', 'Duursessie handmatig', 'als Strava niets heeft')
    + v6Li('data-mcheck="'+t+'"', '☼', 'Ochtendcheck', mchk ? 'vandaag ingevuld, tik om te wijzigen' : 'nog niet ingevuld vandaag')
    + v6Li('data-tab="check"', '▦', 'Weekcheck-in', 'zondag, voor de coach, met je beschikbaarheid')+'</section>';
  const ids = dailyList(t).concat(['REC_ROLL', 'REC_DOWN']).filter((x, i, a) => a.indexOf(x) === i && rtDef(x, t));
  if(ids.length) h += '<section class="card v6menu" id="v6rts"><h3>Routines</h3>' + v6Li('data-hmopen="1" id="v6hm"', '✚', 'Herstel en mobiliteit', 'alle routines met uitleg, video en lichaamskaart', '▶') + ids.map(id => { const r = rtDef(id, t), on = rtDone(t, id), n = weekCount(t, id);
      return v6Li('data-rtstart="'+id+'" data-rtkey="'+id+'" data-rtdate="'+t+'"', on ? '✓' : '▷', r.n.replace('Mobiliteit · ', 'Mobiliteit ').replace(/ \(.*\)/, ''), r.min+' min'+(n ? ', '+n+' keer deze week' : '')+(on ? ', vandaag gedaan' : ''), '▶'); }).join('') + '</section>';
  const sv = STRAVA.updated ? esc(String(STRAVA.updated).replace('T', ' ').slice(0, 16)) : 'onbekend';
  h += '<section class="card v6menu" id="v6links"><h3>Koppelingen</h3>'
    + '<div class="v6li v6mi"><span class="v6mic" aria-hidden="true">⟳</span><span class="v6mt"><b>Strava</b><span class="small">'+(st.strava ? linkLine('strava') : 'niet verbonden; strava.json bijgewerkt '+sv)+'</span></span></div>'
    + '<div class="v6li v6mi"><span class="v6mic" aria-hidden="true">◉</span><span class="v6mt"><b>Oura via je Sheet</b><span class="small">'+(!st.sheetUrl ? 'niet ingesteld' : st.oura ? linkLine('oura') : 'uit')+'</span></span></div>'
    + '<div class="v6li v6mi"><span class="v6mic" aria-hidden="true">⇅</span><span class="v6mt"><b>Google Sheet</b><span class="small">'+(!st.sheetUrl ? 'niet ingesteld' : S.queue.length ? S.queue.length+' wijziging(en) wachten op sync' : 'alles verstuurd')+'</span></span></div></section>';
  return h; }

/* v4.58 proef: bewegende figuur in de routinespeler (alleen nieuw ontwerp).
   Per oefening twee houdingen (gewrichten in een vlak van 220×120, hoofd links, vloer y=104).
   Herhalingen: de figuur beweegt heen en weer. Houden (sec): klaar maken = beweging voordoen, bezig = eindhouding vast.
   Kant rechts = gespiegeld. Bij 'minder beweging' staat de eindhouding stil. Getekend, geen beelden van derden. */
const FIG = (() => {
  const quad = {N:[70,64], P:[140,64], E1:[70,84], W1:[70,103], E2:[76,84], W2:[76,103], K1:[140,103], F1:[176,103], K2:[146,103], F2:[182,103]};
  const sup = {N:[60,98], P:[116,98], H:[40,94], E1:[84,103], W1:[106,102], E2:[86,103], W2:[108,102]};
  return {
    catcow: {per:4, A:Object.assign({}, quad, {C:[105,40], H:[52,82]}), B:Object.assign({}, quad, {N:[70,66], P:[140,66], C:[105,86], H:[50,50]}), cue:'Rond omhoog, dan rustig hol. Klein en zonder pijn.'},
    curlup: {per:5, A:Object.assign({}, sup, {C:[88,98], K1:[150,72], F1:[172,103], K2:[156,99], F2:[198,100]}), B:Object.assign({}, sup, {N:[66,87], H:[49,79], C:[92,95], K1:[150,72], F1:[172,103], K2:[156,99], F2:[198,100]}), cue:'Alleen hoofd en schouders een paar cm. Rug blijft hol op je handen.'},
    sideplank: {per:4, A:{H:[48,64], N:[60,78], C:[90,90], P:[120,100], E1:[60,103], W1:[88,103], E2:[84,78], W2:[112,90], K1:[152,101], F1:[188,102], K2:[152,98], F2:[188,99]},
      B:{H:[48,64], N:[60,78], C:[90,83], P:[120,88], E1:[60,103], W1:[88,103], E2:[86,70], W2:[116,82], K1:[154,95], F1:[188,102], K2:[154,92], F2:[188,99]}, cue:'Heup omhoog tot je lijf één rechte lijn is.'},
    birddog: {per:5, A:Object.assign({}, quad, {C:[105,62], H:[50,62]}), B:Object.assign({}, quad, {C:[105,62], H:[50,62], E1:[48,63], W1:[24,61], K2:[172,63], F2:[206,61]}), hi:['leg2'], cue:'Arm en tegenovergesteld been lang, bekken blijft stil.'},
    bridge: {per:4, A:Object.assign({}, sup, {C:[88,98], E1:[86,103], W1:[110,103], E2:[88,103], W2:[112,103], K1:[148,70], F1:[166,103], K2:[152,72], F2:[170,103]}),
      B:Object.assign({}, sup, {P:[115,79], C:[88,89], E1:[86,103], W1:[110,103], E2:[88,103], W2:[112,103], K1:[152,66], F1:[166,103], K2:[156,68], F2:[170,103]}), cue:'Billen aanspannen, heup omhoog tot schouder, heup en knie op één lijn.'}
  }; })();
function figHtml(st, phase){ if(!v6On() || !FIG[st.k]) return '';
  return '<figure class="rpfig" id="rpfig" data-k="'+st.k+'" data-ph="'+phase+'" data-hold="'+(st.sec ? 1 : 0)+'" data-side="'+(st.side||'')+'" aria-label="'+esc(FIG[st.k].cue)+'">'
    + '<svg viewBox="0 0 220 120" role="img" aria-hidden="true"><line class="fl" x1="6" y1="107" x2="214" y2="107"/><g class="fg"></g></svg>'
    + '<figcaption>'+esc(FIG[st.k].cue)+'</figcaption></figure>'; }
function figPose(A, B, t){ const o = {}; for(const k in A){ const b = B[k] || A[k]; o[k] = [A[k][0] + (b[0]-A[k][0])*t, A[k][1] + (b[1]-A[k][1])*t]; } return o; }
function figDraw(){ const el = document.getElementById('rpfig'); if(!el){ figDraw.on = false; return; } requestAnimationFrame(figDraw);
  const f = FIG[el.dataset.k]; if(!f) return; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hold = el.dataset.hold === '1' && el.dataset.ph === 'work';
  const t = still || hold ? 1 : (1 - Math.cos(2*Math.PI*(performance.now()/1000)/f.per))/2;
  const p = figPose(f.A, f.B, t); const C = p.C || [(p.N[0]+p.P[0])/2, (p.N[1]+p.P[1])/2];
  const L = (a, b, c) => '<path class="'+c+'" d="M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' L'+b[0].toFixed(1)+' '+b[1].toFixed(1)+'"/>';
  const lc = n => (f.hi||[]).includes(n) ? 'bd' : 'far';
  const g = el.querySelector('.fg'); if(el.dataset.side === 'rechts') g.setAttribute('transform', 'translate(220 0) scale(-1 1)'); else g.removeAttribute('transform');
  g.innerHTML = L(p.N, p.E2, 'far')+L(p.E2, p.W2, 'far')+L(p.P, p.K2, lc('leg2'))+L(p.K2, p.F2, lc('leg2'))
    + '<path class="bd" d="M'+p.N[0].toFixed(1)+' '+p.N[1].toFixed(1)+' Q'+C[0].toFixed(1)+' '+C[1].toFixed(1)+' '+p.P[0].toFixed(1)+' '+p.P[1].toFixed(1)+'"/>'
    + L(p.N, p.H, 'bd')+'<circle class="hd" cx="'+p.H[0].toFixed(1)+'" cy="'+p.H[1].toFixed(1)+'" r="9"/>'
    + L(p.P, p.K1, 'bd')+L(p.K1, p.F1, 'bd')+L(p.N, p.E1, 'bd')+L(p.E1, p.W1, 'bd'); }
new MutationObserver(() => { if(!figDraw.on && document.getElementById('rpfig')){ figDraw.on = true; requestAnimationFrame(figDraw); } }).observe(document.documentElement, {childList:true, subtree:true});
