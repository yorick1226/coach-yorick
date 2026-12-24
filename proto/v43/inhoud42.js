/* V4.2 · inhoudelijke correcties bovenop studio/oefeningen.js en catalogus4.js (alleen in het prototype; plan.json en de app zijn niet gewijzigd).
   1. Warming-up berg: de routine heette 'alles staand', maar de world's greatest stretch vraagt een hand en de achterste voet op de grond.
      Voorstel: een staande uitvalspas met rotatie (nieuwe code 'lungerot', nooit eerder gebruikt). Op een droge, vlakke plek kan de WGS blijven. */
(function(){
  const nieuw = {k:'lungerot', n:'Staande uitvalspas met rotatie', g:['heupbuigers','bovenrug'], pat:'rotatie', soort:'mobiliteit', niv:1, mat:'geen', sec:40, mom:['vooraf'], sport:['trail','berg'], bew:'praktijk', nieuw42:true,
    waarom:'Dezelfde heupstrekking en rotatie van de bovenrug als de world\'s greatest stretch, maar zonder handen of knie op de grond: bruikbaar op een nat of rotsig pad.',
    how:['Grote stap naar voren, achterste knie net boven de grond of iets hoger, romp rechtop.','Handen in elkaar voor je borst. Draai je borstkas rustig naar de kant van je voorste been en kijk mee.','Terug naar het midden en de achterste heup iets naar voren duwen. Na de herhalingen de andere kant.']};
  if(window.LIB_NIEUW && !window.LIB_NIEUW.some(x => x.k === 'lungerot')) window.LIB_NIEUW.push(nieuw);
  const R = window.ROUTINES && window.ROUTINES.WU_BERG2;
  if(R){ R.items = R.items.map(it => it.ex === 'wgs' ? {k:'lungerot', reps:4, side:true} : it);
    R.waarom = 'Veel klimmen en dalen: eerst de enkel en de heup door hun bereik, dan de quadriceps één keer laag gedoseerd excentrisch, en als laatste (alleen bij een trailrun) loopscholing. Alles staand, dus ook bij de auto, het hek of op een nat pad te doen.';
    R.volgorde = R.volgorde.map(t => /greatest/.test(t) ? 'Staande uitvalspas met rotatie: heup en bovenrug, zonder op de grond te steunen. Op een droge, vlakke plek mag de world\'s greatest stretch in de plaats.' : t); }
  const C = window.CAT4 && window.CAT4.rt.WU_BERG2; if(C){ C.waarom = R ? R.waarom : C.waarom; }
})();
/* 2. Onderhoudsroutines V4.2 (voorstel, nieuwe codes ONDH_*, nooit eerder gebruikt). Onderhouden = het bereik en de belastbaarheid
   vasthouden die je al hebt, met zo weinig mogelijk tijd en zonder extra vermoeidheid voor de training die telt. */
