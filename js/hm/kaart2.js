/* V3 · lichaamskaart, tweede versie. Getekend anatomisch silhouet (SVG, vloeiende contouren, geen WebGL, geen canvas).
   Vervangt de kaart op basis van het bewegingsmodel: dat oogde als een ledenpop (blokromp, bekkenkastje, wanten).
   Gebieden worden op het silhouet geknipt (clipPath), dus ze vallen altijd binnen het lichaam en overlappen elkaar niet.
   Kant: L = linkerkant van jóuw lichaam. Vooraanzicht: rechts in beeld. Achteraanzicht: links in beeld. */
(function(){
'use strict';
const NAAM = {nek:'Nek', schouder:'Schouder', borst:'Borst', buik:'Buik en romp', heupbuiger:'Heupbuiger', adductoren:'Binnenkant dij', quadriceps:'Voorkant dij', scheen:'Scheen',
  bovenrug:'Bovenrug', lat:'Zijkant rug', onderrug:'Onderrug', bil:'Bil en heup', hamstring:'Achterkant dij', kuit:'Kuit en achillespees', knie:'Knie', enkel:'Enkel', voet:'Voet'};
const KANT = {L:'links', R:'rechts'};
const W = 200, H = 440, M = p => p.map(([x, y]) => [W - x, y]);
/* gesloten Catmull-Rom → kubische Bézier */
function smooth(P, closed = true, t = 0.5){ const n = P.length; const g = i => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  let d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
  for(let i = 0; i < (closed ? n : n - 1); i++){ const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3], c2 = [p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3];
    d += 'C' + c1.map(v => v.toFixed(1)).join(' ') + ' ' + c2.map(v => v.toFixed(1)).join(' ') + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1); }
  return d + (closed ? 'Z' : ''); }
