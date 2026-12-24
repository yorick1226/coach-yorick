/* Studio-prototype v2: gedeelde onderdelen voor beide concepten.
   Lichaamskaart, miniaturen, bibliotheekfilters, voortgangsgrafiek en favorieten.
   Er wordt NIETS opgeslagen: favorieten en eigen routines leven alleen in het geheugen van deze pagina. */
(function(){
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const NS = 'http://www.w3.org/2000/svg';

/* ---------- neutrale stand voor kaart en miniaturen ---------- */
const sp = {root:{p:[0,96.5,0]}, L:{leg:{ik:[0.5,7.2,10.5], pole:[1,0,0.08], fd:[1,0,0.1]}, arm:{sf:3, sa:13, e:10}}, R:{leg:{ik:[0.5,7.2,-10.5], pole:[1,0,-0.08], fd:[1,0,-0.1]}, arm:{sf:3, sa:13, e:10}}};
const STAAN = {n:'staan', views:[{n:'voor', yaw:-90, pitch:3}, {n:'achter', yaw:90, pitch:3}], props:[], acc:{}, kf:[{hold:1, tr:1, p:sp}, {hold:1, tr:1, p:sp}]};

/* ---------- regio's van de lichaamskaart ----------
   mus: welke anatomische vlakken (zie RIG.MUS) de regio tekent; g: welke gebiedslabels uit de bibliotheek erbij horen. */
const MAP = [
  {id:'nek', n:'Nek', mus:['nek'], g:['nek'], v:['voor','achter']},
  {id:'schouder', n:'Schouders', mus:['L:delt','R:delt'], g:['schouder'], v:['voor','achter']},
  {id:'borst', n:'Borst', mus:['borst'], g:['borst'], v:['voor']},
  {id:'buik', n:'Buik en romp', mus:['buik','schuin'], g:['buik','schuine buik','romp','flank'], v:['voor']},
  {id:'heupbuiger', n:'Heupbuigers', mus:['hfT_L','hfT_R','L:hfl','R:hfl'], g:['heupbuiger','heup'], v:['voor']},
  {id:'adductoren', n:'Binnenkant dij', mus:['L:add','R:add'], g:['adductoren'], v:['voor','achter']},
  {id:'quadriceps', n:'Voorkant dij', mus:['L:quad','R:quad'], g:['quadriceps','knie'], v:['voor']},
  {id:'scheen', n:'Scheen', mus:['L:tib','R:tib'], g:['scheen','wreef'], v:['voor']},
  {id:'bovenrug', n:'Bovenrug', mus:['bovenrug'], g:['bovenrug','wervelkolom'], v:['achter']},
  {id:'lat', n:'Zijkant rug', mus:['lat'], g:['brede rugspier','flank'], v:['achter']},
  {id:'onderrug', n:'Onderrug', mus:['onderrug'], g:['onderrug','wervelkolom'], v:['achter']},
  {id:'bil', n:'Bil en heup', mus:['bilL','bilR'], g:['bil','heup'], v:['achter']},
  {id:'hamstring', n:'Achterkant dij', mus:['L:ham','R:ham'], g:['hamstring'], v:['achter']},
  {id:'kuit', n:'Kuit en achillespees', mus:['L:kuit','R:kuit','L:sol','R:sol'], g:['kuit','achillespees'], v:['achter']},
  {id:'enkel', n:'Enkel', mus:['L:enkel','R:enkel'], g:['enkel'], v:['voor','achter']},
  {id:'voet', n:'Voet', mus:['L:voetM','R:voetM'], g:['voet','tenen'], v:['voor','achter']}
];
const MAPI = Object.fromEntries(MAP.map(r => [r.id, r]));
const regionsFor = g => MAP.filter(r => (g||[]).some(x => r.g.includes(x))).map(r => r.id);

/* tekent alle paden van één regio in een gegeven pose/camera */
function regionD(S, C, mk){ const [side, key] = mk.includes(':') ? mk.split(':') : ['T', mk]; const mus = RIG.MUS[key]; if(!mus) return '';
  let d = ''; for(const part of S.parts){ if(part.sg.kind !== mus.seg) continue; if(side !== 'T' && part.sg.side !== side) continue; d += R2D.regionPath(part, C, mus, C.view); } return d; }

/* ---------- lichaamskaart ---------- */
function BodyMap(svg, o){ this.svg = svg; this.o = Object.assign({view:'voor', sel:null, focus:[], counts:{}, onPick(){}}, o); this.cache = {}; this.draw(); }
BodyMap.prototype.base = function(view){ if(this.cache[view]) return this.cache[view];
  const tmp = document.createElementNS(NS, 'svg'); const f = new R2D.Fig2D(tmp, STAAN, {style:'silhouet', view: view === 'voor' ? 0 : 1, ghost:false, arrow:false, noAcc:true, pad:8});
  const P = f.poseAt(0); const S = R2D.shapes(P, f.C); const paths = {};
  for(const r of MAP){ if(!r.v.includes(view)) continue; let d = ''; for(const mk of r.mus) d += regionD(S, f.C, mk); if(d) paths[r.id] = d; }
  // middelpunt per regio voor de aandachtsmarkering (gemiddelde van de padpunten)
  const mid = {}; for(const id in paths){ const nums = paths[id].match(/-?\d+(\.\d+)?/g).map(Number); let x = 0, y = 0, n = 0; for(let i=0;i+1<nums.length;i+=2){ x += nums[i]; y += nums[i+1]; n++; } mid[id] = [x/n, y/n]; }
  return this.cache[view] = {html: tmp.innerHTML, vb: tmp.getAttribute('viewBox'), paths, mid}; };
BodyMap.prototype.draw = function(){ const b = this.base(this.o.view); const o = this.o;
  let s = b.html + '<g class="bm">';
  for(const id in b.paths){ const r = MAPI[id]; const n = o.counts[id]; s += '<path class="rg'+(o.sel === id ? ' sel' : '')+(o.focus.includes(id) ? ' foc' : '')+'" data-r="'+id+'" d="'+b.paths[id]+'" role="button" tabindex="0" aria-pressed="'+(o.sel === id)+'" aria-label="'+esc(r.n)+(n ? ', '+n+' oefeningen' : '')+(o.focus.includes(id) ? ', aandachtspunt' : '')+'"><title>'+esc(r.n)+'</title></path>'; }
  for(const id of o.focus){ const m = b.mid[id]; if(!m) continue; s += '<circle class="focdot" cx="'+m[0].toFixed(1)+'" cy="'+m[1].toFixed(1)+'" r="2.4"/>'; }
  s += '</g>'; this.svg.setAttribute('viewBox', b.vb); this.svg.innerHTML = s;
  if(!this.bound){ this.bound = true; const pick = e => { const p = e.target.closest('[data-r]'); if(!p) return; this.o.onPick(p.dataset.r); };
    this.svg.addEventListener('click', pick); this.svg.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(e); } }); } };
