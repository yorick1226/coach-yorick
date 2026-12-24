global.window = {}; global.RIG = {clip: () => ({T:4})};
const b = '/home/user/coach-yorick/proto/';
require(b+'studio/bibliotheek.js'); require(b+'v421/plan-routines.js'); require(b+'v421/voorwaarden421.js'); require(b+'v421/voortgang421.js'); require(b+'v421/data3.js');
const V = window.V3; let ok = 0, bad = 0;
for(const [k, c] of Object.entries(V.SCEN3)){ const a = V.advies3(c); const fired = a.trace.filter(t => t.vuurt).map(t => t.id);
  const pass = c.verwacht === '-' ? fired.length === 0 : fired.includes(c.verwacht); pass ? ok++ : bad++;
  console.log((pass ? 'OK  ' : 'FOUT')+' '+k.padEnd(13)+' '+a.status.padEnd(9)+' '+a.kop.padEnd(42)+' vuurt:'+fired.join(',')+' items:'+a.items.map(i => i.rt+'['+i.modus+(i.plan?',plan':'')+']').join(' '));
}
console.log(ok+' goed, '+bad+' fout');
