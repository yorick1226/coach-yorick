/* v4.64 (R1): één status per sessie en één beoordelingsmodel.
   Uitvoering (wat er gebeurde) en doel (of het doel van het plan gehaald is) zijn twee aparte oordelen.
   Elk doeloordeel rust op criteria met een bron; zonder meting is het 'onvoldoende gegevens', nooit 'bereikt'.
   Alleen weergave en beoordeling: planning, adviesregels en opslag veranderen hier niet.
   De blokkeerregels van de module Herstel en mobiliteit lezen later dezelfde sessStatus(). */

/* onmogelijke meetwaarden (piek van een polsmeter, foutief vermogen) tellen als ontbrekend */
const okHr = h => h != null && Number.isFinite(+h) && +h >= 30 && +h <= 225;
const okW = w => w != null && Number.isFinite(+w) && +w > 0 && +w <= 2500;

/* R3b (27 december 2026): uitvoering en meting zijn twee dingen.
   k = uitvoering: volledig, gedeeltelijk, aangepast, overgeslagen (bewust, met reden), gemist (niet uitgevoerd, door jou bevestigd),
       onbekend (de app kan het niet weten), gepland. "Onbekend" telt nergens als afwijking.
   sub bij onbekend: 'sync' = niet gesynchroniseerd (Strava dekt die dag nog niet), 'reg' = niet geregistreerd (geen bron zegt iets).
   m = meting: gemeten (Strava of logger, volledig), deels (gedeeltelijk gemeten), handmatig (alleen afgevinkt of zelf ingevuld), geen. */
const STATUS = {volledig:'volledig', gedeeltelijk:'gedeeltelijk', aangepast:'bewust aangepast', overgeslagen:'bewust overgeslagen', gemist:'niet uitgevoerd', onbekend:'onbekend', gepland:'nog gepland'};
const UNK = {sync:'niet gesynchroniseerd', reg:'niet geregistreerd'};
const MEAS = {gemeten:'gemeten en bevestigd', deels:'gedeeltelijk gemeten', handmatig:'handmatig bevestigd', geen:''};
/* meting van een uitgevoerde sessie: Strava-match, logger-sets of alleen een vinkje */
function sessMeas(s, a){ const st = S.done[s.id] || {};
  if(hasEx(s)){ const ex = sessEx(s).filter(e => !S.exskip[s.id+'|'+e.c]); const logged = ex.filter(e => S.sets.some(x => x.sid === s.id && x.code === cOf(s.id, e) && !x.del));
    if(ex.length && logged.length === ex.length) return 'gemeten'; if(logged.length || a) return 'deels'; return st.d || st.inst ? 'handmatig' : 'geen'; }
  if(a) return (a.hr != null || a.laps || a.dv) || !['run','race','bike'].includes(s.t) ? 'gemeten' : 'deels';
  return st.d || st.inst ? 'handmatig' : 'geen'; }
const JL = {ja:'bereikt', deels:'deels bereikt', nee:'niet bereikt', onbekend:'onvoldoende gegevens', info:'geen doel om te toetsen'};

function crit(c, doel, is, s, basis){ return {c, doel, is, s, basis:basis||''}; }
/* alles ja → ja; alles nee → nee; ja met een onbekende → onbekend (nooit positief op halve data);
   nee met een onbekende → nee; verder deels. Info-criteria tellen niet mee. */
function combine(cs){ const v = cs.map(x => x.s).filter(s => s !== 'info'); if(!v.length) return 'info';
  if(v.every(s => s === 'ja')) return 'ja'; if(v.every(s => s === 'nee')) return 'nee';
  const has = k => v.includes(k);
  if(has('onbekend') && !has('nee') && !has('deels')) return 'onbekend';
  if(!has('ja') && !has('deels')) return 'nee';
  return 'deels'; }

