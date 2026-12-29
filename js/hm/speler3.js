/* Studio-prototype v2: premium routinespeler.
   Veiligheidsregels (getest in tests/speler.spec):
   1. Alleen de gebruiker hervat. Een venster sluiten, terugkeren naar de app of een scherm ontgrendelen hervat nooit vanzelf.
   2. Elk venster (uitleg, instellingen, stoppen, pijn) pauzeert eerst.
   3. Hervatten gaat altijd via 3-2-1, zodat je tijd hebt om in positie te komen.
   4. Scherm uit, app verlaten, telefoongesprek (audio onderbroken): pauze met een melding waarom.
   5. Overslaan kan ongedaan worden gemaakt; "pijn" als reden biedt aan de routine te stoppen.
   6. Tijd wordt gemeten met de klok (performance.now), niet met het aantal frames: haperingen of een trage telefoon verschuiven niets. */
(function(){
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SNEL = +(new URLSearchParams(location.search).get('snel') || 1); // alleen voor tests: tijd sneller laten lopen
const now = () => performance.now() * SNEL;
const fmt = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
const SIDE = {L:'Links', R:'Rechts'};

/* V4.2: plan-routines schrijven herhalingen als tekst ('10×', '6× · 5 s vast', '2 × 20 m elk', 'Eerste 10 min ...').
   Die tekst blijft zichtbaar zoals het plan hem schrijft; de geschatte tijd is ruim, zodat de timer nooit eerder klaar is dan jij. */
function repsParse(r){ if(r == null || r === '') return null; if(typeof r === 'number') return {n:r, txt:r+'×', sec: Math.round(r * 2.5)};
  const t = String(r).trim(); if(/^[—–-]?$/.test(t)) return null; const m = t.match(/^(\d+)\s*(×|x\b|keer|contacten|stappen)/); const hold = t.match(/(\d+)\s*s\s*(vast|knijpen|houden|vasthouden)/); const dist = t.match(/(\d+)\s*m\b/); const mn = t.match(/(\d+)\s*min/);
  if(m){ const n = +m[1]; const per = dist ? +dist[1] / 2 + 15 : 2.5 + (hold ? +hold[1] : 0); return {n, txt:t, sec: Math.round(n * per)}; }
  return {n:null, txt:t, min: mn ? +mn[1] : null}; }
/* ---------- stappen uit een routine ---------- */
function build(rt){ const P = []; const W = []; if(!rt || !Array.isArray(rt.items)) return {P, W};
  rt.items.forEach((it, ii) => { const key = window.BEELD.sleutel(it); const exId = window.BEELD.exId(key, it); const ex = exId && window.EXS[exId]; const lib = key ? window.BEELD.oefening(key) : null;
    const name = ex ? ex.n : lib ? lib.n : it.n; const sides = it.side && (ex ? ex.perSide : true) ? ['L','R'] : [null]; const sets = it.sets || 1;
    const T = ex ? RIG.clip(ex).T : 4, rpc = ex ? (ex.repsPerCycle || 1) : 1;
    const mode = it.sec || !ex || ex.timed || ex.hold ? 'sec' : 'reps';
    /* V4.2: zonder animatie kan de speler herhalingen niet op tempo tellen. Voorheen werd '8 herhalingen' dan stil '40 seconden' (lib.sec).
       Nu: de voorgeschreven herhalingen blijven zichtbaar; de tijd is een ruime schatting (2,5 s per herhaling) en 'Klaar' gaat eerder door. */
    const rp = repsParse(it.reps); const info = !it.sec && !ex && ((rp && !rp.n && !rp.min) || (!rp && !lib));   // aanwijzing zonder telbare dosis (bv. 'HF onder 140'): geen verzonnen timer
    const est = mode === 'sec' && !it.sec && !!(rp && rp.n);
    const target = mode === 'sec' ? (it.sec || (est ? rp.sec : rp && rp.min ? rp.min * 60 : (lib && lib.sec) || 40)) : (rp ? rp.n || it.reps : it.reps);
    for(let s=0;s<sets;s++) sides.forEach((side, si) => { const w = {item:ii, k: key, exId: ex ? exId : null, lib, name, side, set:s+1, sets, mode: info ? 'info' : mode, target: info ? Infinity : target, T, rpc, opt: it.opt, cue: ex ? ex.cue : (lib && lib.how && lib.how[0]), restTxt: it.restTxt, reps: rp && rp.n ? rp.n : null, repsTxt: rp ? rp.txt : null, est, rest: sets > 1 ? (it.rest || 15) : 0, perSide: sides.length > 1};
      W.push(w); const wi = W.length-1;
      const lead = s === 0 && si === 0 ? {ph:'prep', dur:8} : si > 0 ? {ph:'switch', dur:5} : {ph:'rest', dur: it.rest || 15};
      P.push(Object.assign({w: wi}, lead)); P.push({ph:'work', w: wi}); }); });
  P.push({ph:'done', w: W.length-1}); return {P, W}; }

/* ---------- geluid, spraak, trillen ---------- */
function Audio(){ this.ctx = null; this.on = true; this.spraak = true; this.tril = true; }
Audio.prototype.init = function(onInterrupt){ if(this.ctx) return; const AC = window.AudioContext || window.webkitAudioContext; if(!AC) return; try { this.ctx = new AC(); this.ctx.onstatechange = () => { if(this.ctx.state === 'interrupted' || this.ctx.state === 'suspended' && document.visibilityState === 'visible' && this.wasRunning) onInterrupt(this.ctx.state); this.wasRunning = this.ctx.state === 'running'; }; this.wasRunning = true; } catch(e){} };
Audio.prototype.tone = function(f, d, v){ if(!this.on || !this.ctx) return; if(this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
  o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || 0.06, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + d + 0.02); };
Audio.prototype.tick = function(){ this.tone(1320, 0.05, 0.025); };
Audio.prototype.count = function(){ this.tone(660, 0.12, 0.05); };
Audio.prototype.go = function(){ this.tone(990, 0.22, 0.06); };
Audio.prototype.chime = function(){ this.tone(784, 0.25, 0.04); setTimeout(() => this.tone(1175, 0.35, 0.04), 120); };
Audio.prototype.say = function(t){ if(!this.spraak || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'nl-NL'; u.rate = 1; this.spraakSt = 'bezig'; u.onend = () => { this.spraakSt = 'klaar'; }; u.onerror = e => { this.spraakSt = 'fout:'+(e.error || ''); }; const v = speechSynthesis.getVoices().find(v => /^nl/i.test(v.lang)); if(v) u.voice = v; speechSynthesis.speak(u); } catch(e){} };
Audio.prototype.buzz = function(p){ if(this.tril && navigator.vibrate) try { navigator.vibrate(p || 25); } catch(e){} };
Audio.prototype.hush = function(){ try { window.speechSynthesis && speechSynthesis.cancel(); } catch(e){} };

/* ---------- de speler ---------- */
function Speler(root, rt, o){ this.root = root; this.rt = rt; this.o = Object.assign({beeld: window.BEELD ? window.BEELD.voorkeur() : '2d', tempo:1, tellen:'auto', onClose(){}}, o||{}); this.rm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); this.rmPlay = false;
  const b = build(rt); this.P = b.P; this.W = b.W; this.i = 0; this.acc = 0; this.runAt = null; this.paused = true; this.reason = 'start'; this.sheet = null; this.cd = null; this.started = false;
  this.view = 0; this.skipped = []; this.log = []; this.rec = this.W.map(() => ({act:0, klaar:false, skip:false, reden:null})); this.einde = null; this.audio = new Audio(); this.lastRep = -1; this.lastSec = -1; this.t0 = null; this.doneAt = null;
  this.rid = (o && o.herstel && o.herstel.rid) || 'r'+Date.now().toString(36)+Math.random().toString(36).slice(2, 7); this.slow = false; this.vidFail = {};
  this.mount(); this.enter(0, true); if(o && o.herstel) this.herstel(o.herstel); this.bindSystem(); this.loop = this.loop.bind(this); this.raf = requestAnimationFrame(this.loop); }
const SP = Speler.prototype;
SP.ph = function(){ return this.P[this.i]; };
SP.w = function(){ return this.W[this.ph().w]; };
SP.running = function(){ return !this.paused && !this.sheet && this.cd == null; };
SP.elapsed = function(){ return (this.acc + (this.runAt != null ? now() - this.runAt : 0)) / 1000; };
/* V4.2: één bron voor de voorgeschreven dosering, gebruikt op het scherm (strook), in de stem en in 'hierna' */
const fmtDuur = s => s >= 60 ? (s % 60 ? Math.floor(s/60)+' min '+(s%60)+' s' : (s/60)+' min') : s+' s';
SP.dos = function(w){ const d = [];
  if(w.mode === 'info') d.push(w.repsTxt || 'in je eigen tempo'); else d.push(w.repsTxt && w.mode !== 'reps' ? w.repsTxt+(w.perSide ? ' per kant' : '') : w.mode === 'reps' || w.est ? (w.reps || w.target)+'×'+(w.perSide ? ' per kant' : '') : fmtDuur(w.target)+(w.perSide ? ' per kant' : ''));
  if(w.sets > 1) d.push(w.sets+' sets'); if(w.rest) d.push(w.rest+' s rust tussen sets');
  if(w.perSide && w === this.W.find(x => x.item === w.item) && (!this.P[this.i] || this.P[this.i].ph !== 'work')) d.push('eerst '+SIDE[w.side].toLowerCase());
  return d; };
SP.dosZin = function(w){ if(w.mode === 'info') return (w.repsTxt || '').replace(/×/g, ' keer').replace(/·/g, ','); const n = w.repsTxt && w.mode !== 'reps' ? w.repsTxt.replace(/×/g, ' keer').replace(/·/g, ',') : w.mode === 'reps' || w.est ? (w.reps || w.target)+' keer' : fmtDuur(w.target).replace(' s', ' seconden').replace(' min', ' minuten');
  return n + (w.perSide ? ' per kant' : '') + (w.sets > 1 ? ', '+w.sets+' sets' : '') + (w.rest ? ', '+w.rest+' seconden rust' : ''); };
SP.repDur = function(w){ return w.T / w.rpc / this.o.tempo; };
SP.phaseDur = function(){ const p = this.ph(), w = this.w(); if(p.ph === 'work') return w.mode === 'info' ? Infinity : w.mode === 'sec' ? w.target : (this.o.tellen === 'hand' ? Infinity : w.target * this.repDur(w)); return p.dur || 0; };
SP.note = function(e){ this.log.push([Math.round(now()), e]); if(this.log.length > 200) this.log.shift(); };

/* klok starten/stoppen */
SP.clockStop = function(){ if(this.runAt != null){ this.acc += now() - this.runAt; this.runAt = null; } };
SP.clockStart = function(){ if(this.runAt == null && this.running()) this.runAt = now(); };

/* pauze: reden bepaalt de melding; hervatten alleen via resume() */
SP.pause = function(reason){ if(this.ph().ph === 'done') return; this.clockStop(); if(this.cd != null){ this.cd = null; } if(!this.paused) this.note('pauze:'+reason); this.paused = true; this.reason = reason || 'gebruiker'; this.audio.hush(); this.release(); this.paint(); this.snap(); };
SP.resume = function(){ if(this.sheet || this.ph().ph === 'done') return; if(!this.paused && this.cd == null) return;
  /* v4.74 (P0b, I10): hervatten na pauze, vergrendelen of een tabwissel gaat opnieuw door de veiligheidspoort (alleen met de vlag aan) */
  if(window.veiligPoort && !window.veiligPoort(this.rt, 'hervatten', {vanaf: this.W[this.ph().w] ? this.W[this.ph().w].item : 0, stil: true, door: () => this.resume()})) return;
  if(!this.started && this.ph().ph !== 'work'){ const pg = this.pijnRaakt(this.ph().w); if(pg){ this.openSheet('pijnvolg', {wi: this.ph().w, b: pg, eerst: true}); return; } } this.audio.init(s => this.pause(s === 'interrupted' ? 'onderbroken' : 'geluid'));
  if(!this.started){ this.started = true; this.t0 = Date.now(); }
  this.paused = false; if(this.ph().ph === 'work'){ this.cd = now() + 3000; this.lastCd = 4; } else { this.cd = null; this.clockStart(); } this.note('hervat'); this.ontgrendel(); this.lock(); this.paint(); };
/* V4.3.2: iOS laat media alleen starten binnen een tik (zeker in een kader of in de energiebesparingsmodus). De speler start de video pas na het aftellen,
   dus buiten de tik. Daarom hier, nog binnen de tik: audio hervatten met een stille buffer, spraak één keer aanzetten en de video één keer laten spelen.
   WebKit onthoudt per media-element dat de gebruiker het heeft gestart; de speler hergebruikt dat ene element voor alle volgende oefeningen. */
SP.ontgrendel = function(){ const A = this.audio;
  if(A.ctx){ try { if(A.ctx.state !== 'running') A.ctx.resume().catch(() => {}); const b = A.ctx.createBuffer(1, 1, 22050), src = A.ctx.createBufferSource(); src.buffer = b; src.connect(A.ctx.destination); src.start(0); } catch(e){} }
  if(A.spraak && window.speechSynthesis && !this.spraakAan){ try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'nl-NL'; speechSynthesis.speak(u); this.spraakAan = true; } catch(e){} }
  const fv = this.root.querySelector('.fv'); if(fv && !fv.hidden && fv.paused){ let pr; try { pr = fv.play(); } catch(e){}
    if(pr && pr.then) pr.then(() => { if(this.vidBlock){ this.vidBlock = false; this.bron(); } this.note('video-ontgrendeld'); this.vidTick(true); }, e => { this.note('video-geweigerd:'+(e && e.name)); }); } };
