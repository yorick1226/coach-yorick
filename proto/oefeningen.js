/* Prototype P1 — zes oefeningen. Poses zijn met de hand gezet en per frame gecontroleerd (zie checklist).
   Afstanden in cm. Wereld: x vooruit, y omhoog, z = linkerkant van de figuur. */
(function(){
'use strict';
const F = 7.5;   // hoogte enkel boven de vloer bij een platte voet

const EX = {};

/* 1. Ankle rock / knie-naar-muur — zijaanzicht, linkervoet voor */
EX.anklerock = {
  n: 'Ankle rocks (knie naar de muur)', soort: 'mobiliteit', gebied: 'Enkel en kuit',
  view: {yaw: 0, pitch: 4},
  props: [{t:'floor', r:[-110,80,-50,50]}, {t:'wall', x:42, z0:-40, z1:40, h:170}],
  acc: {Lkuit: 1, Lvoet: .35},
  track: 'Lknee', trackOff: [0, -12],
  kf: [
    {hold:.5, tr:1.4, p:{root:{p:[-20,88,0]}, sp:{lf:4},
      L:{leg:{ik:[12,F,10], pole:[1,0,0.1], fd:[1,0,0]}, arm:{ik:[40,118,22], pole:[-.3,-1,.6]}},
      R:{leg:{ik:[-58,13,-10], pole:[1,-.6,0], fd:[1,-.5,0]}, arm:{ik:[40,118,-22], pole:[-.3,-1,-.6]}}, acc:.15}},
    {hold:.7, tr:1.4, p:{root:{p:[1,76,0]}, sp:{lf:2},
      L:{leg:{ik:[12,F,10], pole:[1,0,0.1], fd:[1,0,0]}, arm:{ik:[40,112,22], pole:[-.3,-1,.6]}},
      R:{leg:{ik:[-58,13,-10], pole:[1,-.6,0], fd:[1,-.5,0]}, arm:{ik:[40,112,-22], pole:[-.3,-1,-.6]}}, acc:1}}
  ],
  tempo: 3.5,
  cue: 'Hiel plat, knie over de tweede teen naar de muur',
};

/* 2. World's greatest stretch — schuin van voren, linkervoet voor */
EX.wgs = {
  n: "World's greatest stretch", soort: 'mobiliteit', gebied: 'Heup, hamstring, borstwervelkolom',
  view: {yaw: -14, pitch: 22},
  props: [{t:'floor', r:[-120,90,-60,60]}],
  acc: {Rdij: 1, borst: .7, borstL: .7, Ldij: .45},
  track: 'Lhand', trackFrom: 2.6, trackTo: 4.1,
  kf: [
    {hold:.6, tr:1.3, p:{root:{p:[-18,48,0], pitch:-6}, sp:{lf:28, tf:30, nf:-10},
      L:{leg:{ik:[38,F,13], pole:[1,.3,.25], fd:[1,0,0]}, arm:{sf:62, sa:6, e:8}},
      R:{leg:{ik:[-82,12,-11], pole:[.3,-1,0], fd:[1,-.5,0]}, arm:{ik:[30,3,-2], pole:[-1,0,-.6], hd:[1,-.2,0]}}, acc:.3}},
    {hold:.7, tr:1.6, p:{root:{p:[-18,46,0], pitch:-6}, sp:{lf:34, tf:38, tb:-6, nf:-6},
      L:{leg:{ik:[38,F,13], pole:[1,.3,.3], fd:[1,0,0]}, arm:{sf:70, sa:-4, e:120}},
      R:{leg:{ik:[-82,12,-11], pole:[.3,-1,0], fd:[1,-.5,0]}, arm:{ik:[30,3,-2], pole:[-1,0,-.6], hd:[1,-.2,0]}}, acc:.8}},
    {hold:1.0, tr:1.6, p:{root:{p:[-18,47,0], pitch:-6}, sp:{lf:26, tf:24, lt:-12, tt:-58, nt:-35, nf:-4},
      L:{leg:{ik:[38,F,14], pole:[1,.3,.45], fd:[1,0,0]}, arm:{sf:8, sa:94, e:4}},
      R:{leg:{ik:[-82,12,-11], pole:[.3,-1,0], fd:[1,-.5,0]}, arm:{ik:[30,3,-2], pole:[-1,0,-.6], hd:[1,-.2,0]}}, acc:1}}
  ],
  tempo: 8,
  cue: 'Elleboog naar de enkel, dan arm open naar het plafond',
};

/* 3. 90/90 hip switches — van voren en iets van boven */
const s90 = {root:{p:[0,11,0], pitch:-8}, sp:{lf:-6, tf:4}};
const handsBack = {L:{arm:{ik:[-26,2,24], pole:[0,0,1], hd:[-.3,-1,0]}}, R:{arm:{ik:[-26,2,-24], pole:[0,0,-1], hd:[-.3,-1,0]}}};
const m90 = (o) => { const a = JSON.parse(JSON.stringify(s90)); a.L = Object.assign({}, handsBack.L, o.L); a.R = Object.assign({}, handsBack.R, o.R); if(o.sp) Object.assign(a.sp, o.sp); a.acc = o.acc; return a; };
EX.hip9090 = {
  n: '90/90 hip switches', soort: 'mobiliteit', gebied: 'Heup (rotatie)',
  view: {yaw: -90, pitch: 38},
  props: [{t:'floor', r:[-70,90,-90,90]}, {t:'mat', r:[-55,75,-75,75]}],
  acc: {Ldij: 1, Rdij: 1, pelvis: .6},
  track: 'Lknee', trackFrom: .6, trackTo: 2.6, trackOff: [0, -10],
  kf: [
    // knieën naar rechts: links voor (dij vooruit, scheen naar rechts), rechts achter (dij opzij, scheen naar achter)
    {hold:.6, tr:1.0, p: m90({sp:{lt:6, tt:4}, L:{leg:{ik:[42,5,-30], pole:[.6,-.4,.8], fd:[1,0,-.15]}}, R:{leg:{ik:[-34,5,-50], pole:[.2,-.4,-1], fd:[.1,0,-1]}}, acc:.6})},
    {hold:0, tr:1.0, p: m90({L:{leg:{ik:[36,F,24], pole:[0,1,.2], fd:[1,0,0]}}, R:{leg:{ik:[36,F,-24], pole:[0,1,-.2], fd:[1,0,0]}}, acc:.25})},
    {hold:.6, tr:1.0, p: m90({sp:{lt:-6, tt:-4}, R:{leg:{ik:[42,5,30], pole:[.6,-.4,-.8], fd:[1,0,.15]}}, L:{leg:{ik:[-34,5,50], pole:[.2,-.4,1], fd:[.1,0,1]}}, acc:.6})},
    {hold:0, tr:1.0, p: m90({L:{leg:{ik:[36,F,24], pole:[0,1,.2], fd:[1,0,0]}}, R:{leg:{ik:[36,F,-24], pole:[0,1,-.2], fd:[1,0,0]}}, acc:.25})}
  ],
  tempo: 4, perSide: false, repsPerCycle: 2,
  cue: 'Borst rechtop, knieën samen naar de andere kant',
};

/* 4. Open book — op de rechterzij, recht van boven (hoofd boven in beeld) */
const OBZ = -40;   // schouderhoogte langs het lichaam
const ob = (o) => ({root:{p:[0,22,0], roll:-90}, sp:Object.assign({lf:0, lb:-4, nf:0}, o.sp),
  L:{leg:{hf:88, ha:-2, k:95, af:-10}, arm:{ik:[o.h[0], o.h[1], OBZ], pole:[0,0,-1], hd:o.hd}},
  R:{leg:{hf:92, ha:2, k:95, af:-10}, arm:{ik:[50,5,OBZ+2], pole:[0,-.3,1], hd:[1,0,0]}}, acc:o.acc});
EX.openbook = {
  n: 'Open book', soort: 'mobiliteit', gebied: 'Borstwervelkolom en borst',
  view: {yaw: 0, pitch: 78},
  props: [{t:'floor', r:[-90,100,-110,70]}, {t:'mat', r:[-70,85,-95,55]}, {t:'box', r:[-13,15,-76,-50,9]}],
  acc: {borst: 1, borstL: 1, Lbov: .5},
  track: 'Lhand', trackFrom: .8, trackTo: 4.4, trackOff: [0,0],
  kf: [
    {hold:.8, tr:.9, p: ob({h:[50,14], hd:[1,0,0], sp:{tt:0, nt:0}, acc:.2})},
    {hold:0, tr:.9, p: ob({h:[37,71], hd:[.6,.8,0], sp:{tt:-25, lt:-6, nt:-12}, acc:.5})},
    {hold:0, tr:.9, p: ob({h:[0,86], hd:[0,1,0], sp:{tt:-50, lt:-10, nt:-30}, acc:.8})},
    {hold:0, tr:.9, p: ob({h:[-37,71], hd:[-.6,.8,0], sp:{tt:-72, lt:-14, nt:-45}, acc:1})},
    {hold:1.2, tr:2.2, p: ob({h:[-50,16], hd:[-1,0,0], sp:{tt:-88, lt:-16, nt:-55}, acc:1})}
  ],
  tempo: 6.5,
  cue: 'Knieën blijven op elkaar, kijk je hand na',
};

/* 5. A-skip — zijaanzicht, op de plaats */
const ask = (up, dn, o) => { const p = {root:{p:[0,97,0]}, sp:{lf:4, tf:2}, acc:o.acc}; p[up] = {leg:{hf:78, ha:2, k:96, af:14}}; p[dn] = {leg:{hf:-6, ha:2, k:4, af:4}};
  const fr = up === 'L' ? 'R' : 'L'; p[fr].arm = {sf:58, sa:8, e:88}; p[up].arm = {sf:-38, sa:8, e:82}; return p; };
const mid = {root:{p:[0,93,0]}, sp:{lf:4, tf:2}, L:{leg:{hf:16, ha:2, k:28, af:6}, arm:{sf:10, sa:8, e:85}}, R:{leg:{hf:16, ha:2, k:28, af:6}, arm:{sf:10, sa:8, e:85}}, acc:.5};
EX.askip = {
  n: 'A-skip', soort: 'activatie', gebied: 'Heupbuigers, kuit, coördinatie',
  view: {yaw: 0, pitch: 3},
  props: [{t:'floor', r:[-80,80,-40,40]}],
  ground: true,
  acc: {Ldij: .7, Rdij: .7, Lkuit: .6, Rkuit: .6},
  track: 'Ltoe', trackFrom: 0, trackTo: .3,
  kf: [
    {hold:.06, tr:.19, p: ask('L','R', {acc:1})},
    {hold:0, tr:.19, ez:'lin', p: mid},
    {hold:.06, tr:.19, p: ask('R','L', {acc:1})},
    {hold:0, tr:.19, ez:'lin', p: mid}
  ],
  tempo: .9, perSide: false,
  cue: 'Knie omhoog, voet actief terug onder de heup',
};

/* 6. Excentrische step-down — schuin van voren (kniestand zichtbaar) */
const sd = (o) => ({root:{p:o.p, pitch:o.pi||0}, sp:{lf:o.lf||0, tf:2},
  L:{leg:{ik:[0,20+F,10], pole:[1,0,.08], fd:[1,0,.06]}, arm:{sf:o.af||30, sa:14, e:20}},
  R:{leg:{ik:o.r, pole:[1,0,-.05], fd:o.rfd||[1,0,0]}, arm:{sf:o.af||30, sa:14, e:20}}, acc:o.acc});
EX.stepdown = {
  n: 'Excentrische step-down', soort: 'belastbaarheid', gebied: 'Quadriceps, bilspier, kniecontrole',
  view: {yaw: -78, pitch: 10},
  props: [{t:'floor', r:[-60,90,-60,60]}, {t:'box', r:[-24,22,-2,30,20]}],
  acc: {Ldij: 1, pelvis: .45},
  track: 'Lknee', trackFrom: .5, trackTo: 3.5, trackOff: [6, 0],
  kf: [
    {hold:.5, tr:3.0, p: sd({p:[-1,20+92,0], r:[22,30,-11], rfd:[1,-.15,0], af:20, acc:.3})},
    {hold:.4, tr:1.1, p: sd({p:[-12,20+70,0], pi:-6, lf:16, r:[36,F+1.5,-11], rfd:[1,.35,0], af:45, acc:1})}
  ],
  tempo: 5,
  cue: 'Drie tellen zakken, knie boven je tweede teen',
};


/* inhoud volgens de standaard (proef). bewijs: 'sterk' | 'beperkt' | 'praktijk' */
const I = {};
I.wgs = {
  doel: 'Heup, achterkant van het been en bovenrug in één beweging door hun bereik bewegen.',
  waarom: 'Lange klimmen en afdalingen en uren in fietshouding vragen heupstrekking en draaiing in je bovenrug. Dit neemt beide mee in je warming-up.',
  gebieden: ['heupbuiger achterste been', 'lies en hamstring voorste been', 'borstwervelkolom', 'schouder'],
  start: 'Grote uitvalspas, linkervoet voor. Rechterhand op de grond naast de binnenkant van je linkervoet.',
  stappen: ['Laat je linkerelleboog zakken naar de binnenkant van je linkervoet.', 'Draai borst en linkerarm open naar het plafond en kijk je hand na.', 'Hand terug naast de voet. Na de herhalingen wissel je van kant.'],
  adem: 'Uit bij het indraaien, in bij het opendraaien.',
  dosering: '4–5 per kant, rustig, ongeveer 8 s per herhaling', intensiteit: 'Rek voelbaar, 3–4 op 10. Geen pijn.',
  fouten: ['Draaien vanuit de onderrug in plaats van de bovenrug', 'Voorste knie valt naar binnen', 'Heup komt omhoog bij het opendraaien'],
  cues: ['Heup laag, borst open'], materiaal: 'Geen',
  makkelijker: 'Achterste knie op de grond, of steunhand op een verhoging', moeilijker: 'Na het opendraaien het voorste been strekken (hamstring), of 2 s pauze bovenin',
  wel: 'Warming-up voor lopen, berg, kracht en Hyrox.', niet: 'Niet als je liespijn hebt bij de uitvalspas. Kies dan de makkelijke variant of sla over.',
  veilig: 'Pijn boven de 3 op 10 of uitstralende pijn: stoppen.',
  bewijs: 'praktijk', bewijsTxt: 'Deze oefening is zelf niet apart onderzocht. Een actieve warming-up als geheel verbetert de prestatie (sterk bewijs, Fradkin 2010). Over blessurepreventie zegt dit niets.'
};
I.anklerock = { doel: 'Meer buiging in de enkel (knie voorbij de tenen met de hiel plat).', waarom: 'Bergop lopen en afdalen vragen veel enkelbuiging. Je knie-naar-muurtest meet precies dit.',
  stappen: ['Uitvalspas voor de muur, voorste voet een paar cm van de muur.', 'Knie naar voren over de tweede teen richting muur, hiel blijft plat.', 'Terug en herhalen. Gaat het makkelijk, zet je voet iets verder van de muur.'],
  adem: 'Rustig door, niet vasthouden.', fouten: ['Hiel komt los', 'Knie valt naar binnen'], makkelijker: 'Kleiner bereik', moeilijker: 'Met een gewicht op de knie (gewogen ankle rocks)', bewijs: 'praktijk', bewijsTxt: 'Praktijkoefening. De bijbehorende test (knie-naar-muur) is een gangbare meting.' };
I.askip = { doel: 'Heupbuigers en kuiten activeren, en het ritme van de loopbeweging oefenen.', waarom: 'Onderdeel van je warming-up voor kwaliteitssessies: actief opwarmen vlak voor snelheid.',
  stappen: ['Huppel op de plaats of over 20 m.', 'Knie omhoog tot heuphoogte, voet opgetrokken.', 'Voet actief terug onder je heup zetten, armen tegengesteld.'],
  adem: 'Vrij.', fouten: ['Achterover leunen', 'Platvoets landen'], makkelijker: 'Marcheren (zonder huppel)', moeilijker: 'B-skip (onderbeen uitzwaaien)', bewijs: 'praktijk', bewijsTxt: 'Gangbare loopscholing. Warming-up als geheel: sterk bewijs voor prestatie.' };
I.hip9090 = { doel: 'Interne en externe rotatie van beide heupen afwisselend gebruiken.', waarom: 'Op trailpaden en bij zijwaartse stappen draait je heup veel meer dan bij lopen op de weg.',
  stappen: ['Zit met beide knieën 90° gebogen, naar dezelfde kant.', 'Handen achter je, borst rechtop.', 'Draai beide knieën naar de andere kant zonder je handen te verplaatsen.'],
  adem: 'Uit tijdens het draaien.', fouten: ['Wegzakken in de onderrug', 'Met de handen meetrekken'], makkelijker: 'Handen verder naar achter, kleiner bereik', moeilijker: 'Zonder handen (90/90 met lift-off)', bewijs: 'praktijk', bewijsTxt: 'Praktijkoefening, niet apart onderzocht.' };
I.openbook = { doel: 'Draaiing in de bovenrug, terwijl je onderrug stil blijft.', waarom: 'Voor ademruimte bij zwemmen, je fietshouding en draaiende bewegingen bij Hyrox.',
  stappen: ['Lig op je zij, heupen en knieën 90° gebogen, armen gestrekt voor je.', 'Draai de bovenste arm in een boog naar de andere kant, kijk je hand na.', 'Knieën blijven op elkaar. Rustig terug.'],
  adem: 'Uit tijdens het opendraaien.', fouten: ['Knieën gaan uit elkaar (draaien vanuit de onderrug)', 'Arm forceren naar de grond'], makkelijker: 'Kussen onder het hoofd, kleiner bereik', moeilijker: '2 s pauze aan het eind, uitademen', bewijs: 'praktijk', bewijsTxt: 'Praktijkoefening, niet apart onderzocht.' };
I.stepdown = { doel: 'Gecontroleerd excentrisch zakken op één been, met de knie recht boven de voet.', waarom: 'Lange afdalingen (Mozart) belasten je quadriceps excentrisch. Dit oefent de controle in kleine doses.',
  stappen: ['Sta op één been op een trede, het andere been hangt voor de rand.', 'Zak in 3 tellen tot je hiel de grond raakt. Knie blijft boven je tweede teen.', 'Omhoog in 1 tel. Na de herhalingen wissel je van kant.'],
  adem: 'In bij het zakken, uit bij het omhoogkomen.', fouten: ['Knie valt naar binnen', 'Bekken zakt aan de vrije kant', 'Te snel zakken'], makkelijker: 'Lagere trede, steun met een hand', moeilijker: 'Hogere trede, of 5 tellen zakken', bewijs: 'praktijk',
  bewijsTxt: 'Praktijkoefening. Of dit spierschade bij afdalen vermindert, is voor deze dosering niet aangetoond. Dit is geen behandeling van knieklachten.', niet: 'Niet vlak voor een lange duurloop of kwaliteitssessie. Plannen in overleg met het krachtschema.' };
for(const k in I) EX[k].info = I[k];

/* proefroutine: Warming-up berg */
window.ROUTINE = { n: 'Warming-up berg (proef)', doel: 'Enkel, heup en bovenrug klaarmaken voor klimmen en afdalen.', items: [
  {ex:'anklerock', reps:10, side:true},
  {ex:'askip', sec:20, sets:2, rest:15, restTxt:'Wandel terug'},
  {ex:'wgs', reps:4, side:true},
  {ex:'hip9090', reps:8},
  {ex:'openbook', reps:5, side:true},
  {ex:'stepdown', reps:6, side:true}
]};

window.EXS = EX;
})();
