'use strict';
/* ---------- check-in + beschikbaarheid ---------- */
function bodyCard(){
  const b = S.body.slice().sort((p,q)=> p.date.localeCompare(q.date)); const last = b.filter(x=>x.w).pop(); const ib = b.filter(x=>x.ssm).pop();
  let h = '<div class="card" id="bodycard"><details id="bodydet"'+(ui.bodyOpen?' open':'')+'><summary id="bodysum"><b>Lichaam</b> <span class="small">'+(last?'laatst '+fmtN(last.w)+' kg':'gewicht wekelijks')+'</span></summary>';
  h += '<div class="row nw"><div><label class="f">Gewicht (kg)</label><input type="text" inputmode="decimal" id="b_w" placeholder="'+(last?fmtN(last.w):'77,0')+'"></div><div><label class="f">Taille (cm)</label><input type="text" inputmode="decimal" id="b_waist" placeholder="opt."></div></div>';
  h += '<div class="row nw"><div><label class="f">Borst</label><input type="text" inputmode="decimal" id="b_chest" placeholder="opt."></div><div><label class="f">Arm</label><input type="text" inputmode="decimal" id="b_arm" placeholder="opt."></div><div><label class="f">Bovenbeen</label><input type="text" inputmode="decimal" id="b_thigh" placeholder="opt."></div></div>';
  h += '<div class="row"><button class="btn pri" id="b_save">Bewaar meting</button></div>';
  h += '<div class="small" style="margin-top:6px">'+(last?'Laatste: '+fmtN(last.w)+' kg ('+fmtDay(last.date)+')':'Nog geen gewicht')+(ib?' · InBody '+fmtDay(ib.date)+': SSM '+fmtN(ib.ssm)+' kg, vet '+fmtN(ib.fatp)+'%':'')+'</div>';
  h += '<details style="margin-top:8px"><summary class="small">InBody-meting toevoegen of importcode plakken</summary>';
  h += '<div class="row nw"><div><label class="f">Datum</label><input type="date" id="ib_d" value="'+today()+'"></div><div><label class="f">Gewicht</label><input type="text" inputmode="decimal" id="ib_w"></div></div>';
  h += '<div class="row nw"><div><label class="f">SSM (kg)</label><input type="text" inputmode="decimal" id="ib_ssm"></div><div><label class="f">Vet (kg)</label><input type="text" inputmode="decimal" id="ib_fk"></div><div><label class="f">Vet %</label><input type="text" inputmode="decimal" id="ib_fp"></div></div>';
  h += '<div class="row"><button class="btn" id="ib_save">Bewaar InBody</button></div><label class="f">Importcode (begint met YB1:)</label><textarea id="ib_code"></textarea><div class="row"><button class="btn" id="ib_import">Importeer</button></div></details></details></div>';
  return h; }
function addBody(rec){ rec.ts = Date.now(); rec.id = rec.id || 'b|'+rec.date+'|'+(rec.src||'')+'|'+rec.ts; const i = S.body.findIndex(x => x.date===rec.date && (x.src||'')===(rec.src||''));
  if(i>=0) S.body[i] = Object.assign({}, S.body[i], rec); else S.body.push(rec); enqueue('body', rec.id, rec.date, rec); }
function importBody(code){ try { let c = String(code).trim(); if(c.startsWith('YB1:')) c = c.slice(4); const arr = JSON.parse(decodeURIComponent(escape(atob(c)))); arr.forEach(addBody); toast(arr.length+' metingen geïmporteerd'); return arr.length; } catch(e){ toast('Ongeldige code'); return 0; } }
function mobCard(){ const T = PLAN.mobTests||[]; if(!T.length) return ''; const L = (S.mob||[]).slice().sort((a,b)=>a.date.localeCompare(b.date)); const last = L[L.length-1], first = L[0];
  const due = !last || diffD(today(), last.date) >= 28;
  let h = '<div class="card" id="mobcard"><details'+(ui.mobOpen?' open':'')+'><summary><b>Mobiliteitstest</b> <span class="small">elke 4 weken · '+(last?'laatste '+fmtDay(last.date):'nulmeting')+'</span></summary>';
  for(const t of T) h += '<div style="border-top:1px solid var(--line);margin-top:8px;padding-top:6px"><b style="font-size:15px">'+esc(t.n)+'</b> <span class="small">doel '+esc(t.goal)+(last && last[t.k]!=null ? ' · vorige '+fmtN(last[t.k])+' '+t.u : '')+'</span><div class="small">'+esc(t.how)+' <a href="'+VID(t.q)+'" target="_blank" rel="noopener">▶ video</a></div><input type="text" inputmode="decimal" id="mt_'+t.k+'" placeholder="'+t.u+'"></div>';
  h += '<div class="row"><button class="btn pri" id="mt_save">Bewaar test</button></div>';
  if(first && last && first!==last) h += '<div class="small" style="margin-top:6px">Sinds '+fmtDay(first.date)+': '+T.filter(t => first[t.k]!=null && last[t.k]!=null).map(t => t.n.split(' (')[0]+' '+(last[t.k]-first[t.k]>=0?'+':'')+fmtN(last[t.k]-first[t.k])+' '+t.u).join(' · ')+'</div>';
  return h+'</details></div>'; }
