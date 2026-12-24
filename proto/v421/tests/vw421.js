/* V4.2.1 · eigenschapstest voor de coachlogica: alle combinaties van gisteren × vandaag × morgen × ochtendcheck × weekbelasting.
   Controleert dat geen enkele regel iets voorstelt wat de centrale voorwaarden (voorwaarden421.js) uitsluiten.
   Draai: node proto/v421/tests/vw421.js */
global.window = {}; global.RIG = {clip: () => ({T:4})};
const b = '/home/user/coach-yorick/proto/';
require(b+'studio/bibliotheek.js'); require(b+'v421/plan-routines.js'); require(b+'v421/voorwaarden421.js'); require(b+'v421/voortgang421.js'); require(b+'v421/data3.js');
const V = window.V3, VW = window.VW; let ok = 0, bad = 0; const fouten = {};
const fout = (k, t) => { bad++; (fouten[k] = fouten[k] || []).push(t); };
const S = {
  rust:{t:'rest', n:'Rustdag'}, easy:{t:'easy', n:'Easy 8 km', km:8, min:45}, lang:{t:'run', n:'Lange duurloop', km:24, min:131, rpe:5},
  drempel:{t:'run', n:'Drempel 4 × 8 min', km:12, min:65}, pace:{t:'run', n:'Loop met tempo', km:10, min:50, tgt:{pace:[280, 285]}},
  onder:{t:'strength', n:'Lower A', min:60, wu:'WU_LOWER'}, boven:{t:'strength_upper', n:'Upper B', min:60, wu:'WU_UPPER'},
  rit:{t:'bike', n:'Duurrit', min:165, rpe:5}, fietsKort:{t:'bike', n:'KICKR Z2', min:50}, berg:{t:'hike', n:'Bergtocht', hm:1200, km:22, min:300},
  wedstrijd:{t:'race', n:'Vondelparkloop 10 km', wu:'WU_RACE'}, zwem:{t:'swim', n:'Zwemmen 2 km'}, brick:{t:'brick', n:'Fiets 60 + loop 20', wu:'WU_BIKE'},
  hyrox:{t:'hyrox', n:'Hyrox-simulatie', min:60}, zwaar:{t:'run', n:'Duurloop', km:14, min:78, rpe:8}
};
const CK = {goed:{slaap:4, spier:2, pijn:0, rug:0, benen:4}, slaap:{slaap:1, spier:2, pijn:0, rug:0}, benen:{slaap:4, spier:2, pijn:0, rug:0, benen:2}, spier:{slaap:4, spier:7, pijn:0, rug:0}, pijn:{slaap:4, spier:2, pijn:5, rug:0}, rug:{slaap:4, spier:2, pijn:0, rug:5}, geen:null};
const FOCUS = [{id:'enkel', side:'L', n:'enkel links', bron:'test', rt:'KUIT_NA', sinds:'wk 44'}];
const sleutels = Object.keys(S); let n = 0;
for(const gk of sleutels) for(const vk of sleutels.concat(['twee'])) for(const mk of sleutels) for(const ck of Object.keys(CK)) for(const wk of ['normaal', 'hoger']){
  const vandaag = vk === 'twee' ? S.pace : S[vk], ookS = vk === 'twee' ? [S.boven] : undefined;
  const c = {gisteren:S[gk], vandaag, ook:ookS, morgen:S[mk], check:CK[ck], oura:{ready:'normaal'}, belasting:{week:wk, ratio: wk === 'hoger' ? 1.35 : 1.0}, aandacht:FOCUS, dosis:{enkel:{gedaan:1, doel:5}}};
  const tag = gk+'→'+vk+'→'+mk+' · '+ck+' · '+wk; n++;
  let a; try { a = V.advies3(c); } catch(e){ fout('crash', tag+': '+e.message); continue; }
  const ctx = {gisteren:c.gisteren, vandaag:[vandaag].concat(ookS || []), morgen:c.morgen, check:c.check, belasting:c.belasting};
  for(const x of a.items){ if(!VW.R[x.rt]) fout('geen voorwaarden', tag+': '+x.rt);
    if(x.plan || x.modus === 'bekijken') continue; const m = VW.mag(x.rt, ctx); if(!m.ok) fout('voorgesteld terwijl uitgesloten', tag+': '+x.rt+' ('+m.redenen.join('; ')+')'); }
  const kuit = a.items.some(x => x.rt === 'KUIT_NA');
  if(kuit){ const mo = VW.dag(c.morgen), vd = VW.dag(ctx.vandaag);
    if(['kwaliteit','lang','berg','wedstrijd','brick'].some(t => mo.has(t))) fout('kuit vóór zware dag', tag);
    if(ctx.vandaag.some(s => s.t !== 'rest' && !VW.kenmerk(s).has('rustig'))) fout('kuit op een niet-rustige dag', tag); }
  if(!c.check && a.items.some(x => !x.plan)) fout('voorstel zonder ochtendcheck', tag+': '+a.items.filter(x => !x.plan).map(x => x.rt));
  if(c.check && Math.max(c.check.pijn, c.check.rug) >= 4 && a.items.length) fout('voorstel bij pijn ≥ 4', tag);
  if(vk === 'wedstrijd' && a.items.some(x => !x.plan)) fout('extra op wedstrijddag', tag);
  if(vk === 'twee' && c.check && Math.max(c.check.pijn, c.check.rug) < 4 && !a.items.some(x => x.rt === 'WU_UPPER')) fout('tweede sessie genegeerd', tag);
  if(!a.kop || !a.tekst || /undefined|NaN/.test(a.kop + a.tekst)) fout('lege of kapotte tekst', tag+': '+a.kop);
  ok++;
}
/* herkenning = productie-app: dezelfde uitkomst als isQuality uit js/core.js voor alle titels in je plan */
const fs = require('fs'); const pf = '/tmp/claude-0/s/254591519460/scratchpad/plan_main.json';
if(fs.existsSync(pf)){ const P = JSON.parse(fs.readFileSync(pf, 'utf8')); const QUAL_RX = /×|drempel|heuvel|interval|tempo|vo2|strides?\b.*×|fartlek|progress/i;
  const prod = s => (s.t === 'run' && (QUAL_RX.test(s.title) || !!(s.tgt && s.tgt.pace))) || s.t === 'hyrox' || s.t === 'plyo'; let m = 0, t = 0;
  for(const w of P.weeks) for(const d of w.days) for(const s of d.s){ t++; if(prod(s) !== VW.kenmerk(s).has('kwaliteit')) { m++; fout('kwaliteit anders dan productie', s.id+' '+s.title); } }
  console.log('herkenning kwaliteit: '+(t - m)+' van '+t+' sessies uit plan.json gelijk aan de productie-app'); }
/* elke routine heeft voorwaarden én een afgeleide kaarttekst */
require(b+'v421/catalogus4.js'); const ids = [...new Set(Object.keys(window.V3.ROUT || {}).concat(Object.keys(window.CAT4.rt)))]; for(const id of ids){ if(!VW.R[id]) fout('routine zonder voorwaarden', id); else { const t = VW.tekst(id); if(!t || !t.wanneer || !t.niet.length || /undefined/.test(JSON.stringify(t))) fout('kaarttekst', id); } }
console.log(n+' combinaties, '+ids.length+' routines');
for(const [k, a] of Object.entries(fouten)) console.log('FOUT '+k+' ('+a.length+'×): '+a.slice(0, 3).join(' | '));
console.log('vw421: '+(bad ? bad+' fout' : 'alles goed')); process.exit(bad ? 1 : 0);
