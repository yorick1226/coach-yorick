/* V3 · lichaamskaart. Basis: de nieuwe 2D-figuur (canvas, geen WebGL nodig).
   Daarover een vooraf berekende verdeling (kaart-data.js): elk punt hoort bij precies één gebied, dus geen overlap.
   Kant: L = linkerkant van jóuw lichaam (op het vooraanzicht rechts in beeld). */
(function(){
const NAAM = {nek:'Nek', schouder:'Schouder', borst:'Borst', buik:'Buik en romp', heupbuiger:'Heupbuiger', adductoren:'Binnenkant dij', quadriceps:'Voorkant dij', scheen:'Scheen',
  bovenrug:'Bovenrug', lat:'Zijkant rug', onderrug:'Onderrug', bil:'Bil en heup', hamstring:'Achterkant dij', kuit:'Kuit en achillespees', enkel:'Enkel', voet:'Voet'};
const KANT = {L:'links', R:'rechts'};
function BodyMap(host, o){ this.host = host; this.o = Object.assign({view:'voor', sel:null, focus:[], h:420}, o||{}); this.build(); }
BodyMap.prototype.build = function(){ const o = this.o;
  this.host.innerHTML = '<div class="bm3w" style="height:'+o.h+'px"><canvas class="bm3c" aria-hidden="true"></canvas><svg class="bm3o" aria-hidden="true"></svg></div>';
  this.cv = this.host.querySelector('canvas'); this.svg = this.host.querySelector('svg');
  this.svg.addEventListener('click', e => { const p = e.target.closest('[data-r]'); if(p && o.onPick) o.onPick(p.dataset.r, p.dataset.s || null); });
  this.ro = new ResizeObserver(() => this.draw()); this.ro.observe(this.host); this.draw(); };
BodyMap.prototype.set = function(o){ const v = this.o.view; Object.assign(this.o, o); if(o.view && o.view !== v) this.fig = null; this.draw(); };
BodyMap.prototype.draw = function(){ const o = this.o, K = KAART[o.view]; if(!K) return; const [x, y, w, h] = K.box;
  if(!this.fig) this.fig = new R2C.Fig2C(this.cv, KAART_POSE, {view: o.view === 'voor' ? 0 : 1, ghost:false, arrow:false, box:K.box});
  else this.fig.render(0);
  this.svg.setAttribute('viewBox', x+' '+y+' '+w+' '+h); this.svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  let s = ''; const foc = {}; for(const f of o.focus||[]) foc[f.id+(f.side ? ':'+f.side : '')] = f;
  for(const [k, r] of Object.entries(K.regions)){ if(k[0] === '_') continue; const [id, sd] = k.split(':');
    const on = (o.multi||[]).includes(id) || (o.sel && o.sel.id === id && (!o.sel.side || !sd || o.sel.side === sd)); const f = foc[k] || foc[id];
    s += '<path class="rg'+(on ? ' sel' : '')+(f ? ' foc' : '')+'" data-r="'+id+'"'+(sd ? ' data-s="'+sd+'"' : '')+' d="'+r.d+'" fill-rule="evenodd"><title>'+NAAM[id]+(sd ? ' '+KANT[sd] : '')+'</title></path>'; }
  for(const f of o.focus||[]){ const r = K.regions[f.id+(f.side ? ':'+f.side : '')] || K.regions[f.id]; if(!r) continue;
    s += '<g class="fpt"><circle cx="'+r.c[0].toFixed(1)+'" cy="'+r.c[1].toFixed(1)+'" r="3.2"/><circle class="fpi" cx="'+r.c[0].toFixed(1)+'" cy="'+r.c[1].toFixed(1)+'" r="1.1"/></g>'; }
  this.svg.innerHTML = s; };
BodyMap.prototype.destroy = function(){ this.ro && this.ro.disconnect(); };
window.KaartV3 = {BodyMap, NAAM, KANT};
})();
