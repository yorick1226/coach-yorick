/* Studio-prototype v2 — bewegingsmodel (los van de app).
   Eén skelet in 3D (cm) met:
   - natuurlijke verhoudingen (man ~1,82 m) en anatomische doorsneden per lichaamsdeel (ellipsen, voor/achter-asymmetrie);
   - voet met hiel, bal en tenen, en een vloerregel: voeten, knieën en handen gaan nooit door de vloer;
   - IK voor armen en benen (twee botten), FK voor de wervelkolom;
   - vloeiende overgangen (kubische Hermite, stilstand bij een 'hold') of een bewegingsfunctie (A-skip, open book, 90/90).
   Alle drie de weergaven (silhouet, anatomisch, 3D) lezen dezelfde doorsneden, dus anatomie en beweging zijn overal gelijk.
   Assen: x = vooruit, y = omhoog, z = links van de figuur (rechtshandig). */
(function(){
'use strict';
const D2R = Math.PI/180;
const V = {
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  len:a=>Math.hypot(a[0],a[1],a[2]), norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  lerp:(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f],
  perp:(v,ax)=>{ const r = V.sub(v, V.mul(ax, V.dot(v, ax))); return V.len(r) < 1e-6 ? null : V.norm(r); }
};
const M = {
  x:a=>{a*=D2R;const c=Math.cos(a),s=Math.sin(a);return [1,0,0, 0,c,-s, 0,s,c];},
  y:a=>{a*=D2R;const c=Math.cos(a),s=Math.sin(a);return [c,0,s, 0,1,0, -s,0,c];},
  z:a=>{a*=D2R;const c=Math.cos(a),s=Math.sin(a);return [c,-s,0, s,c,0, 0,0,1];},
  mul:(A,B)=>{const C=new Array(9);for(let r=0;r<3;r++)for(let c=0;c<3;c++)C[r*3+c]=A[r*3]*B[c]+A[r*3+1]*B[3+c]+A[r*3+2]*B[6+c];return C;},
  ap:(A,v)=>[A[0]*v[0]+A[1]*v[1]+A[2]*v[2],A[3]*v[0]+A[4]*v[1]+A[5]*v[2],A[6]*v[0]+A[7]*v[1]+A[8]*v[2]],
  rot:(ax,a)=>{ a*=D2R; const [x,y,z]=V.norm(ax), c=Math.cos(a), s=Math.sin(a), t=1-c; return [t*x*x+c, t*x*y-s*z, t*x*z+s*y, t*x*y+s*z, t*y*y+c, t*y*z-s*x, t*x*z-s*y, t*y*z+s*x, t*z*z+c]; }
};
const chain = (...ms) => ms.reduce((a,b)=>M.mul(a,b));

/* maten in cm */
const B = {HIPW:9, HIPD:2, WAIST:12, THOR:31, SHW:17.5, SHD:3.5, NECK:8, UARM:29, FARM:26, HAND:9, THIGH:44, SHIN:43,
  ANK:7, HEEL:5.5, BALL:13, TOE:6.5};

function base(){ return {
  root:{p:[0,96,0], yaw:0, pitch:0, roll:0},
  sp:{lf:0,lb:0,lt:0, tf:0,tb:0,tt:0, nf:0,nb:0,nt:0},
  L:{leg:{hf:0,ha:3,hr:0,k:2,af:0}, arm:{sf:0,sa:7,sr:0,e:12,wf:0}},
  R:{leg:{hf:0,ha:3,hr:0,k:2,af:0}, arm:{sf:0,sa:7,sr:0,e:12,wf:0}},
  breath:0 }; }
const deep = a => JSON.parse(JSON.stringify(a));
function merge(t, s){ for(const k in s){ const v = s[k]; if(v && typeof v==='object' && !Array.isArray(v)){ if(!t[k] || typeof t[k]!=='object' || Array.isArray(t[k])) t[k] = {}; merge(t[k], v); } else t[k] = v; } return t; }
function pose(p){ return merge(base(), deep(p||{})); }

/* twee-bot-IK */
function ik(r, t, a, b, pole){
  let d = V.sub(t, r); let dl = V.len(d); const dir = V.norm(d);
  dl = Math.max(Math.abs(a-b)+0.5, Math.min(a+b-0.2, dl));
  let pp = V.perp(pole, dir) || V.perp([0,0,1], dir) || [1,0,0];
  const ca = Math.max(-1, Math.min(1, (a*a + dl*dl - b*b)/(2*a*dl))), sa = Math.sqrt(1-ca*ca);
  const mid = V.add(r, V.add(V.mul(dir, a*ca), V.mul(pp, a*sa)));
  return [mid, V.add(r, V.mul(dir, dl))];
}

/* voet: hiel, bal, tenen. Gewenste richting fd (met kanteling) en bovenkant fn; daarna de vloerregel.
   floor = hoogte van de ondergrond onder deze voet (0, of de bovenkant van een trede). */
function foot(A, fd, fn, floor, free){
  fd = V.norm(fd); fn = V.perp(fn, fd) || V.perp([0,1,0], fd) || [0,1,0];
  const lat = V.norm(V.cross(fd, fn));
  const pts = (d, n) => ({heel: V.add(A, V.add(V.mul(d, -B.HEEL), V.mul(n, -B.ANK))), ball: V.add(A, V.add(V.mul(d, B.BALL), V.mul(n, -B.ANK)))});
  let d = fd, n = fn;
  if(!free){
    // bal onder de vloer: hiel optillen (draaien om de laterale as)
    for(let it=0; it<2; it++){ const p = pts(d, n);
      if(p.ball[1] < floor - 0.05){ const ax = V.sub(p.ball, A); const need = Math.asin(Math.max(-1, Math.min(1, (A[1]-floor)/V.len(ax)))) - Math.asin(Math.max(-1, Math.min(1, -ax[1]/V.len(ax))));
        const R = M.rot(lat, -need/D2R); d = V.norm(M.ap(R, d)); n = V.norm(M.ap(R, n)); }
      const q = pts(d, n);
      if(q.heel[1] < floor - 0.05){ const ax = V.sub(q.heel, A); const need = Math.asin(Math.max(-1, Math.min(1, (A[1]-floor)/V.len(ax)))) - Math.asin(Math.max(-1, Math.min(1, -ax[1]/V.len(ax))));
        const R = M.rot(lat, need/D2R); d = V.norm(M.ap(R, d)); n = V.norm(M.ap(R, n)); } }
  }
  const p = pts(d, n);
  // tenen: buigen in het teengewricht en blijven op de vloer liggen
  let td = d, tn = n;
  if(!free && p.ball[1] < floor + 1.2){ const h = V.perp([d[0], 0, d[2]], [0,1,0]) ? V.norm([d[0], 0, d[2]]) : d; if(V.dot(h, d) > 0.2 && d[1] < 0){ td = h; tn = [0,1,0]; } }
  const toe = V.add(p.ball, V.mul(td, B.TOE));
  return {heel: p.heel, ball: p.ball, toe, fd: d, fn: n, td, tn};
}

/* pose → gewrichten en assenstelsels */
function solve(P){
  const R0 = chain(M.y(P.root.yaw), M.z(P.root.pitch), M.x(P.root.roll));
  const p = P.root.p, s = P.sp, J = {};
  J.R0 = R0; J.pel = p;
  const Wl = chain(R0, M.z(-s.lf), M.x(s.lb), M.y(s.lt));
  J.waist = V.add(p, M.ap(Wl, [0, B.WAIST, 0]));
  const Wt = chain(Wl, M.z(-s.tf), M.x(s.tb), M.y(s.tt));
  J.Wl = Wl; J.Wt = Wt;
  J.neck = V.add(J.waist, M.ap(Wt, [0, B.THOR, 0]));
  J.chest = V.add(J.waist, M.ap(Wt, [1.5, B.THOR*0.55, 0]));
  const Wh = chain(Wt, M.z(-s.nf), M.x(s.nb||0), M.y(s.nt));
  J.Wh = Wh; J.headTop = V.add(J.neck, M.ap(Wh, [0.8, B.NECK + 21, 0])); J.headBase = V.add(J.neck, M.ap(Wh, [0.5, B.NECK - 1.5, 0]));
  J.head = V.add(J.neck, M.ap(Wh, [1.2, B.NECK + 9, 0]));
  J.face = M.ap(Wh, [1,0,0]); J.up = M.ap(Wh, [0,1,0]);
  J.fwdP = M.ap(R0, [1,0,0]); J.upP = M.ap(R0, [0,1,0]); J.leftP = M.ap(R0, [0,0,1]);
  J.fwdL = M.ap(Wl, [1,0,0]); J.fwdT = M.ap(Wt, [1,0,0]); J.upT = M.ap(Wt, [0,1,0]); J.leftT = M.ap(Wt, [0,0,1]);
  for(const side of ['L','R']){ const g = side==='L' ? 1 : -1, leg = P[side].leg, arm = P[side].arm;
    const H = V.add(p, M.ap(R0, [0, -B.HIPD, g*B.HIPW])); J[side+'hip'] = H;
    let K, A, fd, fn;
    if(leg.ik){ [K, A] = ik(H, leg.ik, B.THIGH, B.SHIN, leg.pole || J.fwdP);
      fd = leg.fd || J.fwdP; fn = leg.fn || V.perp(V.sub(K, A), V.norm(fd)) || [0,1,0]; }
    else { const Wth = chain(R0, M.z(leg.hf), M.x(-leg.ha*g), M.y(leg.hr*g)); K = V.add(H, M.ap(Wth, [0,-B.THIGH,0]));
      const Wsh = chain(Wth, M.z(-leg.k)); A = V.add(K, M.ap(Wsh, [0,-B.SHIN,0]));
      const Wf = chain(Wsh, M.z(leg.af||0)); fd = M.ap(Wf, [1,0,0]); fn = M.ap(Wf, [0,1,0]); }
    J[side+'knee'] = K; J[side+'ank'] = A;
    const f = foot(A, fd, fn, leg.floor || 0, !!leg.free);
    J[side+'heel'] = f.heel; J[side+'ball'] = f.ball; J[side+'toe'] = f.toe; J[side+'fd'] = f.fd; J[side+'fn'] = f.fn; J[side+'td'] = f.td; J[side+'tn'] = f.tn;
    const S = V.add(J.neck, M.ap(Wt, [-1.2, -B.SHD, g*B.SHW])); J[side+'sh'] = S;
    J[side+'clav'] = V.add(J.neck, M.ap(Wt, [-0.5, -1.2, g*4]));
    let E, Wr, hd, hn;
    if(arm.ik){ [E, Wr] = ik(S, arm.ik, B.UARM, B.FARM, arm.pole || M.ap(Wt,[-1,-0.3,0])); hd = V.norm(arm.hd || V.sub(Wr, E)); hn = arm.hn; }
    else { const Wua = chain(Wt, M.z(arm.sf), M.x(-arm.sa*g), M.y(arm.sr*g)); E = V.add(S, M.ap(Wua, [0,-B.UARM,0]));
      const Wfa = chain(Wua, M.z(arm.e)); Wr = V.add(E, M.ap(Wfa, [0,-B.FARM,0])); hd = M.ap(chain(Wfa, M.z(arm.wf||0)), [0,-1,0]); hn = M.ap(Wfa, [1,0,0]); }
    J[side+'el'] = E; J[side+'wr'] = Wr; J[side+'hand'] = V.add(Wr, V.mul(hd, B.HAND)); J[side+'hd'] = hd;
    // handpalm: richting van de duim/handrug, voor de platte hand
    J[side+'hn'] = hn ? V.norm(hn) : (V.perp(V.sub(E, S), hd) || J.fwdT); }
  return J;
}

/* ---- anatomie: doorsneden per lichaamsdeel ----
   prof: [s, rl (half breed, lateraal), ra (half diep, voor-achter), off (verschuiving naar voren)] langs de as (s = 0..1).
   A = 'voor' van dat lichaamsdeel, side = welke kant lateraal is (L/R) of 'T' (romp: +L = links van het lichaam). */
const PROF = {
  romp:  [[0,13.2,9.2,-0.8],[0.09,16.6,10.8,-2.2],[0.22,16.0,10.0,-1.2],[0.37,13.6,9.0,0.3],[0.52,14.4,9.6,0.8],[0.7,15.8,10.9,1.5],[0.85,16.2,10.0,0.6],[0.94,11.5,7.8,-0.6],[1,6.4,6.0,0]],
  nek:   [[0,6.0,6.2,0],[1,5.0,5.4,0.6]],
  hoofd: [[0,3.2,3.4,3.4],[0.12,5.4,6.2,2.9],[0.3,6.8,8.4,1.8],[0.52,7.5,9.6,0.6],[0.75,7.4,9.2,-0.2],[0.9,6.0,7.2,-0.4],[1,2.8,3.0,-0.2]],
  schouder:[[0,4.4,4.6,0],[0.6,5.2,5.2,0],[1,5.8,5.6,0]],
  dij:   [[0,8.6,9.0,0.3],[0.22,8.3,8.7,0.9],[0.55,7.0,7.3,0.8],[0.83,5.6,5.6,0.6],[1,5.1,5.1,0.7]],
  kuit:  [[0,5.0,5.0,0.3],[0.17,5.0,5.7,-1.4],[0.36,4.7,5.3,-1.5],[0.6,3.8,3.8,-0.7],[0.86,2.9,2.8,-0.2],[1,3.3,3.2,-0.3]],
  voet:  [[0,2.8,2.6,2.6],[0.22,3.2,3.7,3.7],[0.6,3.9,2.8,2.8],[1,4.4,1.8,1.8]],
  tenen: [[0,4.4,1.7,1.7],[0.65,3.9,1.3,1.3],[1,3.0,0.95,1.0]],
  bovenarm:[[0,5.4,5.6,0.1],[0.2,5.0,5.2,0.2],[0.6,4.1,4.5,0.5],[1,3.5,3.3,-0.3]],
  onderarm:[[0,3.6,3.4,-0.4],[0.25,4.0,3.7,0.2],[0.7,2.9,2.4,0],[1,2.6,1.7,0]],
  hand:  [[0,2.6,1.6,0],[0.45,4.2,1.4,0.15],[0.8,3.7,1.2,0],[1,2.4,1.0,0]]
};

/* spiergroepen (alleen beeld, geen meting): gebied op een lichaamsdeel in s-bereik en hoek θ
   (θ 90 = voorkant, 0 = buitenkant, −90 = achterkant, 180 = binnenkant). Voor de romp is 0 = linkerzij. */
const MUS = {
  quad:{seg:'dij', s:[0.12,0.92], th:[25,155], n:'quadriceps'},
  ham:{seg:'dij', s:[0.1,0.88], th:[-155,-30], n:'hamstrings'},
  add:{seg:'dij', s:[0.04,0.6], th:[150,215], n:'adductoren'},
  hfl:{seg:'dij', s:[0,0.32], th:[55,135], n:'heupbuigers'},
  kuit:{seg:'kuit', s:[0.06,0.6], th:[-160,-20], n:'kuit'},
  sol:{seg:'kuit', s:[0.45,0.92], th:[-150,-30], n:'soleus en achillespees'},
  tib:{seg:'kuit', s:[0.08,0.75], th:[25,85], n:'scheenspier'},
  voet:{seg:'voet', s:[0,1], th:[-180,180], n:'voet'},
  bilL:{seg:'romp', s:[0,0.27], th:[-95,-8], n:'bilspier links'}, bilR:{seg:'romp', s:[0,0.27], th:[-172,-85], n:'bilspier rechts'},
  hfT_L:{seg:'romp', s:[0.15,0.3], th:[35,80], n:'heupbuiger (lies) links'}, hfT_R:{seg:'romp', s:[0.15,0.3], th:[100,145], n:'heupbuiger (lies) rechts'},
  buik:{seg:'romp', s:[0.3,0.62], th:[60,120], n:'buikspieren'},
  schuin:{seg:'romp', s:[0.3,0.62], th:[10,58], n:'schuine buikspieren', th2:[122,170]},
  borst:{seg:'romp', s:[0.64,0.9], th:[38,142], n:'borst'},
  bovenrug:{seg:'romp', s:[0.55,0.95], th:[-148,-32], n:'bovenrug'},
  onderrug:{seg:'romp', s:[0.3,0.56], th:[-130,-50], n:'onderrug'},
  lat:{seg:'romp', s:[0.45,0.84], th:[-55,-8], n:'brede rugspier', th2:[-172,-125]},
  delt:{seg:'bovenarm', s:[0,0.36], th:[-90,160], n:'schouder'},
  tri:{seg:'bovenarm', s:[0.22,0.9], th:[-150,-40], n:'triceps'},
  nek:{seg:'nek', s:[0,1], th:[-180,180], n:'nek'},
  voetM:{seg:'voet', s:[0,1], th:[-180,180], n:'voet'},
  enkel:{seg:'kuit', s:[0.82,1], th:[-180,180], n:'enkel'}
};

function seg(id, kind, side, pts, A){ return {id, kind, side, pts, A, prof: PROF[kind]}; }
/* bouw alle lichaamsdelen voor een pose */
function body(P){ const J = solve(P); const S = [];
  const tA = [J.fwdP, J.fwdP, J.fwdL, J.fwdT, J.fwdT, J.fwdT];
  const pb = V.add(J.pel, V.add(V.mul(J.upP, -8.5), V.mul(J.fwdP, -0.5)));
  const lumb = V.add(J.pel, V.mul(V.norm(V.add(J.upP, M.ap(J.Wl,[0,1,0]))), B.WAIST*0.55));
  S.push(seg('romp', 'romp', 'T', [pb, J.pel, lumb, J.waist, J.chest, J.neck], tA));
  S.push(seg('nek', 'nek', 'T', [V.add(J.neck, V.mul(J.upT, -1.5)), J.headBase], [J.fwdT, J.face]));
  S.push(seg('hoofd', 'hoofd', 'T', [V.add(J.head, V.mul(J.up, -11.6)), V.add(J.head, V.mul(J.up, 10.4))], [J.face, J.face]));
  for(const sd of ['L','R']){
    // been: 'voor' = waar de knie heen wijst
    const H = J[sd+'hip'], K = J[sd+'knee'], An = J[sd+'ank'];
    const mid = V.lerp(H, An, 0.5); let kf = V.perp(V.sub(K, mid), V.norm(V.sub(K, H)));
    const fdp = V.perp(J[sd+'fd'], V.norm(V.sub(K, H))) || J.fwdP;
    const knee = V.len(V.sub(K, mid)) > 2.5 && kf ? kf : fdp;
    const kneeS = V.perp(knee, V.norm(V.sub(An, K))) || fdp;
    S.push(seg(sd+'dij', 'dij', sd, [H, K], [V.perp(knee, V.norm(V.sub(K,H))) || knee, kneeS]));
    const sh = V.perp(J[sd+'fd'], V.norm(V.sub(An, K))) || kneeS;
    S.push(seg(sd+'kuit', 'kuit', sd, [K, An], [kneeS, V.len(V.sub(K, mid)) > 2.5 ? kneeS : sh]));
    S.push(seg(sd+'voet', 'voet', sd, [J[sd+'heel'], J[sd+'ball']], [J[sd+'fn'], J[sd+'fn']]));
    S.push(seg(sd+'tenen', 'tenen', sd, [J[sd+'ball'], J[sd+'toe']], [J[sd+'tn'], J[sd+'tn']]));
    // arm: 'voor' = tegenover de elleboogpunt
    const Sh = J[sd+'sh'], E = J[sd+'el'], W = J[sd+'wr'];
    const am = V.lerp(Sh, W, 0.5); const ep = V.perp(V.sub(am, E), V.norm(V.sub(E, Sh)));
    const arA = V.len(V.sub(E, am)) > 2 && ep ? ep : (V.perp(J.fwdT, V.norm(V.sub(E, Sh))) || J.fwdT);
    S.push(seg(sd+'schouder', 'schouder', sd, [J[sd+'clav'], Sh], [J.upT, J.upT]));
    S.push(seg(sd+'bovenarm', 'bovenarm', sd, [Sh, E], [arA, V.perp(arA, V.norm(V.sub(W, E))) || arA]));
    const faA = V.perp(arA, V.norm(V.sub(W, E))) || arA;
    S.push(seg(sd+'onderarm', 'onderarm', sd, [E, W], [faA, faA]));
    S.push(seg(sd+'hand', 'hand', sd, [W, J[sd+'hand']], [J[sd+'hn'], J[sd+'hn']]));
  }
  return {J, segs: S, breath: P.breath || 0};
}

/* profiel op s, vloeiend (Catmull-Rom op de tabel) */
function profAt(prof, s){ let i = 0; while(i < prof.length-2 && prof[i+1][0] < s) i++;
  const a = prof[Math.max(0,i-1)], b = prof[i], c = prof[i+1], d = prof[Math.min(prof.length-1, i+2)];
  const f = (s - b[0]) / ((c[0]-b[0]) || 1); const o = [];
  for(let k=1;k<4;k++){ const m1 = (c[k]-a[k])/2, m2 = (d[k]-b[k])/2, f2 = f*f, f3 = f2*f;
    o.push((2*f3-3*f2+1)*b[k] + (f3-2*f2+f)*m1 + (-2*f3+3*f2)*c[k] + (f3-f2)*m2); }
  return o; }

/* doorsneden langs een lichaamsdeel: centrum, as, voor (A), lateraal (L), rl, ra, off */
function sections(sg, n, bodyLeft, breath){
  const P = sg.pts, m = P.length - 1; const out = [];
  const segLen = []; let tot = 0; for(let i=0;i<m;i++){ const l = V.len(V.sub(P[i+1], P[i])); segLen.push(l); tot += l; }
  for(let k=0;k<=n;k++){ const s = k/n; let d = s*tot, i = 0; while(i < m-1 && d > segLen[i]) { d -= segLen[i]; i++; }
    const f = segLen[i] ? Math.min(1, d/segLen[i]) : 0;
    // vloeiende as door de punten (Catmull-Rom)
    const p0 = P[Math.max(0,i-1)], p1 = P[i], p2 = P[i+1], p3 = P[Math.min(m, i+2)];
    const c = cr3(p0, p1, p2, p3, f);
    const t = V.norm(V.sub(cr3(p0, p1, p2, p3, Math.min(1, f+0.02)), cr3(p0, p1, p2, p3, Math.max(0, f-0.02))));
    const Araw = V.lerp(sg.A[Math.min(i, sg.A.length-1)], sg.A[Math.min(i+1, sg.A.length-1)], f);
    const A = V.perp(Araw, t) || V.perp([0,1,0], t) || [1,0,0];
    let L = V.norm(V.cross(t, A));
    const ref = sg.side === 'T' ? bodyLeft : (sg.side === 'L' ? bodyLeft : V.mul(bodyLeft, -1));
    if(V.dot(L, ref) < 0) L = V.mul(L, -1);
    let [rl, ra, off] = profAt(sg.prof, s);
    if(breath && sg.kind === 'romp' && s > 0.45 && s < 0.95){ const w = Math.sin((s-0.45)/0.5*Math.PI); rl *= 1 + 0.025*breath*w; ra *= 1 + 0.05*breath*w; }
    out.push({s, c, t, A, L, rl, ra, off}); }
  return out; }
function cr3(p0, p1, p2, p3, f){ const o = [0,0,0]; const f2 = f*f, f3 = f2*f;
  for(let k=0;k<3;k++) o[k] = 0.5*((2*p1[k]) + (-p0[k]+p2[k])*f + (2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*f2 + (-p0[k]+3*p1[k]-3*p2[k]+p3[k])*f3);
  return o; }
/* punt op het oppervlak bij hoek θ (graden) */
function surf(sec, th){ const a = th*D2R; return V.add(V.add(sec.c, V.mul(sec.A, sec.off)), V.add(V.mul(sec.L, sec.rl*Math.cos(a)), V.mul(sec.A, sec.ra*Math.sin(a)))); }
function normalAt(sec, th){ const a = th*D2R; return V.norm(V.add(V.mul(sec.L, Math.cos(a)/sec.rl), V.mul(sec.A, Math.sin(a)/sec.ra))); }

/* ---- tijdlijn ---- */
function lerpAny(a, b, f){ if(typeof a === 'number') return a + ((typeof b === 'number' ? b : a) - a)*f; if(Array.isArray(a)) return a.map((x, i) => lerpAny(x, b ? b[i] : x, f));
  if(a && typeof a === 'object'){ const o = {}; for(const k in a) o[k] = (b && k in b) ? lerpAny(a[k], b[k], f) : a[k]; return o; } return f < 0.5 ? a : b; }
/* kubische Hermite over alle getallen; tangent 0 bij een hold, anders gemiddelde van de buren */
function herm(p0, p1, p2, p3, f, z1, z2){ if(typeof p1 === 'number'){ const m1 = z1 ? 0 : (p2 - p0)/2, m2 = z2 ? 0 : (p3 - p1)/2; const f2 = f*f, f3 = f2*f; return (2*f3-3*f2+1)*p1 + (f3-2*f2+f)*m1 + (-2*f3+3*f2)*p2 + (f3-f2)*m2; }
  if(Array.isArray(p1)) return p1.map((x, i) => herm(p0[i], x, p2[i], p3[i], f, z1, z2));
  if(p1 && typeof p1 === 'object'){ const o = {}; for(const k in p1){ if(p2 && k in p2 && p0 && k in p0 && p3 && k in p3) o[k] = herm(p0[k], p1[k], p2[k], p3[k], f, z1, z2); else o[k] = (p2 && k in p2) ? lerpAny(p1[k], p2[k], f*f*(3-2*f)) : p1[k]; } return o; }
  return f < 0.5 ? p1 : p2; }
function clip(ex){
  if(ex.fn) return {T: ex.T, at: t => { const u = (((t % ex.T) + ex.T) % ex.T) / ex.T; return pose(ex.fn(u, t)); }, fnU: true};
  const kf = ex.kf.map(k => ({p: pose(k.p), hold: k.hold||0, tr: k.tr==null ? 1 : k.tr}));
  let T = 0; for(const k of kf) T += k.hold + k.tr; const n = kf.length;
  const at = t => { t = ((t % T) + T) % T; for(let i=0;i<n;i++){ const k = kf[i];
      if(t < k.hold) return k.p; t -= k.hold;
      if(t < k.tr){ const f = t/k.tr; const a = kf[(i-1+n)%n], b = kf[(i+1)%n], c = kf[(i+2)%n];
        return herm(a.p, k.p, b.p, c.p, f, k.hold > 0 || kf[(i-1+n)%n].tr === 0, b.hold > 0); } t -= k.tr; }
    return kf[0].p; };
  return {T, at, kf}; }
/* starttijd en eindtijd van de beweging binnen de lus (voor start- en eindbeeld) */
function keyTimes(ex, c){ if(ex.fn) return {start: (ex.startU||0)*ex.T, end: (ex.endU==null ? 0.5 : ex.endU)*ex.T};
  let t = 0; const ts = []; for(const k of c.kf){ ts.push(t + k.hold*0.5); t += k.hold + k.tr; }
  return {start: ts[ex.startKf||0], end: ts[ex.endKf==null ? Math.min(1, ts.length-1) : ex.endKf]}; }

/* spiegelen voor de andere kant */
function mirP(P){ const q = deep(P); const fv = v => v ? [v[0], v[1], -v[2]] : v;
  [q.L, q.R] = [q.R, q.L]; q.root.p = fv(q.root.p); q.root.yaw = -q.root.yaw; q.root.roll = -q.root.roll;
  for(const k of ['lb','lt','tb','tt','nt','nb']) if(q.sp[k]) q.sp[k] = -q.sp[k];
  for(const sd of ['L','R']) for(const part of ['leg','arm']){ const x = q[sd][part]; for(const k of ['ik','pole','fd','fn','hd','hn']) if(x[k]) x[k] = fv(x[k]); }
  return q; }
const swapId = s => s.replace(/^L/, '§').replace(/^R/, 'L').replace(/^§/, 'R').replace(/L$/, '¤').replace(/R$/, 'L').replace(/¤$/, 'R');
function mirror(ex){ const e = Object.assign({}, ex);
  if(ex.fn){ e.fn = (u, t) => mirP(pose(ex.fn(u, t))); } else e.kf = ex.kf.map(k => Object.assign({}, k, {p: mirP(pose(k.p))}));
  e.views = (ex.views||[]).map(v => Object.assign({}, v, {yaw: 180 - v.yaw}));
  e.acc = Object.fromEntries(Object.entries(ex.acc||{}).map(([k, v]) => [swapId(k), v]));
  if(ex.track) e.track = swapId(ex.track);
  e.props = (ex.props||[]).map(p => { const q = deep(p); if(q.z) q.z = [-p.z[1], -p.z[0]]; return q; });
  e.mirrored = true; return e; }

window.RIG = {V, M, B, D2R, pose, solve, body, sections, surf, normalAt, clip, keyTimes, mirror, MUS, PROF, deep};
})();
