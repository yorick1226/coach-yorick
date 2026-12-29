/* V4.2.1 · één bron voor trainingsvoorwaarden, contra-indicaties en aanbevelingen.
   - De beslisregels (advies3), de routinekaart ("Wanneer" / "Beter overslaan") en de speler (pijn, zelfde lichaamsgebied)
     lezen allemaal hieruit. Er staat nergens anders een tekst of drempel over wanneer een routine past.
   - Sessieherkenning is een letterlijke kopie van de productie-app (js/core.js, v4.61.0: QUAL_RX, isQuality, lang = 18 km).
     Bij integratie gebruikt de module die productiefuncties zelf; deze kopie verdwijnt dan.
   - Alles wat hier verder staat, is een VOORSTEL. Niets is door jou goedgekeurd. Zie BESLISREGELS-V421.md. */
(function(W){
  /* ---------- sessies herkennen (productie, js/core.js v4.61.0) ---------- */
  const QUAL_RX = /×|drempel|heuvel|interval|tempo|vo2|strides?\b.*×|fartlek|progress/i;            // kopie productie
  const isQuality = s => (s.t === 'run' && (QUAL_RX.test(s.title) || !!(s.tgt && s.tgt.pace))) || s.t === 'hyrox' || s.t === 'plyo';   // kopie productie
  /* de prototype-scenario's gebruiken eigen typen; die worden eerst naar het productieschema vertaald */
  const TYPE = {interval:'run', easy:'run', strength_lower:'strength', strength_upper:'strength', mtrail:'run'};
  function norm(s){ if(!s || !s.t) return null; const t = TYPE[s.t] || s.t, title = s.title || s.n || '';
    return Object.assign({}, s, {t, title, onder: s.t === 'strength_lower' || (t === 'strength' && /lower|onder|been|benen|squat|deadlift/i.test(title))}); }
  const D = {slaap:2, benen:2, spier:6, week:'hoger', langKm:18, langMin:90, ritMin:120, tochtMin:180, hm:600, rpe:7};
  /* kenmerken van één sessie */
  function kenmerk(s){ const x = norm(s), k = new Set(); if(!x || x.t === 'rest') return k;
    if(x.t === 'race'){ k.add('wedstrijd'); }
    if(isQuality(x)) k.add('kwaliteit');
    if((x.t === 'run' && ((x.km||0) >= D.langKm || (x.min||0) >= D.langMin)) || (x.t === 'bike' && (x.min||0) >= D.ritMin) || (x.t === 'hike' && (x.min||0) >= D.tochtMin)) k.add('lang');
    if((x.hm||0) >= D.hm) k.add('berg');
    if(x.t === 'strength') k.add(x.onder ? 'kracht_onder' : 'kracht_boven');
    if(x.t === 'brick') k.add('brick');
    if((x.rpe||0) >= D.rpe) k.add('zwaar');
    if(x.t === 'run' && !k.has('kwaliteit') && !k.has('lang') && !k.has('zwaar') && !(x.hm >= D.hm)) k.add('rustig');
    /* R3b (besluit Yorick 27 december 2026): wandelen is actief herstel en telt als rustig, behalve een lange tocht of veel hoogtemeters
       (dan gelden dezelfde grenzen als een bergtocht). De overige voorwaarden blijven ongewijzigd. */
    if(x.t === 'walk'){ if((x.min||0) >= D.tochtMin) k.add('lang'); if(!k.has('lang') && !k.has('berg') && !k.has('zwaar')) k.add('rustig'); }
    return k; }
  /* een dag kan meer sessies hebben (in je plan 23 dagen met twee sessies) */
  const lijst = d => [].concat(d || []).filter(x => x && x.t);
  function dag(d){ const k = new Set(); for(const s of lijst(d)) for(const x of kenmerk(s)) k.add(x); return k; }
  const NAAM = {kwaliteit:'een kwaliteitstraining (intervallen, drempel, tempo, Hyrox of plyo)', lang:'een lange training (loop van 18 km of 90 min, rit van 2 uur, tocht van 3 uur of meer)',
    berg:'een training met 600 hoogtemeters of meer', wedstrijd:'een wedstrijd', kracht_onder:'krachttraining onderlichaam', kracht_boven:'krachttraining bovenlichaam', brick:'een brick', zwaar:'een zware training (RPE 7 of hoger)'};
  const KORT = {kracht_boven:'kracht bovenlichaam', kwaliteit:'kwaliteit', lang:'een lange training', berg:'veel hoogtemeters', wedstrijd:'een wedstrijd', kracht_onder:'kracht onderlichaam', brick:'een brick', zwaar:'een zware training'};
  const KDEF = {kwaliteit:'intervallen, drempel, tempo, Hyrox of plyo (zoals de app kwaliteit herkent)', lang:'loop van 18 km of 90 min, rit van 2 uur, tocht van 3 uur of langer', berg:'600 hoogtemeters of meer', zwaar:'RPE 7 of hoger'};
  const HERSTEL = {slaap:{t:'slecht geslapen (2 of lager)', f:ck => ck.slaap <= D.slaap}, benen:{t:'zware benen (2 of lager)', f:ck => ck.benen != null && ck.benen <= D.benen},
    spier:{t:'spierpijn 6 of hoger', f:ck => (ck.spier||0) >= D.spier}, week:{t:'een zwaardere week dan normaal (×1,3 of meer)', f:(ck, c) => !!(c.belasting && c.belasting.week === D.week)}};

  /* ---------- lichaamsgebieden ---------- */
  const GEBIED = {onderbeen:['enkel','kuit','scheen','achillespees','voet','tenen','wreef'], knie:['quadriceps','knie','hamstring','been','benen'],
    heup:['heup','bil','heupbuiger','heupbuigers','adductoren'], romp:['wervelkolom','buik','schuine buik','onderrug','romp','flank','ademhaling'], boven:['bovenrug','borst','schouder','brede rugspier','nek','pols']};
  const GNAAM = {onderbeen:'enkel, kuit en achillespees', knie:'knie en bovenbeen', heup:'heup en bil', romp:'romp en onderrug', boven:'schouders en bovenrug'};
  const BELAST = ['belastbaarheid', 'stabiliteit', 'activatie', 'techniek'];
  const lib = k => (W.LIB || []).concat(W.LIB_NIEUW || []).find(x => x.k === k);
  function gebieden(k){ const l = lib(k); const out = new Set(); for(const g of (l && l.g) || []) for(const [n, a] of Object.entries(GEBIED)) if(a.includes(g)) out.add(n); return [...out]; }
  const belastend = k => { const l = lib(k); return !!(l && BELAST.includes(l.soort)); };

  /* ---------- per routine: soort, wanneer, wanneer niet ----------
     soort: plan (hoort bij een sessie), comfort, mobiliteit (ontwikkelen), belastend (belastbaarheid), onderhoud
     niet.vandaag / niet.morgen / niet.gisteren: kenmerken van die dag die de routine uitsluiten
     voor: kenmerken van vandaag waarvóór hij niet past (dezelfde dag later mag)
     herstel: ochtendcheck- of weeksignalen waarbij de module hem niet voorstelt
     auto: wanneer de module hem zelf voorstelt (null = alleen zelf kiezen) */
  const ALLE = ['slaap', 'benen', 'spier', 'week'];
  const PLAN = {soort:'plan', niet:{}, herstel:[], auto:'bij de sessie in je plan'};
  const R = {
    KUIT_NA:{soort:'belastend', gebied:['onderbeen'], alleen:'rustig', niet:{morgen:['kwaliteit','lang','berg','wedstrijd','brick'], gisteren:['kracht_onder','zwaar','lang','berg']}, herstel:ALLE,
      auto:'als enkel of kuit een aandachtspunt is', pees:true, fase:['taper'], taperDagen:7, besluit:'B5b: taper voor kuitbelasting is één week'},
    NA_DUUR:{soort:'comfort', niet:{gisteren:['wedstrijd']}, herstel:['slaap','benen','spier','week'], auto:'na een lange of zware training, of na meerdere bergdagen'},
    NA_FIETS:{soort:'comfort', niet:{gisteren:['wedstrijd']}, herstel:['slaap','benen','spier','week'], auto:'na een rit van 2 uur of langer'},
    AVOND:{soort:'comfort', niet:{gisteren:['wedstrijd']}, herstel:['benen','spier','week'], auto:'als je slecht sliep (2 of lager)'},
    CD_RUN:{soort:'comfort', niet:{gisteren:['wedstrijd']}, herstel:['slaap','benen','spier','week'], auto:'als cooldown bij een loop in je plan'},
    CD_LONG:{soort:'comfort', niet:{gisteren:['wedstrijd']}, herstel:['slaap','benen','spier','week'], auto:'als cooldown bij een lange loop in je plan'},
    REC_ROLL:{soort:'comfort', niet:{gisteren:['wedstrijd']}, herstel:['slaap','benen','spier','week'], auto:null},
    REC_DOWN:{soort:'comfort', niet:{gisteren:['wedstrijd']}, herstel:['slaap','benen','spier','week'], auto:null},
    RUG:{soort:'onderhoud', gebied:['romp'], niet:{}, herstel:[], auto:null, rug:true},
    RUG_B:{soort:'onderhoud', gebied:['romp'], niet:{}, herstel:[], auto:null, rug:true},
    RUG_C:{soort:'onderhoud', gebied:['romp'], niet:{}, herstel:[], auto:null, rug:true},
    ONDH_RUST:{soort:'onderhoud', gebied:['onderbeen','heup','romp'], niet:{vandaag:['wedstrijd'], morgen:['kwaliteit','lang','berg','wedstrijd']}, herstel:ALLE, auto:null},
    ONDH_DRUK:{soort:'onderhoud', gebied:['onderbeen','heup'], niet:{vandaag:['wedstrijd'], morgen:['wedstrijd']}, herstel:ALLE, auto:null},
    ONDH_TAPER:{soort:'onderhoud', gebied:['onderbeen','heup'], niet:{vandaag:['wedstrijd'], morgen:['wedstrijd']}, herstel:ALLE, auto:null}
  };
  for(const id of ['WU_BERG2','KRACHT_ON','BRICK_T','ZWEM_DROOG','WU_RUNQ','WU_RUNE','WU_LONG','WU_LOWER','WU_UPPER','WU_PLYO','WU_HYROX','WU_BIKE','WU_RACE']) R[id] = Object.assign({}, PLAN);
  R.WU_BERG2.auto = 'de dag vóór 600 hoogtemeters of meer: dan bekijken, en de dag zelf vlak voor vertrek doen';
  for(const g of ['HEUP','ENKEL','THOR','ACHTER']) for(const v of ['A','B','C']) R['MOB_'+g+'_'+v] = {soort:'mobiliteit', niet:{vandaag:['wedstrijd'], morgen:['lang','wedstrijd']}, voor:['lang'], fase:['taper'], taperDagen:7, herstel:ALLE, auto:null, besluit:'B1a: de dag vóór kwaliteit mag, zoals in productie; taper één week (24 dec)'};

  /* ---------- mag deze routine vandaag? ---------- */
  function mag(id, c){ const r = R[id]; const uit = []; if(!r) return {ok:false, redenen:['geen voorwaarden vastgelegd']}; c = c || {};
    if(r.soort === 'plan') return {ok:true, redenen:[]};
    const vd = dag(c.vandaag), mo = dag(c.morgen), gi = dag(c.gisteren);
    if(r.alleen === 'rustig'){ const anders = lijst(c.vandaag).filter(s => s.t !== 'rest' && !kenmerk(s).has('rustig')); if(anders.length) uit.push('alleen op een rustdag of een dag met alleen een rustige loop; vandaag '+anders.map(s => s.title || s.n).join(' en ')); }
    for(const t of (r.niet.vandaag || [])) if(vd.has(t)) uit.push('vandaag '+KORT[t]+waar(c.vandaag, t));
    for(const t of (r.niet.morgen || [])) if(mo.has(t)) uit.push('morgen '+KORT[t]+waar(c.morgen, t));
    for(const t of (r.niet.gisteren || [])) if(gi.has(t)) uit.push('gisteren '+KORT[t]+waar(c.gisteren, t));
    for(const t of (r.voor || [])) if(vd.has(t)) uit.push('niet vlak vóór '+KORT[t]+waar(c.vandaag, t)+'; na afloop mag');
    /* B5b: taper in dagen tot de A-wedstrijd: kuitbelasting de laatste week niet, mobiliteit (ontwikkelen) de laatste twee weken niet */
    if(c.totA != null && r.taperDagen){ if(c.totA <= r.taperDagen) uit.push('nog '+c.totA+' '+(c.totA === 1 ? 'dag' : 'dagen')+' tot je A-wedstrijd (taper: de laatste '+(r.taperDagen === 7 ? 'week' : 'twee weken')+')'); }
    else if(c.fase && (r.fase || []).includes(c.fase)) uit.push('je zit in de '+c.fase);
    const ck = c.check; if(ck) for(const h of r.herstel) if(HERSTEL[h].f(ck, c)) uit.push(HERSTEL[h].t);
    const vg = c.pijnVandaag; if(vg && r.gebied && vg.gebied && r.gebied.some(g => vg.gebied.includes(g))) uit.push('vandaag pijn gemeld bij '+vg.naam+' ('+GNAAM[r.gebied.find(g => vg.gebied.includes(g))]+')');
    return {ok:!uit.length, redenen:uit}; }
  function waar(d, t){ const s = lijst(d).find(x => kenmerk(x).has(t)); return s ? ' ('+(s.title || s.n)+')' : ''; }

  /* ---------- teksten voor de routinekaart, afgeleid uit dezelfde regels ---------- */
  function tekst(id){ const r = R[id]; if(!r) return null; const gebruikt = new Set(); const zin = a => { a.forEach(t => gebruikt.add(t)); return a.map(t => KORT[t]).join(', ').replace(/, ([^,]*)$/, ' of $1'); };
    if(r.soort === 'plan') return {wanneer: id === 'WU_BERG2' ? 'De module stelt hem voor '+r.auto+'.' : 'Hoort bij de sessie in je plan.', def:[], niet:['Niet overslaan als de sessie doorgaat; bij tijdgebrek de eerste twee oefeningen.', 'Pijn tijdens de warming-up: de pijnregel van de app.']};
    const n = [];
    if(r.alleen === 'rustig') n.push('Alleen op een rustdag of een dag met alleen een rustige loop.');
    if(r.niet.vandaag && r.niet.vandaag.length) n.push('Niet op een dag met '+zin(r.niet.vandaag)+'.');
    if(r.niet.morgen && r.niet.morgen.length) n.push('Niet de dag vóór '+zin(r.niet.morgen)+'.');
    if(r.niet.gisteren && r.niet.gisteren.length) n.push('Niet de dag na '+zin(r.niet.gisteren)+'.');
    if(r.voor) n.push('Niet vlak vóór '+zin(r.voor)+'; na afloop mag, met minstens 6 uur ertussen.');
    if(r.fase) n.push('Niet in de taper: de laatste '+(r.taperDagen === 7 ? 'week' : 'twee weken')+' vóór een A-wedstrijd.');
    if(r.soort === 'comfort' && r.niet.gisteren) n.length && (n[n.length-1] = n[n.length-1].replace('Niet de dag na een wedstrijd.', 'Niet de dag na een wedstrijd: eerst 1–2 dagen niets rekken.'));
    if(r.herstel.length) n.push('De module stelt hem niet voor bij '+r.herstel.map(h => HERSTEL[h].t).join(', ').replace(/, ([^,]*)$/, ' of $1')+'.');
    if(r.pees) n.push('Bij peespijn: alleen als de pijn de ochtend erna niet hoger is (pijnmonitoring; Silbernagel e.a. 2007, niet opnieuw nagekeken).');
    if(r.rug) n.push('Mag dagelijks, ook op trainingsdagen: zo staat de McGill big 3 in je plan. Bij rugpijn 4 of hoger beslissen de rugregels van de app.');
    if(r.soort === 'comfort') n.push('Zelf starten mag altijd: je mist er geen trainingseffect door.');
    if(r.gebied) n.push('Meld je vandaag pijn bij '+r.gebied.map(g => GNAAM[g]).join(' of ')+', dan stelt de module hem niet voor.');
    const wn = r.auto ? 'De module stelt hem voor '+r.auto+'.' : 'Niet automatisch: zelf kiezen in de Studio.';
    const def = [...gebruikt].filter(t => KDEF[t]).map(t => { const k = KORT[t].replace(/^een /, ''); return k.charAt(0).toUpperCase()+k.slice(1)+': '+KDEF[t]+'.'; });
    return {wanneer:wn, niet:n.length ? n : ['Geen beperkingen vastgelegd.'], def}; }

  /* ---------- V4.3 · belastingsklasse per oefening ----------
     Niet elke 'mobiliteit' is dezelfde belasting. Alleen kracht en belastbaarheid zijn een trainingsprikkel met hersteltijd;
     daarvoor gelden buiten je plan dezelfde harde voorwaarden als voor de kuit- en achillespeesroutine (regel V5, voorstel). */
  const KLAS = {mobiliteit:'bereik', flexibiliteit:'bereik', stabiliteit:'stabiliteit', activatie:'voorbereiding', techniek:'voorbereiding', belastbaarheid:'belastbaarheid', ontspanning:'herstel'};
  const KL_OVR = {nordic:'kracht', copenhagen:'kracht', slbridge:'kracht', tibraise:'stabiliteit', bandevert:'kracht'};
  const KLNAAM = {bereik:'bewegingsbereik', stabiliteit:'stabiliteit', kracht:'spierkracht', belastbaarheid:'belastbaarheid (pees en excentrisch)', voorbereiding:'voorbereiding en activatie', herstel:'subjectief herstel'};
  /* codes in routines die niet (meer) in de bibliotheek staan: alias uit routines42.js, of een vaste klasse */
  const KL_EXTRA = {drill_a:'voorbereiding', drill_b:'voorbereiding', drill_hb:'voorbereiding', strides:'voorbereiding', bander:'stabiliteit', streamline:'bereik', zitenkel:'bereik'};
  const klasse = k => { const al = window.RT41 && RT41.alias && RT41.alias[k]; if(al && al !== k) return klasse(al) || KL_EXTRA[k] || null;
    if(KL_OVR[k]) return KL_OVR[k]; if(KL_EXTRA[k]) return KL_EXTRA[k]; const l = lib(k); return l ? (KLAS[l.soort] || 'bereik') : null; };
  const PRIKKEL = ['belastbaarheid', 'kracht'];
  R._PRIKKEL = {soort:'belastend', alleen:'rustig', niet:{vandaag:['wedstrijd'], morgen:R.KUIT_NA.niet.morgen, gisteren:R.KUIT_NA.niet.gisteren}, herstel:ALLE, fase:['taper'], taperDagen:7};

  /* ---------- V4.3 · één startstatus voor elke ingang ----------
     aanbevolen: de module stelt hem vandaag voor · plan: hoort bij je sessie · zelf: zelf gekozen en mag ·
     geblokt: een harde voorwaarde sluit hem vandaag uit (niet starten, ook niet oefenen).
     Hard = voorwaarden van een belastende routine, of een kracht- of belastbaarheidsoefening buiten je plan.
     Zacht = 'de module stelt hem niet voor' (bijv. mobiliteit de dag vóór kwaliteit, comfort na een wedstrijd): zelf starten mag, met de reden erbij. */
  function startStatus(o, c){ const hard = [], zacht = [], r = o.id ? R[o.id] : null; c = c || {};
    if(r && r.soort === 'plan') return {staat:'plan', hard, zacht, prikkel:[]};
    if(r){ const m = mag(o.id, c); (r.soort === 'belastend' ? hard : zacht).push(...m.redenen); }
    const pk = [...new Set((o.ks || []).filter(k => PRIKKEL.includes(klasse(k))))];
    if(pk.length && !(r && r.soort === 'belastend')){ const m = mag('_PRIKKEL', c); hard.push(...m.redenen); }
    const u = a => [...new Set(a)];
    return {staat: hard.length ? 'geblokt' : o.aanbevolen ? 'aanbevolen' : 'zelf', hard:u(hard), zacht:u(zacht).filter(x => !hard.includes(x)), prikkel:pk}; }

  /* context voor 'past het vandaag?' uit een scenario of uit de dag in de app */
  const ctxVan = sc => sc ? {gisteren:sc.gisteren, vandaag:lijst(sc.vandaag).concat(lijst(sc.ook)), morgen:sc.morgen, check:sc.check, belasting:sc.belasting, fase:sc.fase, totA:sc.totA} : {};
  W.VW = {ctxVan, D, R, kenmerk, dag, lijst, mag, tekst, gebieden, belastend, GNAAM, NAAM, HERSTEL, isQuality, norm, klasse, KLNAAM, PRIKKEL, startStatus, versie:'4.3', status:'goedgekeurd 24-12-2026 (B1a B2a B3a B4b B5b B6a B7a B8a); klassen voorlopig tot fysio-controle'};
})(window);
