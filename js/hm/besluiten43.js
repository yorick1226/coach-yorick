/* V4.3 · jouw besluiten van 24 december 2026, alleen in het prototype. plan.json en de app zijn niet gewijzigd.
   B7a: de kuitbelastingsoefening gaat uit Enkel & kuit A en C en uit Onderhoud, drukke week. Kuitbelasting staat dan alleen in KUIT_NA.
   In productie hoort dezelfde wijziging via de coach in plan.json (routines.MOB_ENKEL_A en MOB_ENKEL_C); dat is integratiefase 6. */
(function(){
  const uit = {MOB_ENKEL_A:['calfslow'], MOB_ENKEL_C:['calfdrop']};   // tibialis raises blijft: klasse stabiliteit (jouw keuze, 24 dec)
  const P = window.PLAN_ROUT || {};
  for(const [id, ks] of Object.entries(uit)) if(P[id]) P[id] = Object.assign({}, P[id], {items: P[id].items.filter(x => !ks.includes(x.k)), b7:ks});
  const O = window.ROUTINES && window.ROUTINES.ONDH_DRUK;
  if(O){ O.items = O.items.filter(x => (x.ex || x.k) !== 'calfecc'); O.b7 = ['calfecc']; O.kort = 'ongeveer 3 minuten, 1–2× per week'; O.min = 3;
    O.volgorde = ['Enkel, dan heup. Alles staand, geen mat nodig.']; O.weg = ['Kuitbelasting zit in Kuit en achillespees, niet hier (besluit B7).']; }
  window.BESLUIT43 = {B1:'a', B2:'a', B3:'a', B4:'b', B5:'b', B6:'a', B7:'a', B8:'a', datum:'2026-12-24'};
})();