/* V4.3.2 diagnose (?diag=1, alleen prototype): wat de speler zelf heeft meegemaakt, voor de praktijktest */
SP.diag = function(){ const A = this.audio, r = this.result(), t0 = this.log.length ? this.log[0][0] : 0; let kader = false; try { kader = window.top !== window.self; } catch(e){ kader = true; }
  return {tijd:new Date().toISOString(), routine:this.rt.n, kader, audio:A.ctx ? A.ctx.state : 'geen', spraak:this.spraakSt || 'niet gesproken', wakelock:this.wl ? 'actief' : this.wlFail ? 'geweigerd' : 'niet actief',
    resultaat:r, log:this.log.map(([t, e]) => '+'+((t - t0) / 1000).toFixed(1)+' s '+e)}; };
SP.toggle = function(){ if(this.paused || this.cd != null){ if(this.cd != null){ this.pause('gebruiker'); } else this.resume(); } else this.pause('gebruiker'); };

/* naar een fase */
SP.enter = function(i, silent){ this.clockStop(); { const q = this.P[this.i]; if(q && q.ph === 'work' && this.started) this.rec[q.w].act += this.acc / 1000; } i = Math.max(0, Math.min(this.P.length-1, i)); while(i < this.P.length-1 && this.P[i].ph !== 'done' && this.rec[this.P[i].w].skipAuto) i++; this.i = i; this.acc = 0; this.lastRep = -1; this.lastSec = -1; const p = this.ph(), w = this.w();
  this.setFig(); this.note('fase:'+p.ph+':'+p.w);
  const pg = this.started && !['work','done'].includes(p.ph) ? this.pijnRaakt(p.w) : null;
  if(pg){ this.clockStart(); this.paint(true); this.snap(); this.note('pijngebied:'+p.w); this.audio.chime(); this.audio.say('Eerst even checken. '+w.name+' werkt op hetzelfde gebied als waar je pijn meldde.'); this.openSheet('pijnvolg', {wi: p.w, b: pg}); return; }
  if(!silent){ if(p.ph === 'prep'){ this.audio.chime(); this.audio.say(w.name + ', ' + this.dosZin(w) + (w.side ? '. Begin '+SIDE[w.side].toLowerCase()+'.' : '.') + this.extraZin(w)); this.audio.buzz(30); }
    else if(p.ph === 'switch'){ this.audio.chime(); this.audio.say('Wissel. '+SIDE[w.side]+'.'); this.audio.buzz([30,60,30]); }
    else if(p.ph === 'rest'){ this.audio.chime(); this.audio.say('Rust, '+(p.dur || 0)+' seconden. '+(w.restTxt ? w.restTxt+'. ' : '')+'Hierna set '+w.set+' van '+w.sets+'.'); }
    else if(p.ph === 'work'){ this.audio.go(); this.audio.buzz(40); }
    else if(p.ph === 'done'){ this.audio.chime(); this.audio.say(this.einde ? 'Routine gestopt.' : 'Routine klaar.'); this.audio.buzz([40,80,40]); this.doneAt = Date.now(); this.paused = true; this.release(); } }
  this.clockStart(); this.paint(true); this.snap(); };
/* tussenstand voor hervatten na sluiten, herladen of een onderbreking */
SP.snap = function(){ if(!this.o.onSnap) return; const p = this.ph(); if(p.ph === 'done' || (!this.started && !this.skipped.length)) return;
  this.o.onSnap({rid:this.rid, rt:this.rt.id, naam:this.rt.n, oefenen:!!this.o.oefenen, i:this.i, acc:Math.round(this.acc), rec:this.rec, skipped:this.skipped, started:this.started, t0:this.t0, stap:p.w+1, totaal:this.W.length, fase:p.ph}); };
SP.herstel = function(h){ if(!h || h.rt !== this.rt.id || !Array.isArray(h.rec) || h.rec.length !== this.W.length) return false;
  if(window.veiligPoort && !window.veiligPoort(this.rt, 'herstel', {stil: true})) return false;
  this.rec = h.rec.map(r => Object.assign({act:0, klaar:false, skip:false, reden:null}, r)); this.skipped = (h.skipped || []).slice(); this.started = !!h.started; this.t0 = h.t0 || null;
  this.enter(Math.min(h.i || 0, this.P.length-2), true); this.acc = Math.max(0, h.acc || 0); this.paused = true; this.reason = 'hersteld'; this.note('hersteld'); this.paint(true); return true; };
SP.next = function(){ const p = this.ph(); if(p.ph === 'done') return; this.enter(this.i + 1); };
/* overslaan = de huidige stap (deze kant) overslaan, met ongedaan maken */
/* handenvrij: wat je anders op het scherm zou moeten lezen, ook uitspreken (alleen bij het begin van een oefening) */
SP.extraZin = function(w){ let t = ''; const pj = this.o.pijn; if(pj && w.k && (pj.ks || []).includes(w.k)) t += ' Hier meldde je eerder pijn. Alleen doen als het geen pijn doet.';
  const a = window.BEELD.omgeving && window.BEELD.omgeving(w.k, this.o.omg); if(a) t += ' ' + window.BEELD.omgZin(a);
  return t; };
SP.skip = function(){ const p = this.ph(); if(p.ph === 'done') return; const w = this.w(); const from = this.i;
  let j = this.i + 1; if(p.ph !== 'work') j = this.i + 2; // in voorbereiding: sla ook het werk erna over
  j = Math.min(j, this.P.length-1); this.skipped.push({w: p.w, name: w.name + (w.side ? ' '+SIDE[w.side].toLowerCase() : ''), from, reden:null}); this.rec[p.w].skip = true;
  this.note('skip:'+p.w); this.enter(j); this.toast(this.skipped[this.skipped.length-1]); };
SP.undoSkip = function(){ const s = this.skipped.pop(); if(!s) return; (s.ws || [s.w]).forEach(i => { this.rec[i].skip = false; this.rec[i].reden = null; }); this.note('undo'); this.enter(s.from, true); this.pause('ongedaan'); this.hideToast(); };
/* V4.2: na pijn bij één stap kun je kiezen: alleen deze kant/set, de hele oefening (alle kanten en sets die nog komen), of de routine beëindigen.
   'rest' = de stappen van dezelfde oefening ná de pijnstap die nog niet gedaan zijn. */
/* V4.2.1 (voorstel, regel V3): na een pijnmelding begint geen volgende oefening voor hetzelfde lichaamsgebied vanzelf.
   Bronnen: pijn in deze routine (stap met reden pijn) en pijn eerder vandaag (o.pijn.plekken). Zelfde gebied = VW.gebieden; zelfde kant of kant onbekend. */
SP.pijnBronnen = function(){ const out = []; const VW = window.VW; if(!VW) return out;
  this.W.forEach((w, i) => { if(this.rec[i].reden === 'pijn' && w.k) out.push({wi:i, item:w.item, k:w.k, naam:w.name, kant:w.side || null, gb:VW.gebieden(w.k)}); });
  const pj = this.o.pijn; for(const p of (pj && pj.plekken) || []) if(p.k) out.push({wi:-1, item:-1, k:p.k, naam:p.naam, kant:p.kant || null, gb:VW.gebieden(p.k), eerder:true});
  return out.filter(b => b.gb.length); };
SP.pijnRaakt = function(wi){ const w = this.W[wi]; if(!w || !w.k || !window.VW || (this.pijnAck && this.pijnAck.has(w.item))) return null; const gb = VW.gebieden(w.k); if(!gb.length) return null;
  return this.pijnBronnen().find(b => b.item !== w.item && b.gb.some(g => gb.includes(g)) && (!b.kant || !w.side || b.kant === w.side)) || null; };
SP.ack = function(item){ (this.pijnAck = this.pijnAck || new Set()).add(item); };
/* overslaan wat botst: de stappen van deze oefening aan dezelfde kant (of alle, als de kant onbekend is) */
SP.volgSkip = function(wi, b){ const it = this.W[wi].item, ws = []; for(let i = wi; i < this.W.length; i++){ const w = this.W[i], r = this.rec[i]; if(w.item !== it) break;
    if(!r.skip && !r.klaar && !(r.act > 0) && (!b.kant || !w.side || w.side === b.kant)){ r.skip = true; r.skipAuto = true; r.reden = 'pijn-gebied'; ws.push(i); } }
  this.skipped.push({w: wi, ws, name: this.W[wi].name, from: this.i, reden:'pijn-gebied'}); this.note('pijngebied-skip:'+ws.join(',')); this.ack(it);
  let j = this.P.findIndex(q => q.w > wi && !this.rec[q.w].skipAuto); if(j < 0) j = this.P.length-1; this.enter(j); };
