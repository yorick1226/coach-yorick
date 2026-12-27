/**
 * Coach → Google Sheet. Upsert op id per tabblad (set, cardio, done, checkin, daily, avail, body, …).
 * doGet?all=1 geeft alles terug voor 'Herstel uit Google Sheet' in de app.
 * Ontvangstbevestiging (v2): de app post met nonce n en vraagt daarna ack=<nonce>. ping → {v:4, post:1}.
 * v4: sleutel verplicht (fail-closed), meerdere sleutels (APP_KEYS), POST met {k, get} of {k, n, items}.
 * Strava direct (v3): ?strava_cfg=1, ?strava_code=<code>, ?strava=1&days=N. Zie het blok Strava onderaan.
 * Installeren: zie ONDERHOUD.md, paragraaf "Google Sheet-koppeling".
 */
const HEAD = ['id', 'date', 'ts', 'json'];

/* Beveiliging (v4, app v4.65):
 *  - APP_KEY  = je sleutel (dezelfde als in de app onder Meer → Instellingen).
 *  - APP_KEYS = optioneel extra sleutels, gescheiden door komma's: één per toestel. Weghalen = dat toestel kan er niet meer bij.
 *  - Zonder sleutel weigert het script alles (sinds v4; vroeger stond het dan open).
 *  - De app stuurt de sleutel in de body van een POST, niet meer in de URL. GET met ?k= werkt nog voor oudere app-versies;
 *    staan al je toestellen op v4.65 of nieuwer, zet dan scripteigenschap NO_GET = 1 om GET te weigeren. */
function keys_() { const P = props_(); return [P.getProperty('APP_KEY')].concat(String(P.getProperty('APP_KEYS') || '').split(','))
  .map(x => String(x || '').trim()).filter(Boolean); }
function keyOk_(k) { const ks = keys_(); return ks.length > 0 && ks.indexOf(String(k || '')) >= 0; }
function keyErr_() { return keys_().length ? 'sleutel onjuist of ontbreekt' : 'script niet beveiligd: zet APP_KEY in de scripteigenschappen'; }
function query_(str) { const q = {}; String(str || '').split('&').forEach(kv => { if (!kv) return; const i = kv.indexOf('=');
  const k = decodeURIComponent(i < 0 ? kv : kv.slice(0, i)), v = i < 0 ? '1' : decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); q[k] = v; }); return q; }

function doPost(e) {
  let body; try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ error: 'ongeldige aanvraag' }); }
  const legacy = Array.isArray(body), key = legacy ? (e.parameter && e.parameter.k) : body.k;
  if (!keyOk_(key)) return legacy ? ContentService.createTextOutput('sleutel onjuist') : json_({ error: keyErr_() });
  if (!legacy && body.get != null) return route_(query_(body.get));
  const items = legacy ? body : (body.items || []), nonce = legacy ? (e.parameter && e.parameter.n) : body.n;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const byKind = {};
    items.forEach(it => (byKind[it.kind] = byKind[it.kind] || []).push(it));
    Object.keys(byKind).forEach(kind => {
      let sh = ss.getSheetByName(kind);
      if (!sh) { sh = ss.insertSheet(kind); sh.appendRow(HEAD); }
      const n = sh.getLastRow();
      const ids = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(r => String(r[0])) : [];
      byKind[kind].forEach(it => {
        const row = [it.id, it.date || '', new Date(it.ts), JSON.stringify(it.data)];
        const i = ids.indexOf(String(it.id));
        if (i >= 0) sh.getRange(i + 2, 1, 1, HEAD.length).setValues([row]);
        else { sh.appendRow(row); ids.push(String(it.id)); }
      });
    });
    ackPut_(nonce, items.length);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const q = (e && e.parameter) || {};
  if (props_().getProperty('NO_GET') === '1') return json_({ error: 'dit script accepteert alleen POST; werk de app bij' });
  if (!keyOk_(q.k)) return json_({ error: keyErr_() });
  return route_(q);
}

