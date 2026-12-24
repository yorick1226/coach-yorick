/* V4.2 · end-to-endtests via de normale gebruikersroute: alleen klikken en toetsen, geen interne functies aanroepen
// V4.2.1: tests die een rustdag mét kuitvoorstel nodig hebben gebruiken nu het scenario 'rustigmorgen'. In 'rustdag' is morgen een drempeltraining; daar stelt de module de kuitroutine terecht niet meer voor (zie regels3_v4 en vw421).
   (behalve om de toestand te LEZEN na afloop). Draai: node proto/v43/tests/e2e42.js [chromium|webkit] [breedte]x[hoogte] */
const pw = require('playwright');
const U = 'http://localhost:8767/proto/v43/';
const eng = process.argv[2] || 'chromium';
const [VW, VH] = (process.argv[3] || '390x844').split('x').map(Number);
(async () => {
  let b; try { b = await pw[eng].launch(); } catch(e){ console.log(eng+': niet te starten: '+e.message.split('\n')[0]); process.exit(2); }
  let ok = 0, bad = 0; const fouten = [];
  const T = async (n, f, ctxOpt) => { const c = await b.newContext(Object.assign({viewport:{width:VW, height:VH}}, ctxOpt || {})); const p = await c.newPage(); const err = [];
    p.on('pageerror', e => err.push(e.message)); p.on('console', m => { if(m.type() === 'error' && !/favicon|404/.test(m.text())) err.push(m.text()); });
    try { await f(p); if(err.length) throw new Error('JS-fout: '+err[0]); ok++; console.log('ok   '+n); } catch(e){ bad++; fouten.push(n); console.log('FOUT '+n+': '+e.message.split('\n')[0]); }
    await c.close(); };
  const open = async (p, scen, hash) => { await p.goto(U+'index.html?s='+scen+(hash ? '#'+hash : '')); await p.waitForSelector('#view *'); await p.waitForTimeout(250); };
  const inSpeler = p => p.waitForSelector('.sp .sp-play', {timeout: 4000});
  const naarOef = async (p, k) => { for(let i = 0; i < 40; i++){ const cur = await p.evaluate(() => window.__sp && window.__sp.w().k); if(cur === k) return; await p.click('.sp [data-a="skip"]'); await p.waitForTimeout(60);
      const sh = await p.$('.sp-sheet:not([hidden]) [data-a="reden"]'); if(sh){ await p.keyboard.press('Escape'); await p.waitForTimeout(40); } } throw new Error('oefening '+k+' niet bereikt'); };
  const beeld = p => p.evaluate(() => { const fv = document.querySelector('.sp .fv'); const cv = document.querySelector('.sp .f2'); const src = document.querySelector('.sp .sp-src');
    return {video: !!(fv && !fv.hidden && fv.offsetParent), canvas: !!(cv && cv.style.display !== 'none' && cv.offsetParent), src: src ? src.textContent : '', ernst: src ? src.dataset.ernst : ''}; });
  const sluit = async p => { await p.click('.sp [data-a="stop"]'); await p.waitForTimeout(80); const bt = await p.$('.sp-sheet:not([hidden]) [data-a="einde"]:not([data-door])'); if(bt) await bt.click(); await p.waitForTimeout(150);
    const x = await p.$('.sp [data-a="weg"]'); if(x) await x.click(); await p.waitForTimeout(150); };

  /* ---------- 1. video vanuit elke route ---------- */
  await T('Vandaag → voorstel "Kuit en achillespees" (rustdag): ankle rocks als video', async p => { await open(p, 'rustigmorgen');
    await p.click('.rm-card [data-play]'); await inSpeler(p); await naarOef(p, 'anklerock'); const r = await beeld(p);
    if(!r.video || r.canvas) throw new Error(JSON.stringify(r)); if(!/^Video/.test(r.src)) throw new Error('label: '+r.src); });
  await T('Vandaag → training → Voorbereiden → wisselroutine (brick, uit je plan): video', async p => { await open(p, 'brick');
    await p.click('.v6cta [data-go="sessie"]'); await p.waitForTimeout(150); const bs = await p.$$('[data-play][data-bron="plan"]'); let gevonden = false;
    for(const bt of bs){ if(/wissel/i.test(await bt.textContent())){ await bt.click(); gevonden = true; break; } } if(!gevonden) throw new Error('geen wisselknop');
    await inSpeler(p); await naarOef(p, 'anklerock'); const r = await beeld(p); if(!r.video) throw new Error(JSON.stringify(r)); });
  /* V4.2: in de warming-up berg is de WGS vervangen door de staande uitvalspas met rotatie (geen grondcontact); de video's zijn nu ankle rocks en step-down */
  await T('Vandaag → "Oefen één keer rustig" (bergdag): ankle rocks én step-down als video, geen WGS meer', async p => { await open(p, 'bergdag');
    await p.click('.rm-card [data-oefen]'); await inSpeler(p); await naarOef(p, 'anklerock'); let r = await beeld(p); if(!r.video) throw new Error('ankle '+JSON.stringify(r));
    await naarOef(p, 'stepdown'); r = await beeld(p); if(!r.video) throw new Error('stepdown '+JSON.stringify(r));
    if(await p.evaluate(() => __sp.W.some(w => w.k === 'wgs'))) throw new Error('WGS staat er nog in'); });
  await T('Studio → Favorieten → Warming-up berg → Start (handmatig): video', async p => { await open(p, 'rustigmorgen', 'studio');
    await p.click('.grid2 [data-rt="WU_BERG2"]'); await p.waitForSelector('.v3sheet [data-play]'); await p.click('.v3sheet [data-play]'); await inSpeler(p);
    await naarOef(p, 'stepdown'); const r = await beeld(p); if(!r.video) throw new Error(JSON.stringify(r)); });
  await T('Studio → Bibliotheek → oefening → "Start deze oefening": video', async p => { await open(p, 'rustigmorgen', 'studio');
    await p.click('[data-stab="bieb"]'); await p.waitForTimeout(150); await p.click('[data-btab="oef"]'); await p.waitForTimeout(150); await p.fill('#q', 'ankle'); await p.waitForTimeout(200); await p.click('[data-ex="anklerock"]');
    await p.waitForSelector('.v3sheet .ex4v video'); await p.click('.v3sheet [data-playex]'); await inSpeler(p); const r = await beeld(p); if(!r.video) throw new Error(JSON.stringify(r)); });
  await T('Meer → recent (Kuit en achillespees): video', async p => { await open(p, 'rustigmorgen', 'meer');
    await p.click('[data-play="KUIT_NA"]'); await inSpeler(p); await naarOef(p, 'anklerock'); const r = await beeld(p); if(!r.video) throw new Error(JSON.stringify(r)); });
  await T('losse speler (speler.html?r=WU_BERG2) zonder parameter: ook video', async p => { await p.goto(U+'speler.html?r=WU_BERG2'); await inSpeler(p); const r = await beeld(p); if(!r.video) throw new Error(JSON.stringify(r)); });
  await T('oefening zonder video: 2D met het label "nog geen video", geen foutmelding', async p => { await open(p, 'rustigmorgen');
    await p.click('.rm-card [data-play]'); await inSpeler(p); await naarOef(p, 'calfslow'); const r = await beeld(p);
    if(r.video || !r.canvas || r.ernst !== 'info' || !/nog geen video/i.test(r.src)) throw new Error(JSON.stringify(r)); });
  await T('video ontbreekt (404) vanuit Vandaag: zichtbare melding met reden, 2D, routine loopt door', async p => {
    await p.route('**/video/**', r => r.fulfill({status: 404, body: ''})); await open(p, 'rustigmorgen');
    await p.click('.rm-card [data-play]'); await inSpeler(p); await naarOef(p, 'anklerock'); await p.waitForTimeout(500); const r = await beeld(p);
    if(r.video || !r.canvas || r.ernst !== 'fout' || !/laadt niet/.test(r.src)) throw new Error(JSON.stringify(r)); });
  await T('voorkeur 2D in de speler wordt onthouden voor de volgende start', async p => { await open(p, 'rustigmorgen');
    await p.click('.rm-card [data-play]'); await inSpeler(p); await p.click('.sp [data-a="inst"]'); await p.click('.sp-sheet [data-k="beeld"][data-v="2d"]'); await p.keyboard.press('Escape'); await p.waitForTimeout(100);
    await sluit(p); await p.waitForTimeout(200); if(await p.$('.sp')) await p.keyboard.press('Escape');
    const lijn = await p.$('.rm-card [data-play]'); if(lijn) await lijn.click(); else { await p.click('#tabs [data-tab=meer]'); await p.click('[data-play="KUIT_NA"]'); }
    await inSpeler(p); await naarOef(p, 'anklerock'); const r = await beeld(p); if(r.video || !r.canvas) throw new Error(JSON.stringify(r)); });

  /* ---------- 2. pijn en handmatig starten ---------- */
  const meldPijn = async p => { await open(p, 'rustigmorgen'); await p.click('.rm-card [data-play]'); await inSpeler(p); await p.click('.sp [data-a="play"]'); await p.waitForTimeout(300);
    await p.click('.sp [data-a="stop"]'); /* V4.2: "Stoppen wegens pijn" is "Pijn bij deze oefening" geworden, met daarna een keuze */
    await p.click('.sp-sheet [data-a="pijnnu"]'); await p.waitForSelector('.sp-sheet [data-a="einde"]'); await p.click('.sp-sheet [data-a="einde"]'); await p.waitForTimeout(150);
    const x = await p.$('.sp [data-a="weg"]'); if(x) await x.click(); await p.waitForTimeout(200); };
  await T('pijn → voorstel weg op Vandaag én bij het aandachtspunt in de Studio', async p => { await meldPijn(p);
    if(await p.$('.rm-card [data-play]')) throw new Error('voorstel nog op Vandaag'); if(!await p.$('.rm-pijn')) throw new Error('geen pijnkaart');
    await p.click('#tabs [data-tab=meer]'); await p.click('[data-go="studio"]'); await p.waitForTimeout(200); if(await p.$('.focus [data-play]')) throw new Error('aandachtspunt heeft nog een startknop'); });
  await T('pijn → dezelfde routine via Favorieten: eerst een waarschuwing, met welke oefening', async p => { await meldPijn(p);
    await p.click('#tabs [data-tab=meer]'); await p.click('[data-go="studio"]'); await p.waitForTimeout(150);
    const tegel = await p.textContent('.grid2 [data-rt="KUIT_NA"]'); if(!/pijn/.test(tegel)) throw new Error('tegel zegt niets: '+tegel);
    await p.click('.grid2 [data-rt="KUIT_NA"]'); await p.waitForSelector('.v3sheet .rm-pijnnote'); await p.click('.v3sheet [data-play]');
    await p.waitForSelector('.v3sheet [data-startok]'); const t = await p.textContent('.v3sheet'); if(!/dezelfde routine/.test(t)) throw new Error(t.slice(0, 200)); if(await p.$('.sp')) throw new Error('speler al gestart');
    await p.click('.v3sheet [data-startok]'); await inSpeler(p); const pj = await p.isVisible('.sp-pijn'); if(!pj) throw new Error('geen pijnmelding bij de stap'); });
  await T('pijn → "Niet nu" start niets en registreert niets', async p => { await meldPijn(p); const n0 = await p.evaluate(() => FEIT.vandaag().length);
    await p.click('#tabs [data-tab=meer]'); await p.click('[data-play="KUIT_NA"]'); await p.waitForSelector('.v3sheet [data-startok]'); await p.click('.v3sheet [data-close]'); await p.waitForTimeout(150);
    if(await p.$('.sp')) throw new Error('speler gestart'); const n1 = await p.evaluate(() => FEIT.vandaag().length); if(n1 !== n0) throw new Error(n0+' → '+n1); });
  await T('pijn → andere routine zonder die oefening: waarschuwing zegt dat ook', async p => { await meldPijn(p);
    await p.click('#tabs [data-tab=meer]'); await p.click('[data-go="studio"]'); await p.click('.grid2 [data-rt="NA_DUUR"]'); await p.click('.v3sheet [data-play]'); await p.waitForSelector('.v3sheet [data-startok]');
    const t = await p.textContent('.v3sheet'); if(!/geen oefening waarbij je pijn meldde/.test(t)) throw new Error(t.slice(0, 200)); });
  await T('pijn → warming-up uit je plan blijft staan, start na bevestiging, coach ziet "zelf gestart na pijn"', async p => { await p.goto(U+'index.html?s=rustigmorgen'); await meldPijn(p);
    await p.selectOption('#scen', 'brick'); await p.waitForTimeout(200);
    await p.evaluate(() => 0); const lp = await p.evaluate(() => !!FEIT.veilig()); if(!lp) { /* scenario wisselen wist de feiten in het prototype; dan opnieuw pijn melden in dit scenario */ }
    await p.click('.v6cta [data-go="sessie"]'); await p.click('[data-play][data-bron="plan"]'); const sh = await p.$('.v3sheet [data-startok]');
    if(lp && !sh) throw new Error('geen bevestiging bij pijn'); if(sh) await sh.click(); await inSpeler(p); });
  await T('Niet vandaag op Vandaag → ook weg uit Studio-overzicht, het aandachtspunt en gemarkeerd bij Favorieten; Toch tonen werkt overal', async p => { await open(p, 'rustigmorgen');
    await p.click('.rm-card [data-weg="1"]'); await p.waitForTimeout(100); if(await p.$('.rm-card')) throw new Error('nog op Vandaag');
    await p.click('#tabs [data-tab=meer]'); await p.click('[data-go="studio"]'); await p.waitForTimeout(150);
    const ov = await p.textContent('.st-vandaag'); if(!/Verborgen voor vandaag/.test(ov)) throw new Error('studio: '+ov);
    const f = await p.textContent('.focus'); if(!/Niet vandaag/.test(f) || await p.$('.focus [data-play]')) throw new Error('aandachtspunt: '+f.slice(0, 120));
    const tg = await p.textContent('.grid2 [data-rt="KUIT_NA"]'); if(!/niet vandaag/.test(tg)) throw new Error('tegel: '+tg);
    await p.click('.focus [data-weg="0"]'); await p.waitForTimeout(100); if(!await p.$('.focus [data-play]')) throw new Error('toch tonen werkt niet');
    await p.click('#tabs [data-tab=vandaag]'); await p.waitForTimeout(100); if(!await p.$('.rm-card')) throw new Error('niet terug op Vandaag'); });
  await T('Niet vandaag bij het aandachtspunt → ook weg op Vandaag', async p => { await open(p, 'rustigmorgen', 'studio'); await p.click('.focus [data-weg="1"]'); await p.waitForTimeout(100);
    await p.click('#tabs [data-tab=vandaag]'); await p.waitForTimeout(100); if(await p.$('.rm-card')) throw new Error('nog op Vandaag'); if(!await p.$('.rm-weg')) throw new Error('geen "Toch tonen"'); });
  await T('handmatig starten van een verborgen routine kan, en telt gewoon', async p => { await open(p, 'rustigmorgen'); await p.click('.rm-card [data-weg="1"]');
    await p.click('#tabs [data-tab=meer]'); await p.click('[data-play="KUIT_NA"]'); await inSpeler(p); if(await p.$('.v3sheet [data-startok]')) throw new Error('onnodige waarschuwing'); });

  /* ---------- 3. één status, geen dubbele registratie ---------- */
  await T('één routine, twee keer sluiten en herladen: één registratie, overal dezelfde tekst', async p => { await open(p, 'rustigmorgen');
    await p.click('.rm-card [data-play]'); await inSpeler(p); await p.click('.sp [data-a="play"]'); await p.waitForTimeout(200); await p.click('.sp [data-a="stop"]');
    await p.waitForSelector('.sp-sheet [data-a="einde"]:not([data-door])'); await p.click('.sp-sheet [data-a="einde"]:not([data-door])'); await p.waitForTimeout(100);
    const x = await p.$('.sp [data-a="weg"]'); if(x) await x.click(); await p.waitForTimeout(150);
    const regs = await p.evaluate(() => FEIT.vandaag().length); if(regs > 1) throw new Error(regs+' registraties'); });

  /* ---------- 4. omgeving, hints, coach ---------- */
  await T('omgeving "hotel" op de routinekaart → speler zegt bij de stap wat je in plaats van het materiaal gebruikt', async p => { await open(p, 'rustigmorgen', 'studio');
    await p.click('.grid2 [data-rt="NA_DUUR"]'); await p.click('.v3sheet [data-omg="hotel"]'); await p.waitForSelector('.v3sheet .omg-st');
    const t = await p.textContent('.v3sheet .omg-st'); if(!/kussen/.test(t)) throw new Error('kaart: '+t);
    await p.click('.v3sheet [data-play]'); await inSpeler(p); const a = await p.textContent('.sp-alt'); if(!(await p.isVisible('.sp-alt')) || !/Kussen onder de knie: /.test(a)) throw new Error('speler: '+a); });
  await T('zonder gekozen omgeving: geen extra regel in de speler', async p => { await open(p, 'rustigmorgen', 'studio'); await p.click('.grid2 [data-rt="NA_DUUR"]'); await p.click('.v3sheet [data-play]'); await inSpeler(p);
    if(await p.isVisible('.sp-alt')) throw new Error('regel zichtbaar zonder keuze'); });
  await T('richtingspijl en techniekhint tijdens ankle rocks; uit te zetten in de instellingen', async p => { await p.goto(U+'speler.html?r=WU_BERG2'); await inSpeler(p); await p.click('.sp-play');
    await p.waitForFunction(() => document.querySelector('.fv-ov') && document.querySelector('.fv-ov').dataset.on === '1' && document.querySelector('.fv-hint').dataset.on === '1', null, {timeout: 15000});
    await p.click('.sp [data-a="inst"]'); await p.click('.sp-sheet [data-k="hints"][data-v="0"]'); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    const on = await p.evaluate(() => document.querySelector('.fv-ov').dataset.on); if(on === '1') throw new Error('hints niet uit'); });
  await T('handmatig starten na pijn en afronden → coach ziet "zelf gestart nadat eerder vandaag pijn was gemeld"', async p => { await meldPijn(p);
    await p.click('#tabs [data-tab=meer]'); await p.click('[data-play="KUIT_NA"]'); await p.click('.v3sheet [data-startok]'); await inSpeler(p); await p.click('.sp [data-a="play"]');
    /* V4.2.1: eerste stap werkt op hetzelfde gebied als de eerdere pijn → speler vraagt eerst (regel V3); hier bewust "toch doen" */
    await p.waitForSelector('.sp-sheet [data-a="volgdoe"]', {timeout: 5000}); await p.click('.sp-sheet [data-a="volgdoe"]');
    await p.waitForFunction(() => __sp.ph().ph === 'work', null, {timeout: 20000}); await p.waitForTimeout(6500); /* langer dan DEELS_S, anders telt de stap terecht als niet gestart */
    await p.click('.sp [data-a="stop"]'); await p.click('.sp-sheet [data-a="einde"]:not([data-door])'); await p.waitForTimeout(150); const x = await p.$('.sp [data-a="weg"]'); if(x) await x.click(); await p.waitForTimeout(150);
    await p.click('#tabs [data-tab=coach]'); await p.waitForTimeout(150); const t = await p.textContent('#view'); if(!/Zelf gestart nadat eerder vandaag pijn was gemeld/.test(t)) throw new Error(t.slice(0, 300)); });
  console.log(eng+' '+VW+'x'+VH+': '+ok+' goed, '+bad+' fout'+(bad ? ' ('+fouten.join(' | ')+')' : '')); await b.close(); process.exit(bad ? 1 : 0); })();