/* status van een geplande sessie. it = {s, date}, a = gekoppelde Strava-activiteit (of undefined) */
function sessStatus(it, a){ const s = it.s, st = S.done[s.id] || {};
  if(['rest','mobility'].includes(s.t)) return null;
  const mk = (k, why, x) => Object.assign({k, l:STATUS[k], why:why||'', m:'geen', ml:''}, x||{});
  const mm = (k, why) => { const m = sessMeas(s, a); return mk(k, why, {m, ml:MEAS[m]}); };
  if(st.skip) return mk('overgeslagen', st.skip);
  if(st.inst) return mm('aangepast', 'anders gedaan: '+instLine(st.inst));
  const done = !!(st.d || a);
  if(st.alt && done) return mm('aangepast', st.alt);
  if(done){ const m = sessMeas(s, a), x = {m, ml:MEAS[m]};
    const skipped = hasEx(s) ? sessEx(s).filter(e => S.exskip[s.id+'|'+e.c]).length : 0;
    if(skipped) return mk('gedeeltelijk', skipped+(skipped === 1 ? ' oefening' : ' oefeningen')+' overgeslagen', x);
    if(a && s.km && a.km && !st.alt && a.km < s.km*0.75) return mk('gedeeltelijk', fmtN(a.km,1)+' van '+fmtN(s.km)+' km', x);
    return mk('volledig', '', x); }
  if(it.date < today()){
    if(st.miss) return mk('gemist', 'door jou bevestigd: niet gedaan');
    /* een geslaagde sync bewijst niet dat elke training geregistreerd is: zonder bron is het onbekend, niet gemist */
    const viaStrava = !!SPORTMAP[s.t], cov = viaStrava && stravaCovers(it.date);
    if(viaStrava && !cov) return mk('onbekend', 'Strava is voor deze dag nog niet opgehaald; afvinken kan ook', {sub:'sync', l:UNK.sync});
    return mk('onbekend', viaStrava ? 'geen Strava-activiteit gevonden en niet afgevinkt' : 'niet afgevinkt', {sub:'reg', l:UNK.reg}); }
  return mk('gepland', st.alt ? 'aangepast naar: '+st.alt : ''); }

