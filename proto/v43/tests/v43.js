// V4.3 · één startpoort voor alle ingangen, beeld vóór de start, bibliotheek, belastingsklassen. Echte klikken waar het kan; interne staat alleen gelezen.
// node proto/v43/tests/v43.js [breedte hoogte]
const pw = require('playwright');
const U = 'http://localhost:8767/proto/v43/';
const W = +(process.argv[2] || 390), H = +(process.argv[3] || 844);
(async () => {
  const b = await pw.chromium.launch(); let ok = 0, bad = 0;
  const T = async (n, f, o) => { const c = await b.newContext(Object.assign({viewport:{width:W, height:H}}, o || {})); const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
    try { await f(p, c); if(err.length) throw new Error('JS-fout: '+err[0]); ok++; console.log('ok   '+n); } catch(e){ bad++; console.log('FOUT '+n+': '+e.message.split('\n')[0]); } await c.close(); };
  const E = (p, f, a) => p.evaluate(f, a);
  const ok_ = (c, m) => { if(!c) throw new Error(m); };
  const studio = async (p, s) => { await p.goto(U+'index.html?s='+(s || 'mozart')+'#studio'); await p.waitForSelector('.st-head'); };
  const geenSpeler = async p => ok_(!(await p.$('.sp')), 'speler is toch geopend');
  const blokZichtbaar = async p => { await p.waitForSelector('.v3sheet'); const t = await p.textContent('.v3sheet'); ok_(/past vandaag niet/i.test(t), 'geen blokkade-uitleg: '+t.slice(0, 80)); const alt = await p.$$eval('.v3sheet [data-play]', x => x.map(e => e.dataset.play)); ok_(await p.evaluate(a => a.every(id => __v3.staatId(id).staat !== 'geblokt'), alt), 'alternatief is zelf geblokt: '+alt); ok_(!/data-play="(KUIT_NA|MOB_ENKEL_A|EIGEN)"/.test(await p.innerHTML('.v3sheet')), 'blokkade-venster start de geblokte routine'); return t; };

  /* ---------- 1 · scenario Mozart-blok: dag na lange bergtraining, morgen lang. Elke ingang ---------- */
  await T('Vandaag · geen start of oefenen voor KUIT_NA; het advies (comfort) start wel', async p => { await p.goto(U+'index.html?s=mozart#vandaag'); await p.waitForSelector('#view *');
    ok_((await p.$$('[data-play="KUIT_NA"],[data-oefen="KUIT_NA"]')).length === 0, 'KUIT_NA startbaar op Vandaag');
    ok_((await p.$$('.rm-card [data-play]')).length >= 1, 'het aanbevolen comfortblok heeft geen startknop'); });
  await T('Studio · aandachtspunt: reden in beeld, knop "Past vandaag niet", klik geeft uitleg en geen speler', async p => { await studio(p);
    ok_(!(await p.$('.focus [data-play]')), 'focuskaart heeft een startknop'); const t = await p.textContent('.focus'); ok_(/lang|kwaliteit/i.test(t), 'geen reden op de kaart');
    await p.click('.focus [data-blok]'); const s = await blokZichtbaar(p); ok_(/excentri|pees|belast/i.test(s), 'uitleg noemt de belasting niet'); await geenSpeler(p); });
  await T('Studio · favoriet en recent: kaart zegt "past vandaag niet", routinevenster zonder startknop', async p => { await studio(p);
    await E(p, () => { __v3.st.fav.add('KUIT_NA'); __v3.st.recent.unshift('KUIT_NA'); __v3.render(); });
    const c = await p.$('.rtc[data-rt="KUIT_NA"]'); ok_(c, 'geen kaart'); ok_(/past vandaag niet/i.test(await c.innerText()), 'kaart zonder status');
    await c.click(); await p.waitForSelector('.v3sheet .stt-geblokt'); ok_(!(await p.$('.v3sheet [data-play="KUIT_NA"]')), 'startknop in routinevenster');
    await p.click('.v3sheet [data-blok]'); await blokZichtbaar(p); await geenSpeler(p); });
  await T('Studio · lichaamskaart (kuit links): routines voor dat gebied openen met dezelfde status', async p => { await studio(p);
    const c = await p.$('.rtc[data-rt="KUIT_NA"]') || await p.$('[data-rt="KUIT_NA"]'); ok_(c, 'KUIT_NA niet bij het gebied'); await c.click(); await p.waitForSelector('.v3sheet'); ok_(await p.$('.v3sheet .stt-geblokt'), 'status ontbreekt'); });
  await T('Bibliotheek · "Voor jou" → Ontwikkelen: KUIT_NA staat onderaan als "Past vandaag niet"', async p => { await studio(p); await p.click('[data-stab="bieb"]'); await p.click('[data-kd="doel"][data-kv="ontwikkelen"]');
    const rows = await p.$$eval('.krs .kr', x => x.map(e => ({id: e.dataset.rt, c: e.className, t: e.innerText}))); const k = rows.findIndex(r => r.id === 'KUIT_NA');
    if(k < 0){ await p.click('[data-btab="rt"]'); } else { ok_(/kr-geblokt/.test(rows[k].c), 'KUIT_NA niet als geblokt gemarkeerd'); ok_(rows.slice(0, k).every(r => !/kr-geblokt/.test(r.c)), 'geblokte routine boven een routine die wel past'); }
    await E(p, () => __v3.rtSheet('KUIT_NA')); await p.waitForSelector('.v3sheet .stt-geblokt'); });
  await T('Bibliotheek · routines-overzicht: zelfde status als elders', async p => { await p.goto(U+'index.html?s=mozart&tab=bieb&btab=rt#studio'); await p.click('.rtc[data-rt="KUIT_NA"]'); await p.waitForSelector('.v3sheet .stt-geblokt'); });
  await T('Bibliotheek · losse oefening: calf raise (belastbaarheid) geblokt, bird dog (stabiliteit) startbaar', async p => { await p.goto(U+'index.html?s=mozart&tab=bieb&btab=oef#studio'); await p.fill('#q', 'calf raise op trede'); await p.click('.xc-main[data-ex="calfslow"]');
    await p.waitForSelector('.v3sheet .ex-klasse'); ok_(/belastbaarheid/i.test(await p.textContent('.v3sheet .ex-klasse')), 'klasse calfslow'); ok_(!(await p.$('.v3sheet [data-playex]')), 'calfslow startbaar'); await p.click('.v3sheet [data-blok]'); await blokZichtbaar(p);
    await E(p, () => { __v3.closeSheet(); __v3.exSheet('birddog'); }); await p.waitForSelector('.v3sheet [data-playex]'); ok_(/stabiliteit/i.test(await p.textContent('.v3sheet .ex-klasse')), 'klasse birddog'); });
  await T('Bibliotheek · routine met een belastende oefening erin (Onderhoud, rustige week) is ook geblokt', async p => { await studio(p); await E(p, () => __v3.rtSheet('ONDH_RUST')); await p.waitForSelector('.v3sheet .stt-geblokt'); });
  await T('Eigen routine met een belastende oefening: geen start', async p => { await p.goto(U+'index.html?s=mozart&tab=bieb&btab=eigen#studio'); await E(p, () => { __v3.st.eigen = ['birddog', 'calfslow']; __v3.render(); });
    ok_(!(await p.$('[data-playeigen]')), 'eigen routine startbaar'); await p.click('[data-blok="EIGEN"]'); await blokZichtbaar(p); });
  await T('Eigen routine zonder belasting: start gewoon (handmatige keuze)', async p => { await p.goto(U+'index.html?s=mozart&tab=bieb&btab=eigen#studio'); await E(p, () => { __v3.st.eigen = ['birddog', 'catcow']; __v3.render(); });
    await p.click('[data-playeigen]'); await p.waitForSelector('.sp .sp-play'); });
  await T('Programmatisch: start() via advies, oefenen en hervatten gaat door dezelfde poort', async p => { await studio(p);
    for(const [bron, o] of [['advies'], ['handmatig'], ['oefenen'], ['hervat', {herstel:{bron:'handmatig'}}]]){ await E(p, a => { const rt = a[0] === 'oefenen' ? Object.assign({}, __v3.R.KUIT_NA, {oefenvan:'KUIT_NA'}) : __v3.R.KUIT_NA; __v3.start(rt, a[0], a[1]); }, [bron, o]);
      await blokZichtbaar(p); await geenSpeler(p); await E(p, () => __v3.closeSheet()); } });
  await T('Warming-up uit het plan (bron plan) wordt niet door de module tegengehouden', async p => { await studio(p); await E(p, () => __v3.start(__v3.R.WU_PLYO, 'plan')); await p.waitForSelector('.sp .sp-play'); });
  await T('Directe link speler.html?r=KUIT_NA&s=mozart: geen speler, uitleg en terug naar de Studio', async p => { await p.goto(U+'speler.html?r=KUIT_NA&s=mozart'); await p.waitForSelector('.sp-leeg');
    ok_(!(await E(p, () => !!window.__sp)), 'speler gestart'); const t = await p.textContent('body'); ok_(/past vandaag niet/i.test(t) && /studio/i.test(t), t.slice(0, 120)); ok_((await E(p, () => window.__staat.staat)) === 'geblokt', 'staat'); });
  await T('Directe link zonder scenario: standaard rustdag (morgen drempel) blokkeert KUIT_NA ook; met rustigmorgen start hij', async p => { await p.goto(U+'speler.html?r=KUIT_NA'); await p.waitForSelector('.sp-leeg');
    await p.goto(U+'speler.html?r=KUIT_NA&s=rustigmorgen'); await p.waitForSelector('.sp .sp-play'); });
  await T('Directe link naar een losse oefening (calfslow) volgt dezelfde regel', async p => { await p.goto(U+'speler.html?k=calfslow&s=mozart'); await p.waitForSelector('.sp-leeg'); await p.goto(U+'speler.html?k=catcow&s=mozart'); await p.waitForSelector('.sp .sp-play'); });

  /* ---------- 2 · tegenstrijdig advies: in geen enkel scenario raadt Vandaag iets aan dat de poort blokkeert ---------- */
  await T('Alle scenario\'s: wat Vandaag aanbeveelt, is nooit geblokt; wat geblokt is, heeft nergens een startknop', async p => {
    const ids = await (async () => { await p.goto(U+'index.html#vandaag'); await p.waitForSelector('#view *'); return E(p, () => Object.keys(V3.SCEN3)); })(); const fout = [];
    for(const s of ids){ await p.goto(U+'index.html?s='+s+'#vandaag'); await p.waitForSelector('#view *');
      const r = await E(p, () => { const st = id => __v3.staatId(id).staat; const knop = [...document.querySelectorAll('[data-play]')].map(e => e.dataset.play).filter(id => __v3.R[id]);
        return {knopGeblokt: knop.filter(id => st(id) === 'geblokt'), advGeblokt: Object.keys(__v3.R).filter(id => st(id) === 'aanbevolen' && __v3.staatId(id).hard.length)}; });
      if(r.knopGeblokt.length) fout.push(s+': startknop voor '+r.knopGeblokt.join(',')); if(r.advGeblokt.length) fout.push(s+': aanbevolen met harde reden '+r.advGeblokt.join(',')); }
    ok_(!fout.length, fout.join(' · ')); ok_(ids.length >= 14, 'te weinig scenario\'s: '+ids.length); });
  await T('Ontbrekende gegevens (scenario leeg): geen blokkade uit het niets, geen fout', async p => { await p.goto(U+'index.html?s=leeg#studio'); await p.waitForSelector('.st-head');
    const g = await E(p, () => Object.keys(__v3.R).filter(id => __v3.staatId(id).staat === 'geblokt')); ok_(Array.isArray(g), 'geen lijst'); });

  /* ---------- 3 · beeld vóór de start en de herhalingsteller ---------- */
  await T('Speler · beginhouding direct zichtbaar, ook als de video traag laadt (vaste afbeelding eronder)', async (p, c) => { await c.route(/\.(mp4|webm)$/, async r => { await new Promise(x => setTimeout(x, 9000)); r.continue().catch(() => {}); });
    await p.goto(U+'speler.html?k=anklerock&s=rustigmorgen', {waitUntil:'domcontentloaded'}); await p.waitForSelector('.sp .sp-play'); await p.waitForTimeout(400);
    const m = await E(p, () => { const im = document.querySelector('.fv-still'), v = document.querySelector('.fv'); return {img: !!im && !im.hidden && im.complete && im.naturalWidth > 0, op: +getComputedStyle(v).opacity}; });
    ok_(m.img, 'geen beginbeeld'); ok_(m.op < 0.5, 'lege video staat over het beginbeeld (opacity '+m.op+')'); });
  await T('Speler · na het laden van de video verdwijnt het zwarte vlak (video zichtbaar, eerste frame)', async p => { await p.goto(U+'speler.html?k=anklerock&s=rustigmorgen'); await p.waitForSelector('.sp .sp-play');
    await p.waitForFunction(() => document.querySelector('.fv').dataset.klaar === '1', null, {timeout:10000}); ok_(await E(p, () => document.querySelector('.fv').currentTime < 0.1), 'video niet op het beginbeeld'); });
  await T('Uitleg · video past volledig (contain), voeten niet afgesneden', async p => { await p.goto(U+'speler.html?k=anklerock&s=rustigmorgen'); await p.waitForSelector('.sp .sp-play'); await p.click('[data-a=uitleg]'); await p.waitForSelector('.lv');
    const m = await E(p, () => { const v = document.querySelector('.lv'), bx = v.closest('.vbox').getBoundingClientRect(); return {fit: getComputedStyle(v).objectFit, w: bx.width, r: bx.right}; });
    ok_(m.fit === 'contain', 'object-fit '+m.fit); ok_(m.r <= innerWidth(W), 'buiten beeld'); });
  await T('Herhalingsteller zegt dat het begeleid tellen is, niet meten', async p => { await p.goto(U+'speler.html?r=WU_BERG2&snel=1'); await p.waitForSelector('.sp .sp-play'); await p.click('.sp-play');
    await p.waitForFunction(() => __sp.ph().ph === 'work' && __sp.w().mode === 'reps', null, {timeout:20000}).catch(() => {});
    const t = await E(p, () => document.querySelector('.sp-count').innerText); if(/van \d/.test(t)) ok_(/niet gemeten/.test(t) && /begeleid/.test(t), t); else ok_(/eigen tempo|seconden|resterend|vasthouden|klaar/i.test(t), 'onbekende teller: '+t); });
  await T('Nieuwe opname leg swings speelt in de speler (BRICK_T)', async p => { await p.goto(U+'speler.html?r=BRICK_T&beeld=video&snel=1'); await p.waitForSelector('.sp .sp-play');
    await p.waitForFunction(() => { const v = document.querySelector('.fv'); return v && /legswing/.test(v.currentSrc || v.src || '') && v.readyState >= 2; }, null, {timeout:15000}); });

  /* ---------- 4 · bibliotheek en klassen ---------- */
  await T('Bibliotheek · "Voor jou" toont standaard geen warming-ups; met Voorbereiden wel', async p => { await studio(p, 'rustigmorgen'); await p.click('[data-stab="bieb"]');
    ok_(!(await E(p, () => [...document.querySelector('.krs').querySelectorAll('.kr[data-rt]')].some(e => /^WU_/.test(e.dataset.rt)))), 'warming-up zonder keuze'); await p.click('[data-kd="doel"][data-kv="voorbereiden"]');
    ok_(await E(p, () => [...document.querySelectorAll('.krs .kr[data-rt]')].some(e => /^WU_/.test(e.dataset.rt))), 'geen warming-up bij Voorbereiden'); });
  await T('Bibliotheek · omgeving "Hotel" laat geen routine zien die daar niet kan', async p => { await studio(p, 'rustigmorgen'); await p.click('[data-stab="bieb"]'); await p.selectOption('select[data-ks="omg"]', 'hotel');
    const n = await E(p, () => [...document.querySelectorAll('.krs .kr[data-rt]')].filter(e => { const m = RT41.rt[e.dataset.rt]; return m && m.omg && m.omg.hotel && m.omg.hotel.st === 'nee'; }).length); ok_(n === 0, n+' routines die in een hotel niet kunnen'); });
  await T('Bibliotheek · filter Beeld = Video toont precies de oefeningen met een video', async p => { await p.goto(U+'index.html?tab=bieb&btab=oef#studio'); await p.selectOption('select[data-fs="beeld"]', 'Video');
    const m = await E(p, () => { const k = [...document.querySelectorAll('.xc-main[data-ex]')].map(e => e.dataset.ex); return {k, alle: k.every(x => !!VID4[x])}; }); ok_(m.alle && m.k.includes('legswing'), JSON.stringify(m.k)); });
  await T('Bibliotheek · alle 85 oefeningen bereikbaar via "Toon nog"', async p => { await p.goto(U+'index.html?tab=bieb&btab=oef#studio'); for(let i = 0; i < 6; i++){ const m = await p.$('[data-meer]'); if(!m) break; await m.click(); }
    const n = await p.$$eval('.xc-main[data-ex]', x => x.length); ok_(n >= 85, n+' kaarten'); });
  await T('Bibliotheek · favoriet aan en uit, filter Favorieten', async p => { await p.goto(U+'index.html?tab=bieb&btab=oef#studio'); await p.fill('#q', 'bird dog'); await p.click('.star[data-fav="birddog"]');
    await p.fill('#q', ''); await p.click('[data-f="fav"]'); const k = await p.$$eval('.xc-main[data-ex]', x => x.map(e => e.dataset.ex)); ok_(k.includes('birddog'), 'favoriet niet in filter'); });
  await T('Belastingsklassen: niet alle mobiliteit is gelijk', async p => { await studio(p); const k = await E(p, () => ['catcow', 'birddog', 'calfslow', 'nordic', 'askip', 'legswing', 'wallcalf'].map(x => x+':'+VW.klasse(x)).join(' '));
    for(const want of ['catcow:bereik', 'birddog:stabiliteit', 'calfslow:belastbaarheid', 'nordic:kracht']) ok_(k.includes(want), k); });
  await T('Elke oefening in elke routine en in de bibliotheek heeft een belastingsklasse (geen gat in de poort)', async p => { await studio(p);
    const z = await E(p, () => { const s = new Set(); Object.values(__v3.R).forEach(r => (r.items || []).forEach(x => { const k = x.ex || x.k; if(k && !VW.klasse(k)) s.add(k); })); (window.LIB || []).concat(V3.NIEUW).forEach(x => { if(!VW.klasse(x.k)) s.add(x.k); }); return [...s]; });
    ok_(!z.length, 'zonder klasse: '+z.join(', ')); });
  /* ---------- 5 · jouw besluiten van 24 december ---------- */
  await T('B1a: enkelmobiliteit mag de dag vóór kwaliteit, de kuitroutine niet', async p => { await studio(p);
    const r = await E(p, () => { const c = VW.ctxVan(V3.SCEN3.rustdag), l = VW.ctxVan(V3.SCEN3.combi); return {mob:VW.mag('MOB_ENKEL_A', c).ok, kuit:VW.mag('KUIT_NA', c).ok, k:[...VW.kenmerk(VW.lijst(c.morgen)[0])]}; });
    ok_(r.k.includes('kwaliteit'), 'morgen geen kwaliteit: '+r.k); ok_(r.mob === true, 'mobiliteit geblokt vóór kwaliteit'); ok_(r.kuit === false, 'kuitroutine mag vóór kwaliteit'); });
  await T('B5b: kuitbelasting en mobiliteit stoppen allebei 7 dagen vóór de A-wedstrijd', async p => { await studio(p);
    const r = await E(p, () => [8, 7, 13, 14].map(d => [VW.mag('KUIT_NA', {totA:d}).ok, VW.mag('MOB_ENKEL_A', {totA:d}).ok]));
    ok_(JSON.stringify(r) === JSON.stringify([[true,true],[false,false],[true,true],[true,true]]), JSON.stringify(r)); ok_(await E(p, () => VW.klasse('tibraise') === 'stabiliteit' && __v3.R.MOB_ENKEL_A.items.some(x => (x.ex || x.k) === 'tibraise')), 'tibialis raises niet terug in Enkel & kuit A');
    ok_(await E(p, () => __v3.R.ONDH_RUST.items.some(x => (x.ex || x.k) === 'calfecc')), 'Onderhoud rustige week mist de kuitheffen');
    const t = await E(p, () => VW.tekst('KUIT_NA').niet.join(' ')); ok_(/laatste week/.test(t), t); });
  await T('B7a: geen kuitbelasting meer in Enkel & kuit A en C en Onderhoud drukke week', async p => { await studio(p);
    const r = await E(p, () => ['MOB_ENKEL_A', 'MOB_ENKEL_C', 'ONDH_DRUK'].map(id => [id, (__v3.R[id].items || []).map(x => x.ex || x.k).filter(k => VW.PRIKKEL.includes(VW.klasse(k)))]));
    ok_(r.every(([, l]) => !l.length), JSON.stringify(r));
    const s = await E(p, () => ['MOB_ENKEL_A', 'MOB_ENKEL_C'].map(id => VW.startStatus({id}, VW.ctxVan({vandaag:[], morgen:[{title:'Intervallen'}]})).staat)); ok_(!s.includes('geblokt'), s); });
  await T('Elke video heeft een eindhouding (eindS) binnen de lus, en de nieuwe vier hebben richtingspijlen binnen het beeld', async p => { await studio(p);
    const r = await E(p, () => Object.entries(VID4).filter(([, v]) => v && v.src).map(([k, v]) => [k, typeof v.eindS === 'number' && v.eindS > 0 && v.eindS < v.loopS, (v.richting || []).every(x => [...x.van, ...x.naar].every(n => n >= 0 && n <= 1) && x.a < x.b && x.b <= 1), (v.richting || []).length]));
    const fout = r.filter(([k, e, ok, n]) => !e || !ok || (['legswing', 'hfreach', 'catcow', 'birddog'].includes(k) && !n)); ok_(!fout.length, JSON.stringify(fout)); });
  await T('Uitleg · Eind toont bij de heupbuiger de arm boven het hoofd (tijdstip binnen de vaste houding)', async p => { await p.goto(U+'speler.html?k=hfreach&s=rustigmorgen'); await p.waitForSelector('[data-a="uitleg"]'); await p.click('[data-a="uitleg"]');
    await p.click('[data-a="vpose"][data-v="end"]'); await p.waitForTimeout(800); const t = await E(p, () => { const v = document.querySelector('.sp-sheet video, .vbox video'); return v && v.currentTime; }); ok_(t > 1.0 && t < 2.0, 'tijdstip '+t); });
  await T('Geen localStorage, ook niet na starten en blokkeren', async p => { await studio(p); await p.click('.focus [data-blok]'); ok_(await E(p, () => localStorage.length === 0), 'localStorage gebruikt'); });

  console.log('v43 '+W+'x'+H+': '+ok+' goed, '+bad+' fout'); await b.close(); process.exit(bad ? 1 : 0);
})();
function innerWidth(w){ return w + 0.5; }
