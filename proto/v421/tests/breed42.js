/* V4.1 · brede controle: alle 20 scenario's via Vandaag, elke startknop die daar staat echt geklikt, op vijf schermformaten,
// V4.2.1: tests die een rustdag mét kuitvoorstel nodig hebben gebruiken nu het scenario 'rustigmorgen'. In 'rustdag' is morgen een drempeltraining; daar stelt de module de kuitroutine terecht niet meer voor (zie regels3_v4 en vw421).
   plus axe-core op de belangrijkste schermen. Draai: node proto/v421/tests/breed41.js [pad naar axe.min.js] */
const pw = require('playwright'); const fs = require('fs');
const U = 'http://localhost:8767/proto/v421/'; const AXE = process.argv[2];
const MATEN = [[320, 568, 'iPhone SE (1e gen.)'], [390, 844, 'iPhone 13–15'], [430, 932, 'iPhone Pro Max'], [844, 390, 'liggend'], [820, 1180, 'iPad']];
(async () => {
  const b = await pw.chromium.launch(); let ok = 0, bad = 0; const fout = [];
  const T = async (n, f) => { try { await f(); ok++; } catch(e){ bad++; fout.push(n+': '+e.message.split('\n')[0]); console.log('FOUT '+n+': '+e.message.split('\n')[0]); } };
  // 1. scenario's × startknoppen
  const c0 = await b.newContext({viewport: {width: 390, height: 844}}); const p0 = await c0.newPage(); await p0.goto(U+'index.html'); const SC = await p0.evaluate(() => Object.keys(V3.SCEN3)); await c0.close();
  let starts = 0;
  for(const s of SC){
    await T('scenario '+s, async () => { const c = await b.newContext({viewport: {width: 390, height: 844}}); const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
      await p.goto(U+'index.html?s='+s); await p.waitForSelector('#view *'); await p.waitForTimeout(200);
      const n = (await p.$$('#view [data-play], #view [data-oefen]')).length;
      for(let i = 0; i < n; i++){ const bt = (await p.$$('#view [data-play], #view [data-oefen]'))[i]; if(!bt || !(await bt.isVisible())) continue; await bt.click(); await p.waitForTimeout(150);
        const ok2 = await p.$('.v3sheet [data-startok]'); if(ok2) await ok2.click();
        await p.waitForSelector('.sp .sp-play', {timeout: 4000}); const src = await p.textContent('.sp-src'); if(!src) throw new Error('geen bronlabel bij knop '+i); starts++;
        await p.click('.sp [data-a="stop"]'); await p.waitForTimeout(80); const e1 = await p.$('.sp-sheet:not([hidden]) [data-a="einde"]:not([data-door])'); if(e1) await e1.click(); await p.waitForTimeout(80);
        const w = await p.$('.sp [data-a="weg"]'); if(w) await w.click(); await p.waitForTimeout(120); if(await p.$('.sp')) throw new Error('speler sluit niet'); }
      if(err.length) throw new Error(err[0]); await c.close(); }); }
  console.log("scenario's: "+SC.length+', startknoppen geklikt: '+starts);
  // 2. schermformaten: geen horizontale scroll, bedieningsknoppen binnen beeld en minstens 44 px
  for(const [w, h, n] of MATEN){
    await T('formaat '+n, async () => { const c = await b.newContext({viewport: {width: w, height: h}}); const p = await c.newPage();
      await p.goto(U+'index.html?s=rustigmorgen'); await p.waitForTimeout(300); const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if(ov > 1) throw new Error('Vandaag scrolt '+ov+' px horizontaal');
      await p.click('.rm-card [data-play]'); await p.waitForSelector('.sp .sp-play'); await p.waitForTimeout(400);
      const r = await p.evaluate(() => { const o = []; for(const s of ['.sp-play', '.sp [data-a="skip"]', '.sp [data-a="prev"]', '.sp [data-a="stop"]', '.sp [data-a="inst"]']){ const e = document.querySelector(s); const b = e.getBoundingClientRect();
          if(b.bottom > innerHeight + 1 || b.right > innerWidth + 1 || b.top < -1) o.push(s+' buiten beeld'); if(b.width < 44 || b.height < 44) o.push(s+' kleiner dan 44 px ('+Math.round(b.width)+'×'+Math.round(b.height)+')'); }
        const fig = document.querySelector('.sp-fig').getBoundingClientRect(); if(fig.height < 150) o.push('figuur maar '+Math.round(fig.height)+' px hoog'); return o; });
      await p.screenshot({path: '/tmp/claude-0/s/254591519460/scratchpad/v42shots/maat_'+w+'x'+h+'.png'});
      if(r.length) throw new Error(r.join('; ')); await c.close(); }); }
  // 3. toegankelijkheid (axe-core), serieuze en kritieke bevindingen
  if(AXE && fs.existsSync(AXE)){ const src = fs.readFileSync(AXE, 'utf8');
    const SCHERM = [['Vandaag', async p => {}], ['Studio', async p => { await p.click('#tabs [data-tab=meer]'); await p.click('[data-go=studio]'); }], ['Routinekaart', async p => { await p.click('#tabs [data-tab=meer]'); await p.click('[data-go=studio]'); await p.click('.grid2 [data-rt="KUIT_NA"]'); }],
      ['Speler', async p => { await p.click('.rm-card [data-play]'); await p.waitForSelector('.sp .sp-play'); }], ['Pijnvraag', async p => { await p.click('.rm-card [data-play]'); await p.waitForSelector('.sp .sp-play'); await p.click('.sp [data-a="play"]'); await p.waitForTimeout(300); await p.click('.sp [data-a="stop"]'); await p.click('.sp-sheet [data-a="pijnnu"]'); await p.waitForSelector('.sp-sheet [data-a="einde"]'); await p.click('.sp-sheet [data-a="einde"]'); await p.waitForTimeout(150); await p.click('.sp [data-a="weg"]'); await p.click('#tabs [data-tab=meer]'); await p.click('[data-play="KUIT_NA"]'); await p.waitForSelector('.v3sheet [data-startok]'); }]];
    for(const [n, f] of SCHERM){
      await T('axe '+n, async () => { const c = await b.newContext({viewport: {width: 390, height: 844}}); const p = await c.newPage(); await p.goto(U+'index.html?s=rustigmorgen'); await p.waitForTimeout(300); await f(p); await p.waitForTimeout(300);
        await p.addScriptTag({content: src}); const r = await p.evaluate(async () => (await axe.run(document, {resultTypes: ['violations']})).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id+' ('+v.nodes.length+'×): '+v.nodes.slice(0, 2).map(x => x.target.join(' ')).join(' | ')));
        console.log('  axe '+n+': '+(r.length ? r.join(' ;; ') : 'geen serieuze of kritieke bevindingen')); if(r.length) throw new Error(r.length+' bevinding(en)'); await c.close(); }); } }
  else console.log('axe-core niet gevonden: toegankelijkheid niet getest');
  console.log('breed: '+ok+' goed, '+bad+' fout'); await b.close(); process.exit(bad ? 1 : 0); })();
