/* v4.66 (R3): Coach in één blik. Rekenwerk (weekToDate, weekEval) staat los van de weergave (coachDash, compassSvg),
   zodat de releasetest de getallen apart kan controleren. Alles komt uit bestaande gegevens: plan, Strava/Sheet, zelf
   ingevulde cardio, de logger, de ochtendcheck en de oordelen uit judge.js. Geen totaalscore: per dimensie een toestand. */

/* stand van een week tot en met 'upto'. Plan tot nu = sessies tot en met upto die niet meer 'nog gepland' zijn. */
/* R3b: een sessie met status 'onbekend' (niet gesynchroniseerd of niet geregistreerd) telt niet mee in 'plan tot nu':
   de app weet niet of hij gedaan is, dus hij drukt het percentage niet omlaag. Ze staan apart in o.unk. */
function weekToDate(mon, upto){ const w = weekByStart(mon), o = {sess:[0, 0, 0], km:[0, 0, 0], min:[0, 0, 0], hm:[0], left:[], st:{}, unk:[], nosync:[], w};
  if(!w) return o; const m = matchWeek(w), end = upto < addDays(mon, 6) ? upto : addDays(mon, 6);
  for(const it of weekItems(w)){ const s = it.s, a = m.by[s.id], st = sessStatus(it, a); if(!st) continue; o.st[s.id] = st;
    const km = ['run','race'].includes(s.t) ? altKm(s, (S.done[s.id]||{}).alt) : 0;
    o.sess[2]++; o.km[2] += km; o.min[2] += s.min||0;
    if(st.k === 'gepland'){ o.left.push(it); continue; }
    if(it.date > end) continue;
    if(st.k === 'onbekend'){ o.unk.push(it); if(st.sub === 'sync' && !o.nosync.includes(it.date)) o.nosync.push(it.date); continue; }
    o.sess[1]++; o.km[1] += km; o.min[1] += s.min||0;
    if(['volledig','gedeeltelijk','aangepast'].includes(st.k)) o.sess[0]++; }
  for(const x of actsIn(mon, end)){ o.min[0] += (x.sec||0)/60; if(RUNS.includes(x.sport)){ o.km[0] += x.km||0; o.hm[0] += x.hm||0; } }
  for(const c of manualUnlinked(mon, end, m)){ o.min[0] += (c.sec||0)/60; if(['run','trail'].includes(c.sport)) o.km[0] += c.km||0; o.hm[0] += c.hm||0; }
  for(const it of weekItems(w)){ const d = S.done[it.s.id]||{}; if(it.date <= end && !m.by[it.s.id] && d.d && !hasEx(it.s) && num(d.min)) o.min[0] += num(d.min); }
  return o; }

const DIMS = [['sessies','Sessies'],['uren','Uren'],['km','Lopen'],['hm','Hoogte'],['kwaliteit','Kwaliteit'],['intensiteit','Intensiteit'],['kracht','Kracht'],['herstel','Herstel'],['fase','Fase']];
const DSTATE = {goed:'op plan', 'let op':'let op', afwijking:'afwijking', onbekend:'onbekend', 'n.v.t.':'n.v.t.', info:'info'};
const ratioState = f => f >= 0.85 ? 'goed' : f >= 0.7 ? 'let op' : 'afwijking';

