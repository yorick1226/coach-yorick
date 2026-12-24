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

/* ---------- stappen uit een routine ---------- */
function build(rt){ const P = []; const W = [];
  rt.items.forEach((it, ii) => { const exId = it.ex || (window.ANIM && window.ANIM[it.k]); const ex = exId && window.EXS[exId]; const lib = it.k ? (window.LIB||[]).find(x => x.k === it.k) : null;
    const name = ex ? ex.n : lib ? lib.n : it.n; const sides = it.side && (ex ? ex.perSide : true) ? ['L','R'] : [null]; const sets = it.sets || 1;
    const T = ex ? RIG.clip(ex).T : 4, rpc = ex ? (ex.repsPerCycle || 1) : 1;
    const mode = it.sec || !ex || ex.timed || ex.hold ? 'sec' : 'reps'; const target = mode === 'sec' ? (it.sec || (lib ? lib.sec : 40)) : it.reps;
    for(let s=0;s<sets;s++) sides.forEach((side, si) => { const w = {item:ii, exId: ex ? exId : null, lib, name, side, set:s+1, sets, mode, target, T, rpc, opt: it.opt, cue: ex ? ex.cue : (lib && lib.how[0]), restTxt: it.restTxt};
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
Audio.prototype.say = function(t){ if(!this.spraak || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'nl-NL'; u.rate = 1; const v = speechSynthesis.getVoices().find(v => /^nl/i.test(v.lang)); if(v) u.voice = v; speechSynthesis.speak(u); } catch(e){} };
Audio.prototype.buzz = function(p){ if(this.tril && navigator.vibrate) try { navigator.vibrate(p || 25); } catch(e){} };
Audio.prototype.hush = function(){ try { window.speechSynthesis && speechSynthesis.cancel(); } catch(e){} };

/* ---------- de speler ---------- */
function Speler(root, rt, o){ this.root = root; this.rt = rt; this.o = Object.assign({beeld:'3d', tempo:1, tellen:'auto', onClose(){}}, o||{});
  const b = build(rt); this.P = b.P; this.W = b.W; this.i = 0; this.acc = 0; this.runAt = null; this.paused = true; this.reason = 'start'; this.sheet = null; this.cd = null; this.started = false;
  this.view = 0; this.skipped = []; this.log = []; this.audio = new Audio(); this.lastRep = -1; this.lastSec = -1; this.t0 = null; this.doneAt = null;
  this.mount(); this.enter(0, true); this.bindSystem(); this.loop = this.loop.bind(this); this.raf = requestAnimationFrame(this.loop); }
const SP = Speler.prototype;
SP.ph = function(){ return this.P[this.i]; };
SP.w = function(){ return this.W[this.ph().w]; };
SP.running = function(){ return !this.paused && !this.sheet && this.cd == null; };
SP.elapsed = function(){ return (this.acc + (this.runAt != null ? now() - this.runAt : 0)) / 1000; };
SP.repDur = function(w){ return w.T / w.rpc / this.o.tempo; };
SP.phaseDur = function(){ const p = this.ph(), w = this.w(); if(p.ph === 'work') return w.mode === 'sec' ? w.target : (this.o.tellen === 'hand' ? Infinity : w.target * this.repDur(w)); return p.dur || 0; };
SP.note = function(e){ this.log.push([Math.round(now()), e]); if(this.log.length > 200) this.log.shift(); };

/* klok starten/stoppen */
SP.clockStop = function(){ if(this.runAt != null){ this.acc += now() - this.runAt; this.runAt = null; } };
SP.clockStart = function(){ if(this.runAt == null && this.running()) this.runAt = now(); };

/* pauze: reden bepaalt de melding; hervatten alleen via resume() */
SP.pause = function(reason){ if(this.ph().ph === 'done') return; this.clockStop(); if(this.cd != null){ this.cd = null; } if(!this.paused) this.note('pauze:'+reason); this.paused = true; this.reason = reason || 'gebruiker'; this.audio.hush(); this.release(); this.paint(); };
SP.resume = function(){ if(this.sheet || this.ph().ph === 'done') return; if(!this.paused && this.cd == null) return; this.audio.init(s => this.pause(s === 'interrupted' ? 'onderbroken' : 'geluid'));
  if(!this.started){ this.started = true; this.t0 = Date.now(); }
  this.paused = false; if(this.ph().ph === 'work'){ this.cd = now() + 3000; this.lastCd = 4; } else { this.cd = null; this.clockStart(); } this.note('hervat'); this.lock(); this.paint(); };
SP.toggle = function(){ if(this.paused || this.cd != null){ if(this.cd != null){ this.pause('gebruiker'); } else this.resume(); } else this.pause('gebruiker'); };

/* naar een fase */
SP.enter = function(i, silent){ this.clockStop(); this.i = Math.max(0, Math.min(this.P.length-1, i)); this.acc = 0; this.lastRep = -1; this.lastSec = -1; const p = this.ph(), w = this.w();
  this.setFig(); this.note('fase:'+p.ph+':'+p.w);
  if(!silent){ if(p.ph === 'prep'){ this.audio.chime(); this.audio.say(w.name + (w.mode === 'reps' ? ', '+w.target+(w.side ? ' per kant' : '') : ', '+w.target+' seconden') + (w.side ? '. Begin links.' : '')); this.audio.buzz(30); }
    else if(p.ph === 'switch'){ this.audio.chime(); this.audio.say('Wissel. '+SIDE[w.side]+'.'); this.audio.buzz([30,60,30]); }
    else if(p.ph === 'rest'){ this.audio.chime(); this.audio.say('Rust. '+(w.restTxt || '')); }
    else if(p.ph === 'work'){ this.audio.go(); this.audio.buzz(40); }
    else if(p.ph === 'done'){ this.audio.chime(); this.audio.say('Routine klaar.'); this.audio.buzz([40,80,40]); this.doneAt = Date.now(); this.paused = true; this.release(); } }
  this.clockStart(); this.paint(true); };
SP.next = function(){ const p = this.ph(); if(p.ph === 'done') return; this.enter(this.i + 1); };
/* overslaan = de huidige stap (deze kant) overslaan, met ongedaan maken */
SP.skip = function(){ const p = this.ph(); if(p.ph === 'done') return; const w = this.w(); const from = this.i;
  let j = this.i + 1; if(p.ph !== 'work') j = this.i + 2; // in voorbereiding: sla ook het werk erna over
  j = Math.min(j, this.P.length-1); this.skipped.push({w: p.w, name: w.name + (w.side ? ' '+SIDE[w.side].toLowerCase() : ''), from, reden:null});
  this.note('skip:'+p.w); this.enter(j); this.toast(this.skipped[this.skipped.length-1]); };
SP.undoSkip = function(){ const s = this.skipped.pop(); if(!s) return; this.note('undo'); this.enter(s.from, true); this.pause('ongedaan'); this.hideToast(); };
SP.prev = function(){ const p = this.ph(); // terug naar het begin van deze stap; binnen 3 s naar de vorige
  let lead = this.i; while(lead > 0 && this.P[lead].w === p.w && this.P[lead].ph === 'work') lead--; if(this.P[lead].w !== p.w) lead++;
  if(p.ph !== 'work' || this.elapsed() < 3){ let k = lead - 1; while(k > 0 && this.P[k].ph === 'work') k--; while(k > 0 && this.P[k-1] && this.P[k-1].w === this.P[k].w && this.P[k-1].ph !== 'work') k--; lead = Math.max(0, k); }
  this.enter(lead); };
SP.manualDone = function(){ if(this.ph().ph === 'work') this.next(); };

/* ---------- vensters ---------- */
SP.openSheet = function(kind, data){ this.pause(kind === 'pijn' ? 'pijn' : 'venster'); this.sheet = kind; this.sheetData = data; this.note('open:'+kind); this.paint(); const el = this.root.querySelector('.sp-sheet'); setTimeout(() => { const h = el.querySelector('h2'); h && h.focus(); }, 30); };
SP.closeSheet = function(){ if(!this.sheet) return; const k = this.sheet; this.sheet = null; this.note('sluit:'+k); if(this.learn){ cancelAnimationFrame(this.learn.raf); this.learn = null; } this.reason = 'venster'; this.paint(); const b = this.root.querySelector('.sp-play'); b && b.focus(); };

/* ---------- systeem: scherm uit, app verlaten, gesprek ---------- */
SP.bindSystem = function(){ this.onVis = () => { if(document.visibilityState === 'hidden'){ if(this.started && this.ph().ph !== 'done' && (!this.paused || this.cd != null)) this.pause('verborgen'); } else if(this.running()) this.lock(); };
  this.onHide = () => { if(this.started && (!this.paused || this.cd != null)) this.pause('verborgen'); };
  document.addEventListener('visibilitychange', this.onVis); window.addEventListener('pagehide', this.onHide);
  this.onKey = e => { if(e.target.closest('input,textarea,select')) return; if(e.key === 'Escape'){ if(this.sheet){ e.preventDefault(); this.closeSheet(); } return; } if(this.sheet) return;
    if(e.key === ' ' && !e.target.closest('button')){ e.preventDefault(); this.toggle(); } else if(e.key === 'ArrowRight') this.skip(); else if(e.key === 'ArrowLeft') this.prev(); };
  document.addEventListener('keydown', this.onKey); };
SP.lock = async function(){ try { if('wakeLock' in navigator && !this.wl && document.visibilityState === 'visible'){ this.wl = await navigator.wakeLock.request('screen'); this.wl.addEventListener('release', () => { this.wl = null; }); } } catch(e){ this.wlFail = true; } };
SP.release = function(){ try { this.wl && this.wl.release(); } catch(e){} this.wl = null; };
SP.destroy = function(){ cancelAnimationFrame(this.raf); document.removeEventListener('visibilitychange', this.onVis); window.removeEventListener('pagehide', this.onHide); document.removeEventListener('keydown', this.onKey); this.release(); this.audio.hush(); if(this.fig3 && this.fig3.dispose) this.fig3.dispose(); this.root.innerHTML = ''; };

/* ---------- figuur ---------- */
SP.setFig = function(){ const w = this.w(); const host = this.root.querySelector('.sp-fig'); if(!host) return;
  if(!w.exId){ if(this.fig3) this.fig3.r.domElement.style.display = 'none'; host.querySelector('svg.f2').style.display = 'none'; host.querySelector('.f-static').innerHTML = STUDIO.mini(STUDIO.regionsFor(w.lib ? w.lib.g : [])); host.querySelector('.f-static').hidden = false; this.fig = null; return; }
  host.querySelector('.f-static').hidden = true; const ex = window.EXS[w.exId]; const views = ex.views; if(this.view >= views.length) this.view = 0;
  const o = {view: this.view, mirror: w.side === 'R', yawOff:0, pitchOff:0};
  if(this.o.beeld === '3d' && this.F3 !== false){ host.querySelector('svg.f2').style.display = 'none';
    if(this.fig3){ this.fig3.r.domElement.style.display = ''; this.fig3.set(ex, o); this.fig = this.fig3; }
    else if(window.Fig3D){ try { this.fig3 = new window.Fig3D(host.querySelector('.f3'), ex, o); this.fig = this.fig3; } catch(e){ this.F3 = false; } }
    else { this.fig = null; this.want3 = true; }
    if(this.F3 !== false && this.fig) return; }
  if(this.fig3) this.fig3.r.domElement.style.display = 'none'; const sv = host.querySelector('svg.f2'); sv.style.display = '';
  if(this.fig2){ this.fig2.set(ex, Object.assign({style:'silhouet'}, o)); } else this.fig2 = new R2D.Fig2D(sv, ex, Object.assign({style:'silhouet'}, o)); this.fig = this.fig2; };
/* animatietijd: in voorbereiding/wissel/rust stilstaand in de beginhouding; tijdens werk loopt de beweging */
SP.animT = function(){ const p = this.ph(), w = this.w(); if(!this.fig) return 0; const kt = this.fig.kt;
  if(p.ph !== 'work') return kt.start; return kt.start + this.elapsed() * this.o.tempo; };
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
    if(e >= d){ this.next(); return; } }
  this.paintLive(); this.drawFig(); };
SP.drawFig = function(){ if(!this.fig) return; const t = this.animT(); this.fig.render(t); const b = this.breath(t); const orb = this.root.querySelector('.sp-orb');
  if(orb){ if(!b || this.ph().ph !== 'work'){ orb.hidden = true; } else { orb.hidden = false; orb.style.setProperty('--s', (0.55 + 0.45*b.s).toFixed(3)); orb.dataset.k = b.k; orb.querySelector('b').textContent = {in:'in', uit:'uit', houd:'houd', vrij:'rustig'}[b.k]; } } };

/* ---------- opbouw ---------- */
SP.mount = function(){ const r = this.root; r.classList.add('sp'); if(r.tagName !== 'MAIN'){ r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-label', 'Routinespeler: '+this.rt.n); }
  r.innerHTML = '<div class="sp-top"><button class="ib sp-x" data-a="stop" aria-label="Routine stoppen">'+ic('x')+'</button><div class="sp-title"><b>'+esc(this.rt.n)+'</b><span class="sp-pos" aria-live="off"></span></div><button class="ib" data-a="inst" aria-label="Instellingen">'+ic('set')+'</button></div>'
   + '<div class="sp-prog" aria-hidden="true">'+this.W.map(() => '<i><b></b></i>').join('')+'</div>'
   + '<div class="sp-stage"><div class="sp-fig"><div class="f3"></div><svg class="f2" role="img" aria-label="Animatie"></svg><div class="f-static" hidden></div></div>'
   + '<span class="sp-side"></span><button class="sp-view" data-a="view" aria-label="Andere camera"></button>'
   + '<div class="sp-orb" hidden aria-hidden="true"><i></i><b></b></div><div class="sp-count" aria-hidden="true"></div>'
   + '<div class="sp-ov" hidden></div><div class="sp-bar"><b></b></div></div>'
   + '<div class="sp-panel"><div class="sp-info"><p class="sp-kicker"></p><h1 class="sp-name"></h1><p class="sp-cue"></p><button class="lnk" data-a="uitleg">Uitleg, start- en eindhouding</button></div>'
   + '<p class="sp-next"></p><div class="sp-status" role="status" aria-live="polite"></div>'
   + '<button class="btn pri wide sp-done" data-a="klaar" hidden>Klaar met deze set</button>'
   + '<div class="sp-ctl"><button class="ib big" data-a="prev" aria-label="Vorige">'+ic('prev')+'</button><button class="sp-play" data-a="play" aria-label="Start"></button><button class="ib big" data-a="skip" aria-label="Overslaan">'+ic('next')+'</button></div></div>'
   + '<div class="sp-toast" hidden role="status" aria-live="polite"></div><div class="sp-scrim" hidden></div><div class="sp-sheet" hidden role="dialog" aria-modal="true" aria-labelledby="sp-sh-t"></div>';
  r.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if(!b) { if(e.target.classList.contains('sp-scrim')) this.closeSheet(); return; } this.act(b.dataset.a, b); });
  if(this.o.beeld === '3d' && !window.Fig3D){ import('./render3d.js').then(m => { window.Fig3D = m.Fig3D; }).catch(() => { this.F3 = false; this.setFig(); }); } };
SP.act = function(a, b){ const w = this.w();
  if(a === 'play') this.toggle(); else if(a === 'skip') this.skip(); else if(a === 'prev') this.prev(); else if(a === 'klaar') this.manualDone();
  else if(a === 'view'){ const ex = w.exId && window.EXS[w.exId]; if(!ex) return; this.view = (this.view + 1) % ex.views.length; this.setFig(); this.paint(); }
  else if(a === 'uitleg') this.openSheet('uitleg'); else if(a === 'inst') this.openSheet('inst'); else if(a === 'stop'){ if(!this.started || this.ph().ph === 'done') this.o.onClose(this); else this.openSheet('stop'); }
  else if(a === 'sluit') this.closeSheet(); else if(a === 'verder'){ this.closeSheet(); this.resume(); }
  else if(a === 'einde'){ this.closeSheet(); this.enter(this.P.length-1); }
  else if(a === 'weg') this.o.onClose(this);
  else if(a === 'undo') this.undoSkip();
  else if(a === 'reden'){ const s = this.skipped[this.skipped.length-1]; if(s){ s.reden = b.dataset.v; this.note('reden:'+b.dataset.v); } this.hideToast(); if(b.dataset.v === 'pijn') this.openSheet('pijn'); }
  else if(a === 'opt'){ const k = b.dataset.k, v = b.dataset.v; if(k === 'tempo'){ this.o.tempo = +v; } else if(k === 'tellen'){ this.o.tellen = v; } else if(k === 'beeld'){ this.o.beeld = v; this.setFig(); } else if(k === 'geluid') this.audio.on = v === '1'; else if(k === 'spraak') this.audio.spraak = v === '1'; else if(k === 'tril') this.audio.tril = v === '1'; this.paint(); }
  else if(a === 'lview' || a === 'lspeed' || a === 'lpose'){ this.learnAct(a, b.dataset.v); }
  else if(a === 'gevoel'){ this.gevoel = b.dataset.v; this.paint(); } };

/* ---------- tekenen ---------- */
const PAUZE = {start:'Klaar om te beginnen.', gebruiker:'Gepauzeerd.', venster:'Gepauzeerd. Ga verder wanneer je klaar bent.', verborgen:'Gepauzeerd omdat je de app verliet of het scherm uitging.', onderbroken:'Gepauzeerd: het geluid werd onderbroken, bijvoorbeeld door een gesprek.', geluid:'Gepauzeerd: het geluid stopte.', pijn:'Gepauzeerd.', ongedaan:'Terug bij de overgeslagen stap. Gepauzeerd.'};
SP.paint = function(full){ const r = this.root, p = this.ph(), w = this.w(); const ex = w.exId && window.EXS[w.exId]; const q = s => r.querySelector(s);
  const wi = p.w; q('.sp-pos').textContent = p.ph === 'done' ? 'klaar' : 'stap '+(wi+1)+' van '+this.W.length;
  r.querySelectorAll('.sp-prog i').forEach((el, k) => { el.className = k < wi || p.ph === 'done' ? 'd' : k === wi ? 'c' : ''; if(this.skipped.some(s => s.w === k)) el.classList.add('s'); });
  q('.sp-side').textContent = w.side ? SIDE[w.side] : ''; q('.sp-side').hidden = !w.side;
  q('.sp-view').textContent = ex ? ex.views[this.view].n : ''; q('.sp-view').hidden = !ex || p.ph === 'done';
  const cap = s => s ? s[0].toUpperCase()+s.slice(1) : s; q('.sp-kicker').textContent = cap(p.ph === 'prep' ? 'Klaar maken' : p.ph === 'switch' ? 'Wissel van kant' : p.ph === 'rest' ? 'Rust' : p.ph === 'done' ? '' : (w.sets > 1 ? 'Set '+w.set+' van '+w.sets : (ex ? (ex.soort || '') : 'Oefening')));
  q('.sp-name').textContent = p.ph === 'done' ? 'Routine klaar' : w.name + (w.opt ? ' (optioneel)' : '');
  q('.sp-cue').textContent = p.ph === 'done' ? '' : p.ph === 'rest' ? (w.restTxt || 'Rustig ademen.') : p.ph === 'switch' ? 'Neem de beginhouding aan met je '+(w.side === 'R' ? 'rechter' : 'linker')+'kant.' : (w.opt ? 'Optioneel: '+w.opt+'. ' : '') + (w.cue || '');
  q('[data-a="uitleg"]').hidden = p.ph === 'done';
  const nx = this.W[wi+1]; q('.sp-next').innerHTML = p.ph === 'done' ? '' : nx ? '<span>Hierna</span> '+esc(nx.name)+(nx.side ? ' · '+SIDE[nx.side].toLowerCase() : '')+(nx.item === w.item && nx.set > w.set ? ' · set '+nx.set : '') : '<span>Hierna</span> einde';
  const manual = p.ph === 'work' && w.mode === 'reps' && this.o.tellen === 'hand'; q('.sp-done').hidden = !manual;
  const pl = q('.sp-play'); const isRun = !this.paused || this.cd != null; pl.innerHTML = ic(isRun ? 'pause' : 'play'); pl.setAttribute('aria-label', isRun ? 'Pauzeren' : (this.started ? 'Verder' : 'Start')); pl.classList.toggle('on', isRun); pl.hidden = p.ph === 'done';
  r.querySelector('.sp-ctl').hidden = p.ph === 'done';
  q('.sp-status').textContent = p.ph === 'done' ? '' : this.cd != null ? 'Hervat over 3 seconden.' : this.paused ? PAUZE[this.reason] || 'Gepauzeerd.' : '';
  r.classList.toggle('is-paused', this.paused && this.cd == null && p.ph !== 'done'); r.classList.toggle('is-done', p.ph === 'done'); r.dataset.ph = p.ph;
  this.paintSheet(); if(p.ph === 'done') this.paintDone(); else { const ov = q('.sp-ov'); if(ov.dataset.k === 'done'){ ov.hidden = true; ov.dataset.k = ''; } }
  this.paintLive(); };
SP.paintLive = function(){ const r = this.root, p = this.ph(), w = this.w(); if(p.ph === 'done') return; const e = this.elapsed(), d = this.phaseDur(); const cnt = r.querySelector('.sp-count'), bar = r.querySelector('.sp-bar b'), ov = r.querySelector('.sp-ov');
  if(p.ph === 'work'){ if(w.mode === 'reps'){ const n = Math.min(w.target, Math.floor(e / this.repDur(w)) + (this.started ? 1 : 0)); cnt.innerHTML = this.o.tellen === 'hand' ? '<b>'+w.target+'</b><span>herhalingen<br>in je eigen tempo</span>' : '<b>'+Math.max(1, n)+'</b><span>van '+w.target+'</span>'; }
    else cnt.innerHTML = '<b>'+fmt(d - e)+'</b><span>'+(window.EXS[w.exId] && window.EXS[w.exId].hold ? 'vasthouden' : 'seconden')+'</span>'; }
  else cnt.innerHTML = '';
  bar.style.transform = 'scaleX('+(isFinite(d) && d > 0 ? Math.min(1, e/d) : 0).toFixed(4)+')';
  // overlays: aftellen, voorbereiding, pauze
  let k = '', h = '';
  if(this.cd != null){ k = 'cd'; h = '<b class="cd">'+Math.max(1, Math.ceil((this.cd - now())/1000))+'</b><span>Neem je houding aan</span>'; }
  else if(p.ph !== 'work'){ const left = Math.ceil(d - e); k = 'lead'; h = '<span class="ring" style="--p:'+Math.min(1, e/d).toFixed(3)+'"><b>'+(this.paused && !this.started ? '' : left)+'</b></span><span>'+(p.ph === 'prep' ? (this.started ? 'Beginhouding' : 'Beginhouding. Tik op start als je klaar staat.') : p.ph === 'switch' ? 'Andere kant' : 'Rust')+'</span>'; }
  else if(this.paused){ k = 'pz'; h = '<span class="pz-ic">'+ic('pause')+'</span><span>Gepauzeerd</span>'; }
  if(ov.dataset.k !== k || k === 'cd' || k === 'lead'){ ov.dataset.k = k; ov.hidden = !k; if(ov.innerHTML !== h) ov.innerHTML = h; } };
SP.paintDone = function(){ const ov = this.root.querySelector('.sp-ov'); const dur = this.t0 ? Math.round((this.doneAt - this.t0)/60000) : 0; const done = this.W.length - this.skipped.length;
  ov.dataset.k = 'done'; ov.hidden = false;
  ov.innerHTML = '<div class="sum"><b class="big">'+done+' van '+this.W.length+'</b><span>stappen gedaan'+(dur ? ' in ±'+dur+' min' : '')+'</span>'+(this.skipped.length ? '<p>Overgeslagen: '+this.skipped.map(s => esc(s.name)+(s.reden ? ' ('+esc(s.reden)+')' : '')).join(', ')+'</p>' : '')
   + '<p class="q">Hoe voelde het?</p><div class="chips">'+['soepel','normaal','stijf','pijnlijk'].map(v => '<button class="chip" data-a="gevoel" data-v="'+v+'" aria-pressed="'+(this.gevoel === v)+'">'+v+'</button>').join('')+'</div>'
   + (this.gevoel === 'pijnlijk' ? '<p class="warn">Bij pijn die blijft of erger wordt: laat het beoordelen. De app geeft je dan geen extra routines tot je het in de ochtendcheck anders meldt.</p>' : '')
   + '<p class="mut">Prototype: er wordt niets opgeslagen.</p><button class="btn pri wide" data-a="weg">Sluiten</button></div>'; };

/* ---------- vensters tekenen ---------- */
SP.paintSheet = function(){ const sh = this.root.querySelector('.sp-sheet'), sc = this.root.querySelector('.sp-scrim'); if(!this.sheet){ if(!sh.hidden){ sh.hidden = true; sc.hidden = true; sh.innerHTML = ''; sh.dataset.k = ''; } return; }
  if(sh.dataset.k === this.sheet && this.sheet === 'uitleg') return; sh.dataset.k = this.sheet; sh.hidden = false; sc.hidden = false; const w = this.w(); const ex = w.exId && window.EXS[w.exId]; const I = ex && ex.info;
  const close = '<button class="ib sh-x" data-a="sluit" aria-label="Venster sluiten">'+ic('x')+'</button>';
  const after = '<p class="sh-note">Sluiten laat de routine gepauzeerd. Je gaat pas verder als je zelf op verder tikt.</p>';
  let h = '';
  if(this.sheet === 'uitleg'){ h = close+'<h2 id="sp-sh-t" tabindex="-1">'+esc(w.name)+'</h2>';
    if(ex){ h += '<div class="lr"><svg class="lr-fig" role="img" aria-label="Leerweergave '+esc(w.name)+'"></svg></div><div class="row3"><div class="seg" role="group" aria-label="Houding">'+[['loop','Beweging'],['start','Begin'],['end','Eind']].map(([v, n]) => '<button data-a="lpose" data-v="'+v+'" aria-pressed="'+(v === 'loop')+'">'+n+'</button>').join('')+'</div>'
       + '<div class="seg" role="group" aria-label="Snelheid">'+[['1','1×'],['0.5','½×'],['0.25','¼×']].map(([v, n]) => '<button data-a="lspeed" data-v="'+v+'" aria-pressed="'+(v === '1')+'">'+n+'</button>').join('')+'</div>'
       + '<div class="seg" role="group" aria-label="Camera">'+ex.views.map((v, i) => '<button data-a="lview" data-v="'+i+'" aria-pressed="'+(i === this.view)+'">'+esc(v.n)+'</button>').join('')+'</div></div>'
       + '<p class="legend"><i class="sw"></i>Paars: waar je het hoort te voelen. Een illustratie, geen gemeten spieractiviteit.</p>';
      if(I) h += '<p>'+esc(I.doel)+'</p><ol class="steps">'+I.stappen.map(s => '<li>'+esc(s)+'</li>').join('')+'</ol><p><b>Adem.</b> '+esc(I.adem)+'</p><p><b>Let op.</b> '+esc(I.fouten.join(', '))+'.</p><p><b>Dosering.</b> '+esc(I.dosering)+'</p><p class="mut">'+esc(I.bewijsTxt)+'</p>'; }
    else if(w.lib) h += '<ol class="steps">'+w.lib.how.map(s => '<li>'+esc(s)+'</li>').join('')+'</ol><p class="mut">Nog geen animatie voor deze oefening.</p>';
    h += after+'<div class="sh-act"><button class="btn" data-a="sluit">Sluiten</button><button class="btn pri" data-a="verder">Verder met de routine</button></div>'; }
  else if(this.sheet === 'inst'){ const o = this.o, a = this.audio; const seg = (k, n, opts, cur) => '<div class="optrow"><span>'+n+'</span><div class="seg" role="group" aria-label="'+n+'">'+opts.map(([v, t]) => '<button data-a="opt" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+(String(v) === String(cur))+'">'+t+'</button>').join('')+'</div></div>';
    h = close+'<h2 id="sp-sh-t" tabindex="-1">Instellingen</h2>'+seg('tempo','Tempo',[[0.75,'rustiger'],[1,'normaal'],[1.25,'vlotter']], o.tempo)+seg('tellen','Herhalingen',[['auto','automatisch'],['hand','zelf bevestigen']], o.tellen)
      + seg('beeld','Figuur',[['3d','3D'],['2d','2D']], o.beeld)+seg('geluid','Tonen',[[1,'aan'],[0,'uit']], a.on ? 1 : 0)+seg('spraak','Gesproken aanwijzingen',[[1,'aan'],[0,'uit']], a.spraak ? 1 : 0)+seg('tril','Trillen',[[1,'aan'],[0,'uit']], a.tril ? 1 : 0)
      + '<p class="mut">Trillen werkt niet op een iPhone; daar hoor je alleen tonen en de stem. Het scherm blijft aan zolang de routine loopt'+(this.wlFail ? ', maar dat lukte hier niet: zet automatisch vergrendelen even uit' : '')+'.</p>'+after+'<div class="sh-act"><button class="btn" data-a="sluit">Sluiten</button><button class="btn pri" data-a="verder">Verder met de routine</button></div>'; }
  else if(this.sheet === 'stop'){ h = '<h2 id="sp-sh-t" tabindex="-1">Routine stoppen?</h2><p>Je bent bij stap '+(this.ph().w+1)+' van '+this.W.length+'.</p>'+after+'<div class="sh-act col"><button class="btn pri" data-a="verder">Verder met de routine</button><button class="btn" data-a="einde">Stoppen en afronden</button><button class="btn ghost" data-a="sluit">Gepauzeerd laten</button></div>'; }
  else if(this.sheet === 'pijn'){ h = '<h2 id="sp-sh-t" tabindex="-1">Stop bij pijn</h2><p>Pijn is geen signaal om door te gaan. Doe vandaag geen oefeningen die pijn doen. Houdt het aan, laat het dan beoordelen.</p><div class="sh-act col"><button class="btn pri" data-a="einde">Routine beëindigen</button><button class="btn" data-a="verder">Verder zonder die oefening</button><button class="btn ghost" data-a="sluit">Gepauzeerd laten</button></div>'; }
  const fk = document.activeElement && sh.contains(document.activeElement) && document.activeElement.dataset ? [document.activeElement.dataset.k, document.activeElement.dataset.v] : null;
  sh.innerHTML = h; if(this.sheet === 'uitleg' && ex) this.startLearn(ex, w);
  if(fk && fk[0]){ const b = sh.querySelector('[data-k="'+fk[0]+'"][data-v="'+fk[1]+'"]'); b && b.focus(); } };
/* leerweergave: anatomische stijl, eigen klok, staat los van de routine */
SP.startLearn = function(ex, w){ const sv = this.root.querySelector('.lr-fig'); const f = new R2D.Fig2D(sv, ex, {style:'anatomie', view:this.view, mirror: w.side === 'R'});
  this.learn = {f, speed:1, pose:'loop', t: f.kt.start, last: performance.now()}; const L = this.learn;
  const step = tm => { if(this.learn !== L) return; const dt = (tm - L.last)/1000; L.last = tm; if(L.pose === 'loop') L.t += dt*L.speed; f.render(L.pose === 'start' ? f.kt.start : L.pose === 'end' ? f.kt.end : L.t); L.raf = requestAnimationFrame(step); };
  L.raf = requestAnimationFrame(step); };
SP.learnAct = function(a, v){ const L = this.learn; if(!L) return; const sh = this.root.querySelector('.sp-sheet');
  if(a === 'lspeed') L.speed = +v; else if(a === 'lpose') L.pose = v; else if(a === 'lview'){ L.f.set(window.EXS[this.w().exId], {view:+v}); }
  sh.querySelectorAll('[data-a="'+a+'"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };

/* ---------- melding overslaan ---------- */
SP.toast = function(s){ const t = this.root.querySelector('.sp-toast'); clearTimeout(this.tt); t.hidden = false;
  t.innerHTML = '<p><b>Overgeslagen:</b> '+esc(s.name)+'</p><button class="btn sm" data-a="undo">Ongedaan maken</button><div class="chips"><span>Waarom?</span>'+['geen tijd','geen ruimte','te zwaar','pijn'].map(v => '<button class="chip sm" data-a="reden" data-v="'+v+'">'+v+'</button>').join('')+'</div>';
  this.tt = setTimeout(() => this.hideToast(), 7000 / SNEL); };
SP.hideToast = function(){ clearTimeout(this.tt); const t = this.root.querySelector('.sp-toast'); t.hidden = true; };

/* ---------- pictogrammen ---------- */
function ic(n){ const P = {x:'M6 6l12 12M18 6L6 18', set:'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4', prev:'M18 6l-8 6 8 6M7 6v12', next:'M6 6l8 6-8 6M17 6v12', play:'M8 5.5v13l11-6.5z', pause:'M8 5h3v14H8zM13 5h3v14h-3z'};
  const fill = n === 'play' || n === 'pause'; return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+P[n]+'" '+(fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"')+'/></svg>'; }

window.Speler = Speler; window.SPELER_BUILD = build;
})();