function rCheck(){
  if(!ui.chkWeek){ const t = today(), mon = mondayOf(t), dow = (parseD(t).getDay()+6)%7; const prev = addDays(mon,-7);
    ui.chkWeek = (dow <= 1 && !S.checkins[weekIdOf(prev)]) ? prev : mon; }
  const wid = weekIdOf(ui.chkWeek); $('htitle').textContent = 'Check-in week '+wid.split('-W')[1];
  const ci = S.checkins[wid]; const qv = ci ? ci.qv : QV_CURRENT; const a = (ci && ci.a) || {};
  let h = '<div class="card"><div class="mut">Week van '+fmtDay(ui.chkWeek)+' t/m '+fmtDay(addDays(ui.chkWeek,6))+'. Trainingen, Strava, ochtendchecks en pijn gaan automatisch mee; jij geeft alleen je oordeel.</div></div>';
  { const ns = [0,1,2,3,4,5,6].map(k => addDays(ui.chkWeek, k)).map(dd => [dd, (dailyOf(dd).note||'').trim()]).filter(x => x[1]);
    if(ns.length) h += '<div class="card" id="cknotes"><b>Je dagboek deze week</b><div class="small">Gaat mee in de weekexport naar je coach.</div>'+ns.map(([dd, t]) => '<div class="kv" style="align-items:flex-start"><span class="small" style="flex:none;min-width:64px">'+fmtDay(dd)+'</span><span style="white-space:pre-wrap">'+esc(t)+'</span></div>').join('')+'</div>'; }
  if(qv >= 3){ h += '<div class="card" id="ckq">';
    for(const q of QSETS[qv]){ h += '<div style="margin-bottom:10px"><b style="font-size:15px">'+esc(q.q)+'</b>';
      if(q.t==='scale'){ h += '<div class="chips sm">'; for(let i=q.min;i<=q.max;i++) h += '<button class="chip'+(a[q.k]===i?' on':'')+'" data-ck="'+q.k+'" data-cv="'+i+'">'+i+'</button>'; h += '</div>'; }
      else if(q.t==='pick') h += '<div class="chips">'+q.opts.map(o => '<button class="chip'+(a[q.k]===o?' on':'')+'" style="flex:1;font-size:15px" data-ck="'+q.k+'" data-cvs="'+esc(o)+'">'+esc(o)+'</button>').join('')+'</div>';
      else if(q.t==='area') h += '<textarea data-ct="'+q.k+'" style="margin-top:6px;min-height:60px" placeholder="Bijv. iets wat opviel, wensen voor volgende week">'+esc(a[q.k]||'')+'</textarea>';
      h += '</div>'; }
    h += '</div>'; }
  else for(const q of QSETS[qv]){
    if(q.t==='avail') continue; // v1-beschikbaarheid: oude antwoorden blijven in export; invoer loopt via het blok hieronder
    h += '<div class="card"><b>'+esc(q.q)+'</b>';
    if(q.t==='scale'){ h += '<div class="chips">'; for(let i=q.min;i<=q.max;i++) h += '<button class="chip'+(a[q.k]===i?' on':'')+'" data-ck="'+q.k+'" data-cv="'+i+'">'+i+'</button>'; h += '</div>'; }
    else if(q.t==='pick') h += '<div class="chips">'+q.opts.map(o => '<button class="chip'+(a[q.k]===o?' on':'')+'" style="flex:1;font-size:15px" data-ck="'+q.k+'" data-cvs="'+esc(o)+'">'+esc(o)+'</button>').join('')+'</div>';
    else if(q.t==='text') h += '<input type="text" data-ct="'+q.k+'" value="'+esc(a[q.k]||'')+'" style="margin-top:8px">';
    else if(q.t==='area') h += '<textarea data-ct="'+q.k+'" style="margin-top:8px">'+esc(a[q.k]||'')+'</textarea>';
    h += '</div>';
  }
  h += availHtml(addDays(ui.chkWeek,7));
  h += mobCard();
  h += bodyCard();
  const w = weekByStart(ui.chkWeek); const st = w && w.days.length ? weekStats(w) : null;
  if(st) h += '<div class="card small">Automatisch: sessies '+st.sessDone+'/'+st.sessPlan+' · '+fmtN(st.runDone)+' km · '+Math.round(st.vertDone)+' hm · belasting '+Math.round(st.load)+(st.rd.length?' · Oura readiness gem. '+avg(st.rd):'')+(st.sl.length?' · slaap '+avg(st.sl):'')+'</div>';
  if(v6On()) h += '<div class="v6hd" style="margin:16px 2px 4px"><h3 style="margin:0">Weektekst voor de coach</h3></div><p class="small" style="margin:0 2px 8px">Dit plak je in het gesprek met Claude. Eerst de feiten uit je data, daarna jouw input, apart van elkaar.</p>';
  h += '<div class="row"><button class="btn pri" id="x_sunday">'+(v6On() ? 'Kopieer weektekst' : '📋 Kopieer zondag-export')+'</button>'+(v6On() ? '<button class="btn" id="x_view">Bekijk eerst</button>' : '')+'</div><textarea id="x_out" readonly style="margin-top:10px;min-height:90px" placeholder="Export verschijnt hier; plak hem in de chat."></textarea>';
  $('view').innerHTML = h;
}
const SLOT_SHORT = {'Alleen ochtend':'Ochtend', 'Alleen avond':'Avond'};
/* beschikbaarheid: per dag alleen ochtend / avond / niet. Lange trainingen plant de coach altijd in het weekend. */
function slotOf(x){ if(!x) return null; if(x.no) return 'Niet'; if(x.am && x.pm) return '2×'; if(x.am) return 'Alleen ochtend'; if(x.pm) return 'Alleen avond'; return x.slot || null; }
function availHtml(nextMon){
  const nid = weekIdOf(nextMon); const av = S.avail[nid] || {d:{}, n:''};
  let h = '<div class="card" id="avail"><b>Beschikbaarheid week '+nid.split('-W')[1]+'</b><div class="small">Tik wanneer je kunt. Niets aangetikt = zoals gewoonlijk. Ik plan de trainingen; lange trainingen altijd in het weekend.</div>';
  for(let i=0;i<7;i++){ const dd = addDays(nextMon,i); const x = (av.d||{})[i] || {};
    const c = (k, lbl) => '<button class="chip'+(x[k]?' on':'')+'" data-avt="'+k+'" data-av="'+nid+'" data-i="'+i+'">'+lbl+'</button>';
    h += '<div class="avday"><b>'+fmtDay(dd)+'</b><div class="avrow3">'+c('am','Ochtend')+c('pm','Avond')+c('no','Niet')+'</div></div>'; }
  h += '<label class="f">Bijzonderheden (optioneel)</label><input type="text" data-avn="'+nid+'" value="'+esc(av.n||'')+'" placeholder="bijv. do pas na 20:00, za bruiloft">';
  { const nw = v6On() && weekByStart(nextMon); const cf = nw && nw.days.length ? availConflicts(nw) : []; if(cf.length) h += '<div class="small v6cf" id="v6avcf"><b>Past niet bij het schema dat al klaarstaat:</b> '+cf.map(esc).join(' ')+' De coach ziet dit in de weektekst.</div>'; }
  h += '</div>';
  return h;
}
function availConflicts(w){ const av = S.avail[w.id]; if(!av || !av.d) return []; const out = [];
  for(let i=0;i<7;i++){ const x0 = av.d[i]; const x = x0 && Object.assign({}, x0, {slot: slotOf(x0)}); if(!x || (!x.slot && !x.min)) continue; const dd = addDays(w.start,i);
    const its = weekItems(w).filter(it => it.date===dd && !['rest'].includes(it.s.t) && !isSkipped(it.s.id)); const mins = its.reduce((p,it)=>p+(it.s.min||0),0);
    if(x.slot==='Niet' && its.length) out.push(fmtDay(dd)+': niet beschikbaar, maar '+its.length+' sessie(s) gepland.');
    else if(['1×','Alleen ochtend','Alleen avond'].includes(x.slot) && its.filter(it=>it.s.t!=='mobility').length > 1) out.push(fmtDay(dd)+': '+x.slot+', maar '+its.length+' sessies gepland.');
    if(num(x.min) && mins > num(x.min)) out.push(fmtDay(dd)+': max '+x.min+' min, gepland ± '+mins+' min.'); }
  return out; }
function setAvail(nid, i, patch){ const av = S.avail[nid] || (S.avail[nid] = {d:{}, n:''}); if(i==null) Object.assign(av, patch); else av.d[i] = Object.assign({}, av.d[i]||{}, patch); av.ts = Date.now(); enqueue('avail', nid, nid, av); }
function setAns(k, v){ const wid = weekIdOf(ui.chkWeek); const ci = S.checkins[wid] || (S.checkins[wid] = {qv:QV_CURRENT, a:{}});
  ci.a[k] = v; ci.ts = Date.now(); enqueue('checkin', wid, ui.chkWeek, ci); }
function setPains(d, p){ const x = S.daily[d] || (S.daily[d] = {}); if(Object.keys(p).length){ x.pains = p; x.pain = Math.max(...Object.values(p)); } else { delete x.pains; delete x.pain; } x.ts = Date.now(); enqueue('daily', d, d, x); }
/* v4.27: dagboek. Korte vrije tekst per dag, opgeslagen als dailyOf(d).note (zelfde dagrecord als de ochtendcheck),
   dus mee in de wachtrij naar tabblad 'daily' van de Sheet, in de back-up en in de zondag-export (weekText). Nooit in de repo. */
const NOTE_MAX = 1000;
function diaryCard(d){ const v = dailyOf(d).note || '';
  /* v4.46 (nieuw ontwerp): dicht tenzij je aan het schrijven bent; met knop Opslaan, daarna klapt hij weer in */
  if(v6On() && v && !(ui.noteOpen||{})[d]) return '<div class="card v6dn" id="dnote"><div class="v6dnh"><b>Dagboek</b><button class="btn link" data-noteopen="'+d+'">Wijzig</button></div><p class="v6dnt">'+esc(v)+'</p></div>';
  if(v6On() && (v || (ui.noteOpen||{})[d])) return '<div class="card v6dn" id="dnote"><label for="dnote_t"><b>Dagboek</b> <span class="small">'+(d===today() ? 'vandaag of gisteren' : fmtDay(d))+'</span></label>'
    + '<textarea id="dnote_t" data-dnote="'+d+'" maxlength="'+NOTE_MAX+'" rows="3" placeholder="Bijv. slecht geslapen door werk, kuit voelde stijf na de duurloop">'+esc(v)+'</textarea>'
    + '<div class="row"><button class="btn pri" data-notesave="'+d+'">Opslaan</button></div><p class="small">Gaat mee naar je Sheet en de weekcheck-in.</p></div>';
  if(!v && !(ui.noteOpen||{})[d]) return '<div class="card" id="dnote" style="padding:4px 12px"><button class="btn link" style="width:100%;justify-content:flex-start" data-noteopen="'+d+'">＋ Dagboek: kort iets over vandaag of gisteren</button></div>';
  return '<div class="card" id="dnote"><label for="dnote_t"><b>Dagboek</b> <span class="small">'+(d===today() ? 'vandaag of gisteren' : fmtDay(d))+', optioneel</span></label>'
    + '<textarea id="dnote_t" data-dnote="'+d+'" maxlength="'+NOTE_MAX+'" rows="'+(v ? 3 : 2)+'" placeholder="Bijv. slecht geslapen door werk, kuit voelde stijf na de duurloop, druk weekend">'+esc(v)+'</textarea>'
    + '<div class="small">Gaat mee naar je Google Sheet en de weekcheck-in voor je coach. Niet in de openbare repo.</div></div>'; }
function setDaily(d, k, v){ const x = S.daily[d] || (S.daily[d] = {}); if(v===null) delete x[k]; else x[k] = v; x.ts = Date.now(); enqueue('daily', d, d, x); }