/* weekoordeel per dimensie. crit = telt mee in het oordeel bovenaan. short = één regel voor de lijsten. */
function weekEval(mon, upto){ const N = weekToDate(mon, upto), w = N.w, out = [];
  const d = (k, state, crit, basis, short) => { const l = DIMS.find(x => x[0] === k)[1]; out.push({k, l, state, crit, basis, short: short || basis[0]}); };
  if(!w || !N.sess[2]){ for(const [k] of DIMS) d(k, 'onbekend', ['sessies','kwaliteit','intensiteit','kracht','herstel'].includes(k), ['Geen plan voor deze week']); return {dims:out, verdict:'Te weinig gegevens', N}; }
  const m = matchWeek(w), its = weekItems(w).filter(it => N.st[it.s.id] && N.st[it.s.id].k !== 'gepland' && it.date <= upto);
  const cnt = k => Object.values(N.st).filter(x => x.k === k).length;
  /* sessies */
  /* R3b: alleen een door jou bevestigde 'niet gedaan' is gemist; onbekend telt niet als afwijking, bewust overgeslagen is een aandachtspunt */
  { const of = k => its.filter(it => N.st[it.s.id].k === k), gm = of('gemist'), ov = of('overgeslagen'), gd = of('gedeeltelijk'), uk = of('onbekend'), q = gm.filter(it => isQuality(it.s));
    const known = its.length - uk.length;
    const state = !known ? 'onbekend' : q.length ? 'afwijking' : gm.length || gd.length || ov.length ? 'let op' : 'goed';
    d('sessies', state, true, [cnt('volledig')+' volledig, '+cnt('gedeeltelijk')+' gedeeltelijk, '+cnt('aangepast')+' bewust aangepast, '+cnt('overgeslagen')+' bewust overgeslagen, '+cnt('gemist')+' niet uitgevoerd, '+cnt('onbekend')+' onbekend, '+cnt('gepland')+' nog gepland',
      'Een bewuste aanpassing telt als uitgevoerd; onbekend telt niet mee'].concat(gm.map(it => 'Niet uitgevoerd: '+it.s.title), ov.map(it => 'Bewust overgeslagen: '+it.s.title+(N.st[it.s.id].why ? ' ('+N.st[it.s.id].why+')' : '')),
      uk.map(it => N.st[it.s.id].l.replace(/^./, c => c.toUpperCase())+': '+it.s.title)),
      gm.length ? gm.length+' niet uitgevoerd: '+gm.map(it => it.s.title).join(', ') : ov.length ? ov.length+' bewust overgeslagen' : gd.length ? gd.length+' gedeeltelijk' : !known ? uk.length+' onbekend: nog geen gegevens' : N.sess[0]+' van '+N.sess[1]+' uitgevoerd'+(uk.length ? ', '+uk.length+' onbekend' : '')); }
  /* R3b: zonder Strava-dekking zijn tijd, km en hoogte niet te beoordelen */
  const nosync = N.nosync.length ? 'Strava nog niet opgehaald voor '+N.nosync.map(fmtDay).join(', ') : '';
  /* uren en km: gedaan tegen gepland tot nu */
  { const f = N.min[1] ? N.min[0]/N.min[1] : null;
    d('uren', f == null || nosync ? 'onbekend' : ratioState(f), false, nosync ? [nosync, 'Onvoldoende gegevens voor een oordeel'] : [f == null ? 'Nog geen geplande tijd tot nu' : fmtH(N.min[0]*60)+' van '+fmtH(N.min[1]*60)+' gepland tot nu ('+Math.round(f*100)+'%)', 'Tijd uit Strava, je Sheet en zelf ingevulde duur']); }
  { const f = N.km[1] ? N.km[0]/N.km[1] : null;
    d('km', nosync ? 'onbekend' : f == null ? 'n.v.t.' : f > 1.15 ? 'let op' : ratioState(f), false, nosync ? [nosync, 'Onvoldoende gegevens voor een oordeel'] : [f == null ? 'Geen looptraining gepland tot nu' : fmtN(N.km[0])+' van '+fmtN(N.km[1])+' km gepland tot nu ('+Math.round(f*100)+'%)', 'Meer dan 15% boven plan is ook een aandachtspunt']); }
  /* hoogtemeters: alleen als het plan een doel heeft */
  { const vp = w.vert || 0; d('hm', !vp ? 'n.v.t.' : !N.sess[1] || nosync ? 'onbekend' : ratioState(N.hm[0]/(vp*N.sess[1]/Math.max(1, N.sess[2]))), false,
      [!vp ? Math.round(N.hm[0])+' m tot nu; deze week geen doel voor hoogtemeters' : Math.round(N.hm[0])+' m tot nu, weekdoel '+vp+' m', vp ? 'Doel naar rato van de sessies tot nu' : 'Telt niet mee']); }
  /* kwaliteit: het oordeel uit het sessierapport, zodat kompas en rapport elkaar niet tegenspreken */
  { const q = its.filter(it => isQuality(it.s) && !['gemist','overgeslagen','onbekend'].includes(N.st[it.s.id].k)).map(it => ({it, J:judgeSess(it, m.by[it.s.id])})).filter(x => x.J && x.J.orig && x.J.orig !== 'info');
    const map = {ja:'goed', deels:'let op', nee:'afwijking', onbekend:'onbekend'}, all = q.map(x => x.J.orig);
    const state = !q.length ? (its.some(it => isQuality(it.s)) ? 'onbekend' : 'n.v.t.') : map[combine(all.map(s => crit('', '', '', s)))];
    d('kwaliteit', state, true, q.length ? q.map(x => x.it.s.title+': doel '+JL[x.J.orig]+(x.J.adj ? ' (bewust aangepast)' : '')).concat(['Zelfde oordeel als in het sessierapport']) : ['Nog geen kwaliteitssessie met een oordeel']); }
  /* intensiteit: verdeling van de looptijd. Op tempo en ronden; zonder hartslagreeks is dit een schatting. */
  { const sp = intensitySplit(actsIn(mon, upto)), r = sp.tot ? sp.t.rustig/sp.tot : null;
    d('intensiteit', !sp.tot || sp.tot < 3600 ? 'onbekend' : r >= 0.75 ? 'goed' : r >= 0.65 ? 'let op' : 'afwijking', true,
      sp.tot ? [Math.round(r*100)+'% van de looptijd rustig, '+Math.round(sp.t.matig/sp.tot*100)+'% matig, '+Math.round(sp.t.hard/sp.tot*100)+'% hard', 'Richtlijn: minstens 75% rustig', 'Schatting op tempo en ronden; onder 1 uur looptijd geen oordeel'] : ['Nog geen looptijd deze week']); }
  /* kracht */
  { const all = its.filter(it => hasEx(it.s)), st = all.filter(it => N.st[it.s.id].k !== 'onbekend'), done = st.filter(it => ['volledig','gedeeltelijk','aangepast'].includes(N.st[it.s.id].k));
    d('kracht', !all.length ? 'n.v.t.' : !st.length ? 'onbekend' : done.length === st.length ? 'goed' : done.length ? 'let op' : 'afwijking', true,
      st.length ? [done.length+' van '+st.length+' krachtsessies tot nu uitgevoerd'].concat(done.map(it => { const c = strCrits(it.s)[0]; return !c ? '' : c.s === 'onbekend' ? it.s.title+': afgevinkt, sets niet gelogd' : it.s.title+': '+c.is+' van '+c.doel+' werksets'; }).filter(Boolean)) : ['Geen krachtsessie tot nu']); }
  /* herstel: alleen gemeten of door jou ingevuld */
  { const rd = [], pains = {}; for(let i = 0; mon <= addDays(upto, -i) && i < 7; i++){ const y = dailyOf(addDays(upto, -i)); if(y.rd != null) rd.push(y.rd); for(const [k, v] of Object.entries(y.pains||{})) pains[k] = Math.max(pains[k]||0, v); }
    const low = rd.filter(x => x < 65).length, bad = Object.entries(pains).filter(([, v]) => v >= 4);
    d('herstel', !rd.length && !bad.length ? 'onbekend' : bad.length || low >= 2 ? 'let op' : 'goed', true,
      [rd.length ? 'Readiness '+rd.length+' ochtend(en), laagste '+Math.min(...rd)+(low ? '; '+low+'× onder 65' : '') : 'Nog geen readiness deze week', bad.length ? 'Pijn ≥ 4: '+bad.map(([k, v]) => k+' '+v).join(', ') : 'Geen pijn ≥ 4 gemeld', 'Bron: Oura of je ochtendcheck']); }
  /* fase: informatie, geen oordeel */
  { const nr = (PLAN.races||[]).find(r => r.date >= today()), dd = nr ? Math.round((parseD(nr.date) - parseD(today()))/864e5) : null;
    d('fase', 'info', false, [(w.phase || 'Fase onbekend'), nr ? 'Volgende wedstrijd over '+dd+' dagen: '+nr.name.split(' – ')[0] : 'Geen wedstrijd gepland']); }
  const C = out.filter(x => x.crit), has = s => C.filter(x => x.state === s);
  const verdict = has('afwijking').length ? 'Bijsturen' : has('onbekend').length >= 3 ? 'Te weinig gegevens' : has('let op').length >= 2 ? 'Grotendeels op koers' : 'Op koers';
  return {dims:out, verdict, N}; }

