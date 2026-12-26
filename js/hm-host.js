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

const HM_V = '4.69.0';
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
  return {ok: true, pains: p, zin: score === 0 ? loc+' weggehaald uit je ochtendcheck van vandaag.' : loc+' '+score+'/10 staat in je ochtendcheck van vandaag.'+(score >= 4 ? ' Vanaf 4 is je dag rood: niet belasten op die plek.' : '')};
}

window.HMAPP = {ctx: hmCtx, registreer: hmRegistreer, pijn: hmPijn, pijnNu: () => Object.assign({}, dailyOf(today()).pains || {}), gedaan: id => rtDone(today(), id), sluit: hmSluit, versie: HM_V};

function hmOpen(){
  if(!PLAN) return;   // v4.69 (I5): geen schakelaar meer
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
