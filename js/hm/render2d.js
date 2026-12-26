/* Studio-prototype v2 — 2D-weergaven van hetzelfde bewegingsmodel.
   'silhouet': minimalistische vectorillustratie, natuurlijke verhoudingen, vlakke tinten op diepte.
   'anatomie': gestileerd anatomisch, met spierlijnen, gewrichtsringen en licht/schaduw.
   Elk lichaamsdeel = de omhullende van geprojecteerde ellipsen (doorsneden), dus de vorm klopt uit elke hoek. */
(function(){
'use strict';
const {V, M, D2R} = RIG;
const NS = {romp:16, nek:2, hoofd:9, schouder:3, dij:8, kuit:9, voet:5, tenen:3, bovenarm:6, onderarm:5, hand:4};

function cam(yaw, pitch){ const R = M.mul(M.x(pitch), M.y(yaw));
  const pr = p => { const v = M.ap(R, p); return [-v[0], -v[1], v[2]]; };
  const dir = d => { const v = M.ap(R, d); return [-v[0], -v[1], v[2]]; };
  const view = M.ap(M.mul(M.y(-yaw), M.x(-pitch)), [0,0,1]);   // richting naar de kijker (wereld)
  return {pr, dir, view, R}; }

/* geprojecteerde ellips van een doorsnede */
function ell(C, sec, n){ const c = C.pr(V.add(sec.c, V.mul(sec.A, sec.off))); const a = C.dir(V.mul(sec.L, sec.rl)), b = C.dir(V.mul(sec.A, sec.ra)); const o = [];
  for(let i=0;i<n;i++){ const t = i/n*2*Math.PI, co = Math.cos(t), si = Math.sin(t); o.push([c[0]+a[0]*co+b[0]*si, c[1]+a[1]*co+b[1]*si]); } return o; }
function hull(P){ P = P.slice().sort((a, b) => a[0]-b[0] || a[1]-b[1]); const cr = (o, a, b) => (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0]);
  const lo = [], up = []; for(const p of P){ while(lo.length >= 2 && cr(lo[lo.length-2], lo[lo.length-1], p) <= 0) lo.pop(); lo.push(p); }
  for(let i=P.length-1;i>=0;i--){ const p = P[i]; while(up.length >= 2 && cr(up[up.length-2], up[up.length-1], p) <= 0) up.pop(); up.push(p); }
  up.pop(); lo.pop(); return lo.concat(up); }
const f1 = x => (Math.round(x*10)/10);
const poly = P => 'M'+P.map(p => f1(p[0])+' '+f1(p[1])).join('L')+'Z';
const line = P => 'M'+P.map(p => f1(p[0])+' '+f1(p[1])).join('L');

/* één pose → lichaamsdelen met omtrek, diepte en doorsneden */
function shapes(P, C){ const bd = RIG.body(P); const left = bd.J.leftP; const out = [];
  for(const sg of bd.segs){ const secs = RIG.sections(sg, NS[sg.kind] || 5, left, bd.breath); const E = secs.map(s => ell(C, s, 14));
    let d = ''; for(let i=0;i<E.length-1;i++) d += poly(hull(E[i].concat(E[i+1])));
    const z = secs.reduce((a, s) => a + C.pr(s.c)[2], 0) / secs.length;
    out.push({sg, secs, d, z: z + (sg.kind==='romp' ? -1 : 0) + (sg.kind==='hand' ? 0.5 : 0)}); }
  out.sort((a, b) => a.z - b.z); return {J: bd.J, parts: out}; }

/* zichtbaar θ-interval van een doorsnede (oppervlak naar de kijker) */
function visRange(sec, view){ const vL = V.dot(view, sec.L), vA = V.dot(view, sec.A); const phi = Math.atan2(vA/sec.ra, vL/sec.rl)/D2R; return [phi-86, phi+86]; }
function clipRange(a, b, v){ // [a,b] en [v0,v1] in graden, met omloop; geeft het grootste overlappende stuk
  let best = null; for(const k of [-360, 0, 360]){ const lo = Math.max(a, v[0]+k), hi = Math.min(b, v[1]+k); if(hi > lo && (!best || hi-lo > best[1]-best[0])) best = [lo, hi]; } return best; }
function regionPath(part, C, mus, view){ const sec = part.secs; const L = [], R = [];
  const ths = [mus.th]; if(mus.th2) ths.push(mus.th2); let out = '';
  for(const th of ths){ L.length = 0; R.length = 0;
    for(const s of sec){ if(s.s < mus.s[0] - 1e-6 || s.s > mus.s[1] + 1e-6) continue; const r = clipRange(th[0], th[1], visRange(s, view)); if(!r) continue;
      L.push(C.pr(RIG.surf(s, r[0]))); R.push(C.pr(RIG.surf(s, r[1]))); }
    // ook de randen van het s-bereik meenemen (tussen doorsneden interpoleren)
    if(L.length >= 2) out += poly(L.concat(R.reverse())); }
  return out; }
function surfLine(part, C, th, s0, s1, view){ const segs = []; let cur = [];
  for(const s of part.secs){ if(s.s < s0 || s.s > s1){ continue; } const r = clipRange(th-0.01, th+0.01, visRange(s, view)); if(r){ cur.push(C.pr(RIG.surf(s, th))); } else if(cur.length){ segs.push(cur); cur = []; } }
  if(cur.length) segs.push(cur); return segs.filter(x => x.length >= 2).map(line).join(''); }

/* anatomische lijnen per lichaamsdeel: [θ, s0, s1] */
const LINES = {
  dij: [[28,0.22,0.9],[150,0.42,0.96],[-90,0.18,0.86]],
  kuit: [[78,0.06,0.86],[-90,0.1,0.5],[-35,0.12,0.56],[-145,0.14,0.52]],
  romp: [[90,0.33,0.84],[-90,0.08,0.96],[60,0.34,0.6],[120,0.34,0.6]],
  bovenarm: [[-20,0.3,0.85],[150,0.38,0.9]],
  onderarm: [[95,0.1,0.7]]
};
const RINGS = [['dij','hip',0],['kuit','knee',0],['voet','ank',null],['bovenarm','sh',0],['onderarm','el',0],['hand','wr',0]];

const DEFS = '<defs>'
 + '<radialGradient id="acc" cx="50%" cy="50%" r="65%"><stop offset="0" stop-color="#CDB9FF" stop-opacity=".95"/><stop offset=".6" stop-color="#9F7FEC" stop-opacity=".75"/><stop offset="1" stop-color="#7F5FE0" stop-opacity=".25"/></radialGradient>'
 + '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter>'
 + '<filter id="sh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>'
 + '<linearGradient id="flr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15161f"/><stop offset="1" stop-color="#0e0f15"/></linearGradient>'
 + '<marker id="arw" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#E8E6EE"/></marker></defs>';

/* kleuren */
function tone(t, style){ // t: -1 ver .. 1 dichtbij
  t = Math.max(-1, Math.min(1, t));
  const far = style==='anatomie' ? [70,73,86] : [64,67,80], mid = style==='anatomie' ? [150,153,166] : [142,146,160], near = style==='anatomie' ? [214,216,224] : [205,208,218];
  const a = t < 0 ? far : near, f = Math.abs(t); return mid.map((m, i) => Math.round(m + (a[i]-m)*f)); }
const rgb = c => 'rgb('+c.join(',')+')';

/* rekwisieten */
function propsSvg(list, C, t, ex){ let s = ''; const quad = (pts, cls, extra) => { const q = pts.map(C.pr); s += '<path class="'+cls+'" d="'+poly(q)+'"'+(extra||'')+'/>'; };
  const box = (x, y, z, cls) => { const [x0,x1] = x, [y0,y1] = y, [z0,z1] = z; const F = [
      [[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]], [[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]], [[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],
      [[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]], [[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]]];
    F.map((f, i) => ({f, i, z: f.reduce((a, q) => a + C.pr(q)[2], 0)/4})).sort((a, b) => a.z - b.z).forEach(o => quad(o.f, cls + (o.i===0 ? ' top' : ''))); };
  for(const p of list||[]){
    if(p.t==='floor'){ quad([[p.x[0],0,p.z[0]],[p.x[1],0,p.z[0]],[p.x[1],0,p.z[1]],[p.x[0],0,p.z[1]]], 'pfloor');
      if(ex && ex.scroll){ const off = (ex.scroll * t) % 40; for(let x = p.x[0] - off + 40; x < p.x[1]; x += 40){ const a = C.pr([x,0,p.z[0]]), b = C.pr([x,0,p.z[1]]); s += '<path class="ptick" d="'+line([a,b])+'"/>'; } } }
    if(p.t==='mat') quad([[p.x[0],0.4,p.z[0]],[p.x[1],0.4,p.z[0]],[p.x[1],0.4,p.z[1]],[p.x[0],0.4,p.z[1]]], 'pmat');
    if(p.t==='wall') quad([[p.x,0,p.z[0]],[p.x,0,p.z[1]],[p.x,p.h,p.z[1]],[p.x,p.h,p.z[0]]], 'pwall');
    if(p.t==='box') box(p.x, [0, p.h], p.z, 'pbox');
    if(p.t==='pillow') box(p.x, [0.4, p.h], p.z, 'ppil');
  } return s; }
function floorAt(list, x, z){ let h = 0; for(const p of list||[]) if((p.t==='box') && x >= p.x[0] && x <= p.x[1] && z >= p.z[0] && z <= p.z[1]) h = Math.max(h, p.h); return h; }
/* contactschaduw: waar het lichaam de ondergrond raakt of bijna raakt */
function shadows(S, C, props){ let s = '';
  for(const part of S.parts){ const step = part.sg.kind==='romp' ? 2 : 1;
    for(let i=0;i<part.secs.length;i+=step){ const sec = part.secs[i]; const cy = sec.c[1] + sec.off*sec.A[1]; const ext = Math.sqrt((sec.rl*sec.L[1])**2 + (sec.ra*sec.A[1])**2);
      const fl = floorAt(props, sec.c[0], sec.c[2]); const gap = cy - ext - fl; if(gap > 5) continue;
      const r = Math.max(sec.rl, sec.ra) * (part.sg.kind==='romp' ? 0.75 : 0.95); const o = Math.max(0, Math.min(1, 1 - gap/5)) * (part.sg.kind==='tenen' || part.sg.kind==='voet' ? 0.62 : 0.5);
      const c = [sec.c[0], fl+0.5, sec.c[2]]; const q = []; for(let k=0;k<12;k++){ const a = k/12*2*Math.PI; q.push(C.pr([c[0]+r*Math.cos(a), c[1], c[2]+r*Math.sin(a)])); }
      s += '<path d="'+poly(q)+'" opacity="'+o.toFixed(2)+'"/>'; } }
  return '<g class="cshadow" filter="url(#sh)" fill="#000">'+s+'</g>'; }

/* een frame tekenen */
function frame(P, C, o){ o = o || {}; const style = o.style || 'silhouet'; const S = shapes(P, C); const view = C.view;
  const zs = S.parts.map(p => p.z); const z0 = Math.min(...zs), z1 = Math.max(...zs), zm = (z0+z1)/2, zr = Math.max(14, (z1-z0)/2);
  let s = ''; const acc = o.acc || {}; let gid = 0;
  for(const part of S.parts){ const sg = part.sg; const t = (part.z - zm)/zr; const c = tone(t, style);
    let fill = rgb(c);
    if(style === 'anatomie'){ // licht van linksboven: verloop dwars over het lichaamsdeel
      const a = C.pr(part.secs[0].c), b = C.pr(part.secs[part.secs.length-1].c); let nx = -(b[1]-a[1]), ny = b[0]-a[0]; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl; if(nx + ny > 0){ nx = -nx; ny = -ny; }
      const m = [(a[0]+b[0])/2, (a[1]+b[1])/2]; const w = Math.max(...part.secs.map(x => Math.max(x.rl, x.ra))); const id = (o.uid||'g')+(gid++);
      const hi = c.map(x => Math.min(255, Math.round(x*1.14+8))), lo = c.map(x => Math.round(x*0.62));
      s += '<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+f1(m[0]+nx*w)+'" y1="'+f1(m[1]+ny*w)+'" x2="'+f1(m[0]-nx*w)+'" y2="'+f1(m[1]-ny*w)+'"><stop offset="0" stop-color="'+rgb(hi)+'"/><stop offset=".55" stop-color="'+rgb(c)+'"/><stop offset="1" stop-color="'+rgb(lo)+'"/></linearGradient>';
      fill = 'url(#'+id+')'; }
    s += '<path d="'+part.d+'" fill="var(--fig-bg,#0c0d12)" stroke="var(--fig-bg,#0c0d12)" stroke-width="'+(style==='anatomie' ? 1.5 : 1.3)+'" stroke-linejoin="round"/>';
    s += '<path d="'+part.d+'" fill="'+fill+'"/>';
    if(style === 'silhouet'){ // zachte glans: kleinere doorsneden, iets naar het licht
      const E = part.secs.map(x => ell(C, Object.assign({}, x, {rl: x.rl*0.42, ra: x.ra*0.42}), 10).map(q => [q[0] - x.rl*0.22, q[1] - x.ra*0.26]));
      let d = ''; for(let i=0;i<E.length-1;i++) d += poly(hull(E[i].concat(E[i+1]))); s += '<path d="'+d+'" fill="#fff" opacity="'+(0.05 + Math.max(0, t)*0.05).toFixed(3)+'"/>'; }
    // accenten: doelgebieden (alleen beeld)
    for(const key in acc){ const w = acc[key] * (o.accScale == null ? 1 : o.accScale); if(w < 0.03) continue; const [side, mk] = key.includes(':') ? key.split(':') : ['T', key]; const mus = RIG.MUS[mk]; if(!mus || mus.seg !== sg.kind) continue;
      if(side !== 'T' && sg.side !== side) continue; const d = regionPath(part, C, mus, view); if(!d) continue;
      s += '<path d="'+d+'" fill="url(#acc)" opacity="'+(0.62*w).toFixed(2)+'" filter="url(#soft)"/>';
      if(style === 'anatomie'){ let fib = ''; for(let k=1;k<5;k++){ const th = mus.th[0] + (mus.th[1]-mus.th[0])*k/5; fib += surfLine(part, C, th, mus.s[0]+0.03, mus.s[1]-0.03, view); } s += '<path d="'+fib+'" fill="none" stroke="#E3D8FF" stroke-width=".55" opacity="'+(0.55*w).toFixed(2)+'"/>'; } }
    if(style === 'anatomie'){ const ls = LINES[sg.kind]; if(ls){ let d = ''; for(const [th, a, b] of ls) d += surfLine(part, C, th, a, b, view); s += '<path d="'+d+'" fill="none" stroke="rgba(10,11,16,.5)" stroke-width=".7" stroke-linecap="round"/>'; }
      if(sg.kind === 'dij'){ const sec = part.secs[part.secs.length-1]; const r = clipRange(80, 100, visRange(sec, view)); if(r){ const pc = C.pr(RIG.surf(sec, 90)); s += '<ellipse cx="'+f1(pc[0])+'" cy="'+f1(pc[1])+'" rx="2.6" ry="2.9" fill="none" stroke="rgba(10,11,16,.45)" stroke-width=".7"/>'; } }
      if(sg.kind === 'hoofd'){ const sec = part.secs[5]; for(const th of [0, 180]){ if(clipRange(th-25, th+25, visRange(sec, view))){ const pc = C.pr(RIG.surf(sec, th)); s += '<ellipse cx="'+f1(pc[0])+'" cy="'+f1(pc[1])+'" rx="1.6" ry="2.6" fill="rgba(10,11,16,.28)"/>'; } } }
      for(const [k, j, at] of RINGS){ if(sg.kind !== k) continue; const p = C.pr(S.J[sg.side+j]); s += '<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="1.9" fill="none" stroke="#EDEBF2" stroke-opacity=".55" stroke-width=".7"/><circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r=".55" fill="#EDEBF2" fill-opacity=".7"/>'; }
    }
    if(sg.kind === 'hoofd' && style === 'silhouet'){ const sec = part.secs[5]; const r = clipRange(60, 120, visRange(sec, view)); if(r){ /* gezicht naar de kijker: niets, rustig vlak */ } }
  }
  return {svg: s, S}; }

/* silhouet van een pose (voor spookbeeld) */
function outline(P, C){ const S = shapes(P, C); return S.parts.map(p => p.d).join(''); }

/* beeldkader over de hele lus */
function fit(ex, c, C, pad){ let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const N = 28;
  for(let i=0;i<=N;i++){ const J = RIG.solve(c.at(c.T*i/N)); for(const k in J){ const v = J[k]; if(!Array.isArray(v) || v.length !== 3 || k.length < 3 || /fd|fn|td|tn|hd|hn|face|up|fwd|left/.test(k)) continue; const q = C.pr(v); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } }
  pad = pad == null ? 20 : pad; x0 -= pad; x1 += pad; y0 -= pad + 6; y1 += pad;
  const w = x1-x0, h = y1-y0; return [x0, y0, w, h]; }

/* Figuur-object: één oefening in een <svg> */
function Fig2D(svg, ex, o){ this.svg = svg; this.uid = 'f'+Math.random().toString(36).slice(2,7); this.set(ex, o||{}); }
Fig2D.prototype.set = function(ex, o){ o = o || {}; this.o = Object.assign({style:'silhouet', ghost:true, arrow:true}, this.o||{}, o);
  this.ex = this.o.mirror ? RIG.mirror(ex) : ex; this.c = RIG.clip(this.ex); this.kt = RIG.keyTimes(this.ex, this.c);
  const v = (this.ex.views||[{yaw:0,pitch:8}])[this.o.view||0] || this.ex.views[0];
  this.C = cam(v.yaw + (this.o.yawOff||0), v.pitch + (this.o.pitchOff||0));
  this.box = this.o.box || fit(this.ex, this.c, this.C, this.o.pad);
  const [x, y, w, h] = this.box; this.svg.setAttribute('viewBox', x.toFixed(1)+' '+y.toFixed(1)+' '+w.toFixed(1)+' '+h.toFixed(1));
  this.svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  this.ghostD = this.o.ghost ? outline(this.c.at(this.kt.start), this.C) : '';
  this.trail = '';
  if(this.o.arrow && this.ex.track){ const n = 26, pts = []; const a = this.ex.trackFrom != null ? this.ex.trackFrom*this.c.T : this.kt.start, b = this.ex.trackTo != null ? this.ex.trackTo*this.c.T : this.kt.end;
    for(let i=0;i<=n;i++){ const J = RIG.solve(this.c.at(a + (b-a)*i/n)); pts.push(this.C.pr(J[this.ex.track])); }
    const off = this.ex.trackOff || [0, 0]; this.trail = '<path class="trail" d="'+line(pts.map(p => [p[0]+off[0], p[1]+off[1]]))+'" marker-end="url(#arw)"/>'; }
  this.t = this.o.t || 0; this.render(this.t); };
Fig2D.prototype.poseAt = function(t){ const P = this.c.at(t); if(this.o.breath != null) P.breath = this.o.breath; return P; };
Fig2D.prototype.render = function(t){ this.t = t; const P = this.poseAt(t);
  const fr = frame(P, this.C, {style: this.o.style, acc: this.o.noAcc ? {} : this.ex.acc, uid: this.uid, accScale: (this.o.accScale == null ? 1 : this.o.accScale) * (P.aw == null ? 1 : P.aw)});
  this.svg.innerHTML = DEFS + '<g class="props">'+propsSvg(this.ex.props, this.C, t, this.ex)+'</g>' + shadows(fr.S, this.C, this.ex.props)
    + (this.ghostD ? '<path class="ghost" d="'+this.ghostD+'"/>' : '') + '<g class="body">'+fr.svg+'</g>' + this.trail; };
Fig2D.prototype.period = function(){ return this.c.T; };

window.R2D = {Fig2D, cam, shapes, outline, fit, regionPath, DEFS};
})();