/* ---------- export ---------- */
/* v4.15 (fase 4): FEITEN-blok bovenaan de export. Alleen getallen, geen oordelen; de coach neemt ze over en rekent niet opnieuw. */
function factsBlock(start){ const L = []; const t = today(); const end = addDays(start, 6), upto = end < t ? end : t;
  const wk = i => addDays(start, -7*i); const lbl = a => 'W'+weekIdOf(a).split('-W')[1];
  const runsAll = (STRAVA.activities||[]).filter(x => RUNS.includes(x.sport)).map(x => ({date:x.date, km:x.km||0}))
    .concat(S.cardio.filter(c => !c.del && ['run','trail'].includes(c.sport) && !(c.sid && (STRAVA.activities||[]).some(a => a.date===c.date && RUNS.includes(a.sport)))).map(c => ({date:c.date, km:c.km||0})));
  const W = []; for(let i=11;i>=0;i--){ const a = wk(i); W.push(Object.assign({a}, weekDone(a))); }
  const cur = W[11], prev = W.slice(0,11), avgOf = (xs, k) => xs.length ? xs.reduce((p,x) => p+x[k], 0)/xs.length : 0;
  const p3 = avgOf(prev.slice(-3), 'km'), p4 = avgOf(prev.slice(-4), 'km'), p11 = avgOf(prev, 'km'); const top = prev.reduce((b,x) => !b || x.km > b.km ? x : b, null);
  const pct = (a, b) => b > 0 ? (a >= b ? '+' : '')+Math.round((a/b-1)*100)+'%' : 'n.v.t.';
  L.push('FEITEN (berekend door de app t/m '+fmtDay(upto)+'; neem deze getallen over en reken ze niet opnieuw uit)');
  if(end >= t) L.push('- Let op: deze week loopt nog; cijfers van deze week zijn tot en met vandaag.');
  L.push('- Lopen km/week, 12 weken: '+W.map(x => lbl(x.a)+' '+fmtN(x.km)).join(' · '));
  const part = end >= t;
  L.push('- Lopen deze week '+fmtN(cur.km)+' km · gem. vorige 3 wk '+fmtN(p3)+(part ? ' (week loopt nog: geen vergelijking)' : ' ('+pct(cur.km, p3)+'; grens +30%)')+' · gem. vorige 4 wk '+fmtN(p4)+' · gem. vorige 11 wk '+fmtN(p11)+' · hoogste week daarvan '+(top ? fmtN(top.km)+' ('+lbl(top.a)+')' : '–'));
  { const wr = runsAll.filter(r => r.date >= start && r.date <= end).sort((p,q) => q.km - p.km)[0];
    if(wr){ const pr = runsAll.filter(r => r.date >= addDays(wr.date,-30) && r.date < wr.date).sort((p,q) => q.km - p.km)[0];
      L.push('- Langste loop deze week '+fmtN(wr.km)+' km ('+fmtDay(wr.date)+') · langste in de 30 dagen ervoor '+(pr ? fmtN(pr.km)+' km ('+fmtDay(pr.date)+') · verhouding '+Math.round(wr.km/pr.km*100)+'% (signaal > 110%)' : 'geen')); }
    else L.push('- Langste loop deze week: geen loop'); }
  { const h4 = avgOf(prev.slice(-4), 'hm'); L.push('- Hoogtemeters lopen deze week '+Math.round(cur.hm)+' · gem. vorige 4 wk '+Math.round(h4)+(h4 > 0 && !part ? ' · factor '+fmtN(cur.hm/h4)+'× (signaal > 2×)' : '')); }
  { const cat = sp => RUNS.includes(sp) || ['run','trail'].includes(sp) ? 'lopen' : /Ride/.test(sp) || sp==='bike' ? 'fietsen' : /Swim/.test(sp) || sp==='swim' ? 'zwemmen' : sp==='WeightTraining' ? 'kracht' : 'overig';
    const hrs = a => { const b = addDays(a,6), o = {lopen:0, fietsen:0, zwemmen:0, kracht:0, overig:0}; const m = matchWeek(weekByStart(a));
      for(const x of actsIn(a,b)) o[cat(x.sport)] += (x.sec||0)/3600; for(const c of manualUnlinked(a,b,m)) o[cat(c.sport)] += (c.sec||0)/3600; return o; };
    const hc = hrs(start), hp = [1,2,3,4].map(i => hrs(wk(i)));
    L.push('- Uren per sport deze week (gem. vorige 4 wk): '+Object.keys(hc).map(k => k+' '+fmtN(hc[k])+' ('+fmtN(hp.reduce((p,x) => p+x[k], 0)/4)+')').join(' · ')+' · kracht = Strava-krachtsessies'); }
  { const hard = {}; const w = weekByStart(start);
    for(const it of weekItems(w)){ const d = S.done[it.s.id]||{}; if(Number(d.rpe) >= 7 && it.date >= start && it.date <= end) hard[it.date] = (hard[it.date]||0)+1; }
    for(const c of S.cardio) if(!c.del && !c.sid && Number(c.rpe) >= 7 && c.date >= start && c.date <= end) hard[c.date] = (hard[c.date]||0)+1;
    const ds = Object.keys(hard).sort(); let run = 0, best = 0, prevD = null; for(const d of ds){ run = prevD && addDays(prevD,1)===d ? run+1 : 1; best = Math.max(best, run); prevD = d; }
    L.push('- Harde sessies (RPE ≥ 7) deze week: '+ds.reduce((p,d) => p+hard[d], 0)+(ds.length ? ' ('+ds.map(fmtDay).join(', ')+')' : '')+' · meeste harde dagen op rij: '+best+' · alleen sessies met ingevulde RPE'); }
  { const T = {}; for(let i=3;i>=0;i--){ const a = wk(i), w = weekByStart(a); if(!w) continue; const m = matchWeek(w);
      for(const it of weekItems(w)){ const s = it.s; if(['rest'].includes(s.t) || it.date > upto) continue; const d = S.done[s.id]||{}; const r = T[s.t] || (T[s.t] = {p:0, d:0, v:0});
        r.p++; if(d.skip) r.v++; else if(d.d || m.by[s.id]) r.d++; } }
    const nm = {run:'lopen', strength:'kracht', bike:'fietsen', swim:'zwemmen', hyrox:'hyrox', plyo:'plyo', mobility:'mobiliteit', race:'wedstrijd', sport:'sport'};
    L.push('- Trouw per sessietype, laatste 4 weken t/m vandaag (gedaan/gepland, vervallen): '+(Object.keys(T).length ? Object.entries(T).map(([k,r]) => (nm[k]||k)+' '+r.d+'/'+r.p+(r.v ? ' ('+r.v+' vervallen)' : '')).join(' · ') : 'geen plan')); }
  { const ms = ijkMeasurements(upto); const G = ijkCompare(ms); const L2 = [];
    for(const k of Object.keys(G).sort()){ const g = G[k], last = g[g.length-1]; const [kind, key] = k.split('|'); if(last.date < addDays(start, -28)) continue;
      L2.push(kind+' '+key+' '+(last.date >= start ? '' : '(geen nieuwe meting deze week; laatste) ')+ijkLine(last)); }
    L.push('- IJkmomenten: '+(L2.length ? L2.join(' | ') : 'geen meting in de laatste 4 weken')); }
  { const sg = loadSignals(weekByStart(start)); L.push('- Signalen (§5a) deze week: '+(sg.length ? sg.map(x => x.txt).join(' ') : 'geen')); }
  { const w = weekByStart(start), m = matchWeek(w); let nd = 0, oc = 0; for(let d = start; d <= upto; d = addDays(d,1)){ nd++; const y = dailyOf(d); if(y.rd!=null || y.sl!=null || y.legs!=null || y.pain!=null || y.pains) oc++; }
    let done = 0, rpe = 0, noLog = 0; for(const it of weekItems(w)){ const s = it.s, d = S.done[s.id]||{}; if(CALM.includes(s.t) || d.skip || !(d.d || m.by[s.id])) continue; done++; if(d.rpe) rpe++;
      if(hasEx(s) && !S.sets.some(x => x.sid===s.id && !x.del)) noLog++; }
    L.push('- Datakwaliteit deze week: ochtendcheck '+oc+'/'+nd+' dagen · RPE bij '+rpe+'/'+done+' gedane sessies · krachtsessies zonder gelogde sets '+noLog+' · Strava bijgewerkt '+(STRAVA.updated ? fmtDay(STRAVA.updated) : 'onbekend')+' · hartslag '+(HRSTATE.st==='ok' ? 'leesbaar' : HRSTATE.st)); }
  return L; }
/* v4.65 (R2): de zondagexport gaat naar je coach-chat en bevat geen gegevens uit de Strava-API (geen afstanden, tijden,
   hartslag, ronden of namen van Strava-activiteiten). Je coach haalt die zelf op met de Strava-connector.
   Eigen invoer blijft: afvinken, RPE, sets, zelf ingevulde cardio, ochtendcheck, Oura, pijn, routines en dagboek.
   weekText() zelf blijft de volledige tekst voor de app; exportText() maakt de versie voor buiten de app. */
let EXPORT_SIDS = null;
/* v4.66.2 (R7): ook niets wat van Strava-data is afgeleid (Strava API Policy 5.3, 1 juni 2026): geen [S]-markering en geen telling
   van niet geplande activiteiten. Wat op Strava staat, haalt de coach zelf op met de Strava-connector (de MCP mag, 3.5). */