SP.restVan = function(wi){ const it = this.W[wi].item; const out = []; for(let i = wi + 1; i < this.W.length; i++){ if(this.W[i].item !== it) break; const r = this.rec[i]; if(!r.skip && !r.klaar && !(r.reps > 0) && !(r.act > 0)) out.push(i); } return out; };
SP.skipOefening = function(wi, reden){ const ws = this.restVan(wi); ws.forEach(i => { this.rec[i].skip = true; this.rec[i].reden = reden; });
  const last = ws.length ? ws[ws.length-1] : wi; let j = this.P.findIndex(q => q.w > last); if(j < 0) j = this.P.length-1;
  const s = this.skipped[this.skipped.length-1]; if(s && s.w === wi){ s.ws = [wi].concat(ws); s.from = s.from; }
  this.note('skipOef:'+wi+'+'+ws.length); this.enter(j); };
SP.prev = function(){ const p = this.ph(); // terug naar het begin van deze stap; binnen 3 s naar de vorige
  let lead = this.i; while(lead > 0 && this.P[lead].w === p.w && this.P[lead].ph === 'work') lead--; if(this.P[lead].w !== p.w) lead++;
  if(p.ph !== 'work' || this.elapsed() < 3){ let k = lead - 1; while(k > 0 && this.P[k].ph === 'work') k--; while(k > 0 && this.P[k-1] && this.P[k-1].w === this.P[k].w && this.P[k-1].ph !== 'work') k--; lead = Math.max(0, k); }
  this.enter(lead); };
SP.manualDone = function(){ if(this.ph().ph === 'work'){ this.rec[this.ph().w].klaar = true; this.next(); } };

/* ---------- vensters ---------- */
SP.openSheet = function(kind, data){ this.pause(kind === 'pijn' ? 'pijn' : 'venster'); this.sheet = kind; this.sheetData = data; this.note('open:'+kind); this.paint(); const el = this.root.querySelector('.sp-sheet'); setTimeout(() => { const h = el.querySelector('h2'); h && h.focus(); }, 30); };
SP.closeSheet = function(){ if(!this.sheet) return; this.learnV = null; const k = this.sheet; this.sheet = null; this.note('sluit:'+k); if(this.learn){ cancelAnimationFrame(this.learn.raf); this.learn = null; } this.reason = 'venster'; this.paint(); const b = this.root.querySelector('.sp-play'); b && b.focus(); };

/* ---------- systeem: scherm uit, app verlaten, gesprek ---------- */
SP.bindSystem = function(){ this.onVis = () => { if(document.visibilityState === 'hidden'){ if(this.started && this.ph().ph !== 'done' && (!this.paused || this.cd != null)) this.pause('verborgen'); } else if(this.running()) this.lock(); };
  this.onHide = () => { if(this.started && (!this.paused || this.cd != null)) this.pause('verborgen'); };
  document.addEventListener('visibilitychange', this.onVis); window.addEventListener('pagehide', this.onHide);
  this.onKey = e => { if(e.target.closest('input,textarea,select')) return; if(e.key === 'Escape'){ if(this.sheet){ e.preventDefault(); this.closeSheet(); } return; } if(this.sheet) return;
    if(e.key === ' ' && !e.target.closest('button')){ e.preventDefault(); this.toggle(); } else if(e.key === 'ArrowRight') this.skip(); else if(e.key === 'ArrowLeft') this.prev(); };
  document.addEventListener('keydown', this.onKey);
  /* bediening op afstand: knoppen van oordopjes, horloge of vergrendelscherm, waar de browser dat doorgeeft */
  if('mediaSession' in navigator){ try { const ms = navigator.mediaSession; if(window.MediaMetadata) ms.metadata = new MediaMetadata({title: this.rt.n, artist: 'Herstel en mobiliteit'});
    const H = {play: () => this.resume(), pause: () => this.pause('gebruiker'), nexttrack: () => this.skip(), previoustrack: () => this.prev()};
    for(const k in H) ms.setActionHandler(k, H[k]); this.msOn = Object.keys(H); } catch(e){ this.msOn = null; } } };
SP.lock = async function(){ try { if('wakeLock' in navigator && !this.wl && document.visibilityState === 'visible'){ this.wl = await navigator.wakeLock.request('screen'); this.note('wakelock:aan'); this.wl.addEventListener('release', () => { this.wl = null; this.note('wakelock:los'); }); } else if(!('wakeLock' in navigator)) this.note('wakelock:ontbreekt'); } catch(e){ this.wlFail = true; this.note('wakelock:geweigerd:'+(e && e.name)); } };
SP.release = function(){ try { this.wl && this.wl.release(); } catch(e){} this.wl = null; };
SP.destroy = function(){ if(this.msOn){ try { this.msOn.forEach(k => navigator.mediaSession.setActionHandler(k, null)); } catch(e){} } cancelAnimationFrame(this.raf); document.removeEventListener('visibilitychange', this.onVis); window.removeEventListener('pagehide', this.onHide); document.removeEventListener('keydown', this.onKey); this.release(); this.audio.hush(); if(this.fig3 && this.fig3.dispose) this.fig3.dispose(); this.root.innerHTML = ''; };

/* ---------- figuur ---------- */
SP.setFig = function(){ const w = this.w(); const host = this.root.querySelector('.sp-fig'); if(!host) return;
  const keuze = this.keuze = window.BEELD.kies(w.k, this.o.beeld, {vidFail: this.vidFail, f3Fail: this.F3 === false});
  let V4 = keuze.video; if(V4 && V4.cams){ this.vcam = (this.vcam || 0) % V4.cams.length; V4 = keuze.video = Object.assign({}, V4, V4.cams[this.vcam]); } this.bron();
  let fv = host.querySelector('.fv');
  if(keuze.soort === 'video'){
    if(!fv){ fv = document.createElement('video'); fv.className = 'fv'; fv.muted = true; fv.defaultMuted = true; /* V4.3.1: zelf lussen; het loop-attribuut bleef in WebKit soms hangen op de sprong naar het begin */ fv.loop = false; fv.addEventListener('ended', () => { try { fv.currentTime = 0; } catch(e){} if(this.vidOn && this.ph().ph === 'work' && this.running()){ const pr = fv.play(); if(pr && pr.catch) pr.catch(() => {}); } }); fv.playsInline = true; fv.setAttribute('playsinline', ''); fv.setAttribute('muted', ''); fv.preload = 'auto'; fv.setAttribute('aria-hidden', 'true'); if(!host.querySelector('.fv-ov')){ const ov = document.createElement('div'); ov.className = 'fv-ov'; ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = '<svg class="fv-pijl"><defs><marker id="fvkop" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1 9 5 1 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><path d="" marker-end="url(#fvkop)"/></svg><p class="fv-hint"></p>'; host.appendChild(ov); } const im = document.createElement('img'); im.className = 'fv-still'; im.alt = ''; im.setAttribute('aria-hidden', 'true'); host.appendChild(im); host.appendChild(fv);
      const toon = () => { if(fv.readyState >= 2){ fv.dataset.klaar = '1'; if(this.vidTraag){ this.vidTraag = null; this.bron(); } } }; fv.addEventListener('loadeddata', toon); fv.addEventListener('seeked', toon); fv.addEventListener('playing', toon); }
    if(fv.dataset.k !== w.k+'|'+V4.src){ fv.dataset.k = w.k+'|'+V4.src; /* V4.3.1 testhaak (alleen prototype): ?videofout=1 bootst een kapotte video na, ?videotraag=1 een video die niet laadt */
      const TQ = location.search, vsrc = /[?&]videofout=1/.test(TQ) ? 'media/hm/__ontbreekt__' : V4.src; fv.innerHTML = /[?&]videotraag=1/.test(TQ) ? '' : '<source src="'+vsrc+'.mp4" type="video/mp4"><source src="'+vsrc+'.webm" type="video/webm">'; fv.poster = V4.src+'.jpg'; fv.dataset.klaar = ''; this.vidBlock = false; this.vidPend = false; { const im = host.querySelector('.fv-still'); if(im) im.src = V4.src+'.jpg'; }
      const k = w.k; const fail = () => { if(this.vidFail[k]) return; this.vidFail[k] = true; this.note('video-fout:'+k); this.setFig(); this.paint(); };
      const last = fv.querySelector('source:last-child'); if(last) last.addEventListener('error', fail); fv.onerror = fail; fv.load();
      /* V4.3.1: nooit een zwart vlak of eindeloos wachten. Mislukt ook de foto van de beginhouding, dan meteen 2D. Is de video na 10 s nog niet klaar,
         dan blijft de foto staan met een korte melding; komt de video later alsnog, dan neemt hij het gewoon over. */
      { const im = host.querySelector('.fv-still'); if(im) im.onerror = () => { if(fv.dataset.klaar !== '1') fail(); }; }
      clearTimeout(this.vidWd); const key = fv.dataset.k, wd = +((TQ.match(/[?&]wd=(\d+)/) || [])[1] || 10000);
      this.vidWd = setTimeout(() => { if(fv.dataset.k !== key || fv.dataset.klaar === '1' || this.vidFail[k]) return; this.note('video-traag:'+k);
        const im = host.querySelector('.fv-still'); if(!(im && im.complete && im.naturalWidth)) fail(); else { this.vidTraag = k; this.bron(); } }, wd); }
    fv.hidden = false; fv.style.transform = w.side && w.side !== V4.side ? 'scaleX(-1)' : ''; { const im = host.querySelector('.fv-still'); if(im){ im.hidden = false; im.style.transform = fv.style.transform; } } this.vidOn = V4;
    host.querySelector('.f2').style.display = 'none'; if(this.fig3) this.fig3.r.domElement.style.display = 'none'; host.querySelector('.f-static').hidden = true; this.fig = null;
    this.vidTick(true); return; }
  if(fv){ fv.hidden = true; try { fv.pause(); } catch(e){} const im = host.querySelector('.fv-still'); if(im) im.hidden = true; } this.vidOn = null; { const ov = this.root.querySelector('.fv-ov'); if(ov) ov.dataset.on = ''; }
  if(!w.exId){ if(this.fig3) this.fig3.r.domElement.style.display = 'none'; host.querySelector('.f2').style.display = 'none'; const fs = host.querySelector('.f-static'); fs.hidden = false; const rg = (window.V3 && V3.regionsFor(w.lib ? w.lib.g : [])) || [];
    /* V4.2: zonder lichaamsdeel (inlopen, strides, fiets) is een lege lichaamskaart misleidend: dan een rustige tekstkaart met de dosering */
    if(!rg.length){ this.keuze = Object.assign({}, this.keuze, {soort:'tekst'}); this.bron(); fs.innerHTML = '<div class="fs-act"><b>'+esc(w.name)+'</b><span>'+esc(this.dos(w)[0])+'</span>'+(w.cue ? '<p>'+esc(w.cue)+'</p>' : '')+'</div>'; this.fig = null; return; }
    fs.innerHTML = '<div class="fs-map"></div>'; new KaartV3.BodyMap(fs.querySelector('.fs-map'), {view: rg.some(r => ['bovenrug','lat','onderrug','bil','hamstring','kuit'].includes(r)) ? 'achter' : 'voor', h: Math.max(150, host.clientHeight - 190), sel: rg.length ? {id: rg[0]} : null, multi: rg}); this.fig = null; return; }
  host.querySelector('.f-static').hidden = true; const ex = window.EXS[w.exId]; const views = ex.views; if(this.view >= views.length) this.view = 0;
  const o = {view: this.view, mirror: w.side === 'R', yawOff:0, pitchOff:0};
  if(keuze.soort === '3d'){ host.querySelector('.f2').style.display = 'none';
    if(this.fig3){ this.fig3.r.domElement.style.display = ''; this.fig3.set(ex, o); this.fig = this.fig3; }
    else if(window.Fig3D){ try { this.fig3 = new window.Fig3D(host.querySelector('.f3'), ex, o); this.fig = this.fig3; } catch(e){ this.F3 = false; return this.setFig(); } }
    else { this.fig = null; this.want3 = true; }
    if(this.F3 !== false && this.fig) return; }
  if(this.fig3) this.fig3.r.domElement.style.display = 'none'; const sv = host.querySelector('.f2'); sv.style.display = '';
  if(this.fig2){ this.fig2.set(ex, o); } else this.fig2 = new R2C.Fig2C(sv, ex, o); this.fig = this.fig2; };
