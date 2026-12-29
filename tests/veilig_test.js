// v4.74 (P0b): tests van de veiligheidspoort zelf. Draaien: node --test tests/veilig_test.js
const test = require('node:test'), assert = require('node:assert');
const V = require('../js/veilig.js');
const RT = {items: [{k: 'anklerock', reps: 10}, {k: 'pogo', reps: 20}, {k: 'calfslow', reps: 8}, {k: 'openbook', reps: 5}, {n: 'Foamroller kuiten', sec: 60}]};
const RUG = {items: [{k: 'catcow', reps: 8}, {k: 'pressup', reps: 8}]};
const S0 = () => ({settings: {}, veilig: V.leeg()});
const stap = (o, k) => o.stappen.find(s => s.k === k || s.n === k);

test('I1: ernstig actueel alarmsignaal → URGENT met 112, alles geblokkeerd', () => {
  const S = S0(); V.meld(S, {signalen: ['borst']}); const o = V.evalueer(S.veilig, RT);
  assert.equal(o.status, 'URGENT'); assert.equal(o.zorg, '112'); assert.ok(o.stappen.every(s => s.s === 'BLOCK')); assert.ok(o.stop); });
test('I2: meerdere signalen → het dringendste zorgniveau wint', () => {
  const S = S0(); V.meld(S, {signalen: ['achilles', 'trombose', 'hitte']}); const o = V.evalueer(S.veilig, RT);
  assert.equal(o.zorg, '112'); assert.equal(o.redenen.length, 3); });
test('B3: trombose blokkeert ook foamrollen, en wijst op een bloedprop in de long bij ademklachten (Thuisarts: direct huisarts)', () => {
  const S = S0(); V.meld(S, {signalen: ['trombose']}); const o = V.evalueer(S.veilig, RT);
  assert.equal(stap(o, 'Foamroller kuiten').s, 'BLOCK'); assert.equal(o.zorg, 'hap'); assert.match(o.redenen[0].extra, /long/); });
test('I3: nieuwe klacht met score 1 → geen belaste stap in dat gebied, licht alleen aangepast', () => {
  const S = S0(); V.meld(S, {plek: 'Kuit L', score: 1, nieuw: true}); const o = V.evalueer(S.veilig, RT);
  assert.equal(stap(o, 'pogo').s, 'BLOCK'); assert.equal(stap(o, 'anklerock').s, 'MODIFY'); assert.equal(stap(o, 'openbook').s, 'OPTIONAL'); assert.equal(o.status, 'BLOCK_LOCAL'); });
test('I4: bekende stabiele klacht 2/10 → monitoren, geen blokkade', () => {
  const S = S0(); V.meld(S, {plek: 'Kuit L', score: 2, nieuw: false, verloop: 'stabiel'}); const o = V.evalueer(S.veilig, RT);
  assert.ok(!o.stop); assert.equal(stap(o, 'pogo').s, 'MODIFY'); });
test('bekende klacht 3/10 zonder grenzen van een behandelaar → belast geblokkeerd; met grenzen → aangepast', () => {
  const S = S0(); V.meld(S, {plek: 'Knie L', score: 3, nieuw: false}); assert.equal(V.evalueer(S.veilig, {items: [{k: 'stepdown'}]}).status, 'BLOCK_LOCAL');
  const T = S0(); V.meld(T, {plek: 'Knie L', score: 3, nieuw: false, grenzen: 'max 3/10, lage trede'}); assert.equal(V.evalueer(T.veilig, {items: [{k: 'stepdown'}]}).status, 'MODIFY'); });
test('I5: ontbrekende pijnscore is onbekend, niet 0 → NEED_INFO voor belaste stappen', () => {
  const S = S0(); const m = V.meld(S, {plek: 'Kuit R', score: null, nieuw: false}); assert.equal(m.score, null);
  const o = V.evalueer(S.veilig, RT); assert.equal(o.status, 'NEED_INFO'); assert.ok(o.vraag.includes('score')); });