/* silhouet: rechterhelft in beeld, gespiegeld tot één contour */
const HALF = [[100,58],[109,59],[111,67],[122,74],[138,82],[148,92],[151,106],[143,122],[138,144],[131,174],[127,196],[131,214],[137,232],[140,252],[138,280],[132,306],[126,321],[128,338],[129,352],[123,379],[115,397],[114,404],[121,410],[123,417],[110,420],[103,418],[102,409],[103,397],[103,372],[102,346],[105,322],[104,300],[103,276],[101,257]];
const BODY = HALF.concat(M(HALF.slice(1).reverse())).filter((p, i, a) => i === 0 || p[0] !== a[i-1][0] || p[1] !== a[i-1][1]);
const ARM = [[143,88],[155,99],[159,118],[162,145],[163,170],[165,187],[170,211],[175,238],[178,256],[182,268],[184,283],[180,296],[173,297],[169,286],[168,271],[166,259],[159,237],[153,213],[149,191],[146,171],[141,149],[138,128],[138,108]];
const HEAD = 'M100 8C112 8 119 18 119 33C119 44 115 52 108 57C104 60 96 60 92 57C85 52 81 44 81 33C81 18 88 8 100 8Z';
const EAR = 'M119 31c3-1 4 2 3.5 5s-2 6-4 6z';
/* gebieden. S = per kant (rechterhelft in beeld getekend, gespiegeld voor de andere kant), C = midden */
const REG = {
  voor:{
    nek:['C', [[88,55],[112,55],[114,75],[100,80],[86,75]]],
    schouder:['S', [[126,79],[145,86],[155,100],[159,122],[147,126],[137,106],[123,92]]],
    borst:['C', [[100,90],[119,86],[137,97],[140,118],[134,134],[116,140],[100,136],[84,140],[66,134],[60,118],[63,97],[81,86]]],
    buik:['C', [[100,138],[116,141],[134,136],[132,170],[129,198],[128,213],[114,224],[100,232],[86,224],[72,213],[71,198],[68,170],[66,136],[84,141]]],
    heupbuiger:['S', [[113,225],[128,214],[137,232],[134,246],[118,247],[106,240]]],
    adductoren:['S', [[101,254],[106,241],[118,248],[114,273],[108,297],[102,300],[101,276]]],
    quadriceps:['S', [[118,248],[134,247],[140,258],[139,283],[135,297],[121,301],[108,297],[114,273]]],
    /* v4.68 (I3b, besluit P3a): knie als eigen gebied, zodat pijn als Knie L/R in je ochtendcheck komt */
    knie:['S', [[103,302],[121,304],[135,300],[132,314],[127,330],[115,334],[104,331]]],
    scheen:['S', [[105,337],[127,335],[127,356],[122,380],[113,389],[104,385],[104,350]]],
    enkel:['S', [[102,389],[115,389],[117,403],[103,405]]],
    voet:['S', [[100,406],[119,405],[125,412],[124,423],[100,423]]]
  },
  achter:{
    nek:['C', [[88,55],[112,55],[114,78],[100,82],[86,78]]],
    schouder:['S', [[128,82],[145,86],[155,100],[159,122],[147,126],[138,108],[126,94]]],
    bovenrug:['C', [[100,80],[124,83],[139,96],[139,124],[128,140],[110,147],[100,150],[90,147],[72,140],[61,124],[61,96],[76,83]]],
    lat:['S', [[139,124],[140,142],[132,170],[127,191],[116,183],[108,166],[112,150],[128,140]]],
    onderrug:['C', [[100,150],[110,147],[108,166],[116,183],[127,192],[129,206],[116,212],[100,215],[84,212],[71,206],[73,192],[84,183],[92,166],[90,147]]],
    bil:['S', [[100,215],[116,212],[129,206],[137,226],[140,248],[135,262],[118,267],[104,263],[101,240]]],
    hamstring:['S', [[102,269],[118,269],[135,264],[139,281],[135,297],[120,301],[104,297],[104,292]]],
    knie:['S', [[104,302],[120,304],[135,300],[132,314],[127,328],[115,331],[104,328]]],
    kuit:['S', [[105,333],[127,331],[128,346],[123,372],[114,392],[104,392],[103,360],[104,340]]],
    enkel:['S', [[102,394],[115,394],[117,404],[103,406]]],
    voet:['S', [[100,407],[119,406],[124,416],[102,421]]]
  }
};
/* anatomische lijnen: alleen ter herkenning, geen gebiedsgrenzen */
const LINES = {
  voor:[[[86,84],[96,88],[100,88]], [[62,118],[74,134],[92,138],[100,134]], [[100,140],[100,226]], [[86,166],[100,168]], [[86,190],[100,192]], [[100,232],[110,226],[124,212]], [[124,230],[116,262],[112,296]], [[110,306],[116,314],[124,312]], [[118,330],[114,360],[110,382]], [[126,236],[134,262]]],
  achter:[[[100,62],[100,212]], [[112,98],[124,108],[128,124],[118,132]], [[100,214],[100,252]], [[104,262],[118,268],[134,262]], [[110,316],[118,320],[126,318]], [[114,326],[112,356],[110,386]], [[118,328],[124,346]]]
};
let uid = 0;
function BodyMap(host, o){ this.host = host; this.o = Object.assign({view:'voor', sel:null, multi:null, focus:[], h:420}, o||{}); this.id = 'bm' + (++uid); this.build(); }
BodyMap.prototype.sideOf = function(mirrored){ const v = this.o.view; return v === 'voor' ? (mirrored ? 'R' : 'L') : (mirrored ? 'L' : 'R'); };
BodyMap.prototype.build = function(){ const o = this.o, id = this.id, v = o.view; const w = Math.round(o.h * W / H);
  const body = smooth(BODY), armR = smooth(ARM), armL = smooth(M(ARM));
  const sil = '<path d="' + body + '"/><path d="' + armR + '"/><path d="' + armL + '"/><path d="' + HEAD + '"/>';
  let s = '<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#CFD0D8"/><stop offset=".5" stop-color="#8C8F9C"/><stop offset="1" stop-color="#3C3F4B"/></linearGradient>'
    + '<radialGradient id="' + id + 'h" cx="42%" cy="26%" r="62%"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>'
    + '<linearGradient id="' + id + 'r" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#08090C" stop-opacity=".55"/><stop offset=".35" stop-color="#08090C" stop-opacity="0"/></linearGradient>'
    + '<clipPath id="' + id + 'c">' + sil + '</clipPath>'
    + '<filter id="' + id + 'f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>'
    + '<radialGradient id="' + id + 'fl" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>';
  s += '<ellipse cx="100" cy="424" rx="44" ry="7" fill="url(#' + id + 'fl)"/>';
  s += '<g fill="#000" opacity=".5" filter="url(#' + id + 'f)" transform="translate(2 3)">' + sil + '</g>';
  s += '<g fill="url(#' + id + 'g)">' + sil + '</g>';
  s += '<path d="' + EAR + '" fill="#8D909C"/><path d="' + EAR + '" fill="#8D909C" transform="translate(200 0) scale(-1 1)"/>';
  s += '<g clip-path="url(#' + id + 'c)"><rect width="200" height="440" fill="url(#' + id + 'h)"/><rect width="200" height="440" fill="url(#' + id + 'r)"/>';
  if(v === 'achter') s += '<path d="M81 30C81 14 90 6 100 6s19 8 19 24c0 6-1 12-3 18-5 4-11 5-16 5s-11-1-16-5c-2-6-3-12-3-18z" fill="#3A3C48" opacity=".75"/>';
  else s += '<path d="M81 30C81 14 90 6 100 6s19 8 19 24c-3-8-10-12-19-12s-16 4-19 12z" fill="#3A3C48" opacity=".75"/>';
  s += '<g fill="none" stroke="#1A1B22" stroke-opacity=".22" stroke-width=".7" stroke-linecap="round">' + LINES[v].map(l => { const a = smooth(l, false), b = smooth(M(l), false); return '<path d="' + a + '"/>' + (l.every(p => p[0] === 100) ? '' : '<path d="' + b + '"/>'); }).join('') + '</g>';
  /* gebieden */
  const multi = o.multi ? new Set(o.multi) : null; this.cent = {};
  let rg = '';
  for(const [r, [kind, P]] of Object.entries(REG[v])){
    const variants = kind === 'C' ? [[P, null]] : [[P, this.sideOf(false)], [M(P), this.sideOf(true)]];
    for(const [Q, sd] of variants){ const on = (o.sel && o.sel.id === r && (!o.sel.side || !sd || o.sel.side === sd)) || (multi && multi.has(r));
      const c = [Q.reduce((a, p) => a + p[0], 0) / Q.length, Q.reduce((a, p) => a + p[1], 0) / Q.length]; this.cent[r + ':' + (sd || '')] = c;
      rg += '<path class="rg' + (on ? ' sel' : '') + '" data-r="' + r + '"' + (sd ? ' data-s="' + sd + '"' : '') + ' d="' + smooth(Q, true, 0.42) + '"><title>' + NAAM[r] + (sd ? ' ' + KANT[sd] : '') + '</title></path>'; } }
  s += rg + '</g>';
  s += '<path d="' + body + '" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width=".6"/>';
  for(const f of o.focus || []){ const c = this.cent[f.id + ':' + (f.side || '')] || this.cent[f.id + ':']; if(!c) continue;
    s += '<g class="fpt"><circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="5"/><circle class="fpi" cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="1.8"/></g>'; }
  const lt = v === 'voor' ? ['rechts', 'links'] : ['links', 'rechts'];
  s += '<text x="22" y="436" font-size="10" fill="#8E929F" font-family="Archivo,sans-serif">' + lt[0] + '</text><text x="178" y="436" font-size="10" fill="#8E929F" text-anchor="end" font-family="Archivo,sans-serif">' + lt[1] + '</text>';
  this.host.innerHTML = '<div class="bm3w bm4" style="height:' + o.h + 'px;width:' + w + 'px"><svg class="bm3o" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + s + '</svg></div>';
  if(o.onPick) this.host.querySelector('svg').addEventListener('click', e => { const p = e.target.closest('.rg'); if(p) o.onPick(p.dataset.r, p.dataset.s || null); });
};
BodyMap.prototype.set = function(o){ Object.assign(this.o, o); this.build(); };
BodyMap.prototype.destroy = function(){};
window.KaartV3 = {BodyMap, NAAM, KANT, REG};
})();