/* Performance Compass: hoogtelijnen, wijzerplaat, per dimensie een naald. Geen getal, geen totaal. */
function compassSvg(dims){ const cx = 150, cy = 150, R0 = 34, R1 = 112, n = dims.length, P = (a, r) => [cx + Math.cos(a)*r, cy + Math.sin(a)*r], f1 = v => v.toFixed(1);
  const SC = {goed:[1, '#8CC7A1'], 'let op':[.62, '#E2B25E'], afwijking:[.36, '#E58C8C'], onbekend:[.62, '#8E8A9E'], 'n.v.t.':[.2, '#4a4560'], info:[.5, '#BBA5E4']};
  let s = '<svg class="kompas" viewBox="-40 -6 380 312" role="img" aria-label="Performance Compass: '+dims.map(d => d.l+' '+DSTATE[d.state]).join(', ')+'"><defs>'
    + '<linearGradient id="kn1" x1="0" x2="1"><stop offset="0" stop-color="#5b4a86"/><stop offset=".6" stop-color="#A58AD8"/><stop offset="1" stop-color="#EDE6FB"/></linearGradient>'
    + '<radialGradient id="kbz" cx="150" cy="150" r="140" gradientUnits="userSpaceOnUse"><stop offset=".7" stop-color="#16141f" stop-opacity="0"/><stop offset="1" stop-color="#2b2340" stop-opacity=".9"/></radialGradient></defs>';
  for(let k = 0; k < 7; k++){ const base = 26 + k*14.5; let p = '';
    for(let i = 0; i <= 96; i++){ const a = i/96*2*Math.PI, r = base*(1 + .055*Math.sin(3*a + k*.9) + .035*Math.sin(5*a - k*1.3) + .02*Math.sin(8*a + k)), q = P(a, r); p += (i ? 'L' : 'M')+f1(q[0])+' '+f1(q[1]); }
    s += '<path d="'+p+'Z" fill="none" stroke="'+(k % 3 === 2 ? '#3a3156' : '#241f33')+'" stroke-width="'+(k % 3 === 2 ? 1 : .7)+'"/>'; }
  s += '<circle cx="150" cy="150" r="128" fill="url(#kbz)" stroke="#3b3158"/><circle cx="150" cy="150" r="122" fill="none" stroke="#2a2540" stroke-width=".6"/>';
  for(let i = 0; i < 72; i++){ const a = i/72*2*Math.PI - Math.PI/2, L = i % 8 === 0, p = P(a, L ? 118 : 122), q = P(a, 128);
    s += '<line x1="'+f1(p[0])+'" y1="'+f1(p[1])+'" x2="'+f1(q[0])+'" y2="'+f1(q[1])+'" stroke="'+(L ? '#8f7cb8' : '#3b3158')+'" stroke-width="'+(L ? 1.1 : .6)+'"/>'; }
  [.36, .62, 1].forEach(f => s += '<circle cx="150" cy="150" r="'+f1(R0 + (R1-R0)*f)+'" fill="none" stroke="#4a3f6b" stroke-width=".5" stroke-dasharray="1 5"/>');
  dims.forEach((d, i) => { const am = -Math.PI/2 + i*2*Math.PI/n, [f, col] = SC[d.state] || SC.onbekend, r = R0 + (R1-R0)*f, rm = R0 + (r-R0)*.22, w0 = 5.5/R0, wm = 6.5/rm;
    const open = d.state === 'onbekend', fill = d.state === 'goed' ? 'url(#kn1)' : open ? 'none' : col, pt = (a, rr) => P(a, rr).map(f1).join(' ');
    const lp = P(am, R1 + 17), anchor = Math.cos(am) > .3 ? 'start' : Math.cos(am) < -.3 ? 'end' : 'middle', a0 = P(am, R0), a1 = P(am, 128);
    s += '<g class="needle" data-dim="'+d.k+'" tabindex="0" role="button" aria-label="'+esc(d.l)+': '+DSTATE[d.state]+'. Tik voor de onderbouwing">'
      + '<line x1="'+f1(a0[0])+'" y1="'+f1(a0[1])+'" x2="'+f1(a1[0])+'" y2="'+f1(a1[1])+'" stroke="#2f2945" stroke-width=".6"/>'
      + '<path style="animation-delay:'+(i*55)+'ms" d="M'+pt(am - w0, R0)+' L'+pt(am - wm, rm)+' L'+pt(am, r)+' L'+pt(am + wm, rm)+' L'+pt(am + w0, R0)+' Z" fill="'+fill+'" fill-opacity="'+(open ? 0 : .95)+'" stroke="'+col+'" stroke-width="'+(open ? 1.1 : .6)+'"'+(open ? ' stroke-dasharray="2.5 2.5"' : '')+'/>'
      + '<rect x="'+f1(lp[0] - (anchor === 'end' ? 62 : anchor === 'middle' ? 31 : 0))+'" y="'+f1(lp[1] - 11)+'" width="62" height="22" fill="transparent"/>'
      + '<text x="'+f1(lp[0])+'" y="'+f1(lp[1] + 4)+'" text-anchor="'+anchor+'" class="'+(d.state === 'n.v.t.' ? 'mu' : '')+'">'+esc(d.l)+'</text></g>'; });
  return s + '<circle cx="150" cy="150" r="'+(R0-3)+'" fill="#0C0D12" stroke="#5b4a86"/><circle cx="150" cy="150" r="'+(R0-7)+'" fill="none" stroke="#2a2540" stroke-width=".6"/>'
    + '<image href="img/logo-mark.png" x="131" y="136" width="38" height="28" preserveAspectRatio="xMidYMid meet"/></svg>'
    + '<div class="klegend"><span><i class="kl g"></i>op plan</span><span><i class="kl w"></i>let op</span><span><i class="kl b"></i>afwijking</span><span><i class="kl u"></i>onbekend</span></div>'; }