function exportText(start){ const keep = STRAVA.activities;
  STRAVA.activities = []; EXPORT_SIDS = null;
  try { const t = weekText(start).split('\n').map(l => l.startsWith('Legenda: ') ? 'Legenda: [x] afgevinkt · [A] alternatief gekozen, niet afgevinkt · [–] niet uitgevoerd · [ ] niet afgevinkt (kan wel op Strava staan)' : l);
    t.splice(1, 0, 'Strava-gegevens staan niet in deze export, ook niet wat ervan is afgeleid. Haal activiteiten, afstand, tempo, hartslag en ronden op met de Strava-connector.');
    return t.join('\n'); }
  finally { STRAVA.activities = keep; } }
function weekText(start){
  const w = weekByStart(start); const wid = weekIdOf(start); const end = addDays(start, 6); const L = []; const m = matchWeek(w);
  L.push('WEEK '+wid+' ('+fmtDay(start)+' – '+fmtDay(end)+')'+(w?' · '+w.phase+' · '+w.status:'')+' · app '+APP_VERSION);
  L.push(''); L.push(...factsBlock(start));
  if(w && w.days.length){ const st = weekStats(w); const sp = st.split; const pains = {}; for(let i=0;i<7;i++){ const y = dailyOf(addDays(start,i)); for(const [k,v] of Object.entries(y.pains||{})) pains[k] = Math.max(pains[k]||0, v); }
    L.push(''); L.push('SAMENVATTING');
    L.push('- Naleving: '+st.sessDone+'/'+st.sessPlan+' sessies'+(st.skipped?' ('+st.skipped+' vervallen)':'')+' · lopen '+fmtN(st.runDone)+'/'+fmtN(st.runPlan)+' km · '+Math.round(st.vertDone)+' hm · '+fmtH(st.secDone));
    if(sp.tot) L.push('- Looptijd rustig/matig/hard: '+['rustig','matig','hard'].map(k=>Math.round(sp.t[k]/sp.tot*100)).join('/')+' %');
    L.push('- Rustige runs te hard: '+(st.easyFlags.length ? st.easyFlags.map(f => fmtDay(f.date)+' ('+f.txt.replace(/^.*?: /,'')+')').join('; ') : 'geen'));
    if(st.intv.length) L.push('- Intervallen: '+st.intv.map(x => fmtDay(x.date)+': '+x.iv.txt).join(' | '));
    L.push('- Pijn: '+(Object.keys(pains).length ? Object.entries(pains).map(([k,v])=>k+' max '+v).join(', ') : 'geen gemeld'));
    { let rp = 0, rd = 0, mp = 0, md = 0, wp = 0, wd = 0, rec = 0; for(let i=0;i<7;i++){ const dd = addDays(start,i); const dl = dailyList(dd); const x = S.rt[dd]||{};
        if(dl.some(k => /^RUG/.test(k))){ rp++; if(RUGV.some(k => x[k])) rd++; } for(const k of dl.filter(k => /^MOB/.test(k))){ mp++; if(x[k]) md++; }
        for(const it of weekItems(w).filter(z => z.date===dd)){ if(it.s.rt){ mp++; if(x[it.s.rt]) md++; } const wc = wuFor(it.s); if(wc && (S.done[it.s.id]||{}).d){ wp++; if(x[wc[0]+'@'+it.s.id]) wd++; } }
        rec += Object.keys(x).filter(k => /^(REC|X_)/.test(k)).length; }
      { const sw = staticWeek(start), g = PLAN.staticGoal||{}; if(Object.keys(g).length) L.push('- Statisch rekken (min/kant, doel '+Object.values(g)[0]+'): '+Object.keys(g).map(t => t+' '+fmtN(sw[t]||0)).join(', ')); }
      if(rp || mp) L.push('- Routines (vaste momenten): rug '+rd+'/'+rp+' · mobiliteit '+md+'/'+mp+' · warming-ups '+wd+'/'+wp+' (bij afgevinkte trainingen) · herstel '+rec+'×');
      /* v4.68 (I3a): routines die je los deed (o.a. vanuit Herstel en mobiliteit), buiten de vaste momenten hierboven */
      { const los = {}; for(let i=0;i<7;i++){ const dd = addDays(start,i); for(const k of Object.keys(S.rt[dd]||{})){ if(k.includes('@') || /^(MOB|RUG|REC|X_)/.test(k) || !RT()[k]) continue; los[k] = (los[k]||0) + 1; } }
        if(Object.keys(los).length) L.push('- Routines los gedaan: '+Object.entries(los).map(([k, n]) => RT()[k].n+(n > 1 ? ' '+n+'×' : '')).join(', ')); } }
    if(st.rd.length||st.sl.length) L.push('- Oura gem.: readiness '+(avg(st.rd)??'–')+', slaap '+(avg(st.sl)??'–'));
    const cf = availConflicts(weekByStart(addDays(start,7))||{id:''}); if(cf.length) L.push('- Conflicten volgende week: '+cf.join(' '));
    L.push(''); }
  L.push('Legenda: [x] afgevinkt · [S] alleen in Strava · [A] alternatief gekozen, niet afgevinkt · [–] niet uitgevoerd · [ ] niet gedaan');
  for(let i=0;i<7;i++){ const dd = addDays(start,i); const its = weekItems(w).filter(x => x.date===dd); const y = dailyOf(dd);
    const ex = m.extra.filter(x => x.date===dd); const hasD = y.rd!=null||y.sl!=null||y.legs!=null||y.pain!=null; const nt = (y.note||'').trim();
    if(!its.length && !ex.length && !hasD && !nt) continue;
    L.push(''); L.push(fmtDay(dd).toUpperCase()+(hasD ? '  [Oura readiness '+(y.rd??'–')+', slaap '+(y.sl??'–')+(y.hrv!=null?', HRV '+y.hrv:'')+(y.rhr!=null?', rust-HF '+y.rhr:'')+(y.legs!=null?', benen '+y.legs+'/5':'')+(y.pains?', pijn '+Object.entries(y.pains).map(([k,v])=>k+' '+v).join(', '):(y.pain!=null?', pijn '+y.pain+'/10':''))+']' : ''));
    if(nt) L.push('    Dagboek: '+nt.replace(/\s*\n+\s*/g, ' / '));
    for(const it of its){ const s = it.s, st = S.done[s.id] || {}, a = m.by[s.id];
      const mark = st.skip ? '[–]' : st.d ? '[x]' : (a || (EXPORT_SIDS && EXPORT_SIDS.has(s.id))) ? '[S]' : st.alt || st.inst ? '[A]' : '[ ]';
      L.push(mark+' '+s.title+(s.km?' (gepland '+fmtN(s.km)+' km)':'')+(it.date!==it.orig?' · verplaatst van '+fmtDay(it.orig):'')+(st.skip?' · niet uitgevoerd: '+st.skip+' (bewust overgeslagen)':'')+(st.miss?' · niet gedaan (bevestigd)':'')+(st.alt?' · ALTERNATIEF: '+st.alt:'')+(st.inst?' · ANDERS GEDAAN: '+instLine(st.inst):'')+(st.rpe?' · RPE '+st.rpe:'')+(st.min?' · '+st.min+' min':'')+(st.note?' · "'+st.note+'"':''));
      const efx = easyFlag(s, a), ivx = intervalEval(s, a); if(efx) L.push('    ⚠ '+efx); if(ivx) L.push('    Interval: '+ivx.txt);
      if(a){ L.push('    Strava: '+actLine(a)); if(a.laps) L.push('    Ronden: '+a.laps.map(l => l.m+'m '+fmtSec(l.sec)+(l.hr?'@'+l.hr:'')).join(', ')); }
      const sets = S.sets.filter(x => x.sid===s.id && !x.del).sort((a,b)=>a.ts-b.ts);
      if(sets.length){ const g = {}; for(const x of sets) (g[x.code] = g[x.code] || []).push((x.wu?'W ':'')+(x.kg?fmtKg(x.kg)+'×':'')+x.reps+(x.rir!=null?'@'+x.rir:'')+(x.sec?' ('+fmtSec(x.sec)+')':''));
        for(const c in g){ const pc = sets.find(x=>x.code===c).pc; const added = (S.extra[s.id]||[]).some(x=>x.c===pc); const bk = blocksOf(s).find(b => b.c===pc); L.push('    '+(bk ? bk.lbl+': ' : '')+EXN(c).n+(added?' (toegevoegd)':'')+(pc && pc!==c && !bk?' (i.p.v. '+EXN(pc).n+')':'')+': '+g[c].join(', ')); } }
      if(tickMode(s) && sets.length){ const tk = sessEx(s).filter(e => isTickBlk(s, e) && !S.exskip[s.id+'|'+e.c] && !sets.some(x => x.code===cOf(s.id, e)));
        const yes = tk.filter(e => blkTicked(s.id, e) || st.d || m.by[s.id]); if(yes.length) L.push('    Zoals voorgeschreven (afgevinkt, niet gelogd): '+yes.map(e => e.lbl+' '+EXN(cOf(s.id, e)).n.replace(/ \(.*\)$/,'')+' '+e.s+'×'+e.lo+(e.hi!==e.lo?'–'+e.hi:'')).join(', ')); }
      const skipped = sessEx(s).filter(e => S.exskip[s.id+'|'+e.c]).map(e => e.blk ? e.lbl : EXN(e.c).n); if(skipped.length) L.push('    Overgeslagen oefeningen: '+skipped.join(', '));
      if((st.d || m.by[s.id]) && hasEx(s) && !sets.length){ const L2 = sessEx(s).filter(e => !S.exskip[s.id+'|'+e.c]); L.push('    (afgevinkt zonder te loggen; telt als gepland: '+(st.alt ? 'eerste 3 oefeningen × 2 sets' : L2.map(e => EXN(cOf(s.id, e)).n.replace(/ \(.*\)$/,'')+' '+e.s+'×'+e.lo+(e.hi!==e.lo?'–'+e.hi:'')).join(', '))+')'); } }
    for(const a of ex) L.push('[+] Niet gepland, Strava: '+a.name+' · '+actLine(a));
  }
  const cs = S.cardio.filter(c => !c.del && c.date>=start && c.date<=end).sort((a,b)=>a.date.localeCompare(b.date));
  if(cs.length){ L.push(''); L.push('HANDMATIG GELOGD'); for(const c of cs) L.push('- '+fmtDay(c.date)+' '+c.sport+(c.race?' (wedstrijd/test)':'')+': '+[c.km?fmtN(c.km,2)+' km':'', c.sec?fmtSec(c.sec):'', c.hr?c.hr+' bpm':'', c.w?c.w+' W':'', c.hm?c.hm+' hm':'', c.rpe?'RPE '+c.rpe:''].filter(Boolean).join(' ')+(c.kh||c.wat?' · voeding '+(c.kh?c.kh+' g/u ':'')+(c.wat||'')+(c.maag?' maag '+c.maag+'/5':''):'')+(c.note?' · '+c.note:'')+' | berekend: '+calcCardio(c).join('; ').replace(/<[^>]+>/g,'')); }
  if(w && w.days.length){ const st = weekStats(w); L.push(''); L.push('WEEKCIJFERS (gepland → gedaan)');
    L.push('Sessies '+st.sessPlan+' → '+st.sessDone+' · Lopen '+fmtN(st.runPlan)+' → '+fmtN(st.runDone)+' km · Hoogtemeters '+st.vertPlan+' → '+Math.round(st.vertDone)+' · Tijd '+fmtH(st.minPlan*60)+' → '+fmtH(st.secDone)+' · sRPE '+Math.round(st.load));
    L.push('Krachtsets per groep: '+(Object.entries(st.groups).map(([g,n])=>g+' '+n).join(', ')||'–'));
    L.push('Krachtsets naar soort: '+setKindsLine(st.setKinds)+' (geschat telt niet mee in het doel)');   /* R3b */
    if(st.rd.length||st.sl.length) L.push('Oura gemiddeld: readiness '+(avg(st.rd)??'–')+', slaap '+(avg(st.sl)??'–')); }
  const ci = S.checkins[wid];
  L.push(''); if(ci){ L.push('CHECK-IN (vragenset v'+ci.qv+')'); for(const q of QSETS[ci.qv]){ let v = ci.a[q.k];
      if(q.t==='avail'){ if(!v) continue; const nm = addDays(start,7); v = [0,1,2,3,4,5,6].map(i => fmtDay(addDays(nm,i)).split(' ')[0]+': '+(v[i]||'–')).join(', ')+(v.n?' · '+v.n:''); }
      L.push('- '+q.q+': '+(v===undefined||v===''?'–':v)); } }
  else L.push('CHECK-IN: niet ingevuld');
  const nm = addDays(start,7), nid = weekIdOf(nm), av = S.avail[nid];
  L.push(''); L.push('BESCHIKBAARHEID '+nid);
  if(av){ for(let i=0;i<7;i++){ const x = (av.d||{})[i] || {}; L.push('- '+fmtDay(addDays(nm,i))+': '+(slotOf(x)||'zoals gewoonlijk')+(x.min?' · max '+x.min+' min':'')+(x.note?' · '+x.note:'')); } if(av.n) L.push('- Algemeen: '+av.n); }
  else L.push('- niet ingevuld');
  return L.join('\n');
}
/* Bouw de app-stand opnieuw op uit Sheet-rijen: {kind: [data, …]} (zie sync/Code.gs doGet). */
/* v4.53: rijen uit de Sheet lezen. Google Sheets maakt van een id als 2026-12-23 een datumcel; het script geeft die terug als
   "Wed Dec 23 2026 00:00:00 GMT+0100 (…)" of als ISO-tijd. Die worden weer een gewone datum. Staat dezelfde id er meer dan
   eens in (het script vond de datumcel niet terug en voegde een rij toe), dan telt de nieuwste: hoogste ts, anders de laatste. */
