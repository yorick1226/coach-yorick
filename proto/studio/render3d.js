/* Studio-prototype v2 — 3D-weergave (WebGL, three.js r170, MIT) van hetzelfde bewegingsmodel.
   Eigen geometrie: elk lichaamsdeel is een buis met dezelfde anatomische doorsneden als de 2D-weergaven.
   Belichting met zachte schaduw op de vloer, titanium huid, amethist alleen op het doelgebied.
   Let op: de data gebruikt z = links (linkshandig stelsel); three.js is rechtshandig, dus z wordt omgekeerd. */
import * as THREE from './lib/three.module.min.js';
const {V, D2R} = window.RIG;
const NS = {romp:22, nek:3, hoofd:12, schouder:4, dij:12, kuit:13, voet:7, tenen:4, bovenarm:9, onderarm:8, hand:5};
const RING = 20, DOME = 3;
const T3 = p => [p[0], p[1], -p[2]];
const BASE = new THREE.Color(0xC6C9D3), ACC = new THREE.Color(0x9677E0), FAR = new THREE.Color(0x9DA1AE);

function buildIndex(n, r){ const idx = [];
  for(let k=0;k<n;k++) for(let j=0;j<r;j++){ const a = k*r + j, b = k*r + (j+1)%r, c = (k+1)*r + j, d = (k+1)*r + (j+1)%r; idx.push(a, b, c, b, d, c); }
  const c0 = (n+1)*r, c1 = c0 + 1; for(let j=0;j<r;j++){ idx.push(c0, (j+1)%r, j); idx.push(c1, n*r + j, n*r + (j+1)%r); }
  return idx; }
function regionWeight(mus, s, th){ if(s < mus.s[0] - 0.08 || s > mus.s[1] + 0.08) return 0;
  const fs = Math.min(1, Math.min(s - mus.s[0] + 0.08, mus.s[1] + 0.08 - s)/0.12);
  let best = 0; for(const r of [mus.th, mus.th2].filter(Boolean)){ for(const k of [-360, 0, 360]){ const x = th + k; const d = Math.min(x - r[0], r[1] - x); if(d > -18) best = Math.max(best, Math.min(1, (d + 18)/30)); } }
  return Math.max(0, fs) * best; }

