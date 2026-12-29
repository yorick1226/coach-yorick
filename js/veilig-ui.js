/* v4.74 (P0b): schermen van de veiligheidspoort. Alleen actief als S.settings.veilig2 aan staat.
   - veiligPoort(rt, bron): elke start van een routine (module, Vandaag, warming-up, favoriet, bibliotheek, link, hervatten) komt hier langs.
   - veiligHerzie(): na een pijnmelding tijdens een routine opnieuw beoordelen; bij een blokkade pauzeert de speler.
   - Meldformulier: kort; de verdiepende vragen staan open alleen als je een klacht meldt. */
/* ochtendcheck telt mee als melding van vandaag; of die nieuw of bekend is weet de app niet (dan: 'nieuw of bekend?') */
function veiligCtx(){ const v = S.veilig || VEILIG.leeg(), d = today(), p = (dailyOf(d) || {}).pains || {};
  const meld = v.meld.slice(); for(const [plek, score] of Object.entries(p)) if(!meld.some(m => m.open !== false && m.plek === plek)) meld.push({plek, score, gebied: VEILIG.PLEK[plek] || null, bron: 'ochtendcheck', open: true});
  return {meld, blok: v.blok}; }
/* v4.74.2 (K1, K4): oordeel van de poort over een routine uit het plan, zonder iets te tonen. null = vlag uit of onbekende routine. */
function veiligOordeel(id, d){ if(typeof VEILIG === 'undefined' || !VEILIG.aan(S)) return null; const r = typeof rtDef === 'function' ? rtDef(id, d || today()) : null; return r ? VEILIG.evalueer(veiligCtx(), r) : null; }
function veiligKort(o){ if(!o) return '';
  if(o.status === 'URGENT') return 'Open alarmsignaal'+(o.zorg ? ': '+VEILIG.ZORG[o.zorg].n.toLowerCase() : '')+'.';
  if(o.status === 'NEED_INFO') return 'Eerst een vraag over je klacht.';
  const st = o.stappen.find(s => s.s === 'BLOCK' && s.r.length); return st ? 'Niet vandaag: '+st.r[0]+'.' : ''; }
/* v4.74.2 (K2, K3, K5): wat de ochtendcheck en Coach van de poort moeten weten. null = vlag uit. */
function veiligDag(){ if(typeof VEILIG === 'undefined' || !VEILIG.aan(S)) return null; return VEILIG.dag(veiligCtx()); }
/* opt.vanaf: alleen de stappen vanaf dit item (hervatten: wat al gedaan is, blokkeert niet); opt.stil: geen melding bij 'aangepast' */
function veiligPoort(rt, bron, opt){ if(typeof VEILIG === 'undefined' || !VEILIG.aan(S)) return true; opt = opt || {};
  const rest = opt.vanaf ? Object.assign({}, rt, {items: (rt.items || []).slice(opt.vanaf)}) : rt;
  const o = VEILIG.evalueer(veiligCtx(), rest); if(!o.stop) { if(o.status === 'MODIFY' && !opt.stil) toast('Let op: '+o.stappen.filter(s => s.s === 'MODIFY').map(s => s.r[0]).filter(Boolean)[0]); return true; }
  veiligToon(o, rt && rt.n); return false; }