function sheetId(id){ id = String(id == null ? '' : id).trim();
  const m = id.match(/^[A-Z][a-z]{2} ([A-Z][a-z]{2}) (\d{1,2}) (\d{4}) \d{2}:\d{2}/), mi = m ? 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(m[1]) / 3 : -1;
  if(m && mi >= 0 && mi % 1 === 0) return m[3]+'-'+String(mi+1).padStart(2,'0')+'-'+m[2].padStart(2,'0');
  if(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(id)){ const t = new Date(id); if(!isNaN(t)) return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); }
  return id; }
function sheetRows(d, k){ const by = new Map();
  for(const r of (d && d[k]) || []){ let x = r.data; if(typeof x === 'string'){ try { x = JSON.parse(x); } catch(_){ x = null; } } const id = sheetId(r.id);
    if(!id || !x || typeof x !== 'object') continue; const o = by.get(id); if(!o || !(o.x.ts && x.ts && o.x.ts > x.ts)) by.set(id, {id, x}); }
  return [...by.values()]; }
function fromSheet(d){ const o = blank(); const R = k => sheetRows(d, k);
  for(const r of R('set')) o.sets.push(r.x);
  for(const r of R('cardio')) o.cardio.push(r.x);
  for(const r of R('body')) o.body.push(r.x);
  for(const [k, dst] of [['done','done'],['checkin','checkins'],['avail','avail'],['daily','daily'],['custom','custom'],['thr','thr']]) for(const r of R(k)) o[dst][r.id] = r.x;
  for(const r of R('move')) if(r.x.to) o.moves[r.id] = r.x.to;
  for(const r of R('sessmod')){ Object.assign(o.swaps, r.x.swaps||{}); if(r.x.extra && r.x.extra.length) o.extra[r.id] = r.x.extra; Object.assign(o.exskip, r.x.exskip||{}); }
  for(const r of R('mob')) o.mob.push(r.x);      /* v4.51: mobiliteitstests en routines gingen bij herstel verloren */
  for(const r of R('routine')) o.rt[r.id] = r.x;
  return migrate(o); }
/* v4.51: synchronisatie in twee richtingen. Regels per item: staat het nog in de wachtrij van dit toestel (nog niet in de
   Sheet), dan wint dit toestel. Anders wint de Sheet, behalve als beide een tijdstempel hebben en dit toestel nieuwer is.
   Wat alleen op dit toestel staat, blijft staan: samenvoegen haalt nooit iets weg dat de Sheet niet kent. */
