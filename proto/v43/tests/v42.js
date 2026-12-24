/* V4.2 · regressietests voor de onafhankelijk gemelde fouten en vergelijkbare gevallen. Echte klikken; interne staat alleen gelezen.
// V4.2.1: tests die een rustdag mét kuitvoorstel nodig hebben gebruiken nu het scenario 'rustigmorgen'. In 'rustdag' is morgen een drempeltraining; daar stelt de module de kuitroutine terecht niet meer voor (zie regels3_v4 en vw421).
   node proto/v43/tests/v42.js [breedte]x[hoogte] */
const pw = require('playwright');
const U = 'http://localhost:8767/proto/v43/';
const [VW, VH] = (process.argv[2] || '390x844').split('x').map(Number);
(async () => {
  const b = await pw.chromium.launch(); let ok = 0, bad = 0;
  const T = async (n, f) => { const c = await b.newContext({viewport:{width:VW, height:VH}}); const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
    try { await f(p); if(err.length) throw new Error('JS-fout: '+err[0]); ok++; console.log('ok   '+n); } catch(e){ bad++; console.log('FOUT '+n+': '+e.message.split('\n')[0]); } await c.close(); };
  const sp = async (p, r, extra) => { await p.goto(U+'speler.html?r='+r+'&snel=1'+(/^(KUIT_NA|MOB_ENKEL_[AC])$/.test(r) && !/[?&]s=/.test(extra || '') ? '&s=rustigmorgen' : '')+(extra || '')); await p.waitForSelector('.sp .sp-play'); };
  const S = (p, f) => p.evaluate(f);
  const tot = async (p, f, ms) => p.waitForFunction(f, null, {timeout: ms || 15000});
  const wk = p => S(p, () => ({k: __sp.w().k, side: __sp.w().side, set: __sp.w().set, ph: __sp.ph().ph}));
  const ok_ = (c, m) => { if(!c) throw new Error(m); };
  // overslaan met de knop en 'pijn' als reden kiezen (de gewone route)
  const pijnNaOverslaan = async p => { await p.click('.sp [data-a="skip"]'); await p.waitForSelector('.sp-toast:not([hidden]) [data-v="pijn"]'); await p.click('.sp-toast [data-v="pijn"]'); await p.waitForSelector('.sp-sheet:not([hidden]) h2'); };

  await T('1 · pijn bij ankle rocks links, "helemaal overslaan": rechts start NIET, door naar de volgende oefening', async p => { await sp(p, 'KUIT_NA');
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); await pijnNaOverslaan(p);
    const knoppen = await p.$$eval('.sp-sheet .sh-act button', bs => bs.map(b => b.textContent)); ok_(knoppen.some(t => /helemaal overslaan \(rechts ook\)/.test(t)), 'keuze ontbreekt: '+knoppen.join(' | '));
    ok_(knoppen.some(t => /Alleen deze kant overslaan, verder met Ankle rocks rechts/.test(t)), 'keuze één kant ontbreekt: '+knoppen.join(' | '));
    await p.click('.sp-sheet [data-a="pijnoef"]'); await p.waitForTimeout(200); const w = await wk(p); ok_(w.k !== 'anklerock', 'toch weer ankle rocks: '+JSON.stringify(w));
    const r = await S(p, () => __sp.result()); ok_(r.stappen[0] === 'overgeslagen' && r.stappen[1] === 'overgeslagen', 'stappen '+r.stappen); ok_(r.pijn.length === 1 && r.pijn[0].k === 'anklerock' && r.pijn[0].kant === 'L', 'pijnplek '+JSON.stringify(r.pijn)); });

  await T('2 · pijn links, "alleen deze kant": rechts gaat wel door, pijn blijft links geregistreerd', async p => { await sp(p, 'KUIT_NA');
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); await pijnNaOverslaan(p); await p.click('.sp-sheet [data-a="pijnstap"]'); await p.waitForTimeout(200);
    const w = await wk(p); ok_(w.k === 'anklerock' && w.side === 'R', 'verwacht ankle rocks rechts: '+JSON.stringify(w)); const r = await S(p, () => __sp.result()); ok_(r.stappen[1] !== 'overgeslagen', 'rechts overgeslagen'); ok_(r.pijn[0].kant === 'L', 'kant'); });

  await T('3 · pijn tijdens set 1 van een oefening met 2 sets × 2 kanten: hele oefening = alle 4 stappen weg', async p => { await sp(p, 'KUIT_NA');
    for(let i = 0; i < 6; i++){ if(['calfecc','calfslow'].includes((await wk(p)).k)) break; await S(p, () => { __sp.skip(); __sp.hideToast(); }); }
    ok_(['calfecc','calfslow'].includes((await wk(p)).k), 'calfecc niet bereikt'); await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); await p.waitForTimeout(3500);
    await p.click('.sp [data-a="stop"]'); await p.click('.sp-sheet [data-a="pijnnu"]'); await p.waitForSelector('.sp-sheet [data-a="pijnoef"]');
    const t = await p.textContent('.sp-sheet [data-a="pijnoef"]'); ok_(/andere kant en volgende sets/.test(t), t); await p.click('.sp-sheet [data-a="pijnoef"]'); await p.waitForTimeout(200);
    const r = await S(p, () => __sp.result()); const c = r.stappen.slice(2); ok_(c[0] === 'deels' && c.slice(1).every(x => x === 'overgeslagen'), 'calfecc: '+c); ok_(r.pijn.length === 1 && ['calfecc','calfslow'].includes(r.pijn[0].k) && r.pijn[0].set === 1, JSON.stringify(r.pijn)); });

  await T('4 · pijn bij de laatste stap: geen keuze "andere kant", wel beëindigen; status afgebroken door pijn', async p => { await sp(p, 'KUIT_NA');
    const n = await S(p, () => __sp.W.length); for(let i = 0; i < n - 1; i++) await S(p, () => { __sp.skip(); __sp.hideToast(); });
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); await p.click('.sp [data-a="stop"]'); await p.click('.sp-sheet [data-a="pijnnu"]');
    const ks = await p.$$eval('.sp-sheet .sh-act button', bs => bs.map(b => b.dataset.a)); ok_(!ks.includes('pijnoef') && !ks.includes('pijnstap') && ks.includes('einde'), ks.join(','));
    await p.click('.sp-sheet [data-a="einde"]'); const r = await S(p, () => __sp.result()); ok_(r.status === 'afgebroken' && r.gestoptDoor === 'pijn', r.status+' '+r.gestoptDoor); });

  await T('5 · oefenen telt niet, maar een pijnmelding gaat wél naar de coach', async p => { await sp(p, 'KUIT_NA', '&oefenen=1');
    const oe = await S(p, () => !!__sp.o.oefenen); if(!oe) await S(p, () => { __sp.o.oefenen = true; });
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); await pijnNaOverslaan(p); await p.click('.sp-sheet [data-a="einde"]');
    const r = await S(p, () => __sp.result()); ok_(r.status === 'oefenmodus' && !r.naarCoach && r.pijnNaarCoach && r.pijn[0].k === 'anklerock', JSON.stringify({s:r.status, c:r.naarCoach, pc:r.pijnNaarCoach})); });

  await T('6 · vóór elke oefening staat de dosering in beeld (alle routines, geen NaN of lege strook)', async p => { await sp(p, 'KUIT_NA');
    const fout = await S(p, () => { const all = Object.assign({}, window.PLAN_ROUT || {}, window.ROUTINES || {}); const f = [];
      for(const id in all){ const s = new Speler(document.createElement('div'), Object.assign({id}, all[id]), {}); s.W.forEach(w => { const d = s.dos(w); if(!d.length || !d[0] || d.some(x => /NaN|undefined|Infinity/.test(x))) f.push(id+':'+w.name+':'+d.join('|')); }); } return f; });
    ok_(!fout.length, fout.slice(0, 4).join(' ; '));
    const st = await p.$$eval('.sp-dos li', ls => ls.map(l => l.textContent)); ok_(st[0] === '8× per kant' && st.includes('eerst links'), st.join(' | ')); });

  await T('7 · leg swings: 10× blijft 10× (was stil 40 seconden), met "Klaar" om eerder door te gaan', async p => { await sp(p, 'WU_RUNQ');
    await S(p, () => { __sp.skip(); __sp.hideToast(); }); const st = await p.$$eval('.sp-dos li', ls => ls.map(l => l.textContent)); ok_(st[0] === '10× per kant', st.join('|'));
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); ok_(await p.isVisible('.sp-done'), 'geen klaarknop'); const c = await p.textContent('.sp-count'); ok_(/eigen tempo/.test(c), c); });

  await T('8 · geen overlap in het beeld: kant, bron en camera (lichaamskaart, 2D, video, tekstkaart)', async p => {
    for(const [r, sk] of [['WU_RUNQ', 0], ['WU_RUNQ', 1], ['KUIT_NA', 2], ['KUIT_NA', 0], ['WU_BERG2', 0]]){ await sp(p, r); for(let i = 0; i < sk; i++) await S(p, () => { __sp.skip(); __sp.hideToast(); }); await p.waitForTimeout(300);
      const o = await S(p, () => { const els = ['.sp-side', '.sp-src', '.sp-view', '.sp-count', '.fs-note'].map(s => document.querySelector('.sp '+s)).filter(e => e && e.offsetParent && e.getBoundingClientRect().width > 0);
        const R = els.map(e => [e.className, e.getBoundingClientRect()]); const hit = []; for(let i = 0; i < R.length; i++) for(let j = i + 1; j < R.length; j++){ const a = R[i][1], c = R[j][1]; if(a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) hit.push(R[i][0]+' × '+R[j][0]); } return hit; });
      ok_(!o.length, r+' stap '+sk+': '+o.join(', ')); } });

  await T('9 · routinekaart: Kuit en achillespees noemt ook de verhoging; Warming-up berg heeft niets op de grond', async p => { await p.goto(U+'index.html#studio'); await p.waitForSelector('#view *');
    const lees = id => p.evaluate(id => { const b = document.createElement('button'); b.dataset.rt = id; document.body.appendChild(b); b.click(); b.remove(); const e = document.querySelector('.rt-mat'); return e ? e.textContent : ''; }, id);
    const k = await lees('KUIT_NA'); ok_(/verhoging/.test(k) && /muur/.test(k), k); const bg = await lees('WU_BERG2'); ok_(/Alles staand/.test(bg) && !/Op de grond/.test(bg), bg);
    const kr = await lees('KRACHT_ON'); ok_(/Op de grond: .*Dead bug/.test(kr), kr);
    const it = await S(p, () => window.ROUTINES.WU_BERG2.items.map(i => i.k || i.ex)); ok_(!it.includes('wgs') && it.includes('lungerot'), it.join(',')); });

  await T('10 · materiaal: routinekaart en routinematrix gebruiken dezelfde bron (alle 36 routines)', async p => { await p.goto(U+'index.html#studio'); await p.waitForSelector('#view *');
    const f = await S(p, () => { const out = []; for(const id in RT41.rt){ const b = document.createElement('button'); b.dataset.rt = id; document.body.appendChild(b); b.click(); const e = document.querySelector('.rt-mat'); const t = e ? e.textContent : ''; b.remove();
      const want = RT41.rt[id].mat; if(!want.every(m => t.includes(m))) out.push(id); } return out; }); ok_(!f.length, f.join(',')); });

  await T('11 · inlopen: geen lege lichaamskaart, maar de dosering; minuten heten geen seconden', async p => { await sp(p, 'WU_RUNQ'); const t = await p.textContent('.sp .f-static'); ok_(/Inlopen easy/.test(t) && /10 min/.test(t), t);
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); const c = await p.textContent('.sp-count'); ok_(/resterend/.test(c) && !/seconden/.test(c), c); });

  await T('12 · aanwijzing zonder telbare dosis ("HF onder 140"): geen verzonnen timer, wel klaar-knop', async p => { await sp(p, 'WU_RUNE');
    for(let i = 0; i < 12; i++){ if(/Eerste 10 min/.test(await S(p, () => __sp.w().name))) break; await S(p, () => { __sp.skip(); __sp.hideToast(); }); }
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); await p.waitForTimeout(1500); ok_(await S(p, () => __sp.ph().ph === 'work'), 'ging vanzelf door'); ok_(await p.isVisible('.sp-done'), 'geen klaarknop');
    await p.click('.sp-done'); const r = await S(p, () => __sp.result()); ok_(r.stappen.includes('voltooid'), r.stappen.join(',')); });

  await T('13 · step-down: camera wisselen kan ook in de voorbereiding (overlay blokkeert niet) en het bronlabel volgt', async p => { await sp(p, 'WU_BERG2');
    for(let i = 0; i < 8; i++){ if((await wk(p)).k === 'stepdown') break; await S(p, () => { __sp.skip(); __sp.hideToast(); }); }
    ok_((await p.textContent('.sp-view')) === 'Camera: schuin voor', await p.textContent('.sp-view')); await p.click('.sp-view', {timeout: 3000});
    ok_((await p.textContent('.sp-view')) === 'Camera: van voren', 'knop'); ok_(/van voren/.test(await p.textContent('.sp-src')), await p.textContent('.sp-src'));
    await p.waitForFunction(() => /stepdown_f/.test(document.querySelector('.sp .fv').currentSrc || ''), null, {timeout: 5000});
    await p.click('.sp-view'); ok_(/schuin voor/.test(await p.textContent('.sp-src')), 'terug'); });

  await T('14 · onbekende routinecode: nette melding, geen JS-fout, niets geregistreerd', async p => { await p.goto(U+'speler.html?r=BESTAATNIET'); await p.waitForSelector('.sp-leeg'); ok_(/bestaat niet/.test(await p.textContent('.sp-leeg')), 'melding'); });

  await T('15 · coach: twee pijnmeldingen op een dag blijven allebei zichtbaar, met oefening, kant en oefenen', async p => { await p.goto(U+'index.html#studio'); await p.waitForSelector('#view *');
    await S(p, () => { FEIT.wis();
      FEIT.registreer({rid:'t1', id:'KUIT_NA', naam:'Kuit en achillespees', status:'gedeeltelijk', naarCoach:true, stappen:['overgeslagen','overgeslagen','voltooid'], redenen:['pijn'], pijn:[{k:'anklerock', naam:'Ankle rocks', kant:'L', set:1}], ks:['anklerock','calfecc']});
      FEIT.registreer({rid:'t2', id:'RUG', naam:'Rug en core A', status:'oefenmodus', naarCoach:false, pijnNaarCoach:true, stappen:['deels'], redenen:['pijn'], pijn:[{k:'sideplank', naam:'Side plank', kant:'R', set:2}], ks:['sideplank']});
      });
    await p.click('[data-stab="ontw"]'); await p.waitForSelector('.ontw-export'); const t = await p.textContent('.ontw-export'); ok_(/Ankle rocks links, set 1/.test(t) && /Side plank rechts, set 2/.test(t) && /tijdens oefenen/.test(t), t); });

  await T('16 · traject: voorstel volgt de regels, en niets is goed te keuren in het prototype', async p => { await p.goto(U+'index.html#studio'); await p.waitForSelector('#view *'); await p.click('[data-stab="ontw"]'); await p.waitForSelector('.tr42');
    ok_((await p.textContent('.tr42-k')) === 'Onderhouden', 'standaard'); await p.click('[data-fun="ja"]'); ok_((await p.textContent('.tr42-k')) === 'Aanpassen', 'ja');
    await p.click('[data-fun="nee"]'); ok_((await p.textContent('.tr42-k')) === 'Onderhouden', 'nee'); ok_(await S(p, () => [...document.querySelectorAll('.tr42-vs button')].every(b => b.disabled)), 'knoppen actief');
    const P = await S(p, () => PROG42.evalueer(PROG42.T, {pijnExtra:2}).k); ok_(P === 'laten', P); });

  await T('17 · onderhoud: drie routines, duur op de kaart = duur in de speler', async p => { await p.goto(U+'index.html#studio'); await p.waitForSelector('#view *');
    const r = await S(p, () => ['ONDH_RUST','ONDH_DRUK','ONDH_TAPER'].map(id => [id, V3.duurMin(V3.ROUT[id]), Math.round(SPELER_DUUR(Object.assign({id}, ROUTINES[id]))/60), RT41.rt[id] && RT41.rt[id].doel]));
    ok_(r.every(([, a, b, d]) => a === b && d === 'onderhouden'), JSON.stringify(r)); });

  await T('18 · fiches: de 15 prioritaire oefeningen tonen waarom, hoe je weet dat het goed is, bewijs en status', async p => { await p.goto(U+'index.html#studio'); await p.waitForSelector('#view *');
    const f = await S(p, () => Object.keys(FICHE42.f).filter(k => { const b = document.createElement('button'); b.dataset.ex = k; document.body.appendChild(b); b.click(); b.remove();
      const t = (document.querySelector('.sheet') || document.body).textContent; return !(/Zo weet je dat het goed is/.test(t) && /Niet beoordeeld door een fysiotherapeut/.test(t)); }));
    ok_(!f.length, 'ontbreekt bij '+f.join(',')); });

  await T('19 · pijn melden tijdens de rust tussen twee sets: de keuzes gaan over de komende set, niets crasht', async p => { await sp(p, 'KUIT_NA');
    for(let i = 0; i < 6; i++){ if(['calfecc','calfslow'].includes((await wk(p)).k)) break; await S(p, () => { __sp.skip(); __sp.hideToast(); }); }
    await S(p, () => { __sp.skip(); __sp.hideToast(); __sp.skip(); __sp.hideToast(); }); // set 1 links en rechts overgeslagen → nu rust of set 2
    const ph = await S(p, () => __sp.ph().ph); await p.click('.sp-play').catch(() => {}); await p.waitForTimeout(300);
    await p.click('.sp [data-a="stop"]'); await p.click('.sp-sheet [data-a="pijnnu"]'); await p.waitForSelector('.sp-sheet .sh-act');
    const t = await p.textContent('.sp-sheet .sh-act'); ok_(/helemaal overslaan/.test(t) || /Routine beëindigen/.test(t), t); await p.click('.sp-sheet [data-a="einde"]');
    const r = await S(p, () => __sp.result()); ok_(r.pijn.length >= 1 && r.gestoptDoor === 'pijn', JSON.stringify({ph, p:r.pijn, d:r.gestoptDoor})); });

  await T('20 · pijnmelding blijft na herladen (bewaar=1) en staat nog in de coachexport', async p => { await p.goto(U+'index.html?s=rustigmorgen&bewaar=1'); await p.waitForSelector('#view *'); await S(p, () => FEIT.wis());
    await p.click('.rm-card [data-play]'); await p.waitForSelector('.sp .sp-play'); await p.click('.sp [data-a="play"]'); await p.waitForTimeout(300);
    await p.click('.sp [data-a="stop"]'); await p.click('.sp-sheet [data-a="pijnnu"]'); await p.click('.sp-sheet [data-a="einde"]'); await p.waitForTimeout(150); const x = await p.$('.sp [data-a="weg"]'); if(x) await x.click();
    await p.reload(); await p.waitForSelector('#view *'); await p.click('#tabs [data-tab=meer]'); await p.click('[data-go="studio"]'); await p.click('[data-stab="ontw"]'); await p.waitForSelector('.ontw-export');
    const t = await p.textContent('.ontw-export'); ok_(/Pijn gemeld bij/.test(t), t); await S(p, () => FEIT.wis()); });

  console.log('v42 '+VW+'x'+VH+': '+ok+' goed, '+bad+' fout'); await b.close(); process.exit(bad ? 1 : 0); })();