/* criteria voor het oorspronkelijke doel, alleen uit plan + meting */
function sessCrits(s, a){ const out = []; if(!a) return out; const k = sessKind(s);
  const hr = okHr(a.hr) ? Math.round(a.hr) : null;
  if(s.tgt && s.tgt.pace && s.t === 'run'){
    const iv = intervalEval(s, a); const [lo, hi] = s.tgt.pace; const nx = Number(((s.title||'').match(/(\d+)\s*×/)||[])[1]);
    if(!iv) out.push(crit('Tempo per herhaling', fmtSec(lo)+'–'+fmtSec(hi)+'/km', 'geen ronden', 'onbekend', 'Strava gaf geen bruikbare ronden'));
    else if(iv.other) out.push(crit('Tempo per herhaling', fmtSec(lo)+'–'+fmtSec(hi)+'/km', 'andere set', 'onbekend', 'ronden passen niet bij de geplande set'));
    else { const n = iv.pc.length, mf = Math.max(3, Math.round(hi*0.015)), inb = iv.pc.filter(v => v >= lo-3-mf && v <= hi+3+mf).length;
      if(nx) out.push(crit('Herhalingen', nx+'×', n+'×', n >= nx ? 'ja' : n >= nx/2 ? 'deels' : 'nee', 'ronden uit Strava'));
      out.push(crit('In doeltempo', 'alle herhalingen', inb+' van '+n, inb === n ? 'ja' : inb >= n/2 ? 'deels' : 'nee', 'ronden uit Strava, marge '+(3+mf)+' s/km (meetfout GPS)')); }
    return out; }
  if(s.km && a.km){ const r = a.km/s.km; out.push(crit('Afstand', fmtN(s.km)+' km', fmtN(a.km,1)+' km', r >= 0.9 ? 'ja' : r >= 0.6 ? 'deels' : 'nee', 'Strava')); }
  else if(s.min && (a.sec||a.el)){ const mm = (a.sec||a.el)/60; out.push(crit('Duur', s.min+' min', Math.round(mm)+' min', mm >= s.min*0.85 ? 'ja' : mm >= s.min*0.5 ? 'deels' : 'nee', 'Strava')); }
  if(s.t === 'run' && EASY_RX.test(s.title||'')){
    const lim = easyHr(), dm = (s.detail||'').match(/HF\s*[≤<]\s*(\d{3})/), L = dm ? Number(dm[1]) : lim;
    out.push(hr == null ? crit('Gem. hartslag', '≤ '+L, 'niet gemeten', 'onbekend', 'zonder hartslag geen uitspraak over rustig')
      : crit('Gem. hartslag', '≤ '+L, String(hr), hr <= L+2 ? 'ja' : 'nee', 'gemiddelde uit Strava; zegt niets over korte pieken'));
    const pp = planPace(s); if(pp && a.km && a.sec){ const p = a.sec/a.km; out.push(crit('Tempo', 'niet sneller dan '+fmtPace(pp[0]), fmtPace(p)+'/km', p >= pp[0]-10 ? 'ja' : 'nee', 'Strava')); }
    if(k === 'lang' && a.dec != null) out.push(crit('Hartslagdrift', 'richtlijn < 5%', fmtN(a.dec)+'%', 'info', 'vuistregel, telt niet mee in het doel'));
  } else if(s.t === 'run'){ const pp = planPace(s); if(pp && a.km && a.sec && !/×/.test(s.title||'')){ const p = a.sec/a.km; out.push(crit('Tempo', fmtPace(pp[0])+'–'+fmtPace(pp[1]), fmtPace(p)+'/km', p >= pp[0]-10 && p <= pp[1]+15 ? 'ja' : 'nee', 'Strava')); } }
  if(s.t === 'bike'){ const wm = (s.detail||'').match(/(\d{2,3})\s*[–-]\s*(\d{2,3})\s*W\b/);
    if(wm) out.push(okW(a.w) ? crit('Vermogen', wm[1]+'–'+wm[2]+' W', a.w+' W', a.w >= wm[1]*0.95 && a.w <= wm[2]*1.05 ? 'ja' : 'nee', 'gemiddeld vermogen uit Strava')
      : crit('Vermogen', wm[1]+'–'+wm[2]+' W', 'niet gemeten', 'onbekend', 'geen geldig vermogen')); }
  return out; }

/* kracht: werksets en RIR uit de logger en de afgevinkte blokken */
function strCrits(s){ const out = []; if(!hasEx(s)) return out; let plan = 0, got = 0; const rirs = [];
  for(const e of sessEx(s)){ if(S.exskip[s.id+'|'+e.c] || EXN(cOf(s.id, e)).time) continue; const n = e.s||0; plan += n;
    const logged = S.sets.filter(x => x.sid === s.id && x.code === cOf(s.id, e) && work(x));
    const tick = typeof isTickBlk === 'function' && isTickBlk(s, e) && blkTicked(s.id, e);
    got += tick ? n : Math.min(n, logged.length);
    for(const x of logged) if(x.rir != null) rirs.push([x.rir, e.rir ?? 2]); }
  if(!plan) return out;
  /* afgevinkt zonder één set te loggen: uitgevoerd, maar hoeveel sets is niet bekend (geen 0) */
  if(!got && !S.sets.some(x => x.sid === s.id && work(x))){ out.push(crit('Werksets', String(plan), (S.done[s.id]||{}).d ? 'niet gelogd' : 'geen', (S.done[s.id]||{}).d ? 'onbekend' : 'nee', (S.done[s.id]||{}).d ? 'afgevinkt zonder sets te loggen' : 'logger en afgevinkte blokken')); return out; }
  const r = got/plan; out.push(crit('Werksets', String(plan), String(got), r >= 0.9 ? 'ja' : r >= 0.5 ? 'deels' : 'nee', 'logger en afgevinkte blokken'));
  if(rirs.length){ const ok = rirs.filter(([v, t]) => Math.abs(v - t) <= 1).length;
    out.push(crit('RIR', 'doel ± 1', ok+' van '+rirs.length+' sets', ok >= rirs.length*0.8 ? 'ja' : 'deels', 'gelogde RIR')); }
  else out.push(crit('RIR', 'doel ± 1', 'niet gelogd', 'info', 'zonder RIR geen uitspraak over de zwaarte'));
  return out; }