(function(){
  if(!window.ROUTINES) return;
  const O = {
    ONDH_RUST:{n:'Onderhoud, rustige week', kort:'ongeveer 11 minuten, 2× per week', min:11, moment:'los', soort:'onderhoud', voorstel42:true,
      waarom:'In een week met ruimte: enkel, kuit, heup en romp één keer goed door hun bereik, plus de kuitoefening die belastbaarheid vasthoudt. Twee keer per week is genoeg om te behouden wat je hebt; meer is opbouwen, en dat hoort in de basisfase.',
      volgorde:['Eerst enkel en heup in beweging.','Dan de kuit onder belasting, rustig.','Als laatste romp: side plank en bird dog, kort.'],
      weg:['Niet op de dag vóór een kwaliteitstraining of een lange bergloop als je kuiten al moe zijn: dan alleen de eerste drie oefeningen.'],
      items:[{ex:'anklerock', reps:10, side:true}, {k:'hfreach', sec:30, side:true}, {ex:'wgs', reps:4, side:true}, {ex:'calfecc', reps:10, side:true, sets:2, rest:45}, {k:'sideplank', sec:10, side:true, sets:3, rest:10}, {k:'birddog', reps:6, side:true}]},
    ONDH_DRUK:{n:'Onderhoud, drukke week', kort:'ongeveer 4 minuten, 1–2× per week', min:4, moment:'los', soort:'onderhoud', voorstel42:true,
      waarom:'Als de week vol zit met training, werk of reizen: alleen wat het meest bijdraagt aan klimmen en dalen. De rest mag een week wachten zonder dat je iets verliest.',
      volgorde:['Enkel, dan kuit, dan heup. Alles staand, geen mat nodig.'],
      weg:['Sla hem over als je die week al twee keer kuit en achillespees deed.'],
      items:[{ex:'anklerock', reps:10, side:true}, {ex:'calfecc', reps:10, side:true}, {k:'lungerot', reps:4, side:true}]},
    ONDH_TAPER:{n:'Onderhoud, taper', kort:'ongeveer 5 minuten, 2× per week, niets nieuws', min:5, moment:'los', soort:'onderhoud', voorstel42:true,
      waarom:'In de taper geen nieuwe prikkels en niets zwaarder. Alleen bekende bewegingen, zodat je fris en zonder spierpijn aan de start staat. De kuitoefening op twee voeten en niet onder de trede.',
      volgorde:['Rustig, geen eindstanden forceren.'],
      weg:['De laatste twee dagen vóór de wedstrijd alleen de warming-up wedstrijd.','Geen excentrisch werk in de laatste week vóór Mozart.'],
      items:[{ex:'anklerock', reps:10, side:true}, {k:'legswing', reps:10, side:true}, {k:'hfreach', sec:30, side:true}, {k:'wallcalf', sec:30, side:true}, {k:'catcow', reps:8}]}
  };
  Object.assign(window.ROUTINES, O);
  if(window.RT41){ const RT41 = window.RT41; const omg = st => ({thuis:{st:'ja', nt:[]}, sportschool:{st:'ja', nt:[]}, hotel:{st:st, nt:st === 'ja' ? [] : ['verhoging 15–20 cm → traptree in het trappenhuis']}, buiten:{st:'met alternatief', nt:['muur of vaste steun → boom, hek of auto'].concat(st === 'ja' ? [] : ['verhoging 15–20 cm → stoeprand of bankje'])}, berg:{st:'met alternatief', nt:['muur of vaste steun → rots of boom']}});
    RT41.rt.ONDH_RUST = {n:O.ONDH_RUST.n, doel:'onderhouden', mat:['muur of vaste steun','verhoging 15–20 cm'], grond:["World's greatest stretch",'Side plank','Bird dog','Heupbuiger in kniestand met reik'], omg:omg('met alternatief'), rel:[1,2,1,1,1,0,0,1], noot:'Voorstel V4.2. Bevat één ontwikkeloefening (langzaam zakken) in onderhoudsdosis.'};
    RT41.rt.ONDH_DRUK = {n:O.ONDH_DRUK.n, doel:'onderhouden', mat:['muur of vaste steun','verhoging 15–20 cm'], grond:[], omg:omg('met alternatief'), rel:[1,2,1,1,0,0,0,1], noot:'Voorstel V4.2. Alles staand.'};
    RT41.rt.ONDH_TAPER = {n:O.ONDH_TAPER.n, doel:'onderhouden', mat:['muur of vaste steun'], grond:['Heupbuiger in kniestand met reik','Cat-cow'], omg:omg('ja'), rel:[2,2,1,1,0,0,0,0], noot:'Voorstel V4.2. Niets nieuws, niets zwaarder.'}; }
  if(window.CAT4 && window.CAT4.rt) for(const id in O) if(!window.CAT4.rt[id]) window.CAT4.rt[id] = {cat:'onderhouden', waarom:O[id].waarom, mat:'zie routine'};
})();
