/* Herstel & mobiliteit · in de app (integratiestap I3a, v4.68).
   Draait binnen index.html, in het venster #hm (js/hm-host.js). Leest en schrijft alleen via window.HMAPP:
   - HMAPP.ctx(): je dag uit plan en ochtendcheck, als invoer voor de goedgekeurde regels (VW.startStatus);
   - HMAPP.registreer(): een volledig afgeronde routine telt één keer als gedaan (S.rt via setRt).
   Pijn melden vanuit de module (lichaamskaart, P1a/P2a/P3a) volgt in I3b; tot dan beslist je ochtendcheck. */
(function(){
'use strict';
const $ = s => document.querySelector(s);
const root = () => document.getElementById('hm');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.ANIM = V3.ANIM3;
const R = V3.ROUT, LIB = (window.LIB || []).concat(window.LIB_NIEUW || []);
const st = {tab: 'rt', open: null};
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
  let h = '<div class="hm-test" role="note"><b>Testversie</b> Gekoppeld aan je plan en ochtendcheck. Een routine die je helemaal afrondt, telt als gedaan voor vandaag. Pijn melden kan hier nog niet: gebruik je ochtendcheck.'
    + (c.vandaag.length || c.pijnVandaag || c.totA != null ? '<span class="hm-dag">Vandaag: '+esc([c.vandaag.filter(x => x.t !== 'rest').map(x => x.title || x.t).join(' en ') || 'rustdag', c.pijnVandaag ? 'pijn '+c.pijnVandaag.naam : '', c.totA != null ? c.totA+' dagen tot '+(c.aNaam || 'je A-wedstrijd') : ''].filter(Boolean).join(' · '))+'</span>' : '')+'</div>';
  h += '<div class="st-tabs" role="tablist">'+[['rt','Routines'],['ex','Oefeningen']].map(([k, n]) => '<button role="tab" aria-selected="'+(st.tab === k)+'" data-tab2="'+k+'">'+n+'</button>').join('')+'</div>';
  h += st.tab === 'rt' ? lijstRt() : lijstEx();
  $('#hm-view').innerHTML = h; }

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

function play(rt){ dicht(); const host = document.createElement('div'); root().appendChild(host); document.body.classList.add('noscroll');
  const sp = new window.Speler(host, rt, {beeld: BEELD.voorkeur(), onKlaar: r => window.HMAPP.registreer(r), onClose(s){ if(s._dicht) return; s._dicht = true; s.destroy(); host.remove(); document.body.classList.remove('noscroll'); window.__sp = null; render(); }});
  window.__sp = sp; return sp; }

document.addEventListener('click', e => { if(e.target.closest('#hm_dicht')){ window.HMAPP.sluit(); return; }
  const b = e.target.closest('#hm [data-tab2],#hm [data-rt],#hm [data-ex],#hm [data-start],#hm [data-dicht]'); if(!b) return;
  if(b.dataset.tab2){ st.tab = b.dataset.tab2; render(); }
  else if(b.dataset.rt) rtSheet(b.dataset.rt);
  else if(b.dataset.start) play(R[b.dataset.start]);
  else if(b.dataset.ex) play(BEELD.losRt(b.dataset.ex));
  else if(b.dataset.dicht) dicht(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !window.__sp && root() && !root().hidden) dicht(); });
window.__hm = {versie: '2', R, st, render, dicht, status: id => status(id, ctx())};
})();