BodyMap.prototype.set = function(o){ Object.assign(this.o, o); this.draw(); };

/* ---------- miniaturen ---------- */
const miniCache = {};
/* staand figuurtje met de doelregio's licht gemarkeerd: voor oefeningen zonder animatie */
function mini(ids, view){ view = view || (ids.some(i => MAPI[i] && MAPI[i].v[0] === 'achter') && !ids.some(i => MAPI[i] && MAPI[i].v[0] === 'voor') ? 'achter' : 'voor'); const key = view+':'+ids.join(','); if(miniCache[key]) return miniCache[key];
  const bm = BodyMap.prototype.base.call({cache: mini.base || (mini.base = {})}, view); let s = bm.html;
  for(const id of ids) if(bm.paths[id]) s += '<path d="'+bm.paths[id]+'" fill="#A58AD8" opacity=".85"/>';
  return miniCache[key] = '<svg viewBox="'+bm.vb+'" aria-hidden="true" focusable="false">'+s+'</svg>'; }
/* echte pose uit de animatie, op het moment van de meeste rek of inspanning */
function thumb(exId, o){ o = o || {}; const key = exId+':'+(o.style||'silhouet')+':'+(o.at||'end'); if(miniCache[key]) return miniCache[key]; const ex = window.EXS[exId]; if(!ex) return '';
  const tmp = document.createElementNS(NS, 'svg'); const f = new R2D.Fig2D(tmp, ex, {style:o.style||'silhouet', ghost:false, arrow:false, pad:6});
  f.render(o.at === 'start' ? f.kt.start : f.kt.end);
  return miniCache[key] = '<svg viewBox="'+tmp.getAttribute('viewBox')+'" aria-hidden="true" focusable="false">'+tmp.innerHTML+'</svg>'; }
function thumbFor(item){ const a = window.ANIM[item.k]; return a ? thumb(a) : mini(regionsFor(item.g)); }

