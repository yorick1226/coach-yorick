/* Herstel & mobiliteit · in de app (integratiestap I3a, v4.68).
   Draait binnen index.html, in het venster #hm (js/hm-host.js). Leest en schrijft alleen via window.HMAPP:
   - HMAPP.ctx(): je dag uit plan en ochtendcheck, als invoer voor de goedgekeurde regels (VW.startStatus);
   - HMAPP.registreer(): een volledig afgeronde routine telt één keer als gedaan (S.rt via setRt).
   - HMAPP.pijn(): pijn uit de lichaamskaart naar je ochtendcheck van vandaag (setPains), volgens P1a, P2a en P3a (I3b). */
(function(){
'use strict';
const $ = s => document.querySelector(s);
const root = () => document.getElementById('hm');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.ANIM = V3.ANIM3;
const R = V3.ROUT, LIB = (window.LIB || []).concat(window.LIB_NIEUW || []);
const st = {tab: 'rt', open: null, pv: 'voor', pk: null, pmsg: ''};
const dur = id => V3.duurMin(R[id]);
const META = id => (window.RT41 && RT41.rt[id]) || null;
/* app-pijn (ochtendcheck, 4 of hoger: de bestaande grens van de app) naar de gebieden van de module */
const PIJN_GEBIED = {'Kuit L':'onderbeen','Kuit R':'onderbeen','Scheen L':'onderbeen','Scheen R':'onderbeen','Achilles/hiel L':'onderbeen','Achilles/hiel R':'onderbeen','Voet':'onderbeen',
  'Knie L':'knie','Knie R':'knie','Heup/lies':'heup','Onderrug':'romp','Schouder':'boven'};
function ctx(){ const c = window.HMAPP.ctx(); const p = Object.entries(c.pijn || {}).filter(([k, v]) => v >= 4 && PIJN_GEBIED[k]);
  return Object.assign({}, c, {pijnVandaag: p.length ? {gebied: [...new Set(p.map(([k]) => PIJN_GEBIED[k]))], naam: p.map(([k, v]) => k+' '+v).join(', ')} : null}); }
const ksVan = id => [...new Set((R[id].items || []).map(it => BEELD.sleutel(it)).filter(Boolean))];
function status(id, c){ return VW.startStatus({id, ks: ksVan(id)}, c); }
const SNAAM = {plan:'hoort bij een sessie', zelf:'past vandaag', geblokt:'vandaag niet', aanbevolen:'aanbevolen'};

/* zelfde groepen als in het prototype */
const G = [['Bij je training (warming-up)', id => /^WU_/.test(id) || ['KRACHT_ON','BRICK_T','ZWEM_DROOG'].includes(id)],
  ['Na de training (comfort)', id => /^CD_|^REC_|^NA_/.test(id) || id === 'AVOND'], ['Belastbaarheid', id => id === 'KUIT_NA'],
  ['Onderhoud', id => /^ONDH_/.test(id)], ['Rug (bestaande regels)', id => /^RUG/.test(id)], ['Mobiliteit per gebied', id => /^MOB_/.test(id)]];

function lijstRt(){ const used = new Set(); let h = ''; const c = ctx();
  for(const [n, f] of G){ const ids = Object.keys(R).filter(id => !used.has(id) && f(id)); ids.forEach(i => used.add(i)); if(!ids.length) continue;
    h += '<div class="sec"><h2>'+esc(n)+'</h2><span class="small">'+ids.length+'</span></div><div class="grid2">'
      + ids.map(id => { const z = status(id, c), af = window.HMAPP.gedaan(id);
        return '<button class="rtc" data-rt="'+id+'" data-staat="'+z.staat+'"><b>'+esc(R[id].n)+'</b><span class="m">'+dur(id)+' min</span><span class="m hm-st hm-st-'+(af ? 'af' : z.staat)+'">'+(af ? '✓ vandaag gedaan' : SNAAM[z.staat] + (z.staat !== 'geblokt' && z.zacht.length ? ' · let op' : ''))+'</span></button>'; }).join('')+'</div>'; }
  return h; }
function lijstEx(){ const met = k => BEELD.kies ? BEELD.kies(k, 'video') : null;
  return '<div class="hm-ex">'+LIB.slice().sort((a, b) => a.n.localeCompare(b.n, 'nl')).map(x => { const v = window.VID4 && VID4[x.k];
    return '<button class="kr" data-ex="'+esc(x.k)+'"><span class="kr-t"><b>'+esc(x.n)+'</b><span class="m">'+esc([x.soort, v ? 'video' : 'tekening'].filter(Boolean).join(' · '))+'</span></span><span class="kr-s">Bekijk</span></button>'; }).join('')+'</div>'; }

function render(){
  const c = ctx();
  let h = '<div class="hm-test" role="note">Gekoppeld aan je plan en ochtendcheck. Een routine die je helemaal afrondt, telt als gedaan voor vandaag. Pijn die je hier meldt, komt in je ochtendcheck. <b>Nog niet nagekeken</b> De uitleg, animaties en belastingsklassen zijn nog niet door een fysio of trainer gecontroleerd.'
    + (c.vandaag.length || c.pijnVandaag || c.totA != null ? '<span class="hm-dag">Vandaag: '+esc([c.vandaag.filter(x => x.t !== 'rest').map(x => x.title || x.t).join(' en ') || 'rustdag', c.pijnVandaag ? 'pijn '+c.pijnVandaag.naam : '', c.totA != null ? c.totA+' dagen tot '+(c.aNaam || 'je A-wedstrijd') : ''].filter(Boolean).join(' · '))+'</span>' : '')+'</div>';
  h += '<div class="st-tabs" role="tablist">'+[['rt','Routines'],['ex','Oefeningen'],['pijn','Pijn']].map(([k, n]) => '<button role="tab" aria-selected="'+(st.tab === k)+'" data-tab2="'+k+'">'+n+'</button>').join('')+'</div>';
  h += st.tab === 'rt' ? lijstRt() : st.tab === 'pijn' ? lijstPijn() : lijstEx();
  $('#hm-view').innerHTML = h;
  if(st.tab === 'pijn') kaartTekenen(); }

/* ---------- pijn melden (I3b) ----------
   Kaartgebied → plek in je ochtendcheck (PAIN_LOCS), zoals vastgelegd in INTEGRATIE-I0 en goedgekeurd op 26 december:
   P1a kuit-gebied: eerst vragen "kuit of achillespees/hiel"; P2a enkel → Anders; P3a knie → Knie L/R.
   Voet, heup/lies en schouder hebben in de app geen kant; dij, nek, borst, buik, bovenrug en zijkant rug → Anders. */
const NAAR = {scheen:'Scheen', knie:'Knie', voet:'Voet', bil:'Heup/lies', heupbuiger:'Heup/lies', adductoren:'Heup/lies', onderrug:'Onderrug', schouder:'Schouder'};
const MET_KANT = ['Scheen', 'Knie', 'Kuit', 'Achilles/hiel'];
function plekVan(k){ if(!k) return null; if(k.r === 'kuit') return k.keuze ? k.keuze+' '+k.side : null;
  const p = NAAR[k.r] || 'Anders'; return MET_KANT.includes(p) ? p+' '+k.side : p; }
function verliesZin(k, plek){ if(!plek) return ''; if(plek === 'Anders') return 'De app heeft hier geen eigen plek voor; het komt als "Anders" in je ochtendcheck.';
  if(k.side && !MET_KANT.some(m => plek.startsWith(m))) return 'De app houdt bij deze plek geen links of rechts bij.'; return ''; }
function lijstPijn(){ const nu = window.HMAPP.pijnNu(), k = st.pk, plek = plekVan(k); const KN = window.KaartV3;
  let h = '<p class="small">Tik waar het pijn doet en kies hoe erg (0–10). Het komt in je ochtendcheck van vandaag, in hetzelfde veld. Vanaf 4 is je dag rood en stelt de module routines voor dat gebied niet voor.</p>';
  if(st.pmsg) h += '<p class="hm-pmsg" role="status">'+esc(st.pmsg)+'</p>';
  const ks = Object.keys(nu);
  h += '<div class="hm-pnu"><b>Vandaag gemeld</b>'+(ks.length ? '<div class="chips">'+ks.map(p => '<span class="chip sm hm-pchip'+(nu[p] >= 4 ? ' rood' : '')+'">'+esc(p)+' '+nu[p]+'<button class="hm-pweg" data-pweg="'+esc(p)+'" aria-label="'+esc(p)+' weghalen">✕</button></span>').join('')+'</div>' : '<span class="small"> niets</span>')+'</div>';
  h += '<div class="seg hm-pv" role="group" aria-label="Aanzicht">'+[['voor','Voorkant'],['achter','Achterkant']].map(([v, n]) => '<button data-pv="'+v+'" aria-pressed="'+(st.pv === v)+'">'+n+'</button>').join('')+'</div>';
  h += '<div id="hm-kaart" class="hm-kaart"></div>';
  if(k){ h += '<div class="hm-pkeuze"><b>'+esc(KN.NAAM[k.r]+(k.side ? ' '+KN.KANT[k.side] : ''))+'</b>';
    if(k.r === 'kuit') h += '<p class="small">Kuit of achillespees/hiel? Dat vraagt een andere aanpak.</p><div class="chips">'+[['Kuit','Kuit'],['Achilles/hiel','Achillespees of hiel']].map(([v, n]) => '<button class="chip" data-pkeuze="'+v+'" aria-pressed="'+(k.keuze === v)+'">'+n+'</button>').join('')+'</div>';
    if(plek){ const vz = verliesZin(k, plek); h += '<p class="small">Komt in je ochtendcheck als <b>'+esc(plek)+'</b>'+(nu[plek] != null ? ' (nu '+nu[plek]+')' : '')+'.'+(vz ? ' '+esc(vz) : '')+'</p>'
      + '<div class="hm-pscore" role="group" aria-label="Pijnscore">'+[1,2,3,4,5,6,7,8,9,10].map(n => '<button class="chip sm'+(n >= 4 ? ' rood' : '')+'" data-hmscore="'+n+'">'+n+'</button>').join('')+'</div>'; }
    h += '</div>'; }
  h += '<p class="small hm-let">Bij pijn die blijft of erger wordt: laat het beoordelen. De module stelt dan niets voor dat gebied voor, maar stelt geen diagnose.</p>';
  return h; }
function kaartTekenen(){ const host = document.getElementById('hm-kaart'); if(!host || !window.KaartV3) return;
  new KaartV3.BodyMap(host, {view: st.pv, h: 360, sel: st.pk ? {id: st.pk.r, side: st.pk.side} : null,
    onPick(r, side){ st.pk = {r, side, keuze: null}; st.pmsg = ''; render(); const e = document.querySelector('#hm .hm-pkeuze'); if(e) e.scrollIntoView({block: 'nearest'}); }}); }
function pijnOpslaan(plek, score){ const u = window.HMAPP.pijn(plek, score); st.pmsg = u.zin; if(u.ok) st.pk = null; render(); }

function sheet(html){ dicht(); const sc = document.createElement('div'); sc.className = 'v3scrim'; sc.dataset.dicht = '1'; const s = document.createElement('div'); s.className = 'v3sheet'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
  s.innerHTML = '<div class="grab"></div><button class="ib x btn sm" data-dicht="1" aria-label="Sluiten">✕</button>'+html; root().append(sc, s); document.body.classList.add('noscroll');
  requestAnimationFrame(() => { sc.classList.add('on'); s.classList.add('on'); const h2 = s.querySelector('h2'); if(h2){ h2.tabIndex = -1; h2.focus(); } }); sc.addEventListener('click', dicht); }
function dicht(){ document.querySelectorAll('.v3scrim,.v3sheet').forEach(e => e.remove()); if(!window.__sp) document.body.classList.remove('noscroll'); }
function rtSheet(id){ const r = R[id]; if(!r) return; const t = window.VW && VW.tekst(id), m = META(id);
  let h = '<h2>'+esc(r.n)+'</h2><p class="small">'+dur(id)+' min'+(m && m.mat && m.mat.length ? ' · '+esc(m.mat.join(', ')) : '')+'</p>';
  const z = status(id, ctx()), af = window.HMAPP.gedaan(id);
  if(z.staat === 'geblokt') h += '<div class="hm-oordeel geblokt"><b>Vandaag niet</b><ul>'+z.hard.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul><p class="small">Voor kracht en belastbaarheid is dit een harde grens: hij start dan niet, ook niet om te oefenen (besluit B6a).</p></div>';
  else h += '<div class="hm-oordeel"><b>'+(af ? 'Vandaag al gedaan' : z.staat === 'plan' ? 'Hoort bij een sessie in je plan' : 'Past vandaag')+'</b>'+(z.zacht.length ? '<p class="small">De module zou hem vandaag niet voorstellen: '+esc(z.zacht.join('; '))+'. Zelf starten mag.</p>' : '')+'</div>';
  if(t) h += '<dl class="rt4"><div><dt>Wanneer</dt><dd>'+esc(t.wanneer)+'</dd></div><div><dt>Niet doen als</dt><dd><ul class="vw-niet">'+t.niet.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul></dd></div></dl>';
  h += '<p class="small hm-let">Beoordeeld met je plan van gisteren, vandaag en morgen, je benen uit de ochtendcheck en pijn van 4 of hoger. Slaap en spierpijn als score heeft de app niet; die tellen niet mee.</p>';
  h += '<ol class="hm-items">'+r.items.map(it => { const k = BEELD.sleutel(it); const l = LIB.find(x => x.k === k); return '<li>'+esc((l && l.n) || it.n || k || '')+'</li>'; }).join('')+'</ol>';
  h += '<div class="row">'+(z.staat === 'geblokt' ? '' : '<button class="btn pri" data-start="'+id+'">Start</button>')+'<button class="btn" data-dicht="1">Sluiten</button></div>';
  sheet(h); }

function play(rt){ if(window.veiligPoort && !window.veiligPoort(rt, 'module', {door: () => play(rt)})) return; dicht(); const host = document.createElement('div'); root().appendChild(host); document.body.classList.add('noscroll');
  const sp = new window.Speler(host, rt, {beeld: BEELD.voorkeur(), onKlaar: r => window.HMAPP.registreer(r), onClose(s){ if(s._dicht) return; s._dicht = true; const res = s.result();
    if(res.pijnNaarCoach){ st.tab = 'pijn'; st.pk = null; st.pmsg = 'Je meldde pijn tijdens '+res.naam+' ('+res.pijn.map(p => p.naam).join(', ')+'). Leg hier vast waar en hoe erg, dan weet je ochtendcheck het ook.'; }
    s.destroy(); host.remove(); document.body.classList.remove('noscroll'); window.__sp = null; render(); }});
  window.__sp = sp; return sp; }

document.addEventListener('click', e => { if(e.target.closest('#hm_dicht')){ window.HMAPP.sluit(); return; }
  const b = e.target.closest('#hm [data-tab2],#hm [data-rt],#hm [data-ex],#hm [data-start],#hm [data-dicht],#hm [data-pv],#hm [data-pkeuze],#hm [data-hmscore],#hm [data-pweg]'); if(!b) return;
  if(b.dataset.pv){ st.pv = b.dataset.pv; st.pk = null; render(); return; }
  if(b.dataset.pkeuze){ st.pk.keuze = b.dataset.pkeuze; render(); return; }
  if(b.dataset.hmscore){ const p = plekVan(st.pk); if(p) pijnOpslaan(p, +b.dataset.hmscore); return; }
  if(b.dataset.pweg){ pijnOpslaan(b.dataset.pweg, 0); return; }
  if(b.dataset.tab2){ st.tab = b.dataset.tab2; st.pmsg = ''; render(); }
  else if(b.dataset.rt) rtSheet(b.dataset.rt);
  else if(b.dataset.start) play(R[b.dataset.start]);
  else if(b.dataset.ex) play(BEELD.losRt(b.dataset.ex));
  else if(b.dataset.dicht) dicht(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !window.__sp && root() && !root().hidden) dicht(); });
window.__hm = {versie: '3', R, st, render, dicht, status: id => status(id, ctx()), plekVan, open: id => { if(R[id]) rtSheet(id); }};
})();