/* wat je ziet en waarom: klein label bij informatie, duidelijke melding bij een fout */
SP.bron = function(){ const k = this.keuze; const el = this.root.querySelector('.sp-src'); if(!el || !k) return;
  if(k.soort === 'tekst'){ el.textContent = 'Geen beeld nodig'; el.dataset.ernst = 'ok'; el.setAttribute('role', 'note'); return; }
  const cam = k.soort === 'video' ? 'Video · '+(k.video.camKort || 'vaste camera') : k.soort === '3d' ? '3D' : k.soort === '2d' ? '2D' : 'Lichaamskaart · paars is waar je het voelt';
  /* V4.2: kort houden, het moet op 320 px op één of twee regels passen; de volledige uitleg staat in de title en de uitlegsheet */
  if(k.soort === 'video' && this.vidBlock){ el.textContent = 'Tik op het beeld om de beweging te laten lopen'; el.dataset.ernst = 'let'; el.setAttribute('role', 'note'); return; }
  if(k.soort === 'video' && this.vidTraag && this.vidTraag === (this.w() || {}).k){ el.textContent = 'Video laadt nog · je ziet de beginhouding als foto'; el.dataset.ernst = 'let'; return; }
  el.textContent = k.reden && k.ernst === 'fout' ? k.reden : k.soort === 'kaart' ? 'Nog geen animatie · paars = waar je het voelt' : cam + (k.reden ? ' · '+k.reden.toLowerCase().replace(' voor deze oefening', '') : '') + ' · niet beoordeeld';
  /* V4.2.1: geen beeld mag als gecontroleerd overkomen; geen enkele animatie is door een fysio of trainer bekeken */
  el.title = k.soort === 'kaart' ? 'Lichaamskaart: voor deze oefening is er nog geen animatie. Paars is waar je het hoort te voelen.' : 'Deze beweging is gemaakt op basis van beschrijvingen en nog niet door een fysiotherapeut of trainer beoordeeld. Bij twijfel volg je de tekst en je eigen gevoel, niet het beeld.';
  el.dataset.ernst = k.ernst || 'ok'; el.setAttribute('role', k.ernst === 'fout' ? 'alert' : 'note');
  if(k.ernst === 'fout' && this.lastFout !== k.reden){ this.lastFout = k.reden; this.note('beeld-terugval'); } };
/* animatietijd: in voorbereiding/wissel/rust stilstaand in de beginhouding; tijdens werk loopt de beweging */
SP.animT = function(){ const p = this.ph(), w = this.w(); if(!this.fig) return 0; const kt = this.fig.kt;
  if(p.ph !== 'work') return kt.start; if(this.rm && !this.rmPlay) return kt.end; return kt.start + this.elapsed() * this.o.tempo; };
SP.ademSnel = function(){ const w = this.w(); const ex = w.exId && window.EXS[w.exId]; if(!ex) return false; const B = ex.breath === 'ritme' ? [[0,0.4],[0.4,1]] : ex.breath; if(!Array.isArray(B)) return false; return Math.min(...B.map(x => x[1] - x[0])) * w.T < 2.5; };   // T in seconden bij normale snelheid
SP.breath = function(t){ const w = this.w(); if(!w.exId) return null; const ex = window.EXS[w.exId]; const T = w.T; const u = ((t % T) + T) % T / T;
  const B = ex.breath === 'ritme' ? [[0,0.4,'in'],[0.4,1,'uit']] : ex.breath; if(!B) return {k:'vrij', s:0.5};
  for(const [a, b, k] of B){ if(u >= a && u < b){ const f = (u-a)/(b-a); const e = 0.5 - 0.5*Math.cos(Math.PI*f); return {k, s: k === 'in' ? e : 1-e}; } }
  // tussen twee intervallen: houden
  let last = null; for(const iv of B) if(iv[1] <= u) last = iv; return {k:'houd', s: last && last[2] === 'in' ? 1 : 0}; };

/* ---------- lus ---------- */
SP.loop = function(){ this.raf = requestAnimationFrame(this.loop);
  if(this.want3 && window.Fig3D){ this.want3 = false; this.setFig(); }
  const p = this.ph(); if(p.ph === 'done'){ return; }
  // aftellen bij hervatten
  if(this.cd != null){ const left = (this.cd - now())/1000; const n = Math.ceil(left); if(n !== this.lastCd && n > 0){ this.lastCd = n; this.audio.count(); }
    if(left <= 0){ this.cd = null; this.clockStart(); this.note('loopt'); if(p.ph === 'work') this.audio.go(); }
    this.paintLive(); this.drawFig(); return; }
  if(this.running()){ const e = this.elapsed(), d = this.phaseDur(); const w = this.w();
    if(p.ph === 'work' && w.mode === 'reps'){ const r = Math.floor(e / this.repDur(w)); if(r !== this.lastRep){ if(this.lastRep >= 0) this.audio.tick(); this.lastRep = r;
        if(this.o.tellen === 'auto' && w.target - r === 3 && r > 0) this.audio.say('Nog drie'); } }
    if(p.ph === 'work' && w.mode === 'sec'){ const left = Math.ceil(d - e); if(left !== this.lastSec){ this.lastSec = left; if(left === 10 && d >= 25) this.audio.say('Nog tien seconden'); if(left <= 3 && left > 0) this.audio.count(); } }
    if(p.ph !== 'work'){ const left = Math.ceil(d - e); if(left !== this.lastSec){ this.lastSec = left; if(left <= 3 && left > 0) this.audio.count(); } }
    if(e >= d){ if(p.ph === 'work') this.rec[p.w].klaar = true; this.next(); return; } }
  this.paintLive(); this.drawFig(); };
/* richtingspijl en techniekhint: alleen tijdens het werk, alleen als de video loopt, en uit te zetten */
/* V4.2: de randen van de video lopen zacht uit in de achtergrond, ook als het beeld (contain) niet het hele vlak vult */
SP.rand = function(fv, V4){ const host = fv.parentNode; let r = host.querySelector('.fv-rand'); if(!r){ r = document.createElement('div'); r.className = 'fv-rand'; r.setAttribute('aria-hidden', 'true'); host.appendChild(r); }
  const W = fv.clientWidth, H = fv.clientHeight; if(!W || !H) return; const k = W+'x'+H; if(r.dataset.k === k) return; r.dataset.k = k;
  const s = Math.min(W / V4.w, H / V4.h), dw = V4.w * s, dh = V4.h * s; Object.assign(r.style, {left: ((W - dw) * .5)+'px', top: ((H - dh) * .45)+'px', width: dw+'px', height: dh+'px'}); };
SP.hint = function(fv, V4, aan){ this.rand(fv, V4); const ov = this.root.querySelector('.fv-ov'); if(!ov) return; const p = this.ph(), w = this.w();
  if(!aan || this.o.hints === false || p.ph !== 'work' || !V4.hints){ ov.dataset.on = ''; return; }
  const fr = (fv.currentTime % V4.loopS) / V4.loopS, h = V4.hints.find(x => fr >= x.a && fr < x.b), r = (V4.richting || []).find(x => fr >= x.a && fr < x.b);
  const box = fv.getBoundingClientRect(), host = ov.parentNode.getBoundingClientRect(), s = Math.min(box.width / V4.w, box.height / V4.h), dw = V4.w * s, dh = V4.h * s, ox = (box.width - dw) * .5, oy = (box.height - dh) * .45;
  const spiegel = !!(w.side && w.side !== V4.side); const P = q => [ox + (spiegel ? 1 - q[0] : q[0]) * dw, oy + q[1] * dh];
  const svg = ov.querySelector('svg'); svg.setAttribute('viewBox', '0 0 '+Math.round(box.width)+' '+Math.round(box.height)); svg.setAttribute('width', box.width); svg.setAttribute('height', box.height);
  const pa = ov.querySelector('path[marker-end]'); if(r){ const A = P(r.van), B = P(r.naar), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, k = 22 / L;
    const a0 = [A[0] - dx * k * .2, A[1] - dy * k * .2 - 18], b0 = [B[0] + dx * k, B[1] + dy * k - 18], m = [(a0[0] + b0[0]) / 2 + dy * .25, (a0[1] + b0[1]) / 2 - Math.abs(dx) * .18];
    pa.setAttribute('d', 'M'+a0.map(Math.round)+' Q'+m.map(Math.round)+' '+b0.map(Math.round)); svg.dataset.on = '1'; } else svg.dataset.on = '';
  /* v4.72: de hint volgde de lus van de video en knipperde daardoor elke seconde (Yorick, iPhone). Nu blijft een hint minstens 4 s staan
     en verdwijnt hij niet tussen twee hints in; de pijl volgt de beweging wel. */
  const t = ov.querySelector('.fv-hint'), tn = performance.now(), hk = w.k + '|' + (w.side || '');
  if(!this.hv || this.hv.k !== hk){ this.hv = {k: hk, t: '', sinds: 0}; }
  if(h && h.t !== this.hv.t && (!this.hv.t || tn - this.hv.sinds >= 4000)){ this.hv.t = h.t; this.hv.sinds = tn; }
  if(this.hv.t){ if(t.textContent !== this.hv.t) t.textContent = this.hv.t; t.dataset.on = '1'; } else t.dataset.on = ''; ov.dataset.on = '1'; };
SP.vidTick = function(force){ const fv = this.root.querySelector('.fv'); const V4 = this.vidOn; if(!fv || !V4) return; const p = this.ph(), w = this.w();
  const loopt = p.ph === 'work' && this.running() && (!this.rm || this.rmPlay);
  if(loopt){ const rate = w.mode === 'reps' ? Math.max(0.25, Math.min(2, V4.loopS / this.repDur(w))) : 1; if(Math.abs(fv.playbackRate - rate) > 0.01) fv.playbackRate = rate;
    if(fv.paused && !this.vidBlock && !this.vidPend){ this.vidPend = true; const pr = fv.play(); const klaar = () => { this.vidPend = false; }; setTimeout(klaar, 3000); /* sommige WebKit-versies laten de belofte nooit aflopen */
      if(pr && pr.then) pr.then(() => { klaar(); if(!this.vidSpeelt || this.vidSpeelt !== fv.dataset.k){ this.vidSpeelt = fv.dataset.k; this.note('video-speelt:'+w.k); } }, e => { klaar(); if(e && e.name === 'NotAllowedError'){ this.vidBlock = true; this.note('video-geblokt:'+w.k); this.bron(); } }); else klaar(); }
    /* V4.3.1: bewaking tegen een bevroren beeld. Sommige WebKit-versies blijven bij lage snelheid hangen op de lus-sprong naar het begin (seeking zonder seeked).
       Staat de tijd 1,2 s stil terwijl de video hoort te lopen en alles binnen is, dan zelf terug naar het begin en verder spelen. Hapert hij drie keer, dan de foto + 2D. */
    const tn = performance.now(), ct = fv.currentTime; if(!this.vw || this.vw.k !== fv.dataset.k || Math.abs(ct - this.vw.t) > 0.01){ this.vw = {k:fv.dataset.k, t:ct, sinds:tn, n:(this.vw && this.vw.k === fv.dataset.k) ? this.vw.n : 0}; }
    else if(!this.vidBlock && !fv.paused && tn - this.vw.sinds > 1200 && fv.readyState >= 2){ this.vw.n++; this.vw.sinds = tn; this.note('video-hapert:'+w.k+':'+ct.toFixed(2));
      if(this.vw.n >= 3){ this.vidFail[w.k] = true; this.setFig(); this.paint(); return; }
      try { fv.currentTime = ct >= (fv.duration || 0) - 0.08 ? 0.001 : ct + 0.04; } catch(e){} const pr = fv.play(); if(pr && pr.catch) pr.catch(() => {}); } }
  else { this.vw = null; if(!fv.paused) fv.pause(); const doel = p.ph === 'work' && this.rm && !this.rmPlay ? V4.eindS : (p.ph === 'work' ? null : 0); if(doel != null && (force || Math.abs(fv.currentTime - doel) > 0.05)) { try { fv.currentTime = doel; } catch(e){} } }
  this.hint(fv, V4, loopt); };
