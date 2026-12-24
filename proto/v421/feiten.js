/* V4 · één bron voor wat er feitelijk gebeurde.
   Registratie (speler), Vandaag, Studio, Ontwikkeling en de coach-export lezen allemaal hier, nooit een eigen kopie.
   Prototype: standaard alleen in het geheugen. Met ?bewaar=1 in sessionStorage onder een eigen sleutel,
   om "app sluiten en opnieuw openen" te kunnen testen. De sleutel van de echte app (yorick-coach) wordt nooit gebruikt. */
(function(){
'use strict';
const DAG = '2026-12-24';                 // "vandaag" in het prototype
const WEEK = 52;
const KEY = 'proto-v4-herstel';
const VERSIE = 1;
const bewaarAan = new URLSearchParams(location.search).get('bewaar') === '1';
let mem = null;
const opslag = {
  lees(){ if(!bewaarAan) return mem; try { return JSON.parse(sessionStorage.getItem(KEY)); } catch(e){ return null; } },
  schrijf(v){ if(!bewaarAan){ mem = JSON.parse(JSON.stringify(v)); return; } try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch(e){} },
  wis(){ mem = null; try { sessionStorage.removeItem(KEY); } catch(e){} } };
const leeg = () => ({v:VERSIE, regs:[], weg:{}, veilig:null, lopend:null});
/* migratie: alleen aanvullen, nooit iets weggooien wat herkend wordt */
function migreer(x){ if(!x || typeof x !== 'object' || !Array.isArray(x.regs)) return leeg();
  const s = Object.assign(leeg(), x); s.regs = s.regs.filter(r => r && r.rid && r.status); if(typeof s.weg !== 'object' || !s.weg) s.weg = {}; s.v = VERSIE; return s; }
let S = migreer(opslag.lees());
const subs = [];
const bewaar = () => { opslag.schrijf(S); subs.forEach(f => { try { f(); } catch(e){} }); };

const TELT_NIET = ['niet gestart', 'bezig'];
const pijnIn = r => r.gevoel === 'pijnlijk' || r.gestoptDoor === 'pijn' || (r.redenen || []).includes('pijn') || (r.pijn || []).length > 0;
const pijnBron = r => r.gestoptDoor === 'pijn' ? 'gestopt wegens pijn' : (r.redenen || []).includes('pijn') ? 'oefening overgeslagen wegens pijn' : (r.pijn || []).length ? 'pijn gemeld, daarna doorgegaan' : 'na afloop "pijnlijk" gekozen';

const F = {
  DAG, WEEK, bewaarAan,
  /* registreren: idempotent per speler-sessie (rid). Geeft true als er iets nieuws werd vastgelegd. */
  registreer(r){ if(!r || !r.rid || !r.status || TELT_NIET.includes(r.status)) { if(r && r.rid && S.lopend && S.lopend.rid === r.rid){ S.lopend = null; bewaar(); } return false; }
    const i = S.regs.findIndex(x => x.rid === r.rid);
    const rec = Object.assign({dag:DAG, ts:Date.now()}, JSON.parse(JSON.stringify(r)));
    if(i >= 0){ // dezelfde sessie nog eens gemeld (dubbel sluiten, herstel na herladen): alleen aanvullen, niet verdubbelen
      const oud = S.regs[i]; if(!oud.gevoel && rec.gevoel) oud.gevoel = rec.gevoel; if(pijnIn(oud)) F._veilig(oud); if(S.lopend && S.lopend.rid === r.rid) S.lopend = null; bewaar(); return false; }
    S.regs.push(rec); if(pijnIn(rec)) F._veilig(rec); if(S.lopend && S.lopend.rid === r.rid) S.lopend = null; bewaar(); return true; },
  /* pijn: welke oefeningen. Bij "pijnlijk" achteraf weet je niet welke stap, dan geldt de hele routine. Meerdere meldingen op een dag worden samengevoegd. */
  _veilig(r){ const ks = (r.pijnKs && r.pijnKs.length) ? r.pijnKs : (r.ks || []); const m = {rt:r.id, naam:r.naam, bron:pijnBron(r), rid:r.rid, ks, plekken:(r.pijn || []).slice(), oefenen: r.status === 'oefenmodus'};
    if(!S.veilig || S.veilig.dag !== DAG) S.veilig = Object.assign({dag:DAG, meldingen:[m]}, m);
    else if(!S.veilig.meldingen.some(x => x.rid === r.rid)){ S.veilig.meldingen.push(m); S.veilig.ks = [...new Set(S.veilig.ks.concat(ks))]; }
    else { const x = S.veilig.meldingen.find(x => x.rid === r.rid); x.ks = [...new Set(x.ks.concat(ks))]; S.veilig.ks = [...new Set(S.veilig.ks.concat(ks))]; } },
  /* feitelijke status van een routine vandaag: voltooid wint; anders de laatste echte poging; oefenen alleen als er niets anders is */
  status(rt){ const xs = S.regs.filter(x => x.id === rt && x.dag === DAG); if(!xs.length) return null;
    return xs.find(x => x.status === 'voltooid') || xs.filter(x => x.status !== 'oefenmodus').pop() || xs[xs.length-1]; },
  vandaag(){ return S.regs.filter(x => x.dag === DAG); },
  /* verbergen geldt voor één routine op één dag, overal in de app */
  verberg(rt, ja){ const k = DAG+':'+rt; if(ja) S.weg[k] = true; else delete S.weg[k]; bewaar(); },
  verborgen(rt){ return !!S.weg[DAG+':'+rt]; },
  veilig(){ return S.veilig && S.veilig.dag === DAG ? S.veilig : null; },
  /* nieuwe ochtendcheck (volgende dag in het echt): dan beslist de pijnvraag van de ochtendcheck weer */
  nieuweOchtendcheck(){ S.veilig = null; bewaar(); },
  /* lopende routine, om na sluiten of herladen te kunnen hervatten */
  snap(x){ S.lopend = x ? JSON.parse(JSON.stringify(Object.assign({ts:Date.now(), dag:DAG}, x))) : null; bewaar(); },
  lopend(){ const l = S.lopend; if(!l) return null; if(l.dag !== DAG || Date.now() - l.ts > 6*3600*1000) return null; return l; },
  /* coach-export: alleen wat naar de coach mag, elke sessie één keer, vaste volgorde */
  coachRegels(zin){ const xs = S.regs.filter(x => x.naarCoach && x.dag === DAG).sort((a, b) => a.ts - b.ts); const v = F.veilig();
    /* V4.2: elke pijnmelding apart, met oefening, kant en set, ook als hij tijdens oefenen kwam (dan telt de routine niet, de pijn wel) */
    const kantN = {L:'links', R:'rechts'};
    const pl = m => (m.plekken || []).map(p => p.naam+(p.kant ? ' '+kantN[p.kant] : '')+(p.set ? ', set '+p.set : '')).join('; ');
    return xs.map(zin).concat(v ? v.meldingen.map(m => 'Pijn gemeld bij '+m.naam+(pl(m) ? ' ('+pl(m)+')' : '')+': '+m.bron+(m.oefenen ? ', tijdens oefenen (telt niet als training)' : '')+'.')
      .concat(['Daarna stelde de module vandaag niets meer voor.']) : []); },
  weekTelling(){ const xs = S.regs.filter(x => x.dag === DAG); return {voltooid: xs.filter(x => x.status === 'voltooid').length, niet: xs.filter(x => x.naarCoach && x.status !== 'voltooid').length}; },
  abonneer(f){ subs.push(f); },
  wis(){ S = leeg(); opslag.wis(); bewaar(); },
  _ruw(){ return JSON.parse(JSON.stringify(S)); }
};
window.FEIT = F;
})();