test('I6: gewone spierpijn zonder alarmsignaal → lichte beweging blijft mogelijk', () => {
  const S = S0(); V.meld(S, {plek: 'Kuit L', score: 4, soort: 'spierpijn'}); const o = V.evalueer(S.veilig, RT); assert.ok(!o.stop); });
test('I12: onbekende of insertionele achillesklacht → geen rek, diepe enkelbuiging, heel-drop of sprongen', () => {
  for(const a of ['onbekend', 'insertie', 'acuut']){ const S = S0(); V.meld(S, {plek: 'Achilles/hiel L', score: 1, nieuw: false, achilles: a}); const o = V.evalueer(S.veilig, RT);
    for(const k of ['anklerock', 'pogo', 'calfslow']) assert.equal(stap(o, k).s, 'BLOCK', a+' '+k); assert.equal(stap(o, 'openbook').s, 'OPTIONAL'); } });
test('D2: kuitpijn is geen achillesklacht', () => {
  const S = S0(); V.meld(S, {plek: 'Kuit L', score: 2, nieuw: false}); const o = V.evalueer(S.veilig, RT); assert.notEqual(stap(o, 'anklerock').s, 'BLOCK'); });
test('I13: klacht wordt erger → belast geblokkeerd, ook bij een lage score', () => {
  const S = S0(); V.meld(S, {plek: 'Kuit L', score: 1, nieuw: false, verloop: 'slechter'}); assert.equal(stap(V.evalueer(S.veilig, RT), 'pogo').s, 'BLOCK'); });
test('B7: mogelijke botpijn → geen impact in dat gebied, wel elders', () => {
  const S = S0(); V.meld(S, {plek: 'Scheen L', signalen: ['bot']}); const o = V.evalueer(S.veilig, RT);
  assert.equal(stap(o, 'pogo').s, 'BLOCK'); assert.equal(stap(o, 'openbook').s, 'OPTIONAL'); assert.equal(o.status, 'BLOCK_LOCAL'); });
test('E1: prone press-up alleen op advies van een behandelaar', () => {
  const o = V.evalueer(V.leeg(), RUG); assert.equal(stap(o, 'pressup').s, 'BLOCK'); assert.equal(stap(o, 'catcow').s, 'OPTIONAL'); });
test('I8/I9: dezelfde poort voor elke ingang: de uitkomst hangt alleen van de routine en de meldingen af', () => {
  const S = S0(); V.meld(S, {signalen: ['borst']});
  for(const bron of ['advies', 'handmatig', 'favoriet', 'bibliotheek', 'link', 'warming-up', 'hervatten', 'alternatief']) assert.equal(V.evalueer(Object.assign({bron}, S.veilig), RT).status, 'URGENT'); });
test('I11: een blokkade verdwijnt niet door datum, update of herladen', () => {
  const S = S0(); V.meld(S, {signalen: ['achilles']}); const kopie = JSON.parse(JSON.stringify(S));
  assert.equal(V.evalueer(kopie.veilig, RT).status, 'URGENT'); });
test('herbeoordeling: acuut sluit alleen na een zorgverlener, en is geen medische vrijgave', () => {
  const S = S0(); V.meld(S, {signalen: ['achilles']}); const b = S.veilig.blok[0];
  assert.equal(V.herbeoordeel(S, b.id, {door: 'zelf', tekst: 'voelt beter'}).ok, false); assert.equal(V.evalueer(S.veilig, RT).status, 'URGENT');
  const r = V.herbeoordeel(S, b.id, {door: 'zorgverlener', tekst: 'huisarts: geen ruptuur, rustig opbouwen'}); assert.ok(r.ok); assert.match(r.let, /geen medische vrijgave/); });
