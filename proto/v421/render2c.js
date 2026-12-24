/* V3 · 2D-weergave op canvas, zonder WebGL.
   Verschil met V2 (render2d.js, SVG):
   - elk ledemaat (en romp + nek + hoofd) is één naadloze vorm: geen naden bij knie, elleboog of schouder;
   - studiolicht van linksboven: basistint op diepte, zachte glans langs elk lichaamsdeel, titanium randlicht;
   - nabije ledematen werpen een zachte schaduw op wat erachter ligt (diepte zonder lijnen);
   - doelgebied als zachte gloed binnen de vorm, nooit erbuiten.
   Gebruikt het gedeelde model (RIG) en de camera en doorsneden uit render2d.js. */
(function(){
const {V, D2R} = RIG; const {cam, shapes, fit, regionPath} = R2D;

function ell(C, sec, n, k, dx, dy){ const c = C.pr(V.add(sec.c, V.mul(sec.A, sec.off))); const a = C.dir(V.mul(sec.L, sec.rl*k)), b = C.dir(V.mul(sec.A, sec.ra*k)); const o = [];
  for(let i=0;i<n;i++){ const t = i/n*2*Math.PI, co = Math.cos(t), si = Math.sin(t); o.push([c[0]+a[0]*co+b[0]*si+dx, c[1]+a[1]*co+b[1]*si+dy]); } return o; }
function hull(P){ P = P.slice().sort((a, b) => a[0]-b[0] || a[1]-b[1]); const cr = (o, a, b) => (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0]);
  const lo = [], up = []; for(const p of P){ while(lo.length >= 2 && cr(lo[lo.length-2], lo[lo.length-1], p) <= 0) lo.pop(); lo.push(p); }
  for(let i=P.length-1;i>=0;i--){ const p = P[i]; while(up.length >= 2 && cr(up[up.length-2], up[up.length-1], p) <= 0) up.pop(); up.push(p); }
  up.pop(); lo.pop(); return lo.concat(up); }
function addPoly(path, P){ path.moveTo(P[0][0], P[0][1]); for(let i=1;i<P.length;i++) path.lineTo(P[i][0], P[i][1]); path.closePath(); }
/* glad: kwadratische bogen door de middens van de randen, zodat de omtrek niet hoekig is */
function addSmooth(path, P){ const n = P.length; const m = i => [(P[i][0]+P[(i+1)%n][0])/2, (P[i][1]+P[(i+1)%n][1])/2];
  const s = m(n-1); path.moveTo(s[0], s[1]); for(let i=0;i<n;i++){ const e = m(i); path.quadraticCurveTo(P[i][0], P[i][1], e[0], e[1]); } path.closePath(); }

const GROUP = k => ({romp:'T', nek:'T', hoofd:'T', schouder:'T'})[k] || null;
const ARM = {schouder:1, bovenarm:1, onderarm:1, hand:1};
const NSEC = {romp:16, nek:3, hoofd:10, schouder:3, dij:9, kuit:10, voet:6, tenen:3, bovenarm:7, onderarm:6, hand:4};

/* kleuren (titanium op obsidiaan) */
const mix = (a, b, f) => a.map((x, i) => Math.round(x + (b[i]-x)*f));
const css = (c, a) => a == null ? 'rgb('+c.join(',')+')' : 'rgba('+c.join(',')+','+a+')';
const FAR = [58,60,72], MID = [128,131,145], NEAR = [196,199,210], PEARL = [243,241,247], OBS = [9,10,14], AME = [158,128,232];

function propsDraw(ctx, list, C, t, ex){
  const quad = (pts, fill, stroke) => { const q = pts.map(C.pr); ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for(const p of q.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if(stroke){ ctx.strokeStyle = stroke; ctx.lineWidth = 0.6; ctx.stroke(); } };
  const box = (x, y, z, top, side, edge) => { const [x0,x1] = x, [y0,y1] = y, [z0,z1] = z; const F = [
      [[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]], [[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]], [[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],
      [[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]], [[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]]];
    F.map((f, i) => ({f, i, z: f.reduce((a, q) => a + C.pr(q)[2], 0)/4})).sort((a, b) => a.z - b.z).forEach(o => quad(o.f, o.i===0 ? top : side, edge)); };
  for(const p of list||[]){
    if(p.t==='floor'){ quad([[p.x[0],0,p.z[0]],[p.x[1],0,p.z[0]],[p.x[1],0,p.z[1]],[p.x[0],0,p.z[1]]], 'rgba(255,255,255,.025)');
      if(ex && ex.scroll){ const off = (ex.scroll * t) % 40; ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 0.7; for(let x = p.x[0] - off + 40; x < p.x[1]; x += 40){ const a = C.pr([x,0,p.z[0]]), b = C.pr([x,0,p.z[1]]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } } }
    if(p.t==='mat') quad([[p.x[0],0.4,p.z[0]],[p.x[1],0.4,p.z[0]],[p.x[1],0.4,p.z[1]],[p.x[0],0.4,p.z[1]]], 'rgba(150,126,214,.10)', 'rgba(190,170,240,.16)');
    if(p.t==='wall') quad([[p.x,0,p.z[0]],[p.x,0,p.z[1]],[p.x,p.h,p.z[1]],[p.x,p.h,p.z[0]]], 'rgba(255,255,255,.035)', 'rgba(255,255,255,.08)');
    if(p.t==='box') box(p.x, [0, p.h], p.z, 'rgb(46,47,58)', 'rgb(30,31,40)', 'rgba(255,255,255,.07)');
    if(p.t==='pillow') box(p.x, [0.4, p.h], p.z, 'rgb(64,58,86)', 'rgb(42,38,58)', 'rgba(255,255,255,.06)');
  } }
function floorAt(list, x, z){ let h = 0; for(const p of list||[]) if(p.t==='box' && x >= p.x[0] && x <= p.x[1] && z >= p.z[0] && z <= p.z[1]) h = Math.max(h, p.h); return h; }

/* één frame op het canvas (in modelcoördinaten; de transformatie zet de caller) */
function drawFrame(ctx, P, C, o){
  const S = shapes(P, C); const acc = o.acc || {}; const sc = o.scale || 1;
  /* groepen: romp+nek+hoofd, en per kant arm en been */
  const G = {}; for(const part of S.parts){ const k = part.sg.kind; const g = GROUP(k) || (part.sg.side + (ARM[k] ? 'a' : 'b')); (G[g] = G[g] || {id:g, parts:[], z:0}).parts.push(part); }
  const groups = Object.values(G); for(const g of groups){ g.z = g.parts.reduce((a, p) => a + p.z, 0)/g.parts.length + (g.id==='T' ? -0.6 : 0); }
  groups.sort((a, b) => a.z - b.z);
  const zs = groups.map(g => g.z); const z0 = Math.min(...zs), z1 = Math.max(...zs), zm = (z0+z1)/2, zr = Math.max(10, (z1-z0)/2);
  /* contactschaduw op de grond */
  ctx.save(); ctx.fillStyle = '#000';
  for(const part of S.parts){ const step = part.sg.kind==='romp' ? 2 : 1; for(let i=0;i<part.secs.length;i+=step){ const sec = part.secs[i]; const cy = sec.c[1] + sec.off*sec.A[1];
      const ext = Math.sqrt((sec.rl*sec.L[1])**2 + (sec.ra*sec.A[1])**2); const fl = floorAt(o.props, sec.c[0], sec.c[2]); const gap = cy - ext - fl; if(gap > 6) continue;
      const r = Math.max(sec.rl, sec.ra) * (part.sg.kind==='romp' ? 0.8 : 1.0); const a = Math.max(0, Math.min(1, 1 - gap/6)) * (part.sg.kind==='tenen' || part.sg.kind==='voet' ? 0.34 : 0.26);
      ctx.globalAlpha = a; ctx.beginPath(); for(let k=0;k<14;k++){ const q = C.pr([sec.c[0]+r*Math.cos(k/14*2*Math.PI), fl+0.4, sec.c[2]+r*Math.sin(k/14*2*Math.PI)]); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.closePath();
      ctx.shadowColor = 'rgba(0,0,0,1)'; ctx.shadowBlur = 5*sc; ctx.fill(); } }
  ctx.restore();
  /* licht: vaste richting op het scherm (linksboven) */
  const LX = -0.55, LY = -0.83;
  for(const g of groups){ const t = Math.max(-1, Math.min(1, (g.z - zm)/zr)); const base = t < 0 ? mix(MID, FAR, -t) : mix(MID, NEAR, t*0.85);
    const path = new Path2D(); const glow = new Path2D(), core = new Path2D(); let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    for(const part of g.parts){ const secs = part.secs; const n = part.sg.kind==='romp' || part.sg.kind==='hoofd' ? 22 : 16;
      const E = secs.map(s => ell(C, s, n, 1, 0, 0)); for(let i=0;i<E.length-1;i++){ const h = hull(E[i].concat(E[i+1])); addPoly(path, h); for(const p of h){ if(p[0]<bx0) bx0=p[0]; if(p[0]>bx1) bx1=p[0]; if(p[1]<by0) by0=p[1]; if(p[1]>by1) by1=p[1]; } }
      // glans: kleinere doorsneden, verschoven naar het licht
      const H = secs.map(s => { const r = Math.min(s.rl, s.ra); return ell(C, s, 10, 0.38, LX*r*0.42, LY*r*0.42); }); for(let i=0;i<H.length-1;i++) addSmooth(glow, hull(H[i].concat(H[i+1])));
      const K = secs.map(s => { const r = Math.min(s.rl, s.ra); return ell(C, s, 10, 0.62, -LX*r*0.62, -LY*r*0.62); }); for(let i=0;i<K.length-1;i++) addSmooth(core, hull(K[i].concat(K[i+1]))); }
    /* 1. zachte schaduw op wat erachter ligt */
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 7*sc; ctx.shadowOffsetX = 1.6*sc; ctx.shadowOffsetY = 2.2*sc; ctx.fillStyle = css(OBS); ctx.fill(path); ctx.restore();
    /* 2. basis: verloop over de groep in de lichtrichting */
    const cx = (bx0+bx1)/2, cy = (by0+by1)/2, rr = Math.max(bx1-bx0, by1-by0)/2 || 1;
    const lg = ctx.createLinearGradient(cx + LX*rr, cy + LY*rr, cx - LX*rr, cy - LY*rr);
    lg.addColorStop(0, css(mix(base, PEARL, 0.22))); lg.addColorStop(0.55, css(base)); lg.addColorStop(1, css(mix(base, OBS, 0.42)));
    ctx.fillStyle = lg; ctx.fill(path);
    ctx.save(); ctx.clip(path);
    /* 3. glans langs elk lichaamsdeel (vervaagd via schaduw van een vorm buiten beeld) */
    softFill(ctx, glow, css(PEARL, (0.16 + Math.max(0, t)*0.08).toFixed(3)), 3.2*sc);
    softFill(ctx, core, css(OBS, 0.42), 4.5*sc);
    /* 5. doelgebied: zachte amethistgloed binnen de vorm */
    for(const part of g.parts){ for(const key in acc){ const w = acc[key] * (o.accScale == null ? 1 : o.accScale); if(w < 0.03) continue; const [side, mk] = key.includes(':') ? key.split(':') : ['T', key]; const mus = RIG.MUS[mk];
        if(!mus || mus.seg !== part.sg.kind || (side !== 'T' && part.sg.side !== side)) continue; const d = regionPath(part, C, mus, C.view); if(!d) continue;
        softFill(ctx, new Path2D(d), css(AME, (0.62*w).toFixed(3)), 2.2*sc); } }
    /* haar en oor: het hoofd leest als mens, niet als ei */
    for(const part of g.parts){ if(part.sg.kind !== 'hoofd') continue;
      const hp = hairPath(part, C); if(hp) softFill(ctx, hp, css([22,22,30], 0.82), 1.2*sc);
      const sec = part.secs[5]; for(const th of [0, 180]){ const v = V.dot(C.view, V.add(V.mul(sec.L, Math.cos(th*D2R)), V.mul(sec.A, Math.sin(th*D2R)))); if(v < 0.25) continue;
        const pc = C.pr(RIG.surf(sec, th)); ctx.fillStyle = css(OBS, (0.18*v).toFixed(3)); ctx.beginPath(); ctx.ellipse(pc[0], pc[1], 1.3, 2.3, 0, 0, Math.PI*2); ctx.fill(); } }
    ctx.restore();
  }
  return S; }
/* haarlijn: in de nek laag (s 0.32), boven het voorhoofd hoog (s 0.8) */
function hairPath(part, C){ const p = new Path2D(); let n = 0; const secs = part.secs.filter(x => x.s >= 0.28);
  const hw = sec => Math.min(180, 180*Math.pow(Math.max(0, sec.s-0.3)/0.62, 1.6));
  for(let i=0;i<secs.length-1;i++){ const a = secs[i], b = secs[i+1]; const w = Math.max(hw(a), hw(b)); if(w <= 0) continue;
    for(let th = -90-w; th < -90+w - 0.1; th += 12){ const t2 = Math.min(-90+w, th+12); const tm = (th+t2)/2;
      if(tm < -90-hw(b) || tm > -90+hw(b)) continue;
      const nv = V.dot(C.view, RIG.normalAt ? RIG.normalAt(a, tm) : V.add(V.mul(a.L, Math.cos(tm*D2R)), V.mul(a.A, Math.sin(tm*D2R)))); if(nv < 0.02) continue;
      let q = [RIG.surf(a, th), RIG.surf(a, t2), RIG.surf(b, t2), RIG.surf(b, th)].map(C.pr);
      const ar = q.reduce((s, v, k) => { const u = q[(k+1)%4]; return s + v[0]*u[1] - u[0]*v[1]; }, 0); if(ar < 0) q = q.reverse(); addPoly(p, q); n++; } }
  return n ? p : null; }
/* vervaagde vulling zonder ctx.filter (Safari): teken buiten beeld, laat alleen de schaduw zien */
function softFill(ctx, path, color, blur){ const m = ctx.getTransform(); ctx.save(); ctx.setTransform(1,0,0,1,0,0); const OFF = 10000;
  ctx.shadowColor = color; ctx.shadowBlur = blur * (m.a || 1); ctx.shadowOffsetX = OFF; ctx.shadowOffsetY = 0;
  ctx.setTransform(m.a, m.b, m.c, m.d, m.e - OFF, m.f); ctx.fillStyle = '#000'; ctx.fill(path); ctx.restore(); }

/* Figuur op canvas, zelfde gebruik als R2D.Fig2D */
function Fig2C(canvas, ex, o){ this.cv = canvas; this.ctx = canvas.getContext('2d'); this.set(ex, o||{}); }
Fig2C.prototype.set = function(ex, o){ o = o || {}; this.o = Object.assign({ghost:true, arrow:true}, this.o||{}, o);
  this.ex = this.o.mirror ? RIG.mirror(ex) : ex; this.c = RIG.clip(this.ex); this.kt = RIG.keyTimes(this.ex, this.c);
  const v = (this.ex.views||[{yaw:0,pitch:8}])[this.o.view||0] || this.ex.views[0]; this.C = cam(v.yaw + (this.o.yawOff||0), v.pitch + (this.o.pitchOff||0));
  this.box = this.o.box || fit(this.ex, this.c, this.C, this.o.pad);
  this.ghost = null; if(this.o.ghost){ const S = shapes(this.c.at(this.kt.start), this.C); const p = new Path2D(); for(const part of S.parts){ const E = part.secs.map(s => ell(this.C, s, 12, 1, 0, 0)); for(let i=0;i<E.length-1;i++) addPoly(p, hull(E[i].concat(E[i+1]))); } this.ghost = p; }
  this.trail = null; if(this.o.arrow && this.ex.track){ const n = 26, pts = []; const a = this.ex.trackFrom != null ? this.ex.trackFrom*this.c.T : this.kt.start, b = this.ex.trackTo != null ? this.ex.trackTo*this.c.T : this.kt.end;
    for(let i=0;i<=n;i++){ const J = RIG.solve(this.c.at(a + (b-a)*i/n)); pts.push(this.C.pr(J[this.ex.track])); } const off = this.ex.trackOff || [0,0]; this.trail = pts.map(p => [p[0]+off[0], p[1]+off[1]]); }
  this.t = this.o.t || 0; this.size(); this.render(this.t); };
Fig2C.prototype.size = function(){ const r = this.cv.getBoundingClientRect(); const dpr = Math.min(this.o.dpr || window.devicePixelRatio || 1, 2);
  const W = Math.max(1, Math.round((r.width || +this.cv.getAttribute('width') || 300) * dpr)), H = Math.max(1, Math.round((r.height || +this.cv.getAttribute('height') || 300) * dpr));
  if(this.cv.width !== W) this.cv.width = W; if(this.cv.height !== H) this.cv.height = H; this.W = W; this.H = H; this.dpr = dpr; };
Fig2C.prototype.poseAt = function(t){ const P = this.c.at(t); if(this.o.breath != null) P.breath = this.o.breath; return P; };
Fig2C.prototype.render = function(t){ this.t = t; const ctx = this.ctx; const r = this.cv.getBoundingClientRect(); if(r.width && Math.abs(r.width*this.dpr - this.W) > 2 || r.height && Math.abs(r.height*this.dpr - this.H) > 2) this.size();
  const [x, y, w, h] = this.box; const s = Math.min(this.W / w, this.H / h); const ox = (this.W - w*s)/2 - x*s, oy = (this.H - h*s)/2 - y*s;
  ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0, 0, this.W, this.H); ctx.setTransform(s, 0, 0, s, ox, oy); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  propsDraw(ctx, this.ex.props, this.C, t, this.ex);
  if(this.ghost){ ctx.save(); ctx.fillStyle = 'rgba(205,190,245,.06)'; ctx.strokeStyle = 'rgba(205,190,245,.22)'; ctx.lineWidth = 0.6/ (s/ (this.dpr*1.6) || 1) ; ctx.setLineDash([1.6, 2.2]); ctx.fill(this.ghost, 'nonzero'); ctx.restore(); }
  const P = this.poseAt(t);
  drawFrame(ctx, P, this.C, {acc: this.o.noAcc ? {} : this.ex.acc, accScale: (this.o.accScale == null ? 1 : this.o.accScale) * (P.aw == null ? 1 : P.aw), props: this.ex.props, scale: s});
  if(this.trail){ ctx.save(); ctx.strokeStyle = 'rgba(243,241,247,.55)'; ctx.lineWidth = 1.1; ctx.setLineDash([2, 2.6]); ctx.beginPath(); this.trail.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]);
    const a = this.trail[this.trail.length-2], b = this.trail[this.trail.length-1]; const ang = Math.atan2(b[1]-a[1], b[0]-a[0]); ctx.translate(b[0], b[1]); ctx.rotate(ang); ctx.fillStyle = 'rgba(243,241,247,.8)'; ctx.beginPath(); ctx.moveTo(2.6, 0); ctx.lineTo(-2, -2.2); ctx.lineTo(-2, 2.2); ctx.closePath(); ctx.fill(); ctx.restore(); }
};
Fig2C.prototype.period = function(){ return this.c.T; };

window.R2C = {Fig2C, drawFrame};
})();
