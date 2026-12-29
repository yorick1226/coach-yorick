'use strict';
/* v4.68 (integratiestap I3a): Herstel en mobiliteit binnen de app.
   Waarom hier en niet op een eigen pagina (hm.html, I1): de module moet nu je gegevens lezen en schrijven. Op een eigen pagina
   zou er een tweede kopie van S in het geheugen staan, en die kan je registraties overschrijven als de app in een ander
   tabblad open staat. Binnen de app is er één S, en alles gaat via de bestaande functies (setRt, enqueue, save).

   Dit bestand is de grens tussen app en module ("brug"):
   - de module krijgt alleen wat ze nodig heeft: de routines uit je plan (PLAN.routines, als kopie) en je dag als invoer
     voor de goedgekeurde regels (sessies van gisteren, vandaag en morgen, benen uit de ochtendcheck, dagen tot de A-wedstrijd);
   - de module schrijft alleen via registreer() en pijn(): een volledig afgeronde routine wordt één keer S.rt[vandaag][id], via setRt
     (afbreken, deels, overslaan of oefenen registreert niets); pijn uit de lichaamskaart gaat via setPains naar je ochtendcheck.
   De modulescripts worden pas geladen als je hem opent; met de schakelaar uit laadt en verandert er niets. */

const HM_V = '4.76.0';
const HM_JS = ['rig','render2d','oefeningen','bibliotheek','render2c','kaart2','feiten','video4','video43','routines42','voorwaarden421',
  'voortgang421','inhoud42','fiches42','progressie42','beeld4','speler3','besluiten43','data3','hm-app'];
let hmLaden = null;

function hmScript(src){ return new Promise((ok, fout) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => fout(new Error('laden mislukt: '+src)); document.body.appendChild(e); }); }
function hmLaad(){
  if(hmLaden) return hmLaden;
  /* kopie: de module past routines aan voor weergave (besluit B7); het plan van de app blijft zoals het is */
  window.PLAN_ROUT = JSON.parse(JSON.stringify(PLAN.routines || {}));
  if(!document.getElementById('hmcss')){ const l = document.createElement('link'); l.id = 'hmcss'; l.rel = 'stylesheet'; l.href = 'css/hm.css?v='+HM_V; document.head.appendChild(l); }
  hmLaden = HM_JS.reduce((p, f) => p.then(() => hmScript('js/hm/'+f+'.js?v='+HM_V)), Promise.resolve());
  hmLaden.catch(() => { hmLaden = null; });
  return hmLaden;
}

/* je dag, vertaald naar de invoer die de regels van de module verwachten */
function hmSess(d){ return PLAN ? dayItems(d).map(i => i.s) : []; }
function hmCtx(d){
  d = d || today(); const x = dailyOf(d);
  const A = (PLAN.races || []).filter(r => r.prio === 'A' && r.date >= d).sort((a, b) => a.date.localeCompare(b.date))[0];
  return {datum: d, gisteren: hmSess(addDays(d, -1)), vandaag: hmSess(d), morgen: hmSess(addDays(d, 1)),
    /* alleen wat de app echt meet: benen (1–5). Slaap en spierpijn als 1–5-score heeft de ochtendcheck niet; die regels tellen dus niet mee. */
    check: x.legs != null ? {benen: x.legs} : null,
    totA: A ? Math.round((parseD(A.date) - parseD(d)) / 864e5) : null, aNaam: A ? A.name : null,
    pijn: x.pains || null};
}

/* de enige schrijfactie van de module */
function hmRegistreer(res){
  if(!res || !res.telt || res.status !== 'voltooid') return {ok: false, zin: 'Niet geregistreerd: alleen een volledig afgeronde routine telt als gedaan.'};
  if(!PLAN.routines || !PLAN.routines[res.id]) return {ok: false, zin: 'Niet geregistreerd: deze routine staat niet in je plan.'};
  const d = today(), al = rtDone(d, res.id);
  if(!al) setRt(d, res.id, true);
  return {ok: true, al, zin: al ? 'Stond vandaag al als gedaan; niet dubbel geregistreerd.' : 'Geregistreerd als gedaan voor vandaag.'};
}