function mergeRemote(d){
  const pend = new Set(S.queue.map(q => q.kind+'|'+q.id));
  const R = k => sheetRows(d, k);
  const take = (loc, rem) => !(loc && rem && loc.ts && rem.ts && loc.ts > rem.ts);
  const snap = () => JSON.stringify([S.sets, S.cardio, S.body, S.mob, S.done, S.checkins, S.avail, S.daily, S.custom, S.moves, S.swaps, S.extra, S.exskip, S.rt]);
  const before = snap();
  const list = (kind, arr, key) => { const ix = new Map(arr.map((x, i) => [String(x[key]), i]));
    for(const r of R(kind)){ if(pend.has(kind+'|'+r.id)) continue; const i = ix.get(r.id);
      if(i == null){ arr.push(r.x); ix.set(r.id, arr.length - 1); } else if(take(arr[i], r.x)) arr[i] = r.x; } };
  list('set', S.sets, 'id'); list('cardio', S.cardio, 'id'); list('body', S.body, 'id'); list('mob', S.mob, 'date');
  /* v4.52 ochtendcheck: een check met alleen Oura-cijfers (automatisch aangemaakt, op dit of een ander toestel) vervangt nooit
     een check met jouw eigen invoer. Dan wint de check met invoer en vult de app alleen ontbrekende Oura-cijfers aan; staat
     de Sheet daarbij achter, dan gaat de samengevoegde versie opnieuw naar de Sheet. */
  const OURA = ['rd', 'sl', 'hrv', 'rhr', 'temp'], auto = x => !!x && Object.keys(x).every(k => OURA.includes(k) || k === 'src' || k === 'ts'), dayDone = new Set();
  for(const r of R('daily')){ const loc = S.daily[r.id]; if(!loc || auto(loc) === auto(r.x)) continue;
    const mineWins = !auto(loc), base = mineWins ? loc : Object.assign({}, r.x), other = mineWins ? r.x : loc;
    for(const k of OURA) if(base[k] == null && other[k] != null) base[k] = other[k];
    S.daily[r.id] = base; dayDone.add(r.id);
    if(mineWins || pend.has('daily|'+r.id)){ base.ts = Math.max(base.ts||0, other.ts||0) + 1; enqueue('daily', r.id, r.id, base); } }
  for(const [kind, dst] of [['done','done'], ['checkin','checkins'], ['avail','avail'], ['daily','daily'], ['custom','custom'], ['routine','rt'], ['thr','thr']])
    for(const r of R(kind)){ if(pend.has(kind+'|'+r.id) || (kind === 'daily' && dayDone.has(r.id))) continue; if(take(S[dst][r.id], r.x)) S[dst][r.id] = r.x; }
  for(const r of R('move')){ if(pend.has('move|'+r.id)) continue; if(r.x.to) S.moves[r.id] = r.x.to; else delete S.moves[r.id]; }
  for(const r of R('sessmod')){ if(pend.has('sessmod|'+r.id)) continue; const sid = r.id, mine = k => k.startsWith(sid+'|');
    if(r.x.swaps){ for(const k of Object.keys(S.swaps)) if(mine(k)) delete S.swaps[k]; Object.assign(S.swaps, r.x.swaps); }
    if(r.x.exskip){ for(const k of Object.keys(S.exskip)) if(mine(k)) delete S.exskip[k]; Object.assign(S.exskip, r.x.exskip); }
    if(r.x.extra){ if(r.x.extra.length) S.extra[sid] = r.x.extra; else delete S.extra[sid]; } }
  const thrB = JSON.stringify(S.thr||{}); S.thr = S.thr || {};
  for(const r of R('thr')){ if(pend.has('thr|'+r.id)) continue; if(take(S.thr[r.id], r.x)) S.thr[r.id] = r.x; }
  if(JSON.stringify(S.thr) !== thrB) thrApplyRemote();
  return snap() !== before || JSON.stringify(S.thr) !== thrB; }
let pullBusy = false;
async function syncPull(force){ const st = S.settings; if(!st.sheetUrl || !navigator.onLine || pullBusy) return null;
  if(!force && Date.now() - (st.pullOk||0) < 2*60000) return null;
  pullBusy = true;
  try { const d = await sheetGet('all=1'); if(!d || d.error) throw new Error(d && d.error || 'leeg antwoord');
    const ch = mergeRemote(d); st.pullOk = Date.now(); st.pullErr = ''; save();
    const typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if(ch && !typing) rerender(); return {changed: ch}; }
  catch(e){ st.pullErr = String(e && e.message || e).slice(0, 140); save(); return null; }
  finally { pullBusy = false; } }