function veiligHerzie(){ const sp = window.__sp; if(!sp || !sp.rt) return; const o = VEILIG.evalueer(veiligCtx(), sp.rt); if(o.stop){ try { sp.pause('veilig'); } catch(e){} veiligToon(o, sp.rt.n); } }
function vlgSheet(h){ vlgDicht(); const el = document.createElement('div'); el.id = 'vlg'; el.className = 'vlg'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = '<div class="vlg-b card">'+h+'</div>'; document.body.appendChild(el); const f = el.querySelector('h2'); if(f){ f.tabIndex = -1; f.focus(); } }
function vlgDicht(){ const e = document.getElementById('vlg'); if(e) e.remove(); }
function veiligToon(o, naam){ const Z = o.zorg && VEILIG.ZORG[o.zorg];
  let h = '<h2>'+(o.status === 'URGENT' ? 'Stop' : o.status === 'NEED_INFO' ? 'Eerst een vraag' : 'Niet starten')+'</h2>';
  if(Z) h += '<div class="banner rood vlg-zorg"><b>'+esc(Z.n)+'</b><p>'+esc(Z.t)+'</p>'+(o.zorg === '112' ? '<a class="btn pri" href="tel:112">Bel 112</a>' : '')+'</div>';
  for(const r of o.redenen) h += '<p>'+esc(r.t)+(r.extra ? '<br><b>'+esc(r.extra)+'</b>' : '')+'</p>';
  const bl = o.stappen.filter(s => s.s === 'BLOCK' || s.s === 'NEED_INFO');
  /* dezelfde reden één keer, met de stappen erbij */
  const nm = s => (s.k && PLAN.mobex && PLAN.mobex[s.k] && PLAN.mobex[s.k].n) || s.n || s.k || '', grp = new Map();
  for(const s of bl){ const r = s.r.join('; '); if(!grp.has(r)) grp.set(r, []); if(!grp.get(r).includes(nm(s))) grp.get(r).push(nm(s)); }
  if(bl.length && o.status !== 'URGENT') h += '<p class="small">'+esc(naam || 'Deze routine')+' start niet:</p><ul>'+[...grp].map(([r, n]) => '<li><b>'+esc(r.charAt(0).toUpperCase()+r.slice(1))+'.</b> '+esc(n.join(', '))+'</li>').join('')+'</ul>';
  if(o.vraag.length) h += '<button class="btn pri" data-vlg="form">Klacht aanvullen</button>';
  h += (o.status === 'URGENT' ? '' : '<p class="small">'+esc(o.disclaimer)+'</p>')+'<div class="row"><button class="btn" data-vlg="lijst">Open meldingen</button><button class="btn" data-vlg="dicht">Sluiten</button></div>';
  vlgSheet(h); }
const VLG_OPT = (n, a, v) => '<label class="f">'+n+'</label><select id="'+v+'">'+a.map(([k, t]) => '<option value="'+k+'">'+t+'</option>').join('')+'</select>';
function veiligForm(){ const S0 = VEILIG.SIG;
  let h = '<h2>Klacht of alarmsignaal melden</h2><p class="small">Kort. Alles wat je niet weet, laat je open: dan rekent de app met onbekend, niet met nul.</p>';
  h += '<details class="vlg-sig" open><summary>Alarmsignalen: is een van deze nu zo?</summary>'+Object.entries(S0).map(([k, s]) => '<label class="f"><input type="checkbox" data-sig="'+k+'"> '+esc(s.t)+'</label>').join('')+'</details>';
  h += VLG_OPT('Plek', [['', 'geen klacht, alleen een signaal']].concat(PAIN_LOCS.map(p => [p, p])), 'vlg_plek');
  h += VLG_OPT('Nieuw of bekend', [['', 'weet ik niet'], ['1', 'nieuw'], ['0', 'bekend']], 'vlg_nieuw');
  h += '<label class="f">Pijn nu (0–10, leeg = onbekend)</label><input id="vlg_score" type="number" min="0" max="10" inputmode="numeric">';
  h += VLG_OPT('Soort', [['pijn', 'pijn'], ['spierpijn', 'gewone spierpijn'], ['stijf', 'stijfheid']], 'vlg_soort');
  h += VLG_OPT('Aard', [['', 'weet ik niet'], ['dof', 'dof of zeurend'], ['scherp', 'scherp of stekend'], ['bot', 'op het bot'], ['uitstralend', 'uitstralend']], 'vlg_aard');
  h += VLG_OPT('Verloop', [['', 'weet ik niet'], ['beter', 'beter'], ['stabiel', 'gelijk'], ['slechter', 'slechter']], 'vlg_verloop');
  h += VLG_OPT('Bij achilles of hiel: waar', [['', 'n.v.t.'], ['insertie', 'bij de hiel'], ['midden', 'een stuk boven de hiel'], ['onbekend', 'weet ik niet'], ['acuut', 'plots ontstaan']], 'vlg_ach');
  h += '<label class="f"><input type="checkbox" id="vlg_functie"> Ik kan minder dan normaal (lopen, steunen, traplopen)</label><label class="f"><input type="checkbox" id="vlg_zwel"> Dik, warm of rood</label>';
  h += '<label class="f">Grenzen van je behandelaar (optioneel)</label><input id="vlg_grens" placeholder="bijv. fysio: max 3/10, geen sprongen">';
  h += '<div class="row"><button class="btn pri" data-vlg="bewaar">Bewaren</button><button class="btn" data-vlg="dicht">Annuleren</button></div>';
  vlgSheet(h); }