test('overrulen kan niet: readiness, lage score, plan of Strava veranderen een alarmsignaal niet', () => {
  const S = S0(); V.meld(S, {plek: 'Kuit L', score: 0, signalen: ['trombose']});
  const ctx = Object.assign({readiness: 99, oura: {ready: 'hoog'}, plan: {doel: 'A-wedstrijd'}, strava: {gunstig: true}}, S.veilig);
  assert.equal(V.evalueer(ctx, RT).status, 'URGENT'); });
test('I16: progressie zonder voldoende bewijs → geen voorstel; met alles rustig → hooguit één ding', () => {
  assert.equal(V.progressie(V.leeg(), {vergelijkbaar: 1}).mag, false);
  assert.equal(V.progressie(V.leeg(), {vergelijkbaar: 3, reserve: 'ruim', ochtend: 'gelijk', fase: 'taper'}).mag, false);
  const ok = V.progressie(V.leeg(), {vergelijkbaar: 3, reserve: 'ruim', ochtend: 'gelijk', fase: 'opbouw'}); assert.ok(ok.mag); assert.match(ok.wat, /één ding/); });
test('elke oefening uit de routines heeft een profiel', () => {
  const plan = require('../plan.json'); const mis = [];
  for(const r of Object.values(plan.routines)) for(const it of r.items) if(it.k && it.k !== 'askip' && !V.EX[it.k]) mis.push(it.k);
  assert.deepEqual([...new Set(mis)], []); });
test('elke plek van de pijnkaart heeft een gebied, behalve Anders (dan vraagt de app waar)', () => {
  const S = S0(); V.meld(S, {plek: 'Anders', score: 2}); assert.equal(V.evalueer(S.veilig, RT).status, 'NEED_INFO'); });
test('een melding met alleen een signaal is na herbeoordeling geen open klacht', () => {
  const S = S0(); V.meld(S, {signalen: ['borst']}); V.herbeoordeel(S, S.veilig.blok[0].id, {door: 'zorgverlener', tekst: 'huisarts: niets acuuts'});
  assert.equal(V.evalueer(S.veilig, RT).status, 'OPTIONAL'); });
test('K2/K3: dag() geeft open alarmsignalen en gebieden, los van readiness of plan', () => {
  const S = S0(); assert.deepEqual(V.dag(S.veilig), {alarm: [], zorg: null, gebieden: []});
  V.meld(S, {signalen: ['trombose']}); V.meld(S, {plek: 'Scheen L', gebied: 'onderbeen', signalen: ['bot']});
  const d = V.dag(S.veilig); assert.equal(d.alarm.length, 1); assert.equal(d.zorg, 'hap'); assert.deepEqual(d.gebieden, ['onderbeen']); });
test('K3: achillesklacht zonder grenzen telt als gebied; midden met grenzen niet', () => {
  const S = S0(); V.meld(S, {plek: 'Achilles/hiel L', gebied: 'onderbeen', score: 2, nieuw: false, achilles: 'midden', grenzen: 'max 3/10'});
  assert.deepEqual(V.dag(S.veilig).gebieden, []);
  V.meld(S, {plek: 'Achilles/hiel R', gebied: 'onderbeen', score: 2, nieuw: true, achilles: 'onbekend'});
  assert.deepEqual(V.dag(S.veilig).gebieden, ['onderbeen']); });

// v4.74.4: tests uit de externe review (punt 10) en de bronnen per signaal (punt 2)
test('Bronnen: elk signaal heeft een soort en een bron; alarm zonder bron bestaat niet', () => {
  for(const [k, s] of Object.entries(V.SIG)){ assert.ok(['alarm', 'appregel', 'voorstel'].includes(s.soort), k); assert.ok(s.bron, k); if(s.soort === 'alarm') assert.match(s.bron, /Thuisarts/, k); } });
test('Neurologische uitval: beroerte-signaal is 112, krachtverlies met rugpijn is direct de huisarts', () => {
  const S = S0(); V.meld(S, {signalen: ['beroerte']}); assert.equal(V.evalueer(S.veilig, RT).zorg, '112');
  const S2 = S0(); V.meld(S2, {signalen: ['kracht']}); assert.equal(V.evalueer(S2.veilig, RT).zorg, 'hap'); });
