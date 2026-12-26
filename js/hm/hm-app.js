/* Herstel & mobiliteit · testversie in de app (integratiestap I1).
   Alleen aan te zetten in Meer → Instellingen (S.settings.hm). Deze pagina leest en schrijft niets in je app-gegevens:
   geen localStorage, geen Sheet, geen registratie. Koppeling met plan, ochtendcheck, pijn en historie volgt in stap I3. */
(function(){
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.ANIM = V3.ANIM3;
const R = V3.ROUT, LIB = (window.LIB || []).concat(window.LIB_NIEUW || []);
const st = {tab: 'rt', open: null};
const dur = id => V3.duurMin(R[id]);
const META = id => (window.RT41 && RT41.rt[id]) || null;

/* zelfde groepen als in het prototype */
const G = [['Bij je training (warming-up)', id => /^WU_/.test(id) || ['KRACHT_ON','BRICK_T','ZWEM_DROOG'].includes(id)],
  ['Na de training (comfort)', id => /^CD_|^REC_|^NA_/.test(id) || id === 'AVOND'], ['Belastbaarheid', id => id === 'KUIT_NA'],
  ['Onderhoud', id => /^ONDH_/.test(id)], ['Rug (bestaande regels)', id => /^RUG/.test(id)], ['Mobiliteit per gebied', id => /^MOB_/.test(id)]];

function lijstRt(){ const used = new Set(); let h = '';
  for(const [n, f] of G){ const ids = Object.keys(R).filter(id => !used.has(id) && f(id)); ids.forEach(i => used.add(i)); if(!ids.length) continue;
    h += '<div class="sec"><h2>'+esc(n)+'</h2><span class="small">'+ids.length+'</span></div><div class="grid2">'
      + ids.map(id => '<button class="rtc" data-rt="'+id+'"><b>'+esc(R[id].n)+'</b><span class="m">'+dur(id)+' min'+(R[id].plan ? '' : ' · nieuw')+'</span></button>').join('')+'</div>'; }
  return h; }
function lijstEx(){ const met = k => BEELD.kies ? BEELD.kies(k, 'video') : null;
  return '<div class="hm-ex">'+LIB.slice().sort((a, b) => a.n.localeCompare(b.n, 'nl')).map(x => { const v = window.VID4 && VID4[x.k];
    return '<button class="kr" data-ex="'+esc(x.k)+'"><span class="kr-t"><b>'+esc(x.n)+'</b><span class="m">'+esc([x.soort, v ? 'video' : 'tekening'].filter(Boolean).join(' · '))+'</span></span><span class="kr-s">Bekijk</span></button>'; }).join('')+'</div>'; }

function render(){
  let h = '<div class="hm-test" role="note"><b>Testversie</b> Nog niet gekoppeld aan je plan, ochtendcheck en pijn. Wat je hier doet, wordt niet opgeslagen en telt niet als gedaan.</div>';
  h += '<div class="st-tabs" role="tablist">'+[['rt','Routines'],['ex','Oefeningen']].map(([k, n]) => '<button role="tab" aria-selected="'+(st.tab === k)+'" data-tab2="'+k+'">'+n+'</button>').join('')+'</div>';
  h += st.tab === 'rt' ? lijstRt() : lijstEx();
  $('#view').innerHTML = h; }

function sheet(html){ dicht(); const sc = document.createElement('div'); sc.className = 'v3scrim'; sc.dataset.dicht = '1'; const s = document.createElement('div'); s.className = 'v3sheet'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
  s.innerHTML = '<div class="grab"></div><button class="ib x btn sm" data-dicht="1" aria-label="Sluiten">✕</button>'+html; document.body.append(sc, s); document.body.classList.add('noscroll');
  requestAnimationFrame(() => { sc.classList.add('on'); s.classList.add('on'); const h2 = s.querySelector('h2'); if(h2){ h2.tabIndex = -1; h2.focus(); } }); sc.addEventListener('click', dicht); }
function dicht(){ document.querySelectorAll('.v3scrim,.v3sheet').forEach(e => e.remove()); if(!window.__sp) document.body.classList.remove('noscroll'); }
function rtSheet(id){ const r = R[id]; if(!r) return; const t = window.VW && VW.tekst(id), m = META(id);
  let h = '<h2>'+esc(r.n)+'</h2><p class="small">'+dur(id)+' min'+(m && m.mat && m.mat.length ? ' · '+esc(m.mat.join(', ')) : '')+'</p>';
  if(t) h += '<dl class="rt4"><div><dt>Wanneer</dt><dd>'+esc(t.wanneer)+'</dd></div><div><dt>Niet doen als</dt><dd><ul class="vw-niet">'+t.niet.map(x => '<li>'+esc(x)+'</li>').join('')+'</ul></dd></div></dl>';
  h += '<p class="small hm-let">Of hij vandaag past, beoordeelt deze testversie nog niet. Twijfel je door pijn of je plan, start hem dan niet.</p>';
  h += '<ol class="hm-items">'+r.items.map(it => { const k = BEELD.sleutel(it); const l = LIB.find(x => x.k === k); return '<li>'+esc((l && l.n) || it.n || k || '')+'</li>'; }).join('')+'</ol>';
  h += '<div class="row"><button class="btn pri" data-start="'+id+'">Start</button><button class="btn" data-dicht="1">Sluiten</button></div>';
  sheet(h); }

function play(rt){ dicht(); const host = document.createElement('div'); document.body.appendChild(host); document.body.classList.add('noscroll');
  const sp = new window.Speler(host, rt, {beeld: BEELD.voorkeur(), onClose(s){ if(s._dicht) return; s._dicht = true; s.destroy(); host.remove(); document.body.classList.remove('noscroll'); window.__sp = null; render(); }});
  window.__sp = sp; return sp; }

document.addEventListener('click', e => { const b = e.target.closest('[data-tab2],[data-rt],[data-ex],[data-start],[data-dicht]'); if(!b) return;
  if(b.dataset.tab2){ st.tab = b.dataset.tab2; render(); }
  else if(b.dataset.rt) rtSheet(b.dataset.rt);
  else if(b.dataset.start) play(R[b.dataset.start]);
  else if(b.dataset.ex) play(BEELD.losRt(b.dataset.ex));
  else if(b.dataset.dicht) dicht(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape' && !window.__sp) dicht(); });
render();
window.__hm = {versie: '1', R, st};
})();
