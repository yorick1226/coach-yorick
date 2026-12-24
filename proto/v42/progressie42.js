/* V4.2 · persoonlijk mobiliteitstraject (prototype, fictieve cijfers).
   Eén traject = één functioneel doel dat jij kiest, één meting met een bekende meetfout, één routine die jij hebt goedgekeurd.
   De module stelt na elke hertest iets voor (doorgaan, onderhouden, aanpassen, stoppen). Hij voert nooit zelf iets door,
   wijzigt het trainingsplan niet en stelt geen diagnose. Een verschil tussen links en rechts is geen doel op zich. */
(function(){
'use strict';
const T = {
  id:'enkelL', gebied:'enkel links',
  doel:'Steile klimmen en diep zakken zonder dat de linkerhiel loskomt.',      // in jouw woorden, functioneel
  doelBron:'zelf gekozen in wk 44',
  aanleiding:'Knie-naar-muur links drie keer achter elkaar 3,5 tot 4 cm minder dan rechts, en je merkte het bij de squat.',
  meting:{n:'Knie-naar-muur', eenheid:'cm', fout:2.0,
    foutUitleg:'Een aanname voor één meting thuis. De test is in onderzoek betrouwbaar met een getrainde beoordelaar (Bennell 1998); thuis, zonder vaste markering, is de fout waarschijnlijk groter. Dat getal is niet gemeten.',
    hoe:'Zelfde schoenen of blote voet, zelfde muur, meetlint op de grond vastgeplakt. Drie pogingen per kant, de beste telt. Op een rustdag of vóór de training, niet na een lange loop.'},
  nul:{wk:44, L:7.0, R:11.0},
  routine:{rt:'KUIT_NA', n:'Kuit en achillespees', freq:3, goedgekeurd:'wk 44', door:'jou'},
  hertest:{elk:3, eenheid:'weken', volgende:55},
  metingen:[{wk:44, L:7.0, R:11.0}, {wk:47, L:7.5, R:10.5}, {wk:50, L:7.0, R:11.5}, {wk:52, L:7.5, R:11.0}],
  sessies:[ // per week: gedaan van gepland, gemiddeld gevoel (1 stroef – 5 vrij), pijnmeldingen
    {wk:45, gedaan:3, plan:3, vrij:3, pijn:0}, {wk:46, gedaan:2, plan:3, vrij:3, pijn:0}, {wk:47, gedaan:3, plan:3, vrij:3.5, pijn:0}, {wk:48, gedaan:1, plan:3, vrij:3, pijn:0},
    {wk:49, gedaan:3, plan:3, vrij:4, pijn:0}, {wk:50, gedaan:2, plan:3, vrij:4, pijn:0}, {wk:51, gedaan:3, plan:3, vrij:4, pijn:0}, {wk:52, gedaan:2, plan:3, vrij:4, pijn:0}],
  functioneel:null   // jouw antwoord op "hindert het je nog?" bij de hertest: 'ja' | 'minder' | 'nee'
};
const VOORSTEL = {
  doorgaan:{n:'Doorgaan', kl:'go'}, onderhouden:{n:'Onderhouden', kl:'ok'}, aanpassen:{n:'Aanpassen', kl:'adj'}, stoppen:{n:'Stoppen', kl:'stop'}, laten:{n:'Laten beoordelen', kl:'stop'} };
/* evaluatie: vaste, leesbare regels; de volgorde is de prioriteit */
function evalueer(t, opt){ opt = opt || {}; const m = t.metingen, a = m[0], z = m[m.length - 1]; const fun = opt.functioneel !== undefined ? opt.functioneel : t.functioneel;
  const sess = t.sessies; const plan = sess.reduce((s, x) => s + x.plan, 0), gedaan = sess.reduce((s, x) => s + x.gedaan, 0); const trouw = plan ? gedaan / plan : 0;
  const pijnW = sess.filter(x => x.pijn > 0).length + (opt.pijnExtra || 0);
  const dL = z.L - a.L, hertesten = m.length - 1; const binnenFout = Math.abs(dL) <= t.meting.fout;
  const gevoel = sess.length >= 4 ? (sess.slice(-3).reduce((s, x) => s + x.vrij, 0) / 3) - (sess.slice(0, 3).reduce((s, x) => s + x.vrij, 0) / 3) : 0;
  const feiten = [
    'Nulmeting wk '+a.wk+': links '+fmt(a.L)+' cm, rechts '+fmt(a.R)+' cm. Laatste meting wk '+z.wk+': links '+fmt(z.L)+' cm, rechts '+fmt(z.R)+' cm.',
    'Verandering links: '+(dL >= 0 ? '+' : '')+fmt(dL)+' cm over '+hertesten+' hertesten. Dat is '+(binnenFout ? 'binnen' : 'groter dan')+' de aangenomen meetfout van ±'+fmt(t.meting.fout)+' cm.',
    'Gedaan: '+gedaan+' van '+plan+' geplande keren ('+Math.round(trouw * 100)+'%).',
    'Hoe het voelt (jouw tik na de routine): van gemiddeld '+fmt1(sess.slice(0, 3).reduce((s, x) => s + x.vrij, 0) / 3)+' naar '+fmt1(sess.slice(-3).reduce((s, x) => s + x.vrij, 0) / 3)+' op 5. Dat is een indruk, geen meting.',
    pijnW ? 'Pijn gemeld in '+pijnW+' week'+(pijnW > 1 ? 'en' : '')+'.' : 'Geen pijn gemeld tijdens deze routine.' ];
  let k, waarom;
  if(pijnW >= 2){ k = 'laten'; waarom = 'Pijn in meer dan één week tijdens dezelfde routine. Dan stelt de module niets meer voor in dit gebied tot iemand het heeft bekeken. Dit is geen diagnose.'; }
  else if(trouw < 0.5){ k = 'aanpassen'; waarom = 'Je deed minder dan de helft. Dan zegt de meting weinig over de routine. Voorstel: korter (alleen de twee belangrijkste oefeningen) of een vast moment direct na het lopen.'; }
  else if(fun === 'nee'){ k = 'onderhouden'; waarom = 'Het hindert je niet meer. Dan is meer doen niet nodig, ook als links nog minder ver komt dan rechts. Voorstel: één keer per week in de warming-up houden en de hertest per blok.'; }
  else if(hertesten >= 3 && binnenFout && fun === 'ja'){ k = 'aanpassen'; waarom = 'Na drie hertesten geen verandering groter dan de meetfout, en het hindert je nog. Voorstel: de zwaardere variant (voet verder van de muur, of met gewicht), of een fysiotherapeut laten kijken als het je klimmen beperkt.'; }
  else if(hertesten >= 3 && binnenFout){ k = 'onderhouden'; waarom = 'Na drie hertesten geen meetbare verandering. Zolang je niet zegt dat het je hindert: onderhouden of stoppen, jij kiest. Een blijvend verschil tussen links en rechts is bij veel sporters normaal en hoeft niet weg.'; }
  else { k = 'doorgaan'; waarom = 'Nog te weinig hertesten om iets te concluderen. Doorgaan zoals afgesproken, volgende hertest in wk '+t.hertest.volgende+'.'; }
  return {k, n: VOORSTEL[k].n, kl: VOORSTEL[k].kl, waarom, feiten, trouw, dL, binnenFout, gevoel,
    vraag: fun == null ? 'Hindert het je nog bij klimmen of diep zakken?' : null,
    grens: 'De coach neemt dit mee in de weekreview als voorstel. Er verandert niets aan je routines of je trainingsplan tot jij het goedkeurt.' }; }
const fmt = x => String(Math.round(x * 10) / 10).replace('.', ',');
const fmt1 = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');
window.PROG42 = {T, evalueer, VOORSTEL};
})();