test('Meerdere alarmsignalen tegelijk plus een gebiedsblokkade: URGENT, dringendste zorg, alles stopt', () => {
  const S = S0(); V.meld(S, {signalen: ['achilles', 'adem', 'hoofd']}); V.meld(S, {plek: 'Scheen L', gebied: 'onderbeen', signalen: ['bot']});
  const o = V.evalueer(S.veilig, RT); assert.equal(o.status, 'URGENT'); assert.equal(o.zorg, 'hap'); assert.equal(o.redenen.length, 3); assert.ok(o.stappen.every(s => s.s === 'BLOCK'));
  const d = V.dag(S.veilig); assert.equal(d.alarm.length, 3); assert.deepEqual(d.gebieden, ['onderbeen']); });
test('Hervatting na medische beoordeling: zelf sluiten kan niet, na een zorgverlener wel; blokkade weg, routine mag weer', () => {
  const S = S0(); V.meld(S, {signalen: ['trombose']}); const b = S.veilig.blok[0];
  assert.equal(V.herbeoordeel(S, b.id, {door: 'zelf', tekst: 'voelt beter'}).ok, false); assert.equal(V.evalueer(S.veilig, RT).status, 'URGENT');
  assert.equal(V.herbeoordeel(S, b.id, {door: 'zorgverlener', tekst: ''}).ok, false);
  const r = V.herbeoordeel(S, b.id, {door: 'zorgverlener', tekst: 'echo goed, huisarts: rustig opbouwen'}); assert.ok(r.ok); assert.match(r.let, /geen medische vrijgave/);
  assert.notEqual(V.evalueer(S.veilig, RT).status, 'URGENT'); assert.equal(V.dag(S.veilig).alarm.length, 0); assert.equal(b.herb[0].door, 'zorgverlener'); });
test('Ontbrekende gegevens: klacht zonder score en zonder nieuw/bekend vraagt eerst; nooit als 0 behandeld', () => {
  const S = S0(); V.meld(S, {plek: 'Kuit L', gebied: 'onderbeen'}); const o = V.evalueer(S.veilig, {items: [{k: 'pogo'}]});
  assert.equal(o.status, 'NEED_INFO'); assert.ok(o.vraag.includes('score')); });
test('Progressie: optionele appregel, nooit bij een open alarm, ook niet met alles ruim', () => {
  const S = S0(); V.meld(S, {signalen: ['ziek']}); const p = V.progressie(S.veilig, {gebieden: ['heup'], vergelijkbaar: 6, reserve: 'ruim', ochtend: 'gelijk'});
  assert.equal(p.mag, false); });
test('v4.74.5: levensgevaar heeft een eigen 112-route; signaal 13 vraagt niet beide klachten tegelijk', () => {
  const S = S0(); V.meld(S, {signalen: ['levens']}); const o = V.evalueer(S.veilig, RT); assert.equal(o.status, 'URGENT'); assert.equal(o.zorg, '112');
  assert.match(V.SIG.levens.t, /bewusteloos/); assert.match(V.SIG.levens.t, /benauwd/);
  assert.match(V.SIG.spier.t, /urine, of /); assert.doesNotMatch(V.SIG.spier.t, /urine en /); });
test('v4.74.6: hartklachten bij inspanning (direct), beroerte en hoofd volgens Thuisarts aangevuld', () => {
  const S = S0(); V.meld(S, {signalen: ['hart']}); const o = V.evalueer(S.veilig, RT); assert.equal(o.status, 'URGENT'); assert.equal(o.zorg, 'hap');
  assert.match(V.SIG.hart.extra, /112/);
  assert.match(V.SIG.beroerte.t, /zien of slikken/); assert.match(V.SIG.beroerte.t, /duizelig/);
  assert.match(V.SIG.hoofd.t, /1 meter/); assert.match(V.SIG.hoofd.t, /bloedverdunners/); });