/* ---------- bibliotheek ---------- */
const SOORT = {mobiliteit:'Mobiliteit', flexibiliteit:'Flexibiliteit', stabiliteit:'Stabiliteit', activatie:'Activatie', belastbaarheid:'Belastbaarheid', ontspanning:'Ontspanning', techniek:'Techniek'};
const MOMENT = {vooraf:'Vooraf', na:'Na de training', los:'Los moment', avond:'Avond'};
const SPORTN = {hard:'Hardlopen', trail:'Trail en berg', kracht:'Kracht', hyrox:'Hyrox', fiets:'Fietsen', alle:'Alle sporten'};
const BEWIJS = {matig:{n:'Matig bewijs', t:'Er is gericht onderzoek met een duidelijk effect, maar met beperkingen.'}, beperkt:{n:'Beperkt bewijs', t:'Weinig of indirect onderzoek; plausibel, niet aangetoond.'}, praktijk:{n:'Gangbare praktijk', t:'Veel gebruikt door trainers en therapeuten; geen vergelijkend onderzoek.'}};
function filterLib(f){ const q = (f.q||'').trim().toLowerCase(); const reg = f.region ? MAPI[f.region] : null;
  return window.LIB.filter(x => (!q || (x.n+' '+x.g.join(' ')+' '+x.pat).toLowerCase().includes(q))
    && (!reg || x.g.some(g => reg.g.includes(g)))
    && (!f.soort || x.soort === f.soort) && (!f.moment || x.mom.includes(f.moment))
    && (!f.sport || x.sport.includes(f.sport) || x.sport.includes('alle'))
    && (!f.geen || x.mat === 'geen') && (!f.anim || x.anim) && (!f.fav || FAV.ex.has(x.k)))
    .sort((a, b) => (b.anim - a.anim) || (a.niv - b.niv) || a.n.localeCompare(b.n, 'nl')); }
function countsByRegion(){ const c = {}; for(const r of MAP) c[r.id] = window.LIB.filter(x => x.g.some(g => r.g.includes(g))).length; return c; }
const niv = n => '<span class="niv" aria-label="niveau '+n+' van 3">'+[1,2,3].map(i => '<i'+(i <= n ? ' class="on"' : '')+'></i>').join('')+'</span>';
function libCard(x){ const fav = FAV.ex.has(x.k);
  return '<article class="lc" data-k="'+x.k+'"><button class="lc-main" data-open="'+x.k+'" aria-label="'+esc(x.n)+', details"><span class="lc-fig">'+thumbFor(x)+'</span>'
   + '<span class="lc-tx"><b>'+esc(x.n)+'</b><span class="lc-sub">'+esc(SOORT[x.soort])+' · '+esc(x.g.slice(0,2).join(', '))+'</span>'
   + '<span class="lc-meta">'+niv(x.niv)+'<span>±'+Math.round(x.sec/5)*5+' s</span>'+(x.mat !== 'geen' ? '<span>'+esc(x.mat)+'</span>' : '')+(x.anim ? '<span class="anim">geanimeerd</span>' : '')+'</span></span></button>'
   + '<button class="star" data-fav="'+x.k+'" aria-pressed="'+fav+'" aria-label="'+(fav ? 'Uit favorieten' : 'Aan favorieten toevoegen')+'">'+(fav ? '★' : '☆')+'</button></article>'; }
/* detailvenster van één oefening */
function libDetail(x){ const a = window.ANIM[x.k]; const ex = a && window.EXS[a]; const I = ex && ex.info; const bw = BEWIJS[x.bew] || BEWIJS.praktijk;
  let s = '<div class="ld-fig">'+(a ? '<svg class="ld-anim" data-anim="'+a+'" role="img" aria-label="Animatie van '+esc(x.n)+'"></svg>' : mini(regionsFor(x.g)))+'</div>';
  s += '<h2 id="sheet-t">'+esc(x.n)+'</h2><p class="ld-sub">'+esc(SOORT[x.soort])+' · '+esc(x.pat)+' · '+esc(x.g.join(', '))+'</p>';
  if(I){ s += '<p>'+esc(I.doel)+' '+esc(I.waarom)+'</p><ol class="steps">'+I.stappen.map(t => '<li>'+esc(t)+'</li>').join('')+'</ol><p><b>Adem.</b> '+esc(I.adem)+'</p><p><b>Let op.</b> '+esc(I.fouten.join(', '))+'.</p><p><b>Dosering.</b> '+esc(I.dosering)+'</p>'; }
  else s += '<ol class="steps">'+x.how.map(t => '<li>'+esc(t)+'</li>').join('')+'</ol><p class="mut">Nog geen animatie. Een tekening of animatie komt pas in de app nadat een fysiotherapeut of trainer hem heeft gecontroleerd.</p>';
  s += '<dl class="facts"><dt>Soort</dt><dd>'+esc(SOORT[x.soort])+'</dd><dt>Niveau</dt><dd>'+niv(x.niv)+'</dd><dt>Materiaal</dt><dd>'+esc(x.mat)+'</dd><dt>Moment</dt><dd>'+x.mom.map(m => esc(MOMENT[m])).join(', ')+'</dd><dt>Sport</dt><dd>'+x.sport.map(m => esc(SPORTN[m])).join(', ')+'</dd>'
   + '<dt>Onderbouwing</dt><dd><span class="bew bew-'+x.bew+'">'+bw.n+'</span> '+esc(I ? I.bewijsTxt : bw.t)+'</dd>'+(x.rt.length ? '<dt>In routines</dt><dd>'+x.rt.map(esc).join(', ')+'</dd>' : '<dt>In routines</dt><dd>geen</dd>')+(x.noot ? '<dt>Opmerking</dt><dd>'+esc(x.noot)+'</dd>' : '')+'</dl>';
  s += '<div class="sheet-act">'+(a ? '<button class="btn pri" data-play-ex="'+x.k+'">Start deze oefening</button>' : '<button class="btn pri" data-play-ex="'+x.k+'">Start met timer</button>')+'<button class="btn" data-cmp="'+x.k+'" aria-pressed="'+CMP.has(x.k)+'">'+(CMP.has(x.k) ? 'Niet vergelijken' : 'Vergelijken')+'</button><button class="btn" data-add="'+x.k+'">In eigen routine</button></div>';
  return s; }
