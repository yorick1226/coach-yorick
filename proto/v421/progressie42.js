/* V4.2 · persoonlijk mobiliteitstraject (prototype, fictieve cijfers).
   Eén traject = één functioneel doel dat jij kiest, één meting met een bekende meetfout, één routine die jij hebt goedgekeurd.
   De module stelt na elke hertest iets voor (doorgaan, onderhouden, aanpassen, stoppen). Hij voert nooit zelf iets door,
   wijzigt het trainingsplan niet en stelt geen diagnose. Een verschil tussen links en rechts is geen doel op zich. */
(function(){
'use strict';
const G = window.VG;
/* V4.2.1: metingen, sessies en weken komen uit voortgang421.js. Weken zijn ISO-weken ("2026-W53"); de lopende week telt niet mee. */
const START = '2026-W44';
const metingen = G.METINGEN.filter(m => G.tussen(START, m.wk) >= 0);
const T = {
  id:'enkelL', gebied:'enkel links',
  doel:'Steile klimmen en diep zakken zonder dat de linkerhiel loskomt.',      // in jouw woorden, functioneel
  doelBron:'zelf gekozen in '+G.label(START),
  aanleiding:G.aanleidingZin(START)+', en je merkte het bij de squat.',
  meting:{n:G.METING.n, eenheid:G.METING.eenheid, fout:G.METING.fout,
    foutUitleg:'Een aanname voor één meting thuis. De test is in onderzoek betrouwbaar met een getrainde beoordelaar (Bennell 1998); thuis, zonder vaste markering, is de fout waarschijnlijk groter. Dat getal is niet gemeten.',
    hoe:'Zelfde schoenen of blote voet, zelfde muur, meetlint op de grond vastgeplakt. Drie pogingen per kant, de beste telt. Op een rustdag of vóór de training, niet na een lange loop.'},
  nul:metingen[0],
  routine:{rt:'KUIT_NA', n:'Kuit en achillespees', freq:G.GEPLAND, goedgekeurd:G.label(START), door:'jou'},
  hertest:{elk:G.METING.interval, eenheid:'weken', volgende:G.plus(metingen[metingen.length - 1].wk, G.METING.interval)},
  metingen,
  /* per afgeronde week; de lopende week staat apart */
  sessies:G.weken(G.plus(START, 1), G.plus(G.VANDAAG, -1)).map(k => G.week(k)),
  lopend:G.week(G.VANDAAG),
  functioneel:null   // jouw antwoord op "hindert het je nog?" bij de hertest: 'ja' | 'minder' | 'nee'
};
const VOORSTEL = {
  doorgaan:{n:'Doorgaan', kl:'go'}, onderhouden:{n:'Onderhouden', kl:'ok'}, aanpassen:{n:'Aanpassen', kl:'adj'}, stoppen:{n:'Stoppen', kl:'stop'}, laten:{n:'Laten beoordelen', kl:'stop'} };
/* evaluatie: vaste, leesbare regels; de volgorde is de prioriteit */
function evalueer(t, opt){ opt = opt || {}; const m = t.metingen, a = m[0], z = m[m.length - 1]; const fun = opt.functioneel !== undefined ? opt.functioneel : t.functioneel;
  const sess = t.sessies; const plan = sess.reduce((s, x) => s + x.gepland, 0), gedaan = sess.reduce((s, x) => s + x.gedaan, 0); const trouw = plan ? gedaan / plan : 0;
  const pijnW = sess.filter(x => x.pijnJa > 0).length + (opt.pijnExtra || 0);
  const onbekend = sess.reduce((s, x) => s + x.pijnOnbekend, 0), nee = sess.reduce((s, x) => s + x.pijnNee, 0);
  const dL = z.L - a.L, hertesten = m.length - 1; const binnenFout = Math.abs(dL) <= t.meting.fout;
  /* gevoel: alleen weken waarin je tikte; begin en eind = eerste en laatste drie weken mét een tik */
  const vr = sess.filter(x => x.vrij != null); const g0 = vr.length >= 4 ? G.gem(vr.slice(0, 3).map(x => x.vrij)) : null, g1 = vr.length >= 4 ? G.gem(vr.slice(-3).map(x => x.vrij)) : null;
  const telaat = G.tussen(t.hertest.volgende, G.VANDAAG) > 0;
  const feiten = [
    'Nulmeting '+G.label(a.wk)+': links '+fmt(a.L)+' cm, rechts '+fmt(a.R)+' cm. Laatste meting '+G.label(z.wk)+': links '+fmt(z.L)+' cm, rechts '+fmt(z.R)+' cm.',
    'Verandering links: '+(dL === 0 ? 'geen (0' : (dL > 0 ? '+' : '−')+fmt(Math.abs(dL)))+(dL === 0 ? ' cm)' : ' cm')+' over '+hertesten+' hertest'+(hertesten === 1 ? '' : 'en')+'. Dat is '+(binnenFout ? 'binnen' : 'groter dan')+' de aangenomen meetfout van ±'+fmt(t.meting.fout)+' cm.',
    'Gedaan: '+gedaan+' van '+plan+' geplande keren in '+sess.length+' afgeronde weken ('+Math.round(trouw * 100)+'%). Deze week tot nu toe: '+t.lopend.gedaan+' van '+t.lopend.gepland+'; die telt nog niet mee.',
    g0 != null ? 'Hoe het voelt (jouw tik na de routine): van gemiddeld '+fmt1(g0)+' naar '+fmt1(g1)+' op 5, over de weken waarin je tikte ('+vr.length+' van '+sess.length+'). Dat is een indruk, geen meting.' : 'Te weinig tikken na de routine om iets over het gevoel te zeggen.',
    (pijnW ? 'Pijn gemeld in '+pijnW+' week'+(pijnW > 1 ? 'en' : '')+'. ' : nee ? nee+' keer "geen pijn" gemeld. ' : '')
      + (onbekend ? onbekend+' keer niet gevraagd of niet beantwoord: daarover weet de module niets, dat telt niet als "geen klachten".' : pijnW ? '' : 'Na elke routine gevraagd en beantwoord.') ];
  let k, waarom;
  if(pijnW >= 2){ k = 'laten'; waarom = 'Pijn in meer dan één week tijdens dezelfde routine. Dan stelt de module niets meer voor in dit gebied tot iemand het heeft bekeken. Dit is geen diagnose.'; }
  else if(trouw < 0.5){ k = 'aanpassen'; waarom = 'Je deed minder dan de helft. Dan zegt de meting weinig over de routine. Voorstel: korter (alleen de twee belangrijkste oefeningen) of een vast moment direct na het lopen. Niet zwaarder.'; }
  else if(fun === 'nee'){ k = 'onderhouden'; waarom = 'Het hindert je niet meer. Dan is meer doen niet nodig, ook als links nog minder ver komt dan rechts. Voorstel: één keer per week in de warming-up houden en de hertest per blok.'; }
  /* V4.2.1 (voorstel, regel V4): uitblijvende vooruitgang leidt nooit vanzelf tot meer belasting. De module noemt keuzes; zwaarder is er één van, alleen als jij hem kiest. */
  else if(hertesten >= 3 && binnenFout && fun === 'ja'){ k = 'aanpassen'; waarom = 'Na '+hertesten+' hertesten geen verandering groter dan de meetfout, en het hindert je nog. De module verzwaart niets uit zichzelf. Keuzes voor jou en de coach: de uitvoering laten nakijken, de meting laten herhalen door iemand anders, of bewust kiezen voor een zwaardere variant. Beperkt het je klimmen: laat een fysiotherapeut kijken.'; }
  else if(hertesten >= 3 && binnenFout){ k = 'onderhouden'; waarom = 'Na '+hertesten+' hertesten geen meetbare verandering. Zolang je niet zegt dat het je hindert: onderhouden of stoppen, jij kiest. Een blijvend verschil tussen links en rechts is bij veel sporters normaal en hoeft niet weg.'; }
  else { k = 'doorgaan'; waarom = 'Nog te weinig hertesten om iets te concluderen. Doorgaan zoals afgesproken, volgende hertest in '+G.label(t.hertest.volgende)+' ('+G.bereik(t.hertest.volgende)+').'; }
  return {k, n: VOORSTEL[k].n, kl: VOORSTEL[k].kl, waarom, feiten, trouw, dL, binnenFout, gevoel: g0 != null ? g1 - g0 : null, onbekend, telaat, verzwaart:false,
    vraag: fun == null ? 'Hindert het je nog bij klimmen of diep zakken?' : null,
    grens: 'De coach neemt dit mee in de weekreview als voorstel. Er verandert niets aan je routines, je belasting of je trainingsplan tot jij het goedkeurt.' }; }
const fmt = x => String(Math.round(x * 10) / 10).replace('.', ',');
const fmt1 = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');
window.PROG42 = {T, evalueer, VOORSTEL};
})();
