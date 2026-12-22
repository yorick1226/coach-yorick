/* v6.js — nieuw ontwerp (Amethyst), alleen actief met Meer → Weergave aan.
   Leest dezelfde data en regels als de rest van de app; voegt geen regels of data toe.
   Fase 2: statusblok op Vandaag (wijzerplaat, oordeel, vitale cijfers tegen jouw normaal). */

function v6On(){ return S.settings.look === 'amethyst'; }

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
  if(v != null){ const m = pt(v, R-13); t += '<path d="'+arc(0, Math.max(.5, v), R-13)+'" fill="none" stroke="'+col+'" stroke-width="2" stroke-linecap="round"/><circle cx="'+m[0].toFixed(1)+'" cy="'+m[1].toFixed(1)+'" r="3.5" fill="'+col+'"/>'; }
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
  const work = items.filter(i => !['rest'].includes(i.s.t) && !(S.done[i.s.id]||{}).skip);
  const isDone = i => { const st = S.done[i.s.id]||{}; return !st.skip && (st.d || !!m.by[i.s.id]); };
  const open = work.filter(i => !isDone(i));
  const b = baseline(d, 'rd'); const norm = b ? 'Herstel ligt binnen je normaal.' : 'Readiness '+(x.rd ?? '–')+'. Jouw normaal is bekend na 21 ochtendchecks.';
  const adapted = Object.entries(S.done).some(([sid, v]) => v.auto && sid.startsWith(d));
  if(!filled) return ['Eerst je ochtendcheck', 'Twintig seconden. Daarna staat het advies klaar.'];
  if(work.length && work.every(isDone)) return [work.length > 1 ? 'Alles gedaan vandaag' : 'Training gedaan', 'Rustig aan de rest van de dag.'];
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
    + (filled ? ((vit => vit ? '<dl class="v6vit">'+vit+'</dl>' : '')([['sl', 'Slaap', ''], ['hrv', 'HRV', 'ms'], ['rhr', 'Rusthart', '', true]].filter(q => x[q[0]] != null).map(q => v6Vital(d, q[0], q[1], q[2], q[3])).join('')))
      + '<p class="v6src"><span>'+src+(b ? ', streep: jouw normaal' : '')+'</span><button class="btn link" data-dailyedit="'+d+'">Wijzig check</button></p>' : '')
    + '</div></section>';
}

/* Fase 3: logger. Grote stappenteller voor de eerstvolgende set. Stuurt de bestaande invoervelden van die rij aan
   (zelfde opslag, zelfde logSet); voegt geen eigen data toe. */
function v6StepBar(s, e, code, R, hasKg, rk, doneN){
  if(!v6On() || !R.length) return '';
  const r = R[0], X = EXN(code), u = unitOf(code), ul = u==='kg' ? 'reps' : u==='s' ? 'sec' : u;
  const f = v => v==null || v==='' ? '–' : String(v).replace('.', ',');
  const cell = (fld, lbl, v) => '<div class="v6sc"><span class="l">'+lbl+'</span><button class="v6b" data-v6st="'+rk+'|'+fld+'|-1" aria-label="'+lbl+' omlaag">−</button><output data-v6o="'+rk+'|'+fld+'">'+f(v)+'</output><button class="v6b" data-v6st="'+rk+'|'+fld+'|1" aria-label="'+lbl+' omhoog">+</button></div>';
  return '<div class="v6step" id="v6step_'+esc(code)+'"><div class="v6sh">'+(r.wu ? 'Opwarmset' : 'Set '+(doneN+1)+' van '+Math.max(e.s||0, doneN+R.filter(x => !x.wu).length))+'</div>'
    + '<div class="v6sg">'+(hasKg ? cell('kg', 'kg', r.kg) : '')+cell('reps', ul, r.reps)+'</div>'
    + '<button class="btn pri v6log" data-v6log="'+esc(code)+'">Log set</button></div>';
}
function v6Step(ds){ const [sid, c, fld, dir] = ds.v6st.split('|'); const k = 0;
  const inp = document.querySelector('[data-r'+(fld==='kg'?'kg':'reps')+'="'+sid+'|'+c+'|'+k+'"]'); if(!inp) return;
  const st = fld==='kg' ? (EXN(c).inc || 1) : 1; const cur = num(inp.value);
  let v = (cur==null ? 0 : cur) + Number(dir)*st; v = Math.max(0, Math.round(v*100)/100);
  inp.value = String(v).replace('.', ','); inp.dispatchEvent(new Event('input', {bubbles:true}));
  const o = document.querySelector('[data-v6o="'+sid+'|'+c+'|'+fld+'"]'); if(o) o.textContent = String(v).replace('.', ','); }
function v6Log(code){ const b = document.querySelector('[data-rset="'+code+'"][data-k="0"]'); if(b) b.click(); }
document.addEventListener('input', ev => { const ds = (ev.target && ev.target.dataset) || {}; const key = ds.rkg || ds.rreps; if(!key || !v6On()) return;
  const [sid, c, k] = key.split('|'); if(k !== '0') return; const o = document.querySelector('[data-v6o="'+sid+'|'+c+'|'+(ds.rkg?'kg':'reps')+'"]'); if(o) o.textContent = ev.target.value || '–'; });

/* Fase 4: Plan. Weekbalk met wat gedaan is tegen wat gepland staat. Alleen cijfers die al in weekStats/weekDone/intensitySplit zitten. */
function v6WeekBar(w){
  if(!v6On() || !w || !w.days.length) return '';
  const st = weekStats(w), wd = weekDone(w.start), sp = intensitySplit(actsIn(w.start, addDays(w.start, 6)));
  const meter = (lbl, done, plan, fmt) => { const p = plan > 0 ? Math.min(100, done/plan*100) : 0;
    return '<div class="v6m"><dt>'+lbl+'</dt><dd class="n">'+fmt(done)+(plan > 0 ? '<span class="u">van '+fmt(plan)+'</span>' : '')+'</dd><dd class="t" aria-hidden="true"><i style="width:'+p.toFixed(0)+'%"></i></dd></div>'; };
  let h = '<dl class="v6wbar" id="v6wbar">'+meter('Sessies', st.sessDone, st.sessPlan, v => String(v))+meter('Lopen', wd.km, st.runPlan, v => fmtN(v)+' km');
  if(sp.tot > 0) h += '<div class="v6m"><dt>Rustig gelopen</dt><dd class="n">'+Math.round(sp.t.rustig/sp.tot*100)+'%<span class="u">van je looptijd</span></dd><dd class="t" aria-hidden="true"><i style="width:'+(sp.t.rustig/sp.tot*100).toFixed(0)+'%"></i></dd></div>';
  else h += '<div class="v6m none"><dt>Rustig gelopen</dt><dd class="n">–</dd><dd class="small">nog geen loopjes</dd></div>';
  return h+'</dl>';
}
