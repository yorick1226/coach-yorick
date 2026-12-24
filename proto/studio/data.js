/* Studio-prototype v2 — FICTIEVE voorbeelddata en uitlegbare beslisregels.
   Niets hiervan komt uit je echte trainingsdata. Er wordt niets opgeslagen. */
(function(){
'use strict';
/* koppeling bibliotheekcode → animatie */
window.ANIM = {'9090':'hip9090', anklerock:'anklerock', wgs:'wgs', openbook:'openbook', askip:'askip', deadbug:'deadbug', couch:'couch', calfslow:'calfecc', stepdown:'stepdown'};

/* scenario's (fictief) — elk met de gegevens die de app in het echt uit plan, Strava, Oura, ochtendcheck en tests zou halen */
window.SCEN = {
  berg:{n:'Dag voor de berg', gisteren:{type:'duur', n:'Duurloop', km:10, min:58, rpe:4}, vandaag:{type:'rust', n:'Rustdag', plan:false}, morgen:{type:'berg', n:'Bergtocht', hm:1200, km:22},
    ochtend:{slaap:4, energie:4, spierpijn:{kuit:2}, pijn:0, rug:0}, oura:{ready:'normaal'}, tests:{ktwL:7.5, ktwR:11.0, dag:'12 dagen geleden'}, week:{min:14, doel:30}, tijd:15},
  duur:{n:'Na de lange duurloop', gisteren:{type:'duur', n:'Lange duurloop', km:24, min:131, rpe:7}, vandaag:{type:'rust', n:'Rustdag', plan:false}, morgen:{type:'kracht_onder', n:'Kracht onderlichaam'},
    ochtend:{slaap:3, energie:3, spierpijn:{kuit:5, quad:4}, pijn:0, rug:1}, oura:{ready:'iets lager'}, tests:{ktwL:7.5, ktwR:11.0, dag:'12 dagen geleden'}, week:{min:20, doel:30}, tijd:10},
  kracht:{n:'Krachtdag', gisteren:{type:'rust', n:'Rustdag'}, vandaag:{type:'kracht_onder', n:'Kracht onderlichaam', plan:true, wu:'WU_LOWER'}, morgen:{type:'duur', n:'Rustige duurloop'},
    ochtend:{slaap:4, energie:4, spierpijn:{}, pijn:0, rug:0}, oura:{ready:'normaal'}, tests:{ktwL:7.5, ktwR:11.0, dag:'12 dagen geleden'}, week:{min:8, doel:30}, tijd:8},
  slecht:{n:'Slechte nacht en spierpijn', gisteren:{type:'kwaliteit', n:'Intervaltraining', km:12, min:65, rpe:8}, vandaag:{type:'duur', n:'Rustige duurloop', plan:true}, morgen:{type:'rust', n:'Rustdag'},
    ochtend:{slaap:1, energie:2, spierpijn:{quad:6, kuit:6}, pijn:0, rug:0}, oura:{ready:'laag'}, tests:{ktwL:7.5, ktwR:11.0, dag:'12 dagen geleden'}, week:{min:22, doel:30}, tijd:10},
  race:{n:'Wedstrijddag', gisteren:{type:'rust', n:'Rustdag'}, vandaag:{type:'wedstrijd', n:'10 km wedstrijd', plan:true, wu:'WU_RACE'}, morgen:{type:'rust', n:'Rustdag'},
    ochtend:{slaap:3, energie:4, spierpijn:{}, pijn:0, rug:0}, oura:{ready:'normaal'}, tests:{ktwL:7.5, ktwR:11.0, dag:'12 dagen geleden'}, week:{min:10, doel:30}, tijd:30},
  rug:{n:'Rugpijn gemeld', gisteren:{type:'kracht_onder', n:'Kracht onderlichaam'}, vandaag:{type:'duur', n:'Rustige duurloop', plan:true}, morgen:{type:'rust', n:'Rustdag'},
    ochtend:{slaap:3, energie:3, spierpijn:{}, pijn:0, rug:5}, oura:{ready:'normaal'}, tests:{ktwL:7.5, ktwR:11.0, dag:'12 dagen geleden'}, week:{min:12, doel:30}, tijd:15},
  genoeg:{n:'Weekdoel al gehaald', gisteren:{type:'fiets', n:'Fietsrit', min:120, rpe:5}, vandaag:{type:'rust', n:'Rustdag', plan:false}, morgen:{type:'duur', n:'Rustige duurloop'},
    ochtend:{slaap:4, energie:4, spierpijn:{}, pijn:0, rug:0}, oura:{ready:'normaal'}, tests:{ktwL:10.5, ktwR:11.0, dag:'5 dagen geleden'}, week:{min:34, doel:30}, tijd:15}
};

/* ---- beslisregels: in volgorde, eerste blokkerende regel wint; elke regel legt zichzelf uit ----
   bron: welke gegevens de regel gebruikt; bewijs: hoe hard de onderbouwing is (praktijk / beperkt / matig). */
const R = [
  {id:'V1', n:'Pijn gaat voor', bron:['ochtendcheck'], bewijs:'veiligheid',
    als: c => c.ochtend.pijn >= 4 || c.ochtend.rug >= 4,
    dan: c => ({status:'geen', titel:'Vandaag geen extra routine', tekst: c.ochtend.rug >= 4 ? 'Je meldt rugpijn '+c.ochtend.rug+'/10. De bestaande rugregels van de app bepalen wat je doet; deze module voegt niets toe en verandert die regels niet.' : 'Je meldt pijn '+c.ochtend.pijn+'/10. Bij pijn voegt deze module niets toe. Houdt het aan, laat het dan beoordelen.', stop:true})},
  {id:'P1', n:'Wedstrijd vandaag', bron:['plan'], bewijs:'praktijk',
    als: c => c.vandaag.type === 'wedstrijd',
    dan: c => ({status:'plan', titel:'Alleen je wedstrijdwarming-up', routine:'WU_RACE', min:18, tekst:'Op de wedstrijddag niets nieuws. De warming-up uit je plan is genoeg.', stop:true})},
  {id:'P2', n:'Warming-up hoort bij je plan', bron:['plan'], bewijs:'praktijk',
    als: c => c.vandaag.plan && c.vandaag.type === 'kracht_onder',
    dan: c => ({status:'plan', titel:'Voor kracht onderlichaam', routine:'KRACHT_ON', min:6, tekst:'Je plan heeft vandaag kracht onderlichaam. Deze korte routine vervangt alleen het mobiliteitsdeel van je warming-up; je opwarmsets blijven gelijk.', stop:true})},
  {id:'H1', n:'Slecht geslapen of laag hersteld', bron:['ochtendcheck','Oura'], bewijs:'praktijk',
    als: c => c.ochtend.slaap <= 2 || c.oura.ready === 'laag',
    dan: c => ({status:'optioneel', titel:'Hooguit 5 minuten rustig', routine:'AVOND', min:5, tekst:'Slaap '+c.ochtend.slaap+'/5'+(c.oura.ready==='laag' ? ', herstel volgens Oura laag' : '')+'. Geen extra belasting; als je iets doet, dan rustig bewegen en ademen. Niets doen is ook prima.', mild:true})},
  {id:'H2', n:'Veel spierpijn', bron:['ochtendcheck'], bewijs:'beperkt',
    als: c => Math.max(0, ...Object.values(c.ochtend.spierpijn)) >= 6,
    dan: c => ({status:'optioneel', titel:'Rustig bewegen, niet rekken', tekst:'Spierpijn '+Math.max(...Object.values(c.ochtend.spierpijn))+'/10. Wandelen of rustig fietsen voelt vaak prettiger dan rekken; een herstelvoordeel van rekken is niet aangetoond.', mild:true})},
  {id:'B1', n:'Morgen bergop en bergaf', bron:['plan'], bewijs:'beperkt',
    als: c => c.morgen.type === 'berg',
    dan: c => ({status:'optioneel', titel:'Morgen: warming-up berg', routine:'WU_BERG2', min:6, wanneer:'morgen vóór vertrek', tekst:'Morgen '+c.morgen.hm+' hoogtemeters. Doe de warming-up vlak voor vertrek, niet vandaag: excentrisch werk de dag ervoor kan je benen juist vermoeien.'})},
  {id:'D1', n:'Lange of zware duurloop gisteren', bron:['Strava','plan'], bewijs:'beperkt',
    als: c => c.gisteren.type === 'duur' && (c.gisteren.min >= 90 || c.gisteren.rpe >= 7),
    dan: c => ({status:'optioneel', titel:'Na de duurloop', routine:'NA_DUUR', min:6, tekst:'Gisteren '+c.gisteren.km+' km in '+Math.floor(c.gisteren.min/60)+':'+String(c.gisteren.min%60).padStart(2,'0')+'. Een paar rustige minuten voor je heupen en bovenrug. Comfort, geen hersteltechniek.'})},
  {id:'W1', n:'Weekdoel gehaald', bron:['app'], bewijs:'praktijk',
    als: c => c.week.min >= c.week.doel,
    dan: c => ({status:'geen', titel:'Genoeg deze week', tekst:c.week.min+' van ±'+c.week.doel+' minuten. Meer mobiliteit maakt je niet beter voorbereid; alleen wat in je plan staat.', stop:true})},
  {id:'T1', n:'Verschil links en rechts', bron:['test'], bewijs:'beperkt',
    als: c => Math.abs(c.tests.ktwL - c.tests.ktwR) > 2,
    dan: c => ({aandacht:{gebied:'enkel', kant: c.tests.ktwL < c.tests.ktwR ? 'links' : 'rechts', tekst:'Knie-naar-muur '+String(c.tests.ktwL).replace('.',',')+' cm links, '+String(c.tests.ktwR).replace('.',',')+' cm rechts ('+c.tests.dag+'). Groter dan de aangenomen meetfout van ±2 cm.'}})}
];
window.REGELS = R;
window.advies = function(c){ const vuur = []; let a = null; const aandacht = [];
  for(const r of R){ if(!r.als(c)) continue; const o = r.dan(c); vuur.push({id:r.id, n:r.n, bron:r.bron, bewijs:r.bewijs, tekst:o.tekst || (o.aandacht && o.aandacht.tekst)});
    if(o.aandacht){ aandacht.push(o.aandacht); continue; }
    if(!a || (a.mild && !o.mild && o.status !== 'optioneel')) a = Object.assign({regel:r.id}, o); else if(a && !a.stop && !a.routine && o.routine) a = Object.assign({}, a, {routine:o.routine, min:o.min});
    if(o.stop) break; }
  if(!a) a = {status:'optioneel', titel:'Vrij moment', routine:'AVOND', min:5, tekst:'Geen signalen. Wil je iets doen, dan een korte routine voor je aandachtspunt.', regel:'—'};
  a.vuur = vuur; a.aandacht = aandacht;
  a.vorige = c.gisteren.n + (c.gisteren.km ? ' · '+c.gisteren.km+' km' : '') + (c.gisteren.min ? ' · '+Math.floor(c.gisteren.min/60)+':'+String(c.gisteren.min%60).padStart(2,'0') : '');
  a.volgende = c.morgen.n + (c.morgen.hm ? ' · '+c.morgen.hm+' hm' : '');
  return a; };

/* ontwikkeling (fictief): knie-naar-muur per 2 weken; heup-IR met de telefoon (experimenteel) */
window.TREND = {weken:['wk 37','wk 39','wk 41','wk 43','wk 45','wk 47','wk 49','wk 51'], ktwL:[6.0,6.5,6.5,7.0,7.0,7.5,7.5,7.5], ktwR:[10.5,10.5,11.0,10.5,11.0,11.0,11.5,11.0], irL:[31,34,29,33,35,31,36,33], irR:[36,33,38,35,34,37,35,38]};
window.RECENT = [{rt:'WU_BERG2', d:'zo 21 dec', gevoel:'normaal'}, {rt:'AVOND', d:'do 18 dec', gevoel:'stijf'}, {rt:'KRACHT_ON', d:'di 16 dec', gevoel:'soepel'}];
window.FAVO = ['WU_BERG2', 'AVOND'];
window.SPORT = [
  {k:'trail', n:'Trail en berg', rt:['WU_BERG2','NA_DUUR'], kort:'Enkel, heup en excentrische kracht voor dalen'},
  {k:'hard', n:'Hardlopen', rt:['NA_DUUR','AVOND'], kort:'Warming-up zit in je plan; dit is aanvulling'},
  {k:'kracht', n:'Kracht', rt:['KRACHT_ON'], kort:'Diepte voor squat en lunge, romp aan'},
  {k:'hyrox', n:'Hyrox', rt:['KRACHT_ON'], kort:'Heup, bovenrug en polsen (polsen nog toe te voegen)'},
  {k:'fiets', n:'Fietsen', rt:['AVOND'], kort:'Heupstrekking en bovenrug na lang zitten'}
];
})();