/* volledig oordeel van één sessie */
function judgeSess(it, a){ const s = it.s, ex = sessStatus(it, a); if(!ex) return null;
  const J = {exec:ex, orig:null, crit:[], adj:null};
  if(['gepland','gemist','overgeslagen','onbekend'].includes(ex.k)) return J;
  J.crit = hasEx(s) ? strCrits(s) : sessCrits(s, a);
  if(!a && !hasEx(s)){ const st = S.done[s.id] || {}, mm = num(st.min);
    /* afgevinkt zonder meting: de zelf ingevulde duur telt, een tempo- of hartslagdoel is niet te toetsen */
    if(s.min && mm) J.crit.push(crit('Duur', s.min+' min', mm+' min', mm >= s.min*0.85 ? 'ja' : mm >= s.min*0.5 ? 'deels' : 'nee', 'zelf ingevuld'));
    else if(s.km) J.crit.push(crit('Afstand', fmtN(s.km)+' km', 'niet gemeten', 'onbekend', 'geen activiteit uit Strava gekoppeld'));
    if((s.tgt && s.tgt.pace) || planPace(s) || (s.t === 'run' && EASY_RX.test(s.title||'')) || /HF\s*[≤<]/.test(s.detail||''))
      J.crit.push(crit('Tempo of hartslag', 'volgens plan', 'niet gemeten', 'onbekend', 'afgevinkt zonder Strava-activiteit')); }
  J.orig = J.crit.length ? combine(J.crit) : 'info';
  if(ex.k === 'aangepast') J.adj = ex.why;
  return J; }

function verdictHtml(J){ if(!J) return '';
  const ec = {volledig:'ok', gedeeltelijk:'o', aangepast:'b', overgeslagen:'o', gemist:'o', onbekend:'n', gepland:'n'}[J.exec.k];
  let h = '<div class="verdicts"><div class="jrow" data-j="exec" data-v="'+J.exec.k+'"><span>Uitvoering</span><b class="'+ec+'">'+J.exec.l+'</b></div>';
  if(J.exec.why) h += '<div class="jwhy">'+esc(J.exec.why)+'</div>';
  if(J.exec.ml) h += '<div class="jrow" data-j="meas" data-v="'+J.exec.m+'"><span>Meting</span><b>'+J.exec.ml+'</b></div>';   /* R3b: uitvoering en meting apart */
  if(J.orig) h += '<div class="jrow" data-j="orig" data-v="'+J.orig+'"><span>'+(J.adj ? 'Oorspronkelijk doel' : 'Doel')+'</span><b class="v-'+J.orig+'">'+JL[J.orig]+'</b></div>';
  if(J.adj) h += '<div class="jwhy">Bewust aangepast; het oorspronkelijke doel is hier niet meer de maatstaf.</div>';
  if(J.crit.length) h += '<details class="crits"'+(['onbekend','nee'].includes(J.orig) ? ' open' : '')+'><summary>Waarop dit oordeel rust</summary>'
    + J.crit.map(c => '<div class="cr"><span><b>'+esc(c.c)+'</b><i class="v-'+c.s+'">'+(c.s === 'info' ? 'telt niet mee' : JL[c.s])+'</i></span><span>'+esc(c.doel)+'</span><span>'+esc(c.is)+'</span>'+(c.basis ? '<small>'+esc(c.basis)+'</small>' : '')+'</div>').join('')+'</details>';
  return h+'</div>'; }
const statusPill = st => !st || st.k === 'volledig' || st.k === 'gepland' ? '' : '<span class="pill '+({gedeeltelijk:'o', aangepast:'b', overgeslagen:'s', gemist:'o', onbekend:'u'}[st.k])+'" data-st="'+st.k+'"'+(st.sub ? ' data-sub="'+st.sub+'"' : '')+'>'+st.l+'</span>';