function compareTable(){ const xs = [...CMP].map(k => window.LIB.find(x => x.k === k)).filter(Boolean); if(xs.length < 2) return '<p class="mut">Kies twee of drie oefeningen om te vergelijken.</p>';
  const row = (n, f) => '<tr><th scope="row">'+n+'</th>'+xs.map(x => '<td>'+f(x)+'</td>').join('')+'</tr>';
  return '<div class="tw"><table class="cmp"><thead><tr><th></th>'+xs.map(x => '<th scope="col"><span class="cmp-fig">'+thumbFor(x)+'</span>'+esc(x.n)+'</th>').join('')+'</tr></thead><tbody>'
   + row('Soort', x => esc(SOORT[x.soort])) + row('Patroon', x => esc(x.pat)) + row('Gebied', x => esc(x.g.join(', '))) + row('Niveau', x => niv(x.niv)) + row('Materiaal', x => esc(x.mat))
   + row('Duur', x => '±'+x.sec+' s') + row('Onderbouwing', x => esc((BEWIJS[x.bew]||{}).n)) + row('Opmerking', x => esc(x.noot || '—')) + '</tbody></table></div>'; }

/* ---------- favorieten, vergelijken, eigen routine (alleen in geheugen) ---------- */
const FAV = {ex: new Set(['anklerock','9090','openbook']), rt: new Set(window.FAVO || [])};
const CMP = new Set(); const EIGEN = [];

/* ---------- routineduur, gerekend uit de stappen ---------- */
function itemSec(it){ const ex = window.EXS[it.ex]; if(!ex) return it.sec || 40; const T = RIG.clip(ex).T, rpc = ex.repsPerCycle || 1;
  const one = it.sec || (it.reps ? it.reps * T / rpc : T); const sides = it.side && ex.perSide ? 2 : 1; const sets = it.sets || 1;
  return one*sides*sets + (sides-1)*5 + (sets-1)*(it.rest||15)*sides + 6; }
function routineMin(rt){ return Math.max(1, Math.round(rt.items.reduce((a, it) => a + itemSec(it), 0)/60)); }

/* ---------- voortgang: knie-naar-muur links en rechts ----------
   Kleuren gevalideerd (dataviz-validator, donker op #13141B): links #9C7FE0, rechts #2FA8A0. Band = aangenomen meetfout ±2 cm. */