export class Fig3D {
  constructor(host, ex, o){ this.host = host; this.o = Object.assign({view:0, yawOff:0, pitchOff:0, ghost:true, arrow:true}, o||{}); this.RG = this.o.hq ? 36 : RING;
    const W = host.clientWidth || 360, H = host.clientHeight || 360;
    this.r = new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:'high-performance'}); this.r.setPixelRatio(Math.min(2, window.devicePixelRatio||1)); this.r.setSize(W, H);
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap; this.r.outputColorSpace = THREE.SRGBColorSpace; this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.05;
    host.appendChild(this.r.domElement); this.r.domElement.style.touchAction = 'none';
    this.scene = new THREE.Scene(); this.scene.fog = new THREE.Fog(0x0C0D12, 260, 520);
    this.cam = this.o.ortho ? new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 3000) : new THREE.PerspectiveCamera(24, W/H, 10, 2000);
    const hemi = new THREE.HemisphereLight(0xE6E8FF, 0x16131F, 0.85); this.scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(120, 260, 160); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, {left:-160, right:160, top:160, bottom:-160, near:10, far:700}); key.shadow.radius = 6; key.shadow.bias = -0.0008; key.shadow.normalBias = 0.6; this.scene.add(key); this.key = key;
    const rim = new THREE.DirectionalLight(0xE4E0F2, 0.8); rim.position.set(-200, 140, -220); this.scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(-120, 60, 200); this.scene.add(fill);
    this.mat = new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.42, metalness:0.18});
    this.ghostMat = new THREE.MeshBasicMaterial({color:0xECE9F2, transparent:true, opacity:0.07, depthWrite:false});
    this.parts = null; this.ghostParts = null; this.props = new THREE.Group(); this.scene.add(this.props);
    this.drag(); this.set(ex, o); }
  set(ex, o){ Object.assign(this.o, o||{}); this.ex = this.o.mirror ? RIG.mirror(ex) : ex; this.c = RIG.clip(this.ex); this.kt = RIG.keyTimes(this.ex, this.c);
    this.buildProps(); this.fitBox(); this.buildBody(); this.buildTrail(); this.render(this.o.t||0); }
  /* elk lichaamsdeel: buis van doorsneden met aan beide uiteinden een afgeronde koepel (DOME ringen), zodat de normalen glad blijven */
  buildBody(){ const RG = this.RG; const make = (mat, cast) => { const bd = RIG.body(this.c.at(0)); const out = [];
      for(const sg of bd.segs){ const n = Math.round((NS[sg.kind]||6)*(this.o.hq ? 2 : 1)); const M = n + 1 + 2*DOME; const g = new THREE.BufferGeometry(); const nv = M*RG + 2;
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv*3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv*3), 3)); g.setIndex(buildIndex(M-1, RG));
        const m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = cast; m.frustumCulled = false; this.scene.add(m);
        // vaste gewichten per hoekpunt voor het accent (koepelringen nemen het gewicht van de dichtstbijzijnde doorsnede)
        const w = new Float32Array(nv); for(const key in (this.ex.acc||{})){ const [side, mk] = key.includes(':') ? key.split(':') : ['T', key]; const mus = RIG.MUS[mk]; if(!mus || mus.seg !== sg.kind || (side !== 'T' && side !== sg.side)) continue;
          for(let q=0;q<M;q++){ const k = Math.max(0, Math.min(n, q - DOME)); for(let j=0;j<RG;j++){ const th = j/RG*360 - 180; w[q*RG+j] = Math.max(w[q*RG+j], regionWeight(mus, k/n, th) * this.ex.acc[key]); } } }
        out.push({sg, n, M, m, g, w}); }
      return out; };
    for(const p of (this.parts||[]).concat(this.ghostParts||[])){ this.scene.remove(p.m); p.g.dispose(); }
    this.parts = make(this.mat, true); this.ghostParts = this.o.ghost ? make(this.ghostMat, false) : [];
    if(this.ghostParts.length) this.fill(this.ghostParts, this.c.at(this.kt.start), false); }
  fill(parts, P, colors){ const RG = this.RG; const bd = RIG.body(P); const left = bd.J.leftP; const aw = P.aw == null ? 1 : P.aw; const tmp = new THREE.Color();
    for(let i=0;i<parts.length;i++){ const pt = parts[i], sg = bd.segs[i]; const secs = RIG.sections(sg, pt.n, left, bd.breath); const pos = pt.g.attributes.position.array; const col = pt.g.attributes.color.array;
      const put = (q, j, v) => { const o = (q*RG+j)*3; const t = T3(v); pos[o] = t[0]; pos[o+1] = t[1]; pos[o+2] = t[2];
        if(colors){ const w = Math.min(0.62, pt.w[q*RG+j]*aw*0.62); tmp.copy(BASE).lerp(ACC, w); col[o] = tmp.r; col[o+1] = tmp.g; col[o+2] = tmp.b; } };
      const ctr = s => V.add(s.c, V.mul(s.A, s.off));
      for(let k=0;k<=pt.n;k++){ const sc = secs[k]; for(let j=0;j<RG;j++) put(k + DOME, j, RIG.surf(sc, j/RG*360 - 180)); }
      // koepels: ringen krimpen als een kwartcirkel naar de punt
      const ends = [[secs[0], -1, d => DOME - d], [secs[pt.n], 1, d => pt.n + DOME + d]];
      const tips = [];
      for(const [sc, sgn, qi] of ends){ const c = ctr(sc), R = Math.min(sc.rl, sc.ra) * 0.55;
        for(let d=1; d<=DOME; d++){ const ph = d/(DOME+1)*Math.PI/2, cs = Math.cos(ph), sn = Math.sin(ph); const cc = V.add(c, V.mul(sc.t, sgn*sn*R));
          for(let j=0;j<RG;j++){ const p = RIG.surf(sc, j/RG*360 - 180); put(qi(d), j, V.add(cc, V.mul(V.sub(p, c), cs))); } }
        tips.push(T3(V.add(c, V.mul(sc.t, sgn*R)))); }
      const c0 = pt.M*RG*3; pos.set(tips[0], c0); pos.set(tips[1], c0+3);
      if(colors){ col.set([BASE.r, BASE.g, BASE.b], c0); col.set([BASE.r, BASE.g, BASE.b], c0+3); pt.g.attributes.color.needsUpdate = true; }
      pt.g.attributes.position.needsUpdate = true; pt.g.computeVertexNormals();
      // eenmalig: wijzen de normalen naar buiten? Zo niet, draai de wikkeling om (hangt af van de handigheid van het doorsnedeframe)
      if(!pt.oriented){ pt.oriented = true; const N = pt.g.attributes.normal.array; let cx = 0, cy = 0, cz = 0; const nv = pos.length/3; for(let v=0;v<nv;v++){ cx += pos[3*v]; cy += pos[3*v+1]; cz += pos[3*v+2]; } cx /= nv; cy /= nv; cz /= nv;
        let out = 0; for(let v=0;v<nv;v++) if((pos[3*v]-cx)*N[3*v] + (pos[3*v+1]-cy)*N[3*v+1] + (pos[3*v+2]-cz)*N[3*v+2] > 0) out++;
        if(out < nv/2){ const ix = pt.g.index.array; for(let t=0;t<ix.length;t+=3){ const k = ix[t+1]; ix[t+1] = ix[t+2]; ix[t+2] = k; } pt.g.index.needsUpdate = true; pt.g.computeVertexNormals(); } } } }
  buildProps(){ this.props.clear(); const ex = this.ex;
    const mk = (geo, color, rough, pos) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({color, roughness: rough==null ? 0.9 : rough, metalness:0})); m.position.set(...T3(pos)); m.receiveShadow = true; m.castShadow = true; this.props.add(m); return m; };
    // vloer: groot vlak, rand loopt weg in de mist
    const fl = new THREE.Mesh(new THREE.CircleGeometry(600, 64), new THREE.MeshStandardMaterial({color:0x14151E, roughness:0.96})); fl.rotation.x = -Math.PI/2; fl.receiveShadow = true; this.props.add(fl);
    this.ticks = null;
    if(ex.scroll){ const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({color:0x262840}); for(let i=-8;i<=8;i++){ const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 90), m); b.rotation.x = -Math.PI/2; b.position.set(i*40, 0.15, 0); g.add(b); } this.props.add(g); this.ticks = g; }
    for(const p of ex.props||[]){
      if(p.t==='mat'){ const w = p.x[1]-p.x[0], d = p.z[1]-p.z[0]; mk(new THREE.BoxGeometry(w, 0.8, d), 0x1E1B2B, 0.95, [(p.x[0]+p.x[1])/2, 0.4, (p.z[0]+p.z[1])/2]).castShadow = false; }
      if(p.t==='wall'){ const d = p.z[1]-p.z[0]; mk(new THREE.BoxGeometry(2, p.h, d), 0x181922, 0.95, [p.x + (p.x > 0 ? 1 : -1), p.h/2, (p.z[0]+p.z[1])/2]).castShadow = false; }
      if(p.t==='box'){ const w = p.x[1]-p.x[0], d = p.z[1]-p.z[0]; mk(new THREE.BoxGeometry(w, p.h, d), 0x23252F, 0.8, [(p.x[0]+p.x[1])/2, p.h/2, (p.z[0]+p.z[1])/2]); }
      if(p.t==='pillow'){ const w = p.x[1]-p.x[0], d = p.z[1]-p.z[0]; const m = mk(new THREE.BoxGeometry(w, p.h-0.4, d, 2, 2, 2), 0x2A2C38, 0.95, [(p.x[0]+p.x[1])/2, (p.h+0.4)/2, (p.z[0]+p.z[1])/2]); m.castShadow = false; }
    } }
  fitBox(){ let lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9]; for(let i=0;i<=24;i++){ const J = RIG.solve(this.c.at(this.c.T*i/24)); for(const k of ['head','headTop','Lhand','Rhand','Ltoe','Rtoe','Lheel','Rheel','Lknee','Rknee','pel','Lel','Rel','neck']){ const v = J[k]; for(let a=0;a<3;a++){ lo[a] = Math.min(lo[a], v[a]); hi[a] = Math.max(hi[a], v[a]); } } }
    this.center = [(lo[0]+hi[0])/2, (lo[1]+hi[1])/2, (lo[2]+hi[2])/2]; this.radius = Math.max(40, Math.hypot(hi[0]-lo[0], hi[1]-lo[1], hi[2]-lo[2])/2 + 14); }
  buildTrail(){ if(this.trail){ this.scene.remove(this.trail); this.trail.geometry.dispose(); this.trail = null; } if(!this.o.arrow || !this.ex.track) return;
    const a = this.ex.trackFrom != null ? this.ex.trackFrom*this.c.T : this.kt.start, b = this.ex.trackTo != null ? this.ex.trackTo*this.c.T : this.kt.end; const pts = [];
    for(let i=0;i<=30;i++){ const J = RIG.solve(this.c.at(a + (b-a)*i/30)); pts.push(new THREE.Vector3(...T3(J[this.ex.track]))); }
    const g = new THREE.BufferGeometry().setFromPoints(pts); this.trail = new THREE.Line(g, new THREE.LineDashedMaterial({color:0xECE9F2, dashSize:3, gapSize:3.5, transparent:true, opacity:0.55})); this.trail.computeLineDistances(); this.scene.add(this.trail); }
  view(){ const v = (this.ex.views||[{yaw:0,pitch:8}])[this.o.view||0] || this.ex.views[0]; return {yaw: v.yaw + this.o.yawOff, pitch: Math.max(-5, Math.min(85, v.pitch + this.o.pitchOff))}; }
  placeCam(){ const {yaw, pitch} = this.view(); const y = yaw*D2R, p = pitch*D2R; const W = this.host.clientWidth || 360, H = this.host.clientHeight || 360;
    let dist; if(this.o.ortho){ const asp = W/H, h = this.radius*(this.o.zoom||0.62)*Math.max(1, 1/asp*0.75); Object.assign(this.cam, {left:-h*asp, right:h*asp, top:h, bottom:-h}); dist = this.radius*4; }
    else { this.cam.aspect = W/H; const fv = this.cam.fov*D2R/2; dist = this.radius / Math.sin(Math.min(fv, Math.atan(Math.tan(fv)*this.cam.aspect))) * 0.8; }
    const dir = [-Math.sin(y)*Math.cos(p), Math.sin(p), Math.cos(y)*Math.cos(p)]; const c = this.center;
    this.cam.position.set(...T3([c[0]+dir[0]*dist, c[1]+dir[1]*dist, c[2]+dir[2]*dist]));
    if(this.o.camLight){ const yl = y + (this.o.camLightSide || 0.6), pl = p + (this.o.camLightPitch || 0.55); const dl = [-Math.sin(yl)*Math.cos(pl), Math.sin(pl), Math.cos(yl)*Math.cos(pl)]; this.key.position.set(...T3([c[0]+dl[0]*300, c[1]+dl[1]*300, c[2]+dl[2]*300])); this.key.target.position.set(...T3(c)); this.key.target.updateMatrixWorld(); } this.cam.lookAt(...T3(c)); this.cam.updateProjectionMatrix(); this.scene.fog.near = dist + this.radius*0.6; this.scene.fog.far = dist + this.radius*5;
    const sz = this.r.getSize(new THREE.Vector2()); if(sz.x !== W || sz.y !== H) this.r.setSize(W, H); }
  render(t){ this.t = t; const P = this.c.at(t); if(this.o.breath != null) P.breath = this.o.breath; this.fill(this.parts, P, true);
    if(this.ticks){ const off = ((this.ex.scroll*t) % 40); this.ticks.position.x = -off; }
    this.placeCam(); this.r.render(this.scene, this.cam); }
  period(){ return this.c.T; }
  project(v){ const p = new THREE.Vector3(...T3(v)).project(this.cam); const W = this.host.clientWidth, H = this.host.clientHeight; return [(p.x+1)/2*W, (1-p.y)/2*H]; }
  drag(){ const el = this.r.domElement; let d = null; if(this.o.noDrag){ el.style.pointerEvents = 'none'; return; }
    el.addEventListener('pointerdown', e => { d = {x:e.clientX, y:e.clientY, yo:this.o.yawOff, po:this.o.pitchOff}; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if(!d) return; this.o.yawOff = d.yo + (e.clientX - d.x)*0.45; this.o.pitchOff = d.po + (e.clientY - d.y)*0.3; if(this.o.static) this.render(this.t); });
    el.addEventListener('pointerup', () => d = null); el.addEventListener('pointercancel', () => d = null);
    el.addEventListener('dblclick', () => { this.o.yawOff = 0; this.o.pitchOff = 0; if(this.o.static) this.render(this.t); }); }
  dispose(){ for(const p of (this.parts||[]).concat(this.ghostParts||[])) p.g.dispose(); this.r.dispose(); this.r.domElement.remove(); }
}
window.Fig3D = Fig3D;
