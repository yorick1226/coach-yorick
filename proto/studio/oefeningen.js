/* Studio-prototype v2 — bewegingen (negen oefeningen, eigen werk, geen externe bewegingsdata).
   Elke beweging is met de hand gezet en frame voor frame gecontroleerd; inhoudelijke validatie door een fysiotherapeut
   of trainer volgt nog (zie rapport). Afstanden in cm. Wereld: x vooruit, y omhoog, z = linkerkant van de figuur. */
(function(){
'use strict';
const {V} = RIG; const FA = 7;   // enkelhoogte bij een platte voet
const sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3-2*x);
const seg = (u, a, b) => sm((u - a)/(b - a));
const EX = {};

/* ---------- 1. Ankle rocks (knie naar de muur) ---------- */
EX.anklerock = { n:'Ankle rocks', n2:'Knie naar de muur', soort:'mobiliteit', gebied:'enkel en kuit', perSide:true, tempo:3.5,
  views:[{n:'Zijkant', yaw:0, pitch:6}, {n:'Schuin', yaw:-38, pitch:12}, {n:'Voorkant', yaw:-90, pitch:8}],
  props:[{t:'floor', x:[-110,75], z:[-45,45]}, {t:'wall', x:41, z:[-40,40], h:175}],
  acc:{'L:sol':1, 'L:kuit':0.55}, track:'Lknee', trackOff:[0,-11],
  breath:[[0.1,0.49,'uit'],[0.64,1,'in']],
  cue:'Hiel plat, knie over de tweede teen naar de muur',
  kf:[
    {hold:0.4, tr:1.5, p:{root:{p:[-16,86,0]}, sp:{lf:6}, aw:0.25,
      L:{leg:{ik:[12,FA,10], pole:[1,0,0.08], fd:[1,0,0.08]}, arm:{ik:[39,121,21], pole:[-0.4,-1,0.6], hd:[0.1,1,0]}},
      R:{leg:{ik:[-50,12,-10], pole:[1,-0.2,0], fd:[1,0,-0.03]}, arm:{ik:[39,121,-21], pole:[-0.4,-1,-0.6], hd:[0.1,1,0]}}}},
    {hold:0.6, tr:1.4, p:{root:{p:[5,79,0]}, sp:{lf:3}, aw:1,
      L:{leg:{ik:[12,FA,10], pole:[1,0,0.08], fd:[1,0,0.08]}, arm:{ik:[39,116,21], pole:[-0.4,-1,0.6], hd:[0.1,1,0]}},
      R:{leg:{ik:[-50,12,-10], pole:[1,-0.2,0], fd:[1,0,-0.03]}, arm:{ik:[39,116,-21], pole:[-0.4,-1,-0.6], hd:[0.1,1,0]}}}}
  ]};

/* ---------- 2. World's greatest stretch ---------- */
const wgsBase = (o) => RIG.deep(Object.assign({root:{p:[-12,50,0], pitch:-8},
  L:{leg:{ik:[40,FA,13], pole:[1,0.4,0.25], fd:[1,0,0.04]}},
  R:{leg:{ik:[-80,11,-12], pole:[0.2,-1,0], fd:[1,0,0]}, arm:{ik:[31,3.2,1], pole:[-1,0.2,-0.7], hd:[1,0,0.1], hn:[0,1,0]}}}, o));
function wgsK(sp, larm, aw){ const b = wgsBase({}); b.sp = sp; b.L.arm = larm; b.aw = aw; return b; }
EX.wgs = { n:"World's greatest stretch", soort:'mobiliteit', gebied:'heup, hamstring en bovenrug', perSide:true, tempo:8,
  views:[{n:'Schuin voor', yaw:-30, pitch:18}, {n:'Zijkant', yaw:0, pitch:10}, {n:'Van boven', yaw:-70, pitch:58}],
  props:[{t:'floor', x:[-120,90], z:[-60,60]}],
  acc:{'R:hfl':1, 'hfT_R':0.8, 'bovenrug':0.7, 'borst':0.45, 'L:add':0.35}, track:'Lhand', trackFrom:0.41, trackTo:0.64,
  breath:[[0.07,0.28,'uit'],[0.41,0.64,'in'],[0.78,1,'uit']], startKf:0, endKf:2,
  cue:'Elleboog naar de enkel, dan de arm open naar het plafond',
  kf:[
    {hold:0.5, tr:1.4, p: wgsK({lf:30, tf:26, nf:-12}, {sf:46, sa:4, e:14}, 0.5)},
    {hold:0.9, tr:1.6, p: wgsK({lf:38, tf:36, nf:-8}, {sf:78, sa:-10, e:112}, 0.75)},
    {hold:1.0, tr:1.5, p: wgsK({lf:24, tf:16, lt:-14, tt:-56, nt:-42, nf:-6}, {sf:6, sa:96, e:4}, 1)}
  ]};

/* ---------- 3. 90/90 hip switches — voeten blijven staan, alleen de knieën draaien ---------- */
// knie op de cirkel rond heup-enkel, zo ver mogelijk naar de kant maar nooit door de vloer
function kneeFor(H, A, side, psiWant){ const a = 44, b = 43; const d = V.sub(A, H), dl = V.len(d), dir = V.norm(d);
  const x0 = (dl*dl + a*a - b*b)/(2*dl), r = Math.sqrt(Math.max(1, a*a - x0*x0)), C = V.add(H, V.mul(dir, x0));
  const u1 = V.perp([0,1,0], dir) || [0,1,0], u2 = V.norm(V.cross(dir, u1)); const sg = V.dot(u2, side) > 0 ? 1 : -1;
  const at = ps => V.add(C, V.add(V.mul(u1, r*Math.cos(ps)), V.mul(u2, sg*r*Math.sin(ps))));
  let ps = psiWant; if(at(ps)[1] < 5.4){ let lo = 0, hi = ps; for(let i=0;i<22;i++){ const m = (lo+hi)/2; if(at(m)[1] < 5.4) hi = m; else lo = m; } ps = lo; }
  return {K: at(ps), pole: V.sub(at(ps), C), frac: Math.abs(ps)/1.9}; }
const AL = [30, 6.4, 33], AR = [30, 6.4, -33];
EX.hip9090 = { n:'90/90 hip switches', soort:'mobiliteit', gebied:'heup (draaiing)', perSide:false, tempo:4, repsPerCycle:2,
  views:[{n:'Voorkant', yaw:-90, pitch:30}, {n:'Schuin', yaw:-40, pitch:32}, {n:'Van boven', yaw:-90, pitch:72}],
  props:[{t:'floor', x:[-70,90], z:[-90,90]}, {t:'mat', x:[-55,75], z:[-75,75]}],
  acc:{bilL:0.8, bilR:0.8, 'L:add':0.45, 'R:add':0.45}, track:'Lknee', trackFrom:0.12, trackTo:0.42, trackOff:[0,-9],
  breath:[[0.12,0.42,'uit'],[0.62,0.92,'uit']], startU:0.04, endU:0.54,
  cue:'Voeten blijven staan, borst rechtop, knieën samen naar de andere kant',
  T:5.2,
  fn:(u) => { // w: −1 = knieën naar rechts, +1 = naar links
    const w = u < 0.5 ? -1 + 2*seg(u, 0.1, 0.42) : 1 - 2*seg(u, 0.6, 0.92);
    const yaw = 8*w, p = {root:{p:[0,10,0], yaw}, sp:{lt:10*w, tt:9*w, lb:-3*w, nt:4*w, lf:-4}, aw: Math.abs(w)};
    const J = RIG.solve(RIG.pose(p));
    const side = [0,0,w >= 0 ? 1 : -1], ps = Math.abs(w)*1.9;
    const kl = kneeFor(J.Lhip, AL, side, ps), kr = kneeFor(J.Rhip, AR, side, ps);
    const roll = (fr) => V.norm(V.add(V.mul([0,1,0], Math.cos(fr*1.15)), V.mul(side, Math.sin(fr*1.15))));
    p.L = {leg:{ik:AL, pole:kl.pole, fd:[1,0,0.12], fn:roll(kl.frac), free:true}, arm:{ik:[-27,3,23], pole:[0.3,0,1], hd:[-1,0,0.15], hn:[0,1,0]}};
    p.R = {leg:{ik:AR, pole:kr.pole, fd:[1,0,-0.12], fn:roll(kr.frac), free:true}, arm:{ik:[-27,3,-23], pole:[0.3,0,-1], hd:[-1,0,-0.15], hn:[0,1,0]}};
    return p; }};

/* ---------- 4. Open book — op de rechterzij, hoofd op een kussen, knieën op elkaar ---------- */
EX.openbook = { n:'Open book', soort:'mobiliteit', gebied:'bovenrug en borst', perSide:true, tempo:6.5,
  views:[{n:'Van voren', yaw:-90, pitch:26}, {n:'Van boven', yaw:-90, pitch:72}, {n:'Vanaf de voeten', yaw:-20, pitch:30}],
  props:[{t:'floor', x:[-60,100], z:[-100,80]}, {t:'mat', x:[-40,78], z:[-90,62]}, {t:'pillow', x:[-15,15], z:[-82,-48], h:15}],
  acc:{borst:1, bovenrug:0.6, schuin:0.45, 'L:delt':0.35}, track:'Lhand', trackFrom:0.1, trackTo:0.44,
  breath:[[0.1,0.44,'uit'],[0.58,0.92,'in']], startU:0.04, endU:0.5,
  cue:'Knieën blijven op elkaar, kijk je hand na',
  T:7,
  fn:(u) => { const f = u < 0.5 ? seg(u, 0.1, 0.44) : 1 - seg(u, 0.58, 0.92);
    const phi = -28 + 226*f; // hoek van de bovenste arm rond de schouder (0 = recht vooruit)
    const p = {root:{p:[0,23.5,0], roll:-90}, sp:{tt:-62*f, lt:-6*f, nt:-48*f, nf:-4}, aw: 0.2 + 0.8*f,
      L:{leg:{ik:[41,17,45], pole:[1,0,-0.3], fd:[1,0,0.15], fn:[0,0,-1], free:true}},
      R:{leg:{ik:[43,6.6,45], pole:[1,0,-0.3], fd:[1,0,0.15], fn:[0,0,-1], free:true}, arm:{ik:[50,4.4,-40], pole:[0,-1,0.3], hd:[1,0,0], hn:[0,1,0]}}};
    const J = RIG.solve(RIG.pose(p)); const S = J.Lsh; const a = phi*Math.PI/180;
    const tgt = [S[0] + 50*Math.cos(a), Math.max(4, S[1] + 50*Math.sin(a)), S[2] - 1];
    p.L.arm = {ik:tgt, pole:[0,0,1], hd:V.norm(V.sub(tgt, S))};
    return p; }};

/* ---------- 5. A-skip — loopt vooruit (de vloer schuift), standvoet staat echt stil op de grond ---------- */
const SW = [[0.5,-18,11.5],[0.58,-13,24],[0.66,4,40],[0.75,19,48],[0.84,22,40],[0.93,14,22],[1.0,6,11.5]];
function swing(ps){ let i = 0; while(i < SW.length-2 && SW[i+1][0] < ps) i++; const a = SW[Math.max(0,i-1)], b = SW[i], c = SW[i+1], d = SW[Math.min(SW.length-1,i+2)];
  const f = (ps - b[0])/(c[0]-b[0]); const o = []; for(const k of [1,2]){ const m1 = (c[k]-a[k])/2, m2 = (d[k]-b[k])/2, f2 = f*f, f3 = f2*f; o.push((2*f3-3*f2+1)*b[k] + (f3-2*f2+f)*m1 + (-2*f3+3*f2)*c[k] + (f3-f2)*m2); } return o; }
function askLeg(ps, z){ let x, y, beta;
  if(ps < 0.5){ x = 6 - 48*ps; const h = ps > 0.16 && ps < 0.3 ? Math.sin(Math.PI*(ps-0.16)/0.14) : 0; y = 11.5 + 2.6*h; beta = -24; }
  else { [x, y] = swing(ps); beta = ps < 0.56 ? -30 : ps < 0.94 ? 10 : -18; }
  const b = beta*Math.PI/180; return {ik:[x, y, z], pole:[1,0,0], fd:[Math.cos(b), Math.sin(b), 0]}; }
EX.askip = { n:'A-skip', soort:'activatie', gebied:'heupbuigers, kuit, coördinatie', perSide:false, tempo:1, timed:true,
  views:[{n:'Zijkant', yaw:0, pitch:6}, {n:'Schuin', yaw:-35, pitch:8}, {n:'Voorkant', yaw:-90, pitch:5}],
  props:[{t:'floor', x:[-130,130], z:[-50,50]}], scroll:48,
  acc:{'L:hfl':0.7, 'R:hfl':0.7, 'L:kuit':0.5, 'R:kuit':0.5}, startU:0.75, endU:0.25,
  cue:'Knie omhoog, voet onder de heup terug naar de grond, kort en veerkrachtig',
  T:1.0,
  fn:(u) => { const pl = u, pr = (u + 0.5) % 1; const hop = ps => ps > 0.16 && ps < 0.3 ? Math.sin(Math.PI*(ps-0.16)/0.14) : 0;
    const y = 90.5 + 2.2*Math.max(hop(pl), hop(pr)) - 0.8*Math.cos(4*Math.PI*u);
    const arm = ph => ({sf: 12 + 48*Math.cos(2*Math.PI*ph), sa:8, e: 82 + 8*Math.sin(2*Math.PI*ph)});
    return {root:{p:[0, y, 0]}, sp:{lf:4, tt:4*Math.sin(2*Math.PI*u)}, aw:0.7,
      L:{leg: askLeg(pl, 10), arm: arm(u - 0.25)}, R:{leg: askLeg(pr, -10), arm: arm(u - 0.75)}}; }};

/* ---------- 6. Excentrische step-down ---------- */
EX.stepdown = { n:'Excentrische step-down', soort:'belastbaarheid', gebied:'quadriceps, bil en kniecontrole', perSide:true, tempo:5,
  views:[{n:'Schuin voor', yaw:-55, pitch:10}, {n:'Voorkant', yaw:-90, pitch:6}, {n:'Zijkant', yaw:0, pitch:6}],
  props:[{t:'floor', x:[-80,90], z:[-60,60]}, {t:'box', x:[-17,17], z:[-2,24], h:18}],
  acc:{'L:quad':1, bilL:0.6}, track:'Lknee', trackOff:[0,-8], breath:[[0.1,0.7,'in'],[0.75,0.99,'uit']],
  cue:'Drie tellen zakken, knie boven je tweede teen, alleen even tikken',
  kf:[
    {hold:0.5, tr:3.0, p:{root:{p:[-2,112,0]}, sp:{lf:4}, aw:0.2,
      L:{leg:{ik:[0,25,10], pole:[1,0,-0.05], fd:[1,0,0], floor:18}, arm:{sf:22, sa:10, e:18}},
      R:{leg:{ik:[18,36,-10], pole:[1,0,0], fd:[1,0.15,0]}, arm:{sf:22, sa:10, e:18}}}},
    {hold:0.25, tr:1.2, p:{root:{p:[-9,88,0]}, sp:{lf:16}, aw:1,
      L:{leg:{ik:[0,25,10], pole:[1,0,-0.05], fd:[1,0,0], floor:18}, arm:{sf:48, sa:8, e:22}},
      R:{leg:{ik:[23,8.5,-10], pole:[1,0,0], fd:[0.96,0.28,0]}, arm:{sf:48, sa:8, e:22}}}}
  ]};

/* ---------- 7. Couch stretch — vasthouden met ademritme (4 s in, 6 s uit) ---------- */
EX.couch = { n:'Couch stretch', soort:'flexibiliteit', gebied:'heupbuiger en quadriceps (achterste been)', perSide:true, hold:true, tempo:10,
  views:[{n:'Zijkant', yaw:180, pitch:6}, {n:'Schuin', yaw:140, pitch:14}, {n:'Andere kant', yaw:0, pitch:6}],
  props:[{t:'floor', x:[-60,70], z:[-50,50]}, {t:'wall', x:-53, z:[-45,45], h:120}, {t:'mat', x:[-52,50], z:[-35,35]}, {t:'pillow', x:[-52,-34], z:[-20,-1], h:3}],
  acc:{'R:hfl':1, 'hfT_R':0.85, 'R:quad':0.65}, breath:'ritme',
  cue:'Bil aanspannen, bekken iets kantelen, borst rechtop',
  T:10,
  fn:(u) => { const inh = u < 0.4 ? sm(u/0.4) : 1 - sm((u-0.4)/0.6); const exh = 1 - inh;
    return {root:{p:[-29 + 1.6*exh, 47.6, 0], pitch: 5*exh}, sp:{lf: -2 + 5*exh*0.8, tf:-1, nf:2}, breath: inh, aw: 0.55 + 0.45*exh,
      L:{leg:{ik:[22,FA,12], pole:[1,0.2,0.1], fd:[1,0,0.05]}, arm:{ik:[15,55,17], pole:[0,-0.5,1], hd:[1,-0.4,0]}},
      R:{leg:{ik:[-48,49,-10], pole:[-0.2,-1,0], fd:[0.08,1,0], fn:[-1,0,0], free:true}, arm:{ik:[15,55,6], pole:[0,-0.5,-1], hd:[1,-0.4,0]}}}; }};

/* ---------- 8. Dead bug ---------- */
const db = (ra, la, rl, ll, aw) => ({root:{p:[0,10.8,0], pitch:90}, sp:{lf:-3}, aw,
  L:{leg:ll, arm:la}, R:{leg:rl, arm:ra}});
const legT = {hf:90, ha:4, k:90, af:-5}, legX = {hf:14, ha:3, k:4, af:8}, armU = {sf:90, sa:6, e:4}, armX = {sf:168, sa:6, e:6};
EX.deadbug = { n:'Dead bug', soort:'activatie', gebied:'buikspieren en romp', perSide:false, tempo:4, repsPerCycle:2,
  views:[{n:'Zijkant', yaw:0, pitch:18}, {n:'Schuin', yaw:-35, pitch:34}, {n:'Van boven', yaw:-90, pitch:70}],
  props:[{t:'floor', x:[-110,100], z:[-50,50]}, {t:'mat', x:[-95,85], z:[-35,35]}],
  acc:{buik:1, schuin:0.6}, track:'Lank', breath:[[0.08,0.4,'uit'],[0.58,0.9,'uit']], startKf:0, endKf:1,
  cue:'Onderrug blijft op de mat, uitademen terwijl je uitstrekt',
  kf:[
    {hold:0.5, tr:1.5, p: db(armU, armU, legT, legT, 0.45)},
    {hold:0.5, tr:1.5, p: db(armX, armU, legT, legX, 1)},
    {hold:0.5, tr:1.5, p: db(armU, armU, legT, legT, 0.45)},
    {hold:0.5, tr:1.5, p: db(armU, armX, legX, legT, 1)}
  ]};

/* ---------- 9. Excentrische kuitheffing op een trede (één been zakken) ---------- */
function ankleFromBall(ball, beta){ const b = beta*Math.PI/180, fd = [Math.cos(b), Math.sin(b), 0], fn = [-Math.sin(b), Math.cos(b), 0];
  return {A: V.add(ball, V.add(V.mul(fd, -13), V.mul(fn, 7))), fd, fn}; }
function calfK(beta, aw, hold, tr){ const f = ankleFromBall([6,18,10], beta); const A = f.A;
  return {hold, tr, p:{root:{p:[A[0]-2.5, A[1]+86.5, 0]}, sp:{lf:2}, aw,
    L:{leg:{ik:A, pole:[1,0,0.05], fd:f.fd, fn:f.fn, free:true}, arm:{sf:10, sa:8, e:16}},
    R:{leg:{hf:6, ha:2, k:78, af:-20}, arm:{ik:[44,118,-20], pole:[-0.3,-1,-0.6], hd:[0.1,1,0]}}}}; }
EX.calfecc = { n:'Excentrische kuitheffing', soort:'belastbaarheid', gebied:'kuit en achillespees', perSide:true, tempo:5,
  views:[{n:'Zijkant', yaw:0, pitch:4}, {n:'Schuin', yaw:-40, pitch:8}, {n:'Achterkant', yaw:90, pitch:6}],
  props:[{t:'floor', x:[-70,70], z:[-50,50]}, {t:'box', x:[0,32], z:[-30,30], h:18}, {t:'wall', x:46, z:[-45,45], h:170}],
  acc:{'L:kuit':1, 'L:sol':0.8}, track:'Lheel', breath:[[0.1,0.7,'uit'],[0.78,0.98,'in']],
  cue:'Drie tellen zakken, hiel onder de trede, op twee benen weer omhoog',
  kf:[calfK(-34, 0.35, 0.6, 3.0), calfK(18, 1, 0.4, 1.0)] };

/* ---------- inhoud per oefening (kort; volledig voor de wgs) ---------- */
const I = {
  anklerock:{doel:'Enkel buigen met de knie naar voren (dorsaalflexie), belast en gecontroleerd.', waarom:'Klimmen, afdalen en diepe squats vragen een enkel die ver kan buigen.', stappen:['Stap voor de muur, voorste hiel plat.','Breng je knie over de tweede teen naar de muur.','Terug tot net voor de rek wegvalt.'], adem:'Uit bij het naar voren gaan.', fouten:['Hiel komt los','Knie valt naar binnen'], dosering:'10–15× per kant', bewijs:'beperkt', bewijsTxt:'Mobiliteit van de enkel verbetert met herhaald bewegen; een effect op blessures is voor deze oefening niet aangetoond.'},
  wgs:{doel:'Heup, achterkant van het been en bovenrug in één beweging door hun bereik bewegen.', waarom:'Klimmen, afdalen en uren fietshouding vragen heupstrekking en draaiing in je bovenrug.', start:'Grote uitvalspas, linkervoet voor. Rechterhand op de grond naast de binnenkant van je linkervoet. Achterste knie net boven de grond (makkelijker: op de grond).', stappen:['Laat je linkerelleboog zakken naar de binnenkant van je linkervoet.','Draai borst en linkerarm open naar het plafond en kijk je hand na.','Hand terug naast de voet. Na de herhalingen wissel je van kant.'], adem:'Uit bij het indraaien, in bij het opendraaien.', dosering:'4–5 per kant, rustig, ongeveer 8 s per herhaling', intensiteit:'Rek voelbaar, 3–4 op 10. Geen pijn.', fouten:['Draaien vanuit de onderrug in plaats van de bovenrug','Voorste knie valt naar binnen','Heup zakt of komt omhoog bij het opendraaien'], materiaal:'Geen', makkelijker:'Achterste knie op de grond, of steunhand op een verhoging', moeilijker:'Na het opendraaien het voorste been strekken (hamstring), of 2 s pauze bovenin', wel:'Warming-up voor lopen, berg, kracht en Hyrox.', niet:'Niet als je liespijn hebt bij de uitvalspas. Kies dan de 90/90 of de open book.', veilig:'Stop bij pijn of tintelingen. Een rekgevoel is normaal.', bewijs:'praktijk', bewijsTxt:'Dynamisch rekken in een warming-up beïnvloedt prestaties niet negatief (Behm e.a. 2016). Voor deze specifieke combinatie bestaan geen studies; de keuze is praktijk.'},
  hip9090:{doel:'Heupdraaiing naar binnen en buiten, beide kanten om de beurt.', waarom:'Draaiing in de heup ontbreekt vaak bij lopers en fietsers.', stappen:['Zit met je voeten breder dan je heupen, handen achter je.','Laat beide knieën naar één kant zakken, voeten blijven staan.','Via knieën omhoog naar de andere kant.'], adem:'Uit bij het zakken.', fouten:['Voeten schuiven mee','Achterover hangen'], dosering:'8–10 wissels', bewijs:'praktijk', bewijsTxt:'Geen specifieke studies; praktijk uit mobiliteitstraining.'},
  openbook:{doel:'Draaiing van de bovenrug met een stil bekken.', waarom:'Rotatie in de bovenrug spaart je onderrug bij draaien en dragen.', stappen:['Lig op je zij, hoofd op een kussen, heupen en knieën 90°, knieën op elkaar.','Draai je bovenste arm in een boog over je heen naar de andere kant.','Kijk je hand na; knieën blijven liggen. Terug in dezelfde boog.'], adem:'Uit bij het opendraaien, in bij het terugkomen.', fouten:['Knieën komen los','Draaien vanuit de onderrug'], dosering:'5–8 per kant', bewijs:'praktijk', bewijsTxt:'Geen studies naar deze oefening als zodanig.'},
  askip:{doel:'Coördinatie, kniehef en een actieve voetlanding onder de heup.', waarom:'Loopscholing maakt je klaar voor snel en technisch lopen en afdalen.', stappen:['Huppel op de plaats of rustig vooruit.','Knie omhoog tot ongeveer heuphoogte, voet opgetrokken.','Voet actief terug naar de grond, onder je heup.'], adem:'Vrij.', fouten:['Achterover leunen','Landen ver voor je lichaam'], dosering:'2 × 20 m', bewijs:'praktijk', bewijsTxt:'Loopscholing in een warming-up is gangbaar; het effect op prestaties of blessures is voor deze drill niet afzonderlijk aangetoond.'},
  stepdown:{doel:'Afremmen met het bovenbeen (excentrisch) met de knie in lijn.', waarom:'Afdalen vraagt vooral excentrische kracht van je quadriceps.', stappen:['Sta op een trede op één been.','Zak in drie tellen, tik met de hiel van je andere been de grond.','Kom in één tel terug.'], adem:'In bij het zakken, uit bij het omhoogkomen.', fouten:['Knie valt naar binnen','Op de grond leunen'], dosering:'6–8 per kant', bewijs:'beperkt', bewijsTxt:'Een eerdere excentrische belasting vermindert spierschade bij een latere vergelijkbare belasting (repeated bout effect). Hoe groot dat effect is na een korte warming-up, is niet bekend.'},
  couch:{doel:'Statisch rekken van heupbuiger en quadriceps van het achterste been.', waarom:'Lang zitten en fietsen houden de heup in buiging.', stappen:['Achterste knie op een kussen tegen de muur, wreef tegen de muur.','Voorste voet plat, romp rechtop.','Span je bil aan en kantel je bekken iets; volg het ademritme.'], adem:'4 s in, 6 s uit.', fouten:['Holle onderrug','Romp naar voren'], dosering:'30–45 s per kant', bewijs:'beperkt', bewijsTxt:'Statisch rekken vergroot de beweeglijkheid bij herhaald oefenen over weken; voor directe prestatie of blessurepreventie is het bewijs zwak.'},
  deadbug:{doel:'De romp stil houden terwijl armen en benen bewegen.', waarom:'Rompcontrole helpt bij dragen, lopen en tillen.', stappen:['Lig op je rug, armen omhoog, heupen en knieën 90°.','Strek tegelijk een arm boven je hoofd en het andere been tot net boven de grond.','Terug en wissel.'], adem:'Uit terwijl je uitstrekt.', fouten:['Holle onderrug','Te snel'], dosering:'6–8 per kant', bewijs:'praktijk', bewijsTxt:'Gangbare oefening voor rompcontrole; geen vergelijkend bewijs voor deze variant.'},
  calfecc:{doel:'Kuit en achillespees excentrisch belasten.', waarom:'Klimmen, afdalen en hardlopen belasten de achillespees zwaar.', stappen:['Sta met de bal van je voet op de rand van een trede.','Zak in drie tellen met je hiel onder de trede.','Op twee benen omhoog.'], adem:'Uit bij het zakken.', fouten:['Knie op slot','Snel laten vallen'], dosering:'8–12 per kant', bewijs:'beperkt', bewijsTxt:'Excentrische kuitoefeningen worden veel gebruikt bij peesklachten; als preventie is het bewijs beperkt. Bij klachten: laten beoordelen.'}
};
for(const k in EX) EX[k].info = I[k];

/* ---------- routines (voorbeelden van verschillende soorten) ---------- */
const ROUTINES = {
  WU_BERG2:{n:'Warming-up berg', kort:'Voor een bergtocht of trailrun met veel hoogtemeters', min:7, moment:'vooraf', soort:'warming-up',
    waarom:'Veel klimmen en dalen: eerst de enkel en de heup door hun bereik, dan de quadriceps één keer laag gedoseerd excentrisch, en als laatste (alleen bij een trailrun) loopscholing. Alles staand, dus ook bij de auto of het hek te doen.',
    volgorde:['Enkel eerst: de grootste beperking bij klimmen, en het vraagt geen opwarming.','World\'s greatest stretch: heup, hamstring en bovenrug in één beweging.','Step-down: één lage set, zodat je bovenbenen de afdaling al even "kennen". Geen vermoeiing.','A-skip het laatst, omdat de intensiteit hier het hoogst is. Bij een wandeltocht weglaten.'],
    weg:['90/90 en open book uit de proefversie: zitten en liggen op een parkeerplaats is onpraktisch, en ze voegen voor een tocht weinig toe.','De echte warming-up blijft de eerste 10–15 minuten rustig omhoog lopen.'],
    items:[{ex:'anklerock', reps:10, side:true}, {ex:'wgs', reps:4, side:true}, {ex:'stepdown', reps:6, side:true}, {ex:'askip', sec:20, sets:2, rest:15, restTxt:'Wandel terug', opt:'alleen bij een trailrun'}]},
  NA_DUUR:{n:'Na de duurloop', kort:'Rustig afbouwen na een lange of zware duurloop', min:6, moment:'na', soort:'herstel',
    waarom:'Na een lange loop: rustig bewegen en ademen. Dit is comfort, geen hersteltechniek: een effect van rekken op herstel is niet aangetoond. Geen zware rek op vermoeide spieren.',
    items:[{ex:'couch', sec:40, side:true}, {ex:'openbook', reps:5, side:true}, {ex:'hip9090', reps:6}]},
  KRACHT_ON:{n:'Voor kracht onderlichaam', kort:'Klaarmaken voor squats, lunges en deadlifts', min:6, moment:'vooraf', soort:'activatie',
    waarom:'Enkel en heup door hun bereik voor squats en lunges, dan de romp aanzetten. De echte voorbereiding blijven je opwarmsets met de stang.',
    volgorde:['Enkel en heup openen eerst (diepte bij squats en lunges).','Dead bug als laatste, vlak voor de eerste set: romp aan.','Geen excentrisch kuitwerk vooraf: dat vermoeit kuiten die je bij squats nodig hebt. Doe dat na de training.'],
    items:[{ex:'anklerock', reps:8, side:true}, {ex:'wgs', reps:3, side:true}, {ex:'deadbug', reps:8}]},
  KUIT_NA:{n:'Kuit en achillespees', kort:'Belastbaarheid opbouwen, na een rustige training of los', min:5, moment:'na', soort:'belastbaarheid',
    waarom:'Achillespees en kuit dragen bij klimmen en hardlopen veel belasting. Langzaam excentrisch werk is de enige oefening hier die echt belastbaarheid opbouwt; daarom niet vlak voor een training.',
    volgorde:['Eerst enkelbereik, zodat je de volle hielval haalt.','Dan excentrisch, rustig, 3 tellen omlaag.'],
    weg:['Niet op de dag voor een lange duurloop of bergtocht als je kuiten al pijnlijk zijn.'],
    items:[{ex:'anklerock', reps:8, side:true}, {ex:'calfecc', reps:10, side:true, sets:2, rest:45}]},
  AVOND:{n:'Avond, 5 minuten', kort:'Rustig na een zittende dag', min:5, moment:'los', soort:'mobiliteit',
    waarom:'Lang gezeten: heup strekken en bovenrug draaien, met rustig ademen.',
    items:[{ex:'openbook', reps:5, side:true}, {ex:'couch', sec:40, side:true}]}
};

window.EXS = EX; window.ROUTINES = ROUTINES;
})();