// v4.13: sleutels en de Sheet-URL gaan niet mee in de back-upcode; bij herstel blijven die van dit toestel staan.
const BK_SECRET = ['hrKey', 'sheetUrl', 'sheetKey'];
function backupCode(){ const o = JSON.parse(JSON.stringify(S)); for(const k of BK_SECRET) delete o.settings[k];
  return 'YC1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
function parseBackup(code){ code = code.trim(); if(code.startsWith('YC1:')) code = code.slice(4);
  const j = code.startsWith('{') ? code : decodeURIComponent(escape(atob(code))); const r = JSON.parse(j);
  if(!r || typeof r!=='object' || !('sets' in r)) throw new Error('Geen geldige back-up'); const o = migrate(r);
  const cur = (typeof S==='object' && S && S.settings) || {};
  for(const k of BK_SECRET) o.settings[k] = cur[k] || o.settings[k] || '';
  return o; }

/* v4.66.3 (R4): status per koppeling in Meer: laatst gelukt, laatste fout, wachten na 429, Oura achter */
/* v4.66.5 (R6): drempels met bron, datum en status; bevestigen met een methode; tegenstrijdige bronnen als melding */
function thrTrendLine(r){ if(!['ftp', 'lthr'].includes(r.k)) return ''; const t = thrTrend(r.k), wat = r.k === 'ftp' ? 'ritten buiten met vermogen (6 weken)' : 'runs met hartslag per seconde (8 weken)';
  let h = '<div class="small" data-thrt="'+t.st+'">Trend: '+(t.st === 'onvoldoende' ? 'onvoldoende gegevens ('+t.n+' '+wat+', minimaal '+t.need+')' : t.st === 'geen' ? 'geen aanwijzing voor een hogere waarde ('+t.n+' '+wat+')' : 'voorstel '+esc(r.f(t.v))+'; '+esc(t.why))+'</div>';
  if(t.ind && t.ind.pct <= -5) h += '<div class="small" data-thrind="1">Binnen (KICKR) kom je op ongeveer '+t.ind.v+' W, '+(-t.ind.pct)+'% lager. Dat kan aan de rol of aan de inspanning liggen; een test op de KICKR geeft zekerheid.</div>';
  if(t.st === 'voorstel') h += '<div class="row"><button class="btn pri" data-thrprop="'+r.k+'" data-v="'+t.v+'">Neem '+esc(r.f(t.v))+' over</button><button class="btn" data-thrskip="'+r.k+'" data-v="'+t.v+'">Niet nu</button></div>';
  return h; }
function thrCard(){ const rows = THR.map(D => thrState(D.k)), bad = rows.filter(r => r.conflicts.length).length;
  let h = '<div class="card" id="thrcard"><h3>Drempels</h3><div class="small">Eén waarde per drempel. De app neemt nooit zelf een waarde over'+(bad ? '; <span style="color:var(--warn)">'+bad+' met tegenstrijdige bronnen</span>' : '')+'.</div>';
  for(const r of rows){ const pill = r.st === 'bevestigd' ? '<span class="pill g">bevestigd</span>' : r.st === 'voorstel' ? '<span class="pill o">niet bevestigd</span>' : '<span class="pill">ontbreekt</span>';
    h += '<div class="thr" data-thr="'+r.k+'" data-st="'+r.st+'" style="border-top:1px solid var(--line);padding:9px 0"><div class="v6hd"><b>'+esc(r.l)+'</b>'+pill+'</div>'
      + '<div class="small">'+(r.v == null ? 'Geen waarde; vul hem in onder Instellingen.' : esc(r.f(r.v))+', bron: '+esc(r.from)+(r.conf ? '; bevestigd op '+esc(fmtDay(r.conf.date))+' ('+esc(r.conf.m)+')' : ''))+'</div>'
      + r.conflicts.map(c => '<div class="small" data-thrc="1" style="color:var(--warn)">Andere bron: '+esc(r.f(c.v))+' ('+esc(c.s)+')</div>').join('')
      + thrTrendLine(r);
    if(r.v != null && r.st !== 'bevestigd') h += '<div class="small" style="margin-top:6px">Bevestig '+esc(r.f(r.v))+', gemeten met:</div><div class="chips sm">'+THR_M.map(m => '<button class="chip" data-throk="'+r.k+'" data-m="'+m+'">'+m+'</button>').join('')+'</div>';
    h += '</div>'; }
  return h + why('Een drempel is alleen bevestigd als jij hem bevestigt, met hoe hij is bepaald. Een andere waarde in het schema of een voorstel uit een wedstrijd verschijnt hier als andere bron, maar verandert niets totdat jij hem overneemt. Pas in Strava zelf dezelfde waarden aan; de app kan Strava niet lezen of wijzigen.') + '</div>'; }
function linkLine(src){ const L = linkInfo(src), t = today();
  const when = ms => { if(!ms) return 'nog nooit'; const d = new Date(ms); return (iso(d) === t ? 'vandaag ' : fmtDay(iso(d))+' ')+d.toLocaleTimeString('nl-NL', {hour:'2-digit', minute:'2-digit'}); };
  let h = '<span class="lk" data-lk="'+src+'">Laatst gelukt: '+when(L.last);
  if(src === 'oura' && L.day) h += '; nieuwste dag '+esc(fmtDay(L.day));
  if(L.err) h += '<br><span style="color:'+(L.bad ? 'var(--bad)' : 'var(--mut)')+'" data-lkerr="'+(L.bad?1:0)+'">Laatste fout ('+when(L.err.ts)+'): '+esc(L.err.m)+'</span>';
  if(L.wait) h += '<br><span style="color:var(--warn)">Strava vraagt om te wachten; nieuwe poging om '+new Date(L.wait).toLocaleTimeString('nl-NL', {hour:'2-digit', minute:'2-digit'})+'</span>';
  if(L.stale) h += '<br><span style="color:var(--warn)">Geen Oura-gegevens van vandaag of gisteren</span>';
  if(src === 'strava' && S.settings.strava){ const b = S.settings.stravaBf, H = linkInfo('hist');
    h += '<br><span data-lk="hist">Geschiedenis'+(b && b.from ? ' vanaf '+esc(fmtDay(b.from))+' '+b.from.slice(0, 4) : '')+': '+(b ? b.n+' activiteiten, '+(b.finished ? 'compleet' : b.done ? 'ronden nog '+b.left+' activiteiten' : 'wordt elk uur aangevuld') : 'nog niet opgehaald')
      +r8Line()
      +(H.err ? '<br><span style="color:'+(H.bad ? 'var(--bad)' : 'var(--mut)')+'" data-lkerr="'+(H.bad?1:0)+'">Geschiedenis, laatste fout ('+when(H.err.ts)+'): '+esc(H.err.m)+'</span>' : '')+'</span>'; }
  return h + '</span>'; }
function rMeer(){
  $('htitle').textContent = 'Meer';
  const st = S.settings; const wk = mondayOf(today());
  const base = location.href.replace(/[#?].*$/,'').replace(/[^/]*$/,'');
  let h = v6On() ? v6MeerTop() : '<div class="card"><button class="btn" style="width:100%;margin-bottom:8px;text-align:left" data-tab="check">Weekcheck-in en beschikbaarheid</button><button class="btn" style="width:100%;margin-bottom:8px;text-align:left" data-tab="log">Krachtsessie loggen</button><button class="btn" style="width:100%;text-align:left" data-manual="1">Duursessie handmatig loggen</button></div>'+'';
  { const on = !!st.oura; h += '<div class="card" id="ouracard"><h3>Oura</h3>';
    if(!st.sheetUrl) h += '<div class="mut">Oura en Strava werken via je Google Sheet-script: vul eerst onder Instellingen de web-app-URL in.</div>';
    else h += '<div class="mut">'+(on ? 'Verbonden. Readiness, slaap, HRV en rust-HF komen elke ochtend vanzelf in je ochtendcheck. Zelf ingevulde waarden worden nooit overschreven.<br>'+linkLine('oura') : 'Niet verbonden. Na verbinden vult de app je ochtendcheck zelf in.')+'</div><div class="row"><button class="btn '+(on?'':'pri')+'" data-oura="1">'+(on?'Opnieuw verbinden':'Verbind Oura')+'</button>'+(on?'<button class="btn" data-ourapull="1">Nu ophalen</button>':'')+'</div>';
    h += '</div>'; }
  { const on = !!st.strava; h += '<div class="card" id="stravacard"><h3>Strava direct</h3>';
    if(!st.sheetUrl) h += '<div class="mut">Zie hierboven.</div>';
    else h += '<div class="mut">'+(on ? 'Verbonden. Na afvinken haalt de app je training direct uit Strava en opent de evaluatie.<br>'+linkLine('strava') : 'Niet verbonden. Nu komt Strava alleen \'s avonds binnen.'+(st.stravaErr ? '<br>'+linkLine('strava') : ''))+'</div><div class="row"><button class="btn '+(on?'':'pri')+'" data-strava="1">'+(on?'Opnieuw verbinden':'Verbind Strava')+'</button>'+(on?'<button class="btn" data-stravapull="1">Nu ophalen</button>':'')+'</div>';
    h += '</div>'; }
  h += '<div class="card"><h3>Week exporteren</h3><div class="mut">Zondag: plak dit in de chat (of gebruik de knop op Check-in).</div>';
  h += '<div class="row"><select id="x_week">'+[-1,0].map(o => { const s = addDays(wk, o*7); return '<option value="'+s+'"'+(o===0?' selected':'')+'>Week '+weekIdOf(s).split('-W')[1]+' ('+fmtDay(s)+')</option>'; }).join('')+'</select></div>';
  h += '<div class="row"><button class="btn pri" id="x_text">Kopieer weektekst</button><button class="btn" id="x_json">Kopieer back-upcode</button></div>';
  h += '<textarea id="x_out" readonly style="margin-top:10px;min-height:120px" placeholder="Hier verschijnt de export."></textarea>';
  h += v6On() ? '<div class="small">Zonder sleutels en Sheet-URL.</div>' : '<div class="small">De back-upcode bevat geen sleutels en geen Sheet-URL. Op een nieuw toestel vul je die na herstel opnieuw in onder Instellingen.</div>';
  h += '<div class="small">Laatste back-up: '+(st.lastBackup?fmtDay(iso(new Date(st.lastBackup))):'nooit')+'</div></div>';
  /* v4.75 (besluit Yorick 27 december 2026): het agenda-abonnement staat weer op de site, gebouwd bij de uitrol uit plan.json. */
  h += '<div class="card" id="ics_card"><h3>Agenda</h3><div class="mut">Eén keer abonneren; je agenda werkt zichzelf bij. Een iPhone ververst periodiek, dus een nieuwe week kan een paar uur later verschijnen. Had je je al geabonneerd? Dan loopt dat abonnement gewoon weer door.</div>';
  h += '<div class="row"><a class="btn pri" id="ics_sub" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="'+esc(base.replace(/^https?:/,'webcal:'))+'ics/all.ics">Abonneer op trainingsagenda</a></div>';
  h += '<div class="small">Let op: de agenda is openbaar, net als je schema op de site. Iedereen met het adres kan hem lezen.</div></div>';
  h += '<div class="card"><h3>Herstellen</h3><div class="mut">Plak een back-upcode (begint met YC1:).</div><textarea id="r_in" style="margin-top:8px"></textarea>';
  h += '<div class="row"><button class="btn '+(ui.restoreArmed?'bad':'warn')+'" id="r_go">'+(ui.restoreArmed?'Bevestig: alles vervangen':'Herstel back-up')+'</button></div>';
  if(st.sheetUrl) h += '<div class="row"><button class="btn" id="r_sheet">'+(ui.sheetArmed?'Bevestig: vervangen door Sheet-data':'Herstel uit Google Sheet')+'</button></div>';
  if(localStorage.getItem(KEY+'.undo')) h += '<div class="row"><button class="btn" id="r_undo">↶ Laatste herstel ongedaan maken</button></div>';
  h += '</div>';
  h += '<div class="card"><h3>Weergave</h3><div class="small">'+(v6On() ? 'Uitzetten geeft het oude ontwerp; je gegevens blijven gelijk.' : 'Het nieuwe ontwerp is standaard. Liever het oude terug? Zet het hier uit; je gegevens en alle functies blijven gelijk, en je kunt altijd weer wisselen.')+'</div>';
  h += '<div class="row"><button class="btn'+(v6On()?' pri':'')+'" id="s_look" aria-pressed="'+v6On()+'">Nieuw ontwerp: '+(v6On()?'aan':'uit')+'</button></div>'
    /* v4.70 (I5): de schakelaar is weg, herstel en mobiliteit is gewoon onderdeel van de app (laadt pas als je het opent). */
    + '<div class="row"><button class="btn" id="hm_open">Herstel en mobiliteit openen</button></div>'
    + '<label class="f"><input type="checkbox" data-vlg="vlag"'+(S.settings.veilig2 ? ' checked' : '')+'> Veiligheidsregels: advies bij klachten, en bellen bij een alarmsignaal</label>'
    + (S.settings.veilig2 ? '<div class="row"><button class="btn" data-vlg="form">Klacht of alarmsignaal melden</button><button class="btn" data-vlg="lijst">Open meldingen</button></div>' : '')+'</div>';
  h += thrCard();
  h += '<div class="card"><h3>Instellingen</h3><div class="small">Leeg = waarde uit het plan. Een waarde die je hier invult, telt als door jou bevestigd.</div>';
  h += '<div class="row"><div><label class="f">FTP (W)</label><input id="s_ftp" type="text" inputmode="numeric" placeholder="'+(PLAN?PLAN.athlete.ftp:'')+'" value="'+esc(st.ftp??'')+'"></div><div><label class="f">LTHR (bpm)</label><input id="s_lthr" type="text" inputmode="numeric" placeholder="'+(PLAN?PLAN.athlete.lthr:'')+'" value="'+esc(st.lthr??'')+'"></div></div>';
  h += '<div class="row"><div><label class="f">Grens rustige run: max gem. HF</label><input id="s_easy" type="text" inputmode="numeric" placeholder="145" value="'+esc(st.easyHr??'')+'"></div><div><label class="f">Maximale hartslag</label><input id="s_maxhr" type="text" inputmode="numeric" placeholder="onbekend" value="'+esc(st.maxHr??'')+'"></div></div>';
  h += '<label class="f">Drempeltempo (m:ss /km)</label><input id="s_tpace" type="text" inputmode="numeric" data-tm="s" autocomplete="off" placeholder="'+(PLAN?fmtSec(PLAN.athlete.tpace):'')+'" value="'+(st.tpace?fmtSec(st.tpace):'')+'">';
  h += '<label class="f">Google Sheet web-app-URL (optioneel)</label><input id="s_url" type="url" placeholder="https://script.google.com/macros/s/…/exec" value="'+esc(st.sheetUrl||'')+'">';
  h += '<label class="f">Geheime sleutel (zelfde als APP_KEY in je script)</label><div class="row nw"><input id="s_key" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(st.sheetKey||'')+'" placeholder="nog geen sleutel"><button class="btn sm" id="s_newkey">Maak</button></div>';
  if(st.sheetUrl && !st.sheetKey) h += '<div class="banner oranje" style="margin-top:8px">Je Sheet-script is nog open voor iedereen met de URL. Maak een sleutel, zet hem als APP_KEY in je script en bewaar hier.</div>';
  { const hs = HRSTATE.st; h += '<label class="f">Sleutel hartslag (YK1:…)</label><input id="s_hrkey" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="nog geen sleutel" value="'+esc(st.hrKey||'')+'">';
    h += '<div class="small" style="margin-top:4px">'+(hs==='ok' ? 'Hartslag uit Strava ontsleuteld ('+HRSTATE.n+' activiteiten).' : hs==='geen sleutel' ? 'Hartslag uit Strava staat versleuteld online. Zonder sleutel zie je geen HF, HF-drift of HF per ronde.' : hs==='ongeldig' ? 'Deze sleutel wordt niet herkend: '+esc(HRSTATE.why||'onbekende fout')+'.' : hs==='verkeerde sleutel' ? 'Ontsleutelen lukt niet: '+esc(HRSTATE.why||'onbekende oorzaak')+'. (Technisch: '+esc(HRSTATE.err||'–')+')' : '')+' Bewaar de sleutel ook in je wachtwoordkluis.</div>';
    const ps = PLANSRC.st; h += '<div class="small" id="plansrc" style="margin-top:4px">'+(ps==='versleuteld' ? 'Schema: versleuteld, geopend met deze sleutel.' : ps==='reserve' ? '<span style="color:var(--warn)">Schema: uit de openbare reserve ('+esc(PLANSRC.why)+'). Die reserve verdwijnt binnenkort; daarna opent de app het schema alleen met deze sleutel.</span>' : ps==='geen' ? '<span style="color:var(--bad)">Schema niet geopend'+(PLANSRC.why ? ': '+esc(PLANSRC.why) : '')+'.</span>' : '')+'</div>'; }
  h += '<div class="row"><button class="btn pri" id="s_save">Bewaar instellingen</button><button class="btn" id="s_sync">Sync nu ('+S.queue.length+')</button></div>';
  h += syncStatus();
  h += '</div>';
  h += '<div class="card"><h3>Handmatig loggen</h3><div class="row"><button class="btn" data-manual="1">＋ Duursessie zonder Strava</button></div></div>';
  h += '<div style="text-align:center;margin:18px 0 6px"><img src="img/logo-mark.png" alt="Logo" width="96" height="68"></div>';
  h += '<div class="card small">App '+APP_VERSION+' · plan v'+(PLAN?PLAN.version+' ('+PLAN.updated+')':'–')+' · Strava '+esc(STRAVA.updated||'–')+' · opslag "'+KEY+'" ('+(ui.persist===true?'blijvend':ui.persist===false?'niet blijvend':'?')+') · '+S.sets.length+' sets, '+S.cardio.length+' duurlogs, '+Object.keys(S.daily).length+' ochtendchecks</div>';
  $('view').innerHTML = h;
}
async function copy(txt){ const o = $('x_out'); if(o) o.value = txt; try { await navigator.clipboard.writeText(txt); toast('Gekopieerd'); } catch(e){ if(o){ o.select(); try { document.execCommand('copy'); toast('Gekopieerd'); } catch(_){ toast('Selecteer en kopieer handmatig'); } } } }

/* ---------- sync naar Google Sheet ---------- */
/* Versturen gaat no-cors (geen antwoord leesbaar). Daarom vraagt de app daarna met een GET of het script de batch
   echt heeft verwerkt (?ack=<nonce>). Pas dan gaat de batch uit de wachtrij. Opnieuw versturen kan geen kwaad (upsert op id).
   Oud script (zonder ?ping/?ack, sheetV 1): oude werking, maar een geweigerde sleutel houdt de wachtrij nu wel vast. */
let syncT = null, syncBusy = false;
function scheduleSync(ms){ clearTimeout(syncT); syncT = setTimeout(flush, typeof ms==='number' ? ms : 2000); }
async function sheetVersion(force){ const st = S.settings;
  if(!force && st.sheetV && Date.now() - (st.sheetVts||0) < 864e5) return st.sheetV;
  const p = await sheetProbe(st.sheetUrl, st.sheetKey);   /* v4.65: script v4 → sleutel in de body (POST) */
  if(p){ st.sheetPost = true; st.sheetV = 2; st.sheetVts = Date.now(); save(); return 2; }
  st.sheetPost = false;
  const d = await (await fetch(sheetU('ping=1'))).json();
  if(d && d.error) throw new Error(d.error);
  st.sheetV = d && d.v >= 2 ? 2 : 1; st.sheetVts = Date.now(); save(); return st.sheetV; }
/* force (knop Sync nu): ook met lege wachtrij een (lege) batch sturen en de scriptversie opnieuw bepalen, zodat je ziet of de koppeling werkt */
async function flush(force){
  force = force === true;
  const url = S.settings.sheetUrl; if(!url || (!S.queue.length && !force) || !navigator.onLine || syncBusy) return;
  syncBusy = true; const batch = S.queue.slice(0, 50); const n = newKey().slice(0, 12); let ok = false;
  try {
    const v = await sheetVersion(force);
    if(S.settings.sheetPost) await fetch(url, Object.assign(sheetPostReq(S.settings.sheetKey, {n, items:batch}), {mode:'no-cors'}));
    else await fetch(sheetU('n='+n), {method:'POST', mode:'no-cors', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(batch)});
    if(v >= 2){ const a = await sheetGet('ack='+n); if(a && a.error) throw new Error(a.error);
      ok = !!(a && a.ok); if(!ok) throw new Error('Script heeft de laatste batch niet bevestigd'); S.settings.syncOk = Date.now(); }
    else ok = true;
    S.settings.syncErr = '';
  } catch(e){ S.settings.syncErr = String(e && e.message || e).slice(0, 140); }
  syncBusy = false;
  if(ok){ const sent = new Set(batch.map(b => b.kind+'|'+b.id+'|'+b.ts)); S.queue = S.queue.filter(q => !sent.has(q.kind+'|'+q.id+'|'+q.ts)); }
  save();
  if(S.queue.length) scheduleSync(ok ? 2000 : 5*60000);
  if(ui.tab==='meer') rMeer();
}
function syncLag(){ /* oudste item in de wachtrij, in uren; null als er niets wacht of geen Sheet is ingesteld */
  if(!S.settings.sheetUrl || !S.queue.length) return null; return (Date.now() - Math.min(...S.queue.map(q => q.ts||Date.now())))/36e5; }
function syncStatus(){ const st = S.settings; if(!st.sheetUrl) return '';
  const when = t => new Date(t).toLocaleString('nl-NL', {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'});
  let h = '<div class="small" style="margin-top:8px">Wachtrij: '+S.queue.length+' item(s). '+(st.syncOk ? 'Laatst bevestigd door je Sheet: '+when(st.syncOk)+'.' : st.sheetV===1 ? '' : 'Nog geen bevestiging van je Sheet ontvangen.')+'</div>';
  if(st.sheetV===1) h += '<div class="banner oranje" style="margin-top:8px">Je Sheet-script is een oude versie en bevestigt niet of data binnenkomt. Plak de nieuwe sync/Code.gs in Apps Script en kies Implementeren → Implementaties beheren → bewerken → Nieuwe versie.</div>';
  if(st.syncErr) h += '<div class="banner oranje" style="margin-top:8px">Sync naar Sheet mislukt: '+esc(st.syncErr)+'. De items blijven in de wachtrij.</div>';
  h += '<div class="small" id="pullstat" style="margin-top:6px">'+(st.pullOk ? 'Laatst opgehaald uit je Sheet: '+when(st.pullOk)+'. Wat je op een ander toestel invulde, staat dan ook hier.' : 'Nog niet opgehaald uit je Sheet.')+' <button class="btn link" data-syncpull="1">Nu ophalen</button></div>';
  if(st.pullErr) h += '<div class="banner oranje" style="margin-top:8px">Ophalen uit Sheet mislukt: '+esc(st.pullErr)+'.</div>';
  return h; }
window.addEventListener('online', scheduleSync);
window.addEventListener('online', () => syncPull());
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible'){ flush(); syncPull(); } });
