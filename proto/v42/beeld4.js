/* V4.1 · één animatielogica voor de hele module.
   Speler, oefenkaart, miniaturen en de losse speler vragen hier welk beeld een oefening krijgt en waarom.
   Volgorde: video (als die bestaat en laadt) → 2D-figuur → lichaamskaart. Een terugval heeft altijd een reden.
   Laadt vóór speler3.js; leest V3, LIB, EXS en VID4 pas op het moment van vragen, dus de laadvolgorde van data3.js maakt niet uit. */
(function(){
'use strict';
const anim = () => (window.V3 && window.V3.ANIM3) || window.ANIM || {};
const lib = () => (window.LIB || []).concat((window.V3 && window.V3.NIEUW) || []);
let voorkeur = 'video';
const B = {
  /* de ene oefeningcode, ongeacht of een routine k (bibliotheek) of ex (animatie) gebruikt */
  sleutel(it){ if(!it) return null; if(it.k) return it.k; if(!it.ex) return null; const A = anim(); return Object.keys(A).find(c => A[c] === it.ex) || it.ex; },
  exId(k, it){ const e = (it && it.ex) || anim()[k] || (window.EXS && window.EXS[k] ? k : null); return e && window.EXS && window.EXS[e] ? e : null; },
  video(k){ return (window.VID4 && k && window.VID4[k]) || null; },
  oefening(k){ return lib().find(x => x.k === k) || null; },
  voorkeur(v){ if(v) voorkeur = v; return voorkeur; },
  /* keuze voor één oefening. st: {vidFail:{k:true}, f3Fail:bool} */
  kies(k, pref, st){ st = st || {}; pref = pref || voorkeur; const v = B.video(k), e = B.exId(k);
    const terug = (soort, reden, ernst) => ({soort, reden, ernst, video:null, exId:e});
    if(pref === 'video'){
      if(v && !(st.vidFail || {})[k]) return {soort:'video', reden:null, video:v, exId:e};
      if(v) return terug(e ? '2d' : 'kaart', 'De video laadt niet (geen verbinding of het bestand ontbreekt). Je ziet '+(e ? 'de 2D-figuur' : 'de lichaamskaart')+'.', 'fout');
      return terug(e ? '2d' : 'kaart', e ? 'Nog geen video voor deze oefening' : 'Nog geen animatie voor deze oefening', 'info'); }
    if(pref === '3d'){ if(!e) return terug('kaart', 'Nog geen animatie voor deze oefening', 'info');
      if(st.f3Fail) return terug('2d', '3D werkt hier niet. Je ziet hetzelfde beeld in 2D.', 'fout'); return {soort:'3d', reden:null, exId:e}; }
    if(!e) return terug('kaart', 'Nog geen animatie voor deze oefening', 'info');
    return {soort:'2d', reden:null, exId:e}; },
  /* één losse oefening als routine: overal dezelfde opbouw (app, losse speler) */
  losRt(k){ const l = B.oefening(k) || {}; const e = B.exId(k); const ex = e && window.EXS[e];
    return {id:'EX_'+k, n:l.n || (ex && ex.n) || k, items:[ex && !ex.timed && !ex.hold ? {k, reps:8, side: !!ex.perSide} : {k, sec: l.sec || 40, side: !!(ex && ex.perSide)}]}; }
};
/* omgeving: wat de oefening nodig heeft en wat het goedgekeurde alternatief is (voorstel V4.1, zie ROUTINES-V41.md) */
B.omgeving = function(k, omg){ const T = window.RT41; if(!T || !k || !omg) return null; const ms = T.ex[k] || T.ex[T.alias[k]] || []; const out = [];
  ms.forEach(m => { const v = T.alt[m] && T.alt[m][omg]; if(!v || /^ja$/.test(v)) return; out.push({m, naam: T.matn[m] || m, alt: v.replace(/^ja \((.*)\)$/, '$1'), weg: /^nee/.test(v)}); });
  return out.length ? out : null; };
/* één zin voor scherm én spraak: "Muur of vaste steun: boom, hek of auto." of "Weerstandsband: niet bij de hand, sla deze over." */
B.omgZin = function(a){ return a.map(x => { const n = x.naam.charAt(0).toUpperCase() + x.naam.slice(1); return x.weg ? n + ': ' + (x.alt.replace(/^nee: ?/, '') || 'overslaan') + '.' : n + ': ' + x.alt + '.'; }).join(' '); };
window.BEELD = B;
})();