SP.drawFig = function(){ if(this.vidOn){ this.vidTick(); return; } if(!this.fig) return; const tn = performance.now(); if(this.lastDraw && tn - this.lastDraw < 31 && this.fig === this.fig2) return; this.lastDraw = tn; const t = this.animT(); this.fig.render(t); const b = this.breath(t); const orb = this.root.querySelector('.sp-orb');
  if(orb){ if(!b || this.ph().ph !== 'work'){ orb.hidden = true; } else { orb.hidden = false; /* v4.72: korter dan 2,5 s per fase is niet te lezen (Yorick, iPhone): dan een vaste tekst en geen pulserende cirkel */ if(this.ademSnel()){ orb.style.setProperty('--s', '0.8'); orb.dataset.k = 'vrij'; orb.querySelector('b').textContent = 'rustig ademen'; } else { orb.style.setProperty('--s', (0.55 + 0.45*b.s).toFixed(3)); orb.dataset.k = b.k; orb.querySelector('b').textContent = {in:'in', uit:'uit', houd:'houd', vrij:'rustig'}[b.k]; } } } };

/* ---------- opbouw ---------- */
SP.mount = function(){ const r = this.root; r.classList.add('sp'); if(r.tagName !== 'MAIN'){ r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-label', 'Routinespeler: '+this.rt.n); }
  r.innerHTML = '<div class="sp-top"><button class="ib sp-x" data-a="stop" aria-label="Routine stoppen">'+ic('x')+'</button><div class="sp-title"><b>'+esc(this.rt.n)+'</b><span class="sp-pos" aria-live="off"></span></div><button class="ib" data-a="inst" aria-label="Instellingen">'+ic('set')+'</button></div>'
   + '<div class="sp-prog" aria-hidden="true">'+this.W.map(() => '<i><b></b></i>').join('')+'</div>'
   + '<div class="sp-stage"><div class="sp-fig"><div class="f3"></div><canvas class="f2" role="img" aria-label="Animatie van de oefening"></canvas><div class="f-static" hidden></div></div>'
   + '<div class="sp-hud"><span class="sp-side"></span><p class="sp-src" data-ernst="ok"></p><button class="sp-view" data-a="view" aria-label="Andere camera"></button></div>'
   + '<div class="sp-orb" hidden aria-hidden="true"><i></i><b></b></div><div class="sp-count" aria-hidden="true"></div>'
   + '<div class="sp-ov" hidden></div><button class="sp-rm" data-a="rmplay" hidden></button><div class="sp-toast" hidden role="status" aria-live="polite"></div><div class="sp-bar"><b></b></div></div>'
   + '<div class="sp-panel"><div class="sp-info"><p class="sp-kicker"></p><h1 class="sp-name"></h1><ul class="sp-dos" aria-label="Voorgeschreven"></ul><p class="sp-cue"></p><button class="lnk" data-a="uitleg">Uitleg, start- en eindhouding</button></div>'
   + '<p class="sp-pijn" hidden></p><p class="sp-alt" hidden></p><p class="sp-next"></p><div class="sp-status" role="status" aria-live="polite"></div>'
   + '<button class="btn pri wide sp-done" data-a="klaar" hidden>Klaar met deze set</button>'
   + '<div class="sp-ctl"><button class="ib big" data-a="prev" aria-label="Vorige">'+ic('prev')+'</button><button class="sp-play" data-a="play" aria-label="Start"></button><button class="ib big" data-a="skip" aria-label="Overslaan">'+ic('next')+'</button></div></div>'
   + '<div class="sp-scrim" hidden></div><div class="sp-sheet" hidden role="dialog" aria-modal="true" aria-labelledby="sp-sh-t"></div>';
  r.addEventListener('click', e => { if(this.vidBlock && !e.target.closest('[data-a]') && e.target.closest('.sp-fig')){ const fv = r.querySelector('.fv'); if(fv){ const pr = fv.play(); if(pr && pr.then) pr.then(() => { this.vidBlock = false; this.note('video-na-tik'); this.bron(); this.vidTick(true); }, er => this.note('video-ook-na-tik-geweigerd:'+(er && er.name))); } return; }
    const b = e.target.closest('[data-a]'); if(!b) { if(e.target.classList.contains('sp-scrim')) this.closeSheet(); return; } this.act(b.dataset.a, b); });
  this.laad3d(); };
SP.laad3d = function(){ if(this.o.beeld === '3d' && !window.Fig3D && !this.l3){ this.l3 = true; import('../studio/render3d.js').then(m => { window.Fig3D = m.Fig3D; }).catch(() => { this.F3 = false; this.setFig(); this.paint(); }); } };
SP.act = function(a, b){ const w = this.w();
  if(a === 'rmplay'){ this.rmPlay = !this.rmPlay; this.paint(); return; }
  if(a === 'play') this.toggle(); else if(a === 'skip') this.skip(); else if(a === 'prev') this.prev(); else if(a === 'klaar') this.manualDone();
  else if(a === 'view'){ if(this.keuze && this.keuze.soort === 'video' && this.keuze.video.cams){ this.vcam = ((this.vcam || 0) + 1) % this.keuze.video.cams.length; this.note('camera:'+this.keuze.video.cams[this.vcam].camKort); this.setFig(); this.paint(); return; }
    const ex = w.exId && window.EXS[w.exId]; if(!ex) return; this.view = (this.view + 1) % ex.views.length; this.setFig(); this.paint(); }
  else if(a === 'uitleg') this.openSheet('uitleg'); else if(a === 'inst') this.openSheet('inst'); else if(a === 'stop'){ if(!this.started || this.ph().ph === 'done') this.o.onClose(this, this.result()); else this.openSheet('stop'); }
  else if(a === 'sluit') this.closeSheet(); else if(a === 'verder'){ this.closeSheet(); this.resume(); }
  else if(a === 'pijnnu'){ const wi = this.ph().w; this.rec[wi].reden = 'pijn'; this.rec[wi].skip = true; this.skipped.push({w: wi, name: this.W[wi].name, from: this.i, reden: 'pijn'}); this.note('pijn:'+wi); this.closeSheet(); this.openSheet('pijn', {stap: wi, nu: true}); }
  else if(a === 'volgskip'){ const d = this.sheetData; this.closeSheet(); this.volgSkip(d.wi, d.b); if(this.ph().ph !== 'done') this.resume(); }
  else if(a === 'volgdoe'){ const d = this.sheetData; this.ack(this.W[d.wi].item); this.note('pijngebied-toch:'+d.wi); this.closeSheet(); this.resume(); }
  else if(a === 'volgeinde'){ const d = this.sheetData, p = this.ph(); this.einde = d.b.wi >= 0 ? {bij: d.b.wi, fase:'overgeslagen', door:'pijn'} : {bij: p.w, fase: p.ph, door:'gestopt'}; this.note('einde:pijngebied'); this.closeSheet(); this.enter(this.P.length-1); }
  else if(a === 'pijnstap'){ const st = this.sheetData && this.sheetData.stap != null ? this.sheetData.stap : this.ph().w; this.closeSheet(); { const hier = this.restVan(st)[0]; if(hier != null) this.ack(this.W[hier].item); } if(this.ph().w <= st){ let j = this.P.findIndex(q => q.w > st); if(j < 0) j = this.P.length-1; this.enter(j); } this.resume(); }
  else if(a === 'pijnoef'){ const st = this.sheetData && this.sheetData.stap != null ? this.sheetData.stap : this.ph().w; this.closeSheet(); this.skipOefening(st, 'pijn'); this.resume(); }
  else if(a === 'einde'){ const k = this.sheet; const door = (k === 'pijn' || b.dataset.door === 'pijn') ? 'pijn' : 'gestopt'; const p = this.ph();
    const pijnStap = k === 'pijn' && this.sheetData && this.sheetData.stap != null && !this.sheetData.nu ? this.sheetData.stap : null;
    // het afbreekmoment is de stap waar je bent (ook in de voorbereiding ervan); alleen bij pijn om een overgeslagen stap is het die stap
    this.einde = {bij: pijnStap != null ? pijnStap : p.w, fase: pijnStap != null ? 'overgeslagen' : p.ph, door}; this.note('einde:'+this.einde.door); this.closeSheet(); this.enter(this.P.length-1); }
  else if(a === 'weg') this.o.onClose(this, this.result());
  else if(a === 'undo') this.undoSkip();
  else if(a === 'reden'){ const s = this.skipped[this.skipped.length-1]; if(s){ s.reden = b.dataset.v; this.rec[s.w].reden = b.dataset.v; this.note('reden:'+b.dataset.v); } this.hideToast(); if(b.dataset.v === 'pijn') this.openSheet('pijn', {stap: s ? s.w : null}); }
  else if(a === 'opt'){ const k = b.dataset.k, v = b.dataset.v; if(k === 'tempo'){ this.o.tempo = +v; } else if(k === 'tellen'){ this.o.tellen = v; } else if(k === 'beeld'){ this.o.beeld = window.BEELD.voorkeur(v); this.laad3d(); this.setFig(); } else if(k === 'zicht'){ this.o.zicht = v; } else if(k === 'hints'){ this.o.hints = v === '1'; } else if(k === 'geluid') this.audio.on = v === '1'; else if(k === 'spraak') this.audio.spraak = v === '1'; else if(k === 'tril') this.audio.tril = v === '1'; this.paint(); }
  else if(a === 'lview' || a === 'lspeed' || a === 'lpose'){ this.learnAct(a, b.dataset.v); }
  else if(a === 'vspeed' || a === 'vpose'){ const lv = this.learnV; const V4 = window.VID4[w.k]; if(!lv || !V4) return; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    if(a === 'vspeed'){ lv.playbackRate = +b.dataset.v; this.note('uitleg-tempo:'+b.dataset.v); { const im = lv.parentNode.querySelector('.v-still'); if(im) im.src = V4.src+'.jpg'; } const pp = this.root.querySelector('[data-a=vpose][data-v=loop]'); if(lv.paused && pp && pp.getAttribute('aria-pressed') === 'true'){ const pr = lv.play(); pr && pr.catch && pr.catch(() => {}); } }
    else if(b.dataset.v === 'loop'){ { const im = lv.parentNode.querySelector('.v-still'); if(im) im.src = V4.src+'.jpg'; } const pr = lv.play(); pr && pr.catch && pr.catch(() => {}); } else { /* V4.3.2: de houding staat meteen als foto in beeld; de video komt er pas weer overheen als het spoelen gelukt is. Lukt spoelen niet (iOS, nog niet geladen), dan blijft de foto staan. */
      const eind = b.dataset.v !== 'start', im = lv.parentNode.querySelector('.v-still'); if(im) im.src = V4.src+(eind ? '_eind' : '')+'.jpg'; lv.pause(); lv.dataset.klaar = ''; this.note('uitleg-'+(eind ? 'eind' : 'begin'));
      try { lv.currentTime = eind ? V4.eindS : 0; } catch(er){} } }
  else if(a === 'gevoel'){ this.gevoel = b.dataset.v; this.paint(); } };

/* ---------- tekenen ---------- */
const PAUZE = {hersteld:'Je routine staat weer waar je was. Tik op verder.', start:'Klaar om te beginnen.', gebruiker:'Gepauzeerd.', venster:'Gepauzeerd. Ga verder wanneer je klaar bent.', verborgen:'Gepauzeerd omdat je de app verliet of het scherm uitging.', onderbroken:'Gepauzeerd: het geluid werd onderbroken, bijvoorbeeld door een gesprek.', geluid:'Gepauzeerd: het geluid stopte.', pijn:'Gepauzeerd.', ongedaan:'Terug bij de overgeslagen stap. Gepauzeerd.'};
SP.paint = function(full){ const r = this.root, p = this.ph(), w = this.w(); const ex = w.exId && window.EXS[w.exId]; const q = s => r.querySelector(s);
  this.root.dataset.ph = p.ph;
  this.root.dataset.run = (!this.paused && this.cd == null && !this.sheet) ? '1' : '0'; this.root.classList.toggle('hc', this.o.zicht === 'buiten');
  const wi = p.w; q('.sp-pos').textContent = p.ph === 'done' ? (KOP[this.result().status] || 'einde').toLowerCase() : 'stap '+(wi+1)+' van '+this.W.length;
  r.querySelectorAll('.sp-prog i').forEach((el, k) => { el.className = k < wi || p.ph === 'done' ? 'd' : k === wi ? 'c' : ''; if(this.skipped.some(s => s.w === k)) el.classList.add('s'); });
  q('.sp-side').textContent = w.side ? SIDE[w.side] : ''; q('.sp-side').hidden = !w.side;
  const vc = this.keuze && this.keuze.soort === 'video' && this.keuze.video.cams; const vw = vc || (this.keuze && (this.keuze.soort === '2d' || this.keuze.soort === '3d') && ex && ex.views.length > 1);
  q('.sp-view').textContent = vc ? 'Camera: '+this.keuze.video.camKort : vw ? ex.views[this.view].n : ''; q('.sp-view').hidden = !vw || p.ph === 'done';
  if(vc) q('.sp-view').setAttribute('aria-label', 'Andere camera, nu '+this.keuze.video.camKort);
  const cap = s => s ? s[0].toUpperCase()+s.slice(1) : s; q('.sp-kicker').textContent = cap(p.ph === 'prep' ? 'Klaar maken' : p.ph === 'switch' ? 'Wissel van kant' : p.ph === 'rest' ? 'Rust' : p.ph === 'done' ? '' : (w.sets > 1 ? 'Set '+w.set+' van '+w.sets : (ex ? (ex.soort || '') : 'Oefening')));
  q('.sp-name').textContent = p.ph === 'done' ? (this.o.oefenen ? 'Oefenen klaar' : this.result().status === 'voltooid' ? 'Routine klaar' : 'Routine gestopt') : w.name + (w.opt ? ' (optioneel)' : '');
  q('.sp-cue').textContent = p.ph === 'done' ? '' : p.ph === 'rest' ? (w.restTxt || 'Rustig ademen.') : p.ph === 'switch' ? 'Neem de beginhouding aan met je '+(w.side === 'R' ? 'rechter' : 'linker')+'kant.' : (w.opt ? 'Optioneel: '+w.opt+'. ' : '') + (w.cue || '');
  { const el = q('.sp-dos'); el.hidden = p.ph === 'done'; if(p.ph !== 'done'){ const h = this.dos(w).map((t, i) => '<li'+(i === 0 ? ' class="m"' : '')+'>'+esc(t)+'</li>').join(''); if(el.innerHTML !== h) el.innerHTML = h; } }
  q('[data-a="uitleg"]').hidden = p.ph === 'done'; const rmb = q('.sp-rm'); if(rmb){ rmb.hidden = !(this.rm && ex && p.ph === 'work'); rmb.textContent = this.rmPlay ? 'Beweging stilzetten' : 'Beweging afspelen'; }
  const nx = this.W[wi+1]; q('.sp-next').innerHTML = p.ph === 'done' ? '' : nx ? '<span>Hierna</span> '+esc(nx.name)+(nx.side ? ' · '+SIDE[nx.side].toLowerCase() : '')+(nx.item === w.item && nx.set > w.set ? ' · set '+nx.set : '')+(nx.item !== w.item ? ' · '+esc(this.dos(nx)[0]) : '') : '<span>Hierna</span> einde';
  { const pj = this.o.pijn, el = q('.sp-pijn'); const hier = pj && p.ph !== 'done' && w.k && (pj.ks || []).includes(w.k);
    el.hidden = !hier; if(hier) el.textContent = 'Hier meldde je eerder vandaag pijn. Doe alleen wat geen pijn doet, of sla over.'; }
  { const el = q('.sp-alt'), a = p.ph !== 'done' && window.BEELD.omgeving && window.BEELD.omgeving(w.k, this.o.omg);
    el.hidden = !a; if(a) el.textContent = window.BEELD.omgZin(a); }
  const manual = p.ph === 'work' && ((w.mode === 'reps' && this.o.tellen === 'hand') || w.est || w.mode === 'info'); q('.sp-done').hidden = !manual; if(manual) q('.sp-done').textContent = w.est ? 'Klaar' + (w.sets > 1 ? ' met deze set' : '') : 'Klaar met deze set';
  const pl = q('.sp-play'); const isRun = !this.paused || this.cd != null; pl.innerHTML = ic(isRun ? 'pause' : 'play'); pl.setAttribute('aria-label', isRun ? 'Pauzeren' : (this.started ? 'Verder' : 'Start')); pl.classList.toggle('on', isRun); pl.hidden = p.ph === 'done';
  r.querySelector('.sp-ctl').hidden = p.ph === 'done';
  q('.sp-status').textContent = p.ph === 'done' ? '' : this.cd != null ? 'Hervat over 3 seconden.' : this.paused ? PAUZE[this.reason] || 'Gepauzeerd.' : '';
  r.classList.toggle('is-paused', this.paused && this.cd == null && p.ph !== 'done'); r.classList.toggle('is-done', p.ph === 'done'); r.dataset.ph = p.ph;
  this.paintSheet(); if(p.ph === 'done') this.paintDone(); else { const ov = q('.sp-ov'); if(ov.dataset.k === 'done'){ ov.hidden = true; ov.dataset.k = ''; } }
  this.paintLive(); };
SP.paintLive = function(){ const r = this.root, p = this.ph(), w = this.w(); if(p.ph === 'done') return; const e = this.elapsed(), d = this.phaseDur(); const cnt = r.querySelector('.sp-count'), bar = r.querySelector('.sp-bar b'), ov = r.querySelector('.sp-ov');
  if(p.ph === 'work'){ if(w.mode === 'reps'){ const n = Math.min(w.target, Math.floor(e / this.repDur(w)) + (this.started ? 1 : 0)); cnt.innerHTML = this.o.tellen === 'hand' ? '<b>'+w.target+'</b><span>herhalingen<br>in je eigen tempo</span>' : '<b>'+Math.max(1, n)+'</b><span>van '+w.target+' · begeleid<br><i class="tempo">de app telt het tempo,<br>je beweging wordt niet gemeten</i></span>'; }
    else if(w.mode === 'info') cnt.innerHTML = '<span>Tik op klaar<br>als je zover bent</span>';
    else cnt.innerHTML = '<b>'+fmt(d - e)+'</b><span>'+(w.est ? 'in je eigen tempo<br><i class="tempo">tijd is een ruime schatting</i>' : window.EXS[w.exId] && window.EXS[w.exId].hold ? 'vasthouden' : d >= 60 ? 'resterend' : 'seconden')+'</span>'; }
  else cnt.innerHTML = '';
  bar.style.transform = 'scaleX('+(isFinite(d) && d > 0 ? Math.min(1, e/d) : 0).toFixed(4)+')';
  // overlays: aftellen, voorbereiding, pauze
  let k = '', h = '';
  if(this.cd != null){ k = 'cd'; h = '<b class="cd">'+Math.max(1, Math.ceil((this.cd - now())/1000))+'</b><span>Neem je houding aan</span>'; }
  else if(p.ph !== 'work'){ const left = Math.ceil(d - e); k = 'lead'; h = (this.paused && !this.started ? '' : '<span class="ring" style="--p:'+Math.min(1, e/d).toFixed(3)+'"><b>'+left+'</b></span>')+'<span>'+(p.ph === 'prep' ? (this.started ? 'Beginhouding' : 'Beginhouding. Tik op start als je klaar staat.') : p.ph === 'switch' ? 'Andere kant' : 'Rust')+'</span>'; }
  else if(this.paused){ k = 'pz'; h = '<span class="pz-ic">'+ic('pause')+'</span><span>Gepauzeerd</span>'; }
  if(ov.dataset.k !== k || k === 'cd' || k === 'lead'){ ov.dataset.k = k; ov.hidden = !k; if(ov.innerHTML !== h) ov.innerHTML = h; } };
/* ---------- registratie: alleen wat echt gebeurde ----------
   Stap: voltooid (tijd of herhalingen af, of zelf bevestigd), deels (minstens 3 s actief maar niet af), overgeslagen, niet gestart.
   Routine: voltooid (alle verplichte stappen voltooid), gedeeltelijk (einde gehaald, niet alles voltooid), afgebroken (gestopt vóór het einde),
   niet gestart, oefenmodus (telt nooit). Alleen "voltooid" telt als gedaan voor de coach. */
const DEELS_S = 3;
SP.stepStatus = function(i){ const r = this.rec[i]; const actNu = (this.ph().ph === 'work' && this.ph().w === i && this.started) ? this.elapsed() : 0; const act = r.act + actNu;
  if(r.klaar) return 'voltooid'; if(act >= DEELS_S) return 'deels'; if(r.skip) return 'overgeslagen'; return 'niet gestart'; };
SP.result = function(){ const st = this.W.map((w, i) => this.stepStatus(i)); const n = k => st.filter(x => x === k).length;
  const verplichtAf = this.W.every((w, i) => w.opt || st[i] === 'voltooid'); const afgerond = this.ph().ph === 'done';
  let status;
  const iets = n('voltooid') + n('deels') + n('overgeslagen') > 0; const pijn = this.einde && this.einde.door === 'pijn';
  if(this.o.oefenen) status = 'oefenmodus';
  else if(!afgerond) status = (this.started || this.skipped.length) ? 'bezig' : 'niet gestart';
  else if(verplichtAf) status = 'voltooid';
  else if(!iets && !pijn) status = 'niet gestart';                 // gestart en meteen gestopt: er is niets gebeurd
  else if(this.einde) status = 'afgebroken';
  else if(n('voltooid') + n('deels')) status = 'gedeeltelijk';
  else status = 'overgeslagen';                                     // alles overgeslagen: "niets gedaan", ook zonder op start te tikken
  const actief = this.rec.reduce((a, r) => a + r.act, 0);
  const redenen = [...new Set(this.rec.map(r => r.reden).filter(Boolean).concat(this.einde && this.einde.door === 'pijn' ? ['pijn'] : []))];
  return {rid: this.rid, id: this.rt.id, naam: this.rt.n, status, telt: status === 'voltooid', naarCoach: !['oefenmodus', 'niet gestart', 'bezig'].includes(status),
    stappen: st, voltooid: n('voltooid'), deels: n('deels'), overgeslagen: n('overgeslagen'), nietGestart: n('niet gestart'), totaal: this.W.length,
    actiefMin: Math.round(actief / 60 * 10) / 10, gestoptBij: this.einde ? this.einde.bij + 1 : null, gestoptFase: this.einde ? this.einde.fase : null, gestoptDoor: this.einde ? this.einde.door : null, redenen, gevoel: this.gevoel || null, bron: this.o.bron || null, naPijn: !!this.o.pijn,
    ks: [...new Set(this.W.map(w => w.k).filter(Boolean))], pijnKs: [...new Set(this.W.filter((w, i) => this.rec[i].reden === 'pijn' || (this.einde && this.einde.door === 'pijn' && this.einde.bij === i)).map(w => w.k).filter(Boolean))],
    /* V4.2: waar de pijn begon (eerste stap per oefening met pijn), los van de stappen die daarna om die reden zijn overgeslagen. Ook bij oefenen: pijn verdwijnt nooit uit wat de coach moet weten. */
    pijn: this.pijnPlekken(), pijnNaarCoach: this.pijnPlekken().length > 0}; };
SP.pijnPlekken = function(){ const uit = [], gezien = {}; this.W.forEach((w, i) => { const r = this.rec[i]; const hier = r.reden === 'pijn' || (this.einde && this.einde.door === 'pijn' && this.einde.bij === i);
    if(hier && !gezien[w.item]){ gezien[w.item] = 1; uit.push({k: w.k || null, naam: w.name, kant: w.side || null, set: w.sets > 1 ? w.set : null}); } }); return uit; };
const FASE = {prep:'in de voorbereiding', work:'tijdens de oefening', rest:'in de rust', 'switch':'bij het wisselen', overgeslagen:'na het overslaan'};
const KOP = {bezig:'Bezig', voltooid:'Voltooid', gedeeltelijk:'Deels gedaan', afgebroken:'Afgebroken', overgeslagen:'Niets gedaan', oefenmodus:'Geoefend', 'niet gestart':'Niet gestart'};
SP.coachZin = function(r){ if(!r.naarCoach) return r.status === 'oefenmodus' ? 'Gaat niet naar je coach: oefenen telt niet als gedaan.' : 'Gaat niet naar je coach.';
  const d = [r.voltooid+' van '+r.totaal+' stappen voltooid']; if(r.deels) d.push(r.deels+' deels'); if(r.overgeslagen) d.push(r.overgeslagen+' overgeslagen'); if(r.nietGestart) d.push(r.nietGestart+' niet gestart');
  return r.naam+': '+KOP[r.status].toLowerCase()+(r.gestoptBij ? ' bij stap '+r.gestoptBij : '')+(r.gestoptDoor === 'pijn' ? ' wegens pijn' : '')+'. '+d.join(', ')+'. ±'+String(r.actiefMin).replace('.', ',')+' min actief'+(r.redenen.length ? '. Redenen: '+r.redenen.map(x => x === 'pijn-gebied' ? 'overgeslagen omdat het hetzelfde gebied als de pijn belast' : x).join(', ') : '')+(r.gevoel ? '. Gevoel: '+r.gevoel : '')+(r.naPijn ? '. Zelf gestart nadat eerder vandaag pijn was gemeld' : '')+'.'; };
SP.paintDone = function(){ const ov = this.root.querySelector('.sp-ov'); const r = this.result();
  /* I3a: in de app registreert de brug (onKlaar) één keer, zodra het einde bereikt is; de uitkomst staat hieronder */
  if(this.o.onKlaar && !this._reg) this._reg = this.o.onKlaar(r) || {ok:false, zin:''};
  const lbl = {voltooid:'voltooid', deels:'deels', overgeslagen:'overgeslagen', 'niet gestart':'niet gestart'};
  const lijst = this.W.map((w, i) => '<li class="st-'+r.stappen[i].replace(' ', '-')+'"><span>'+esc(w.name)+(w.side ? ' · '+SIDE[w.side].toLowerCase() : '')+(w.sets > 1 ? ' · set '+w.set : '')+'</span><b>'+lbl[r.stappen[i]]+'</b></li>').join('');
  ov.dataset.k = 'done'; ov.hidden = false;
  ov.innerHTML = '<div class="sum" data-status="'+esc(r.status)+'"><b class="big">'+KOP[r.status]+'</b><span>'+r.voltooid+' van '+r.totaal+' stappen voltooid'+(r.actiefMin >= 1 ? ', ±'+String(Math.round(r.actiefMin)).replace('.', ',')+' min actief' : '')+'</span>'
   + (r.status === 'afgebroken' ? '<p>Gestopt bij stap '+r.gestoptBij+(FASE[r.gestoptFase] ? ' ('+FASE[r.gestoptFase]+')' : '')+(r.gestoptDoor === 'pijn' ? ', wegens pijn' : '')+'. Telt niet als gedaan.</p>' : r.status === 'overgeslagen' ? '<p>Alle stappen overgeslagen. Telt niet als gedaan.</p>' : r.status === 'niet gestart' ? '<p>Er is niets geregistreerd. Dit gaat niet naar je coach.</p>' : r.status === 'gedeeltelijk' ? '<p>Telt niet als gedaan; je coach ziet wat je wel deed.</p>' : r.status === 'oefenmodus' ? '<p>Geoefend. Telt niet als gedaan en gaat niet naar je coach.</p>' : '')
   + '<details class="stl"><summary>Per stap</summary><ul>'+lijst+'</ul></details>'
   + (r.status === 'oefenmodus' ? '' : '<p class="q">Hoe voelde het?</p><div class="chips">'+['soepel','normaal','stijf','pijnlijk'].map(v => '<button class="chip" data-a="gevoel" data-v="'+v+'" aria-pressed="'+(this.gevoel === v)+'">'+v+'</button>').join('')+'</div>')
   + (this.gevoel === 'pijnlijk' || r.gestoptDoor === 'pijn' || r.redenen.includes('pijn') ? '<p class="warn">Bij pijn die blijft of erger wordt: laat het beoordelen. Herstel en mobiliteit stelt vandaag niets meer voor; bij je volgende ochtendcheck beslist je pijnscore weer.</p>' : '')
   + (this._reg ? '<p class="coach hm-reg" data-ok="'+(this._reg.ok ? 1 : 0)+'">'+esc(this._reg.zin)+'</p>' : '<p class="coach"><span>Voor je coach</span>'+esc(this.coachZin(r))+'</p><p class="mut">Prototype: er wordt niets opgeslagen.</p>')
   + '<button class="btn pri wide" data-a="weg">Sluiten</button></div>';
  if(!this._top){ this._top = true; const el = ov.querySelector('.sum') || ov; requestAnimationFrame(() => { el.scrollTop = 0; ov.scrollTop = 0; }); } };

/* ---------- vensters tekenen ---------- */
SP.paintSheet = function(){ const sh = this.root.querySelector('.sp-sheet'), sc = this.root.querySelector('.sp-scrim'); if(!this.sheet){ if(!sh.hidden){ sh.hidden = true; sc.hidden = true; sh.innerHTML = ''; sh.dataset.k = ''; } return; }
  if(sh.dataset.k === this.sheet && this.sheet === 'uitleg') return; sh.dataset.k = this.sheet; sh.hidden = false; sc.hidden = false; const w = this.w(); const ex = w.exId && window.EXS[w.exId]; const I = ex && ex.info;
  const close = '<button class="ib sh-x" data-a="sluit" aria-label="Venster sluiten">'+ic('x')+'</button>';
  const after = '<p class="sh-note">Sluiten laat de routine gepauzeerd. Je gaat pas verder als je zelf op verder tikt.</p>';
  let h = '';
  if(this.sheet === 'uitleg'){ h = close+'<h2 id="sp-sh-t" tabindex="-1">'+esc(w.name)+'</h2>'; const V4 = window.VID4 && w.k && window.VID4[w.k];
    if(V4 && !this.vidFail[w.k]){ const I4 = V4.info;
      h += '<div class="lr lr-v"><div class="vbox"><img class="v-still" alt="" aria-hidden="true" src="'+V4.src+'.jpg"'+(w.side && w.side !== V4.side ? ' style="transform:scaleX(-1)"' : '')+'><video class="lv" muted playsinline preload="auto" onended="this.currentTime=0;this.play()" poster="'+V4.src+'.jpg" onloadeddata="this.dataset.klaar=1" onseeked="this.dataset.klaar=1"'+(w.side && w.side !== V4.side ? ' style="transform:scaleX(-1)"' : '')+'><source src="'+V4.src+'.mp4" type="video/mp4"><source src="'+V4.src+'.webm" type="video/webm"></video></div></div>'
       + '<div class="row3"><div class="seg" role="group" aria-label="Houding">'+[['loop','Beweging'],['start','Begin'],['end','Eind']].map(([v, n]) => '<button data-a="vpose" data-v="'+v+'" aria-pressed="'+(v === 'loop')+'">'+n+'</button>').join('')+'</div>'
       + '<div class="seg" role="group" aria-label="Snelheid">'+[['1','normaal'],['0.5','½×'],['0.25','¼×']].map(([v, n]) => '<button data-a="vspeed" data-v="'+v+'" aria-pressed="'+(v === '1')+'">'+n+'</button>').join('')+'</div></div>'
       + '<p class="mut">Camera '+esc(V4.cam)+'.'+(w.side && w.side !== V4.side ? ' Gespiegeld voor je rechterkant.' : '')+'</p>'
       + '<p>'+esc(I4.doel)+'</p><p><b>Begin.</b> '+esc(I4.start)+'</p><ol class="steps">'+I4.stappen.map(x => '<li>'+esc(x)+'</li>').join('')+'</ol><p><b>Eind.</b> '+esc(I4.eind)+'</p>'
       + '<p><b>Veelgemaakte fouten.</b> '+esc(I4.fouten.join(', '))+'.</p><p><b>Makkelijker.</b> '+esc(I4.makkelijker)+' <b>Moeilijker.</b> '+esc(I4.moeilijker)+'</p><p><b>Stoppen.</b> '+esc(I4.stop)+'</p><p class="mut">'+esc(I4.bewijs)+'</p>'; }
    else if(ex){ h += '<div class="lr"><canvas class="lr-fig" role="img" aria-label="Leerweergave '+esc(w.name)+'"></canvas></div><div class="row3"><div class="seg" role="group" aria-label="Houding">'+[['loop','Beweging'],['start','Begin'],['end','Eind']].map(([v, n]) => '<button data-a="lpose" data-v="'+v+'" aria-pressed="'+(v === 'loop')+'">'+n+'</button>').join('')+'</div>'
       + '<div class="seg" role="group" aria-label="Snelheid">'+[['1','1×'],['0.5','½×'],['0.25','¼×']].map(([v, n]) => '<button data-a="lspeed" data-v="'+v+'" aria-pressed="'+(v === '1')+'">'+n+'</button>').join('')+'</div>'
       + '<div class="seg" role="group" aria-label="Camera">'+ex.views.map((v, i) => '<button data-a="lview" data-v="'+i+'" aria-pressed="'+(i === this.view)+'">'+esc(v.n)+'</button>').join('')+'</div></div>'
       + '<p class="legend"><i class="sw"></i>Paars: waar je het hoort te voelen. Een illustratie, geen gemeten spieractiviteit.</p>';
      if(I) h += '<p>'+esc(I.doel)+'</p><ol class="steps">'+I.stappen.map(s => '<li>'+esc(s)+'</li>').join('')+'</ol><p><b>Adem.</b> '+esc(I.adem)+'</p><p><b>Let op.</b> '+esc(I.fouten.join(', '))+'.</p><p><b>Dosering.</b> '+esc(I.dosering)+'</p><p class="mut">'+esc(I.bewijsTxt)+'</p>'; }
    else if(w.lib) h += '<ol class="steps">'+w.lib.how.map(s => '<li>'+esc(s)+'</li>').join('')+'</ol><p class="mut">Nog geen animatie voor deze oefening.</p>';
    h += after+'<div class="sh-act"><button class="btn" data-a="sluit">Sluiten</button><button class="btn pri" data-a="verder">Verder met de routine</button></div>'; }
  else if(this.sheet === 'inst'){ const o = this.o, a = this.audio; const seg = (k, n, opts, cur) => '<div class="optrow"><span>'+n+'</span><div class="seg" role="group" aria-label="'+n+'">'+opts.map(([v, t]) => '<button data-a="opt" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+(String(v) === String(cur))+'">'+t+'</button>').join('')+'</div></div>';
    h = close+'<h2 id="sp-sh-t" tabindex="-1">Instellingen</h2>'+seg('tempo','Tempo',[[0.75,'rustiger'],[1,'normaal'],[1.25,'vlotter']], o.tempo)+seg('tellen','Herhalingen',[['auto','automatisch'],['hand','zelf bevestigen']], o.tellen)
      + seg('beeld','Figuur',[['video','video'],['2d','2D'],['3d','3D']], o.beeld)+seg('hints','Richting en techniekhints',[[1,'aan'],[0,'uit']], o.hints === false ? 0 : 1)+seg('zicht','Leesbaarheid',[['normaal','normaal'],['buiten','groot: buiten of telefoon op de grond']], o.zicht || 'normaal')+seg('geluid','Tonen',[[1,'aan'],[0,'uit']], a.on ? 1 : 0)+seg('spraak','Gesproken aanwijzingen',[[1,'aan'],[0,'uit']], a.spraak ? 1 : 0)+seg('tril','Trillen',[[1,'aan'],[0,'uit']], a.tril ? 1 : 0)
      + '<p class="mut">Trillen werkt niet op een iPhone; daar hoor je alleen tonen en de stem. Het scherm blijft aan zolang de routine loopt'+(this.wlFail ? ', maar dat lukte hier niet: zet automatisch vergrendelen even uit' : '')+'.</p>'+after+'<div class="sh-act"><button class="btn" data-a="sluit">Sluiten</button><button class="btn pri" data-a="verder">Verder met de routine</button></div>'; }
  else if(this.sheet === 'stop'){ h = '<h2 id="sp-sh-t" tabindex="-1">Routine stoppen?</h2><p>Je bent bij stap '+(this.ph().w+1)+' van '+this.W.length+'.</p>'+after+'<div class="sh-act col"><button class="btn pri" data-a="verder">Verder met de routine</button><button class="btn" data-a="einde">Stoppen en afronden</button><button class="btn" data-a="pijnnu">Pijn bij deze oefening</button><button class="btn ghost" data-a="sluit">Gepauzeerd laten</button></div>'; }
  else if(this.sheet === 'pijnvolg'){ const d = this.sheetData, w2 = this.W[d.wi], b = d.b, VW = window.VW; const gb = VW.gebieden(w2.k).find(g => b.gb.includes(g));
    const kz = x => x ? ' '+SIDE[x].toLowerCase() : ''; const rest = this.W.filter((x, i) => i >= d.wi && x.item === w2.item && (!b.kant || !x.side || x.side === b.kant)).length;
    h = '<h2 id="sp-sh-t" tabindex="-1">Eerst even checken</h2><p>Je meldde '+(b.eerder ? 'vandaag' : 'net')+' pijn bij <b>'+esc(b.naam)+kz(b.kant)+'</b>. <b>'+esc(w2.name)+kz(w2.side)+'</b> '+(VW.belastend(w2.k) ? 'belast' : 'werkt op')+' hetzelfde gebied: '+esc(VW.GNAAM[gb])+'. Daarom begint hij niet vanzelf.</p>'
      +'<div class="sh-act col"><button class="btn pri" data-a="volgskip">'+esc(w2.name)+(b.kant && w2.side ? kz(b.kant) : '')+' overslaan'+(rest > 1 ? ' ('+rest+' stappen)' : '')+'</button><button class="btn" data-a="volgdoe">Toch doen, alleen zolang het geen pijn doet</button><button class="btn" data-a="volgeinde">Routine beëindigen</button></div>'
      +'<p class="sh-note">Pijn is geen signaal om door te gaan. Houdt het aan, laat het dan beoordelen. Regel V3, door jou goedgekeurd op 24 december. De indeling in lichaamsgebieden is voorlopig, tot een fysio ernaar kijkt.</p>'; }
  else if(this.sheet === 'pijn'){ h = '<h2 id="sp-sh-t" tabindex="-1">Stop bij pijn</h2><p>Pijn is geen signaal om door te gaan. Doe vandaag geen oefeningen die pijn doen. Houdt het aan, laat het dan beoordelen.</p>'+this.pijnKeuzes()+'</div>'; }
  const fk = document.activeElement && sh.contains(document.activeElement) && document.activeElement.dataset ? [document.activeElement.dataset.k, document.activeElement.dataset.v] : null;
  sh.innerHTML = h; if(this.sheet === 'uitleg'){ const lv = sh.querySelector('.lv'); if(lv){ this.learnV = lv; const rm = this.rm; lv.muted = true; if(!rm){ const pr = lv.play(); pr && pr.catch && pr.catch(() => {}); } } else if(ex) this.startLearn(ex, w); }
  if(fk && fk[0]){ const b = sh.querySelector('[data-k="'+fk[0]+'"][data-v="'+fk[1]+'"]'); b && b.focus(); } };
/* leerweergave: anatomische stijl, eigen klok, staat los van de routine */
SP.startLearn = function(ex, w){ const sv = this.root.querySelector('.lr-fig'); const f = new R2C.Fig2C(sv, ex, {view:this.view, mirror: w.side === 'R'});
  this.learn = {f, speed:1, pose:'loop', t: f.kt.start, last: performance.now()}; const L = this.learn;
  const step = tm => { if(this.learn !== L) return; const dt = (tm - L.last)/1000; L.last = tm; if(L.pose === 'loop') L.t += dt*L.speed; f.render(L.pose === 'start' ? f.kt.start : L.pose === 'end' ? f.kt.end : L.t); L.raf = requestAnimationFrame(step); };
  L.raf = requestAnimationFrame(step); };
SP.learnAct = function(a, v){ const L = this.learn; if(!L) return; const sh = this.root.querySelector('.sp-sheet');
  if(a === 'lspeed') L.speed = +v; else if(a === 'lpose') L.pose = v; else if(a === 'lview'){ L.f.set(window.EXS[this.w().exId], {view:+v}); }
  sh.querySelectorAll('[data-a="'+a+'"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };

/* keuzes bij pijn: alleen tonen wat er werkelijk nog komt; 'hele oefening' staat bovenaan omdat dat de voorzichtigste keuze is die de routine laat doorgaan */
SP.pijnKeuzes = function(){ const st = this.sheetData && this.sheetData.stap != null ? this.sheetData.stap : this.ph().w; const w = this.W[st]; const rest = this.restVan(st);
  const nm = esc(w.name); const zij = rest.some(i => this.W[i].side && this.W[i].side !== w.side), sets = rest.some(i => this.W[i].set > w.set);
  const wat = zij && sets ? 'andere kant en volgende sets' : zij ? (SIDE[this.W[rest[0]].side] || '').toLowerCase()+' ook' : sets ? 'volgende sets' : '';
  const hier = rest.length ? this.W[rest[0]] : null;
  let h = '<div class="sh-act col">';
  if(rest.length) h += '<button class="btn pri" data-a="pijnoef">'+nm+' helemaal overslaan ('+wat+')</button>';
  h += '<button class="btn'+(rest.length ? '' : ' pri')+'" data-a="einde">Routine beëindigen</button>';
  if(rest.length && hier) h += '<button class="btn" data-a="pijnstap">Alleen '+(w.side ? 'deze kant' : 'deze set')+' overslaan, verder met '+esc(hier.name)+(hier.side ? ' '+SIDE[hier.side].toLowerCase() : '')+(hier.sets > 1 ? ', set '+hier.set : '')+'</button>';
  else if(!rest.length && st < this.W.length-1) h += '<button class="btn" data-a="pijnstap">Verder met de volgende oefening</button>';
  return h + '<button class="btn ghost" data-a="sluit">Gepauzeerd laten</button>'; };
/* ---------- melding overslaan ---------- */
SP.toast = function(s){ const t = this.root.querySelector('.sp-toast'); clearTimeout(this.tt); t.hidden = false;
  t.innerHTML = '<p><b>Overgeslagen:</b> '+esc(s.name)+'</p><button class="btn sm" data-a="undo">Ongedaan maken</button><div class="chips"><span>Waarom?</span>'+['geen tijd','geen ruimte','te zwaar','pijn'].map(v => '<button class="chip sm" data-a="reden" data-v="'+v+'">'+v+'</button>').join('')+'</div>';
  this.tt = setTimeout(() => this.hideToast(), 7000 / SNEL); };
SP.hideToast = function(){ clearTimeout(this.tt); const t = this.root.querySelector('.sp-toast'); t.hidden = true; };

/* ---------- pictogrammen ---------- */
function ic(n){ const P = {x:'M6 6l12 12M18 6L6 18', set:'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4', prev:'M18 6l-8 6 8 6M7 6v12', next:'M6 6l8 6-8 6M17 6v12', play:'M8 5.5v13l11-6.5z', pause:'M8 5h3v14H8zM13 5h3v14h-3z'};
  const fill = n === 'play' || n === 'pause'; return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+P[n]+'" '+(fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"')+'/></svg>'; }

/* duur van een routine uit dezelfde opbouw als de speler: kaarten en speler tonen dus altijd hetzelfde */
function duur(rt, tempo){ const {P, W} = build(rt); tempo = tempo || 1; let s = 0; for(const p of P){ const w = W[p.w];
    if(p.ph === 'work') s += w.mode === 'info' ? 30 : w.mode === 'sec' ? w.target : w.target * (w.T / w.rpc / tempo); else s += p.dur || 0; } return s; }
window.Speler = Speler; window.SPELER_BUILD = build; window.SPELER_DUUR = duur;
})();
