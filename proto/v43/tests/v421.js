// V4.2.1 · pijnblokkade in de speler, kalender (ISO-weken) en ontbrekend versus "geen klachten". Echte klikken; interne staat alleen gelezen.
// node proto/v43/tests/v421.js
const pw = require('playwright');
const U = 'http://localhost:8767/proto/v43/';
(async () => {
  const b = await pw.chromium.launch(); let ok = 0, bad = 0;
  const T = async (n, f) => { const c = await b.newContext({viewport:{width:390, height:844}}); const p = await c.newPage(); const err = []; p.on('pageerror', e => err.push(e.message));
    try { await f(p); if(err.length) throw new Error('JS-fout: '+err[0]); ok++; console.log('ok   '+n); } catch(e){ bad++; console.log('FOUT '+n+': '+e.message.split('\n')[0]); } await c.close(); };
  const S = (p, f, a) => p.evaluate(f, a);
  const tot = (p, f, ms) => p.waitForFunction(f, null, {timeout: ms || 15000});
  const ok_ = (c, m) => { if(!c) throw new Error(m); };
  const sp = async (p, r) => { await p.goto(U+'speler.html?r='+r+'&snel=1'+(/^(KUIT_NA|MOB_ENKEL_[AC])$/.test(r) ? '&s=rustigmorgen' : '')); await p.waitForSelector('.sp .sp-play'); };
  const pijnHier = async p => { await p.click('.sp [data-a="stop"]'); await p.click('.sp-sheet [data-a="pijnnu"]'); await p.waitForSelector('.sp-sheet [data-a="pijnoef"]'); await p.click('.sp-sheet [data-a="pijnoef"]'); };
  const st = p => S(p, () => ({sheet: __sp.sheet, k: __sp.w().k, side: __sp.w().side || null, ph: __sp.ph().ph, paused: __sp.paused, rec: __sp.rec.map(r => r.reden || (r.skip ? 'x' : ''))}));

  /* ---------- pijnblokkade (regel V3, voorstel) ---------- */
  await T('V3 · pijn bij ankle rocks links: kuitheffing links begint niet vanzelf, venster met drie keuzes', async p => { await sp(p, 'KUIT_NA');
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); await pijnHier(p); await tot(p, () => __sp.sheet === 'pijnvolg');
    const s = await st(p); ok_(s.k === 'calfslow' && s.side === 'L' && s.paused && s.ph !== 'work', JSON.stringify(s));
    const knoppen = await p.$$eval('.sp-sheet .sh-act button', xs => xs.map(x => x.dataset.a)); ok_(knoppen.join() === 'volgskip,volgdoe,volgeinde', knoppen.join());
    await p.waitForTimeout(1500); ok_((await st(p)).ph !== 'work', 'liep toch door'); });
  await T('V3 · "overslaan" slaat alleen de linkerkant over (twee sets); rechts gaat door', async p => { await sp(p, 'KUIT_NA');
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); await pijnHier(p); await tot(p, () => __sp.sheet === 'pijnvolg'); await p.click('.sp-sheet [data-a="volgskip"]');
    const s = await st(p); ok_(s.k === 'calfslow' && s.side === 'R' && !s.sheet, JSON.stringify(s)); ok_(s.rec[2] === 'pijn-gebied' && s.rec[4] === 'pijn-gebied' && s.rec[3] === '' && s.rec[5] === '', s.rec.join('|'));
    const r = await S(p, () => __sp.result()); ok_(r.redenen.includes('pijn') && r.redenen.includes('pijn-gebied') && r.pijn.length === 1, JSON.stringify(r.redenen));
    const zin = await S(p, () => __sp.coachZin(Object.assign(__sp.result(), {naarCoach: true, status: 'gedeeltelijk'}))); ok_(/hetzelfde gebied als de pijn/.test(zin), zin); });
  await T('V3 · "toch doen" start de stap en vraagt het niet nog eens bij de tweede set', async p => { await sp(p, 'KUIT_NA');
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); await pijnHier(p); await tot(p, () => __sp.sheet === 'pijnvolg'); await p.click('.sp-sheet [data-a="volgdoe"]');
    await tot(p, () => __sp.ph().ph === 'work' && __sp.w().k === 'calfslow'); const log = []; for(let i = 0; i < 80; i++){ const s = await st(p); if(s.sheet) log.push(s.sheet+':'+s.k+s.side); if(s.ph === 'done') break; await p.waitForTimeout(250); }
    ok_(!log.some(x => x.startsWith('pijnvolg')), log.join(',')); });
  await T('V3 · "routine beëindigen" sluit af als afgebroken wegens pijn', async p => { await sp(p, 'KUIT_NA');
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); await pijnHier(p); await tot(p, () => __sp.sheet === 'pijnvolg'); await p.click('.sp-sheet [data-a="volgeinde"]');
    await tot(p, () => __sp.ph().ph === 'done'); const r = await S(p, () => __sp.result()); ok_(r.status === 'afgebroken' && r.gestoptDoor === 'pijn', r.status+' '+r.gestoptDoor); });
  await T('V3 · alleen overlap blokkeert: elke latere stap wordt geblokkeerd precies als zijn gebied overlapt en de kant past', async p => { await sp(p, 'WU_BERG2');
    await p.click('.sp-play'); await tot(p, () => __sp.ph().ph === 'work'); await pijnHier(p); await p.waitForTimeout(400);
    const r = await S(p, () => { const sp = window.__sp, b0 = sp.pijnBronnen()[0], fout = []; let blok = 0, vrij = 0;
      sp.W.forEach((w, i) => { if(w.item === b0.item || !w.k) return; const gb = VW.gebieden(w.k); const moet = gb.some(g => b0.gb.includes(g)) && (!b0.kant || !w.side || b0.kant === w.side);
        const is = !!sp.pijnRaakt(i); if(is !== moet) fout.push(w.k+(w.side || '')+' '+is+'≠'+moet); is ? blok++ : vrij++; });
      return {fout, blok, vrij, bron: b0.k+' '+b0.gb.join(',')}; });
    ok_(!r.fout.length, r.fout.join('; ')); ok_(r.vrij > 0, 'geen enkele vrije stap om te controleren: '+JSON.stringify(r)); });
  await T('V3 · pijn eerder vandaag (o.pijn.plekken) blokkeert ook de eerste stap van een nieuwe routine voor dat gebied', async p => { await sp(p, 'KUIT_NA');
    await S(p, () => { __sp.o.pijn = {ks:['anklerock'], plekken:[{k:'anklerock', naam:'Ankle rocks', kant:'L'}], meldingen:[]}; });
    await p.click('.sp-play'); await p.waitForTimeout(400); const s = await st(p); ok_(s.sheet === 'pijnvolg' && s.k === 'anklerock' && s.side === 'L', JSON.stringify(s));
    ok_(/vandaag pijn/.test(await p.textContent('.sp-sheet')), 'tekst'); });
  await T('V3 · app geeft de plekken van eerdere pijn door aan de speler', async p => { await p.goto(U+'index.html?s=rustigmorgen#vandaag'); await p.waitForSelector('#view *');
    const r = await S(p, () => { const src = document.querySelector('script[src="app3.js"]'); return !!src; }); ok_(r, '');
    const code = require('fs').readFileSync(__dirname+'/../app3.js', 'utf8'); ok_(/plekken: \[\]\.concat\(\.\.\.v\.meldingen\.map\(m => m\.plekken/.test(code), 'pijnInfo zonder plekken'); });

  /* ---------- kalender ---------- */
  await T('kalender · ISO-weken: 2026 heeft 53 weken, 4 jan 2027 is week 1, geen week 54 of 55', async p => { await p.goto(U+'index.html?s=rustdag#studio'); await p.waitForSelector('#view *');
    const r = await S(p, () => { const G = window.VG; const fout = []; const chk = (d, w) => { if(G.wk(d) !== w) fout.push(d+' '+G.wk(d)+' ≠ '+w); };
      chk('2026-12-24','2026-W52'); chk('2026-12-28','2026-W53'); chk('2027-01-03','2026-W53'); chk('2027-01-04','2027-W01'); chk('2025-12-29','2026-W01'); chk('2021-01-03','2020-W53'); chk('2024-12-30','2025-W01');
      if(G.weeksInJaar(2026) !== 53 || G.weeksInJaar(2025) !== 52 || G.weeksInJaar(2027) !== 52) fout.push('weken per jaar');
      if(G.plus('2026-W52', 1) !== '2026-W53' || G.plus('2026-W53', 1) !== '2027-W01' || G.plus('2026-W50', 5) !== '2027-W02') fout.push('plus');
      for(let j = 2020; j < 2032; j++) for(let d = 0; d < 400; d++){ const t = new Date(Date.UTC(j, 0, 1) + d * 864e5); const k = G.wk(t.toISOString().slice(0, 10)); const n = G.nr(k); if(n < 1 || n > 53 || (n === 53 && G.weeksInJaar(+k.slice(0, 4)) !== 53)) { fout.push('ongeldig '+k); break; } }
      return fout; }); ok_(!r.length, r.join('; ')); });
  await T('kalender · Voortgang toont nergens week 54 of hoger; de volgende hertest (wk 52 + 3) is wk 2 van 2027, met datums', async p => { await p.goto(U+'index.html?s=rustdag#studio'); await p.waitForSelector('#view *'); await p.click('[data-stab="ontw"]'); await p.waitForTimeout(300);
    const t = (await p.textContent('#view')).replace(/\s+/g, ' '); ok_(!/wk (5[4-9]|[6-9]\d)\b/.test(t), t.match(/wk (5[4-9]|[6-9]\d)/)); ok_(/Volgende: wk 2 van 2027 \(11 jan – 17 jan\)/.test(t), 'volgende hertest'); ok_(!/wk 55/.test(t), 'wk 55');
    const exp = (await p.textContent('.ontw-export')).replace(/\s+/g, ' '); ok_(!/wk (5[4-9])/.test(exp), exp); });
  await T('kalender · lopende week telt niet mee in percentages en is gemarkeerd', async p => { await p.goto(U+'index.html?s=rustdag#studio'); await p.waitForSelector('#view *'); await p.click('[data-stab="ontw"]');
    const r = await S(p, () => { const e = PROG42.evalueer(PROG42.T); return {n: PROG42.T.sessies.length, laatste: PROG42.T.sessies[PROG42.T.sessies.length - 1].wk, vandaag: VG.VANDAAG, f: e.feiten[2]}; });
    ok_(r.laatste !== r.vandaag && /telt nog niet mee/.test(r.f), JSON.stringify(r)); ok_(await p.$('.bars .b.lopend'), 'geen markering lopende week'); });

  /* ---------- ontbrekend ≠ geen klachten ---------- */
  await T('ontbrekend · week zonder antwoord op de pijnvraag toont "?", niet ✓; week zonder tik toont een gat, geen 0', async p => { await p.goto(U+'index.html?s=rustdag#studio'); await p.waitForSelector('#view *'); await p.click('[data-stab="ontw"]');
    const r = await S(p, () => { const w45 = VG.week('2026-W45'), w48 = VG.week('2026-W48'), w46 = VG.week('2026-W46'); return {p45: VG.pijnStatus(w45), p48: VG.pijnStatus(w48), p46: VG.pijnStatus(w46), v48: w48.vrij, gaten: document.querySelectorAll('.dots i.gat').length, onb: document.querySelectorAll('.dots i.pj-onb').length, nee: document.querySelectorAll('.dots i.pj-nee').length}; });
    ok_(r.p45 === 'deels onbekend' && r.p48 === 'deels onbekend' && r.p46 === 'nee' && r.v48 === null, JSON.stringify(r)); ok_(r.gaten === 2 && r.onb === 2 && r.nee === 6, JSON.stringify(r)); });
  await T('ontbrekend · een week zonder enige sessie is "geen sessie", nooit "geen pijn"', async p => { await p.goto(U+'index.html?s=rustdag#studio'); await p.waitForSelector('#view *');
    const r = await S(p, () => VG.pijnStatus(VG.week('2026-W40'))); ok_(r === 'geen sessie', r); });
  await T('ontbrekend · traject en weekreview noemen de onbeantwoorde pijnvragen en zeggen dat ze niet als "geen klachten" tellen', async p => { await p.goto(U+'index.html?s=rustdag#studio'); await p.waitForSelector('#view *'); await p.click('[data-stab="ontw"]');
    const t = (await p.textContent('.tr42')).replace(/\s+/g, ' '), e = (await p.textContent('.ontw-export')).replace(/\s+/g, ' ');
    ok_(/2 keer niet gevraagd of niet beantwoord/.test(t) && /telt niet als "geen klachten"/.test(t), 'traject'); ok_(/Niet gevraagd of niet beantwoord: 1× in wk 45, 1× in wk 48/.test(e), e); });

  /* ---------- consistentie en geen automatische verzwaring ---------- */
  await T('één bron · meetzin onder de grafiek = weekreview; aanleiding traject = aandachtspunt; geen vaste cijfers meer', async p => { await p.goto(U+'index.html?s=rustdag#studio'); await p.waitForSelector('#view *'); await p.click('[data-stab="ontw"]');
    const z = (await p.textContent('.ktw-zin')).replace(/\s+/g, ' '), e = (await p.textContent('.ontw-export')).replace(/\s+/g, ' '), m = await S(p, () => VG.metingZin());
    ok_(z.includes(m) && e.includes(m), 'meetzin verschilt'); const a = await S(p, () => [PROG42.T.aanleiding, V3.FOCUS[0].bron]); ok_(a[0].startsWith(a[1]), a.join(' | '));
    ok_(!/zes metingen|1,5 cm toegenomen|3,5 tot 4 cm/.test(await p.textContent('#view')), 'oude vaste tekst'); });
  await T('V4 · uitblijvende vooruitgang verzwaart nooit vanzelf (alle combinaties)', async p => { await p.goto(U+'index.html?s=rustdag#studio'); await p.waitForSelector('#view *');
    const r = await S(p, () => { const fout = []; const T0 = PROG42.T; for(const fun of [null, 'ja', 'minder', 'nee']) for(const extra of [0, 1, 2]) for(const n of [2, 3, 4, 5]){
        const m = T0.metingen.slice(0, 1).concat(Array.from({length: n - 1}, (_, i) => ({wk: VG.plus(T0.metingen[0].wk, 3 * (i + 1)), L: T0.metingen[0].L + (i % 2) * 0.5, R: 11})));
        const e = PROG42.evalueer(Object.assign({}, T0, {metingen: m}), {functioneel: fun, pijnExtra: extra});
        if(e.verzwaart !== false || /^(Voorstel: )?de zwaardere variant/i.test(e.waarom) || (/zwaarder/.test(e.waarom) && !/bewust kiezen|Niet zwaarder|verzwaart niets/.test(e.waarom))) fout.push(fun+'/'+extra+'/'+n+': '+e.waarom); }
      return fout; }); ok_(!r.length, r[0]); });

  console.log('chromium: '+ok+' goed, '+bad+' fout'); await b.close(); process.exit(bad ? 1 : 0);
})();