function route_(q) {
  if (q.ping) return json_({ v: 4, post: 1, strava: 1, hist: 1, r8: 1, ok: true });
  if (q.ack) return json_({ v: 2, ok: acks_().some(a => a[0] === String(q.ack)) });
  if (q.oura_code) return json_(ouraConnect_(q.oura_code));
  if (q.strava_cfg) return json_({ client_id: props_().getProperty('STRAVA_CLIENT_ID') || '', connected: !!props_().getProperty('STRAVA_REFRESH') });
  if (q.strava_code) return json_(stravaConnect_(q.strava_code));
  if (q.strava_hist) return json_(stravaHist_(Number(q.since) || 0));   // v4.66.4 (R5)
  if (q.strava) return json_(stravaPull_(Number(q.days) || 10));
  if (q.oura) { try { ouraSync(); } catch (err) {} const o = ouraRows_(Number(q.days) || 21); o.status = status_('OURA'); return json_(o); }   // v4.66.3: fout niet meer stil
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const out = {};
  ss.getSheets().forEach(sh => {
    const n = sh.getLastRow();
    if (n < 2 || sh.getRange(1, 1).getValue() !== 'id') return;
    out[sh.getName()] = sh.getRange(2, 1, n - 1, HEAD.length).getValues()
      .map(r => ({ id: String(r[0]), date: r[1], data: r[3] }));
  });
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* ================= Oura =================
 * Scripteigenschappen (Projectinstellingen → Scripteigenschappen):
 *   OURA_CLIENT_ID      = client-ID van je Oura-app
 *   OURA_CLIENT_SECRET  = client-secret van je Oura-app (nooit in de app of repo)
 * Daarna éénmalig de functie installOuraTrigger uitvoeren (ophalen elk half uur, 05–12 u).
 * Tokens (OURA_ACCESS/OURA_REFRESH/OURA_EXP) beheert het script zelf.
 */
const OURA_REDIRECT = 'https://yorick1226.github.io/coach-yorick/';
const OURA_API = 'https://api.ouraring.com';

/* laatste 40 verwerkte batches: [nonce, tijd, aantal] */
function acks_() { try { return JSON.parse(props_().getProperty('ACKS') || '[]'); } catch (err) { return []; } }
function ackPut_(n, count) { if (!n) return; const a = acks_(); a.push([String(n), Date.now(), count]); props_().setProperty('ACKS', JSON.stringify(a.slice(-40))); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function props_() { return PropertiesService.getScriptProperties(); }

function ouraToken_(params) {
  const P = props_();
  params.client_id = P.getProperty('OURA_CLIENT_ID');
  params.client_secret = P.getProperty('OURA_CLIENT_SECRET');
  if (!params.client_id || !params.client_secret) throw new Error('OURA_CLIENT_ID/OURA_CLIENT_SECRET ontbreken in scripteigenschappen');
  const r = UrlFetchApp.fetch(OURA_API + '/oauth/token', { method: 'post', payload: params, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('Oura token ' + r.getResponseCode() + ': ' + r.getContentText().slice(0, 200));
  const t = JSON.parse(r.getContentText());
  P.setProperty('OURA_ACCESS', t.access_token);
  if (t.refresh_token) P.setProperty('OURA_REFRESH', t.refresh_token); // refresh-tokens zijn eenmalig: altijd de nieuwe bewaren
  P.setProperty('OURA_EXP', String(Date.now() + (Number(t.expires_in) || 86400) * 1000 - 120000));
  return t.access_token;
}
function ouraConnect_(code) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { ouraToken_({ grant_type: 'authorization_code', code: code, redirect_uri: OURA_REDIRECT }); ouraSync(28); return { ok: true }; }
  catch (err) { return { ok: false, error: String(err.message || err) }; }
  finally { lock.releaseLock(); }
}
function ouraAccess_() {
  const P = props_();
  if (P.getProperty('OURA_ACCESS') && Date.now() < Number(P.getProperty('OURA_EXP') || 0)) return P.getProperty('OURA_ACCESS');
  const rt = P.getProperty('OURA_REFRESH'); if (!rt) throw new Error('Oura nog niet verbonden');
  return ouraToken_({ grant_type: 'refresh_token', refresh_token: rt });
}
function ouraGet_(path, start, end) {
  const r = UrlFetchApp.fetch(OURA_API + '/v2/usercollection/' + path + '?start_date=' + start + '&end_date=' + end,
    { headers: { Authorization: 'Bearer ' + ouraAccess_(), 'User-Agent': 'CoachYorick/1.0' }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('Oura ' + path + ' ' + r.getResponseCode());   // v4.66.3: niet meer stil leeg
  return JSON.parse(r.getContentText()).data || [];
}
/* v4.66.3 (R4): per bron 'laatst gelukt' en 'laatste fout' in een scripteigenschap, zodat ook fouten van de geplande taak in de app zichtbaar worden */
function status_(src) { try { return JSON.parse(props_().getProperty(src + '_STATUS') || '{}'); } catch (err) { return {}; } }
function setStatus_(src, err) { const s = status_(src), now = Date.now();
  if (err) { s.err = String(err.message || err).slice(0, 200); s.errTs = now; } else { s.ok = now; delete s.err; delete s.errTs; }
  props_().setProperty(src + '_STATUS', JSON.stringify(s)); return s; }
function iso_(d) { return Utilities.formatDate(d, 'Europe/Amsterdam', 'yyyy-MM-dd'); }

/** Haalt readiness, slaapscore, HRV en rust-HF op en zet ze in tabblad 'oura' (één rij per dag). */
function ouraSync(days) {
  const P = props_(); if (!P.getProperty('OURA_REFRESH') && !P.getProperty('OURA_ACCESS')) return;
  try { ouraSyncRun_(days); setStatus_('OURA'); } catch (err) { setStatus_('OURA', err); throw err; }
}
function ouraSyncRun_(days) {
  const end = new Date(Date.now() + 864e5), start = new Date(Date.now() - (days || 3) * 864e5);
  const s = iso_(start), e = iso_(end), by = {};
  const row = d => (by[d] = by[d] || { day: d });
  ouraGet_('daily_readiness', s, e).forEach(x => { const o = row(x.day); o.rd = x.score; o.temp = x.temperature_deviation; });
  ouraGet_('daily_sleep', s, e).forEach(x => { row(x.day).sl = x.score; });
  ouraGet_('sleep', s, e).forEach(x => { const o = row(x.day); const len = x.total_sleep_duration || 0;
    if (x.type === 'long_sleep' || len > (o._len || 0)) { o._len = len; o.hrv = x.average_hrv; o.rhr = x.lowest_heart_rate; } });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('oura'); if (!sh) { sh = ss.insertSheet('oura'); sh.appendRow(['day', 'json', 'ts']); }
  const n = sh.getLastRow(); const have = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(r => String(r[0]).slice(0, 10)) : [];
  Object.keys(by).forEach(d => { const o = by[d]; delete o._len; if (o.rd == null && o.sl == null) return;
    const vals = ["'" + d, JSON.stringify(o), new Date()]; // apostrof: Sheets maakt er anders een datum van
    const i = have.indexOf(d);
    if (i >= 0) sh.getRange(i + 2, 1, 1, 3).setValues([vals]); else { sh.appendRow(vals); have.push(d); } });
}
function ouraRows_(days) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('oura'); if (!sh || sh.getLastRow() < 2) return { connected: !!props_().getProperty('OURA_REFRESH'), days: [] };
  const from = iso_(new Date(Date.now() - days * 864e5));
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().map(r => JSON.parse(r[1])).filter(o => o.day >= from);
  return { connected: true, days: rows };
}
/** Eénmalig uitvoeren vanuit de editor. */
function installOuraTrigger() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'ouraCron').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('ouraCron').timeBased().everyMinutes(30).create();
}
function ouraCron() { const h = Number(Utilities.formatDate(new Date(), 'Europe/Amsterdam', 'H')); if (h >= 5 && h < 12) { try { ouraSync(3); } catch (err) {} } }   // fout staat in OURA_STATUS

/* ================= Strava (direct na afvinken) =================
 * Strava-API-app (strava.com/settings/api): Authorization Callback Domain = yorick1226.github.io
 * Scripteigenschappen:
 *   STRAVA_CLIENT_ID      = client-ID van je Strava-app
 *   STRAVA_CLIENT_SECRET  = client-secret (nooit in de app of repo)
 * Tokens (STRAVA_ACCESS/STRAVA_REFRESH/STRAVA_EXP) beheert het script zelf.
 * Activiteiten komen in tabblad 'strava' (id, json, ts) van je eigen Sheet; hartslag staat daar leesbaar, dus nooit naar de repo.
 * De avondsync van strava.json (repo, hartslag verzegeld) blijft bestaan als controle en voor beste prestaties/HF-drift.
 */
const STRAVA_API = 'https://www.strava.com';
function stravaToken_(params) {
  const P = props_();
  params.client_id = P.getProperty('STRAVA_CLIENT_ID');
  params.client_secret = P.getProperty('STRAVA_CLIENT_SECRET');
  if (!params.client_id || !params.client_secret) throw new Error('STRAVA_CLIENT_ID/STRAVA_CLIENT_SECRET ontbreken in scripteigenschappen');
  const r = UrlFetchApp.fetch(STRAVA_API + '/oauth/token', { method: 'post', payload: params, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('Strava token ' + r.getResponseCode() + ': ' + r.getContentText().slice(0, 200));
  const t = JSON.parse(r.getContentText());
  P.setProperty('STRAVA_ACCESS', t.access_token);
  if (t.refresh_token) P.setProperty('STRAVA_REFRESH', t.refresh_token);
  P.setProperty('STRAVA_EXP', String((Number(t.expires_at) || (Date.now() / 1000 + 3600)) * 1000 - 120000));
  return t.access_token;
}
function stravaConnect_(code) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { stravaToken_({ grant_type: 'authorization_code', code: code }); return { ok: true }; }
  catch (err) { return { ok: false, error: String(err.message || err) }; }
  finally { lock.releaseLock(); }
}
function stravaAccess_() {
  const P = props_();
  if (P.getProperty('STRAVA_ACCESS') && Date.now() < Number(P.getProperty('STRAVA_EXP') || 0)) return P.getProperty('STRAVA_ACCESS');
  const rt = P.getProperty('STRAVA_REFRESH'); if (!rt) throw new Error('Strava nog niet verbonden');
  return stravaToken_({ grant_type: 'refresh_token', refresh_token: rt });
}
/* R8: verzoeken per dag tellen (Strava: 1000 per dag voor lezen). De motor stopt bij R8_DAY_MAX, zodat er ruimte blijft. */
const R8_DAY_MAX = 200;
function use_() { const d = iso_(new Date()); let u = {}; try { u = JSON.parse(props_().getProperty('STRAVA_USE') || '{}'); } catch (err) {}
  return u.day === d ? u : { day: d, n: 0 }; }
function useAdd_() { const u = use_(); u.n++; props_().setProperty('STRAVA_USE', JSON.stringify(u)); return u.n; }
function stravaGet_(path) {
  useAdd_();
  const r = UrlFetchApp.fetch(STRAVA_API + '/api/v3/' + path, { headers: { Authorization: 'Bearer ' + stravaAccess_() }, muteHttpExceptions: true });
  if (r.getResponseCode() === 429) { const e = new Error('Strava: te veel verzoeken (429), de app probeert het over 15 minuten opnieuw'); e.retry = 900; throw e; }
  if (r.getResponseCode() !== 200) { const e = new Error('Strava ' + r.getResponseCode()); e.code = r.getResponseCode(); throw e; }
  return JSON.parse(r.getContentText());
}
const STRAVA_LAPS = ['Run', 'TrailRun', 'VirtualRun', 'Ride', 'VirtualRide', 'GravelRide'];
/* zelfde velden als strava.json (tools/strava_build.py), zonder omschrijvingen */
function stravaMap_(a) {
  const n = { id: String(a.id), date: a.start_date_local.slice(0, 10), t: a.start_date_local.slice(11, 16), sport: a.sport_type || a.type, name: String(a.name || '').slice(0, 80), sec: a.moving_time };
  if (a.elapsed_time > a.moving_time * 1.05) n.el = a.elapsed_time;
  if (a.distance) n.km = Math.round(a.distance) / 1000;
  if (a.total_elevation_gain) n.hm = Math.round(a.total_elevation_gain);
  if (a.has_heartrate && a.average_heartrate) n.hr = Math.round(a.average_heartrate);
  if (a.device_watts && a.average_watts) n.w = Math.round(a.average_watts);
  const nm = n.name.toLowerCase();
  /* zelfde wedstrijdregel als tools/strava_build.py (strava.json), zodat records en wedstrijden ook uit het script werken */
  if (['Run', 'TrailRun', 'VirtualRun', 'Ride', 'Swim'].indexOf(n.sport) >= 0 && /marathon|half|trail 2026|dam tot dam|utmb|ultra trail|challenge|70\.3|ironman|zevenheuvel|hyrox relay|grit event|wedstrijd|race/i.test(nm) && !/shake ?out|brick|testing|recovery/i.test(nm)) n.race = true;
  if (n.sport === 'WeightTraining' && /mobil|stretch|yoga/.test(nm)) n.kind = 'mobility';
  else if (/hrx|hyrox/.test(nm)) n.kind = 'hyrox';
  return n;
}
/* ronden van één activiteit; nolaps = 1 als er maar één ronde is, zodat het script het niet steeds opnieuw vraagt */
function stravaLaps_(o) { const L = stravaGet_('activities/' + o.id + '/laps');
  if (L.length > 1) o.laps = L.map(l => { const x = { m: Math.round(l.distance), sec: l.elapsed_time, mv: l.moving_time }; if (l.average_heartrate) x.hr = Math.round(l.average_heartrate); return x; });
  else o.nolaps = 1; }
function stravaTab_() { const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('strava'); if (!sh) { sh = ss.insertSheet('strava'); sh.appendRow(['sid', 'json', 'ts']); }
  const n = sh.getLastRow(), rows = n > 1 ? sh.getRange(2, 1, n - 1, 3).getValues() : [];
  const have = {}; rows.forEach((r, i) => { try { have[String(r[0]).replace(/^'/, '')] = { i: i, o: JSON.parse(r[1]), ts: +new Date(r[2]) || 0 }; } catch (err) {} });
  return { sh: sh, have: have }; }
function stravaPut_(T, o) { const old = T.have[o.id], vals = ["'" + o.id, JSON.stringify(o), new Date()];
  if (old) { T.sh.getRange(old.i + 2, 1, 1, 3).setValues([vals]); old.o = o; old.ts = Date.now(); }
  else { T.sh.appendRow(vals); T.have[o.id] = { i: T.sh.getLastRow() - 2, o: o, ts: Date.now() }; } }

/* ================= R5 (v4.66.4): geschiedenis in delen =================
 * Eénmalig vanuit de editor: installStravaBackfill. Daarna elk uur: 1 pagina van 100 activiteiten vanaf STRAVA_FROM
 * (scripteigenschap, standaard 2024-01-01) en ronden van hooguit 20 activiteiten. Ruim binnen 100 verzoeken per 15 minuten
 * en 1000 per dag (Strava developers, rate limits). Klaar = de taak verwijdert zichzelf. Stand in STRAVA_BF. */
const BF_PAGE = 100, BF_LAPS = 20;
function bf_() { try { return JSON.parse(props_().getProperty('STRAVA_BF') || '{}'); } catch (err) { return {}; } }
function bfFrom_() { return props_().getProperty('STRAVA_FROM') || '2024-01-01'; }
function installStravaBackfill() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'stravaBackfill').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('stravaBackfill').timeBased().everyHours(1).create();
  stravaBackfill();
}
function stravaBackfill() {
  const P = props_(); if (!P.getProperty('STRAVA_REFRESH')) return;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return;
  const bf = bf_();
  try {
    if (bf.from !== bfFrom_()) { bf.from = bfFrom_(); bf.page = 1; bf.done = false; bf.n = 0; }
    const T = stravaTab_();
    if (!bf.done) {
      const after = Math.floor(new Date(bf.from + 'T00:00:00Z').getTime() / 1000);
      const list = stravaGet_('athlete/activities?per_page=' + BF_PAGE + '&page=' + (bf.page || 1) + '&after=' + after);
      list.forEach(a => { const o = stravaMap_(a), old = T.have[o.id]; if (old && old.o.laps) o.laps = old.o.laps; if (old && old.o.nolaps) o.nolaps = 1; if (old) r8Keep_(old.o, o); stravaPut_(T, o); });
      bf.n = (bf.n || 0) + list.length; if (list.length < BF_PAGE) bf.done = true; else bf.page = (bf.page || 1) + 1;
    }
    let laps = 0, left = 0;
    Object.keys(T.have).forEach(id => { const o = T.have[id].o;
      if (o.laps || o.nolaps || STRAVA_LAPS.indexOf(o.sport) < 0 || o.date < bf.from) return;
      if (laps >= BF_LAPS) { left++; return; }
      laps++; stravaLaps_(o); stravaPut_(T, o); });
    bf.lapsLeft = left; bf.total = Object.keys(T.have).filter(id => T.have[id].o.date >= bf.from).length;
    if (bf.done && !left) { bf.finished = Date.now(); ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'stravaBackfill').forEach(t => ScriptApp.deleteTrigger(t)); }
    setStatus_('STRAVA_BF');
  } catch (err) { setStatus_('STRAVA_BF', err); }
  finally { bf.ts = Date.now(); P.setProperty('STRAVA_BF', JSON.stringify(bf)); lock.releaseLock(); }
}
/* geschiedenis voor de app: alleen rijen die sinds 'since' (ms) zijn veranderd */
function stravaHist_(since) { const T = stravaTab_(), from = bfFrom_();
  const acts = Object.keys(T.have).map(id => T.have[id]).filter(r => r.ts > (since || 0) && r.o.date >= from).map(r => r.o);
  return { acts: acts, bf: bf_(), r8: r8Stat_(T), status: status_('STRAVA_BF'), r8status: status_('STRAVA_R8'), ts: Date.now() }; }

function stravaPull_(days) {
  const lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    if (!props_().getProperty('STRAVA_REFRESH')) return { connected: false, acts: [] };
    const after = Math.floor(Date.now() / 1000 - Math.min(days || 10, 30) * 86400);
    const list = stravaGet_('athlete/activities?per_page=60&after=' + after);
    const T = stravaTab_();
    let lapCalls = 0, r8Calls = 0;
    const acts = list.map(a => {
      const o = stravaMap_(a), old = T.have[o.id];
      if (old && (old.o.laps || old.o.nolaps)) { if (old.o.laps) o.laps = old.o.laps; else o.nolaps = 1; }
      if (old) r8Keep_(old.o, o);
      /* R8: nieuwe activiteit meteen verrijken (details bevatten ook de ronden); anders zoals voorheen alleen de ronden */
      if (r8Want_(o) && r8Calls < 2 && use_().n < R8_DAY_MAX) { r8Calls++; try { r8Enrich_(o); } catch (err) { if (err.retry) r8Calls = lapCalls = 99; } }
      if (!o.laps && !o.nolaps && STRAVA_LAPS.indexOf(o.sport) >= 0 && lapCalls < 8) {
        lapCalls++;
        try { stravaLaps_(o); } catch (err) { if (err.retry) lapCalls = 99; }   // 429: ronden de volgende keer
      }
      stravaPut_(T, o);
      return o;
    });
    return { connected: true, acts: acts, ts: Date.now(), status: setStatus_('STRAVA') };
  } catch (err) { const o = { connected: true, error: String(err.message || err), acts: [], status: setStatus_('STRAVA', err) }; if (err.retry) o.retry = err.retry; return o; }
  finally { lock.releaseLock(); }
}

/* ================= R8 (v4.69.0): Strava-data-engine =================
 * Per run en rit: één keer de details (max HF, cadans, vermogen, Relative Effort, calorieën, wedstrijdtype, kilometersplits,
 * beste prestaties, ronden) en voor de laatste 90 dagen één keer de streams (tijd, hartslag, snelheid, vermogen, bewegen).
 * Uit de streams rekent het script alleen afgeleide waarden; de ruwe streams worden nergens bewaard.
 * Nieuwe activiteit: lijst (gedeeld) + details + streams = hooguit 3 verzoeken. Achterstand: elk uur hooguit R8_HOUR verzoeken.
 * Eénmalig vanuit de editor: installStravaEngine. Stand in STRAVA_R8_STATUS; verbruik vandaag in STRAVA_USE. */
const R8_HOUR = 6, R8_DAYS = 90, R8_STRV = 2;   // R8_STRV: versie van de afgeleide waarden; hoger = één keer opnieuw rekenen (v4.71.0: p20, h20)
const R8_FIELDS = ['mx', 'cad', 'wn', 're', 'kcal', 'wt', 'spl', 'be', 'dv', 'dec', 'det', 'str', 'strv', 'race'];
function r8Keep_(from, to) { R8_FIELDS.forEach(k => { if (from[k] != null && to[k] == null) to[k] = from[k]; }); if (from.laps && !to.laps) to.laps = from.laps; }
function r8Recent_(o) { return o.date >= iso_(new Date(Date.now() - R8_DAYS * 864e5)); }
function r8NeedStr_(o) { return r8Recent_(o) && (!o.str || (o.dv && (o.strv || 1) < R8_STRV)); }
function r8Want_(o) { return STRAVA_LAPS.indexOf(o.sport) >= 0 && (!o.det || r8NeedStr_(o)); }
function r8Enrich_(o) { if (!o.det) r8Detail_(o); if (r8NeedStr_(o)) r8Streams_(o); }
function r8Detail_(o) { const a = stravaGet_('activities/' + o.id), run = /Run/.test(o.sport);
  if (a.max_heartrate) o.mx = Math.round(a.max_heartrate);
  if (a.average_cadence) o.cad = Math.round(a.average_cadence * (run ? 2 : 1));   // Strava geeft bij lopen de cadans per been
  if (a.device_watts && a.weighted_average_watts) o.wn = Math.round(a.weighted_average_watts);
  if (a.device_watts && a.average_watts) o.w = Math.round(a.average_watts);
  if (a.suffer_score != null) o.re = Math.round(a.suffer_score);
  if (a.calories) o.kcal = Math.round(a.calories);
  if (a.workout_type != null) o.wt = a.workout_type;
  if ((run && a.workout_type === 1) || (!run && a.workout_type === 11)) o.race = true;
  if (a.splits_metric && a.splits_metric.length > 1) o.spl = a.splits_metric.map(x => [Math.round(x.distance), x.moving_time, x.average_heartrate ? Math.round(x.average_heartrate) : null, Math.round(x.elevation_difference || 0)]);
  if (a.best_efforts && a.best_efforts.length) o.be = a.best_efforts.map(b => [b.name, b.elapsed_time, Math.round(b.distance)]);
  if (!o.laps && a.laps) { if (a.laps.length > 1) { o.laps = a.laps.map(l => { const x = { m: Math.round(l.distance), sec: l.elapsed_time, mv: l.moving_time }; if (l.average_heartrate) x.hr = Math.round(l.average_heartrate); return x; }); delete o.nolaps; } else o.nolaps = 1; }
  o.det = 1; }
function r8Streams_(o) { let s;
  try { s = stravaGet_('activities/' + o.id + '/streams?keys=time,heartrate,velocity_smooth,watts,moving&key_by_type=true'); }
  catch (err) { if (err.code === 404) { o.str = 1; return; } throw err; }
  const d = r8Derive_(s, o.sport); if (d) { o.dv = d; if (d.dec != null) o.dec = d.dec; } o.str = 1; o.strv = R8_STRV; }
/* Afgeleide waarden uit de streams (puur rekenwerk, zelfde invoer = zelfde uitkomst):
 *  hz  seconden per hartslagvak van 5 bpm (de app rekent daarmee de tijd in jouw zones, met je bevestigde LTHR)
 *  pz  seconden per vermogensvak van 25 W
 *  ef  aerobe efficiëntie: lopen = meter per minuut per hartslag, fietsen = watt per hartslag (gemiddeld, alleen bewegend)
 *  dec hartslagdrift in %: efficiëntie eerste helft tegen tweede helft (Pa:Hr-ontkoppeling), na 10 minuten inlopen,
 *      alleen bij ≥ 30 minuten. Methode zoals TrainingPeaks die beschrijft (uit het hoofd; zie ONDERHOUD).
 *  p20 hoogste gemiddelde vermogen over 20 minuten; h20 hoogste gemiddelde hartslag over 20 minuten (voor drempelvoorstellen). */
function r8Derive_(s, sport) { s = s || {}; const T = (s.time || {}).data, H = (s.heartrate || {}).data, V = (s.velocity_smooth || {}).data, W = (s.watts || {}).data, M = (s.moving || {}).data;
  if (!T || T.length < 60) return null;
  const run = /Run/.test(sport), hz = {}, pz = {}, seg = [];
  for (let i = 1; i < T.length; i++) { const dt = Math.min(T[i] - T[i - 1], 10); if (dt <= 0 || (M && !M[i])) continue;
    const h = H ? H[i] : null, w = W ? W[i] : null;
    if (h) { const b = Math.floor(h / 5) * 5; hz[b] = (hz[b] || 0) + dt; }
    if (w != null) { const b = Math.floor(w / 25) * 25; pz[b] = (pz[b] || 0) + dt; }
    seg.push({ dt: dt, h: h, w: w, x: run ? (V ? V[i] : null) : w }); }
  const out = {}; if (Object.keys(hz).length) out.hz = hz; if (Object.keys(pz).length) out.pz = pz;
  const tot = seg.reduce((p, x) => p + x.dt, 0), skip = tot >= 2400 ? 600 : 0;
  let acc = 0; const use = seg.filter(x => (acc += x.dt) > skip), half = (tot - skip) / 2;
  const ef = arr => { let hs = 0, xs = 0, ts = 0; arr.forEach(x => { if (x.h && x.x != null) { hs += x.h * x.dt; xs += x.x * x.dt; ts += x.dt; } }); return ts >= 300 ? (xs / ts) / (hs / ts) : null; };
  acc = 0; const a1 = [], a2 = []; use.forEach(x => ((acc += x.dt) <= half ? a1 : a2).push(x));
  const e = ef(use), e1 = ef(a1), e2 = ef(a2);
  if (e) out.ef = Math.round(e * (run ? 60 : 1) * 1000) / 1000;
  if (e1 && e2 && tot >= 1800) out.dec = Math.round((e1 - e2) / e1 * 1000) / 10;
  const p20 = r8Best_(seg, 'w', 1200), h20 = r8Best_(seg, 'h', 1200); if (p20) out.p20 = p20; if (h20) out.h20 = h20;
  return out; }
/* hoogste gemiddelde van veld f over een venster van win seconden (glijdend, op tijd) */
function r8Best_(seg, f, win) { let best = 0, sum = 0, t = 0, j = 0;
  for (let i = 0; i < seg.length; i++) { const v = seg[i][f]; if (v == null) { sum = 0; t = 0; j = i + 1; continue; } sum += v * seg[i].dt; t += seg[i].dt;
    while (t - seg[j].dt >= win) { sum -= seg[j][f] * seg[j].dt; t -= seg[j].dt; j++; }
    if (t >= win) best = Math.max(best, sum / t); }
  return best ? Math.round(best) : null; }
function r8Stat_(T) { const all = Object.keys(T.have).map(id => T.have[id].o).filter(o => STRAVA_LAPS.indexOf(o.sport) >= 0 && o.date >= bfFrom_());
  const rec = all.filter(r8Recent_);
  return { det: all.filter(o => o.det).length, all: all.length, str: rec.filter(o => o.str).length, rec: rec.length, use: use_().n, max: R8_DAY_MAX }; }
function installStravaEngine() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'stravaEngine').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('stravaEngine').timeBased().everyHours(1).create();
  stravaEngine();
}
/* elk uur: de nieuwste activiteiten eerst, hooguit R8_HOUR verzoeken en nooit boven R8_DAY_MAX per dag. Blijft staan voor nieuwe activiteiten. */
function stravaEngine() {
  if (!props_().getProperty('STRAVA_REFRESH')) return;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return;
  try { const T = stravaTab_(), from = bfFrom_(); let calls = 0;
    const todo = Object.keys(T.have).map(id => T.have[id].o).filter(o => o.date >= from && r8Want_(o)).sort((a, b) => (b.date + (b.t || '')).localeCompare(a.date + (a.t || '')));
    for (const o of todo) { const need = (o.det ? 0 : 1) + (r8NeedStr_(o) ? 1 : 0);
      if (calls + need > R8_HOUR || use_().n + need > R8_DAY_MAX) break;
      calls += need; r8Enrich_(o); stravaPut_(T, o); }
    setStatus_('STRAVA_R8');
  } catch (err) { setStatus_('STRAVA_R8', err); }
  finally { lock.releaseLock(); }
}