function ktwChart(el, T){ const W = 560, H = 230, m = {l:34, r:66, t:16, b:28}; const n = T.weken.length; const y0 = 4, y1 = 14;
  const X = i => m.l + (W-m.l-m.r)*i/(n-1), Y = v => m.t + (H-m.t-m.b)*(1-(v-y0)/(y1-y0));
  const line = a => a.map((v, i) => (i ? 'L' : 'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('');
  const band = a => a.map((v, i) => (i ? 'L' : 'M')+X(i).toFixed(1)+' '+Y(v+2).toFixed(1)).join('') + a.slice().reverse().map((v, j) => 'L'+X(n-1-j).toFixed(1)+' '+Y(v-2).toFixed(1)).join('')+'Z';
  let s = '<svg viewBox="0 0 '+W+' '+H+'" class="chart" role="img" aria-label="Knie-naar-muur over 16 weken, fictieve data. Links van 6,0 naar 7,5 cm, rechts rond 11 cm.">';
  for(const v of [4,6,8,10,12,14]) s += '<line x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" class="grid"/><text x="'+(m.l-6)+'" y="'+(Y(v)+4)+'" class="ax" text-anchor="end">'+v+'</text>';
  s += '<line x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+Y(10)+'" y2="'+Y(10)+'" class="goal"/><text x="'+(W-m.r+6)+'" y="'+(Y(10)+4)+'" class="ax">doel 10</text>';
  T.weken.forEach((w, i) => { if(i % 2 === 0 || i === n-1) s += '<text x="'+X(i)+'" y="'+(H-8)+'" class="ax" text-anchor="middle">'+w+'</text>'; });
  s += '<path d="'+band(T.ktwL)+'" fill="#9C7FE0" opacity=".10"/><path d="'+band(T.ktwR)+'" fill="#2FA8A0" opacity=".10"/>';
  s += '<path d="'+line(T.ktwR)+'" class="ln" stroke="#2FA8A0"/><path d="'+line(T.ktwL)+'" class="ln" stroke="#9C7FE0"/>';
  for(const [a, c] of [[T.ktwL,'#9C7FE0'],[T.ktwR,'#2FA8A0']]) a.forEach((v, i) => s += '<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="4" fill="'+c+'" stroke="#13141B" stroke-width="2"/>');
  s += '<text x="'+(X(n-1)+10)+'" y="'+(Y(T.ktwR[n-1])+4)+'" class="dl">rechts</text><text x="'+(X(n-1)+10)+'" y="'+(Y(T.ktwL[n-1])+4)+'" class="dl">links</text>';
  s += '<line class="xh" y1="'+m.t+'" y2="'+(H-m.b)+'" x1="-10" x2="-10"/><rect class="hit" x="'+m.l+'" y="'+m.t+'" width="'+(W-m.l-m.r)+'" height="'+(H-m.t-m.b)+'" fill="transparent"/></svg>';
  s += '<div class="tip" role="status" aria-live="polite" hidden></div>';
  el.innerHTML = s; const svg = el.querySelector('svg'), tip = el.querySelector('.tip'), xh = el.querySelector('.xh');
  const show = e => { const r = svg.getBoundingClientRect(); const px = (e.clientX - r.left) * W / r.width; const i = Math.max(0, Math.min(n-1, Math.round((px-m.l)/(W-m.l-m.r)*(n-1))));
    xh.setAttribute('x1', X(i)); xh.setAttribute('x2', X(i)); tip.hidden = false; tip.innerHTML = '<b>'+T.weken[i]+'</b><span><i style="background:#9C7FE0"></i>links '+String(T.ktwL[i]).replace('.',',')+' cm</span><span><i style="background:#2FA8A0"></i>rechts '+String(T.ktwR[i]).replace('.',',')+' cm</span>';
    tip.style.left = Math.min(r.width - 150, Math.max(0, X(i)*r.width/W - 70))+'px'; };
  svg.addEventListener('pointermove', show); svg.addEventListener('pointerdown', show); svg.addEventListener('pointerleave', () => { tip.hidden = true; xh.setAttribute('x1', -10); xh.setAttribute('x2', -10); }); }
function trendTable(T){ return '<div class="tw"><table class="cmp"><thead><tr><th scope="col">Week</th><th scope="col">Links (cm)</th><th scope="col">Rechts (cm)</th><th scope="col">Heup-IR L (°, exp.)</th><th scope="col">Heup-IR R (°, exp.)</th></tr></thead><tbody>'
  + T.weken.map((w, i) => '<tr><td>'+w+'</td><td>'+String(T.ktwL[i]).replace('.',',')+'</td><td>'+String(T.ktwR[i]).replace('.',',')+'</td><td>'+T.irL[i]+'</td><td>'+T.irR[i]+'</td></tr>').join('') + '</tbody></table></div>'; }
/* experimentele meting: grijs, gestippeld, met de spreiding zichtbaar */
function irChart(el, T){ const W = 560, H = 150, m = {l:34, r:66, t:12, b:24}, n = T.weken.length, y0 = 20, y1 = 50;
  const X = i => m.l + (W-m.l-m.r)*i/(n-1), Y = v => m.t + (H-m.t-m.b)*(1-(v-y0)/(y1-y0)); const line = a => a.map((v, i) => (i ? 'L' : 'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('');
  let s = '<svg viewBox="0 0 '+W+' '+H+'" class="chart exp" role="img" aria-label="Heup-binnenrotatie met de telefoon gemeten, experimenteel en fictief. Schommelt 29 tot 38 graden zonder duidelijke trend.">';
  for(const v of [20,30,40,50]) s += '<line x1="'+m.l+'" x2="'+(W-m.r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" class="grid"/><text x="'+(m.l-6)+'" y="'+(Y(v)+4)+'" class="ax" text-anchor="end">'+v+'°</text>';
  s += '<path d="'+line(T.irL)+'" class="ln dash" stroke="#8E8BA0"/><path d="'+line(T.irR)+'" class="ln dash2" stroke="#8E8BA0"/>';
  s += '<text x="'+(X(n-1)+10)+'" y="'+(Y(T.irR[n-1])+4)+'" class="dl">rechts</text><text x="'+(X(n-1)+10)+'" y="'+(Y(T.irL[n-1])+4)+'" class="dl">links</text></svg>';
  el.innerHTML = s; }

window.STUDIO = {esc, MAP, MAPI, regionsFor, BodyMap, mini, thumb, thumbFor, filterLib, countsByRegion, libCard, libDetail, compareTable, FAV, CMP, EIGEN, SOORT, MOMENT, SPORTN, BEWIJS, routineMin, itemSec, ktwChart, irChart, trendTable, STAAN, niv};

/* ---------- vensters en speler (gedeeld door beide concepten) ---------- */
let lastFocus = null, sheetAnim = null;
function sheet(html, o){ o = o || {}; closeSheet(true); lastFocus = document.activeElement; const sc = document.createElement('div'); sc.className = 'st-scrim'; const sh = document.createElement('div'); sh.className = 'st-sheet'+(o.wide ? ' wide' : ''); sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-labelledby', 'sheet-t');
  sh.innerHTML = '<button class="ib st-x" data-close aria-label="Sluiten">×</button>'+html; document.body.append(sc, sh); document.body.classList.add('noscroll');
  sc.addEventListener('click', () => closeSheet()); sh.addEventListener('click', e => { if(e.target.closest('[data-close]')) closeSheet(); });
  const a = sh.querySelector('svg.ld-anim'); if(a){ const f = new R2D.Fig2D(a, window.EXS[a.dataset.anim], {style:'anatomie'}); let t = 0, last = performance.now(); const step = tm => { t += (tm-last)/1000; last = tm; f.render(t); sheetAnim = requestAnimationFrame(step); }; sheetAnim = requestAnimationFrame(step); }
  setTimeout(() => { const h = sh.querySelector('h2'); if(h){ h.setAttribute('tabindex', '-1'); h.focus(); } }, 20); return sh; }
function closeSheet(quiet){ cancelAnimationFrame(sheetAnim); document.querySelectorAll('.st-scrim,.st-sheet').forEach(e => e.remove()); document.body.classList.remove('noscroll'); if(!quiet && lastFocus && lastFocus.focus) lastFocus.focus(); }
document.addEventListener('keydown', e => { if(e.key === 'Escape' && document.querySelector('.st-sheet') && !document.querySelector('.sp')) closeSheet(); });
function play(rt, o){ closeSheet(true); const host = document.createElement('div'); document.body.appendChild(host); document.body.classList.add('noscroll');
  const sp = new window.Speler(host, rt, Object.assign({beeld:'3d', onClose(s){ s.destroy(); host.remove(); document.body.classList.remove('noscroll'); o && o.after && o.after(); }}, o||{})); window.__sp = sp; return sp; }
function exRoutine(k){ const x = window.LIB.find(y => y.k === k); const a = window.ANIM[k]; const ex = a && window.EXS[a];
  return {n: x ? x.n : k, items:[ex ? (ex.timed || ex.hold ? {ex:a, sec: ex.hold ? 40 : 20, side: ex.perSide} : {ex:a, reps: 8, side: ex.perSide}) : {k, sec: x ? x.sec : 40, side: false}]}; }
/* routine: waarom, volgorde, wat eruit is gelaten */
function routineDetail(id){ const r = window.ROUTINES[id]; const fav = FAV.rt.has(id);
  let s = '<p class="kick">'+esc(r.soort)+' · ±'+routineMin(r)+' min</p><h2 id="sheet-t">'+esc(r.n)+'</h2><p>'+esc(r.waarom)+'</p><ol class="rt-list">';
  r.items.forEach(it => { const ex = window.EXS[it.ex]; s += '<li><span class="rt-fig">'+thumb(it.ex)+'</span><span><b>'+esc(ex.n)+'</b><span class="mut">'+(it.reps ? it.reps+(it.side ? ' per kant' : '') : it.sec+' s'+(it.side ? ' per kant' : ''))+(it.sets > 1 ? ' · '+it.sets+' sets' : '')+(it.opt ? ' · '+esc(it.opt) : '')+'</span></span></li>'; });
  s += '</ol>'; if(r.volgorde) s += '<h3>Waarom deze volgorde</h3><ul class="plain">'+r.volgorde.map(t => '<li>'+esc(t)+'</li>').join('')+'</ul>';
  if(r.weg) s += '<h3>Bewust niet in deze routine</h3><ul class="plain">'+r.weg.map(t => '<li>'+esc(t)+'</li>').join('')+'</ul>';
  s += '<div class="sheet-act"><button class="btn pri" data-play="'+id+'">Start · ±'+routineMin(r)+' min</button><button class="btn" data-favrt="'+id+'" aria-pressed="'+fav+'">'+(fav ? '★ Favoriet' : '☆ Favoriet')+'</button></div>'; return s; }
/* waarom-paneel bij het advies */
const BRON = {plan:'trainingsplan', Strava:'Strava', Oura:'Oura', ochtendcheck:'ochtendcheck', test:'mobiliteitstest', app:'app'};
function whyHtml(a, c){ let s = '<p class="kick">Waarom dit advies</p><h2 id="sheet-t">'+esc(a.titel)+'</h2><p>'+esc(a.tekst)+'</p>';
  s += '<div class="ctx3"><div><span>Gisteren</span><b>'+esc(a.vorige)+'</b></div><div class="now"><span>Vandaag</span><b>'+esc(c.vandaag.n)+(c.vandaag.plan ? '' : '')+'</b></div><div><span>Morgen</span><b>'+esc(a.volgende)+'</b></div></div>';
  s += '<p class="stat stat-'+a.status+'">'+({plan:'Hoort bij je goedgekeurde plan.', optioneel:'Optioneel: niet in je plan. Overslaan heeft geen gevolgen voor je schema.', geen:'Vandaag geen extra routine.'}[a.status])+'</p>';
  s += '<h3>Welke regels golden</h3><ol class="rules">'+a.vuur.map(v => '<li><code>'+v.id+'</code><div><b>'+esc(v.n)+'</b><span>'+esc(v.tekst||'')+'</span><span class="src">Gegevens: '+v.bron.map(b => BRON[b]||b).join(', ')+' · onderbouwing: '+esc(v.bewijs)+'</span></div></li>').join('')+'</ol>';
  s += '<h3>Wanneer je dit níet doet</h3><ul class="plain"><li>Bij pijn (ochtendcheck 4 of hoger): dan gelden alleen de bestaande pijnregels.</li><li>Op een wedstrijddag buiten je eigen warming-up.</li><li>Als je je weekdoel al hebt: meer maakt je niet beter voorbereid.</li><li>Als je moe bent en er toch geen zin in hebt: niets doen is ook prima.</li></ul>';
  s += '<p class="mut small">Deze regels zijn een voorstel. Ze geven geen medisch oordeel en geen blessurerisico. Alle getallen hier zijn fictief.</p>'; return s; }

window.STUDIO.sheet = sheet; window.STUDIO.closeSheet = closeSheet; window.STUDIO.play = play; window.STUDIO.exRoutine = exRoutine; window.STUDIO.routineDetail = routineDetail; window.STUDIO.whyHtml = whyHtml;

/* ---------- lichaamskaart in 3D: dezelfde regio's, nu als klikbare laag exact over een orthografische 3D-weergave ----------
   De 2D-paden en de 3D-figuur komen uit hetzelfde model; de laag wordt uitgelijnd met een affiene fit op ±40 gewrichtspunten. */
function fitAffine(src, dst){ // dst ≈ [a c e; b d f]·[x y 1]
  const N = [[0,0,0],[0,0,0],[0,0,0]], bx = [0,0,0], by = [0,0,0];
  for(let i=0;i<src.length;i++){ const v = [src[i][0], src[i][1], 1]; for(let r=0;r<3;r++){ for(let c=0;c<3;c++) N[r][c] += v[r]*v[c]; bx[r] += v[r]*dst[i][0]; by[r] += v[r]*dst[i][1]; } }
  const sol = b => { const M = N.map((r, i) => r.concat([b[i]])); for(let i=0;i<3;i++){ let p = i; for(let k=i+1;k<3;k++) if(Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for(let k=0;k<3;k++){ if(k === i) continue; const f = M[k][i]/M[i][i]; for(let c=i;c<4;c++) M[k][c] -= f*M[i][c]; } } return [0,1,2].map(i => M[i][3]/M[i][i]); };
  const X = sol(bx), Y = sol(by); return [X[0], Y[0], X[1], Y[1], X[2], Y[2]]; }
function BodyMap3D(host, o){ this.host = host; this.o = Object.assign({view:'voor', sel:null, focus:[], counts:{}, onPick(){}}, o); this.ok = false;
  host.innerHTML = '<div class="bm3"></div><svg class="bm-svg bm-ov"></svg>'; this.svg = host.querySelector('svg'); this.b2 = new BodyMap(document.createElementNS(NS, 'svg'), {});
  const go = () => { try { this.fig = window.__bmfig = new window.Fig3D(host.querySelector('.bm3'), this.exFor(), {ortho:true, view: this.o.view === 'voor' ? 0 : 1, ghost:false, arrow:false, static:true, noDrag:true, zoom:0.86, hq:true, camLight:true, camLightSide:0.35, camLightPitch:1.0}); this.ok = true; this.draw(); } catch(e){ this.fallback(); } };
  if(window.Fig3D) go(); else import('./render3d.js').then(m => { window.Fig3D = m.Fig3D; go(); }).catch(() => this.fallback());
  this.svg.addEventListener('click', e => { const p = e.target.closest('[data-r]'); if(p) this.o.onPick(p.dataset.r); });
  this.svg.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ const p = e.target.closest('[data-r]'); if(p){ e.preventDefault(); this.o.onPick(p.dataset.r); } } });
  this.ro = new ResizeObserver(() => this.ok && this.draw()); this.ro.observe(host); }
BodyMap3D.prototype.fallback = function(){ this.host.innerHTML = '<svg class="bm-svg"></svg>'; this.f2 = new BodyMap(this.host.querySelector('svg'), this.o); };
BodyMap3D.prototype.exFor = function(){ const acc = {}; const r = this.o.sel && MAPI[this.o.sel]; if(r) for(const mk of r.mus) acc[mk] = 1; for(const f of this.o.focus) if(!r || f !== r.id) for(const mk of MAPI[f].mus) acc[mk] = Math.max(acc[mk]||0, 0.28); return Object.assign({}, STAAN, {acc}); };
BodyMap3D.prototype.set = function(o){ Object.assign(this.o, o); if(this.f2) return this.f2.set(this.o); if(!this.ok) return; this.fig.set(this.exFor(), {view: this.o.view === 'voor' ? 0 : 1}); this.draw(); };
BodyMap3D.prototype.draw = function(){ const W = this.host.clientWidth, H = this.host.clientHeight; if(!W || !H) return; this.fig.render(0); const o = this.o;
  const b = this.b2.base(o.view); const tmp = document.createElementNS(NS, 'svg'); const f = new R2D.Fig2D(tmp, STAAN, {view: o.view === 'voor' ? 0 : 1, ghost:false, arrow:false, noAcc:true});
  const J = RIG.solve(f.poseAt(0)); const src = [], dst = []; for(const k in J){ const v = J[k]; if(!Array.isArray(v) || v.length !== 3 || k.length < 3 || /fd|fn|td|tn|hd|hn|face|up|fwd|left/.test(k)) continue; src.push(f.C.pr(v)); dst.push(this.fig.project(v)); }
  const m = fitAffine(src, dst); this.svg.setAttribute('viewBox', '0 0 '+W+' '+H);
  let s = '<g transform="matrix('+m.map(x => x.toFixed(4)).join(' ')+')">';
  for(const id in b.paths){ const r = MAPI[id]; const n = o.counts[id]; s += '<path class="rg'+(o.sel === id ? ' sel' : '')+(o.focus.includes(id) ? ' foc' : '')+'" data-r="'+id+'" d="'+b.paths[id]+'" role="button" tabindex="0" aria-pressed="'+(o.sel === id)+'" aria-label="'+esc(r.n)+(n ? ', '+n+' oefeningen' : '')+(o.focus.includes(id) ? ', aandachtspunt' : '')+'"><title>'+esc(r.n)+'</title></path>'; }
  for(const id of o.focus){ const p = b.mid[id]; if(p) s += '<circle class="focdot" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="2.2"/>'; }
  this.svg.innerHTML = s + '</g>'; this.fitErr = Math.max(...src.map((p, i) => Math.hypot(m[0]*p[0]+m[2]*p[1]+m[4]-dst[i][0], m[1]*p[0]+m[3]*p[1]+m[5]-dst[i][1]))); };
window.STUDIO.BodyMap3D = BodyMap3D;
})();