/* v4.68 (I3b): de tweede schrijfactie. Pijn uit de lichaamskaart komt in hetzelfde veld als je ochtendcheck (S.daily[vandaag].pains),
   via setPains (besluit 26 december: geen eigen pijnveld). Alleen plekken uit PAIN_LOCS, score 0–10; 0 haalt de plek weg.
   Bestaande plekken van vandaag blijven staan. Komen twee kaartgebieden op dezelfde plek uit (bijv. "Anders"), dan telt de hoogste score van vandaag. */
function hmPijn(loc, score){
  if(!PAIN_LOCS.includes(loc)) return {ok: false, zin: 'Onbekende plek.'};
  score = Math.round(+score); if(!(score >= 0 && score <= 10)) return {ok: false, zin: 'Score moet tussen 0 en 10 liggen.'};
  const d = today(), p = Object.assign({}, dailyOf(d).pains || {});
  if(score === 0) delete p[loc]; else p[loc] = score;
  setPains(d, p);
  if(typeof VEILIG !== 'undefined' && VEILIG.aan(S) && score > 0){ VEILIG.meld(S, {plek: loc, score, bron: 'routine', nieuw: true}); save(); veiligHerzie(); }
  return {ok: true, pains: p, zin: score === 0 ? loc+' weggehaald uit je ochtendcheck van vandaag.' : loc+' '+score+'/10 staat in je ochtendcheck van vandaag.'+(score >= 4 ? ' Vanaf 4 is je dag rood: niet belasten op die plek.' : '')};
}

/* v4.72 (Yorick, 26 dec): kaart 'Herstel vandaag' op Vandaag.
   De keuze komt uit de module zelf (V3.advies3), met dezelfde voorwaarden (VW.mag) als overal in de module.
   Invoer is alleen wat de app echt weet: je plan (gisteren, vandaag, morgen), benen en pijn uit je ochtendcheck.
   Slaap, spierpijn, weekbelasting, Oura en aandachtspunten geeft de app niet mee; die regels vuren dus niet.
   De module laadt hiervoor stil na het tekenen van Vandaag (zonder video's). */
const hmHoofd = L => (L || []).filter(s => s && s.t !== 'rest').sort((a, b) => ((b.min || 0) + (b.km || 0) * 6) - ((a.min || 0) + (a.km || 0) * 6))[0] || null;
function hmAdvies(d){ if(!window.V3 || !V3.advies3 || !window.VW) return null; d = d || today();
  const c = hmCtx(d), x = dailyOf(d), p = x.pains || {}, pv = Object.values(p).filter(v => typeof v === 'number');
  const gemeld = x.rd != null || x.sl != null || x.legs != null || pv.length > 0;
  const ck = gemeld ? {benen: x.legs, pijn: Math.max(0, x.pain || 0, ...pv), rug: p['Onderrug'] || 0} : null;
  try { return V3.advies3({vandaag: c.vandaag.filter(s => s.t !== 'rest'), gisteren: hmHoofd(c.gisteren), morgen: hmHoofd(c.morgen), check: ck}, null); }
  catch(e){ return {fout: String(e && e.message || e)}; } }
