// V4.3.1 · de acceptatietestpagina zelf, de speler bij een kapotte of trage video, en terug na afsluiten.
// node proto/v43/tests/acc431.js   (vereist de Range-server op poort 8768 voor de videotests; zie LEESMIJ)
const pw = require('playwright');
const U = 'http://localhost:'+(process.env.PORT || 8768)+'/proto/v43/';
const UA = {
  claude: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Claude/1.261221.51',
  safari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1',
  crios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1',
  pwa: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' };
const STATUS = ['geslaagd', 'mislukt', 'handmatig', 'niet getest'];
(async () => {
  const b = await pw.chromium.launch(); let ok = 0, bad = 0;
  const T = async (n, f, o) => { const c = await b.newContext(Object.assign({viewport:{width:390, height:844}}, o || {})); const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
    try { await f(p, c); if(err.length) throw new Error('JS-fout: '+err[0]); ok++; console.log('ok   '+n); } catch(e){ bad++; console.log('FOUT '+n+': '+e.message.split('\n')[0]); } await c.close(); };
  const ok_ = (c, m) => { if(!c) throw new Error(m); };
  const klaar = p => p.waitForFunction(() => !__acc.bezig() && __acc.S().eind, null, {timeout:300000});

  await T('Testpagina · twee keer op Start: één ronde, één run-ID, elke test precies één keer, alleen de vier statussen', async p => {
    await p.goto(U+'iphone-v43.html?slotms=1500'); await p.click('#go'); await p.click('#go', {force:true, timeout:1000}).catch(() => {}); await p.evaluate(() => document.querySelector('#go').click());
    ok_(await p.isDisabled('#go'), 'startknop niet geblokkeerd tijdens een ronde'); const id1 = await p.evaluate(() => __acc.S().runId); await klaar(p);
    const r = await p.evaluate(() => ({id:__acc.S().runId, n:__acc.T.length, rijen:document.querySelectorAll('#auto .t').length, ids:[...document.querySelectorAll('#auto .t')].map(x => x.dataset.t), st:__acc.T.map(t => (__acc.S().auto[t.id] || {}).s), out:document.querySelector('#out').value}));
    ok_(r.id === id1 && /^R-/.test(r.id), 'run-ID veranderde tijdens de ronde'); ok_(r.rijen === r.n && new Set(r.ids).size === r.n, 'dubbele of ontbrekende rijen: '+r.rijen+'/'+r.n);
    ok_(r.st.every(s => STATUS.includes(s)), 'onbekende status: '+r.st.join(','));
    ok_(/versie 4\.3\.1/.test(r.out) && !/4\.2\.1/.test(r.out), 'verkeerde versie in het rapport'); ok_(r.out.includes(r.id) && /start 20\d\d-.*eind 20\d\d-/.test(r.out), 'run-ID of start/eind ontbreekt');
    for(const t of ['range', 'v-anklerock', 'v-wgs', 'v-stepdown', 'v-wallcalf', 'v-legswing', 'v-hfreach', 'v-catcow', 'v-birddog', 'kapot', 'traag']) ok_((await p.evaluate(k => __acc.S().auto[k].s, t)) === 'geslaagd', t+': '+(await p.evaluate(k => JSON.stringify(__acc.S().auto[k]), t)));
    ok_((await p.evaluate(() => __acc.S().auto.piep.s)) === 'handmatig', 'piep is zonder bevestiging geslaagd: API-beschikbaarheid is geen bewijs');
    ok_((await p.$$('#stage video, #stage iframe')).length === 0, 'video of kader blijft achter na de ronde');
    /* één mislukte test opnieuw: run-ID blijft, alleen die rij verandert */
    const voor = await p.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(__acc.S().auto).filter(([k]) => k !== 'slot'))));
    await p.click('[data-t="slot"] [data-opnieuw]'); await p.waitForFunction(() => !__acc.bezig() && __acc.S().auto.slot.s !== 'bezig');
    const na = await p.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(__acc.S().auto).filter(([k]) => k !== 'slot'))));
    ok_(voor === na, 'opnieuw testen veranderde andere tests'); ok_((await p.evaluate(() => __acc.S().runId)) === r.id, 'opnieuw testen maakte een nieuwe run-ID');
    /* handmatig bevestigen van de piep */
    await p.click('[data-hb="piep"][data-v="geslaagd"]'); ok_((await p.evaluate(() => __acc.S().auto.piep.s)) === 'geslaagd', 'bevestigen werkt niet'); });

  await T('Testpagina · een ronde die je verlaat, staat daarna niet op "bezig" maar op "niet getest"', async p => {
    await p.goto(U+'iphone-v43.html'); await p.click('#go'); await p.waitForFunction(() => (__acc.S().auto['v-anklerock'] || {}).s === 'bezig', null, {timeout:20000}); await p.reload();
    const st = await p.evaluate(() => Object.values(__acc.S().auto).map(x => x.s)); ok_(!st.includes('bezig'), 'nog op bezig'); ok_(!(await p.isDisabled('#go')), 'startknop blijft geblokkeerd'); });

  await T('Testpagina · handmatige checklist blijft bewaard na een link openen en terugkomen', async p => {
    await p.goto(U+'iphone-v43.html'); await p.click('[data-hc="terug"] [data-v="mislukt"]'); await p.click('[data-hc="terug"] a'); await p.waitForURL(/speler\.html/); await p.goBack(); await p.waitForSelector('[data-hc="terug"]');
    ok_((await p.getAttribute('[data-hc="terug"] [data-v="mislukt"]', 'aria-pressed')) === 'true', 'keuze kwijt'); ok_(/\[MISLUKT\] Na het afsluiten/.test(await p.inputValue('#out')), 'keuze niet in het rapport');
    ok_((await p.$$('[data-hc]')).length >= 28, 'checklist onvolledig'); });

  for(const [k, verwacht, ronde] of [['claude', /Claude-app/, /geen van beide/], ['safari', /^Safari$/, /^A /], ['crios', /Chrome op iOS/, /geen van beide/], ['pwa', /beginscherm/, /^B /]])
    await T('Testpagina · herkenning '+k+': juiste browser en ronde', async p => {
      if(k === 'pwa') await p.addInitScript(() => Object.defineProperty(navigator, 'standalone', {get:() => true}));
      await p.goto(U+'iphone-v43.html'); const e = await p.evaluate(() => __acc.ENV); ok_(verwacht.test(e.browser), 'browser: '+e.browser); ok_(ronde.test(e.ronde), 'ronde: '+e.ronde); ok_(e.iosV === '18.7', 'iOS-versie: '+e.iosV);
      const w = await p.textContent('#waarsch'); ok_(k === 'claude' ? /geen Safari/.test(w) : !/geen Safari/.test(w), 'waarschuwing klopt niet: '+w); }, {userAgent:UA[k], hasTouch:true, isMobile:true});

  await T('Speler · kapotte video: terugval met reden, geen zwart vlak, instructie blijft', async p => {
    await p.goto(U+'speler.html?k=anklerock&s=rustigmorgen&videofout=1'); await p.waitForFunction(() => window.__sp && __sp.vidFail.anklerock, null, {timeout:8000});
    const r = await p.evaluate(() => ({fv:!document.querySelector('.fv') || document.querySelector('.fv').hidden, f2:getComputedStyle(document.querySelector('.f2')).display, naam:document.querySelector('.sp').innerText}));
    ok_(r.fv, 'videovlak nog zichtbaar'); ok_(r.f2 !== 'none', 'geen 2D-terugval'); ok_(/ankle rocks/i.test(r.naam), 'oefening niet meer in beeld'); });

  await T('Speler · video komt 20 s niet: meteen de foto van de beginhouding, na 10 s een melding, daarna neemt de video het over', async p => {
    await p.route('**/anklerock.mp4', r => setTimeout(() => r.continue().catch(() => {}), 16000)); await p.route('**/anklerock.webm', r => setTimeout(() => r.continue().catch(() => {}), 16000));
    const t0 = Date.now(); await p.goto(U+'speler.html?k=anklerock&s=rustigmorgen', {waitUntil:'commit'});
    await p.waitForFunction(() => { const i = document.querySelector('.fv-still'); return i && !i.hidden && i.naturalWidth > 0; }, null, {timeout:3000, polling:50}); const tFoto = Date.now() - t0;
    ok_(tFoto < 1500, 'beginhouding pas na '+tFoto+' ms');
    await p.waitForFunction(() => /laadt nog/.test(document.querySelector('.sp-src').textContent), null, {timeout:13000});
    ok_(!(await p.evaluate(() => __sp.vidFail.anklerock)), 'trage video als kapot gemarkeerd');
    await p.waitForFunction(() => document.querySelector('.fv').dataset.klaar === '1', null, {timeout:20000}); await p.waitForTimeout(200);
    ok_(!/laadt nog/.test(await p.textContent('.sp-src')), 'melding blijft staan nadat de video er is'); });

  await T('Speler · afsluiten na een link vanuit de app gaat terug; een losse link gaat naar de Studio, niet weer naar de beginhouding', async p => {
    await p.goto(U+'index.html?s=rustigmorgen#studio'); await p.waitForSelector('.st-head');
    await p.evaluate(u => { const a = document.createElement('a'); a.href = u; a.id = 'xl'; a.textContent = 'x'; document.body.appendChild(a); }, U+'speler.html?k=anklerock&s=rustigmorgen'); await p.click('#xl');
    await p.waitForSelector('.sp [data-a="stop"]'); await p.click('.sp [data-a="stop"]'); await p.waitForURL(/index\.html.*#studio/, {timeout:5000});
    await p.goto(U+'speler.html?k=anklerock&s=rustigmorgen'); await p.waitForSelector('.sp [data-a="stop"]'); await p.click('.sp [data-a="stop"]');
    await p.waitForURL(/index\.html\?s=rustigmorgen#studio/, {timeout:5000}); await p.waitForSelector('.st-head'); });

  console.log('\n'+ok+' geslaagd, '+bad+' mislukt'); await b.close(); process.exit(bad ? 1 : 0);
})();