function coachDash(){ const t = today(), mon = mondayOf(t), ev = weekEval(mon, t), N = ev.N; if(!N.w || !N.sess[2]) return '';
  const L = weekToDate(addDays(mon, -7), addDays(t, -7)), wk = 'wk '+Number(weekIdOf(addDays(mon, -7)).split('-W')[1]);
  const dl = (v, l, f) => { const x = v - l, z = Math.abs(x) < 0.05; return '<span class="dl'+(z ? '' : x > 0 ? ' up' : ' dn')+'">'+(z ? 'gelijk aan '+wk : (x > 0 ? '+' : '−')+f(Math.abs(x))+' vs. '+wk)+'</span>'; };
  const hrs = m => fmtN(m/60);
  const tile = (l, v, u, sub, d, cls) => '<div class="kpi'+(cls ? ' '+cls : '')+'"><div class="l">'+l+'</div><div class="v">'+v+(u ? '<small> '+u+'</small>' : '')+'</div><div class="d">'+sub+'</div>'+(d||'')+'</div>';
  const vc = {'Op koers':'ok', 'Grotendeels op koers':'o', 'Bijsturen':'r', 'Te weinig gegevens':'n'}[ev.verdict];
  const rank = {afwijking:0, 'let op':1, onbekend:2};
  const good = ev.dims.filter(d => d.state === 'goed').sort((a, b) => b.crit - a.crit).slice(0, 3);
  const att = ev.dims.filter(d => d.state in rank).sort((a, b) => rank[a.state] - rank[b.state] || b.crit - a.crit).slice(0, 3);
  const leftKm = N.left.reduce((p, it) => p + (['run','race'].includes(it.s.t) ? altKm(it.s, (S.done[it.s.id]||{}).alt) : 0), 0), keyN = N.left.filter(it => isQuality(it.s)).length;
  const dshort = d => DAYS[(parseD(d).getDay()+6)%7]+' '+parseD(d).getDate();
  let h = '<section class="cockpit" id="v6dash"><div class="vh"><span class="vst '+vc+'">'+ev.verdict.toLowerCase()+'</span>'
    + '<div class="vt">Week '+Number(weekIdOf(mon).split('-W')[1])+'</div><div class="small">'+esc(N.w.phase || '')+(N.left.length ? ' · nog '+N.left.length+' sessie'+(N.left.length === 1 ? '' : 's')+' te gaan' : ' · alles afgerond')+'</div></div>'
    + '<div class="kpis">'
    + tile('Sessies', N.sess[0], 'van '+N.sess[1], 'week: '+N.sess[2]+' gepland', dl(N.sess[0], L.sess[0], x => fmtN(x)))
    + tile('Lopen', fmtN(N.km[0]), 'km', 'plan tot nu '+fmtN(N.km[1])+' · week '+fmtN(N.km[2]), dl(N.km[0], L.km[0], x => fmtN(x)+' km'))
    + tile('Uren', hrs(N.min[0]), 'u', 'plan tot nu '+hrs(N.min[1])+' · week '+hrs(N.min[2]), dl(N.min[0], L.min[0], x => hrs(x)+' u'))
    + tile('Hoogtemeters', Math.round(N.hm[0]), 'm', N.w.vert ? 'weekdoel '+N.w.vert+' m' : 'geen doel deze week', dl(N.hm[0], L.hm[0], x => Math.round(x)+' m'), N.w.vert ? '' : 'quiet')
    + '</div><p class="small" style="margin:8px 0 0">Vergelijking: '+wk+' tot en met dezelfde dag. Km en hoogtemeters alleen uit gemeten activiteiten.</p></section>';
  h += '<div class="tri">'
    + '<section class="lst g" id="v6good"><h3>Gaat goed</h3>'+(good.length ? good.map(d => '<button data-gdim="'+d.k+'"><b>'+esc(d.l)+'</b><span>'+esc(d.short)+'</span></button>').join('') : '<p class="small">Nog niets met genoeg gegevens.</p>')+'</section>'
    + '<section class="lst a" id="v6att"><h3>Verdient aandacht</h3>'+(att.length ? att.map(d => '<button data-gdim="'+d.k+'"><b>'+esc(d.l)+' <span class="vst '+({'let op':'o', afwijking:'r', onbekend:'n'}[d.state])+'">'+DSTATE[d.state]+'</span></b><span>'+esc(d.short)+'</span></button>').join('') : '<p class="small">Niets.</p>')+'</section>'
    + '<section class="lst t" id="v6left"><h3>Nog te doen deze week</h3>'+(N.left.length ? N.left.map(it => '<button data-brief="'+it.s.id+'"><b>'+esc(it.s.title)+(isQuality(it.s) ? ' <span class="vst b">sleutel</span>' : '')+'</b><span>'+esc(dshort(it.date))+(it.date !== it.orig ? ', verplaatst' : '')+'</span></button>').join('')
      + '<p class="small" style="margin-top:6px">Nog '+fmtN(leftKm)+' km lopen; '+keyN+' sleutelsessie'+(keyN === 1 ? '' : 's')+'.</p>' : '<p class="small">Niets meer gepland deze week.</p>')+'</section></div>';
  h += '<section class="card compassp" id="v6compass"><div class="v6hd"><span class="eyebrow">Performance Compass</span>'+v6Src('auto')+'</div>'+compassSvg(ev.dims)
    + '<details class="v6fold" id="v6dims"'+(ui.gdim ? ' open' : '')+'><summary>Alle dimensies met onderbouwing</summary>'
    + ev.dims.map(d => '<div class="dimrow'+(ui.gdim === d.k ? ' hl' : '')+'" id="dim-'+d.k+'"><div class="v6hd"><b>'+esc(d.l)+'</b><span class="vst '+({goed:'ok', 'let op':'o', afwijking:'r', onbekend:'n', 'n.v.t.':'n', info:'b'}[d.state])+'">'+DSTATE[d.state]+'</span></div>'
      + d.basis.map(b => '<div class="small">'+esc(b)+'</div>').join('')+(d.crit ? '<div class="small mu">Telt mee in het oordeel bovenaan</div>' : '')+'</div>').join('')
    + '</details>'+why('Elke naald is één dimensie. Hoe langer, hoe meer op plan; gestippeld is onbekend: daar ontbreken gegevens. Het oordeel bovenaan telt alleen sessies, kwaliteit, intensiteit, kracht en herstel. Er is geen totaalscore: de dimensies worden niet opgeteld.')+'</section>';
  return h; }

/* naald of lijstregel: open de onderbouwing van die dimensie */
function gotoDim(k){ ui.gdim = k; rerender(); setTimeout(() => { const el = document.getElementById('dim-'+k); if(el) el.scrollIntoView({block:'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }, 30); }
document.addEventListener('click', ev => { const g = ev.target.closest && ev.target.closest('[data-gdim], .needle[data-dim]'); if(g) gotoDim(g.dataset.gdim || g.dataset.dim); });
document.addEventListener('keydown', ev => { if((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('needle')){ ev.preventDefault(); gotoDim(ev.target.dataset.dim); } });