function hmDagHtml(d, a){
  if(!a) return '<p class="small">Onvoldoende gegevens.</p>';
  if(a.fout) return '<p class="small">Dit kon de app vandaag niet bepalen ('+esc(a.fout)+'). Open herstel en mobiliteit via Meer.</p>';
  const wu = new Set(); for(const i of dayItems(d)) for(const k of (wuFor(i.s) || [])) if(k) wu.add(k);
  const it = (a.items || []).filter(x => x.rt && PLAN.routines && PLAN.routines[x.rt] && !wu.has(x.rt));
  /* v4.74.2 K1: met de vlag aan raadt de kaart geen routine aan die de poort daarna tegenhoudt; V1 (pijn ≥ 4) blijft gewoon gelden */
  const vt = typeof veiligOordeel === 'function' ? it.map(x => [x, veiligOordeel(x.rt, d)]).filter(([, o]) => o && o.stop) : [];
  for(const [x, o] of vt) if(o.status === 'URGENT') it.splice(it.indexOf(x), 1);   /* v4.74.7: bij een klacht blijft hij staan, met het advies erbij */
  let h = '<p class="v6hmk"><b>'+esc(a.kop)+'</b></p><p class="small">'+esc(String(a.tekst || '').replace(/^Optioneel, optioneel /, 'Optioneel '))+'</p>';
  if(it.length) h += '<div class="v6menu v6hmit">'+it.map(x => { const r = PLAN.routines[x.rt], on = rtDone(d, x.rt), kijk = x.modus === 'bekijken';
      return v6Li('data-hmrt="'+x.rt+'"', on ? '✓' : kijk ? '◎' : '▷', r.n.replace('Mobiliteit · ', 'Mobiliteit '), (r.min ? r.min+' min, ' : '')+(on ? 'vandaag gedaan' : esc(x.wanneer || '')+(x.opt && !/als je wilt/.test(x.wanneer || '') ? ', als je wilt' : '')), kijk ? 'Bekijk' : '▶'); }).join('')+'</div>';
  if(vt.length) h += '<p class="small v6hmvlg">'+vt.map(([x, o]) => '<b>'+esc(PLAN.routines[x.rt].n.replace('Mobiliteit · ', 'Mobiliteit '))+'</b>: '+esc(veiligKort(o))).join('<br>')+' <button class="btn sm" data-vlg="lijst">Open meldingen</button></p>';
  if(a.status === 'onbekend') h = '<p class="v6hmk"><b>Eerst je ochtendcheck</b></p><p class="small">Zonder benen en pijn van vandaag stelt herstel en mobiliteit niets extra voor. De warming-up en cooldown bij je training staan hierboven.</p><button class="btn" data-mcheck="'+d+'">Ochtendcheck invullen</button>';
  return h; }
function hmDagKaart(d){ setTimeout(() => hmVulDag(d), 0);
  return '<section class="card v6hmday" id="v6hmday" aria-live="polite"><h3>Herstel vandaag</h3><div id="v6hmday_b">'+(window.V3 && V3.advies3 ? '' : '<p class="small">Even kijken wat vandaag past…</p>')+'</div></section>'; }
function hmVulDag(d){ const go = () => { const el = document.getElementById('v6hmday_b'); if(el) el.innerHTML = hmDagHtml(d, hmAdvies(d)); };
  if(!document.getElementById('v6hmday_b')) return;
  if(window.V3 && V3.advies3) return go();
  (window.requestIdleCallback || (f => setTimeout(f, 200)))(() => hmLaad().then(go, () => { const el = document.getElementById('v6hmday_b'); if(el) el.innerHTML = '<p class="small">Herstel en mobiliteit kon niet laden. Probeer het later opnieuw via Meer.</p>'; })); }
function hmOpenRt(id){ hmOpen(); hmLaad().then(() => setTimeout(() => { if(window.__hm && __hm.open) __hm.open(id); }, 0)); }

window.HMAPP = {ctx: hmCtx, registreer: hmRegistreer, pijn: hmPijn, pijnNu: () => Object.assign({}, dailyOf(today()).pains || {}), gedaan: id => rtDone(today(), id), sluit: hmSluit, versie: HM_V};

function hmOpen(){
  if(!PLAN) return;   // v4.70 (I5): geen schakelaar meer
  let el = document.getElementById('hm');
  if(!el){ el = document.createElement('div'); el.id = 'hm'; el.className = 'hm'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Herstel en mobiliteit');
    el.innerHTML = '<header class="hm-kop"><div class="hrow"><button class="btn sm" id="hm_dicht" aria-label="Terug naar de app">← App</button><h1>Herstel en mobiliteit</h1><span style="width:52px"></span></div></header><main id="hm-view"><p class="mut" style="text-align:center;padding-top:20vh">Laden…</p></main>';
    document.body.appendChild(el); }
  el.hidden = false; document.body.classList.add('hm-open');
  hmLaad().then(() => { if(window.__hm && window.__hm.render) window.__hm.render(); })
    .catch(e => { document.getElementById('hm-view').innerHTML = '<div class="card"><b>Herstel en mobiliteit kon niet laden.</b><p class="small">'+esc(e.message)+'. Controleer je verbinding en probeer het opnieuw.</p></div>'; });
}
function hmSluit(){
  const el = document.getElementById('hm'); if(!el) return;
  if(window.__sp) return;   // eerst de speler sluiten (die heeft een eigen sluitknop met registratie)
  if(window.__hm && window.__hm.dicht) window.__hm.dicht();
  el.hidden = true; document.body.classList.remove('hm-open'); rerender();
}