function veiligBewaar(){ const q = id => document.getElementById(id), sig = [...document.querySelectorAll('#vlg [data-sig]:checked')].map(x => x.dataset.sig);
  const sc = q('vlg_score').value.trim(), nw = q('vlg_nieuw').value, plek = q('vlg_plek').value;
  if(!plek && !sig.length){ toast('Kies een plek of een signaal.'); return; }
  const m = {signalen: sig, bron: 'formulier'}; if(plek){ Object.assign(m, {plek, score: sc === '' ? null : Math.round(+sc), soort: q('vlg_soort').value, aard: q('vlg_aard').value || null,
    verloop: q('vlg_verloop').value || undefined, achilles: q('vlg_ach').value || null, functie: q('vlg_functie').checked, zwelling: q('vlg_zwel').checked, grenzen: q('vlg_grens').value.trim() || null});
    if(nw !== '') m.nieuw = nw === '1'; }
  VEILIG.meld(S, m); save(); const o = VEILIG.evalueer(veiligCtx(), {items: []}); if(o.status === 'URGENT') veiligToon(o); else { vlgDicht(); toast('Bewaard.'); } veiligHerzie(); if(typeof rerender === 'function') rerender(); }
function veiligLijst(){ const v = S.veilig || VEILIG.leeg(), b = v.blok.filter(x => x.open), m = v.meld.filter(x => x.open !== false);
  let h = '<h2>Open meldingen</h2>'+(!b.length && !m.length ? '<p>Niets open.</p>' : '');
  for(const x of b){ const s = VEILIG.SIG[x.sig] || {}; h += '<div class="vlg-it"><b>'+esc(s.t || x.sig)+'</b><p class="small">sinds '+esc(x.sinds.slice(0, 10))+(s.zorg ? ' · '+esc(VEILIG.ZORG[s.zorg].n) : '')+'</p>'
    + '<select data-door="'+x.id+'"><option value="zorgverlener">beoordeeld door een zorgverlener</option><option value="zelf">zelf</option></select><input data-tekst="'+x.id+'" placeholder="wat is er afgesproken"><button class="btn" data-vlg="herb" data-id="'+x.id+'">Herbeoordelen</button></div>'; }
  for(const x of m) h += '<div class="vlg-it"><b>'+esc(x.plek || 'signaal')+'</b> '+(x.score == null ? 'score onbekend' : x.score+'/10')+(x.nieuw ? ', nieuw' : '')+'<p class="small">'+esc(x.ts.slice(0, 10))+'</p><input data-tekst="'+x.id+'" placeholder="waarom is het over"><button class="btn" data-vlg="over" data-id="'+x.id+'">Klacht is over</button></div>';
  h += '<p class="small">Herbeoordelen is geen medische vrijgave. Een acuut signaal sluit pas als een zorgverlener het heeft beoordeeld.</p><div class="row"><button class="btn" data-vlg="dicht">Sluiten</button></div>'; vlgSheet(h); }
document.addEventListener('click', e => { const t = e.target.closest('[data-vlg]'); if(!t) return; const a = t.dataset.vlg;
  if(a === 'vlag'){ S.settings.veilig2 = t.checked; save(); if(typeof rerender === 'function') rerender(); return; }
  e.preventDefault(); if(a === 'dicht') vlgDicht(); else if(a === 'form') veiligForm(); else if(a === 'bewaar') veiligBewaar(); else if(a === 'lijst') veiligLijst();
  else if(a === 'herb' || a === 'over'){ const id = t.dataset.id, tx = (document.querySelector('[data-tekst="'+id+'"]') || {}).value || '';
    const r = a === 'herb' ? VEILIG.herbeoordeel(S, id, {door: (document.querySelector('[data-door="'+id+'"]') || {}).value, tekst: tx.trim()}) : {ok: VEILIG.sluitMelding(S, id, tx.trim()), why: 'Schrijf kort waarom.'};
    if(!r.ok){ toast(r.why); return; } save(); toast(r.let || 'Vastgelegd.'); veiligLijst(); } });
