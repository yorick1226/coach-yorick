/* Prototype P1 — gearticuleerde figuur (los van de app).
   Eigen skelet in 3D (cm), getekend als 2D-SVG via een vaste camera (orthografisch).
   Ledematen = taps toelopende capsules, op diepte gesorteerd; verre kant donkerder.
   Poses: hoeken (FK) of een doelpunt voor hand/voet (IK, twee botten met pole-richting).
   Assen wereld: x = vooruit (de kant waar de figuur naar kijkt in de basispose), y = omhoog, z = links. */
(function(){
'use strict';
const D2R = Math.PI/180;
const V = {
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  len:a=>Math.hypot(a[0],a[1],a[2]), norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
};
const M = {
  x:a=>{a*=D2R;const c=Math.cos(a),s=Math.sin(a);return [1,0,0, 0,c,-s, 0,s,c];},
  y:a=>{a*=D2R;const c=Math.cos(a),s=Math.sin(a);return [c,0,s, 0,1,0, -s,0,c];},
  z:a=>{a*=D2R;const c=Math.cos(a),s=Math.sin(a);return [c,-s,0, s,c,0, 0,0,1];},
  mul:(A,B)=>{const C=new Array(9);for(let r=0;r<3;r++)for(let c=0;c<3;c++)C[r*3+c]=A[r*3]*B[c]+A[r*3+1]*B[3+c]+A[r*3+2]*B[6+c];return C;},
  ap:(A,v)=>[A[0]*v[0]+A[1]*v[1]+A[2]*v[2],A[3]*v[0]+A[4]*v[1]+A[5]*v[2],A[6]*v[0]+A[7]*v[1]+A[8]*v[2]]
};
const chain = (...ms) => ms.reduce((a,b)=>M.mul(a,b));

/* maten (cm), gemiddelde volwassen man ~1,82 m */
const B = {HIPW:9, WAIST:12, THOR:31, SHW:17.5, NECK:8, HEADR:10.5, UARM:29, FARM:26, HAND:8, THIGH:44, SHIN:43, FOOT:17, HEEL:5, SOLE:6.5};

/* standaardpose: rechtop staan */
function base(){ return {
  root:{p:[0,95,0], yaw:0, pitch:0, roll:0},
  sp:{lf:0,lb:0,lt:0, tf:0,tb:0,tt:0, nf:0,nt:0},
  L:{leg:{hf:0,ha:4,hr:0,k:0,af:0}, arm:{sf:0,sa:8,sr:0,e:10,wf:0}},
  R:{leg:{hf:0,ha:4,hr:0,k:0,af:0}, arm:{sf:0,sa:8,sr:0,e:10,wf:0}},
  acc:1 }; }
function deep(a){ return JSON.parse(JSON.stringify(a)); }
function merge(t, s){ for(const k in s){ if(s[k] && typeof s[k]==='object' && !Array.isArray(s[k])){ if(!t[k] || typeof t[k]!=='object' || Array.isArray(t[k])) t[k] = {}; merge(t[k], s[k]); } else t[k] = s[k]; } return t; }
function pose(p){ return merge(base(), deep(p||{})); }

/* twee-bot-IK: wortel r, doel t, lengtes a,b, pole = richting waarin het middengewricht wijst */
function ik(r, t, a, b, pole){
  let d = V.sub(t, r); let dl = V.len(d); const dir = V.norm(d);
  dl = Math.max(Math.abs(a-b)+0.5, Math.min(a+b-0.3, dl));
  let pp = V.sub(pole, V.mul(dir, V.dot(pole, dir))); if(V.len(pp) < 1e-4) pp = V.cross(dir, [0,0,1]); pp = V.norm(pp);
  const ca = Math.max(-1, Math.min(1, (a*a + dl*dl - b*b)/(2*a*dl))), sa = Math.sqrt(1-ca*ca);
  const mid = V.add(r, V.add(V.mul(dir, a*ca), V.mul(pp, a*sa)));
  return [mid, V.add(r, V.mul(dir, dl))];
}

/* pose → gewrichtspunten (wereld) */
function solve(P){
  const R0 = chain(M.y(P.root.yaw), M.z(P.root.pitch), M.x(P.root.roll));
  const p = P.root.p, s = P.sp, J = {};
  J.pel = p;
  const Wl = chain(R0, M.z(-s.lf), M.x(s.lb), M.y(s.lt));
  J.waist = V.add(p, M.ap(Wl, [0, B.WAIST, 0]));
  const Wt = chain(Wl, M.z(-s.tf), M.x(s.tb), M.y(s.tt));
  J.neck = V.add(J.waist, M.ap(Wt, [0, B.THOR, 0]));
  J.chest = V.add(J.waist, M.ap(Wt, [2.5, B.THOR*0.55, 0]));
  const Wh = chain(Wt, M.z(-s.nf), M.y(s.nt));
  J.head = V.add(J.neck, M.ap(Wh, [1.5, B.NECK + B.HEADR*0.75, 0]));
  J.face = M.ap(Wh, [1,0,0]); J.up = M.ap(Wh, [0,1,0]);
  for(const side of ['L','R']){ const g = side==='L' ? 1 : -1, leg = P[side].leg, arm = P[side].arm;
    const H = V.add(p, M.ap(R0, [0, -2, g*B.HIPW])); J[side+'hip'] = H;
    let K, A, fd, fn;
    if(leg.ik){ [K, A] = ik(H, leg.ik, B.THIGH, B.SHIN, leg.pole || M.ap(R0,[1,0,0]));
      fd = V.norm(leg.fd || [1,0,0]); const shin = V.norm(V.sub(K, A)); fn = V.norm(V.sub(shin, V.mul(fd, V.dot(shin, fd)))); if(leg.fn) fn = V.norm(leg.fn); }
    else { const Wth = chain(R0, M.z(leg.hf), M.x(-leg.ha*g), M.y(leg.hr*g)); K = V.add(H, M.ap(Wth, [0,-B.THIGH,0]));
      const Wsh = chain(Wth, M.z(-leg.k)); A = V.add(K, M.ap(Wsh, [0,-B.SHIN,0]));
      const Wf = chain(Wsh, M.z(leg.af)); fd = M.ap(Wf, [1,0,0]); fn = M.ap(Wf, [0,1,0]); }
    J[side+'knee'] = K; J[side+'ank'] = A;
    J[side+'heel'] = V.add(A, V.add(V.mul(fd, -B.HEEL), V.mul(fn, -B.SOLE)));
    J[side+'toe'] = V.add(A, V.add(V.mul(fd, B.FOOT), V.mul(fn, -B.SOLE+1.5)));
    const S = V.add(J.neck, M.ap(Wt, [-1.5, -3.5, g*B.SHW])); J[side+'sh'] = S;
    let E, Wr, hd;
    if(arm.ik){ [E, Wr] = ik(S, arm.ik, B.UARM, B.FARM, arm.pole || M.ap(Wt,[-1,0,0])); hd = V.norm(arm.hd || V.sub(Wr, E)); }
    else { const Wua = chain(Wt, M.z(arm.sf), M.x(-arm.sa*g), M.y(arm.sr*g)); E = V.add(S, M.ap(Wua, [0,-B.UARM,0]));
      const Wfa = chain(Wua, M.z(arm.e)); Wr = V.add(E, M.ap(Wfa, [0,-B.FARM,0])); hd = M.ap(chain(Wfa, M.z(arm.wf||0)), [0,-1,0]); }
    J[side+'el'] = E; J[side+'wr'] = Wr; J[side+'hand'] = V.add(Wr, V.mul(hd, B.HAND)); }
  return J;
}

/* segmenten: [van, naar, r1, r2, groep, id] — torso is één massa (geen naad) */
const SEG = [
  ['Lhip','Rhip',12,12,'t','pelvis'], ['pel','waist',12,12.5,'t','buik'], ['waist','chest',13,14,'t','borst'], ['chest','neck',13,9,'t','borst'],
  ['waist','Lsh',9,8,'t','borstL'], ['waist','Rsh',9,8,'t','borstR'], ['Lsh','Rsh',8,8,'t','schouders'],
  ['neck','head',5.2,5.2,'n','nek'],
  ['Lhip','Lknee',8.8,5.6,'L','Ldij'], ['Lknee','Lank',5.6,3.6,'L','Lkuit'], ['Lheel','Ltoe',3.6,2.4,'L','Lvoet'],
  ['Rhip','Rknee',8.8,5.6,'R','Rdij'], ['Rknee','Rank',5.6,3.6,'R','Rkuit'], ['Rheel','Rtoe',3.6,2.4,'R','Rvoet'],
  ['Lsh','Lel',5.2,4.2,'L','Lbov'], ['Lel','Lwr',4.2,3.1,'L','Londer'], ['Lwr','Lhand',3.1,2.6,'L','Lhand'],
  ['Rsh','Rel',5.2,4.2,'R','Rbov'], ['Rel','Rwr',4.2,3.1,'R','Ronder'], ['Rwr','Rhand',3.1,2.6,'R','Rhand']
];
/* kuitspier: extra volume achter op het onderbeen (alleen beeld) */

/* camera */
/* Let op: x(vooruit) × y(omhoog) wijst naar rechts, terwijl de data z = links gebruikt. Het scherm wordt daarom gespiegeld (x → −x),
   zodat 'L' in de data ook anatomisch links is. Zijaanzicht (yaw 0) = je ziet de linkerkant, de figuur kijkt naar links. */
function cam(yaw, pitch){ const R = M.mul(M.x(pitch), M.y(yaw)); return p => { const v = M.ap(R, p); return [-v[0], -v[1], v[2]]; }; }

/* capsule → polygoon (2D) */
function capsule(c1, c2, r1, r2){
  const dx = c2[0]-c1[0], dy = c2[1]-c1[1], d = Math.hypot(dx, dy);
  if(d <= Math.abs(r1-r2) + 0.01){ const c = r1 >= r2 ? c1 : c2, r = Math.max(r1, r2); return circ(c, r); }
  const th = Math.atan2(dy, dx), al = Math.acos((r1-r2)/d); const pts = []; const N = 9;
  for(let i=0;i<=N;i++){ const a = th + al + (2*Math.PI - 2*al)*i/N; pts.push([c1[0]+r1*Math.cos(a), c1[1]+r1*Math.sin(a)]); }
  for(let i=0;i<=N;i++){ const a = th - al + (2*al)*i/N; pts.push([c2[0]+r2*Math.cos(a), c2[1]+r2*Math.sin(a)]); }
  return 'M'+pts.map(q => q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z';
}
function circ(c, r){ return 'M'+(c[0]-r).toFixed(1)+' '+c[1].toFixed(1)+'a'+r+' '+r+' 0 1 0 '+(2*r)+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z'; }

/* kleur volgens diepte: ver = donker titanium, dichtbij = licht zilver */
function shade(t, grp){ t = Math.max(-1, Math.min(1, t)); const lo = [78,81,94], hi = [214,217,226], mid = [150,154,166];
  const a = t < 0 ? lo : hi, f = Math.abs(t); const c = mid.map((m,i) => Math.round(m + (a[i]-m)*f)); if(grp==='t' || grp==='n') return 'rgb('+c.map(x => Math.round(x*0.96)).join(',')+')'; return 'rgb('+c.join(',')+')'; }

/* één frame tekenen: geeft svg-binnenwerk terug */
function draw(P, view, opt){ opt = opt || {}; const pr = cam(view.yaw||0, view.pitch||0); const J = solve(P); const Q = {}; for(const k in J) if(Array.isArray(J[k]) && k!=='face' && k!=='up') Q[k] = pr(J[k]);
  const zc = Q.pel[2]; const items = [];
  for(const [a, b, r1, r2, g, id] of SEG){ const z = (Q[a][2] + Q[b][2])/2 + (g==='t' ? -2 : 0); items.push({z, d: capsule(Q[a], Q[b], r1, r2), g, id, a, b, r1, r2}); }
  // hoofd als bol
  items.push({z: Q.head[2], d: circ(Q.head, B.HEADR), g:'h', id:'hoofd'});
  items.sort((p, q) => p.z - q.z);
  const acc = opt.acc || {}; const accStr = P.acc == null ? 1 : P.acc;
  let s = '';
  if(opt.ghost){ return items.map(it => '<path d="'+it.d+'"/>').join(''); }
  const tz = items.filter(it => it.g==='t').reduce((a, it, i, A) => a + it.z/A.length, 0); const tfill = shade((tz - zc)/26, 't');
  for(const it of items){ const fill = it.g==='t' ? tfill : it.g==='h' ? shade((it.z - zc)/40, 'n') : shade((it.z - zc)/26, it.g);
    const stroke = it.g==='t' || it.g==='n' ? fill : 'var(--fig-sep,#0c0d12)';
    s += '<path d="'+it.d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+(it.g==='t'||it.g==='n' ? 1 : 1.6)+'" stroke-linejoin="round"/>';
    if(it.r1 && it.g!=='t'){ const a2 = Q[it.a], b2 = Q[it.b]; s += '<path d="'+capsule([a2[0]-it.r1*.28, a2[1]-it.r1*.32], [b2[0]-it.r2*.28, b2[1]-it.r2*.32], it.r1*.42, it.r2*.42)+'" fill="#fff" opacity=".09"/>'; }
    if(acc[it.id] && it.r1){ const w = acc[it.id]*accStr; if(w > 0.02){ const a2 = Q[it.a], b2 = Q[it.b];
        s += '<path d="'+capsule(a2, b2, it.r1*0.78, it.r2*0.78)+'" fill="url(#pur)" opacity="'+(0.85*w).toFixed(2)+'" filter="url(#glow)"/>'; } }
    if(it.g==='h'){ const f = V.norm(M.ap(M.mul(M.x(view.pitch||0), M.y(view.yaw||0)), J.face)); const fx = Q.head[0] - f[0]*B.HEADR*0.62, fy = Q.head[1] - f[1]*B.HEADR*0.62;
      if(f[2] > -0.6) s += '<circle cx="'+fx.toFixed(1)+'" cy="'+(fy-1.5).toFixed(1)+'" r="2.1" fill="rgba(12,13,18,.55)" opacity="'+Math.max(0, Math.min(1, (f[2]+0.6)*1.4)).toFixed(2)+'"/>'; } }
  return s;
}

/* rekwisieten: vloer, muur, trede, mat — als vlakken in 3D, geprojecteerd */
function props(list, view){ const pr = cam(view.yaw||0, view.pitch||0); let s = '';
  const quad = (pts, cls) => { const q = pts.map(pr); s += '<path class="'+cls+'" d="M'+q.map(p => p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z"/>'; };
  for(const p of list||[]){
    if(p.t==='floor'){ const [x0,x1,z0,z1] = p.r || [-120,120,-60,60]; quad([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]], 'pfloor'); }
    if(p.t==='mat'){ const [x0,x1,z0,z1] = p.r; quad([[x0,0.3,z0],[x1,0.3,z0],[x1,0.3,z1],[x0,0.3,z1]], 'pmat'); }
    if(p.t==='wall'){ const [x, z0, z1, h] = [p.x, p.z0||-60, p.z1||60, p.h||190]; quad([[x,0,z0],[x,0,z1],[x,h,z1],[x,h,z0]], 'pwall'); }
    if(p.t==='box'){ const [x0,x1,z0,z1,h] = p.r; const faces = [[[x0,h,z0],[x1,h,z0],[x1,h,z1],[x0,h,z1]], [[x1,0,z0],[x1,h,z0],[x1,h,z1],[x1,0,z1]], [[x0,0,z1],[x1,0,z1],[x1,h,z1],[x0,h,z1]], [[x0,0,z0],[x1,0,z0],[x1,h,z0],[x0,h,z0]], [[x0,0,z0],[x0,h,z0],[x0,h,z1],[x0,0,z1]]];
      faces.map(f => ({f, z: f.reduce((a, q) => a + pr(q)[2], 0)/4})).sort((a, b) => a.z - b.z).forEach((o, i) => quad(o.f, i === 4 ? 'pbox top' : 'pbox')); }
  }
  return s; }

/* tijdlijn: kf = [{p, hold}], tr = overgangsduur per stap; geeft pose op tijd t (s) */
const ease = x => 0.5 - 0.5*Math.cos(Math.PI*x);
function lerp(a, b, f){ if(typeof a === 'number') return a + (b-a)*f; if(Array.isArray(a)) return a.map((x, i) => lerp(x, b[i], f)); if(a && typeof a === 'object'){ const o = {}; for(const k in a) o[k] = (b && k in b) ? lerp(a[k], b[k], f) : a[k]; return o; } return a; }
function compile(ex){ const kf = ex.kf.map(k => ({p: pose(k.p), hold: k.hold||0, tr: k.tr==null ? 1 : k.tr, ez: k.ez}));
  let T = 0; for(const k of kf) T += k.hold + k.tr; return {kf, T}; }
function at(c, t){ t = ((t % c.T) + c.T) % c.T; for(let i=0;i<c.kf.length;i++){ const k = c.kf[i], nx = c.kf[(i+1) % c.kf.length];
    if(t < k.hold) return k.p; t -= k.hold; if(t < k.tr){ const f = t/k.tr; return lerp(k.p, nx.p, k.ez==='lin' ? f : ease(f)); } t -= k.tr; }
  return c.kf[0].p; }

/* spiegelen voor de andere kant: L↔R, z → −z, en de camera bekijkt de andere kant */
function mirP(P){ const q = deep(P); const flipv = v => v ? [v[0], v[1], -v[2]] : v;
  [q.L, q.R] = [q.R, q.L]; q.root.p = flipv(q.root.p); q.root.yaw = -q.root.yaw; q.root.roll = -q.root.roll;
  for(const k of ['lb','lt','tb','tt','nt']) q.sp[k] = -q.sp[k];
  for(const sd of ['L','R']) for(const part of ['leg','arm']){ const x = q[sd][part]; for(const k of ['ik','pole','fd','fn','hd']) if(x[k]) x[k] = flipv(x[k]); }
  return q; }
function mirEx(ex){ const e = deep(ex); e.kf = e.kf.map(k => Object.assign({}, k, {p: mirP(pose(k.p))})); e.view = Object.assign({}, e.view, {yaw: 180 - (ex.view.yaw||0)});
  const sw = s => s.replace(/^L/, '§').replace(/^R/, 'L').replace(/^§/, 'R'); e.acc = Object.fromEntries(Object.entries(ex.acc||{}).map(([k, v]) => [sw(k), v]));
  if(e.track) e.track = sw(e.track); e.props = (ex.props||[]).map(p => { const q = deep(p); if(q.r && q.t!=='wall') { const [a, b, c, d, h] = q.r; q.r = [a, b, -d, -c, h]; } if(q.t==='wall'){ [q.z0, q.z1] = [-(p.z1||60), -(p.z0||-60)]; } return q; });
  return e; }

/* optioneel: figuur op de vloer zetten (laagste punt = vloer), voor oefeningen zonder vaste voetpunten */
function fix(ex, P){ if(!ex.ground) return P; const J = solve(P); let lo = 1e9; for(const k of ['Lheel','Ltoe','Rheel','Rtoe']) lo = Math.min(lo, J[k][1]);
  const q = deep(P); q.root.p[1] -= (lo - 3); return q; }
const atx = (ex, c, t) => fix(ex, at(c, t));

/* beeldkader: over de hele lus, zodat de figuur niet verspringt */
function frameBox(ex, c){ const pr = cam(ex.view.yaw||0, ex.view.pitch||0); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for(let i=0;i<=40;i++){ const J = solve(atx(ex, c, c.T*i/40)); for(const k in J) if(Array.isArray(J[k]) && k!=='face' && k!=='up'){ const q = pr(J[k]); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } }
  const pad = 18; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad + 6; const w = x1-x0, h = y1-y0;
  return [x0, y0, w, h]; }

const DEFS = '<defs><radialGradient id="pur" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#C9B5FF"/><stop offset=".55" stop-color="#9B7BEA"/><stop offset="1" stop-color="#7B5CE6" stop-opacity=".2"/></radialGradient>'
  + '<filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>'
  + '<marker id="arw" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#C9CCD6"/></marker></defs>';

/* speler voor één oefening in een <svg>-element */
function Figure(svg, ex, o){ o = o || {}; this.svg = svg; this.set(ex, o); }
Figure.prototype.set = function(ex, o){ o = o || {}; this.ex = o.mirror ? mirEx(ex) : ex; if(o.yawOff) this.ex = Object.assign({}, this.ex, {view: Object.assign({}, this.ex.view, {yaw: (this.ex.view.yaw||0) + o.yawOff})}); this.c = compile(this.ex); this.box = frameBox(this.ex, this.c);
  this.ghost = o.ghost !== false; this.arrow = o.arrow !== false; this.speed = 1; this.t0 = performance.now(); this.paused = false; this.static = !!o.static;
  const pr = cam(this.ex.view.yaw||0, this.ex.view.pitch||0);
  // bewegingspad van het gevolgde punt, van eerste naar tweede sleutelpose
  this.trail = '';
  if(this.ex.track){ const k0 = this.c.kf[0], t1 = k0.hold + k0.tr, n = 24, pts = [];
    const from = this.ex.trackFrom == null ? k0.hold : this.ex.trackFrom, to = this.ex.trackTo == null ? t1 : this.ex.trackTo;
    for(let i=0;i<=n;i++){ const J = solve(atx(this.ex, this.c, from + (to-from)*i/n)); pts.push(pr(J[this.ex.track])); }
    const off = this.ex.trackOff || [0, 0];
    this.trail = '<path class="trail" d="M'+pts.map(p => (p[0]+off[0]).toFixed(1)+' '+(p[1]+off[1]).toFixed(1)).join('L')+'" marker-end="url(#arw)"/>'; }
  this.propsSvg = props(this.ex.props, this.ex.view);
  this.ghostSvg = this.ghost ? '<g class="ghost" opacity=".08">'+draw(fix(this.ex, this.c.kf[0].p), this.ex.view, {ghost:true})+'</g>' : '';
  const [x, y, w, h] = this.box; this.svg.setAttribute('viewBox', x.toFixed(1)+' '+y.toFixed(1)+' '+w.toFixed(1)+' '+h.toFixed(1));
  this.render(o.t || 0); };
Figure.prototype.render = function(t){ const P = fix(this.ex, this.static ? this.c.kf[this.staticKf||0].p : at(this.c, t));
  this.svg.innerHTML = DEFS + '<g class="props">'+this.propsSvg+'</g>' + this.ghostSvg + '<g class="body">'+draw(P, this.ex.view, {acc: this.ex.acc})+'</g>' + (this.arrow ? this.trail : ''); };
Figure.prototype.tick = function(now){ if(this.paused || this.static) return; this.render(((now - this.t0)/1000) * this.speed); };
Figure.prototype.period = function(){ return this.c.T; };

window.FIG = {solve, draw, pose, compile, at, mirEx, Figure, B, frameBox, cam};
})();
