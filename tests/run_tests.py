#!/usr/bin/env python3
"""Releasetest. Gebruik: python3 tests/run_tests.py [--prev <git-ref>]
Zonder --prev wordt de huidige versie als 'vorige' gebruikt.
De invulfase gebruikt alleen selectors die sinds v1 stabiel zijn (zie ONDERHOUD.md)."""
import argparse, json, os, re, shutil, subprocess, sys, tempfile, threading, pathlib
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "tests" / "out"
FAILS = []
def ok(cond, msg):
    print(("  ✓ " if cond else "  ✗ ") + msg)
    if not cond: FAILS.append(msg)

# ---------- statische checks ----------
def openlog(pg, sid):
    if pg.locator(f'[data-logger="{sid}"]').count() == 0 and pg.locator(f'[data-open="{sid}"]').count(): pg.click(f'[data-open="{sid}"]')
    pg.click(f'[data-logger="{sid}"]')
def instab(pg, k): pg.click(f'[data-ins="{k}"]'); pg.wait_for_timeout(50)
def extract_js(html, root=None):
    parts = re.findall(r"<script>(.*?)</script>", html, re.S)
    if root: parts += [(root/src.split("?")[0]).read_text() for src in re.findall(r'<script src="([^"]+)"></script>', html)]
    return "\n".join(parts)
def static_checks(cur: pathlib.Path, prev: pathlib.Path):
    print("Syntax & plan")
    html = (cur/"index.html").read_text()
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as f: f.write(extract_js(html, cur)); js = f.name
    for p in (js, str(cur/"sw.js")):
        r = subprocess.run(["node", "--check", p], capture_output=True, text=True)
        ok(r.returncode == 0, f"node --check {os.path.basename(p)} {r.stderr.strip()[:200]}")
    try: plan = json.loads((cur/"plan.json").read_text()); ok(True, "plan.json is geldige JSON")
    except Exception as e: ok(False, f"plan.json: {e}"); return
    # R3 (26 december 2026): trainingslog en agenda staan niet meer in de openbare repo
    ok(not (cur/"strava.json").exists() and not (cur/"ics").exists(), "geen strava.json of ics/ in de openbare repo (R3)")
    # Fase 0 (v4.63): alleen de app-schil gaat naar Pages. Bouw de uitrol en controleer dat er niets persoonlijks in zit.
    try:
        sys.path.insert(0, str(cur/"tools")); import importlib; bs = importlib.import_module("build_site"); importlib.reload(bs)
        bs.ROOT = cur
        with tempfile.TemporaryDirectory() as td:
            errs, names = bs.build(pathlib.Path(td)/"_site")
        ok(not errs, f"uitrol bevat alleen de app-schil en alles uit sw.js CORE {errs[:3]}")
        ok(not [n for n in names if re.search(r"strava[^/]*\.json$|\.ics$|^(sync|tests)/|\.md$", n) and n != "ics/all.ics"], "geen strava.json, script, tests of documentatie in de uitrol; alleen ics/all.ics (v4.75)")
        ok("ics/all.ics" in names, "agenda-abonnement ics/all.ics in de uitrol (v4.75)")
        ok("strava.json" not in (cur/"sw.js").read_text(), "service worker cachet geen strava.json")
    except Exception as e: ok(False, f"uitrol bouwen: {e}")
    # v4.65 (R2): het versleutelde schema hoort bij plan.json
    try:
        import plan_seal as pseal; importlib.reload(pseal)
        sd = json.loads((cur/"plan.sealed.json").read_text())
        ok(sd.get("h") == pseal.digest(cur/"plan.json") and set(sd) == {"v", "h", "x"}, "plan.sealed.json hoort bij plan.json (na elke planwijziging: python3 tools/plan_seal.py)")
    except Exception as e: ok(False, f"plan.sealed.json: {e}")
    # v4.65 (R2): Sheet-script weigert zonder sleutel, kent meerdere sleutels en POST
    gs_test = r"""
const fs = require('fs'); const P = {}; let rows = {};
const out = o => ({o, setMimeType(){ return this; }});
global.PropertiesService = {getScriptProperties: () => ({getProperty: k => P[k] ?? null, setProperty: (k, v) => { P[k] = v; }})};
global.ContentService = {createTextOutput: t => ({t, setMimeType(){ return this; }}), MimeType:{JSON:'json'}};
global.LockService = {getScriptLock: () => ({waitLock(){}, releaseLock(){}})};
const sheet = {getLastRow: () => 1, getRange: () => ({getValues: () => [], setValues(){}}), appendRow: r => { rows[r[0]] = r; }};
global.SpreadsheetApp = {getActiveSpreadsheet: () => ({getSheetByName: () => sheet, insertSheet: () => sheet, getSheets: () => []})};
global.UrlFetchApp = {}; global.Utilities = {};
eval(fs.readFileSync(process.argv[2], 'utf8') + ';global.doGet = doGet; global.doPost = doPost;');
const J = r => { try { return JSON.parse(r.t); } catch(e){ return r.t; } };
const R = {};
R.open = J(doGet({parameter:{ping:'1'}})).error || '';
P.APP_KEY = 'a'; P.APP_KEYS = 'b, c';
R.keyA = J(doGet({parameter:{ping:'1', k:'a'}})).v; R.keyB = J(doGet({parameter:{ping:'1', k:'b'}})).v; R.bad = J(doGet({parameter:{ping:'1', k:'x'}})).error || '';
R.post = J(doPost({parameter:{}, postData:{contents: JSON.stringify({k:'c', get:'ping=1'})}})).v;
R.postBad = J(doPost({parameter:{}, postData:{contents: JSON.stringify({k:'x', get:'ping=1'})}})).error || '';
R.write = doPost({parameter:{}, postData:{contents: JSON.stringify({k:'a', n:'n1', items:[{kind:'done', id:'s1', ts:1, data:{d:true}}]})}}).t;
R.legacy = doPost({parameter:{k:'a', n:'n2'}, postData:{contents: JSON.stringify([{kind:'done', id:'s2', ts:1, data:{}}])}}).t;
R.ack = J(doPost({parameter:{}, postData:{contents: JSON.stringify({k:'a', get:'ack=n1'})}})).ok;
global.Utilities = {formatDate: d => new Date(d).toISOString().slice(0, 10)};
global.UrlFetchApp = {fetch: u => u.includes('oauth/token') ? {getResponseCode: () => 401, getContentText: () => 'bad secret'} : u.includes('strava') ? {getResponseCode: () => 429, getContentText: () => ''} : {getResponseCode: () => 200, getContentText: () => '{"data":[]}'}};
P.OURA_REFRESH = 'r'; P.OURA_CLIENT_ID = 'i'; P.OURA_CLIENT_SECRET = 'fout';
R.oura = J(doPost({parameter:{}, postData:{contents: JSON.stringify({k:'a', get:'oura=1'})}})).status || {};
P.STRAVA_REFRESH = 'r'; P.STRAVA_ACCESS = 'x'; P.STRAVA_EXP = String(Date.now() + 36e5);
R.strava = J(doPost({parameter:{}, postData:{contents: JSON.stringify({k:'a', get:'strava=1'})}}));
P.NO_GET = '1'; R.noget = J(doGet({parameter:{ping:'1', k:'a'}})).error || '';
console.log(JSON.stringify(R));
"""
    try:
        with tempfile.TemporaryDirectory() as td:
            tf = pathlib.Path(td)/"gs.js"; tf.write_text(gs_test)
            rr = subprocess.run(["node", str(tf), str(cur/"sync"/"Code.gs")], capture_output=True, text=True, timeout=30)
        R = json.loads(rr.stdout.strip().splitlines()[-1])
        ok("niet beveiligd" in R["open"] and R["keyA"] == 4 and R["keyB"] == 4 and R["bad"] and R["post"] == 4 and R["postBad"], f"script: zonder sleutel dicht, meerdere sleutels, POST met sleutel in de body ({R})")
        ok(R["write"] == "ok" and R["legacy"] == "ok" and R["ack"] is True and "POST" in R["noget"], f"script: schrijven via POST en de oude route, bevestiging, GET uit te zetten ({R})")
        ok("401" in (R["oura"].get("err") or "") and R["oura"].get("errTs"), f"script R4: Oura-fout (verkeerd secret) komt mee als status, niet meer stil ({R['oura']})")
        ok(R["strava"].get("retry") == 900 and "429" in R["strava"].get("error", "") and R["strava"].get("status", {}).get("err"), f"script R4: Strava 429 geeft wachttijd en status ({R['strava']})")
    except Exception as e: ok(False, f"script-test: {e} {locals().get('rr') and rr.stderr[:300]}")
    # v4.66.4 (R5): geschiedenis in delen, met synthetische activiteiten (geen echte Strava-data in tests, zie R7)
    bf_test = r"""
const fs = require('fs'); const P = {APP_KEY:'a', STRAVA_REFRESH:'r', STRAVA_ACCESS:'x', STRAVA_EXP:String(Date.now()+36e5)}; const tabs = {}; let trig = [], calls = 0;
const mk = name => { const rows = []; return {rows, getLastRow: () => rows.length, appendRow: r => rows.push(r.slice()),
  getRange: (r, c, nr, nc) => ({getValues: () => rows.slice(r-1, r-1+nr).map(x => x.slice(c-1, c-1+nc)), setValues: v => { v.forEach((x, i) => { rows[r-1+i] = x.slice(); }); }})}; };
global.PropertiesService = {getScriptProperties: () => ({getProperty: k => P[k] ?? null, setProperty: (k, v) => { P[k] = v; }})};
global.ContentService = {createTextOutput: t => ({t, setMimeType(){ return this; }}), MimeType:{JSON:'json'}};
global.LockService = {getScriptLock: () => ({waitLock(){}, tryLock(){ return true; }, releaseLock(){}})};
global.SpreadsheetApp = {getActiveSpreadsheet: () => ({getSheetByName: n => tabs[n] || null, insertSheet: n => (tabs[n] = mk(n)), getSheets: () => []})};
global.ScriptApp = {getProjectTriggers: () => trig, deleteTrigger: t => { trig = trig.filter(x => x !== t); }, newTrigger: h => ({timeBased: () => ({everyHours: () => ({create: () => trig.push({getHandlerFunction: () => h})})})})};
global.Utilities = {formatDate: d => new Date(d).toISOString().slice(0, 10)};
const act = i => ({id: 9000 + i, start_date_local: '2024-0' + (1 + i % 9) + '-1' + (i % 9) + 'T07:00:00Z', sport_type: i % 3 ? 'Run' : 'WeightTraining', name: 'Test ' + i, moving_time: 1800, elapsed_time: 1800, distance: i % 3 ? 5000 : 0});
global.UrlFetchApp = {fetch: u => { calls++; const m = u.match(/[?&]page=(\d+)/);
  const body = u.includes('/laps') ? [{distance:1000, elapsed_time:300, moving_time:300}, {distance:1000, elapsed_time:290, moving_time:290}] : m && m[1] === '1' ? Array.from({length:100}, (_, i) => act(i)) : m && m[1] === '2' ? Array.from({length:30}, (_, i) => act(100 + i)) : [];
  return {getResponseCode: () => 200, getContentText: () => JSON.stringify(body)}; }};
eval(fs.readFileSync(process.argv[2], 'utf8') + ';global.doPost = doPost; global.installStravaBackfill = installStravaBackfill; global.stravaBackfill = stravaBackfill;');
const J = r => JSON.parse(r.t), R = {};
installStravaBackfill(); const b1 = JSON.parse(P.STRAVA_BF); R.first = [b1.n, b1.page, b1.done, b1.lapsLeft, trig.length, calls];
for(let i = 0; i < 6; i++) stravaBackfill(); const b2 = JSON.parse(P.STRAVA_BF); R.end = [b2.n, b2.done, b2.lapsLeft, !!b2.finished, trig.length, b2.total];
R.rows = tabs.strava.rows.length - 1; R.withLaps = tabs.strava.rows.slice(1).filter(r => JSON.parse(r[1]).laps).length;
R.hist = J(doPost({parameter:{}, postData:{contents: JSON.stringify({k:'a', get:'strava_hist=1&since=0'})}})).acts.length;
R.histNew = J(doPost({parameter:{}, postData:{contents: JSON.stringify({k:'a', get:'strava_hist=1&since=' + (Date.now() + 1000)})}})).acts.length;
R.ping = J(doPost({parameter:{}, postData:{contents: JSON.stringify({k:'a', get:'ping=1'})}})).hist;
console.log(JSON.stringify(R));
"""
    try:
        with tempfile.TemporaryDirectory() as td:
            tf = pathlib.Path(td)/"bf.js"; tf.write_text(bf_test)
            rr = subprocess.run(["node", str(tf), str(cur/"sync"/"Code.gs")], capture_output=True, text=True, timeout=30)
        B = json.loads(rr.stdout.strip().splitlines()[-1])
        ok(B["first"][:4] == [100, 2, False, 66 - 20] and B["first"][4] == 1 and B["first"][5] <= 21, f"script R5: eerste ronde 1 pagina en hooguit 20 ronden, taak gepland ({B['first']})")
        ok(B["end"][:4] == [130, True, 0, True] and B["end"][4] == 0 and B["rows"] == 130 and B["withLaps"] == 86, f"script R5: na een paar uur compleet, geen dubbele rijen, taak verwijderd ({B['end']}, rijen {B['rows']}, met ronden {B['withLaps']})")
        ok(B["hist"] == 130 and B["histNew"] == 0 and B["ping"] == 1, f"script R5: geschiedenis voor de app, alleen wat veranderd is ({B})")
    except Exception as e: ok(False, f"script-test R5: {e} {locals().get('rr') and rr.stderr[:400]}")
    # v4.69.0 (R8): Strava-data-engine, met synthetische activiteiten en streams (geen echte Strava-data in tests)
    r8_test = r"""
const fs = require('fs'); const P = {APP_KEY:'a', STRAVA_REFRESH:'r', STRAVA_ACCESS:'x', STRAVA_EXP:String(Date.now()+36e5)}; const tabs = {}; let trig = [], log = [];
const mk = name => { const rows = []; return {rows, getLastRow: () => rows.length, appendRow: r => rows.push(r.slice()),
  getRange: (r, c, nr, nc) => ({getValues: () => rows.slice(r-1, r-1+nr).map(x => x.slice(c-1, c-1+nc)), setValues: v => { v.forEach((x, i) => { rows[r-1+i] = x.slice(); }); }})}; };
global.PropertiesService = {getScriptProperties: () => ({getProperty: k => P[k] ?? null, setProperty: (k, v) => { P[k] = v; }})};
global.ContentService = {createTextOutput: t => ({t, setMimeType(){ return this; }}), MimeType:{JSON:'json'}};
global.LockService = {getScriptLock: () => ({waitLock(){}, tryLock(){ return true; }, releaseLock(){}})};
global.SpreadsheetApp = {getActiveSpreadsheet: () => ({getSheetByName: n => tabs[n] || null, insertSheet: n => (tabs[n] = mk(n)), getSheets: () => []})};
global.ScriptApp = {getProjectTriggers: () => trig, deleteTrigger: t => { trig = trig.filter(x => x !== t); }, newTrigger: h => ({timeBased: () => ({everyHours: () => ({create: () => trig.push({getHandlerFunction: () => h})})})})};
global.Utilities = {formatDate: d => new Date(d).toISOString().slice(0, 10)};
const day = n => new Date(Date.now() - n*864e5).toISOString().slice(0, 10);
const act = (i, ago) => ({id: 7000 + i, start_date_local: day(ago) + 'T07:00:00Z', sport_type: i % 4 ? 'Run' : 'Ride', name: 'Test ' + i, moving_time: 3600, elapsed_time: 3600, distance: 10000});
let list = Array.from({length: 12}, (_, i) => act(i, 5 + i*20));   // 5 tot 225 dagen geleden
/* 60 min: hartslag 140 → 150 bij gelijk tempo 3 m/s (drift), vermogen 200 W */
const N = 3600, stream = {time:{data:Array.from({length:N}, (_, i) => i)}, heartrate:{data:Array.from({length:N}, (_, i) => 140 + Math.round(10*i/N))},
  velocity_smooth:{data:Array(N).fill(3)}, watts:{data:Array(N).fill(200)}, moving:{data:Array(N).fill(true)}};
const detail = id => ({id, max_heartrate: 171.4, average_cadence: 86, device_watts: true, average_watts: 205, weighted_average_watts: 214, suffer_score: 77, calories: 700, workout_type: id === 7001 ? 1 : 0,
  splits_metric: [{distance:1000, moving_time:300, average_heartrate:140, elevation_difference:3}, {distance:1000, moving_time:295, average_heartrate:142}],
  best_efforts: [{name:'1K', elapsed_time:250, distance:1000}, {name:'5K', elapsed_time:1400, distance:5000}],
  laps: [{distance:5000, elapsed_time:1500, moving_time:1500, average_heartrate:141}, {distance:5000, elapsed_time:1450, moving_time:1450, average_heartrate:149}]});
global.UrlFetchApp = {fetch: u => { const path = u.split('/api/v3/')[1]; log.push(path);
  const body = path.startsWith('athlete/activities') ? list : /\/streams/.test(path) ? stream : /\/laps/.test(path) ? [] : detail(Number(path.split('/')[1]));
  return {getResponseCode: () => 200, getContentText: () => JSON.stringify(body)}; }};
eval(fs.readFileSync(process.argv[2], 'utf8') + ';global.doPost = doPost; global.installStravaEngine = installStravaEngine; global.stravaEngine = stravaEngine; global.r8Derive_ = r8Derive_;');
const J = r => JSON.parse(r.t), R = {}, get = q => J(doPost({parameter:{}, postData:{contents: JSON.stringify({k:'a', get:q})}}));
/* basis in de Sheet zoals na R5: 12 activiteiten zonder details */
P.STRAVA_FROM = day(400); const T0 = stravaTab_(); list.forEach(a => stravaPut_(T0, stravaMap_(a)));
installStravaEngine(); R.first = [log.length, trig.length];
for(let i = 0; i < 6; i++) stravaEngine();
const rows = tabs.strava.rows.slice(1).map(r => JSON.parse(r[1]));
R.det = rows.filter(o => o.det).length; R.str = rows.filter(o => o.str).length; R.dv = rows.filter(o => o.dv).length;
R.recent = rows.filter(o => o.date >= day(90)).length; R.dvOld = rows.filter(o => o.dv && o.date < day(90)).length;
const o = rows.find(x => x.id === '7001'); R.o = [o.mx, o.cad, o.w, o.wn, o.re, o.kcal, o.race, o.spl.length, o.be.length, o.laps.length, o.dec, o.dv.ef, Object.keys(o.dv.hz).length];
R.raw = tabs.strava.rows.some(r => /velocity|"time"|heartrate"/.test(r[1]));
R.calls = log.length; R.use = JSON.parse(P.STRAVA_USE).n;
/* nieuwe activiteit via de app (na afvinken): hooguit 4 verzoeken */
list = [act(99, 0)].concat(list); log = []; const pr = get('strava=1&days=10'); R.newCalls = log.length; R.newAct = pr.acts.find(x => x.id === '7099');
R.newOk = !!(R.newAct && R.newAct.det && R.newAct.str && R.newAct.dv);
const h = get('strava_hist=1&since=0'); R.r8 = h.r8; R.ping = get('ping=1').r8;
/* dagbudget: bij 200 verzoeken doet de motor niets meer */
P.STRAVA_USE = JSON.stringify({day: day(0), n: 200}); list = [act(98, 1)].concat(list); stravaTab_(); const T1 = stravaTab_(); stravaPut_(T1, stravaMap_(act(98, 1))); log = []; stravaEngine(); R.capped = log.length;
R.short = r8Derive_({time:{data:[0,1,2]}}, 'Run');
R.p20 = [o.dv.p20, o.dv.h20, o.strv];
/* v4.71.0: oude verrijking (zonder strv) wordt één keer opnieuw gerekend, zonder details opnieuw op te halen */
P.STRAVA_USE = JSON.stringify({day: day(0), n: 0}); const T2 = stravaTab_(); const old = Object.assign({}, T2.have['7001'].o); delete old.strv; delete old.dv.p20; stravaPut_(T2, old);
log = []; stravaEngine(); const re = stravaTab_().have['7001'].o; R.redo = [re.dv.p20, re.strv, log.filter(x => x === 'activities/7001').length, log.filter(x => x.startsWith('activities/7001/streams')).length];
console.log(JSON.stringify(R));
"""
    try:
        with tempfile.TemporaryDirectory() as td:
            tf = pathlib.Path(td)/"r8.js"; tf.write_text(r8_test)
            rr = subprocess.run(["node", str(tf), str(cur/"sync"/"Code.gs")], capture_output=True, text=True, timeout=30)
        B = json.loads(rr.stdout.strip().splitlines()[-1])
        ok(B["first"][0] <= 6 and B["first"][1] == 1, f"script R8: eerste ronde hooguit 6 verzoeken, taak gepland ({B['first']})")
        ok(B["det"] == 12 and B["str"] == B["recent"] and B["dv"] == B["recent"] and B["dvOld"] == 0, f"script R8: details voor alles, streams alleen laatste 90 dagen ({B})")
        ok(B["o"][:7] == [171, 172, 205, 214, 77, 700, True] and B["o"][7:10] == [2, 2, 2] and 2.5 <= B["o"][10] <= 3.1 and B["o"][12] >= 2, f"script R8: details en afgeleide waarden (cadans ×2 bij lopen, wedstrijd uit workout_type, drift) ({B['o']})")
        ok(not B["raw"], "script R8: geen ruwe streams in de Sheet")
        ok(B["newCalls"] <= 4 and B["newOk"], f"script R8: nieuwe activiteit kost hooguit 4 verzoeken ({B['newCalls']})")
        ok(B["r8"]["det"] == B["r8"]["all"] and B["r8"]["use"] > 0 and B["r8"]["max"] == 200 and B["ping"] == 1, f"script R8: voortgang en verbruik voor de app ({B['r8']})")
        ok(B["capped"] == 0 and B["short"] is None, f"script R8: stopt bij het dagbudget; te korte streams geven niets ({B['capped']})")
        ok(B["p20"][0] == 200 and 146 <= B["p20"][1] <= 150 and B["p20"][2] == 2, f"script R8b: beste 20 minuten vermogen en hartslag ({B['p20']})")
        ok(B["redo"] == [200, 2, 0, 1], f"script R8b: oude verrijking één keer opnieuw gerekend, zonder details opnieuw te halen ({B['redo']})")
    except Exception as e: ok(False, f"script-test R8: {e} {locals().get('rr') and rr.stderr[:600]}")
    # S1 (v4.62): geen zorgcontext of gemeten hartslag in coachteksten van plan.json (openbare repo)
    def texts(o, key=""):
        if isinstance(o, dict):
            for k, v in o.items():
                if k not in ("g", "lbl", "c", "id"): yield from texts(v, k)
        elif isinstance(o, list):
            for v in o: yield from texts(v, key)
        elif isinstance(o, str): yield o
    MED = re.compile(r"huisarts|fysio|\barts\b|diagnose|blessure|\bziek|medicat|medicijn|klacht|(?<!spier)pijn|rugpijn|onderrug|\bje rug\b|\brug(?: rustig|:)", re.I)
    HRV = re.compile(r"\b(?:gem\.?\s*HF|HF\s*gem\.?|HF)\s+\d{2,3}\b|hartslag\s+\d{2,3}\b|readiness\s+\d|HRV\s+\d", re.I)
    hits = [t[:60] for w in plan["weeks"] for t in texts(w) if MED.search(t) or HRV.search(t)]
    hits += [t[:60] for t in texts(plan.get("routines", {})) if re.search(r"huisarts|\barts\b", t, re.I)]
    ok(not hits, f"plan.json zonder zorgcontext of gemeten hartslag in coachteksten (openbare repo; zie ONDERHOUD regel 7) {hits[:3]}")
    ids = [s["id"] for w in plan["weeks"] for d in w["days"] for s in d["s"]]
    ok(len(ids) == len(set(ids)), "sessie-id's uniek")
    ok(all(re.fullmatch(r"\d{4}-\d{2}-\d{2}-[a-z]", i) for i in ids), "sessie-id's hebben formaat datum-letter")
    ok(all(s["id"].startswith(d["date"]) for w in plan["weeks"] for d in w["days"] for s in d["s"]), "sessie-id hoort bij zijn dag")
    used = {e["c"] for w in plan["weeks"] for d in w["days"] for s in d["s"] for e in s.get("ex", [])} | {c for w in plan["weeks"] for d in w["days"] for s in d["s"] for b in s.get("bl", []) for c in b["opts"]}
    alts = {a for v in plan["exercises"].values() for a in v.get("alt", [])}
    ok((used | alts) <= set(plan["exercises"]), f"alle gebruikte oefening- en alternatiefcodes bestaan {sorted((used|alts) - set(plan['exercises']))}")
    starts = [w["start"] for w in plan["weeks"]]
    ok(starts == sorted(starts) and len(starts) == len(set(starts)), "weken uniek en op volgorde")
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import plan_schema   # R3b punt 7
    perr, pwarn = plan_schema.check(plan)
    for x in pwarn: print("  ! " + x + " (waarschuwing, blokkeert niets)")
    ok(not perr, f"planschema: types, weken, dagen en grenzen kloppen {perr[:3]}")
    bad = json.loads(json.dumps(plan)); bad["weeks"][0]["days"][0]["s"][0]["t"] = "wandel"; bad["weeks"][0]["days"][0]["s"][0]["tgt"] = {"hr": {"doel": [171, 165]}}
    bad["weeks"].append({"id": "2099-W01", "start": "2098-12-29", "status": "definitief", "days": []}); bad["weeks"].append({"id": "2099-W02", "start": "2099-01-05", "status": "concept", "days": []})
    be, bw = plan_schema.check(bad, today=__import__("datetime").date(2099, 1, 1))
    ok(len(be) == 3 and any("wandel" in x for x in be) and any("doel" in x for x in be) and any("zonder dagen" in x for x in be) and len(bw) == 1,
       f"planschema vangt type, grens en lege definitieve week; lege conceptweek alleen een waarschuwing ({be}, {bw})")
    pplan = json.loads((prev/"plan.json").read_text())
    gone = set(pplan["exercises"]) - set(plan["exercises"])
    ok(not gone, f"geen oefeningcodes verdwenen {sorted(gone)}")
    pids = {s["id"]: d["date"] for w in pplan["weeks"] for d in w["days"] for s in d["s"]}
    cids = {s["id"]: d["date"] for w in plan["weeks"] for d in w["days"] for s in d["s"]}
    ok(all(cids.get(k, v) == v for k, v in pids.items()), "bestaande sessie-id's niet naar andere datum verhuisd")
    phtml = extract_js((prev/"index.html").read_text(), prev); html = extract_js(html, cur)
    key = lambda h: re.search(r"const KEY = '([^']+)'", h).group(1)
    ok(key(html) == key(phtml), f"opslagsleutel ongewijzigd ({key(html)})")
    qs = lambda h: re.search(r"const QSETS = \{(.*?)\n\};", h, re.S).group(1)
    pq = re.findall(r"\n  (\d+): \[(.*?)\n  \]", qs(phtml), re.S); cq = dict(re.findall(r"\n  (\d+): \[(.*?)\n  \]", qs(html), re.S))
    ok(all(cq.get(v) == body for v, body in pq), "bestaande check-in-vragensets ongewijzigd")
    av = re.search(r"const APP_VERSION = '([^']+)'", html).group(1); vs = set(re.findall(r'(?:src|href)="(?:js|css)/[^"?]+\?v=([^"]+)"', (cur/"index.html").read_text()))
    ok(vs == {av}, f"scripts en css in index.html hebben ?v={av} (nieuwe versie = nieuwe adressen) {sorted(vs)}")
    cache = lambda d: re.search(r"const CACHE = '([^']+)'", (d/"sw.js").read_text()).group(1)
    appfiles = lambda d: {str(p.relative_to(d)): p.read_bytes() for p in list(d.glob("*.html")) + list(d.glob("js/*.js")) + list(d.glob("css/*.css")) + [d/"plan.json", d/"manifest.webmanifest"] if p.exists()}
    if cur != prev and appfiles(cur) != appfiles(prev): ok(cache(cur) != cache(prev), f"cachenummer opgehoogd ({cache(prev)} → {cache(cur)})")
    for f in ["manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "ONDERHOUD.md", "splash-1179x2556.png", "splash-1290x2796.png", "splash-1170x2532.png", "splash-1125x2436.png"]:
        ok((cur/f).exists(), f"{f} aanwezig")

# ---------- server met wisselbare map ----------
def synth_strava():
    """R3 (26 december 2026): synthetische trainingslog voor de tests. Verzonnen getallen en namen, geen echte data.
    - basis jan t/m okt: di 8 km, zo 10 km; sprongen op 7 mrt, 31 mei, 2 jul en 31 okt
    - rond 40 km in W44 en W45 (vóór het plan), W46 en W47 t/m vandaag (17 nov) volgens plan, daarna lange duur en drempel 18 dec"""
    import datetime as dt
    acts = []; n = [0]
    def act(date, km, pace, name="Testloop", sport="Run", laps=None, race=None, hm=40, sec=None):
        n[0] += 1; a = {"id": f"syn{n[0]}", "date": date, "t": "08:00", "name": name, "sport": sport, "km": km, "sec": sec or round(km*pace), "hm": hm}
        if laps: a["laps"] = laps; a["sec"] = sum(l["sec"] for l in laps)
        if race: a["race"] = 1
        acts.append(a)
    d = dt.date(2026, 1, 1)
    while d <= dt.date(2026, 10, 25):
        if d.weekday() == 1: act(d.isoformat(), 8, 330)
        if d.weekday() == 6: act(d.isoformat(), 10, 335)
        d += dt.timedelta(days=1)
    act("2026-03-07", 15, 300, "Testwedstrijd heuvel", race=1, hm=420); act("2026-05-31", 21.1, 305, "Testwedstrijd halve", race=1)
    act("2026-07-02", 12, 310, "Testloop lang"); act("2026-06-12", 5, 300, "Testwedstrijd 5 km", race=1)
    for date, km in (("2026-10-27", 8), ("2026-10-29", 9), ("2026-10-31", 14), ("2026-11-01", 10), ("2026-11-03", 8), ("2026-11-07", 7), ("2026-11-08", 16)): act(date, km, 330)
    act("2026-11-05", 9, 345, "Benen loslopen")
    laps = [{"m": 1000, "sec": 340}, {"m": 1000, "sec": 335}] + [x for _ in range(5) for x in ({"m": 1000, "sec": 278}, {"m": 400, "sec": 156})] + [{"m": 1010, "sec": 345}]
    act("2026-11-10", 10.01, 0, "Testloop intervallen", laps=laps)
    act("2026-11-12", 7.5, 320); act("2026-11-14", 4.5, 340); act("2026-11-15", 15, 285, "Testwedstrijd 15 km", race=1)
    act("2026-11-16", 2.7, 345); act("2026-11-17", 0, 0, "Testkracht", sport="WeightTraining", hm=0, sec=3600)
    act("2026-11-21", 21, 335, "Testloop lange duur"); act("2026-11-28", 23.5, 360, "Testwedstrijd trail", race=1, hm=600)
    act("2026-12-05", 18, 335); act("2026-12-12", 21, 335, "Testloop lange duur")
    drempel = [{"m": 1000, "sec": 345}, {"m": 1000, "sec": 340}] + [x for _ in range(3) for x in ({"m": 1000, "sec": 277}, {"m": 1000, "sec": 279}, {"m": 400, "sec": 150})] + [{"m": 1000, "sec": 350}, {"m": 1000, "sec": 355}]
    act("2026-12-18", 11, 0, "Testloop drempel", laps=drempel)
    best = [{"dist": "1 km", "sec": 205, "date": "2026-06-12"}, {"dist": "5 km", "sec": 1275, "date": "2026-06-12"}]
    return {"updated": "2026-12-23", "source": "synthetisch", "activities": acts, "best": best}
SYNTH_STRAVA = json.dumps(synth_strava())

class Srv:
    def __init__(self):
        self.dir = None; srv = self
        class H(SimpleHTTPRequestHandler):
            def __init__(s, *a, **k): super().__init__(*a, directory=str(srv.dir), **k)
            def log_message(s, *a): pass
            def do_GET(s):
                if s.path.split("?")[0] == "/strava.json" and not (srv.dir/"strava.json").exists():
                    body = SYNTH_STRAVA.encode(); s.send_response(200); s.send_header("Content-Type", "application/json"); s.send_header("Content-Length", str(len(body))); s.end_headers(); s.wfile.write(body); return
                return super().do_GET()
            def end_headers(s): s.send_header("Cache-Control", "no-store"); super().end_headers()
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), H)
        self.port = self.httpd.server_address[1]
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()
    @property
    def url(self): return f"http://127.0.0.1:{self.port}/"

def exfor_rest(pg, c): return pg.evaluate(f"(sessEx(sessById(ui.sid).s).find(x => cOf(ui.sid, x)==='{c}')||{{}}).rest || 0")
def store(pg): return json.loads(pg.evaluate("localStorage.getItem('yorick-coach')") or "{}")
def tab(pg, t):
    if pg.locator(f'#tabs [data-tab="{t}"]').count(): pg.click(f'#tabs [data-tab="{t}"]')
    else: pg.evaluate(f"go(() => {{ ui.tab = '{t}'; if('{t}'==='log' && !ui.sid) ui.sid = null; }})")
def logrow(pg, sid, code, kg=None, reps=None, k=0):
    key = f"{sid}|{code}|{k}"
    if kg is not None: pg.fill(f'[data-rkg="{key}"]', str(kg))
    if reps is not None: pg.fill(f'[data-rreps="{key}"]', str(reps))
    pg.click(f'[data-rset="{code}"][data-k="{k}"]')
def focus(pg, c):
    """Oefening in de logger openklappen (focusmodus vanaf v2.3)."""
    if pg.locator(f'[data-exfocus="{c}"]').count(): pg.click(f'[data-exfocus="{c}"]')
def ensure_open(pg, sid):
    """Kaart uitklappen als de invulvelden ingeklapt zijn (vanaf v2.1)."""
    if pg.locator(f'[data-min="{sid}"]').count() == 0 and pg.locator(f'[data-open="{sid}"]').count():
        pg.click(f'[data-open="{sid}"]')

def fill_prev(pg):
    """Invullen met de VORIGE versie. Alleen stabiele selectors (bestaan sinds v1)."""
    tab(pg, "week"); pg.wait_for_selector(".sess, .v6row")   # v4.32+: nieuw ontwerp standaard (.v6row)
    pg.click('[data-done="2026-11-17-a"]'); ensure_open(pg, "2026-11-17-a")
    pg.fill('[data-min="2026-11-17-a"]', "50"); pg.press('[data-min="2026-11-17-a"]', "Tab")
    pg.fill('[data-note="2026-11-17-a"]', "test-notitie"); pg.press('[data-note="2026-11-17-a"]', "Tab")
    openlog(pg, "2026-11-17-b"); pg.wait_for_selector("[data-exfocus], [data-kg], [data-rkg]"); focus(pg, "SQ")
    if pg.locator('[data-rkg]').count() or pg.locator('[data-rset]').count():   # v4.1+: setrijen
        pg.wait_for_selector('[data-rkg="2026-11-17-b|SQ|0"]')
        for r in ("6", "6", "5"): logrow(pg, "2026-11-17-b", "SQ", kg="60", reps=r)
    else:
        pg.wait_for_selector('[data-kg="SQ"]'); pg.fill('[data-kg="SQ"]', "60"); pg.dispatch_event('[data-kg="SQ"]', "change")
        for r in ("6", "6", "5"): pg.click(f'[data-rep="SQ"][data-r="{r}"]')
    ok(pg.is_visible("#timer.show"), "rusttimer start automatisch na set (vorige versie)")
    tab(pg, "week"); ensure_open(pg, "2026-11-17-a"); pg.click('[data-cardio="2026-11-17-a"]')
    pg.fill("#c_km", "10"); pg.fill("#c_time", "50:00"); pg.fill("#c_hr", "150"); pg.click('[data-rpe="3"]'); pg.click("#c_save")
    tab(pg, "check"); pg.click('[data-ck="cijfer"][data-cv="7"]')
    if pg.locator('[data-ct="pijn"]').count(): pg.fill('[data-ct="pijn"]', "kuit links 2/10"); pg.dispatch_event('[data-ct="pijn"]', "change")
    pg.click('[data-ck="richting"][data-cvs="Zo laten"]')
    tab(pg, "meer"); pg.fill("#s_ftp", "228"); pg.click("#s_save")

def check_upgrade(pg, before):
    after = store(pg)
    ok(len([s for s in after["sets"] if not s.get("del")]) == 3, "3 sets bewaard na update")
    ok(len(after["cardio"]) == 1 and after["cardio"][0]["km"] == 10, "duursessie bewaard")
    ok(after["done"].get("2026-11-17-a", {}).get("note") == "test-notitie", "notitie bewaard")
    ok(any(after["checkins"].get(w, {}).get("a", {}).get("cijfer") == 7 for w in ("2026-W46", "2026-W47")), "check-in bewaard (oude vragenset)")
    ok(after["settings"]["ftp"] == 228, "instelling bewaard")
    ok(all(k in after for k in before), "geen velden verloren na migratie")

def to_prep(pg):
    """Nieuw ontwerp: een afgeronde sessie opent bij Evalueren; voor de voorbereidingschecks naar stap 1."""
    pg.wait_for_selector("#brief, #v6sess")
    if pg.locator("#v6sess").count() and pg.locator("#brief").count() == 0: pg.click('.v6jr [data-sstep=""]')
    pg.wait_for_selector("#brief")

def judge_tests(pg):
    """v4.64 (R1): rekentests van het beoordelingsmodel. Synthetische sessies en activiteiten; raakt geen opgeslagen data."""
    r = pg.evaluate("""(() => { const out = {}, C = (...ss) => combine(ss.map(x => crit('c', '', '', x)));
      out.comb = [C('ja','ja'), C('ja','onbekend'), C('nee','onbekend'), C('ja','nee'), C('nee','nee'), C('info'), C('deels','onbekend')].join(',');
      const easy = {t:'run', title:'Easy 7 km', km:7, detail:''};
      out.easyNoHr = combine(sessCrits(easy, {km:7, sec:2520}));
      out.easyBadHr = combine(sessCrits(easy, {km:7, sec:2520, hr:240}));
      out.easyHard = combine(sessCrits(easy, {km:7, sec:2520, hr:easyHr()+12}));
      out.easyOk = combine(sessCrits(easy, {km:7, sec:2520, hr:easyHr()-10}));
      const iv = {t:'run', title:'4 × 1 km', tgt:{pace:[305,315]}}, laps = p => [].concat(...[1,2,3,4].map(() => [{m:1000, sec:p}, {m:200, sec:120}]));
      out.ivSlow = combine(sessCrits(iv, {km:4.8, sec:1800, laps:laps(328)}));
      out.ivVerySlow = combine(sessCrits(iv, {km:4.8, sec:1800, laps:laps(336)}));
      out.ivOk = combine(sessCrits(iv, {km:4.8, sec:1800, laps:laps(310)}));
      out.bikeSpike = combine(sessCrits({t:'bike', title:'Duur', min:60, detail:'180–200 W'}, {sec:3600, w:4000}));
      out.actLine = actLine({km:5, sec:1500, sport:'Run', hr:240, w:4000});
      const keep = S.done, it = (id, d, extra) => ({s:Object.assign({id, t:'run', title:'Easy 5 km', km:5}, extra||{}), date:d});
      S.done = {a:{skip:'Ziek'}, b:{inst:{w:'fietsen', min:40}}, c:{alt:'Easy 30–40 min', d:true}, d:{d:true}, g:{alt:'KICKR 45 min'}};
      out.st = [sessStatus(it('a','2000-01-03')), sessStatus(it('b','2000-01-03')), sessStatus(it('c','2000-01-03')), sessStatus(it('d','2000-01-03')),
        sessStatus(it('e','2000-01-03')), sessStatus(it('f','2999-01-03')), sessStatus(it('h','2000-01-03'), {km:3, sec:1100}), sessStatus(it('g','2000-01-03')),
        sessStatus(it('r','2000-01-03', {t:'rest'}))].map(x => x ? x.k : 'null').join(',');
      const Jc = judgeSess(it('c','2000-01-03'), {km:3.2, sec:1300});
      out.adj = [Jc.exec.k, Jc.orig, !!Jc.adj, /Oorspronkelijk doel/.test(verdictHtml(Jc))].join(',');
      const Jg = judgeSess(it('e','2000-01-03')); out.missNoGoal = Jg.orig === null && !/bereikt/.test(verdictHtml(Jg));
      S.done.k = {d:true, min:'42'}; const Jk = judgeSess({s:{id:'k', t:'run', title:'5 × 6 min @ drempel', min:65, tgt:{pace:[262,268]}}, date:'2000-01-03'});
      out.tickNoData = Jk.orig;
      S.done = keep;
      out.reviews = PLAN.weeks.filter(w => w.start <= today()).map(w => weekReview(w.start)).filter(Boolean).map(R => [('score' in R), R.head, R.plus.length, R.minus.length]);
      return out; })()""")
    ok(r["comb"] == "ja,onbekend,nee,deels,nee,info,deels", f"oordeel: combineren nooit positief op halve data ({r['comb']})")
    ok(r["easyNoHr"] == "onbekend" and r["easyBadHr"] == "onbekend", f"rustige run zonder (geldige) hartslag: onvoldoende gegevens ({r['easyNoHr']}, {r['easyBadHr']})")
    ok(r["easyHard"] in ("deels", "nee") and r["easyOk"] == "ja", f"rustige run: te hoge hartslag niet bereikt, binnen grens wel ({r['easyHard']}, {r['easyOk']})")
    ok(r["ivSlow"] in ("deels", "nee") and r["ivVerySlow"] != "ja" and r["ivOk"] == "ja", f"herhalingen te langzaam nooit bereikt ({r['ivSlow']}, {r['ivVerySlow']}, {r['ivOk']})")
    ok(r["bikeSpike"] == "onbekend", f"vermogen 4000 W telt als ontbrekend ({r['bikeSpike']})")
    ok("240" not in r["actLine"] and "4000" not in r["actLine"], f"onmogelijke hartslag en vermogen niet getoond ({r['actLine']})")
    ok(r["st"] == "overgeslagen,aangepast,aangepast,volledig,onbekend,gepland,gedeeltelijk,onbekend,null", f"statussen: overgeslagen en onbekend apart van gemist, R3b ({r['st']})")
    ok(r["adj"].startswith("aangepast,") and r["adj"].endswith(",true,true") and not r["adj"].split(",")[1] == "ja", f"bewust aangepast is niet hetzelfde als het oorspronkelijke doel bereikt ({r['adj']})")
    ok(r["missNoGoal"], "gemiste sessie krijgt geen doeloordeel")
    ok(r["tickNoData"] in ("onbekend", "nee", "deels"), f"afgevinkt zonder meting: doel niet als bereikt of 'geen doel' ({r['tickNoData']})")
    ok(all(not x[0] for x in r["reviews"]) and all(x[1] != "Geen aandachtspunten" or x[2] > 0 for x in r["reviews"]), f"weekevaluatie zonder app-cijfer, geen positieve kop zonder pluspunten ({len(r['reviews'])} weken)")

def dash_tests(pg):
    """v4.66 (R3): Coach in één blik en Performance Compass. Getallen uit dezelfde bronnen als de rest van de app."""
    pg.evaluate("go(() => { ui.tab = 'coach'; ui.gdim = null; })"); pg.wait_for_timeout(150)
    has = pg.evaluate("!!document.getElementById('v6dash')")
    if not has:
        ok(pg.evaluate("!weekByStart(mondayOf(today())) || !weekToDate(mondayOf(today()), today()).sess[2]"), "coach: geen dashboard als deze week geen plan heeft"); return
    ok(pg.locator("#v6dash .kpi").count() == 4 and pg.locator("#v6good, #v6att, #v6left").count() == 3, "coach: vier kerncijfers en drie lijsten (gaat goed, aandacht, nog te doen)")
    ok(pg.locator(".kompas .needle").count() == 9 and pg.locator(".kompas image").count() == 1, "kompas: negen naalden rond het YW-monogram")
    ok(pg.evaluate("(() => { const a = document.getElementById('v6dash'), b = document.getElementById('v6advt'); return !!a && !!b && !!(a.compareDocumentPosition(b) & 4); })()"), "coach: het dashboard staat boven het advies van vandaag")
    r = pg.evaluate("""(() => { const t = today(), mon = mondayOf(t), N = weekToDate(mon, t), w = weekByStart(mon);
      const km = actsIn(mon, t).filter(x => RUNS.includes(x.sport)).reduce((p, x) => p + (x.km||0), 0) + manualUnlinked(mon, t, matchWeek(w)).filter(c => ['run','trail'].includes(c.sport)).reduce((p, c) => p + (c.km||0), 0);
      const ev = weekEval(mon, t), q = ev.dims.find(d => d.k === 'kwaliteit');
      const its = weekItems(w).filter(it => it.date <= t && isQuality(it.s)).map(it => judgeSess(it, matchWeek(w).by[it.s.id])).filter(J => J && J.orig && J.orig !== 'info').map(J => J.orig);
      const exp = its.length ? {ja:'goed', deels:'let op', nee:'afwijking', onbekend:'onbekend'}[combine(its.map(s => crit('', '', '', s)))] : null;
      return [Math.abs(N.km[0] - km) < 0.01, N.sess[0] <= N.sess[1] && N.sess[1] <= N.sess[2], exp === null || q.state === exp, q.state, exp, ev.dims.length]; })()""")
    ok(r[0] and r[1] and r[2] and r[5] == 9, f"dashboard: km uit gemeten activiteiten, sessies kloppen, kwaliteit gelijk aan het sessierapport ({r})")
    pg.click('.kompas .needle[data-dim="herstel"] path'); pg.wait_for_timeout(200)
    ok(pg.locator("#v6dims[open]").count() == 1 and pg.locator("#dim-herstel.hl").count() == 1, "kompas: tik op een naald opent de onderbouwing van die dimensie")
    pg.locator("#v6att button, #v6good button").first.click(); pg.wait_for_timeout(200)
    ok(pg.locator("#v6dims[open] .dimrow.hl").count() == 1, "lijstregel opent dezelfde onderbouwing")
    r = pg.evaluate("""(() => { const keep = [S.done, STRAVA.activities, S.cardio, S.daily, S.sets]; S.done = {}; STRAVA.activities = []; S.cardio = []; S.daily = {}; S.sets = [];
      const mon = PLAN.weeks.find(w => w.days.length && addDays(w.start, 6) < today()).start, ev = weekEval(mon, addDays(mon, 6));
      [S.done, STRAVA.activities, S.cardio, S.daily, S.sets] = keep; return [ev.verdict, ev.dims.filter(d => d.crit && d.state === 'goed').map(d => d.k)]; })()""")
    ok(r[0] != "Op koers" and not r[1], f"lege week: nooit op koers, geen dimensie op plan zonder gegevens ({r})")
    pg.evaluate("go(() => { ui.tab = 'vandaag'; ui.gdim = null; })")

def r4_tests(pg):
    """v4.66.3 (R4): koppelingen tonen laatst gelukt en laatste fout; Strava 429 wacht; geen stille fouten."""
    r = pg.evaluate("""(async () => { const keepS = JSON.stringify(S.settings), keepG = sheetGet, out = {};
      Object.assign(S.settings, {sheetUrl:'https://example.invalid/exec', strava:true, oura:true, stravaRetryAt:0, stravaErr:'', ouraErr:''}); sessionStorage.clear();
      sheetGet = async () => ({connected:true, error:'Strava: te veel verzoeken (429)', acts:[], retry:900});
      await stravaPull(true); out.wait = linkInfo('strava').wait > Date.now() + 800e3; out.bad = linkInfo('strava').bad;
      let calls = 0; sheetGet = async () => { calls++; return {acts:[]}; }; out.again = (await stravaPull(true)).wait > 0 && calls === 0;
      clearTimeout(stravaRetryT); stravaRetryT = null;
      sheetGet = async () => ({connected:true, days:[{day:addDays(today(), -4), rd:70}], status:{ok:1, err:'Oura token 401: bad', errTs:2}});
      await ouraPull(true); out.oura = S.settings.ouraErr; out.ouraBad = linkInfo('oura').bad;
      sheetGet = async () => { throw new Error('net'); }; sessionStorage.clear(); await ouraPull(true); out.net = S.settings.ouraErr;
      sheetGet = async () => ({connected:true, days:[{day:addDays(today(), -4), rd:70}], status:{ok:3}}); sessionStorage.clear(); await ouraPull(true);
      out.okClear = !S.settings.ouraErr && linkInfo('oura').last > 0; out.stale = linkInfo('oura').stale;
      S.settings.ouraErr = 'Oura: token 401'; S.settings.ouraErrTs = Date.now() + 5;
      go(() => { ui.tab = 'meer'; }); await new Promise(r => setTimeout(r, 120));
      out.shown = !!document.querySelector('[data-lk="oura"] [data-lkerr="1"]') && document.querySelector('[data-lk="oura"]').textContent.includes('token 401');
      out.strShown = !!document.querySelector('[data-lk="strava"]') && document.querySelector('[data-lk="strava"]').textContent.includes('nieuwe poging');
      sheetGet = keepG; S.settings = JSON.parse(keepS); save(); go(() => { ui.tab = 'vandaag'; }); return out; })()""")
    ok(r["wait"] and r["bad"] and r["again"], f"R4: Strava 429 → wachttijd, fout zichtbaar, geen nieuw verzoek voor die tijd ({r})")
    ok("401" in r["oura"] and r["ouraBad"] and "niet bereikbaar" in r["net"], f"R4: Oura-fout van het script en een onbereikbaar script worden niet stil ingeslikt ({r})")
    ok(r["okClear"] and r["stale"], f"R4: geslaagde ronde wist de fout; oude Oura-dag geeft een melding ({r})")
    ok(r["shown"] and r["strShown"], f"R4: Meer toont laatste fout en wachttijd per koppeling ({r})")

def r5_tests(pg):
    """v4.66.4 (R5): geschiedenis uit het script, lokaal bewaard, samengevoegd; synthetische data."""
    r = pg.evaluate("""(async () => { const keepS = JSON.stringify(S.settings), keepG = sheetGet, keepP = sheetProbe, keepA = STRAVA.activities.slice(), keepH = localStorage.getItem(STRAVA_HIST), out = {};
      Object.assign(S.settings, {sheetUrl:'https://example.invalid/exec', strava:true, sheetHist:false, histSince:0, histTry:0, histErr:''});
      sheetProbe = async () => ({v:4, post:1}); await histPull(true); out.old = S.settings.histErr;
      sheetProbe = async () => ({v:4, post:1, hist:1}); let asked = [];
      const syn = [1, 2, 3].map(i => ({id:'t'+i, date:'2024-02-0'+i, t:'07:00', sport:'Run', name:'synthetisch '+i, sec:1800, km:5}));
      sheetGet = async q => { asked.push(q); return {acts: q.includes('since=0') ? syn : [{id:'t4', date:'2024-02-04', sport:'Run', sec:1200, km:3}], bf:{from:'2024-01-01', done:true, lapsLeft:2, n:4}, status:{ok:1}, ts:12345}; };
      S.settings.histTry = 0; await histPull(true); S.settings.histTry = 0; await histPull(true);
      out.asked = asked; out.stored = histLoad().map(a => a.id).join(','); out.merged = ['t1','t4'].every(id => STRAVA.activities.some(a => a.id === id));
      out.bf = S.settings.stravaBf; out.err = S.settings.histErr;
      go(() => { ui.tab = 'meer'; }); await new Promise(r => setTimeout(r, 120)); out.meer = (document.querySelector('[data-lk="hist"]')||{}).textContent || '';
      sheetGet = keepG; sheetProbe = keepP; STRAVA.activities = keepA; if(keepH == null) localStorage.removeItem(STRAVA_HIST); else localStorage.setItem(STRAVA_HIST, keepH);
      S.settings = JSON.parse(keepS); save(); go(() => { ui.tab = 'vandaag'; }); return out; })()""")
    ok("nieuwe script" in r["old"], f"R5: oud script → duidelijke melding, geen hele Sheet ophalen ({r['old']})")
    ok(r["asked"] == ["strava_hist=1&since=0", "strava_hist=1&since=12345"] and r["stored"] == "t1,t2,t3,t4" and r["merged"] and not r["err"], f"R5: eerst alles, daarna alleen nieuw; lokaal bewaard en samengevoegd ({r})")
    ok("Geschiedenis vanaf" in r["meer"] and "4 activiteiten" in r["meer"] and "ronden nog 2" in r["meer"], f"R5: Meer toont de stand van de geschiedenis ({r['meer']})")

def r6_tests(pg):
    """v4.66.5 (R6): één bron per drempel; conflict zichtbaar; nooit automatisch overnemen."""
    r = pg.evaluate("""(async () => { const keepS = JSON.stringify(S.settings), keepT = JSON.stringify(S.thr||{}), keepA = JSON.stringify(PLAN.athlete), keepQ = S.queue.length, out = {};
      S.thr = {}; Object.assign(S.settings, {ftp:250, lthr:null, tpace:null, easyHr:null, maxHr:null}); Object.assign(PLAN.athlete, {ftp:230, lthr:170, tpace:270});
      const f = thrState('ftp'); out.ftp = [f.v, f.st, f.conflicts.map(c => c.v).join(',')];
      const l = thrState('lthr'); out.lthr = [l.v, l.st, l.conflicts.length, l.from.startsWith('trainingsschema')];
      out.max = thrState('maxHr').st; out.easy = [thrState('easyHr').v, thrState('easyHr').from];
      thrConfirm('ftp', 'test'); const f2 = thrState('ftp'); out.conf = [f2.st, f2.conf.m, S.queue.slice(-1)[0].kind];
      PLAN.athlete.ftp = 245; S.settings.ftp = 250; out.noAuto = [thrState('ftp').v, setting('ftp'), thrState('ftp').st];
      S.settings.ftp = 260; out.changed = thrState('ftp').st + '|' + thrState('ftp').conflicts.map(c => c.s.slice(0, 7)).join(',');
      go(() => { ui.tab = 'meer'; }); await new Promise(r => setTimeout(r, 120));
      out.rows = document.querySelectorAll('#thrcard [data-thr]').length; out.warn = document.querySelectorAll('#thrcard [data-thrc]').length;
      document.querySelector('#thrcard [data-throk="lthr"][data-m="wedstrijd"]').click(); await new Promise(r => setTimeout(r, 80));
      out.click = [S.thr.lthr && S.thr.lthr.v, S.thr.lthr && S.thr.lthr.m, S.settings.lthr, (document.querySelector('#thrcard [data-thr="lthr"]')||{}).dataset.st];
      S.queue.splice(keepQ); S.thr = JSON.parse(keepT); PLAN.athlete = Object.assign(PLAN.athlete, JSON.parse(keepA)); S.settings = JSON.parse(keepS); save(); go(() => { ui.tab = 'vandaag'; }); return out; })()""")
    ok(r["ftp"] == [250, "voorstel", "230"] and r["lthr"][:3] == [170, "voorstel", 0] and r["lthr"][3] and r["max"] == "ontbreekt" and r["easy"] == [145, "standaard van de app"], f"R6: per drempel waarde, bron en status; afwijkend schema is een conflict ({r})")
    ok(r["conf"] == ["bevestigd", "test", "thr"], f"R6: bevestigen met methode, gaat naar je Sheet ({r['conf']})")
    ok(r["noAuto"] == [250, 250, "bevestigd"] and r["changed"].startswith("voorstel|eerder"), f"R6: ander schema verandert niets; nieuwe waarde is weer niet bevestigd ({r})")
    ok(r["rows"] == 5 and r["warn"] >= 1 and r["click"] == [170, "wedstrijd", 170, "bevestigd"], f"R6: Meer toont vijf drempels, conflicten en bevestigen met één tik ({r})")

def r8_tests(pg):
    """v4.69.0 (R8): verrijkte Strava-waarden in de app; records terug; zones alleen met bevestigde LTHR."""
    r = pg.evaluate("""(() => { const keepA = STRAVA.activities, keepB = STRAVA.best, keepT = JSON.stringify(S.thr||{}), keepS = JSON.stringify(S.settings), out = {};
      STRAVA.activities = [{id:'r8a', date:'2026-11-12', sport:'Run', km:10, sec:3000, name:'Testloop'}]; STRAVA.best = [];
      mergeLive([{id:'r8a', date:'2026-11-12', sport:'Run', km:10, sec:3000, mx:181, cad:172, re:90, det:1, str:1, dec:4.2,
        be:[['1K', 231], ['5K', 1290], ['Half-Marathon', 6100]], dv:{hz:{'140':600, '150':1200, '160':600, '170':300, '175':300}, ef:1.2}}]);
      const a = STRAVA.activities[0]; out.merged = [a.mx, a.cad, a.re, a.dec, !!a.dv];
      out.best = beBest().map(b => b.dist+'='+b.sec).sort().join(',');
      out.line = actLine(a).includes('max HF 181') && actLine(a).includes('cadans 172');
      S.thr = {}; S.settings.lthr = 173; out.noZ = hrZones(a);
      thrConfirm('lthr', 'test', 173); const z = hrZones(a); out.z = z && z.z; out.tot = z && z.tot;
      S.settings.stravaR8 = {det:5, all:10, str:3, rec:4, use:12, max:200}; out.r8 = r8Line();
      STRAVA.activities = keepA; STRAVA.best = keepB; S.thr = JSON.parse(keepT); S.settings = JSON.parse(keepS); S.queue = S.queue.filter(q => q.kind !== 'thr'); save(); return out; })()""")
    ok(r["merged"] == [181, 172, 90, 4.2, True] and r["line"], f"R8: verrijkte waarden uit de Sheet komen in de app ({r['merged']})")
    ok(r["best"] == "1 km=231,21,1 km=6100,5 km=1290", f"R8: records per afstand uit Strava-beste prestaties ({r['best']})")
    ok(r["noZ"] is None and r["z"] == [600, 1200, 600, 300, 300] and r["tot"] == 3000, f"R8: tijd in zones alleen met bevestigde LTHR ({r['z']})")
    ok("5 van 10" in r["r8"] and "3 van 4" in r["r8"] and "12" in r["r8"], "R8: voortgang en verbruik in Meer")

def r8b_tests(pg):
    """v4.71.0 (R8b): zones per training, drempelvoorstellen uit de trend (alleen omhoog, nooit automatisch)."""
    r = pg.evaluate("""(async () => { const keepA = STRAVA.activities, keepT = JSON.stringify(S.thr||{}), keepS = JSON.stringify(S.settings), keepQ = S.queue.length, out = {};
      const t = today(), d = n => addDays(t, -n);
      const ride = (n, p20, sport) => ({id:'rb'+n+sport, date:d(n), sport: sport || 'Ride', km:40, sec:5400, dv:{p20}});
      const run = (n, h20) => ({id:'rr'+n, date:d(n), sport:'Run', km:10, sec:3000, dv:{h20, hz:{'150':1800}}});
      S.thr = {}; Object.assign(S.settings, {ftp:230, lthr:173, thrSkip:{}}); thrConfirm('ftp', 'schatting', 230); thrConfirm('lthr', 'test', 173);
      STRAVA.activities = [ride(3, 240)]; out.one = thrTrend('ftp').st;
      STRAVA.activities = [ride(3, 240), ride(10, 245)]; out.none = thrTrend('ftp').st;                     /* 228 en 233: niet > 3% */
      STRAVA.activities = [ride(3, 260), ride(10, 255), ride(60, 300), ride(5, 150), ride(4, 190, 'VirtualRide'), ride(9, 195, 'VirtualRide')];
      const f = thrTrend('ftp'); out.ftp = [f.st, f.v, f.n, f.ind && f.ind.v];                                /* 247, 242; oude rit telt niet; binnen 181 */
      STRAVA.activities = [ride(3, 150), ride(10, 140)]; out.down = thrTrend('ftp').st;                        /* lager: nooit een voorstel */
      STRAVA.activities = [run(2, 178), run(20, 180), run(30, 170), ride(3, 260), ride(10, 255)];
      const l = thrTrend('lthr'); out.lthr = [l.st, l.v]; out.props = thrProposals().map(p => p.k+'='+p.v).join(',');
      out.zon = zonesHtml(STRAVA.activities[0]).includes('Z3');
      out.why = [zonesHtml({sport:'Run', date:t}), zonesHtml({sport:'Run', date:t, det:1}), zonesHtml({sport:'Run', date:t, det:1, str:1}), zonesHtml({sport:'WeightTraining', date:t})].map(x => (x.match(/zones: ([^.]+)/)||[])[1] || x);
      S.thr.lthr = null; S.thr = {ftp:S.thr.ftp}; out.zoff = zonesHtml(STRAVA.activities[0]).includes('onvoldoende');
      thrConfirm('lthr', 'test', 173);
      out.auto = [setting('ftp'), setting('lthr')];
      go(() => { ui.tab = 'coach'; }); await new Promise(r => setTimeout(r, 150));
      out.card = document.querySelectorAll('[data-thrpropcard]').length;
      document.querySelector('[data-thrpropcard="ftp"] [data-thrskip]').click(); await new Promise(r => setTimeout(r, 80));
      out.skip = [document.querySelectorAll('[data-thrpropcard]').length, setting('ftp')];
      document.querySelector('[data-thrpropcard="lthr"] [data-thrprop]').click(); await new Promise(r => setTimeout(r, 80));
      out.take = [setting('lthr'), S.thr.lthr.m, thrState('lthr').st, document.querySelectorAll('[data-thrpropcard]').length];
      STRAVA.activities = keepA; S.thr = JSON.parse(keepT); S.settings = JSON.parse(keepS); S.queue.splice(keepQ); save(); go(() => { ui.tab = 'vandaag'; }); return out; })()""")
    ok(r["one"] == "onvoldoende" and r["none"] == "geen" and r["down"] == "geen", f"R8b: één rit is onvoldoende; kleine of lagere waarden geven geen voorstel ({r})")
    ok(r["ftp"] == ["voorstel", 242, 3, 181] and r["lthr"] == ["voorstel", 178], f"R8b: voorstel = de op één na beste, binnen apart ({r['ftp']}, {r['lthr']})")
    ok(r["props"] == "ftp=242,lthr=178" and r["auto"] == [230, 173], f"R8b: voorstellen nemen niets automatisch over ({r['props']}, {r['auto']})")
    ok(r["zon"] and r["zoff"], "R8b: zones per training alleen met bevestigde LTHR")
    ok(r["why"] == ["nog niet opgehaald door je Sheet-script", "hartslag per seconde nog niet opgehaald", "geen hartslag per seconde bij deze activiteit", ""], f"v4.71.1: zonder balk staat erbij waarom ({r['why']})")
    ok(r["card"] == 2 and r["skip"] == [1, 230] and r["take"] == [178, "trend uit trainingen", "bevestigd", 0], f"R8b: voorstel valt op in Coach; overnemen of niet nu ({r})")

def r3b_tests(pg):
    """R3b (27 december 2026): betrouwbaarheid. Onbekend is geen gemist, lege week is geen rustdag, logger kiest opnieuw."""
    r = pg.evaluate("""(async () => { const keepA = STRAVA.activities, keepU = STRAVA.updated, keepS = JSON.stringify(S.settings), keepD = JSON.stringify(S.done), keepQ = S.queue.length, out = {};
      const it = (id, d, extra) => ({s:Object.assign({id, t:'run', title:'Easy 5 km', km:5}, extra||{}), date:d});
      const past = addDays(today(), -2), k = x => x ? x.k + (x.sub ? '/'+x.sub : '') : 'null';
      STRAVA.updated = ''; Object.assign(S.settings, {strava:false, stravaLast:0, histLast:0, stravaBf:{}});
      S.done = {}; out.noSync = k(sessStatus(it('x', past)));                               /* nooit gesynchroniseerd */
      out.noSyncKracht = k(sessStatus(it('y', past, {t:'strength', title:'Kracht'})));         /* ook voor kracht (Strava WeightTraining) */
      out.noSource = k(sessStatus(it('z', past, {t:'sport', title:'Padel'})));                /* geen bron die het kan weten */
      Object.assign(S.settings, {strava:true, stravaLast:Date.now()});
      out.synced = k(sessStatus(it('x', past)));                                              /* sync gelukt, niets gevonden: niet geregistreerd */
      out.oldSync = k(sessStatus(it('x', addDays(today(), -40))));                            /* buiten het venster van de recente ronde */
      Object.assign(S.settings, {histLast:Date.now(), stravaBf:{done:true, from:'2024-01-01'}}); out.hist = k(sessStatus(it('x', addDays(today(), -40))));
      S.done = {x:{miss:true}, s:{skip:'Ziek'}, d:{d:true}};
      out.miss = k(sessStatus(it('x', past))); out.skip = [k(sessStatus(it('s', past))), sessStatus(it('s', past)).l];
      out.tick = [k(sessStatus(it('d', past))), sessStatus(it('d', past)).ml];
      out.meas = [sessStatus(it('a', past), {km:5, sec:1500, hr:140}).ml, sessStatus(it('b', past), {km:5, sec:1500}).ml];
      out.judgeUnk = judgeSess(it('q', past)).orig;
      /* weekoordeel: in een week zonder gegevens nooit 'Bijsturen' */
      Object.assign(S.settings, {strava:false, stravaLast:0, histLast:0}); S.done = {}; STRAVA.activities = [];
      const mon = mondayOf(today()), ev = weekEval(addDays(mon, -7), addDays(mon, -1));
      out.week = [ev.verdict, ev.dims.filter(x => x.state === 'afwijking').map(x => x.k).join(',')];
      /* lege conceptweek: geen rustdag */
      const ew = PLAN.weeks.find(w => w.status === 'concept' && !w.days.length);
      out.empty = ew ? [dayPlanned(ew.start), UNPLANNED[0]] : null;
      if(ew){ go(() => { ui.tab = 'vandaag'; ui.day = ew.start; }); await new Promise(r => setTimeout(r, 120));
        out.emptyCard = [document.querySelectorAll('#unplanned').length, document.querySelectorAll('#restday').length]; ui.day = null; }
      /* knop 'Niet gedaan' en terug */
      STRAVA.activities = keepA; STRAVA.updated = keepU; S.settings = JSON.parse(keepS); S.done = JSON.parse(keepD); S.queue.splice(keepQ); save(); go(() => { ui.tab = 'vandaag'; }); return out; })()""")
    ok(r["noSync"] == "onbekend/sync" and r["noSyncKracht"] == "onbekend/sync", f"R3b: zonder sync is een training niet gesynchroniseerd, niet gemist ({r['noSync']}, {r['noSyncKracht']})")
    ok(r["noSource"] == "onbekend/reg" and r["synced"] == "onbekend/reg", f"R3b: sync gelukt maar niets gevonden = niet geregistreerd ({r['noSource']}, {r['synced']})")
    ok(r["oldSync"] == "onbekend/sync" and r["hist"] == "onbekend/reg", f"R3b: dekking per datum: recent venster en complete geschiedenis ({r['oldSync']}, {r['hist']})")
    ok(r["miss"] == "gemist" and r["skip"] == ["overgeslagen", "bewust overgeslagen"], f"R3b: alleen jij bevestigt niet gedaan; bewust overgeslagen apart ({r['miss']}, {r['skip']})")
    ok(r["tick"] == ["volledig", "handmatig bevestigd"] and r["meas"] == ["gemeten en bevestigd", "gedeeltelijk gemeten"], f"R3b: uitvoering en meting apart ({r['tick']}, {r['meas']})")
    ok(r["judgeUnk"] is None, f"R3b: onbekende sessie krijgt geen doeloordeel ({r['judgeUnk']})")
    ok(r["week"][0] != "Bijsturen" and r["week"][1] == "", f"R3b: week zonder gegevens is nooit 'Bijsturen' en heeft geen afwijking ({r['week']})")
    ok(r["empty"] == [False, "Nog niet gepland"] and r.get("emptyCard") == [1, 0], f"R3b: lege conceptweek is geen rustdag ({r['empty']}, {r.get('emptyCard')})")
    # logger vanuit Meer opent nooit de laatst bekeken loopsessie
    pg.evaluate("go(() => { ui.tab = 'brief'; ui.sid = '2026-11-17-a'; })"); pg.wait_for_timeout(150)
    tab(pg, "meer"); pg.click('#view [data-tab="log"]'); pg.wait_for_timeout(150)
    lg = pg.evaluate("({sid: ui.sid, t: ui.sid && sessById(ui.sid) ? sessById(ui.sid).s.t : null})")
    ok(lg["t"] != "run", f"R3b: Krachtsessie loggen opent geen loopsessie ({lg})")
    pg.evaluate("go(() => { ui.tab = 'log'; ui.sid = '2026-11-17-a'; })"); pg.wait_for_timeout(150)
    ok("Kies een sessie" in pg.inner_text("#view"), "R3b: een sessie zonder oefeningen opent als keuzelijst")
    tab(pg, "vandaag")
    # R3b deel 2: één hartslaggrens, wandelen als actief herstel, krachtvolume in vier soorten
    r = pg.evaluate("""(async () => { const out = {}, keepS = JSON.stringify(S.settings), keepD = JSON.stringify(S.done), keepSets = S.sets.slice(), keepQ = S.queue.length;
      const dr = {id:'2099-01-01-a', t:'run', title:'Drempel 4 × 8 min', detail:'4 × 8 min · HF eind blok max 171', tgt:{pace:[275, 280]}};
      const lims = x => briefLims(x, sessKind(x)).find(r => r[0] === 'Hartslag');
      out.plan = [hrPlan(dr).max, hrPlan(dr).per, lims(dr)[1], fill(KIND.drempel.ok, dr).includes('171'), fill(KIND.drempel.ok, dr).includes('173'), briefRules(dr, '2099-01-01', 'drempel').some(r => /HF boven 171/.test(r[0]))];
      const co = Object.assign({}, dr, {tgt:{pace:[275, 280], hr:{doel:[165, 171], waarschuw:171, max:173}}});
      out.coach = [sessHr(co).bron, lims(co)[1], briefRules(co, '2099-01-01', 'drempel').some(r => /HF boven 171/.test(r[0])), fill(KIND.drempel.ok, co).includes('173')];
      const bare = Object.assign({}, dr, {detail:'4 × 8 min'}); out.derived = [sessHr(bare).bron, /afgeleid/.test(lims(bare)[2])];
      out.easy = [hrPlan({detail:'HF ≤ 145 · RPE 2'}).max, hrPlan({detail:'HF ≤ 145 · RPE 2'}).per, hrPlan({detail:'HF eind blok 165–171'}).doel.join('-'), hrPlan({detail:'geen grens'})];
      /* wandelen */
      const wk = {id:'2099-01-02-a', t:'walk', title:'Wandelen 45–60 min', min:50};
      out.walk = [sessStatus({s:wk, date:'2000-01-01'}), TYPE_LABEL.walk, !!wuFor(wk), CALM.includes('walk')];
      await hmLaad(); const mag = v => VW.mag('KUIT_NA', {vandaag:v}).ok;
      out.walkVW = [mag([wk]), mag([{t:'rest', title:'Rust'}]), mag([{t:'walk', title:'Bergtocht', min:240}]), mag([{t:'run', title:'Drempel 4 × 8', km:12}])];
      /* krachtvolume */
      const mon = '2026-11-16', w = weekByStart(mon), ks = weekItems(w).filter(i => hasEx(i.s)).map(i => i.s.id);
      const keepA = STRAVA.activities; STRAVA.activities = []; S.sets = keepSets.filter(x => !(x.date >= mon && x.date <= addDays(mon, 6))); S.done = {};
      const k0 = setKinds(mon); out.k0 = [sumK(k0.reg), sumK(k0.bev), sumK(k0.sch), sumK(k0.plan) > 0];
      S.done[ks[0]] = {d:true}; const k1 = setKinds(mon); out.k1 = [sumK(k1.reg), sumK(k1.bev) > 0, sumK(k1.sch)];
      S.done[ks[0]] = {d:true, alt:'Kort'}; const k2 = setKinds(mon); out.k2 = [sumK(k2.bev), sumK(k2.sch) > 0, Object.values(weekGroupSets(mon)).reduce((p, v) => p+v, 0)];
      out.line = setKindsLine(k1); STRAVA.activities = keepA;
      S.settings = JSON.parse(keepS); S.done = JSON.parse(keepD); S.sets = keepSets; S.queue.splice(keepQ); save(); return out; })()""")
    ok(r["plan"] == [171, "eind blok", "≤ 171", True, False, True], f"R3b: 'HF eind blok max 171' geeft overal 171 (voorbereiding, geslaagd als, als-dan) ({r['plan']})")
    ok(r["coach"] == ["coach", "165–171 · max 173", True, True], f"R3b: tgt.hr van de coach: doel, waarschuwing en maximum apart ({r['coach']})")
    ok(r["derived"] == ["afgeleid", True], f"R3b: zonder grens in het plan zichtbaar afgeleid ({r['derived']})")
    ok(r["easy"] == [145, "gemiddeld", "165-171", None], f"R3b: plantekst herkend, niets verzonnen ({r['easy']})")
    ok(r["walk"] == [None, "Wandelen", False, True], f"R3b: wandelen is actief herstel, geen training ({r['walk']})")
    ok(r["walkVW"] == [True, True, False, False], f"R3b: kuitroutine mag na een wandeling, niet na een lange tocht of drempel ({r['walkVW']})")
    ok(r["k0"][:3] == [0, 0, 0] and r["k0"][3], f"R3b: zonder registratie of vinkje alleen gepland ({r['k0']})")
    ok(r["k1"][0] == 0 and r["k1"][1] and r["k1"][2] == 0 and "bevestigd zonder registratie" in r["line"], f"R3b: afgevinkt zonder sets = bevestigd, niet geregistreerd ({r['k1']}, {r['line']})")
    ok(r["k2"][0] == 0 and r["k2"][1] and r["k2"][2] == 0, f"R3b: geschatte sets tellen niet mee in het weekdoel ({r['k2']})")

def features(pg, shots=True, v6=False):
    """Alle functies van de huidige versie, in het oude (v6=False) of het nieuwe ontwerp (v6=True).
    Waar de twee ontwerpen bewust verschillen, staat per check welk ontwerp wat verwacht."""
    pg.evaluate("S.settings.look = '" + ("amethyst" if v6 else "classic") + "'; save(); applyLook(); rerender()")
    ok(pg.evaluate("v6On()") == v6, "ontwerp voor deze run: " + ("nieuw" if v6 else "oud"))
    SUM = "#v6status" if v6 else "#dailysum"   # ingeklapte ochtendcheck: in het nieuwe ontwerp samengevat in het statusblok
    # Vandaag + ochtendcheck
    tab(pg, "vandaag")
    if v6: pg.click('[data-mcheck]')   # nieuw ontwerp: ochtendcheck is een eigen scherm
    pg.wait_for_selector('[data-dly="rd"]')
    pg.fill('[data-dly="rd"]', "55"); pg.dispatch_event('[data-dly="rd"]', "change"); pg.fill('[data-dly="sl"]', "72"); pg.dispatch_event('[data-dly="sl"]', "change")
    pg.click('[data-dlyc="legs"][data-v="3"]')
    ok("ROOD" in pg.inner_text("#advice"), "ochtendcheck: readiness 55 → advies ROOD")
    pg.click('[data-painopen="1"]'); pg.click('[data-ploc="Kuit L"]'); pg.click('[data-pscore="Kuit L"][data-v="5"]')
    ok(store(pg)["daily"]["2026-11-17"]["pains"] == {"Kuit L": 5} and "Kuit L" in pg.inner_text("#advice"), "pijn per plek vastgelegd en in advies")
    ok(pg.locator('[data-adapt="2026-11-17"]').count() == 0, "geen aanpasvoorstel als de sessies van vandaag al gedaan zijn")
    r = pg.evaluate("adaptPlan('2026-11-19','rood').map(p => p.it.s.t+': '+p.alt)"); o = pg.evaluate("adaptPlan('2026-11-19','oranje').map(p => p.it.s.t+': '+p.alt)")
    if v6:
        ok(pg.locator("#v6meas").count() == 1 and "regel van de app" in pg.inner_text("#v6mcwhat") and "Kwaliteit vandaag schrappen" in pg.inner_text("#v6mc #advice"), "ochtendcheck-scherm: gemeten, invoer en wat de app ermee doet")
        pg.click('[data-dailydone="2026-11-17"]'); pg.wait_for_selector("#v6status"); ok(pg.locator('[data-dly="rd"]').count() == 0, "ochtendcheck opslaan brengt je terug naar Vandaag")
    ok(any(x.startswith("run: Easy 30") for x in r) and any(x.startswith("strength: Mini") for x in r) and o == ["run: Ingekort: helft van de hoofdset, zelfde tempo"], f"dag aanpassen: rood {r} / oranje {o}")
    ok(pg.locator(".strip button").count() == 7, "weekstrip zichtbaar")
    pg.click('[data-strip="2026-11-18"]'); ok("wo 18 nov" in pg.inner_text("#htitle"), "weekstrip: tik naar andere dag")
    pg.click('[data-strip="2026-11-17"]'); ok("Vandaag" in pg.inner_text("#htitle"), "terug naar vandaag")
    rq = pg.locator('[id^="rpeask_"]'); ok(rq.count() >= 1, "RPE-vraag na Strava-sessie op Vandaag")
    if rq.count():
        sid = rq.first.get_attribute("id")[7:]; pg.click(f'#rpeask_{sid} [data-v="6"]'); ok(store(pg)["done"][sid]["rpe"] == 6 and pg.locator(f"#rpeask_{sid}").count() == 0, "RPE met één tik opgeslagen, vraag verdwijnt")
    ok(pg.locator('[data-srpe="2026-11-17-a"]').count() == 0, "afgeronde sessie op Vandaag ingeklapt (compact)")
    if v6:   # v4.59: RPE van een afgeronde sessie staat in Evaluatie, niet meer onder de uitgeklapte kaart
        pg.evaluate("go(() => { ui.tab = 'brief'; ui.sid = '2026-11-17-a'; ui.sstepFor = '2026-11-17-a'; ui.sstep = 'log'; })")
        pg.wait_for_selector('[data-info="rpe"]'); pg.click('[data-info="rpe"]'); ok(pg.locator(".info").count() >= 1, "uitleg RPE via ⓘ (bij Registreren)")
        tab(pg, "vandaag")
    else:
        ensure_open(pg, "2026-11-17-a"); pg.click('[data-info="rpe"]'); ok(pg.locator(".info").count() >= 1, "uitleg RPE via ⓘ")
    if not v6: pg.click('[data-dailydone="2026-11-17"]')
    ok(pg.locator(SUM).count() == 1 and pg.locator('[data-dly="rd"]').count() == 0, "Klaar klapt ochtendcheck in")
    pg.locator('[data-dailyedit="2026-11-17"], [data-mcheck="2026-11-17"]').first.click(); pg.click("text=HRV en rust-HF"); pg.type('[data-dly="hrv"]', "48"); pg.reload(); pg.wait_for_selector("#tabs")
    ok(store(pg)["daily"]["2026-11-17"].get("hrv") == 48, "getypte waarde bewaard zonder veld te verlaten (app sluiten)")
    tab(pg, "check"); ok(pg.locator("#ckq").count() == 1 and pg.locator('[data-ct="pijn"]').count() == 0, "check-in v3: 3 tikken + opmerkingen") if pg.evaluate("!S.checkins[weekIdOf(ui.chkWeek)]") else None
    # Routines
    tab(pg, "vandaag")
    if v6: ok(pg.locator("#rtcard").count() == 0 and "Rekken deze week" not in pg.inner_text("#view"), "nieuw ontwerp: geen blok herstel en mobiliteit op Vandaag zonder rugpijn")
    else: ok(pg.locator('#rtcard .rtrow [data-rtchk]').count() == 0 and "volgende: wo 18 nov" in pg.inner_text("#rtcard"), "geen dagelijkse routine-lijst; vaste momenten met ‘volgende’")
    vm = pg.evaluate("[0,1,2,3,4,5,6].map(i => dailyList(addDays('2026-11-16', i)).length)"); ok(sum(vm) == 3 and vm[1] == 0, f"3 vaste routinemomenten per week {vm}")
    if v6: pg.evaluate("{ const y = S.daily['2026-11-18'] || (S.daily['2026-11-18'] = {}); y.pains = Object.assign({}, y.pains, {'Onderrug': 5}); save(); }")
    pg.click('#view [data-strip="2026-11-18"][data-mode="day"]'); ok(pg.locator('#rtcard [data-rtstart^="RUG"]').count() == 1, "woensdag: rug & core")
    mob = pg.evaluate("chooseMob('2026-11-17')"); ok(mob and mob["id"].startswith("MOB_") and mob["why"], f"mobiliteit op maat gekozen: {mob}")
    ok(pg.evaluate("rtDef('MOB_LANG','2026-11-17').parts.length") == 3, "Mobiliteit compleet = 3 gebieden")
    pg.click('#rtcard [data-rtstart^="RUG"]'); ok(pg.is_visible("#rp") and "Cat-cow" in pg.inner_text("#rp"), "routinespeler opent")
    if v6:
        pg.wait_for_timeout(150)
        ok(pg.locator("#rpfig[data-k='catcow'] svg .fg path").count() >= 8 and pg.locator("#rpfig figcaption").count() == 1, "routinespeler: bewegende figuur bij cat-cow")
        fk = pg.evaluate("['catcow','curlup','sideplank','birddog','bridge'].every(k => FIG[k] && Object.keys(FIG[k].A).every(j => FIG[k].B[j]))")
        ok(fk, "figuren: alle vijf rugoefeningen hebben twee volledige houdingen")
    else: ok(pg.locator("#rpfig").count() == 0, "oud ontwerp: routinespeler zonder figuur")
    pg.click('[data-rp="next"]'); ok("McGill" in pg.inner_text("#rp") and "Klaar maken" in pg.inner_text("#rp"), "timed oefening met aftellen")
    ok(pg.locator('#rp a[href*="youtube.com/results"]').count() == 1 and "handen onder je onderrug" in pg.inner_text("#rp").lower(), "uitleg + video in speler")
    for _ in range(40):
        if not pg.is_visible("#rp"): break
        pg.click('[data-rp="next"]')
    ok(not pg.is_visible("#rp") and store(pg)["rt"].get("2026-11-18", {}).get("RUG"), "routine afgerond en afgevinkt")
    pg.click('#tabs [data-tab="vandaag"]')
    ok(pg.evaluate("document.querySelectorAll('.sess .glance, .sess .rtchips').length") == 0, "ingeklapte trainingskaart toont alleen type, titel, afstand/duur")
    pg.evaluate("for(const b of document.querySelectorAll('[data-open]')) ui.open[b.dataset.open] = true; render()")
    ok(pg.locator('[data-rtkey^="WU_"]').count() >= 1, "warming-up bij training (uitgeklapt)")
    ok(pg.locator(".banner.oranje", has_text="back-up").count() == 0 and "badge" in (pg.get_attribute('#tabs [data-tab="meer"]', "class") or ""), "back-upmelding als stip op Meer, niet op Vandaag")
    ok(pg.evaluate("chooseRug('2026-11-25')") == "RUG_B", "rug & core roteert (A → B)")
    if not v6: ok("Rekken deze week" in pg.inner_text("#rtcard") and "Massagegun" in pg.inner_text("#rtcard") and pg.locator("#rtcard > .rtrow").count() <= 6, "compacte herstelkaart: max 6 regels, rekteller, herstel op maat")
    ok(pg.evaluate("(() => { const k = dayKind(dayItems('2026-11-21')); return k.long && !k.q; })()"), "dagtype lange duur herkend")
    pg.evaluate("{ const y = S.daily['2026-11-17'] || (S.daily['2026-11-17'] = {}); y.pains = Object.assign({}, y.pains, {'Onderrug':5}); save(); render(); }")
    ok("Onderrug 5/10" in pg.inner_text("#rtcard") and pg.evaluate("chooseRug('2026-11-17')") == "RUG", "rugadvies bij onderrugpijn")
    bs = pg.locator('[data-backswap]')
    if bs.count():
        sid = bs.first.get_attribute("data-backswap"); bs.first.click(); sw = store(pg)["swaps"]
        ok(any(k.startswith(sid) and v in ("HT","LP") for k, v in sw.items()), "rugvriendelijk wisselen")
    pg.evaluate("delete S.daily['2026-11-17'].pains.Onderrug; save(); render()")
    ok("Routines (vaste momenten): rug 1/1" in pg.evaluate("weekText('2026-11-16')"), "routines in zondag-export")
    if v6: tab(pg, "check"); pg.click("#mobcard summary")   # v4.57: in het nieuwe ontwerp via de weekcheck-in
    else: pg.click("#rtcard details summary"); pg.click('[data-mobtest="1"]')
    pg.fill("#mt_ktwL", "8"); pg.fill("#mt_sq", "35"); pg.click("#mt_save")
    ok(store(pg)["mob"][-1]["ktwL"] == 8, "mobiliteitstest bewaard")
    tab(pg, "inzicht"); instab(pg, "lichaam"); ok("Knie-naar-muur links" in pg.inner_text("#mobins"), "mobiliteit in inzicht"); tab(pg, "vandaag")
    pg.reload(); pg.wait_for_selector("#tabs"); tab(pg, "vandaag")
    ok(pg.locator(SUM).count() == 1 and "55" in pg.inner_text(SUM) and pg.locator('[data-dly="rd"]').count() == 0, "ingevulde ochtendcheck klapt in tot één regel")
    # v4.27 dagboek: opslaan zonder focusverlies, mee in dagrecord (→ Sheet-wachtrij) en in de zondag-export
    if v6:   # v4.61: dagboek staat in de ochtendcheck, niet op Vandaag
        ok(pg.locator("#dnote").count() == 0, "nieuw ontwerp: geen dagboek op Vandaag")
        pg.locator('[data-mcheck]').first.click(); pg.wait_for_selector("#v6mc #dnote")
    pg.click("[data-noteopen]"); pg.wait_for_selector("#dnote_t")
    ok(pg.evaluate("document.activeElement && document.activeElement.id") == "dnote_t", "dagboek: openklappen zet de cursor in het veld")
    pg.keyboard.type("Slecht geslapen, kuit stijf"); pg.wait_for_timeout(100)
    ok(pg.evaluate("document.activeElement && document.activeElement.id") == "dnote_t", "dagboek: focus blijft tijdens typen")
    ok(pg.evaluate("dailyOf(today()).note") == "Slecht geslapen, kuit stijf", "dagboek: tekst bewaard in de dagcheck")
    ok(any(q.get("kind") == "daily" and (q.get("data") or {}).get("note") == "Slecht geslapen, kuit stijf" for q in store(pg).get("queue", [])) or store(pg).get("daily", {}).get(pg.evaluate("today()"), {}).get("note") == "Slecht geslapen, kuit stijf", "dagboek: in de opslag en de wachtrij naar de Sheet")
    ok("Dagboek: Slecht geslapen, kuit stijf" in pg.evaluate("weekText(mondayOf(today()))"), "dagboek: staat in de zondag-export voor de coach")
    pg.reload(); pg.wait_for_selector("#tabs"); tab(pg, "vandaag")
    if v6: pg.locator('[data-mcheck]').first.click()
    pg.wait_for_selector("#dnote")
    if v6: ok("Slecht geslapen, kuit stijf" in pg.inner_text("#dnote") and pg.locator("#dnote_t").count() == 0, "dagboek: blijft na herladen, ingeklapt")
    else: ok(pg.input_value("#dnote_t") == "Slecht geslapen, kuit stijf", "dagboek: blijft na herladen")
    if v6: pg.evaluate("ui.dailyEdit = {}"); tab(pg, "vandaag")
    # sessiekaart op Vandaag in- en uitklappen
    sid0 = pg.locator(".day.today .sess").first.get_attribute("id")[2:]
    pg.click(f'#s_{sid0} [data-open="{sid0}"]'); pg.wait_for_timeout(100); o1 = pg.locator(f'#s_{sid0}.open').count()
    pg.click(f'#s_{sid0} [data-open="{sid0}"]'); pg.wait_for_timeout(100); o2 = pg.locator(f'#s_{sid0}.open').count()
    ok(o1 == 1 and o2 == 0, "training vandaag klapt open en weer dicht")
    pg.locator('[data-dailyedit="2026-11-17"], [data-mcheck="2026-11-17"]').first.click(); ok(pg.locator('[data-dly="rd"]').count() == 1, "ochtendcheck weer te wijzigen")
    if v6: pg.click('[data-dailydone="2026-11-17"]'); pg.wait_for_selector("#v6status")
    if shots: pg.screenshot(path=str(OUT/"vandaag.png"))
    # sessie-RPE + verplaatsen + overslaan
    tab(pg, "week"); pg.wait_for_selector("#stats")
    for sid in ("2026-11-17-a", "2026-11-19-a", "2026-11-18-b", "2026-11-21-a"): ensure_open(pg, sid)
    ok(pg.evaluate("(() => { const s0 = sessById('2026-11-21-a').s; const k = s0.km; s0.km = 40; const w = loadWarnings(weekByStart('2026-11-16')); s0.km = k; return w.length > 0 && w[0].includes('%'); })()"), "waarschuwing bij >30% opbouw (gesimuleerd)")
    # plan zelf moet onder de grens blijven (gedaan km bevat in de test ook handmatig toegevoegde sessies + echte Strava t/m vandaag)
    ok(pg.evaluate("(() => { const w = weekByStart('2026-11-16'); const prev = [1,2,3].map(i => weekDone(addDays(w.start, -7*i)).km); const avg = prev.reduce((a,b)=>a+b,0)/3; return weekStats(w).runPlan <= avg*1.3; })()"), "W47-plan blijft onder de 30%-grens")
    pg.fill('[data-min="2026-11-17-a"]', "90"); pg.press('[data-min="2026-11-17-a"]', "Tab")
    pg.click('[data-srpe="2026-11-17-a"][data-v="4"]')
    pg.click('[data-done="2026-11-16-a"]')
    pg.click('[data-menu="2026-11-19-a"]'); pg.click('[data-move="2026-11-19-a"][data-to="2026-11-20"]')
    ok(store(pg)["moves"].get("2026-11-19-a") == "2026-11-20", "sessie verplaatst naar vrijdag")
    pg.click('[data-menu="2026-11-18-b"]'); pg.click('[data-skip="2026-11-18-b"][data-r="Agenda"]')
    ok(store(pg)["done"]["2026-11-18-b"].get("skip") == "Agenda", "sessie overgeslagen met reden")
    pg.click('[data-menu="2026-11-21-a"]'); pg.click('[data-alt="2026-11-21-a"][data-i="0"]')
    ok(store(pg)["done"]["2026-11-21-a"].get("alt", "").startswith("Ingekort"), "alternatief gekozen voor lange duurloop")
    ok("Alternatief: Ingekort" in pg.inner_text("#s_2026-11-21-a"), "alternatief zichtbaar op de kaart")
    openlog(pg, "2026-11-17-b"); pg.wait_for_selector('[data-rset="POGO"]')
    ok(pg.locator('[data-rkg^="2026-11-17-b|POGO"]').count() == 0, "geen kg-veld bij plyo")
    focus(pg, "BOX"); ok(pg.locator('[data-rkg^="2026-11-17-b|BOX"]').count() == 0, "geen kg-kolom bij box jump"); logrow(pg, "2026-11-17-b", "BOX", reps=3); bx = [x for x in store(pg)["sets"] if x["code"] == "BOX"][-1]
    ok(bx.get("kg") is None and bx["reps"] == 3, "box jump gelogd zonder kg")
    tab(pg, "week")
    ok("sessies" in pg.inner_text("#stats"), "compacte weekcijfers zichtbaar")
    pg.click('[data-stats="1"]'); ok("Belasting" in pg.inner_text("#stats") and "Harde sets per spiergroep" in pg.inner_text("#stats"), "weekcijfers uitklapbaar, met sets per spiergroep vs doel")
    tab(pg, "vandaag"); ok("Voeding loggen" not in pg.inner_text("#view"), "geen voedingsherinnering meer (v4.60: voeding wordt niet gelogd)")
    if shots:
        pg.evaluate("""()=>{const m=document.querySelector('#view');const T=x=>new Touch({identifier:1,target:m,clientX:x,clientY:400});m.dispatchEvent(new TouchEvent('touchstart',{touches:[T(320)],bubbles:true}));m.dispatchEvent(new TouchEvent('touchend',{changedTouches:[T(80)],bubbles:true}));}""")
        ok("wo 18 nov" in pg.inner_text("#htitle"), "vegen naar volgende dag")
    tab(pg, "week")
    if shots: pg.screenshot(path=str(OUT/"week.png"), full_page=False)
    # Strava-koppeling vorige week
    pg.click("#prev"); pg.wait_for_selector("#s_2026-11-10-a")
    ok("done" in pg.get_attribute("#s_2026-11-10-a", "class"), "Strava-sessie automatisch als gedaan getoond")
    ensure_open(pg, "2026-11-10-a"); ok("10,01 km" in pg.inner_text("#s_2026-11-10-a"), "Strava gekoppeld aan geplande sessie (di 10 nov)"); pg.click('[data-laps="2026-11-10-a"]'); ok("4:38" in pg.inner_text("#s_2026-11-10-a"), "rondetijden uit Strava zichtbaar")
    ok(any(x in pg.inner_text("#s_2026-11-10-a") for x in ("werkronden", "Geen oordeel over het tempo")), "intervalbeoordeling op basis van ronden + doeltempo (of eerlijk geen oordeel als de ronden niet bij de set passen)")
    ok(pg.locator("#s_2026-11-10-a .cmp").count() == 1 and "Gedaan" in pg.inner_text("#s_2026-11-10-a .cmp"), "gepland ↔ uitgevoerd per run")
    nt = pg.locator("#tabs button:visible").count()
    ok(nt == (6 if v6 else 4), f"{nt} tabbladen" + (": Vandaag, Plan, Coach, Voortgang, Seizoen, Meer" if v6 else ": Vandaag, Plan, Voortgang, Meer"))
    n = pg.evaluate("applyOura([{day:'2026-11-19', rd:81, sl:77, hrv:52.4, rhr:46, temp:0.1}, {day:'2026-11-17', rd:90, sl:90}])")
    y = store(pg)["daily"]; ok(n == 1 and y["2026-11-19"]["rd"] == 81 and y["2026-11-19"]["hrv"] == 52 and y["2026-11-19"]["src"] == "oura" and y["2026-11-17"]["rd"] == 55, "Oura vult ochtendcheck aan, overschrijft niets wat je zelf invulde")
    r = pg.evaluate("""(()=>{ const ex = STRAVA.activities.find(a => a.km && a.sec); const before = JSON.stringify(ex);
      const n = mergeLive([{id:String(ex.id), date:ex.date, sport:ex.sport, name:'overschreven?', sec:1, km:999, hr:150}, {id:'live-test-1', date:'2026-11-12', t:'07:00', sport:'Run', name:'Test', sec:1800, km:5}]);
      const ex2 = STRAVA.activities.find(a => String(a.id)===String(ex.id)); const nw = STRAVA.activities.find(a => a.id==='live-test-1');
      const n2 = mergeLive([{id:'live-test-1', date:'2026-11-12', sport:'Run', name:'Test', sec:1800, km:5}]);
      const keep = ex2.km===JSON.parse(before).km && ex2.name===JSON.parse(before).name && (JSON.parse(before).hr != null || ex2.hr === 150);
      STRAVA.activities = STRAVA.activities.filter(a => a.id!=='live-test-1').map(a => String(a.id)===String(ex.id) ? JSON.parse(before) : a);
      return {n, n2, keep, live: !!(nw && nw.live), inS: JSON.stringify(S).includes('live-test-1')}; })()""")
    ok(r["n"] == 1 and r["n2"] == 0 and r["keep"] and r["live"] and not r["inS"], "Strava direct: nieuwe activiteit erbij, bestaande niet overschreven, niet in de opslag van de app")
    ok(pg.evaluate("typeof stravaAfterDone === 'function' && typeof stravaAuthUrl === 'function'"), "Strava direct: ophalen na afvinken aanwezig")
    u = pg.evaluate("ouraAuthUrl()"); ok("response_type=code" in u and "redirect_uri=https%3A%2F%2Fyorick1226.github.io%2Fcoach-yorick%2F" in u and "client_secret" not in u, "Oura-autorisatie zonder secret in de app")
    pg.click("#prev"); ok("Vóór de start van het plan" in pg.inner_text("#view") and "Benen loslopen" in pg.inner_text("#view"), "week vóór het plan toont Strava-activiteiten")
    pg.click("#next"); pg.click("#next")
    ok(pg.locator("#coachnote").count() == 1, "coachnotitie zichtbaar in de week")
    pg.evaluate("""() => { STRAVA.activities.push({id:'t1',date:'2026-11-17',t:'09:00',sport:'Run',name:'Ochtendloop',km:8.1,sec:2600,hr:152}); render(); }""")
    ensure_open(pg, "2026-11-17-a"); ok("Te hard voor een rustige run" in pg.inner_text("#s_2026-11-17-a"), "rustige run met HF 152 wordt gemarkeerd")
    st = pg.inner_text("#stats"); exp = pg.evaluate("(() => { const w = weekByStart('2026-11-16'); const ks = weekItems(w).filter(i => ['run','race'].includes(i.s.t)).map(i => i.s.km||0); const lr = (sessById('2026-11-21-a').s.km||0); return ks.reduce((a,b)=>a+b,0) - lr*0.35; })()")
    ok(("/"+f"{exp:.1f}".replace(".", ",")) in st, f"geplande km gecorrigeerd voor alternatief (lange duur → 65%, verwacht {exp:.1f}) [{st.splitlines()[1] if len(st.splitlines())>1 else st}]")
    # Logger: komma, RIR, wissel
    pg.click("#next"); openlog(pg, "2026-11-24-b"); pg.wait_for_selector('[data-rkg="2026-11-24-b|SQ|0"]')
    ok("60×6" in pg.inner_text("#ex_B0").replace(" × ", "×"), "‘vorige keer’ + suggestie in volgende sessie (blok kiest laatst gebruikte oefening)")
    ok("quads · zwaar" in pg.inner_text("#ex_B0").lower() and "RPE" in pg.inner_text("#ex_B0") and "rust" in pg.inner_text("#ex_B0") and pg.locator('#ex_B0 [data-pickex][data-for="B0"]').count() >= 3, "spiergroepblok: reps, RIR/RPE, rust en snelle oefeningkeuze")
    ok("kg totaal" in pg.inner_text("#ex_B0"), "kg-label barbell: totaal incl. stang")
    ok(pg.locator("details[data-gsopen]").count() == 1, "spiergroepen-deze-week in logger")
    ok(pg.input_value('[data-rkg="2026-11-24-b|SQ|0"]') != "" and pg.input_value('[data-rreps="2026-11-24-b|SQ|0"]') != "", "setrij vooraf ingevuld (vorige keer / suggestie)")
    pg.fill('[data-rkg="2026-11-24-b|SQ|0"]', "62,5")
    if v6: ok(pg.locator('[data-rkg="2026-11-24-b|SQ|1"]').count() == 0 and pg.locator("#v6step_SQ").count() == 1, "nieuw ontwerp: één stapper in plaats van alle open rijen")
    else: ok(pg.input_value('[data-rkg="2026-11-24-b|SQ|1"]') == "62,5", "kg wijzigen neemt volgende sets mee")
    ok("per kant" in pg.inner_text("#ex_B0"), "schijvencalculator bij barbell")
    pg.click('[data-rir="2026-11-24-b|SQ"][data-v="1"]'); logrow(pg, "2026-11-24-b", "SQ", reps=5)
    last = [s for s in store(pg)["sets"] if s["sid"] == "2026-11-24-b"][-1]
    ok(last["kg"] == 62.5 and last["rir"] == 1, f"komma-invoer 62,5 en RIR 1 opgeslagen ({last.get('kg')}, {last.get('rir')})")
    ok("timeron" in (pg.get_attribute("body", "class") or ""), "extra ruimte onder de timer zodat niets wegvalt")
    nb = len([x for x in store(pg)["sets"] if x["sid"] == "2026-11-24-b" and x["code"] == "SQ"])
    pg.click('[data-rwu="2026-11-24-b|SQ|0"]'); logrow(pg, "2026-11-24-b", "SQ", kg="40", reps=5)
    w = [x for x in store(pg)["sets"] if x["sid"] == "2026-11-24-b" and x["code"] == "SQ"][-1]
    ok(w.get("wu") is True and "rir" not in w and "W1" in pg.inner_text("#ex_B0") and pg.locator("#ex_B0 .sr.ok").count() == 2, "opwarmset gelogd, telt niet mee als werkset")
    ok(pg.evaluate("prevGroup('SQ','x','2026-12-31').every(x => !x.wu)"), "opwarmset telt niet mee in ‘vorige keer’")
    focus(pg, "B1"); pg.locator('#ex_B1 [data-pickex="HT"][data-for="B1"]').click()
    ok("Hip thrust" in pg.inner_text("#ex_B1"), "oefening gekozen binnen blok met één tik (RDL → hip thrust)")
    logrow(pg, "2026-11-24-b", "HT", kg="80", reps=8)
    ht = [s for s in store(pg)["sets"] if s["code"] == "HT"][-1]; ok(ht["pc"] == "B1", "set gelogd onder gekozen oefening, met verwijzing naar het blok")
    # vrij wisselen via zoeken, toevoegen, eigen oefening, overslaan
    focus(pg, "B2"); pg.click('[data-swapopen="B2"]'); ok("Andere spiergroepen" in pg.inner_text(".picker"), "kiezer toont eerst de spiergroep van het blok"); pg.fill('[data-exsearch]', "leg pr")
    vis = pg.locator('.exlist [data-pickex]:visible'); ok(vis.count() >= 1 and vis.count() < 6, f"zoeken filtert de lijst ({vis.count()} treffers)")
    pg.locator('.exlist [data-pickex="LP"]').click(); ok("Leg press" in pg.inner_text("#ex_B2"), "wissel naar willekeurige oefening via zoeken")
    pg.wait_for_timeout(120)  # applyPick scrollt na 30 ms; eerst laten uitscrollen, anders mist de klik in WebKit soms de knop
    pg.click('[data-addopen="1"]'); pg.wait_for_selector('[data-exsearch]', state="visible", timeout=5000); pg.fill('[data-exsearch]', "face"); pg.locator('.exlist [data-pickex="FP"]').click()
    ok(pg.locator("#ex_FP").count() == 1, "oefening toegevoegd aan sessie")
    logrow(pg, "2026-11-24-b", "FP", kg="20", reps=12)
    fp = [x for x in store(pg)["sets"] if x["code"] == "FP"][-1]; ok(fp["kg"] == 20 and fp["reps"] == 12, "set gelogd op toegevoegde oefening")
    pg.wait_for_timeout(120); pg.click('[data-addopen="1"]'); pg.wait_for_selector('.picker details summary', state="visible", timeout=5000); pg.click(".picker details summary"); pg.fill('[data-newname]', "Sled drag"); pg.select_option('[data-newunit]', "m"); pg.click('[data-newex="1"]')
    cust = store(pg)["custom"]; code = next((k for k, v in cust.items() if v["n"] == "Sled drag"), None)
    ok(code and code.startswith("U_") and pg.locator(f"#ex_{code}").count() == 1 and pg.locator(f'[data-rkg^="2026-11-24-b|{code}"]').count() == 0, "eigen oefening aangemaakt (zonder kg bij meters)")
    focus(pg, "B3"); pg.click('[data-exskip="B3"]'); ok(store(pg)["exskip"].get("2026-11-24-b|B3") is True and "overgeslagen" in pg.inner_text("#ex_B3"), "oefening overgeslagen")
    focus(pg, "B2")
    if pg.locator('#ex_B2 [data-tklog]').count(): pg.click('#ex_B2 [data-tklog]'); pg.wait_for_timeout(60)   # v4.47: afvinkblok, toch loggen
    pg.click('[data-swapopen="B2"]'); pg.locator('.exlist [data-pickex="BSS"]').click(); ok("kg per dumbbell" in pg.inner_text("#ex_B2"), "dumbbell: kg per dumbbell")
    if shots: pg.screenshot(path=str(OUT/"logger.png"))
    # Hyrox tijd
    tab(pg, "week"); pg.click("#prev"); openlog(pg, "2026-11-20-a"); pg.wait_for_selector('[data-secx="SKI"]')
    pg.fill('[data-secx="SKI"]', "1:55"); pg.click('[data-secgo="SKI"]')
    sk = [s for s in store(pg)["sets"] if s["code"] == "SKI"][-1]; ok(sk["sec"] == 115 and sk["reps"] == 500, "Hyrox-station met tijd gelogd")
    # Duur met voeding + hoogtemeters
    tab(pg, "inzicht"); instab(pg, "lopen"); pg.click('[data-manual="1"]'); pg.fill("#c_km", "25"); pg.fill("#c_time", "4:10:00"); pg.fill("#c_hm", "900")
    pg.fill("#c_time", ""); pg.type("#c_time", "5000"); ok(pg.input_value("#c_time") == "50:00" and "50 min" in pg.inner_text("#c_time_h"), "tijd typen met alleen cijfers → 50:00"); pg.fill("#c_time", "")
    pg.type("#c_time", "14512"); ok(pg.input_value("#c_time") == "1:45:12", "tijd 14512 → 1:45:12"); pg.fill("#c_time", "")
    pg.fill("#c_time", "4:10:00"); ok(pg.locator("#c_kh, [data-maag]").count() == 0 and "Voeding" not in pg.inner_text("#view"), "duurformulier zonder voedingsinvoer")
    pg.click("#c_save")
    tab(pg, "inzicht"); instab(pg, "overzicht"); ok(pg.locator("#wkhero").count() == 1 and pg.locator(".seg [data-ins]").count() == (5 if v6 else 6), "voortgang: weekheld + subtabbladen (seizoen is in het nieuwe ontwerp een eigen tab)")
    ok(pg.locator("#blockrep").count() == 1 and "BLOKRAPPORT" in pg.inner_text("#blockrep") and "Naleving" in pg.inner_text("#blockrep"), "blokrapport zichtbaar")
    lc = pg.inner_text("#loadcurve") if pg.locator("#loadcurve").count() else ""; ok("Vorm nu" in lc and "fitheid" in lc, "fitheid/vermoeidheid-curve op Overzicht")
    ok(pg.locator("#coachadv").count() == 1 and len(pg.inner_text("#coachadv")) > 20, "coachadvies bovenaan Voortgang")
    ok("Uit je regels" in pg.inner_text("#coachadv") and "Automatisch" in pg.inner_text("#coachadv"), "regeladvies heet ook in het huidige ontwerp niet 'Coach' (v4.23)")
    instab(pg, "lopen"); ins = pg.inner_text("#view")
    if v6:
        ok("Richting Mozart" not in ins and "Voedingslog" not in ins, "inzicht: geen voedingslog zonder gelogde voeding, Mozart-kaart staat op Seizoen")
    else: ok("Richting Mozart" in ins and "Voedingslog" not in ins, "inzicht: Mozart-voortgang, geen lege voedingslog")
    ok(pg.locator("svg").count() >= 3, "trendgrafieken getekend")
    ok(pg.locator("#aeff").count() == 1 and "sleutel" in pg.inner_text("#aeff"), "aerobe efficiëntie: kaart staat er, zonder sleutel met uitleg")
    if v6: tab(pg, "seizoen"); pg.wait_for_selector("#mozart")
    mz = pg.inner_text("#mozart")
    ok(pg.locator("#mzmaat").count() == 1 and "Mozart vraagt gemiddeld 6,9 effort-km/u" in pg.inner_text("#mzmaat") and pg.locator("#mzprog").count() == 0, "Mozart: vereiste maat in plaats van prognose")
    ok(pg.locator("#mozart .bar").count() == 0 and "%" not in mz and "prognose" not in mz.lower(), "Mozart: geen balken, percentages of tijdsvoorspelling")
    ok(pg.locator("#mozart .mzrow").count() >= 6 and "richtlijn 50 km" in mz, "Mozart: per richtlijn waarde, datum en richtlijn")
    fc = pg.evaluate("(() => { const d = document.createElement('div'); d.innerHTML = seasonHtml(); const m = d.querySelector('#fcmar'); return m ? [m.querySelector('b').getAttribute('style'), m.innerText] : null; })()")
    fcw = pg.evaluate("(() => { const d = document.createElement('div'); d.innerHTML = seasonHtml(); const m = d.querySelector('#formcheck'); return m ? m.textContent : ''; })()")
    ok(fc is None or (not fc[0] and "optimistische bovengrens" in (fcw if v6 else fc[1])), f"Riegel-marathon zonder kleur, als optimistische bovengrens ({fc and fc[1][:40]})")
    if v6: tab(pg, "inzicht"); instab(pg, "lopen")
    ok("3:25" in ins and "Wedstrijden" in ins and "Testwedstrijd" in ins, "records en wedstrijden uit Strava (synthetische testdata)")
    pg.click('[data-range="52"]'); ok("rustig / matig / hard" in pg.inner_text("#view"), "bereik 1 jaar + intensiteitsverdeling")
    ok("Back squat" in pg.inner_text("#recstr"), "krachtrecord zichtbaar")
    ok(pg.locator("#drift").count() == 1, "duurvermogen/HF-drift kaart")
    z = pg.evaluate("zwoXml({title:'Test 5×4', detail:'x', zwo:[{min:10,pct:[50,70]},{rep:5,on:{min:4,pct:105},off:{min:3,pct:55}},{min:10,pct:[65,45]}]})")
    ok('<IntervalsT Repeat="5" OnDuration="240" OffDuration="180" OnPower="1.05" OffPower="0.55"/>' in z and "<Warmup" in z and "<Cooldown" in z, "Zwift .zwo-bestand opgebouwd")
    gl = pg.evaluate("glance(sessById('2026-11-19-a').s)"); ok("4:22–4:28/km" in gl, f"doel in één oogopslag: {gl}")
    pf = pg.text_content("#perf"); ok("Halve marathon" in pf and "Drempel" in pf and "Z2 duur" in pf, "prestatiekaart: prognoses, looptempo's, fietszones")
    ok("Gut training" not in mz and "excentrische" in mz, "Mozart: afdaalprikkels geteld; maagtraining verborgen zonder gelogde voeding")
    instab(pg, "fietsen"); ok(pg.locator("#bikewk").count() == 1, "fietskaart in inzicht")
    instab(pg, "kracht"); ok(pg.locator("#volins").count() == 1 and "doel" in pg.inner_text("#volins") and pg.locator("#grpwk .gs").count() >= 8, "krachtvolume per week en per spiergroep vs doel")
    ok(pg.locator("#grpwk .gs.ok, #grpwk .gs.on, #grpwk .gs.low").count() == pg.locator("#grpwk .gs").count() >= 8 and pg.evaluate("[gsCell('x', 10, 10, '2026-11-16', '2026-11-17'), gsCell('x', 1, 10, '2026-11-16', '2026-11-16'), gsCell('x', 1, 10, '2026-11-16', '2026-11-21')].map(h => h.match(/gs (\\w+)/)[1]).join()") == "ok,on,low", "spiergroepen hebben een statuskleur (gehaald/op schema/achter)")
    if shots: pg.screenshot(path=str(OUT/"inzicht.png"))
    # v4.5: coachschermen
    ks = pg.evaluate("['2026-11-19-a','2026-11-21-a','2026-11-17-a','2026-11-19-a','2026-11-24-a','2026-11-26-a','2026-11-10-a'].map(i => sessKind(sessById(i).s))")
    ok(ks == ["drempel","lang","easy","drempel","heuvel","activatie","drempel"], f"sessietype herkend {ks}")
    pg.evaluate("go(() => { ui.tab='brief'; ui.sid='2026-11-19-a'; })"); to_prep(pg)
    bt = pg.inner_text("#brief")
    ok(all(x in bt for x in ("Waarom deze training","Binnen deze grenzen","Als het anders loopt","Geslaagd als","4:22–4:28")), "training vooraf: waarom, grenzen, als-dan, geslaagd")
    ok(pg.locator("details#bifs").count() == 1 and pg.locator("#flash").inner_text() == "Rust voorbij", "als-dan inklapbaar; geen hoofdletterlabel bij rust voorbij")
    ok(pg.locator("#bprev").count() == 1 and any(x in pg.inner_text("#bprev") for x in ("werkronden", "Geen oordeel over het tempo")), f"training vooraf: vorige vergelijkbare sessie {pg.inner_text('#brief')[-300:]!r}")
    ok(pg.locator("#brief svg.ivb").count() >= 1 and pg.locator("#brief svg.ivb rect.band").count() >= 1, "vooraf: intervallen als balkjes met doelzone")
    if shots: pg.screenshot(path=str(OUT/"vooraf.png"), full_page=True)
    pg.click("#back"); pg.wait_for_timeout(100)
    tab(pg, "vandaag"); ok(pg.locator(".sess.hero").count() >= 1 and pg.locator("#tomorrow .li").count() >= 1, "vandaag: sessie groot zonder kader, morgen als lijst")
    ensure_open(pg, "2026-11-17-a"); ok(pg.locator('[data-brief="2026-11-17-a"]').count() >= 1, "knop naar voorbereiding of evaluatie op de sessiekaart")
    ff = pg.evaluate("getComputedStyle(document.body).fontFamily"); ok("Archivo" in ff, f"lettertype Archivo actief ({ff})")
    pg.click('[data-brief="2026-11-17-a"]'); to_prep(pg); ok("ROOD" not in pg.inner_text("#brief") and pg.locator(".ifs .if.hit").count() >= 1, "vooraf: als-dan-regel licht op bij lage readiness/pijn vandaag")
    ok(pg.locator("details#bifs[open]").count() == 1, "als-dan-kaart klapt open als een regel vandaag geldt")
    if v6: dash_tests(pg)
    r4_tests(pg)
    r5_tests(pg)
    r6_tests(pg)
    r8_tests(pg)
    r8b_tests(pg)
    r3b_tests(pg)
    pg.evaluate("go(() => { ui.tab='review'; ui.week='2026-11-09'; })"); pg.wait_for_selector("#review")
    judge_tests(pg)
    ok(pg.locator("#review .grade.app").count() == 0, "weekevaluatie: geen app-cijfer meer")
    rv = pg.inner_text("#view"); ok("In cijfers" in rv and "COACH" in rv.upper() and pg.locator(".pm").count() >= 2, "weekevaluatie: oordeel, plus/min en meetpunten")
    ok(pg.locator("#rvmeet .split .sb i").count() >= 2 and pg.locator("#rvmeet .split .goal").count() == 1, "weekevaluatie: verdeling rustig/matig/hard als balk met doelstreep")
    if shots: pg.screenshot(path=str(OUT/"weekreview.png"), full_page=True)
    tab(pg, "week"); ok(pg.locator("#rvbtn").count() == 1, "weekevaluatie-knop in Plan")
    sid = "2026-11-22-a"; pg.evaluate("ui.week='2026-11-16'; render()"); pg.wait_for_selector(f"#s_{sid}")
    if pg.locator(f'[data-menu="{sid}"]').count() == 0: pg.click(f'[data-open="{sid}"]')
    pg.click(f'[data-menu="{sid}"]'); pg.fill(f"#inw_{sid}", "20.000 stappen, stad verkend"); pg.fill(f"#inm_{sid}", "180"); pg.fill(f"#inr_{sid}", "2")
    pg.click(f'[data-inst="{sid}"]'); pg.wait_for_timeout(100)
    I = pg.evaluate(f"S.done['{sid}'].inst")
    ok(I.get("w") == "20.000 stappen, stad verkend" and I.get("min") == 180 and "anders gedaan" in pg.inner_text(f"#s_{sid}"), f"anders gedaan opgeslagen en zichtbaar {I}")
    tab(pg, "inzicht"); instab(pg, "overzicht"); ok(pg.locator("[data-range]").count() == 0, "overzicht zonder periodeknop"); ok(pg.locator("#reviewc").count() == (0 if v6 else 1), "compacte weekevaluatie op Voortgang (nieuw ontwerp: op Coach)")
    if v6: tab(pg, "seizoen"); pg.wait_for_selector("#season")
    else: instab(pg, "seizoen")
    sz = pg.inner_text("#view")
    ok(pg.locator("#season svg.prof rect").count() == 6 and "Vormcheck" in sz and pg.locator("#miles .ms").count() >= 6, "seizoen: tijdlijn, vormcheck en mijlpalen")
    ok(pg.locator("#miles .msbar").count() >= 1 and pg.locator("#season .phleg span").count() == 6 and pg.evaluate("profileSvg(PLAN.season, '2027-01-10').includes('class=\"now\"') && !profileSvg(PLAN.season, '2026-11-17').includes('class=\"now\"')"), "seizoen: voortgangsbalken, fase-legenda en vandaag-lijn (alleen binnen het seizoen)")
    lbl = pg.evaluate("[...document.querySelectorAll('#season svg.prof text.fl')].map(e => e.textContent)")
    ok(any("Vondelpark · Hyrox" in x for x in lbl), f"seizoen: wedstrijden dicht bij elkaar delen één label ({lbl})")
    ovl = pg.evaluate("""(() => { const L = [...document.querySelectorAll('#season svg.prof text.fl')].filter(t => t.textContent !== 'nu').map(t => [t.getAttribute('y'), t.getBBox()]); let n = 0;
      for(let i = 0; i < L.length; i++) for(let j = i+1; j < L.length; j++){ const [ya, a] = L[i], [yb, b] = L[j]; if(ya === yb && a.x < b.x + b.width && b.x < a.x + a.width) n++; } return n; })()""")
    vw = pg.evaluate("""(() => { const s = document.querySelector('#season svg.prof'), w = s.viewBox.baseVal.width; return [...s.querySelectorAll('text.fl')].filter(t => { const b = t.getBBox(); return b.x < -1 || b.x + b.width > w + 1; }).length; })()""")
    ok(ovl == 0 and vw == 0, f"seizoen: wedstrijdlabels overlappen niet en blijven binnen de grafiek ({ovl}, {vw})")
    if shots: pg.screenshot(path=str(OUT/"seizoen.png"), full_page=True)
    # Check-in v2 + beschikbaarheid
    tab(pg, "check")
    if "week 46" in pg.inner_text("#htitle"):
        ok(True, "check-in opent op dinsdag de vorige week als die nog open staat"); pg.click("#next")
    pg.click('[data-avt="am"][data-i="0"]'); pg.click('[data-avt="pm"][data-i="0"]'); pg.click('[data-avt="no"][data-i="1"]'); pg.click('[data-avt="pm"][data-i="2"]')
    pg.evaluate("S.done['2026-11-19-b'] = Object.assign({}, S.done['2026-11-19-b'], {d:true}); save()")  # Strava-sync koppelt 16 nov inmiddels zelf
    pg.click("#x_sunday"); txt = pg.input_value("#x_out")
    ok("BESCHIKBAARHEID 2026-W48" in txt and ": 2×" in txt and "Niet" in txt and "Alleen avond" in txt and "zoals gewoonlijk" in txt, "beschikbaarheid (ochtend/avond/niet) in zondag-export")
    good = bool(re.search(r"Back squat: 60×6(@\d)?, 60×6(@\d)?, 60×5(@\d)?", txt)) and ("Cijfer voor deze week: 7" in txt or "2026-W46" in store(pg)["checkins"])
    if not good: print(txt[:2500])
    ok(good, "export bevat sets en check-in")
    ok("niet uitgevoerd: Agenda" in txt and "ALTERNATIEF: Ingekort" in txt and "verplaatst van" in txt and "RPE 4" in txt, "export bevat niet-uitvoeren, alternatief, verplaatsen en RPE")
    ok("SAMENVATTING" in txt and "Rustige runs te hard:" in txt and txt.index("SAMENVATTING") < txt.index("DI 17 NOV"), "export begint met samenvatting")
    ok("Oura readiness 55" in txt and "pijn Kuit L 5" in txt, "export bevat Oura-ochtendcheck en pijn per plek")
    ok("afgevinkt zonder te loggen; telt als gepland" in txt, "afvinken zonder loggen is prima en staat in de export")
    # v4.15 (fase 4): FEITEN-blok bovenaan, alleen getallen
    ok("FEITEN" in txt and txt.index("FEITEN") < txt.index("SAMENVATTING"), "export begint met FEITEN-blok")
    fb = txt[txt.index("FEITEN"):txt.index("SAMENVATTING")]
    pt = pg.evaluate("weekText('2026-11-09')"); pf = pt[pt.index("FEITEN"):pt.index("SAMENVATTING")]
    ok(all(k in pf for k in ("Lopen km/week, 12 weken:", "grens +30%", "Langste loop deze week", "signaal > 2×", "Uren per sport", "Harde sessies (RPE ≥ 7)", "Trouw per sessietype", "Datakwaliteit deze week")), "FEITEN: volume, sprong, hoogtemeters, uren, intensiteit, trouw, datakwaliteit")
    ok(not any(k in (fb+pf).lower() for k in (" te hard", "groen", "rood", "oranje", "goed", "slecht")), "FEITEN bevat geen oordelen van de app")
    ok(fb.count("W") >= 12 and len(fb.splitlines()) <= 14, f"FEITEN blijft compact ({len(fb.splitlines())} regels)")
    cw = pg.evaluate("weekText(mondayOf(today()))"); ok("week loopt nog: geen vergelijking" in cw, "lopende week: geen procentvergelijking")
    # v4.16 (fase 5): signalen (§5a)
    ok("Signalen (§5a) deze week:" in pf, "FEITEN bevat de signalen")
    sp = pg.evaluate("['2026-03-07','2026-05-31','2026-07-02','2026-10-31'].map(d => loadSignals({start: mondayOf(d), days:[{date:d, s:[]}]}).filter(x => x.k==='sprong' && x.txt.includes(fmtDay(d))).length)")
    ok(sp == [1, 1, 1, 1], f"sessiesprong gevonden bij 7 mrt, 31 mei, 2 jul en 31 okt (synthetische testdata) ({sp})")
    ok(not [x for x in pg.evaluate("loadSignals({start:'2026-12-07', days:[{date:'2026-12-12', s:[]}]})") if x["k"] == "sprong"], "geen sprong bij een gewone lange loop (12 dec)")
    gp = pg.evaluate("loadSignals({start:'2027-01-04', vert:0, days:[{date:'2027-01-09', s:[{id:'2027-01-09-zz', t:'run', km:40, title:'Lange duur'}]}]}).filter(x => x.k==='sprong' && x.txt.startsWith('Gepland')).length")
    ok(gp == 1, f"geplande lange loop geeft vooraf een signaal ({gp})")
    pg.evaluate("window.__dly = JSON.stringify([S.daily['2026-11-16']||null, S.daily['2026-11-17']||null, ui.tab, ui.week])")
    pg.evaluate("(() => { S.daily['2026-11-16'] = Object.assign({}, S.daily['2026-11-16'], {legs:2}); S.daily['2026-11-17'] = Object.assign({}, S.daily['2026-11-17'], {pains:Object.assign({}, (S.daily['2026-11-17']||{}).pains, {'Kuit L':4})}); })()")
    ok(any(x["k"] == "lichaam" for x in pg.evaluate("loadSignals(weekByStart('2026-11-16'))")), "signaal bij benen ≤ 2 of pijn ≥ 3 op 2 dagen")
    pg.evaluate("go(() => { ui.tab = 'week'; ui.week = '2026-11-16'; })"); ok(pg.locator("#signals").count() == 1 and "Benen" in pg.inner_text("#signals"), "signaalpaneel in het weekplan")
    pg.evaluate("(() => { const o = JSON.parse(window.__dly); ['2026-11-16','2026-11-17'].forEach((d,i) => { if(o[i]) S.daily[d] = o[i]; else delete S.daily[d]; }); save(); go(() => { ui.tab = o[2]; ui.week = o[3]; }); })()")
    # v4.17 (fase 6, D2): ijkmomenten
    ok(pg.evaluate("[drempelVorm({title:'Drempel 4 × 8 min @ 4:35'}).key, ijkKind({t:'run', title:'Drempel 3 × 10 min'}), ijkKind({t:'run', title:'Easy 7 km'}), ijkKind({t:'strength', title:'Upper A', ijk:'klim'})]") == ["4 × 8 min", "drempel", None, "klim"], "ijkmoment herkend aan vorm in de titel of veld ijk")
    d18 = pg.evaluate("(() => { const ms = ijkMeasurements('2026-12-20'); return ms.filter(x => x.date==='2026-12-18').map(x => [x.kind, x.key, x.reps, Math.round(x.pace)]); })()")
    ok(d18 and d18[0][0] == "drempel" and d18[0][1] == "3 × 10 min" and d18[0][2] >= 2 and 270 <= d18[0][3] <= 290, f"drempel 18 dec: auto-laps samengevoegd tot herhalingen ({d18})")
    cmp = pg.evaluate("(() => { const m = (d, v, f) => ({kind:'drempel', key:'4 × 8 min', date:d, val:v, flags:f||[], unit:'bpm'}); const ms = [m('2027-01-01',170), m('2027-01-08',166), m('2027-01-15',160,['warm']), m('2027-01-22',162)]; ijkCompare(ms); return ms.map(x => [x.cmp, x.diff, x.twice||null]); })()")
    ok(cmp == [[True, None, None], [True, -4, None], [False, None, None], [True, -4, "lager"]], f"vergelijken alleen bij vergelijkbare omstandigheden; 2× op rij ({cmp})")
    kr = pg.evaluate("(() => { const n = S.sets.length; S.sets.push({id:'t1', sid:'2026-11-17-b', date:'2026-11-17', code:'SQ', kg:100, reps:5, rir:2, ts:1}, {id:'t2', sid:'2026-11-17-b', date:'2026-11-17', code:'SQ', kg:100, reps:6, rir:2, ts:2}, {id:'t3', sid:'2026-11-17-b', date:'2026-11-17', code:'SQ', kg:80, reps:8, rir:2, ts:3}); const r = ijkMeasurements('2026-11-17').filter(x => x.kind==='kracht' && x.date==='2026-11-17').map(x => [x.key, x.val]); S.sets.splice(n); return r; })()")
    ok(["Back squat 100 kg @RIR 2", 6] in kr, f"kracht: topset back squat op het zwaarste gewicht ({kr})")
    ok("benen" in pg.evaluate("(() => { const o = S.done['2026-11-17-b']; S.done['2026-11-17-b'] = {d:true}; const r = ijkAutoFlags('2026-11-18'); if(o) S.done['2026-11-17-b'] = o; else delete S.done['2026-11-17-b']; return r; })()"), "dag na Lower A: automatisch 'dag na zware benen'")
    pg.evaluate("go(() => { ui.tab = 'week'; ui.week = '2026-11-16'; })"); ensure_open(pg, "2026-11-19-a")
    ok(pg.locator("#ijk_2026-11-19-a").count() == 1, "ijkmoment-blok bij de drempelsessie")
    pg.click('[data-ijf="2026-11-19-a"][data-v="warm"]'); ok(store(pg)["done"]["2026-11-19-a"].get("ijc") == ["warm"], "omstandigheid met één tik bewaard")
    pg.click('[data-ijf="2026-11-19-a"][data-v="warm"]'); ok(not store(pg)["done"]["2026-11-19-a"].get("ijc"), "omstandigheid weer uit te zetten")
    ok("IJkmomenten:" in pg.evaluate("weekText('2026-11-09')"), "FEITEN bevat de ijkmomenten")
    ex = pg.evaluate("""(() => { const w = weekByStart('2026-11-16'), m = matchWeek(w), acts = actsIn(w.start, addDays(w.start, 6));
      return {t: exportText('2026-11-16'), full: weekText('2026-11-16'), n: acts.length, names: acts.map(a => a.name).filter(Boolean), lines: acts.map(a => actLine(a)).filter(x => x.length > 6), after: (STRAVA.activities||[]).length}; })()""")
    ok(ex["n"] > 0 and "Strava: " in ex["full"], f"testweek heeft Strava-activiteiten ({ex['n']})")
    ok("Strava: " not in ex["t"] and "Ronden:" not in ex["t"] and not any(nm in ex["t"] for nm in ex["names"]) and not any(l in ex["t"] for l in ex["lines"]), "zondagexport zonder Strava-API-gegevens (geen afstanden, ronden of namen)")
    ok("[S]" not in ex["t"] and "Strava-connector" in ex["t"] and ex["after"] >= ex["n"], "export: geen [S] (afgeleid van Strava), uitleg voor de coach, Strava-data in de app ongemoeid")
    r7 = pg.evaluate("""(() => { const keep = STRAVA.activities, out = []; for(const w of PLAN.weeks.filter(w => w.days.length && w.start < today()).slice(-10)){
        const a = exportText(w.start); STRAVA.activities = []; const b = exportText(w.start); STRAVA.activities = keep; if(a !== b) out.push(w.start); } return out; })()""")
    ok(not r7, f"R7: export hangt niet af van Strava-activiteiten ({r7})")
    tab(pg, "inzicht"); instab(pg, "lopen" if v6 else "overzicht"); ok(pg.locator("#ijkcard").count() == 1, "ijkmomentenkaart in Voortgang (nieuw ontwerp: onder Lopen)")
    pg.evaluate("go(() => { ui.tab = JSON.parse(window.__dly)[2]; ui.week = mondayOf(today()); })")
    if shots: pg.screenshot(path=str(OUT/"checkin.png"))
    # Lichaam: weekmeting + InBody-import (testdata, geen echte metingen in de repo)
    pg.click("#bodysum"); pg.fill("#b_w", "76,8"); pg.fill("#b_waist", "80"); pg.click("#b_save")
    bd = store(pg)["body"]; ok(bd and bd[-1]["w"] == 76.8 and bd[-1]["waist"] == 80, "gewicht en taille bewaard")
    code = pg.evaluate("""() => 'YB1:'+btoa(unescape(encodeURIComponent(JSON.stringify([
      {date:'2026-06-01',src:'InBody',w:70,ssm:35,fatkg:7,fatp:10},{date:'2026-10-01',src:'InBody',w:71,ssm:36,fatkg:6.5,fatp:9.2,seg:{arm:120,trunk:110,leg:100}}]))))""")
    pg.click("#bodysum"); pg.click("#bodydet details summary"); pg.fill("#ib_code", code); pg.click("#ib_import")
    ok(len([x for x in store(pg)["body"] if x.get("src") == "InBody"]) == 2, "InBody-importcode ingelezen")
    tab(pg, "inzicht"); instab(pg, "lichaam"); bi = pg.inner_text("#bodyins"); ok("SSM +1" in bi and "benen 100%" in bi, "lichaamstrend + segmenten in inzicht")
    pg.goto(pg.url.split("#")[0] + "#ib=" + code.replace("YB1:", "YB1%3A")); pg.reload(); pg.wait_for_selector("#bodyins")
    ok("#ib=" not in pg.url and len([x for x in store(pg)["body"] if x.get("src") == "InBody"]) == 2, "importlink: metingen ingelezen zonder dubbelingen, hash gewist")
    tab(pg, "check")
    tab(pg, "week"); pg.click("#next"); ok(pg.locator("#availwarn").count() == 1 and "di 24 nov" in pg.inner_text("#availwarn"), "conflict beschikbaarheid ↔ plan zichtbaar"); pg.click("#prev")
    # Terug-knop
    tab(pg, "week"); openlog(pg, "2026-11-19-b")
    ok(pg.is_visible("#back"), "terug-knop zichtbaar na openen logger"); pg.click("#back"); pg.wait_for_timeout(300)
    ok(pg.get_attribute('[data-tab="week"]', "class") and "on" in pg.get_attribute('[data-tab="week"]', "class"), "terug-knop brengt je terug naar Week")
    tab(pg, "inzicht"); ok(not pg.is_visible("#back"), "hoofdtabblad = startpunt: geen terugknop")
    tab(pg, "meer"); pg.click('#view [data-tab="check"]'); ok(pg.is_visible("#back"), "terugknop op subscherm (check-in)")
    tab(pg, "week"); ok(not pg.is_visible("#back"), "terugknop verdwijnt na tik op tabbalk")
    for t_ in ("vandaag", "week", "inzicht", "meer"): tab(pg, t_); ok(not pg.is_visible("#back"), f"geen terugknop op {t_}")
    tab(pg, "vandaag"); pg.locator('#view [data-strip][data-mode="day"]').nth(0).click(); pg.locator('#view [data-strip][data-mode="day"]').nth(3).click()
    ok(not pg.is_visible("#back"), "dagen wisselen op Vandaag geeft geen blijvende terugknop")
    if pg.locator('[data-strip="2026-11-17"]').count(): pg.click('#view button[data-strip="2026-11-17"]:has-text("Terug naar vandaag")') if pg.locator('#view button[data-strip="2026-11-17"]:has-text("Terug naar vandaag")').count() else None
    ok(not pg.is_visible("#back"), "terug naar vandaag: geen terugknop")
    vp = pg.get_attribute('meta[name="viewport"]', "content"); fs = pg.evaluate("Math.min(...[...document.querySelectorAll('input,select,textarea')].map(e => parseFloat(getComputedStyle(e).fontSize)))")
    ok("maximum-scale=1" in vp and fs >= 16, f"geen auto-zoom op iOS (kleinste invoertekst {fs}px)")
    # v4.4: kracht zoals voorgesteld, afvinken telt als gepland, drempelvoorstel, sleutel voor het Sheet-script
    pg.evaluate("go(() => { ui.tab = 'log'; ui.sid = '2026-11-25-b'; })"); pg.wait_for_selector('[data-asplan="*"]'); pg.click('[data-asplan="*"]')
    st = store(pg); pl = [x for x in st["sets"] if x.get("sid") == "2026-11-25-b" and x.get("pl") and not x.get("del")]
    codes = {x["code"] for x in pl}
    ok(len(pl) >= 7 and st["done"]["2026-11-25-b"].get("d") and pg.locator("#asplanned").count() == 1 and codes <= {"PU","CHU","LPD","OHP","DBS","MSP","ARN"}, f"‘Hele sessie zoals voorgesteld’ logt alleen de gewichtsoefeningen ({len(pl)}, {sorted(codes)})")
    pg.click('[data-unplan]'); ok(not [x for x in store(pg)["sets"] if x.get("sid") == "2026-11-25-b" and x.get("pl") and not x.get("del")], "zoals voorgesteld ongedaan te maken")
    g = pg.evaluate("(() => { const b = weekGroupSets('2026-11-23').borst||0; S.done['2026-11-23-b'] = {d:true}; return [b, weekGroupSets('2026-11-23').borst||0]; })()")
    ok(g[1] - g[0] >= 5, f"afgevinkte krachtsessie zonder log telt als geplande sets (borst {g})")
    # v4.47: blokken zonder "log" vink je af; gelogde compounds plus afgevinkte blokken tellen samen
    pg.evaluate("go(() => { ui.tab = 'log'; ui.sid = '2026-11-25-b'; })"); pg.wait_for_selector("#tkintro")
    ok(pg.locator(".tkblk").count() == 5 and pg.locator(".tkblk [data-tick]").count() == 5 and pg.locator(".tkblk .presc").count() == 5, f"logger: afvinkblokken met voorschrift ({pg.locator('.tkblk').count()})")
    ok("rust" in pg.inner_text(".tkblk") and "RIR" in pg.inner_text(".tkblk") and pg.locator(".tkblk .tkalt [data-pickex]").count() >= 3, "afvinkblok: reps, RIR, rust en alternatieven")
    # echte telling; de Strava-koppeling van deze sessie gaat tijdelijk uit, anders telt alles al als gedaan
    cnt = pg.evaluate("""(() => { const mw = matchWeek; matchWeek = w => { const m = mw(w); m.by = Object.assign({}, m.by); delete m.by['2026-11-25-b']; return m; };
      const r = () => weekGroupSets('2026-11-23').rug||0; const d0 = S.done['2026-11-25-b']; delete S.done['2026-11-25-b'];
      const a = r(); S.sets.push({id:'t|PU|1', date:'2026-11-25', sid:'2026-11-25-b', code:'PU', pc:'B0', kg:10, reps:6, rir:2, ts:1}); const b = r();
      S.done['2026-11-25-b'] = {tk:{B2:1}}; const c = r(); S.done['2026-11-25-b'] = {d:true}; const d = r();
      S.sets = S.sets.filter(x => x.id !== 't|PU|1'); if(d0) S.done['2026-11-25-b'] = d0; else delete S.done['2026-11-25-b']; matchWeek = mw; return [a, b, c, d]; })()""")
    a0 = cnt[0]; ok(cnt == [a0, a0 + 1, a0 + 4, a0 + 4], f"afvinken: gelogde set telt, afgevinkt blok telt 3 voorgeschreven sets, afgeronde sessie telt open afvinkblokken mee ({cnt})")
    r1 = pg.evaluate("weekGroupSets('2026-11-23').rug||0")
    pg.click("#ex_B2 [data-tick]"); pg.wait_for_timeout(80)
    ok(store(pg)["done"]["2026-11-25-b"]["tk"] == {"B2": 1} and pg.locator("#ex_B2.tkblk.on").count() == 1, "afvinken: vinkje bewaard bij de sessie")
    pg.click("#ex_B2 [data-tick]"); pg.wait_for_timeout(80)
    ok(pg.evaluate("weekGroupSets('2026-11-23').rug||0") == r1 and "tk" not in store(pg)["done"]["2026-11-25-b"], "afvinken is terug te draaien")
    pg.click("#ex_B3 [data-tklog]"); pg.wait_for_timeout(80)
    ok(pg.locator("#ex_B3.exfocus").count() == 1, "afvinkblok: toch loggen opent de invoer")
    pg.evaluate("S.sets = S.sets.filter(x => x.id !== 't|PU|1'); ui.tkLog = {}; save()")
    tp = pg.evaluate("(() => { S.settings.tpace = 240; const x = tpSuggest(); S.settings.tpace = null; return x && x.nw; })()"); ok(tp and 265 <= tp <= 290, f"drempelvoorstel uit recente wedstrijd ({tp})")
    ok(pg.evaluate("sheetU('all=1','https://x/exec','abc')") == "https://x/exec?k=abc&all=1" and pg.evaluate("sheetU('', 'https://x/exec', '')") == "https://x/exec?", "sleutel gaat mee naar het Sheet-script")
    tab(pg, "meer"); ok(pg.locator("#s_key").count() == 1, "sleutelveld in instellingen")
    sp = pg.evaluate("""(async () => { const f0 = window.fetch, u0 = S.settings.sheetUrl, q0 = S.queue; S.settings.sheetUrl = 'https://x/exec'; S.queue = [];
      window.fetch = async u => ({ json: async () => String(u).includes('all=1') ? {set:[{id:'remote|SQ|1', date:'2026-11-20', data: JSON.stringify({id:'remote|SQ|1', date:'2026-11-20', sid:'zz', code:'SQ', kg:70, reps:5, ts:1})}]} : {ok:true} });
      const r = await syncPull(true); const has = S.sets.some(x => x.id === 'remote|SQ|1'); const again = await syncPull(false);
      S.sets = S.sets.filter(x => x.id !== 'remote|SQ|1'); window.fetch = f0; S.settings.sheetUrl = u0; S.queue = q0; const p = S.settings.pullOk; S.settings.pullOk = 0; save();
      return [r && r.changed, has, again, p > 0]; })()""")
    ok(sp == [True, True, None, True], f"ophalen uit de Sheet: nieuwe set komt binnen, niet vaker dan eens per 2 minuten {sp}")
    # Back-up, herstel, ongedaan maken
    # v4.13: geen sleutels of Sheet-URL in de back-upcode
    pg.evaluate("(() => { S.settings.hrKey = 'YK1:geheimeHrSleutel'; S.settings.sheetKey = 'geheimeSheetSleutel'; S.settings.sheetUrl = 'https://geheim.test/exec'; })()")
    tab(pg, "meer"); pg.click("#x_json"); code = pg.input_value("#x_out"); ok(code.startswith("YC1:"), "back-upcode gemaakt")
    dec = pg.evaluate("c => decodeURIComponent(escape(atob(c.slice(4))))", code)
    ok(not any(x in dec for x in ("geheimeHrSleutel", "geheimeSheetSleutel", "geheim.test", "hrKey", "sheetKey", "sheetUrl")), "back-upcode bevat geen sleutels of Sheet-URL")
    ok(pg.evaluate("S.settings.hrKey") == "YK1:geheimeHrSleutel", "back-up maken laat de sleutels op dit toestel staan")
    pg.evaluate("(() => { S.settings.hrKey = ''; S.settings.sheetKey = ''; S.settings.sheetUrl = ''; save(); })()")
    ok(store(pg)["settings"]["lastBackup"], "laatste back-up vastgelegd")
    n = len(store(pg)["sets"])
    pg.evaluate("localStorage.removeItem('yorick-coach')"); pg.reload(); tab(pg, "meer")
    pg.fill("#r_in", code); pg.click("#r_go"); pg.click("#r_go")
    ok(len(store(pg)["sets"]) == n, "herstel uit back-upcode werkt")
    st = store(pg)["settings"]; ok(not st.get("hrKey") and not st.get("sheetKey") and not st.get("sheetUrl"), "herstel op leeg toestel: sleutels opnieuw invullen")
    r = pg.evaluate("(c => { S.settings.sheetKey = 'lokaal'; const o = parseBackup(c); S.settings.sheetKey = ''; return o.settings.sheetKey; })", code)
    ok(r == "lokaal", "herstel houdt de sleutels van dit toestel")
    old = pg.evaluate("(() => { const o = JSON.parse(JSON.stringify(S)); o.settings.sheetKey = 'oud'; return 'YC1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))); })()")
    ok(pg.evaluate("c => parseBackup(c).settings.sheetKey", old) == "oud", "oude back-upcode met sleutel blijft herstelbaar")
    try: pg.evaluate("parseBackup('YC1:'+btoa('{}'))"); ok(False, "lege code geweigerd")
    except Exception: ok(True, "lege code geweigerd")
    tab(pg, "meer"); ok(pg.is_visible("#r_undo"), "‘herstel ongedaan maken’ beschikbaar")
    href = pg.get_attribute("#ics_sub", "href") or ""
    ok(pg.locator("#ics_off").count() == 0 and href.startswith("webcal:") and href.endswith("/ics/all.ics") and "openbaar" in pg.inner_text("#ics_card"), f"agenda-abonnement weer aan (besluit 27 december), webcal-link en melding dat hij openbaar is ({href})")
    if shots: pg.screenshot(path=str(OUT/"meer.png"))
    # Herstel uit Google Sheet (gemockt)
    sheet = {"set": [{"id": "s1", "date": "2026-11-17", "data": json.dumps({"id": "s1", "date": "2026-11-17", "sid": "2026-11-17-b", "code": "SQ", "kg": 70, "reps": 5, "ts": 1})}],
             "done": [{"id": "2026-11-17-a", "date": "2026-11-17", "data": {"d": True, "min": "40"}}],
             "move": [{"id": "2026-11-19-a", "date": "2026-11-20", "data": {"to": "2026-11-20"}}]}
    pg.route("https://sheet.test/**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(sheet)))
    pg.fill("#s_url", "https://sheet.test/exec"); pg.click("#s_save"); tab(pg, "meer")
    pg.click("#r_sheet"); pg.click("#r_sheet"); pg.wait_for_function("JSON.parse(localStorage.getItem('yorick-coach')).sets.length === 1")
    st = store(pg); ok(st["sets"][0]["kg"] == 70 and st["done"]["2026-11-17-a"]["min"] == "40" and st["moves"]["2026-11-19-a"] == "2026-11-20" and st["settings"]["sheetUrl"], "herstel uit Google Sheet (instellingen blijven)")
    pg.unroute("https://sheet.test/**")
    # v4.8: ontvangstbevestiging van het Sheet-script
    mode = {"ack": "ok"}; posted = []
    def sheet2(r):
        u = r.request.url
        if r.request.method == "POST":
            m = re.search(r"[?&]n=([^&]+)", u)   # v4.65: een POST zonder n= is de versieproef van de app; een oud script antwoordt dan geen JSON
            if not m: return r.fulfill(status=200, body="<html>fout</html>")
            posted.append(m.group(1)); return r.fulfill(status=200, body="ok")
        if "ping=1" in u: return r.fulfill(status=200, content_type="application/json", body=json.dumps({"v": 2, "ok": True}))
        if "ack=" in u:
            n = re.search(r"ack=([^&]+)", u).group(1)
            body = {"error": "sleutel onjuist of ontbreekt"} if mode["ack"] == "key" else {"v": 2, "ok": n in posted}
            return r.fulfill(status=200, content_type="application/json", body=json.dumps(body))
        return r.fulfill(status=200, content_type="application/json", body="{}")
    pg.route("https://sheet.test/**", sheet2)
    q = pg.evaluate("async () => { S.settings.sheetV = null; S.settings.syncOk = null; S.queue = []; enqueue('set', 'tq1', '2026-11-17', {a:1}); clearTimeout(syncT); await flush(); clearTimeout(syncT); return [S.queue.length, !!S.settings.syncOk, S.settings.syncErr, S.settings.sheetV]; }")
    ok(q == [0, True, "", 2] and posted, f"Sheet bevestigt ontvangst → wachtrij leeg ({q})")
    mode["ack"] = "key"
    q = pg.evaluate("async () => { enqueue('set', 'tq2', '2026-11-17', {a:2}); clearTimeout(syncT); await flush(); clearTimeout(syncT); return [S.queue.length, S.settings.syncErr]; }")
    ok(q[0] == 1 and "sleutel" in q[1], f"geweigerde sleutel: items blijven in de wachtrij ({q})")
    mode["ack"] = "ok"
    q = pg.evaluate("async () => { S.queue = []; S.settings.syncOk = null; S.settings.sheetV = 1; await flush(true); clearTimeout(syncT); return [!!S.settings.syncOk, S.settings.sheetV]; }")
    ok(q == [True, 2], f"Sync nu met lege wachtrij controleert de koppeling en ziet een bijgewerkt script ({q})")
    mode["ack"] = "key"; pg.evaluate("async () => { enqueue('set', 'tq2', '2026-11-17', {a:2}); clearTimeout(syncT); await flush(); clearTimeout(syncT); }")
    tab(pg, "meer"); ok("Sync naar Sheet mislukt" in pg.inner_text("#view") and "Laatst bevestigd" in pg.inner_text("#view"), "Meer toont syncfout en laatste bevestiging")
    pg.evaluate("S.queue[0].ts = Date.now() - 50*36e5; save()"); tab(pg, "vandaag")
    ok(pg.locator("[data-gomeer]").count() == 1, "Vandaag waarschuwt als de back-up > 48 uur achterloopt")
    pg.click("[data-gomeer]"); ok(pg.locator("#s_hrkey").count() == 1, "waarschuwing opent Meer")
    pg.evaluate("clearTimeout(syncT); S.queue = []; S.settings.syncErr = ''; save()"); pg.unroute("https://sheet.test/**")
    # v4.8: verzegelde hartslag uit strava.json ontsleutelen
    sys.path.insert(0, str(ROOT/"tools")); import strava_seal as sseal
    from cryptography.hazmat.primitives.asymmetric import ec
    def yk(k):
        nm = k.private_numbers(); t32 = lambda i: i.to_bytes(32, "big")
        return "YK1:" + sseal.b64(t32(nm.private_value) + t32(nm.public_numbers.x) + t32(nm.public_numbers.y))
    k1, k2 = ec.generate_private_key(ec.SECP256R1()), ec.generate_private_key(ec.SECP256R1())
    blob = sseal.seal(k1.public_key(), {"hr": 151, "dec": 4.2, "lhr": [150, None]})
    r = pg.evaluate("""async ([c, c2, b]) => { const st = {activities:[{id:'z', laps:[{m:1000,sec:300},{m:1000,sec:290}], x:[b], xk:['dec','hr','lhr']}]};
      const n = await openStrava(st, c); const a = st.activities[0]; const s1 = HRSTATE.st;
      await openStrava({activities:[{id:'y', x:[b]}]}, c2); const s2 = HRSTATE.st;
      await openStrava({activities:[{id:'w', x:[b]}]}, 'YK1:kapot'); const s3 = HRSTATE.st;
      await openStrava({activities:[{id:'v', x:[b]}]}, ''); const s4 = HRSTATE.st;
      const messy = ' '+c.slice(0, 40)+'\\n'+c.slice(40, 90)+' '+c.slice(90).replace(/-/g, '\u2011')+'\\n'; const st5 = {activities:[{id:'u', x:[b]}]};
      await openStrava(st5, messy); const s5 = [HRSTATE.st, st5.activities[0].hr];
      await openStrava({activities:[{id:'y', x:[b]}]}, c2); const w2 = HRSTATE.why || '';
      const s5b = s5; return [n, a.hr, a.dec, a.laps[0].hr, a.laps[1].hr === undefined, s1, s2, s3, s4, s5b, w2]; }""", [yk(k1), yk(k2), blob])
    ok(len(r) == 11 and ("hoort niet bij" in r[10] or "andere sleutel" in r[10]), f"zelftest bij verkeerde sleutel: browser ok, sleutel hoort niet bij de data ({r[-1:]})")
    r = r[:10]
    ok(r == [1, 151, 4.2, 150, True, "ok", "verkeerde sleutel", "ongeldig", "geen sleutel", ["ok", 151]], f"hartslag ontsleutelen met sleutel; foute/geen sleutel netjes gemeld ({r})")
    # v4.65 (R2): versleuteld schema. Met sleutel open, zonder of met een verkeerde sleutel de openbare reserve, zonder reserve een duidelijke melding.
    import plan_seal as pseal
    with tempfile.TemporaryDirectory() as td:
        pout = pathlib.Path(td)/"ps.json"; pseal.build(ROOT/"plan.json", k1.public_key(), pout); sealed_body = pout.read_text()
    ok("Easy" not in sealed_body and "drempel" not in sealed_body, "versleuteld schema bevat geen leesbare sessienamen")
    pg.route("**/plan.sealed.json", lambda r: r.fulfill(status=200, content_type="application/json", body=sealed_body))
    r = pg.evaluate("""async ([c, c2]) => { const keep = S.settings.hrKey, n0 = PLAN.weeks.length, res = [];
      for(const k of [c, c2, '']){ S.settings.hrKey = k; await loadPlan(); res.push([PLANSRC.st, PLANSRC.why, PLAN ? PLAN.weeks.length : 0]); }
      S.settings.hrKey = keep; return [n0, res]; }""", [yk(k1), yk(k2)])
    n0 = r[0]
    ok(r[1] == [["versleuteld", "", n0], ["reserve", "sleutel past niet", n0], ["reserve", "geen sleutel", n0]], f"schema: versleuteld met sleutel, anders openbare reserve met reden ({r[1]})")
    pg.route("**/plan.json", lambda r: r.fulfill(status=404, body=""))
    r = pg.evaluate("""async () => { const keep = S.settings.hrKey; S.settings.hrKey = ''; await loadPlan(); const a = [PLANSRC.st, PLANSRC.why, PLAN === null];
      ui.tab = 'vandaag'; render(); const t = document.getElementById('view').innerText; S.settings.hrKey = keep; return a.concat([/sleutel/.test(t)]); }""")
    ok(r == ["geen", "geen sleutel", True, True], f"schema zonder sleutel en zonder reserve: melding om de sleutel in te vullen ({r})")
    pg.unroute("**/plan.json"); pg.unroute("**/plan.sealed.json"); pg.evaluate("loadPlan().then(() => render())"); pg.wait_for_timeout(300)
    ok(pg.evaluate("!!PLAN && PLAN.weeks.length") == n0, "schema na de test weer geladen")
    # v4.65 (R2): Sheet-script v4. Sleutel in de body van een POST, nooit in de URL; een ouder script valt terug op GET.
    log, got = [], {}
    def sheet4(route):
        rq = route.request; log.append([rq.method, rq.url, rq.post_data or ""])
        if rq.method == "POST":
            b = json.loads(rq.post_data or "{}")
            if b.get("k") != "abc": return route.fulfill(status=200, content_type="application/json", body=json.dumps({"error": "sleutel onjuist of ontbreekt"}))
            if "get" in b:
                q = dict(x.split("=") for x in b["get"].split("&"))
                if "ping" in q: return route.fulfill(status=200, content_type="application/json", body=json.dumps({"v": 4, "post": 1, "ok": True}))
                if "ack" in q: return route.fulfill(status=200, content_type="application/json", body=json.dumps({"v": 2, "ok": q["ack"] in got}))
                return route.fulfill(status=200, content_type="application/json", body="{}")
            got[b.get("n")] = len(b.get("items") or []); return route.fulfill(status=200, body="ok")
        return route.fulfill(status=200, content_type="application/json", body=json.dumps({"error": "alleen POST"}))
    pg.route("https://sheet4.test/**", sheet4)
    r = pg.evaluate("""async () => { const keep = JSON.stringify(S.settings), q0 = S.queue.slice(); clearTimeout(syncT);
      Object.assign(S.settings, {sheetUrl:'https://sheet4.test/exec', sheetKey:'abc', sheetV:null, sheetPost:false, syncErr:''}); S.queue = [{kind:'done', id:'t1', date:'2026-01-01', data:{d:true}, ts:Date.now()}];
      await flush(true); const a = [S.queue.length, S.settings.sheetPost, S.settings.syncErr];
      S.settings = Object.assign(S.settings, JSON.parse(keep)); S.queue = q0; save(); return a; }""")
    ok(r == [0, True, ""], f"script v4: batch via POST bevestigd en uit de wachtrij ({r})")
    ok(log and not any("k=abc" in u for _, u, _ in log) and all(m == "POST" for m, _, _ in log), f"sleutel nooit in de URL, alleen POST ({[m + ' ' + u[-30:] for m, u, _ in log][:4]})")
    pg.unroute("https://sheet4.test/**")
    old = {"n": set()}
    def sheet2(route):
        rq = route.request; u = rq.url
        if rq.method == "POST":
            if "k=abc" not in u: return route.fulfill(status=200, body="sleutel onjuist")
            m = re.search(r"[?&]n=([^&]+)", u)
            if not m: return route.fulfill(status=200, body="<html>fout</html>")
            old["n"].add(m.group(1)); return route.fulfill(status=200, body="ok")
        if "k=abc" not in u: return route.fulfill(status=200, content_type="application/json", body=json.dumps({"error": "sleutel onjuist of ontbreekt"}))
        if "ping=1" in u: return route.fulfill(status=200, content_type="application/json", body=json.dumps({"v": 2, "ok": True}))
        m = re.search(r"ack=([^&]+)", u)
        return route.fulfill(status=200, content_type="application/json", body=json.dumps({"v": 2, "ok": bool(m and m.group(1) in old["n"])}))
    pg.route("https://sheet2.test/**", sheet2)
    r = pg.evaluate("""async () => { const keep = JSON.stringify(S.settings), q0 = S.queue.slice(); clearTimeout(syncT);
      Object.assign(S.settings, {sheetUrl:'https://sheet2.test/exec', sheetKey:'abc', sheetV:null, sheetPost:false, syncErr:''}); S.queue = [{kind:'done', id:'t2', date:'2026-01-01', data:{d:true}, ts:Date.now()}];
      await flush(true); const a = [S.queue.length, S.settings.sheetPost, S.settings.syncErr];
      S.settings = Object.assign(S.settings, JSON.parse(keep)); S.queue = q0; save(); return a; }""")
    ok(r == [0, False, ""], f"ouder script: terugval op de oude route, batch bevestigd ({r})")
    pg.unroute("https://sheet2.test/**")
    # Rekenkern (unit)
    u = pg.evaluate("""() => { const r = {}; const S0 = S; S = blank();
      const e = {s:3, lo:6, hi:8, rir:2}; const mk = (kg,reps,rir) => ({kg,reps,rir});
      r.up = suggest(e,'SQ',[mk(60,8,2),mk(60,8,2),mk(60,8,3)]).kg; r.stay = suggest(e,'SQ',[mk(60,8,0),mk(60,8,1),mk(60,8,1)]).kg;
      r.down = suggest(e,'SQ',[mk(60,4,0),mk(60,4,0),mk(60,3,0)]).kg; r.first = suggest(e,'SQ',null).kg;
      r.alt = [altKm({km:20},'Ingekort tot 65%'), altKm({km:20},'Fiets KICKR'), altKm({km:20},'Easy 30–42 min'), altKm({km:20},null)];
      r.wk = [weekIdOf('2026-11-17'), weekIdOf('2027-01-01'), weekIdOf('2026-12-28')]; r.t = [parseTime('1:55'), parseTime('4:10:00'), parseTime('50')];
      r.num = [num('62,5'), num(''), num('x')];
      S.daily['2026-11-30'] = {rd:58}; r.adv1 = advice('2026-11-30').lvl; S.daily['2026-11-30'] = {rd:80, sl:85}; r.adv2 = advice('2026-11-30').lvl;
      S.daily['2026-11-30'] = {rd:80, pain:5}; r.adv3 = advice('2026-11-30').lvl;
      const ses = {t:'run', title:'Easy 8 km', date:'2026-11-30', km:8}; r.ez = [!!easyFlag(ses,{sport:'Run',km:8,sec:2700,hr:152}), !!easyFlag(ses,{sport:'Run',km:8,sec:2700,hr:135})];
      r.ms = matchScore({t:'run', title:'Easy', date:'2026-11-30'}, {sport:'Run', date:'2026-11-30', name:'x'}) > matchScore({t:'run', title:'Easy', date:'2026-11-30'}, {sport:'Ride', date:'2026-11-30', name:'x'});
      const iv = intervalEval({tgt:{pace:[280,285]}}, {laps:[{m:1000,sec:282},{m:400,sec:200},{m:1000,sec:283},{m:400,sec:200},{m:1000,sec:300}]}); const ivx = intervalEval({title:'5 × 6 min', tgt:{pace:[273,280]}}, {laps:[400,400,400,400,400,400,400,400].flatMap(m => [{m, sec:100}, {m:100, sec:90}])}); r.ivx = ivx ? [!!ivx.other, ivx.good, ivBars(ivx)] : null; const ar = n => ({sport:'Run', date:n[0], km:n[1], sec:n[2], hr:n[3], hm:n[4]||0});
      const AR = aeroRuns([ar(['2026-10-02',8,2880,140]), ar(['2026-10-05',8,2880,140]), ar(['2026-10-09',8,2880,140]), ar(['2026-10-12',8,2880,170]), ar(['2026-10-14',3,1080,140]), ar(['2026-10-16',8,2880,140,200]), ar(['2026-10-18',8,2880,100]), Object.assign(ar(['2026-10-20',8,2880,140]), {race:true}), ar(['2026-12-03',8,2700,140])]);
      const AM = aeroMonths(AR, '2026-12-20'); r.aero = [AR.length, AM.map(x => x.v.length), Math.round(AM[0].med*1000), (aeroSvg(AM, 145).match(/<circle class="m few"/g)||[]).length];
      r.iv = iv ? [iv.txt.startsWith('3 werkronden'), iv.good, (ivBars(iv).match(/<circle class="(ok|s|f)"/g)||[]).length, (ivBars(iv).match(/<circle class="s"/g)||[]).length] : null;
      S = S0; return r; }""")
    ok(u["up"] == 62.5 and u["stay"] == 60 and u["down"] == 57.5 and u["first"] is None, f"unit: dubbele progressie {u['up'],u['stay'],u['down'],u['first']}")
    ok(u["alt"][0] == 13 and u["alt"][1] == 0 and u["alt"][3] == 20, f"unit: altKm {u['alt']}")
    ok(u["wk"] == ["2026-W47", "2026-W53", "2026-W53"], f"unit: weeknummers ISO {u['wk']}")
    ok(pg.evaluate("[tmFormat('5230'), tmFormat('052'), tmParse('45','s'), tmParse('45','h'), tmParse('4:23','s')]") == ["52:30", "0:52", 45, 2700, 263], "unit: tijdmasker en parse") ; ok(u["t"][0] == 115 and u["t"][1] == 15000, f"unit: parseTime {u['t']}")
    ok(u["num"][0] == 62.5 and u["num"][1] is None, f"unit: num {u['num']}")
    ok(u["ivx"] == [True, None, ""], f"unit: vervangen training (8 × 400 m i.p.v. 5 × 6 min) krijgt geen tempo-oordeel {u['ivx']}")
    ok([u["adv1"], u["adv2"], u["adv3"]] == ["rood", "groen", "rood"], f"unit: advies {u['adv1'],u['adv2'],u['adv3']}")
    ok(u["ez"] == [True, False] and u["ms"], f"unit: easyFlag/matchScore {u['ez'], u['ms']}")
    ok(u["aero"] == [4, [3, 0, 1], 1190, 1], f"unit: aerobe efficiëntie filtert (hard, kort, heuvel, foute HF, wedstrijd) en telt per maand {u['aero']}")
    ok(u["iv"] == [True, False, 3, 1], f"unit: intervalbeoordeling {u['iv']}")
    # v4.51: synchronisatie in twee richtingen
    mg = pg.evaluate("""(() => { const S0 = S; S = migrate(JSON.parse(JSON.stringify(S0)));
      S.sets = [{id:'L1', sid:'x', code:'SQ', reps:5, kg:100, ts:1}, {id:'P1', sid:'x', code:'SQ', reps:5, kg:100, ts:1}, {id:'ONLY', sid:'x', code:'BP', reps:8, kg:60, ts:1}];
      S.daily = {'2026-12-01': {rd:70, ts:500}, '2026-12-02': {rd:60, ts:100}}; S.exskip = {'s1|B1': true, 's1|B2': true, 's2|B0': true}; S.moves = {'s3': '2026-12-05'};
      S.queue = [{kind:'set', id:'P1', ts:9}]; S.done = {}; S.rt = {}; S.mob = [];
      const row = (id, x) => ({id, date:'', data: JSON.stringify(x)});
      const d = {set:[row('L1', {id:'L1', sid:'x', code:'SQ', reps:5, kg:100, ts:1, del:true}), row('P1', {id:'P1', sid:'x', code:'SQ', reps:3, kg:90, ts:1}), row('R1', {id:'R1', sid:'x', code:'RDL', reps:6, kg:80, ts:2})],
        daily:[row('2026-12-01', {rd:50, ts:400}), row('2026-12-02', {rd:66, ts:200})], done:[row('s9', {d:true, ts:5})],
        sessmod:[row('s1', {exskip:{'s1|B3': true}})], move:[row('s3', {to:null})], routine:[row('2026-12-02', {rek: 7})], mob:[row('2026-12-01', {date:'2026-12-01', heup:3})], kapot:[{id:'z', data:'{oeps'}]};
      const ch = mergeRemote(d), g = id => S.sets.find(x => x.id === id) || {};
      const r = [ch, !!g('L1').del, g('P1').kg, g('R1').kg, !!g('ONLY').id, S.daily['2026-12-01'].rd, S.daily['2026-12-02'].rd, !!S.done.s9, Object.keys(S.exskip).sort().join(','), S.moves.s3 || null, S.rt['2026-12-02'].rek, S.mob.length, mergeRemote(d)];
      const f = fromSheet(d); r.push(f.mob.length, !!f.rt['2026-12-02']); S = S0; return r; })()""")
    oq = pg.evaluate("""(() => { const S0 = S; S = migrate(JSON.parse(JSON.stringify(S0))); S.settings.sheetUrl = '';
      const row = (id, x) => ({id, date:id, data: JSON.stringify(x)});
      S.daily = {'2026-12-22': {rd:81, sl:77, hrv:50, rhr:48, src:'oura', ts:900}, '2026-12-21': {rd:70, legs:3, note:'kuit stijf', ts:100}};
      S.queue = [{kind:'daily', id:'2026-12-22', data:S.daily['2026-12-22'], ts:900}];
      mergeRemote({daily:[row('2026-12-22', {legs:4, pains:{kuit:2}, note:'slecht geslapen', ts:500}), row('2026-12-21', {rd:70, sl:70, src:'oura', ts:300})]});
      const a = S.daily['2026-12-22'], b = S.daily['2026-12-21'], q = id => (S.queue.find(x => x.kind === 'daily' && x.id === id) || {}).data || {};
      const r = [a.legs, a.note, a.rd, q('2026-12-22').note, b.note, b.sl, q('2026-12-21').note]; S = S0; return r; })()""")
    sid_ = pg.evaluate("""(() => { const S0 = S; S = migrate(JSON.parse(JSON.stringify(S0))); S.queue = []; S.daily = {}; S.rt = {};
      const d = {daily:[{id:'Wed Dec 23 2026 00:00:00 GMT+0100 (Midden-Europese standaardtijd)', data: JSON.stringify({legs:3, ts:100})}, {id:'Wed Dec 23 2026 00:00:00 GMT+0100 (Midden-Europese standaardtijd)', data: JSON.stringify({legs:5, note:'later', ts:200})}, {id:'Tue Dec 22 2026 00:00:00 GMT+0100', data: JSON.stringify({legs:2, ts:50})}],
        routine:[{id:'Mon Dec 21 2026 00:00:00 GMT+0100', data: JSON.stringify({rek: 1})}], set:[{id:'2026-12-22-a|SQ|1', data: JSON.stringify({id:'2026-12-22-a|SQ|1', ts:1})}]};
      mergeRemote(d); const f = fromSheet(d);
      const r = [Object.keys(S.daily).sort().join(','), S.daily['2026-12-23'].legs, S.daily['2026-12-23'].note, !!S.rt['2026-12-21'], f.daily['2026-12-23'].legs, sheetId('2026-12-22-a|SQ|1'), sheetId('2026-W52')]; S = S0; return r; })()""")
    ok(sid_ == ["2026-12-22,2026-12-23", 5, "later", True, 5, "2026-12-22-a|SQ|1", "2026-W52"], f"Sheet-datums: datumcel wordt weer een dag, dubbele rijen tellen de nieuwste, andere ids blijven gelijk {sid_}")
    ok(oq == [4, "slecht geslapen", 81, "slecht geslapen", "kuit stijf", 70, "kuit stijf"], f"ochtendcheck: alleen-Oura overschrijft nooit je eigen invoer, ook niet in de Sheet; de volledige versie gaat terug {oq}")
    ok(mg == [True, True, 100, 80, True, 70, 66, True, "s1|B3,s2|B0", None, 7, 1, False, 1, True], f"unit: samenvoegen met de Sheet: wachtrij wint, nieuwste tijdstempel wint, niets lokaals weg, per sessie vervangen; tweede keer verandert niets {mg}")

# ---------- v4.74 (P0b): veiligheidspoort achter de vlag ----------
def veilig_checks(b, srv, cur, FIXED, label):
    import subprocess, datetime as dt
    if label.endswith("Chromium"):
        r = subprocess.run(["node", "--test", str(pathlib.Path(cur) / "tests" / "veilig_test.js")], capture_output=True, text=True)
        ok(r.returncode == 0, f"{label}: logica van de poort (node --test, I1–I6, I8, I9, I11–I13, I16, overrulen) " + (r.stdout.strip().splitlines()[-8:] and "") + ("" if r.returncode == 0 else r.stdout[-600:]))
    ctx = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.clock.set_fixed_time(FIXED); srv.dir = cur; pg.goto(srv.url); pg.wait_for_selector("#tabs")
    ok(pg.evaluate("S.settings.veilig2 === true && Array.isArray(S.veilig.meld)"), f"{label}: v4.74.7 vlag standaard aan")
    ok(pg.evaluate("(() => { S.settings.veilig2 = false; VEILIG.meld(S, {signalen: ['borst']}); const r = veiligPoort({items:[{k:'pogo'}]}, 'test'); S.veilig = VEILIG.leeg(); return r })()") is True, f"{label}: vlag uit in Meer: de poort laat alles door (productieregels blijven)")
    pg.evaluate("S.settings.veilig2 = true; VEILIG.meld(S, {signalen: ['borst']}); save()")
    pg.evaluate("hmOpenRt('NA_DUUR')"); pg.wait_for_selector("#hm [data-rt]", timeout=20000); pg.wait_for_timeout(300)
    if pg.locator('#hm [data-start]').count(): pg.click('#hm [data-start]')
    pg.wait_for_selector("#vlg", timeout=5000)
    ok("Bel 112" in pg.inner_text("#vlg") and not pg.evaluate("!!window.__sp"), f"{label}: I1 alarmsignaal: module start niet en toont 112")
    pg.evaluate("vlgDicht(); hmSluit && hmSluit()")
    for src, js in [("directe link", "__hm.open('AVOND')"), ("Vandaag-knop", "rpStart('WU_RUNE', 'WU_RUNE@x', today())")]:
        pg.evaluate("vlgDicht()")
        try: pg.evaluate(js)
        except Exception: pass
        if src == "directe link":
            pg.evaluate("hmOpen()"); pg.wait_for_timeout(300); pg.evaluate("__hm.open('AVOND')"); pg.wait_for_timeout(200)
            if pg.locator('#hm [data-start]').count(): pg.click('#hm [data-start]')
        pg.wait_for_timeout(300); ok(pg.locator("#vlg").count() == 1 and not pg.evaluate("!!window.__sp") and not pg.locator("#rp.show").count(), f"{label}: I8 ook via {src} dezelfde blokkade")
        pg.evaluate("vlgDicht(); try{ hmSluit() }catch(e){}")
    pg.reload(); pg.wait_for_selector("#tabs"); pg.clock.set_fixed_time(FIXED + dt.timedelta(days=9)); pg.reload(); pg.wait_for_selector("#tabs")
    ok(pg.evaluate("VEILIG.evalueer(veiligCtx(), {items:[{k:'catcow'}]}).status") == "URGENT", f"{label}: I11 na herladen en 9 dagen later staat de blokkade er nog")
    ok(pg.evaluate("JSON.parse(localStorage.getItem('yorick-coach')).veilig.blok.length") == 1, f"{label}: I17 de melding staat in de gewone opslag (gaat mee in de back-up)")
    ok(not pg.evaluate("VEILIG.herbeoordeel(S, S.veilig.blok[0].id, {door:'zelf', tekst:'gaat wel'}).ok"), f"{label}: zelf herbeoordelen sluit een acuut signaal niet")
    pg.evaluate("VEILIG.herbeoordeel(S, S.veilig.blok[0].id, {door:'zorgverlener', tekst:'huisarts: niets acuuts'}); save()")
    # I7: nieuwe klacht tijdens een routine
    pg.evaluate("vlgDicht(); hmOpenRt('WU_RUNQ')"); pg.wait_for_selector("#hm [data-rt]", timeout=20000); pg.wait_for_timeout(300)
    if pg.locator('#hm [data-start]').count(): pg.click('#hm [data-start]')
    pg.wait_for_function("!!window.__sp", timeout=8000)
    pg.evaluate("HMAPP.pijn('Kuit L', 2)"); pg.wait_for_timeout(300)
    ok(pg.locator("#vlg").count() == 1 and pg.evaluate("window.__sp.paused"), f"{label}: I7 nieuwe klacht tijdens een routine: speler pauzeert en de poort legt uit waarom")
    # I10: hervatten na vergrendelen (pauze 'venster') gaat opnieuw door de poort; herstel van een opgeslagen stand ook
    pg.evaluate("vlgDicht(); S.veilig = VEILIG.leeg(); setPains(today(), {}); save(); window.__sp && window.__sp.pause('venster')")
    pg.evaluate("VEILIG.meld(S, {plek: 'Kuit R', score: 2, nieuw: true}); save(); window.__sp.resume()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("window.__sp.paused") and pg.locator("#vlg").count() == 1, f"{label}: I10 hervatten na vergrendelen met een nieuwe klacht: speler blijft gepauzeerd, poort legt uit")
    ok(pg.evaluate("(sp => sp.herstel({rt: sp.rt.id, rec: sp.rec.map(() => ({})), i: 0}))(window.__sp)") is False, f"{label}: I10 herstel van een opgeslagen stand gaat ook door de poort")
    pg.evaluate("vlgDicht(); S.veilig = VEILIG.leeg(); save(); window.__sp.resume()"); pg.wait_for_timeout(200)
    ok(not pg.evaluate("window.__sp.paused"), f"{label}: I10 zonder klacht hervat de speler gewoon")
    pg.evaluate("try { window.__sp.close ? window.__sp.close() : null } catch(e){}; try { hmSluit() } catch(e){}")
    # I9: losse oefening uit bibliotheek, favoriet of alternatief (data-ex) gaat via dezelfde poort
    pg.evaluate("hmOpen()"); pg.wait_for_selector("#hm [data-rt]", timeout=20000)
    pg.evaluate("window.__sp = null; const b = document.createElement('button'); b.dataset.ex = 'pressup'; document.querySelector('#hm').appendChild(b); b.click()"); pg.wait_for_timeout(300)
    ok(pg.locator("#vlg").count() == 1 and "fysio" in pg.inner_text("#vlg") and not pg.evaluate("!!window.__sp"), f"{label}: I9 losse oefening (bibliotheek, favoriet, alternatief) gaat door dezelfde poort")
    pg.evaluate("vlgDicht(); try { hmSluit() } catch(e){}")
    # C: ochtendcheck zonder nieuw of bekend → eerst een vraag, geen stille vrijgave
    pg.evaluate("vlgDicht(); S.veilig = VEILIG.leeg(); setPains(today(), {'Knie L': 3}); save()")
    ok(pg.evaluate("VEILIG.evalueer(veiligCtx(), {items:[{k:'stepdown'}]}).status") == "NEED_INFO", f"{label}: I15 ochtendcheck en poort sluiten aan: knie 3 uit de ochtendcheck, nieuw of bekend onbekend = eerst een vraag")
    pg.evaluate("veiligForm()"); ok(pg.locator("#vlg [data-sig]").count() == len(pg.evaluate("Object.keys(VEILIG.SIG)")), f"{label}: meldformulier toont elk signaal één keer")
    # v4.74.2 K1–K5: ochtendcheck, Coach, Herstel vandaag en rugkaart vragen de poort (alleen met de vlag aan)
    pg.evaluate("try { hmSluit() } catch(e){}; vlgDicht(); S.veilig = VEILIG.leeg(); setPains(today(), {}); S.daily[today()] = Object.assign(S.daily[today()] || {}, {rd: 90, sl: 85, legs: 4, pain: 0}); VEILIG.meld(S, {signalen: ['trombose']}); save()")
    pg.evaluate("S.settings.veilig2 = false"); a0 = pg.evaluate("advice(today())")
    ok(a0 and a0["lvl"] != "rood" and "Niet trainen" not in a0["txt"], f"{label}: K2 vlag uit: ochtendcheck ongewijzigd (alarm telt niet mee)")
    pg.evaluate("S.settings.veilig2 = true"); a1 = pg.evaluate("advice(today())")
    ok(a1["lvl"] == "rood" and a1["txt"].startswith("Vandaag niet trainen") and any("alarmsignaal" in w for w in a1["why"]), f"{label}: K2 alarmsignaal + readiness 90: ochtendcheck rood, niet trainen")
    s0 = pg.evaluate("briefRules({id: 'x', t: 'run', title: 't', ifthen: [['a','b'],['c','d'],['e','f'],['g','h'],['i','j']]}, today(), 'easy').map(r => r[0])")
    ok(s0[0].startswith("Open alarmsignaal") and len(s0) == 5, f"{label}: K5 Coach zet het open alarmsignaal bovenaan als-dan, ook bij vijf eigen regels")
    pg.evaluate("S.veilig = VEILIG.leeg(); VEILIG.meld(S, {plek: 'Scheen L', gebied: 'onderbeen', signalen: ['bot']})"); a2 = pg.evaluate("advice(today())")
    ok(a2["lvl"] == a0["lvl"] and any("rustig aan met: onderbeen" in w for w in a2["why"]), f"{label}: K3 botpijn: ochtendcheck noemt het gebied, kleur gelijk")
    t2 = pg.evaluate("advice(today()).txt"); c2 = pg.evaluate("['run', 'strength_lower'].map(t => briefRules({id: 'x', t, title: 't'}, today(), 'easy').map(r => r[0]).join('|'))")
    ok("Let wel op je onderbeen" in t2 and "zoals geschreven" not in t2.split("Let wel")[1] and all("Open melding voor onderbeen" in c for c in c2), f"{label}: v4.74.5 gebiedsblokkade: ochtendcheck zegt niet kaal 'zoals geschreven', Coach noemt het gebied bij hardlopen en kracht")
    pg.evaluate("S.veilig = VEILIG.leeg(); VEILIG.meld(S, {plek: 'Kuit L', gebied: 'onderbeen', score: 2, nieuw: true})")
    h1 = pg.evaluate("hmDagHtml(today(), {kop: 'Test', tekst: '', items: [{rt: 'MOB_ENKEL_A', wanneer: 'vanavond'}]})")
    ok('data-hmrt="MOB_ENKEL_A"' in h1 and "Liever overslaan" in h1, f"{label}: K1 (v4.74.7) nieuwe kuitklacht 2/10: Herstel vandaag houdt de enkelroutine, met het advies om over te slaan")
    pg.evaluate("vlgDicht(); rpClose(); S.veilig.toch = []; rpStart('MOB_ENKEL_A', 'MOB_ENKEL_A', today())"); pg.wait_for_timeout(150)
    ok(pg.locator('#vlg [data-vlg="toch"]').count() == 1 and not pg.locator("#rp.show").count(), f"{label}: v4.74.7 bij een klacht advies met de knop 'Voelt goed, toch doen'")
    pg.click('#vlg [data-vlg="toch"]'); pg.wait_for_timeout(200)
    ok(pg.locator("#rp.show").count() == 1 and not pg.locator("#vlg").count() and pg.evaluate("S.veilig.toch.length") == 1, f"{label}: v4.74.7 toch doen: de routine start meteen en de keuze is bewaard")
    pg.evaluate("rpClose()"); ok(pg.evaluate("veiligPoort(rtDef('MOB_ENKEL_A', today()), 'test')") is True, f"{label}: v4.74.7 toch doen geldt de rest van de dag voor die routine")
    pg.evaluate("VEILIG.meld(S, {signalen: ['borst']}); veiligPoort(rtDef('MOB_ENKEL_A', today()), 'test')"); pg.wait_for_timeout(100)
    ok(pg.locator("#vlg").count() == 1 and pg.locator('#vlg [data-vlg="toch"]').count() == 0 and "Bel 112" in pg.inner_text("#vlg"), f"{label}: v4.74.7 bij een alarmsignaal geen toch-knop, ook niet na een eerdere toch")
    pg.evaluate("vlgDicht(); S.veilig = VEILIG.leeg(); VEILIG.meld(S, {plek: 'Kuit L', gebied: 'onderbeen', score: 2, nieuw: true})")
    pg.evaluate("S.settings.veilig2 = false"); h0 = pg.evaluate("hmDagHtml(today(), {kop: 'Test', tekst: '', items: [{rt: 'MOB_ENKEL_A', wanneer: 'vanavond'}]})")
    ok('data-hmrt="MOB_ENKEL_A"' in h0, f"{label}: K1 vlag uit: kaart ongewijzigd")
    pg.evaluate("S.settings.veilig2 = true; S.veilig = VEILIG.leeg(); setPains(today(), {'Onderrug': 5}); VEILIG.meld(S, {plek: 'Onderrug', gebied: 'romp', score: 5, nieuw: true})")
    r1 = pg.evaluate("v6RugCard(today())")
    ok("data-rtstart" in r1 and "Open meldingen" in r1 and "5/10" in r1, f"{label}: K4 (v4.74.7) nieuwe rugklacht 5/10: rugkaart met advies en reden, starten mag; schaal /10")
    pg.evaluate("S.settings.veilig2 = false"); ok("data-rtstart" in pg.evaluate("v6RugCard(today())"), f"{label}: K4 vlag uit: rugkaart met startknop")
    pg.evaluate("S.veilig = VEILIG.leeg(); setPains(today(), {}); save()")
    # v4.74.4 (externe review, punten 7 en 10): niets overrulet een alarm; hervatten pas na een zorgverlener
    pg.evaluate("rpClose(); S.settings.veilig2 = true; S.veilig = VEILIG.leeg(); setPains(today(), {}); S.daily[today()] = Object.assign(S.daily[today()] || {}, {rd: 99, sl: 99, legs: 5, pain: 0}); VEILIG.meld(S, {signalen: ['trombose']}); save()")
    a3 = pg.evaluate("advice(today())"); g3 = pg.evaluate("veiligPoort(rtDef('AVOND', today()), 'test')"); pg.evaluate("vlgDicht()")
    ok(a3["lvl"] == "rood" and a3["txt"].startswith("Vandaag niet trainen") and g3 is False, f"{label}: review 7: readiness 99, slaap 99, benen 5: alarm blijft leidend in ochtendcheck en poort")
    r3 = pg.evaluate("VEILIG.herbeoordeel(S, S.veilig.blok[0].id, {door: 'zelf', tekst: 'gaat beter'})")
    ok(r3["ok"] is False and pg.evaluate("advice(today()).lvl") == "rood", f"{label}: review 10: zelf sluiten kan niet; dag blijft rood")
    r4 = pg.evaluate("(() => { const r = VEILIG.herbeoordeel(S, S.veilig.blok[0].id, {door: 'zorgverlener', tekst: 'huisarts: geen trombose'}); save(); return r })()")
    pg.reload(); pg.wait_for_selector("#tabs")
    ok(r4["ok"] and pg.evaluate("advice(today()).lvl") != "rood" and pg.evaluate("veiligPoort(rtDef('AVOND', today()), 'test')") is True and pg.evaluate("S.veilig.blok[0].herb[0].door") == "zorgverlener", f"{label}: review 10: na beoordeling door een zorgverlener (ook na herladen) mag trainen en de routine weer; vastgelegd wie")
    pg.evaluate("S.settings.veilig2 = true; S.veilig = VEILIG.leeg(); save()")
    # v4.74.3: progressie (F1) gekoppeld aan de vraag na 6 keer (B4b)
    def prog(vlag, meld=None, klik=()):
        pg.evaluate("rpClose(); S.settings.veilig2 = "+("true" if vlag else "false")+"; S.veilig = VEILIG.leeg(); S.mobLvl = {ENKEL: {l: 0, n: 0, h: []}}; window.mobVraag = () => true"+(("; VEILIG.meld(S, "+meld+")") if meld else ""))
        pg.evaluate("rpStart('MOB_ENKEL_A', 'MOB_ENKEL_A', today()); rpFinish()"); pg.wait_for_timeout(100)
        for k, w in klik: pg.click(f'#rp [data-vlg="prog"][data-k="{k}"][data-w="{w}"]')
        return pg.inner_text("#rp"), pg.locator("#rp [data-mobja]").count()
    tx, ja = prog(False); ok(ja == 1 and "Eerst twee vragen" not in tx, f"{label}: B4b vlag uit: vraag zoals in productie")
    tx, ja = prog(True); ok(ja == 0 and "Eerst twee vragen" in tx, f"{label}: F1 vlag aan: eerst reserve en ochtend, nog geen voorstel")
    tx, ja = prog(True, klik=(("reserve", "ruim"), ("ochtend", "gelijk"))); ok(ja == 1 and "10 seconden langer" in tx and "meet de app niet" in tx, f"{label}: F1 ruim over en ochtend gelijk: voorstel 10 s langer, met wat de app niet meet")
    pg.click("#rp [data-mobja]"); ok(pg.evaluate("S.mobLvl.ENKEL.l") == 1, f"{label}: F1 alleen na jouw ja verandert het niveau")
    tx, ja = prog(True, klik=(("reserve", "net"), ("ochtend", "gelijk"))); ok(ja == 0 and "reserve" in tx, f"{label}: F1 net gehaald: geen voorstel, met reden")
    tx, ja = prog(True, klik=(("reserve", "ruim"), ("ochtend", "weet"))); ok(ja == 0 and "ochtend" in tx, f"{label}: F1 ochtend onbekend: geen voorstel")
    tx, ja = prog(True, meld="{plek: 'Kuit L', gebied: 'onderbeen', score: 1, nieuw: false}", klik=(("reserve", "ruim"), ("ochtend", "gelijk"))); ok(ja == 0 and "klacht in dit gebied" in tx, f"{label}: F1 bekende kuitklacht 1/10: geen voorstel voor enkel & kuit")
    pg.evaluate("rpClose(); S.settings.veilig2 = true; S.veilig = VEILIG.leeg(); delete window.mobVraag; save()")
    ok(not errs, f"{label}: geen JS-fouten {errs[:3]}"); ctx.close()

# ---------- v4.73 (P0a): tijd en dosering uit de tekst van het plan, geen verzonnen herhalingen ----------
def dosis_checks(b, srv, cur, label):
    ctx = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block"); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    srv.dir = cur; pg.goto(srv.url); pg.wait_for_selector("#tabs"); pg.evaluate("hmOpen()"); pg.wait_for_selector("#hm [data-rt]", timeout=20000)
    W = lambda rid: pg.evaluate("(id => SPELER_BUILD(V3.ROUT[id]).W.map(w => ({n: w.name, mode: w.mode, t: w.target === Infinity ? -1 : w.target, reps: w.reps, side: w.side})))", rid)
    def stap(rid, f): return next((w for w in W(rid) if f(w)), None)
    e = stap("WU_RUNE", lambda w: "Eerste 10" in (w["n"] or "")); ok(e and e["mode"] == "sec" and e["t"] == 600, f"{label}: T01 eerste 10 min traag = 600 s ({e})")
    l = stap("WU_LONG", lambda w: "Eerste 15" in (w["n"] or "")); ok(l and l["mode"] == "sec" and l["t"] == 900, f"{label}: T01 eerste 15 min = 900 s ({l})")
    r = stap("WU_RACE", lambda w: "Laatste 5" in (w["n"] or "")); ok(r and r["t"] == 300, f"{label}: T01 laatste 5 min wedstrijd = 300 s ({r})")
    ok(not any(w["reps"] == 140 for rid in ["WU_RUNE", "WU_LONG"] for w in W(rid)), f"{label}: T01 nergens 140 herhalingen")
    ok(all(w["mode"] == "info" for rid in ["WU_LOWER", "WU_UPPER"] for w in W(rid) if "Opwarmset" in (w["n"] or "")), f"{label}: opwarmsets zijn een aanwijzing zonder timer, geen 2 herhalingen")
    y = [w for w in W("MOB_THOR_B") if "Y-T-W" in (w["n"] or "")]; ok(len(y) == 2 and sum(w["reps"] or 0 for w in y) == 36, f"{label}: T04 Y-T-W 2 x 6 per letter = 36 herhalingen ({[w['reps'] for w in y]})")
    bd = [w for w in W("RUG") if w["n"] == "Bird dog"]; ok(len(bd) == 6 and all(w["t"] >= 30 for w in bd), f"{label}: T03 bird dog telt de houdtijd per herhaling mee ({[w['t'] for w in bd]})")
    db = [w for w in W("RUG_B") if w["n"] == "Dead bug"]; ok(db and db[0]["reps"] == 12, f"{label}: dead bug 6 per kant = 12 herhalingen ({db[0]['reps'] if db else None})")
    ok(pg.evaluate("Object.values(V3.ROUT).every(r => SPELER_DUUR(r) > 0 && SPELER_BUILD(r).W.every(w => w.mode === 'info' || (w.target > 0 && w.target < 3600)))"), f"{label}: elke stap van elke routine heeft een duur tussen 0 en 1 uur, of is een aanwijzing")
    ok(not errs, f"{label}: geen JS-fouten {errs[:3]}"); ctx.close()

# ---------- v4.72: herstel en mobiliteit op Vandaag, en de rustige hint in de speler ----------
def vandaag_hm_checks(b, srv, cur, FIXED, label):
    ctx = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
    pg = ctx.new_page(); pg.clock.set_fixed_time(FIXED); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    srv.dir = cur; pg.goto(srv.url); pg.wait_for_selector("#tabs")
    # een dag met een loop (lopen heeft altijd warming-up en cooldown) zoeken in de week van FIXED
    d = pg.evaluate("(() => { for(let i = 0; i < 7; i++){ const d = addDays(today(), i); if(dayItems(d).some(x => x.s.t === 'run')) return d; } return null; })()")
    pg.clock.set_fixed_time(d + "T09:00:00"); pg.reload(); pg.wait_for_selector("#tabs")
    pg.wait_for_function("(() => { const e = document.getElementById('v6hmday_b'); return e && !/Even kijken/.test(e.textContent); })()", timeout=15000)
    ok(pg.locator(".v6wu .rtchip").count() == 2, f"{label}: bij een loop op Vandaag staan warming-up en cooldown")
    ok("ochtendcheck" in pg.inner_text("#v6hmday").lower() and pg.evaluate("document.querySelectorAll('script[src*=\"js/hm/\"]').length") > 0, f"{label}: Herstel vandaag zonder ochtendcheck vraagt eerst de check; de module laadde stil")
    pg.evaluate("setPains(today(), {'Kuit L': 5}); rerender()"); pg.wait_for_timeout(300)
    ok("geen extra routine" in pg.inner_text("#v6hmday"), f"{label}: bij pijn 5 stelt Herstel vandaag niets extra voor")
    pg.evaluate("setPains(today(), {}); S.daily[today()].legs = 4; save(); rerender()"); pg.wait_for_timeout(300)
    k = pg.evaluate("document.querySelector('.v6wu .rtchip').dataset.rtkey")
    pg.click(".v6wu .rtchip"); pg.wait_for_selector("#rp.show"); pg.evaluate("rpFinish()"); pg.wait_for_timeout(200)
    ok(pg.evaluate(f"rtDone(today(), '{k}')") and "@" in k, f"{label}: de warming-up registreert bij de sessie ({k})")
    # de dag na een lange duurloop: Na de duurloop, opent de routinekaart van de module
    d2 = pg.evaluate("(() => { for(let i = 0; i < 21; i++){ const d = addDays(today(), i); if(dayItems(d).some(x => x.s.t === 'run' && ((x.s.km||0) >= 18 || (x.s.min||0) >= 90))) return addDays(d, 1); } return null; })()")
    if d2:
        pg.clock.set_fixed_time(d2 + "T09:00:00"); pg.reload(); pg.wait_for_selector("#tabs"); pg.evaluate("S.daily[today()] = Object.assign(S.daily[today()] || {}, {legs: 4}); save(); rerender()")
        pg.wait_for_function("(() => { const e = document.getElementById('v6hmday_b'); return e && !/Even kijken/.test(e.textContent); })()", timeout=15000)
        txt = pg.inner_text("#v6hmday")
        if pg.locator('#v6hmday [data-hmrt="NA_DUUR"]').count():
            pg.click('#v6hmday [data-hmrt="NA_DUUR"]'); pg.wait_for_selector("#hm .v3sheet", timeout=15000)
            ok(True, f"{label}: de dag na een lange duurloop: Na de duurloop, en de knop opent de routinekaart")
            pg.evaluate("__hm.dicht(); hmSluit()")
        else: ok("Na de duurloop" in txt or "past" in txt, f"{label}: de dag na een lange duurloop geeft een advies ({txt[:80]!r})")
    ok(not errs, f"{label}: geen JS-fouten {errs[:3]}")
    ctx.close()

# ---------- v4.70 (I4, besluit B4b): langer houden pas na jouw ja ----------
def mob_checks(b, srv, cur, prev, FIXED, label):
    ctx = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
    pg = ctx.new_page(); pg.clock.set_fixed_time(FIXED); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    srv.dir = prev; pg.goto(srv.url); pg.wait_for_selector("#tabs")
    # verzonnen geschiedenis in de vorige versie: enkel 13×, heup 7×, thorax 5× (alleen testdata)
    pg.evaluate("""(() => { const add = (f, n, o) => { for(let i = 0; i < n; i++){ const d = addDays(today(), -(o + i*2)); (S.rt[d] = S.rt[d] || {})['MOB_'+f+'_A'] = 1; } };
      add('ENKEL', 13, 1); add('HEUP', 7, 2); add('THOR', 5, 30); save(); })()""")
    ids = "['MOB_ENKEL_A','MOB_HEUP_A','MOB_THOR_A','MOB_ACHTER_A']"
    old = pg.evaluate(f"(() => {{ const ds = [today(), addDays(today(), -10), addDays(today(), -25)]; return {ids}.map(id => ds.map(d => mobLevel(id, d))); }})()")
    srv.dir = cur; pg.reload(); pg.wait_for_selector("#tabs")
    new = pg.evaluate(f"(() => {{ const ds = [today(), addDays(today(), -10), addDays(today(), -25)]; return {ids}.map(id => ds.map(d => mobLevel(id, d))); }})()")
    ok(old == new and old[0][0] == 2 and old[1][0] == 1, f"{label}: na de upgrade blijven je houdtijden precies gelijk, ook in eerdere weken {new}")
    ok(pg.evaluate("S.mobLvl.ENKEL.l === 2 && S.mobLvl.HEUP.l === 1 && S.mobLvl.THOR.l === 0 && !mobVraag('HEUP')"), f"{label}: het niveau ligt vast; geen vraag direct na de upgrade")
    ok(pg.evaluate("S.settings.veilig2 === true && S.settings.veilig2v === 1"), f"{label}: v4.76.0 na de upgrade staan de veiligheidsregels één keer aan")
    pg.evaluate("S.settings.veilig2 = false; save()")   # hieronder de vraag zonder veiligheidsregels (B4b); met de regels: zie veilig_checks (F1)
    pg.evaluate("(() => { for(let i = 0; i < 6; i++){ const d = addDays(today(), -(40 + i)); (S.rt[d] = S.rt[d] || {}).MOB_HEUP_B = 1; } save(); })()")
    ok(pg.evaluate("mobLevel('MOB_HEUP_A') === 1 && mobVraag('HEUP')"), f"{label}: na 6 sessies gaat het niet vanzelf omhoog; de app gaat het vragen")
    pg.evaluate("setPains(today(), {'Kuit L': 5})")
    ok(not pg.evaluate("mobVraag('HEUP')"), f"{label}: op een dag met pijn van 4 of meer vraagt de app het niet")
    pg.evaluate("setPains(today(), {})")
    pg.evaluate("rpStart('MOB_HEUP_A', 'MOB_HEUP_A', today()); rpFinish()"); pg.wait_for_selector("#rp [data-mobja]")
    ok(pg.evaluate("rtDone(today(), 'MOB_HEUP_A')"), f"{label}: de routine is al geregistreerd terwijl de vraag openstaat")
    pg.click("#rp [data-mobja]"); pg.wait_for_timeout(150)
    ok(pg.evaluate("mobLevel('MOB_HEUP_A') === 2 && !mobVraag('HEUP') && JSON.parse(localStorage.getItem('yorick-coach')).mobLvl.HEUP.l === 2"),
       f"{label}: ja maakt het 10 s langer en wordt bewaard")
    ok(pg.evaluate("(() => { const y = addDays(today(), -1); return mobLevel('MOB_HEUP_A', y) === Math.min(2, Math.floor(mobCnt('HEUP', y) / 6)) && S.mobLvl.HEUP.h.length === 2; })()"), f"{label}: dagen vóór de overgang tellen zoals vroeger; je keuze staat met datum in de geschiedenis")
    pg.evaluate("(() => { for(let i = 0; i < 6; i++){ const d = addDays(today(), -(60 + i)); (S.rt[d] = S.rt[d] || {}).MOB_THOR_B = 1; } save(); })()")
    pg.evaluate("rpStart('MOB_THOR_A', 'MOB_THOR_A', today()); rpFinish()"); pg.wait_for_selector("#rp [data-mobnee]"); pg.click("#rp [data-mobnee]"); pg.wait_for_timeout(150)
    ok(pg.evaluate("mobLevel('MOB_THOR_A') === 0 && !mobVraag('THOR') && !document.querySelector('#rp.show')"), f"{label}: nog niet laat het zo en vraagt pas over 6 keer opnieuw")
    ok(not errs, f"{label}: geen JS-fouten {errs[:3]}")
    ctx.close()

# ---------- v4.67: Herstel en mobiliteit (sinds v4.70 zonder schakelaar) ----------
def reserve_checks(b, srv, cur, prev, FIXED, label):
    """R3b punt 9: voorwaarden om de openbare plan.json-reserve te mogen weghalen.
    Simuleert een site zonder plan.json (en zonder plan.json in de precache van sw.js), met een schema verzegeld met een testsleutel.
    Echte service worker, geen geblokkeerde SW. Controleert: PWA-upgrade, oude caches weg, data intact, versleutelde route,
    offline werken, nieuw toestel met back-up en sleutelherstel, en een verkeerde sleutel."""
    sys.path.insert(0, str(ROOT/"tools")); import plan_seal as pseal, strava_seal as sseal
    from cryptography.hazmat.primitives.asymmetric import ec
    k = ec.generate_private_key(ec.SECP256R1()); nm = k.private_numbers(); t32 = lambda i: i.to_bytes(32, "big")
    key = "YK1:" + sseal.b64(t32(nm.private_value) + t32(nm.public_numbers.x) + t32(nm.public_numbers.y))
    wrong = ec.generate_private_key(ec.SECP256R1()); wn = wrong.private_numbers()
    wkey = "YK1:" + sseal.b64(t32(wn.private_value) + t32(wn.public_numbers.x) + t32(wn.public_numbers.y))
    td = pathlib.Path(tempfile.mkdtemp()); nr = td/"site"
    shutil.copytree(cur, nr, ignore=shutil.ignore_patterns(".git", "tests", "node_modules", "*.md"))
    pseal.build(cur/"plan.json", k.public_key(), nr/"plan.sealed.json"); (nr/"plan.json").unlink()
    sw = (nr/"sw.js").read_text(); ok("'plan.json', " in sw, f"{label}: sw.js precachet plan.json nu nog (bij het weghalen van de reserve ook uit CORE halen)")
    (nr/"sw.js").write_text(sw.replace("'plan.json', ", ""))
    cache = lambda d: re.search(r"const CACHE = '([^']+)'", (d/"sw.js").read_text()).group(1)
    c_old, c_new = cache(prev), cache(cur)
    ctx = b.new_context(viewport={"width": 390, "height": 844}); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    srv.dir = prev; pg.goto(srv.url); pg.wait_for_selector("#tabs"); pg.evaluate("navigator.serviceWorker.ready.then(() => 1)"); pg.reload(); pg.wait_for_selector("#tabs")
    pg.evaluate("""k => { S.settings.hrKey = k; S.sets.push({id:'rsv1', date:'2026-11-16', code:'BSQ', kg:60, reps:8, rir:2, ts:Date.now()}); save(); }""", key)
    n_before = pg.evaluate("JSON.parse(localStorage['yorick-coach']).sets.length")
    srv.dir = nr; pg.reload(); pg.wait_for_selector("#tabs")
    ks = []
    for _ in range(60):
        pg.evaluate("navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => 0)")
        ks = pg.evaluate("caches.keys()")
        if ks == [c_new] and pg.evaluate("!!navigator.serviceWorker.controller"): break
        pg.wait_for_timeout(250)
    # vorige en huidige commit kunnen hetzelfde cachenummer hebben (bijv. alleen documentatie gewijzigd); dan is er geen oude cache om op te ruimen
    ok(ks == [c_new], f"{label}: PWA-upgrade zonder reserve: nieuwe service worker actief, {'oude cache weg' if c_old != c_new else 'één cache (zelfde nummer als de vorige commit)'} ({c_old} → {ks})")
    pg.reload(); pg.wait_for_selector("#tabs")
    r = pg.evaluate("[APP_VERSION, PLANSRC.st, PLAN ? PLAN.weeks.length : 0, JSON.parse(localStorage['yorick-coach']).sets.length, S.settings.hrKey === arguments[0]]".replace("arguments[0]", repr(key)))
    ok(r[1] == "versleuteld" and r[2] > 0 and r[3] == n_before and r[4], f"{label}: na de upgrade schema versleuteld open, gegevens en sleutel intact ({r[:4]})")
    ctx.set_offline(True); pg.reload(); pg.wait_for_selector("#tabs", timeout=8000); pg.wait_for_timeout(300)
    r = pg.evaluate("[PLANSRC.st, PLAN ? PLAN.weeks.length : 0]")
    ok(r[0] == "versleuteld" and r[1] > 0 and "Plan kon niet" not in pg.inner_text("#view"), f"{label}: offline opent het versleutelde schema uit de cache, zonder reserve ({r})")
    code = pg.evaluate("backupCode()"); ctx.set_offline(False)
    ok(key not in code and "rsv1" in pg.evaluate("c => JSON.stringify(parseBackup(c).sets)", code), f"{label}: back-upcode bevat je gegevens maar niet je sleutel")
    ctx.close()
    # nieuw toestel: geen sleutel, back-up terugzetten, sleutel opnieuw invullen
    c2 = b.new_context(viewport={"width": 390, "height": 844}); p2 = c2.new_page(); p2.on("pageerror", lambda e: errs.append(str(e)))
    p2.goto(srv.url); p2.wait_for_selector("#tabs"); p2.wait_for_timeout(300)
    r = [p2.evaluate("[PLANSRC.st, PLANSRC.why]"), p2.inner_text("#view")]
    ok(r[0] == ["geen", "geen sleutel"] and "Vul je sleutel" in r[1], f"{label}: nieuw toestel zonder sleutel: duidelijke melding, geen leeg of verzonnen schema ({r[0]})")
    r = p2.evaluate("""async ([c, w, k]) => { S = parseBackup(c); save(); const a = [S.settings.hrKey, S.sets.some(x => x.id === 'rsv1')];
      S.settings.hrKey = hrKeyClean(w); save(); await loadPlan(); a.push(PLANSRC.st, PLANSRC.why);
      S.settings.hrKey = hrKeyClean(k); save(); await loadPlan(); render(); a.push(PLANSRC.st, PLAN ? PLAN.weeks.length > 0 : false); return a; }""", [code, wkey, key])
    ok(r == ["", True, "geen", "sleutel past niet", "versleuteld", True], f"{label}: back-up terugzetten, verkeerde sleutel gemeld, juiste sleutel opent het schema ({r})")
    c2.close(); srv.dir = cur; shutil.rmtree(td, ignore_errors=True)
    ok(not errs, f"{label}: geen JS-fouten {errs[:3]}")

def hm_checks(b, srv, cur, prev, FIXED, label, shots=False, offline=False):
    """v4.67 (I1) en v4.68 (I3a): Herstel en mobiliteit achter de schakelaar S.settings.hm, binnen de app (js/hm-host.js)."""
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, service_workers="block")
    pg = ctx.new_page(); pg.clock.set_fixed_time(FIXED); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    srv.dir = prev; pg.goto(srv.url); pg.wait_for_selector("#tabs"); fill_prev(pg)
    srv.dir = cur; pg.goto(srv.url + "?snel=40"); pg.wait_for_selector("#tabs"); pg.wait_for_timeout(300)
    # v4.69 (I5): geen schakelaar meer; de module laadt pas als je hem opent
    # v4.72: op Vandaag laadt de module stil (voor 'Herstel vandaag'); geen venster en geen video's tot je hem opent
    ok(not pg.evaluate("!!document.getElementById('hm')") and pg.evaluate("document.querySelectorAll('video').length === 0 && !performance.getEntriesByType('resource').some(r => /media\\/hm\\//.test(r.name))"),
       f"{label}: na de upgrade geen venster en geen video's van de module tot je hem opent")
    tab(pg, "meer"); pg.wait_for_selector("#hm_open")
    ok(pg.locator("#s_hm").count() == 0 and (pg.locator("#v6hm").count() == 1 or not pg.evaluate("v6On()")), f"{label}: geen schakelaar meer, wel de ingang in Meer (Weergave en bij Routines)")
    raw = pg.evaluate("localStorage.getItem('yorick-coach')"); keys = pg.evaluate("Object.keys(localStorage).sort()")
    plan0 = pg.evaluate("JSON.stringify(PLAN.routines)")
    pg.click("#hm_open"); pg.wait_for_selector("#hm [data-rt]")
    ok(pg.locator("#hm [data-rt]").count() == pg.evaluate("Object.keys(PLAN.routines).length") >= 39, f"{label}: module toont alle routines uit je plan")
    ok(pg.evaluate("Object.keys(PLAN.routines).every(id => V3.ROUT[id] && V3.ROUT[id].n === PLAN.routines[id].n)"), f"{label}: naam en samenstelling komen uit plan.json (één bron)")
    ok(pg.evaluate("JSON.stringify(PLAN.routines)") == plan0, f"{label}: de module verandert het plan van de app niet (besluit B7 alleen in haar eigen kopie)")
    ok(pg.evaluate("Object.keys(PLAN.routines).every(id => ['plan','zelf','geblokt','aanbevolen'].includes(__hm.status(id).staat))"), f"{label}: elke routine krijgt een oordeel voor vandaag")
    if shots: pg.screenshot(path=str(OUT/"hm_lijst.png"))
    pg.click('#hm [data-rt="WU_BERG2"]'); pg.wait_for_selector("#hm [data-start]")
    if shots: pg.screenshot(path=str(OUT/"hm_kaart.png"))
    pg.click("#hm [data-start]")
    pg.wait_for_selector('.sp [data-a="play"]'); pg.click('.sp [data-a="play"]'); pg.wait_for_timeout(300)
    ok(pg.evaluate("!!window.__sp && __sp.w().k === 'anklerock'"), f"{label}: speler start de eerste oefening")
    if shots: pg.screenshot(path=str(OUT/"hm_speler.png"))
    pg.click('.sp [data-a="stop"]'); pg.click('.sp [data-a="einde"]'); pg.wait_for_selector('.sp [data-a="weg"]')
    ok("Niet geregistreerd" in pg.inner_text(".sp .hm-reg"), f"{label}: afbreken meldt dat er niets geregistreerd is")
    pg.click('.sp [data-a="weg"]'); pg.wait_for_timeout(300)
    ok(pg.locator(".sp").count() == 0 and pg.locator("#hm [data-rt]").count() > 0, f"{label}: afbreken brengt je terug naar de lijst")
    ok(pg.evaluate("localStorage.getItem('yorick-coach')") == raw and pg.evaluate("Object.keys(localStorage).sort()") == keys, f"{label}: openen en afbreken schrijven niets (opslag byte voor byte gelijk, geen nieuwe sleutels)")
    def afronden(rid):
        pg.click(f'#hm [data-rt="{rid}"]'); pg.click(f'#hm [data-start="{rid}"]'); pg.wait_for_selector('.sp [data-a="play"]'); pg.click('.sp [data-a="play"]')
        for _ in range(600):
            if pg.locator('.sp [data-a="weg"]').count(): break
            k = pg.locator('.sp [data-a="klaar"]:visible')
            if k.count():
                try: k.click(timeout=500)
                except Exception: pass
            pg.wait_for_timeout(100)
        zin = pg.inner_text(".sp .hm-reg"); pg.click('.sp [data-a="weg"]'); pg.wait_for_timeout(200); return zin
    rq = "S.queue.filter(q => q.kind === 'routine' && q.id === today()).length"
    q0 = pg.evaluate(rq)
    z1 = afronden("BRICK_T")
    ok("Geregistreerd" in z1 and pg.evaluate("Object.keys(S.rt[today()] || {}).join()") == "BRICK_T" and pg.evaluate(rq) == 1 and q0 == 0,
       f"{label}: een afgeronde routine geeft één registratie (S.rt) en één regel in de Sheet-wachtrij")
    z2 = afronden("BRICK_T")
    ok("niet dubbel" in z2 and pg.evaluate("Object.keys(S.rt[today()] || {}).length") == 1 and pg.evaluate(rq) == 1, f"{label}: dezelfde routine nog eens afronden registreert niet dubbel")
    ok("vandaag gedaan" in pg.inner_text('#hm [data-rt="BRICK_T"]'), f"{label}: de lijst toont de routine als gedaan")
    # I3b: pijn via de lichaamskaart naar je ochtendcheck (P1a kuit of achilles, P2a enkel = Anders, P3a knie)
    pq = "S.queue.filter(q => q.kind === 'daily' && q.id === today()).length"
    pg.click('#hm [data-tab2="pijn"]'); pg.wait_for_selector("#hm-kaart svg")
    pg.click('#hm [data-pv="achter"]'); pg.click('#hm-kaart .rg[data-r="kuit"][data-s="L"]'); pg.wait_for_selector("#hm [data-pkeuze]")
    ok(pg.locator("#hm [data-hmscore]").count() == 0, f"{label}: bij het kuitgebied eerst de vraag kuit of achillespees (P1a), nog geen score")
    pg.click('#hm [data-pkeuze="Kuit"]'); pg.click('#hm [data-hmscore="5"]'); pg.wait_for_timeout(150)
    d = pg.evaluate("S.daily[today()]")
    ok(d.get("pains") == {"Kuit L": 5} and d.get("pain") == 5 and pg.evaluate("advice(today()).lvl") == "rood" and pg.evaluate(pq) == 1,
       f"{label}: pijn uit de kaart komt in je ochtendcheck (Kuit L 5, dag rood, één regel in de wachtrij) {d.get('pains')}")
    pg.click('#hm [data-pv="voor"]'); pg.click('#hm-kaart .rg[data-r="knie"][data-s="R"]'); pg.click('#hm [data-hmscore="3"]'); pg.wait_for_timeout(100)
    pg.click('#hm-kaart .rg[data-r="enkel"][data-s="L"]'); pg.click('#hm [data-hmscore="2"]'); pg.wait_for_timeout(100)
    ok(pg.evaluate("JSON.stringify(S.daily[today()].pains)") == '{"Kuit L":5,"Knie R":3,"Anders":2}', f"{label}: knie wordt Knie L/R (P3a), enkel wordt Anders (P2a)")
    pg.click('#hm [data-pweg="Knie R"]'); pg.wait_for_timeout(100)
    ok(pg.evaluate("Object.keys(S.daily[today()].pains).every(k => PAIN_LOCS.includes(k))") and "Knie R" not in pg.evaluate("S.daily[today()].pains") and pg.evaluate(pq) == 1,
       f"{label}: weghalen werkt, alleen geldige plekken en geen tweede wachtrijregel (de app reageert niet op klikken in de module)")
    st = pg.evaluate("__hm.status('KUIT_NA')")
    ok(st["staat"] == "geblokt" and any("pijn" in x for x in st["hard"]), f"{label}: pijn 4 of hoger in je ochtendcheck blokkeert de kuitroutine {st['hard'][:2]}")
    pg.click("#hm_dicht"); pg.wait_for_timeout(300)
    ok(pg.evaluate("document.getElementById('hm').hidden") and pg.locator("#tabs").is_visible(), f"{label}: terug naar de app sluit het venster")
    ok("Routines los gedaan: Wissel fiets naar lopen" in pg.evaluate("weekText(mondayOf(today()))"), f"{label}: de zondagexport noemt de los gedane routine")
    tab(pg, "meer"); pg.wait_for_selector("#v6hm"); pg.click("#v6hm"); pg.wait_for_selector("#hm-view .hm-test")
    ok(not pg.evaluate("document.getElementById('hm').hidden"), f"{label}: de ingang bij Routines in Meer opent de module")
    pg.click("#hm_dicht"); pg.wait_for_timeout(150)
    ok(not errs, f"{label}: geen JS-fouten in app en module {errs[:3]}")
    ctx.close()
    if offline:
        c2 = b.new_context(viewport={"width": 390, "height": 844}); p2 = c2.new_page()
        p2.goto(srv.url); p2.wait_for_selector("#tabs"); p2.evaluate("navigator.serviceWorker.ready"); p2.reload(); p2.wait_for_selector("#tabs")
        p2.evaluate("hmOpen()"); p2.wait_for_selector("#hm [data-rt]"); p2.click('#hm [data-tab2="ex"]'); p2.click('#hm [data-ex="birddog"]'); p2.wait_for_selector(".sp")
        p2.click('.sp [data-a="uitleg"]'); p2.wait_for_selector(".vbox video"); p2.wait_for_timeout(1500)
        c2.set_offline(True); p2.reload(); p2.wait_for_selector("#tabs", timeout=8000)
        p2.evaluate("hmOpen()"); p2.wait_for_selector("#hm [data-rt]", timeout=8000)
        ok(True, f"{label}: module laadt offline uit de cache")
        p2.click('#hm [data-tab2="ex"]'); p2.click('#hm [data-ex="birddog"]'); p2.wait_for_selector(".sp"); p2.click('.sp [data-a="uitleg"]'); p2.wait_for_selector(".vbox video")
        p2.wait_for_function("(() => { const v = document.querySelector('.vbox video'); return v && v.readyState >= 2; })()", timeout=8000)
        ok(p2.evaluate("document.querySelector('.vbox video').videoWidth") > 0, f"{label}: video speelt offline uit de cache (via de service worker, in stukken)")
        c2.close()

def browser_tests(cur, prev):
    from playwright.sync_api import sync_playwright
    import datetime as dt
    OUT.mkdir(parents=True, exist_ok=True)
    srv = Srv(); FIXED = dt.datetime(2026, 11, 17, 10, 0)
    with sync_playwright() as p:
        print("Regressie Chromium (vorige → nieuwe versie)")
        b = p.chromium.launch()
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, service_workers="block")
        pg = ctx.new_page(); pg.clock.set_fixed_time(FIXED)
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        srv.dir = prev; pg.goto(srv.url); pg.wait_for_selector("#tabs")
        fill_prev(pg); before = store(pg)
        srv.dir = cur; pg.reload(); pg.wait_for_selector("#tabs"); pg.wait_for_timeout(300)
        check_upgrade(pg, before)
        print("Alle functies, nieuw ontwerp (Chromium)")
        features(pg, shots=True, v6=True)
        ok(not errs, f"geen JS-fouten {errs[:3]}")
        ctx.close()
        print("Alle functies, oude ontwerp (Chromium, vorige → nieuwe versie)")
        ctxo = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, service_workers="block")
        po = ctxo.new_page(); po.clock.set_fixed_time(FIXED); oerrs = []; po.on("pageerror", lambda e: oerrs.append(str(e)))
        srv.dir = prev; po.goto(srv.url); po.wait_for_selector("#tabs"); fill_prev(po); before = store(po)
        srv.dir = cur; po.reload(); po.wait_for_selector("#tabs"); po.wait_for_timeout(300)
        check_upgrade(po, before); features(po, shots=False, v6=False)
        ok(not oerrs, f"geen JS-fouten in het oude ontwerp {oerrs[:3]}")
        ctxo.close()
        print("Herstel en mobiliteit, testversie (Chromium)")
        hm_checks(b, srv, cur, prev, FIXED, "H&M Chromium", shots=True, offline=True)
        print("Mobiliteit langer houden (Chromium)")
        mob_checks(b, srv, cur, prev, FIXED, "I4 Chromium")
        print("Herstel op Vandaag (Chromium)")
        vandaag_hm_checks(b, srv, cur, FIXED, "Vandaag-HM Chromium")
        dosis_checks(b, srv, cur, "Dosis Chromium")
        veilig_checks(b, srv, cur, FIXED, "Veilig Chromium")
        print("Offline (service worker)")
        ctx2 = b.new_context(viewport={"width": 390, "height": 844}); pg2 = ctx2.new_page()
        pg2.goto(srv.url); pg2.wait_for_selector("#tabs"); pg2.evaluate("navigator.serviceWorker.ready"); pg2.reload(); pg2.wait_for_selector(".card")
        ctx2.set_offline(True); pg2.reload(); pg2.wait_for_selector(".card", timeout=5000)
        ok("Plan kon niet" not in pg2.inner_text("#view"), "app + plan laden offline uit cache")
        ctx2.close()
        print("Zonder openbare reserve (R3b punt 9, Chromium)")
        reserve_checks(b, srv, cur, prev, FIXED, "Zonder reserve")
        print("Visuele check: lichte en donkere modus (screenshots in tests/out/)")
        for scheme in ("light", "dark"):
            c3 = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, service_workers="block", color_scheme=scheme); p3 = c3.new_page(); p3.clock.set_fixed_time(FIXED)
            p3.goto(srv.url); p3.wait_for_selector("#tabs")
            for t_ in ("vandaag", "week", "inzicht", "meer"):
                p3.click(f'#tabs [data-tab="{t_}"]'); p3.wait_for_timeout(150); p3.screenshot(path=str(OUT/f"ui_{scheme}_{t_}.png"))
            bg = p3.evaluate("getComputedStyle(document.body).backgroundColor")
            ok(bg == "rgb(12, 13, 18)", f"{scheme}: app is altijd donker, nieuw ontwerp standaard ({bg})")
            c3.close()
        print("Weergave: Amethyst-proefpalet (v4.18)")
        c4 = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, service_workers="block"); p4 = c4.new_page(); p4.clock.set_fixed_time(FIXED)
        p4.goto(srv.url); p4.wait_for_selector("#tabs"); p4.click('#tabs [data-tab="meer"]'); p4.wait_for_selector("#s_look")
        ok(p4.evaluate("v6On()") and "aan" in p4.inner_text("#s_look"), "nieuw ontwerp staat standaard aan")
        bg4 = p4.evaluate("getComputedStyle(document.body).backgroundColor")
        ok(bg4 == "rgb(12, 13, 18)" and p4.evaluate("document.documentElement.dataset.look") == "amethyst", f"amethyst aan ({bg4})")
        p4.reload(); p4.wait_for_selector("#tabs")
        ok(p4.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(12, 13, 18)", "amethyst blijft aan na herladen")
        ok(p4.evaluate("document.querySelector('meta[name=theme-color]').content") == "#0C0D12", "statusbalkkleur volgt het palet")
        p4.click('#tabs [data-tab="vandaag"]'); p4.wait_for_selector("#v6status")
        ok("ochtendcheck" in p4.inner_text("#v6h1") and p4.locator("#v6status [data-mcheck]").count() == 1 and p4.locator("#daily").count() == 0, "nieuw ontwerp: zonder check eerst de check, knop naar het checkscherm")
        p4.click("#v6status [data-mcheck]"); p4.wait_for_selector("#v6mc #daily [data-dly=rd]")
        p4.fill("#daily [data-dly=rd]", "82"); p4.fill("#daily [data-dly=sl]", "80"); p4.click("#v6meas"); p4.wait_for_timeout(150)
        ok(p4.evaluate("dailyOf(today()).sl") == 80, "ochtendcheck: slaap blijft bewaard na readiness (focusfout opgelost)")
        p4.click("[data-dailydone]"); p4.wait_for_selector("#v6status")
        p4.wait_for_timeout(150)
        ok("ochtendcheck" not in p4.inner_text("#v6h1") and p4.locator("#v6status .v6dn").text_content() == "82", f"nieuw ontwerp: na check oordeel en wijzerplaat ({p4.inner_text('#v6h1')})")
        ok(p4.locator("#dailysum").count() == 0 and p4.locator("#v6status [data-mcheck]").count() == 1, "nieuw ontwerp: check samengevat in het statusblok, wijzigen blijft mogelijk")
        ok(p4.locator(".day.today .v6spec").count() == 1 and p4.locator(".strip, [data-strip]").count() >= 1, "nieuw ontwerp: sessie als specificatie, weekstrip blijft")
        ok(p4.evaluate("document.querySelector('#view').firstElementChild.classList.contains('strip')"), "vandaag: deze week helemaal bovenaan")
        ok(p4.evaluate("(() => { const k = [...document.querySelectorAll('#view > *')].map(e => e.id || e.className); const st = k.indexOf('v6status'), d = k.indexOf('day today'), lg = k.indexOf('legsask'); return st >= 0 && (d === st + 1 || (lg === st + 1 && d === st + 2)); })()"), "vandaag: training direct onder de status (alleen de benenkaart mag ertussen tot je hem invult, v4.74.2)")
        sid0 = p4.evaluate("(() => { const b = document.querySelector('.v6spec .v6cta [data-open]'); return b ? b.dataset.open : null; })()")
        if sid0:
            ok(p4.locator(f'.v6spec .v6chk[data-done="{sid0}"]').count() == 1 and p4.locator('.v6spec .v6cta [data-done]').count() == 0, "trainingskaart: vinkje op de kaart, geen losse knop Gedaan")
            p4.click('.v6spec .v6cta [data-open]'); p4.wait_for_timeout(150)
            ok(p4.locator(".v6body").count() == 1 and p4.locator(".v6body .chk, .v6body .tt, .v6body .glance, .v6body [data-brief]").count() == 0, "uitgeklapt: alleen details, geen tweede kop, vinkje of voorbereiding")
            p4.evaluate(f"setDone('{sid0}', {{d:true}}); rerender()"); p4.wait_for_timeout(100)
            ok(p4.locator(".v6body").count() == 1 and p4.locator(".v6body [data-srpe], .v6body [data-cardio], .v6body [data-menu], .v6body [data-note]").count() == 0, "gedaan en uitgeklapt: geen RPE, voeding, notitie of Lukt niet (staat bij Registreren)")
            p4.evaluate(f"setDone('{sid0}', {{d:null}}); rerender()"); p4.wait_for_timeout(80)
            p4.click('.v6spec .v6cta [data-open]'); p4.wait_for_timeout(100)
        p4.evaluate("delete (S.daily[today()]||{}).note; ui.noteOpen = {}; go(() => { ui.tab = 'mcheck'; ui.mday = today(); })"); p4.wait_for_timeout(100)
        if p4.locator("#dnote [data-noteopen]").count():
            p4.click("#dnote [data-noteopen]"); p4.fill("#dnote_t", "testnotitie kuit"); p4.click("#dnote [data-notesave]"); p4.wait_for_timeout(150)
            ok(p4.evaluate("dailyOf(today()).note") == "testnotitie kuit" and p4.locator("#dnote textarea").count() == 0 and "testnotitie kuit" in p4.inner_text("#dnote") and "opgeslagen" in p4.inner_text("#toast"), "dagboek: opslaan bewaart, klapt in en meldt het")
            p4.evaluate("delete S.daily[today()].note; save(); rerender()")
        p4.evaluate("ui.dailyEdit = {}; go(() => { ui.tab = 'vandaag'; })"); p4.wait_for_timeout(100)
        sp0 = p4.locator(".v6spec").first.get_attribute("id")[len("v6spec_"):]
        ok(p4.locator(f'.v6spec [data-done="{sp0}"]').count() == 1 and p4.locator(f'.v6spec .v6cta [data-open="{sp0}"]').count() == 1, "sessiekaart: afvinken en details bereikbaar")
        p4.click(f'.v6spec .v6cta [data-open="{sp0}"]'); p4.wait_for_timeout(120)
        ok(p4.locator(f'#s_{sp0} [data-menu="{sp0}"]').count() == 1, "sessiekaart: details tonen alle bestaande opties (Lukt niet)")
        p4.click(f'.v6spec .v6cta [data-open="{sp0}"]'); p4.wait_for_timeout(120)
        ok(p4.locator(f'#s_{sp0}').count() == 0 and p4.locator(f'.v6spec .v6tt [data-open="{sp0}"]').count() == 1, "nieuw ontwerp: Minder klapt de details weer dicht")
        p4.click(f'.v6spec .v6tt [data-open="{sp0}"]'); p4.wait_for_timeout(120)
        ok(p4.locator(f'#s_{sp0}.open').count() == 1, "nieuw ontwerp: tik op de titel klapt open")
        p4.click(f'.v6spec .v6tt [data-open="{sp0}"]'); p4.wait_for_timeout(120)
        ok(p4.locator(f'#s_{sp0}').count() == 0, "nieuw ontwerp: nogmaals op de titel klapt dicht")
        p4.click(f'.v6spec .v6tt [data-open="{sp0}"]'); p4.wait_for_timeout(120)
        if p4.locator(f'#s_{sp0} [data-menu="{sp0}"]').count():
            p4.click(f'#s_{sp0} [data-menu="{sp0}"]'); p4.wait_for_timeout(80)
            p4.locator(f'#s_{sp0} [data-skip="{sp0}"]').first.click(); p4.wait_for_timeout(120)
            ok(p4.locator(f'#s_{sp0}').count() == 0 and p4.locator(f'.v6spec [data-open="{sp0}"]').count() >= 1, "niet uitvoeren: kaart klapt in en blijft openklapbaar")
            p4.locator(f'.v6spec .v6cta [data-open="{sp0}"]').click(); p4.wait_for_timeout(120)
            p4.click(f'#s_{sp0} [data-menu="{sp0}"]'); p4.wait_for_timeout(80)
            ok(p4.locator(f'#s_{sp0} [data-reset="{sp0}"]').count() == 1, "vervallen sessie: details open, Terug naar origineel onder Lukt niet")
            p4.locator(f'.v6spec .v6cta [data-open="{sp0}"]').click(); p4.wait_for_timeout(120)
            ok(p4.locator(f'#s_{sp0}').count() == 0, "vervallen sessie: Minder klapt weer dicht")
            p4.evaluate(f"setDone('{sp0}', {{skip:null}}); ui.open = {{}}; rerender()"); p4.wait_for_timeout(100)
        ok(p4.locator("#dnote_t, [data-noteopen]").count() == 0, "nieuw ontwerp: dagboek niet op Vandaag (staat in de ochtendcheck)")
        p4.evaluate("{ const y = S.daily[today()] || (S.daily[today()] = {}); delete y.legs; save(); rerender(); }"); p4.wait_for_timeout(100)
        ok(p4.locator("#v6todo #legsask").count() == 0 and p4.locator("#v6status + #legsask [data-dlyc='legs']").count() == 5, "benen: direct onder de ochtendstatus, niet onderaan bij Nog te doen (v4.74.2)")
        p4.click("#legsask [data-v='4']"); p4.wait_for_timeout(120)
        ok(p4.evaluate("dailyOf(today()).legs") == 4 and p4.locator("#legsask").count() == 0, "benen: na invullen bewaard en weg van Vandaag")
        p4.evaluate("setDaily(today(), 'rd', 50); render()"); p4.wait_for_timeout(120)
        ok(p4.locator("#v6decide [data-adapt]").count() == 1 and p4.locator(".v6spec.dim").count() == 1 and "geen oordeel van je coach" in p4.inner_text("#v6decide"), "beslis-kaart: voorstel bovenaan, plan gedimd, als regel gemarkeerd")
        p4.click("#v6decide [data-v6keep]"); p4.wait_for_timeout(120)
        ok(p4.locator("#v6decide").count() == 0 and p4.locator(".v6spec.dim").count() == 0 and not any(v.get("auto") for v in store(p4).get("done", {}).values()), "beslis-kaart: toch zoals gepland verandert niets aan je plan")
        p4.evaluate("ui.v6kept = {}; render()"); p4.wait_for_timeout(120)
        p4.click("#v6decide [data-adapt]"); p4.wait_for_timeout(150)
        ok(p4.locator(".v6spec .v6was").count() == 1 and p4.locator(".v6spec [data-unadapt]").count() == 1, "beslis-kaart: na aanpassen toont de kaart het alternatief, terug kan")
        p4.click(".v6spec [data-unadapt]"); p4.wait_for_timeout(150)
        ok(not any(v.get("auto") for v in store(p4).get("done", {}).values()), "beslis-kaart: terug naar plan herstelt")
        p4.evaluate("setDaily(today(), 'rd', 82); render()")
        # fase 3: logger met stappenteller
        p4.evaluate("go(() => { ui.tab = 'log'; ui.sid = '2026-11-17-b'; })"); p4.wait_for_selector(".v6step")
        stc = p4.locator(".v6step").first.get_attribute("id")[len("v6step_"):]
        p4.click(f'[data-exfocus="{stc}"]') if p4.locator(f'[data-exfocus="{stc}"]').count() else None
        rk0 = f"2026-11-17-b|{stc}|0"; hask = p4.locator(f'[data-rkg="{rk0}"]').count() == 1
        n0 = len(store(p4).get("sets", []))
        fld = "kg" if hask else "reps"; sel = f'[data-r{fld}="{rk0}"]'
        v0 = float((p4.input_value(sel) or "0").replace(",", ".")); p4.click(f'[data-v6st="2026-11-17-b|{stc}|{fld}|1"]'); p4.click(f'[data-v6st="2026-11-17-b|{stc}|{fld}|1"]')
        v1 = float(p4.input_value(sel).replace(",", "."))
        ok(v1 > v0, f"logger: stappenteller verhoogt de waarde ({fld} {v0} → {v1})")
        ok(p4.locator(f'[data-rreps="2026-11-17-b|{stc}|0"]').count() == 1 and p4.locator(f'#ex_{stc} .stab [data-rreps]').count() == 0, "logger: één invoer per set, geen dubbele rijen")
        p4.screenshot(path=str(OUT/"ui_amethyst_logger.png"))
        p4.click(f'#v6step_{stc} [data-rset="{stc}"]'); p4.wait_for_timeout(150)
        st4 = store(p4).get("sets", []); last = st4[-1] if st4 else {}
        ok(len(st4) == n0 + 1 and last.get("code") == stc and float(last.get(fld if fld == "kg" else "reps") or 0) == v1, "logger: Log set bewaart de set in hetzelfde formaat")
        ok(p4.locator("#timer.show").count() == 1 or not exfor_rest(p4, stc), "logger: rusttimer start na set")
        if p4.locator("#timer.show").count():
            p4.evaluate("setDone('2026-11-17-b', {d:true})"); p4.wait_for_timeout(100)
            ok(p4.locator("#timer.show").count() == 0 and not p4.evaluate("sessionStorage.getItem('tEnd')"), "rusttimer stopt als je de sessie afrondt")
            p4.evaluate("setDone('2026-11-17-b', {d:null}); rerender()"); p4.wait_for_timeout(80)
        tl = p4.evaluate("""(() => { const f = sessById('2026-11-17-b'); const S0 = JSON.stringify(S.sets); const s = f.s; const before = sessOpenLeft(s);
          for(const e of sessEx(s)){ if(S.exskip[s.id+'|'+e.c] || EXN(cOf(s.id, e)).time || (isTickBlk(s, e) && !ui.tkLog[s.id+'|'+e.c])) continue; const c = cOf(s.id, e);
            for(let i = 0; i < (e.s||0); i++) S.sets.push({id:'tt|'+c+'|'+i, date:f.date, sid:s.id, code:c, reps:8, kg:20, ts:i+1}); }
          const after = sessOpenLeft(s); S.sets = JSON.parse(S0); return [before > 0, after]; })()""")
        ok(tl == [True, 0], f"rusttimer: telt hoeveel sets er nog open staan, geen rust meer na de laatste {tl}")
        ok(p4.locator(f'#ex_{stc} .stab .sr.ok').count() >= 1 and p4.locator(f'#v6step_{stc}').count() == 1, "logger: gelogde set staat in de tabel, stappenteller schuift door")
        if p4.locator(f'[data-rreps="2026-11-17-b|{stc}|0"]').count():
            p4.fill(f'[data-rreps="2026-11-17-b|{stc}|0"]', "12"); n1 = len(store(p4).get("sets", []))
            p4.click(f'#v6step_{stc} [data-rset="{stc}"]'); p4.wait_for_timeout(150)
            ok(len(store(p4).get("sets", [])) == n1 + 1 and store(p4)["sets"][-1].get("reps") == 12, "logger: getypte waarde wordt gelogd")
        d4 = p4.evaluate("""[v6SetDelta({kg:62.5,reps:8},{kg:60,reps:8}), v6SetDelta({kg:60,reps:7},{kg:60,reps:8}), v6SetDelta({kg:60,reps:8},{kg:60,reps:8}), v6SetDelta({reps:12},{reps:10}), v6SetDelta({kg:60,reps:8,wu:true},{kg:60,reps:8}), v6SetDelta({kg:60,reps:8}, null)]""")
        ok(d4[0]["txt"] == "+2,5 kg" and d4[0]["cls"] == "up" and d4[1]["txt"] == "−1 rep" and d4[2]["txt"] == "zelfde" and d4[3]["txt"] == "+2 reps" and d4[4] is None and d4[5] is None, f"logger: verschil met vorige keer per set ({[x and x['txt'] for x in d4]})")
        p4.evaluate("""(() => { const sid = '2026-11-16-a', code = 'BP'; S.sets.push({id:'t|prev|1', date:'2026-11-09', sid:'2026-11-09-x', code, pc:code, kg:60, reps:8, rir:2, ts:1}); go(() => { ui.tab = 'log'; ui.sid = sid; }); })()""")
        p4.wait_for_selector("#v6step_BP"); ok(float(p4.evaluate("getComputedStyle(document.querySelector('#v6step_BP .v6sh')).fontSize").replace("px","")) <= 16, "logger: setkop blijft klein (geen botsing met de sessietitel)"); p4.fill('[data-rkg="2026-11-16-a|BP|0"]', "62,5"); p4.fill('[data-rreps="2026-11-16-a|BP|0"]', "8"); p4.click('#v6step_BP [data-rset="BP"]'); p4.wait_for_timeout(150)
        ok("+2,5 kg" in p4.inner_text("#ex_BP .stab") and "t.o.v. vorige keer" in p4.inner_text("#toast"), "logger: gelogde set toont het verschil, ook in de melding")
        ok(p4.locator("#ex_BP .sr.ok.v6fl").count() == 1, "beweging: zojuist gelogde set licht op")
        p4.wait_for_timeout(1000); p4.evaluate("rerender()"); ok(p4.locator(".sr.v6fl").count() == 0, "beweging: oplichten maar één keer")
        p4.evaluate("v6Finish('Testsessie')"); ok(p4.locator("#v6fin").count() == 1 and p4.evaluate("getComputedStyle(document.getElementById('v6fin')).pointerEvents") == "none", "afrondmoment verschijnt en blokkeert geen tikken")
        p4.wait_for_timeout(1500); ok(p4.locator("#v6fin").count() == 0, "afrondmoment verdwijnt vanzelf")
        bz = p4.evaluate("""(() => { const sid = '2026-11-24-b', f = sessById(sid); if(!f) return null; const m = matchWeek(f.w); const before = v6Spec(f, m).includes('v6live');
            S.sets.push({id:'t|bz|1', date:f.date, sid, code:'BP', pc:'BP', kg:60, reps:8, ts:2}); const after = v6Spec(f, m).includes('v6live'); S.sets = S.sets.filter(x => x.id !== 't|bz|1'); return [before, after]; })()""")
        if bz: ok(bz == [False, True], f"sessie met gelogde sets maar nog niet gedaan heet 'bezig' ({bz})")
        vp = p4.viewport_size; p4.set_viewport_size({"width": 1366, "height": 860}); p4.click('#tabs [data-tab="vandaag"]'); p4.wait_for_timeout(250)
        nb = p4.evaluate("(() => { const r = document.getElementById('tabs').getBoundingClientRect(); return [r.left, r.width, r.height]; })()")
        ok(p4.locator(".v6cols .v6col.side").count() == 1 and nb[0] == 0 and nb[1] < 260 and nb[2] > 700 and p4.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"desktop: zijbalk links en Vandaag in twee kolommen ({nb})")
        p4.screenshot(path=str(OUT/"ui_amethyst_desktop.png"))
        p4.set_viewport_size(vp); p4.wait_for_timeout(250)
        ok(p4.locator(".v6cols").count() == 0, "desktop: terug op telefoonbreedte weer één kolom")
        # v4.35 sessiescherm in vier stappen (duurloop zonder Strava, nog niet gedaan)
        sid = p4.evaluate("(() => { for(const w of PLAN.weeks) for(const it of weekItems(w)) if(it.s.t==='run' && it.date > today() && !matchWeek(w).by[it.s.id] && !(S.done[it.s.id]||{}).d) return it.s.id; return null; })()")
        p4.evaluate(f"go(() => {{ ui.tab = 'brief'; ui.sid = '{sid}'; }})"); p4.wait_for_selector("#v6sess")
        ok(p4.locator(".v6jr > *").count() == 4 and p4.locator(".v6jr button").count() == 2 and p4.locator("#brief #bifs").count() == 1, "sessie: vier stappen, registreren en evalueren pas later; voorbereiding met als-dan")
        p4.click('.v6dock [data-sstep="start"]'); p4.wait_for_selector("#v6clock")
        p4.evaluate(f"ui.v6live['{sid}'].t0 -= 65000")   # de testklok staat stil; doe alsof er ruim een minuut voorbij is
        p4.wait_for_timeout(1100); ok(p4.inner_text("#v6clock") == "1:05" and p4.locator(".v6jr button").count() == 3, f"sessie: trainen met lopende klok ({p4.inner_text('#v6clock')}), registreren nu open")
        p4.click('[data-v6lp]'); t1 = p4.inner_text("#v6clock"); p4.wait_for_timeout(1100); ok(p4.inner_text("#v6clock") == t1 and "Hervat" in p4.inner_text(".v6dock"), "sessie: pauze zet de klok stil")
        p4.click('.v6dock [data-sstep="log"]'); p4.wait_for_selector('[data-srpe]')
        p4.click(f'[data-srpe="{sid}"][data-v="3"]'); p4.fill("#v6min", "42"); p4.dispatch_event("#v6min", "input"); p4.fill("#v6note", "soepel"); p4.dispatch_event("#v6note", "input")
        p4.click(f'[data-v6save="{sid}"]'); p4.wait_for_selector("#v6plan")
        d5 = store(p4)["done"].get(sid, {})
        ok(d5.get("d") is True and d5.get("rpe") == 3 and str(d5.get("min")) == "42" and d5.get("note") == "soepel", f"sessie: afronden slaat gedaan, RPE, duur en notitie op ({d5})")
        ok("Nog niet beoordeeld door je coach" in p4.inner_text("#v6sess") and p4.locator("#v6auto").count() == 1 and "42 min" in p4.inner_text("#v6plan"), "sessie: evaluatie met plan tegen uitvoering, automatische analyse en eerlijke coachregel")
        p4.screenshot(path=str(OUT/"ui_amethyst_sessie_eval.png"), full_page=True)
        p4.evaluate(f"S.done['{sid}'] = {{}}; save()")
        p4.click('#tabs [data-tab="week"]'); p4.wait_for_selector("#v6wbar")
        wb4 = p4.evaluate("(() => { const w = weekByStart(ui.week), st = weekStats(w); return [st.sessDone, st.sessPlan]; })()")
        ok(f"{wb4[0]}" in p4.inner_text("#v6wbar") and f"van {wb4[1]}" in p4.inner_text("#v6wbar") and p4.locator(".v6day .v6row").count() >= 1, f"plan: weekbalk met echte cijfers ({wb4[0]} van {wb4[1]} sessies), dagen blijven")
        ok(p4.locator("#v6wbar .v6m").count() == 4 and "hm" in p4.inner_text("#v6wbar") and " u" in p4.inner_text("#v6wbar"), "plan: weekbalk met sessies, kilometers, uren en hoogtemeters")
        p4.click('[data-v6pd="1"]'); p4.wait_for_timeout(120); nd = p4.locator(".v6rd").count()
        p4.click('[data-v6pd="0"]'); p4.wait_for_timeout(120)
        ok(nd >= 1 and p4.locator(".v6rd").count() == 0, f"plan: schakelaar details toont de beschrijving per sessie ({nd})")
        if p4.evaluate("!!(weekByStart(ui.week)||{}).focus"): ok("Coach (Claude)" in p4.inner_text("#coachnote") and p4.locator("#coachnote [data-tab=coach]").count() == 1, "plan: weekfocus met coachlabel en link naar de coach")
        ok(p4.locator(".v6day").count() == 7 and p4.locator(".v6day.today").count() <= 1, "plan: zeven dagen als compacte lijst")
        rid = p4.locator(".v6row").first.get_attribute("id")[2:]
        p4.click(f'.v6row [data-open="{rid}"]'); p4.wait_for_timeout(120)
        ok(p4.locator(f'#s_{rid}.sess [data-menu="{rid}"]').count() == 1, "plan: regel opent de bestaande kaart met alle opties")
        p4.click(f'#s_{rid} [data-open="{rid}"]'); p4.wait_for_timeout(120)
        ok(p4.locator(f'#s_{rid}.v6row').count() == 1, "plan: kaart klapt terug naar de regel")
        # weekrapport: kerncijfers (nieuw ontwerp) en dagboek van die week
        p4.evaluate("setDaily(addDays(mondayOf(today()), 0), 'note', 'Testnotitie maandag'); go(() => { ui.tab = 'review'; ui.week = mondayOf(today()); })"); p4.wait_for_selector("#review")
        rs = p4.evaluate("(() => { const st = weekStats(weekByStart(mondayOf(today()))); return [st.sessDone, st.sessPlan]; })()")
        ok(p4.locator("#review .v6rstat").count() == 1 and f"{rs[0]}" in p4.inner_text("#review .v6rstat") and f"van {rs[1]}" in p4.inner_text("#review .v6rstat"), f"weekrapport: kerncijfers uit de weekstatistiek ({rs[0]} van {rs[1]})")
        ok("Testnotitie maandag" in p4.inner_text("#rvnotes"), "weekrapport: dagboek van die week staat erbij")
        p4.screenshot(path=str(OUT/"ui_amethyst_weekrapport.png"), full_page=True)
        p4.evaluate("setDaily(mondayOf(today()), 'note', null)")
        p4.click('#tabs [data-tab="inzicht"]'); p4.wait_for_timeout(150)
        if p4.locator("#coachadv").count(): ok("Uit je regels" in p4.inner_text("#coachadv") and "Automatisch" in p4.inner_text("#coachadv"), "coach: berekend advies gemarkeerd als app, niet als coach")
        p4.evaluate("go(() => { ui.tab = 'inzicht'; ui.ins = 'lopen'; })"); p4.wait_for_timeout(200)
        qa = p4.locator(".v6qa").all_inner_texts()
        km4 = p4.evaluate("(() => { const m = mondayOf(today()); let s = 0; for(const k of [4,3,2,1]) s += weekDone(addDays(m, -7*k)).km; return fmtN(s/4); })()")
        ok(any("Loop je meer" in x and km4 + " km per week" in x for x in qa) and p4.locator("#v6qanote").count() == 1, f"voortgang: vraag en antwoord uit dezelfde data ({km4} km/week), met bronregel")
        rz = p4.evaluate("(() => { const sp = intensitySplit(actsIn(addDays(mondayOf(today()), -14), today())); return sp.tot > 3*3600 ? Math.round(sp.t.rustig/sp.tot*100) : null; })()")
        if rz is not None: ok(any("rustig genoeg" in x and f"{rz}% van je looptijd" in x for x in qa), f"voortgang: % rustig gelijk aan het regeladvies (zelfde venster, {rz}%)")
        p4.screenshot(path=str(OUT/"ui_amethyst_voortgang_lopen.png"), full_page=True)
        p4.click('#tabs [data-tab="inzicht"]'); instab(p4, "overzicht"); p4.wait_for_selector("#v6dev")
        dv = p4.inner_text("#v6dev")
        p4.click('#v6per [data-v6per="4"]'); p4.wait_for_timeout(100)
        ok(p4.get_attribute('#v6per [data-v6per="4"]', "aria-pressed") == "true" and "laatste 4 weken" in p4.inner_text("#v6dev"), "wat wijkt af: periode 4 weken te kiezen")
        p4.click('#v6per [data-v6per="52"]'); p4.wait_for_timeout(100)
        ok(p4.locator("#v6dev .v6dvc").count() > 0 or "78 weken" in p4.inner_text("#v6dev"), "wat wijkt af: 1 jaar toont cijfers of zegt hoeveel weken nodig zijn")
        p4.click('#v6per [data-v6per="12"]'); p4.wait_for_timeout(100)
        ok(p4.locator("#v6dev .v6dvc").count() >= 2 and "Automatisch berekend" in dv and ("binnen je band" in dv or "buiten je band" in dv), f"voortgang: wat wijkt af met band per kerncijfer ({p4.locator('#v6dev .v6dvc').count()})")
        ok("ongunstige kant" not in " ".join(p4.locator("#v6dev .v6dvc").nth(i).inner_text() for i in range(min(3, p4.locator("#v6dev .v6dvc").count()))), "voortgang: geen oordeel over de richting van volume")
        ok("Fitheid" not in dv, "voortgang: fitheid niet in wat wijkt af (trendcijfer)")
        p4.evaluate("S.daily = {}; for(let i = 0; i < 266; i++){ const d = addDays(today(), -i); S.daily[d] = {rd: i < 21 ? 55 : 80 + (i % 5), src: 'oura'}; } rerender()"); p4.wait_for_selector("#v6dev")
        rc = p4.locator("#v6dev .v6dvc", has_text="Readiness")
        ok(rc.count() == 1 and "ongunstige kant" in rc.inner_text(), "voortgang: lage readiness valt buiten de band, aan de ongunstige kant")
        p4.evaluate("S.daily = {}; rerender()")
        p4.click('#tabs [data-tab="meer"]'); p4.wait_for_selector("#v6quick")
        ok(p4.locator("#v6quick [data-tab=log]").count() == 1 and p4.locator("#v6quick [data-manual]").count() == 1 and p4.locator("#v6quick [data-mcheck]").count() == 1 and p4.locator("#v6links").count() == 1 and p4.locator("#x_text").count() == 1 and p4.locator("#s_save").count() == 1, "meer: snel loggen, koppelingen, en export en instellingen blijven")
        p4.click("#v6quick [data-mcheck]"); p4.wait_for_selector("#v6mc"); ok(True, "meer: ochtendcheck opent het checkscherm")
        p4.evaluate("go(() => { ui.tab = 'check'; ui.chkWeek = mondayOf(today()); })"); p4.wait_for_selector("#x_view")
        nx = p4.evaluate("(() => { const n = addDays(mondayOf(today()), 7), w = weekByStart(n); if(!w || !w.days.length) return null; const i = [0,1,2,3,4,5,6].find(k => weekItems(w).some(it => it.date === addDays(n, k) && it.s.t !== 'rest')); if(i == null) return null; const id = weekIdOf(n); S.avail[id] = {d: {[i]: {no: true}}, n: ''}; rerender(); return id; })()")
        if nx: p4.wait_for_timeout(150); ok(p4.locator("#v6avcf").count() == 1, "weekcheck: botsing tussen beschikbaarheid en het klaarstaande schema zichtbaar"); p4.evaluate(f"delete S.avail['{nx}']; rerender()")
        p4.click("#x_view"); ok("FEITEN" in p4.input_value("#x_out"), "weekcheck: weektekst eerst bekijken zonder te kopiëren")
        FS = """(() => { const OK = ['12px','13px','15px','17px','20px','24px','30px','40px','56px'], bad = {};
          for(const e of document.querySelectorAll('#view *, header *, #tabs *')){ if(e.closest('svg')) continue; if(![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
            if(!e.getClientRects().length) continue; const f = getComputedStyle(e).fontSize; if(!OK.includes(f)) bad[f + ' ' + (e.className || e.tagName)] = 1; } return Object.keys(bad); })()"""
        offs = []
        for t_, ins_ in (("vandaag", ""), ("week", ""), ("coach", ""), ("inzicht", "overzicht"), ("inzicht", "lopen"), ("inzicht", "fietsen"), ("inzicht", "kracht"), ("inzicht", "lichaam"), ("seizoen", ""), ("meer", ""), ("check", ""), ("log", ""), ("mcheck", "")):
            p4.evaluate(f"go(() => {{ ui.tab = '{t_}'; if('{ins_}') ui.ins = '{ins_}'; if('{t_}' === 'mcheck') ui.mday = today(); }})"); p4.wait_for_timeout(150)
            offs += [t_ + (('/' + ins_) if ins_ else '') + ': ' + x for x in p4.evaluate(FS)]
        for sid_ in p4.evaluate("weekItems(weekByStart(mondayOf(today()))).map(i => i.s.id).slice(0, 4)"):
            for st_ in ("prep", "start", "log", "eval"):
                p4.evaluate(f"go(() => {{ ui.tab = 'brief'; ui.sid = '{sid_}'; ui.sstep = '{st_}'; ui.sstepFor = '{sid_}'; }})"); p4.wait_for_timeout(80)
                offs += [f"sessie {st_}: " + x for x in p4.evaluate(FS)]
        p4.evaluate("go(() => { ui.tab = 'review'; ui.week = addDays(mondayOf(today()), -7); })"); p4.wait_for_timeout(120); offs += ["rapport: " + x for x in p4.evaluate(FS)]
        p4.evaluate("ui.v6live = {}")
        ok(not offs, f"letterschaal: alle tekst op de negen stappen (12–56 px) {offs[:6]}")
        p4.click('#tabs [data-tab="inzicht"]'); instab(p4, "overzicht"); p4.wait_for_timeout(150)
        ok(p4.locator("#phasecard, #reviewc, #mozart").count() == 0 and p4.locator("#v6dev .v6why").count() == 1, "rust: overzicht zonder dubbele kaarten, uitleg achter Waarom?")
        instab(p4, "lopen"); p4.wait_for_timeout(150)
        ok(p4.locator("#perf .v6fold").count() == 1 and not p4.locator("#perf .v6fold table").first.is_visible() and p4.locator("#view .v6why").count() >= 3, "rust: tempotabellen ingeklapt en uitleg op Lopen achter Waarom?")
        p4.click('#tabs [data-tab="seizoen"]'); p4.wait_for_selector("#v6season")
        ok(p4.locator("#v6hero").count() == 1 and "Mozart" in p4.inner_text("#v6hero") and p4.locator("#phases").count() == 1, "seizoen-tab: hoofddoel en daaronder het seizoen uit het plan")
        ok(p4.locator("#v6hero img[src='img/alps.jpg']").count() == 1 and p4.locator("#v6hero .v6expc dd").count() >= 2 and p4.locator("#season .sshd").count() == 0 and "geen bestaande berg" in p4.inner_text("#v6hero"), "seizoen: één kop met beeld en tellers, niet dubbel")
        nr = p4.locator("#v6races [data-raceopen]").count(); ok(nr >= 3 and p4.locator("#v6build").count() == 1 and "km" in p4.inner_text("#v6build"), f"seizoen: wedstrijdenlijst ({nr}) en opbouw tot de start")
        p4.locator("#v6races > .list [data-raceopen]").first.click(); p4.wait_for_selector("#v6race")
        ok(p4.locator("#v6race #v6rprep").count() == 1 and p4.locator("#v6race #v6rnoprof").count() == 1 and p4.locator("#v6race svg").count() == 0, "wedstrijd: detail met voorbereiding, zonder verzonnen profiel")
        p4.click("[data-raceclose]"); p4.wait_for_selector("#v6races"); ok(p4.locator("#v6race").count() == 0, "wedstrijd: terug naar seizoen")
        p4.evaluate("go(() => { ui.race = '2026-11-15'; })"); p4.wait_for_selector("#v6race")
        ok(p4.locator("#v6rres").count() == 1, "wedstrijd geweest: uitslag of melding dat Strava niets heeft")
        p4.evaluate("go(() => { ui.race = null; })")
        p4.click('#tabs [data-tab="coach"]'); p4.wait_for_selector("#v6coach")
        ok(p4.locator("#v6coach .review").count() == 1 and p4.locator(".v6legend .v6src2").count() == 4 and p4.locator("#v6advt").count() == 1 and p4.locator("#v6ask [data-tab=check]").count() == 1, "coach-tab: weekrapport, legenda wie zegt wat, regeladvies en weekcheck-in")
        ok(p4.evaluate("(() => { const f = document.querySelector('#v6advt'), r = document.querySelector('#v6coach .review'); return !!f && !!r && !!(f.compareDocumentPosition(r) & Node.DOCUMENT_POSITION_FOLLOWING); })()") and "Vorige week" in p4.inner_text("#v6coach"), "coach-tab: deze week bovenaan, het rapport van vorige week eronder")
        if p4.locator("#v6recur").count(): ok(p4.locator("#v6recur details:not([open])").count() == 1 and "coach" in p4.inner_text("#v6recur .v6src2").lower(), "wat terugkomt: letterlijk van de coach, standaard ingeklapt")
        tab(p4, "vandaag"); p4.wait_for_timeout(100)
        if p4.locator("[id^=rpeask_], #checkcard").count(): ok(p4.locator("#v6todo [id^=rpeask_], #v6todo #checkcard").count() == p4.locator("[id^=rpeask_], #checkcard").count(), "vandaag: open taken gebundeld onder nog te doen")
        tab(p4, "coach"); p4.wait_for_selector("#v6coach")
        p4.click("#v6coach [data-review]"); p4.wait_for_selector("#review"); ok("on" in (p4.get_attribute('#tabs [data-tab="coach"]', "class") or ""), "weekrapport opent onder de tab Coach")
        p4.screenshot(path=str(OUT/"ui_amethyst_coach.png"), full_page=True)
        if p4.locator("#phases").count(): ok(p4.locator("#phases .v6ph.nu").count() == p4.evaluate("(PLAN.season||[]).filter(x => x.from <= today() && today() <= x.to).length"), "seizoen: fase op nu alleen als vandaag in die fase valt")
        for t_ in ("vandaag", "week", "coach", "inzicht", "seizoen", "meer"):
            p4.click(f'#tabs [data-tab="{t_}"]'); p4.wait_for_timeout(150); p4.screenshot(path=str(OUT/f"ui_amethyst_{t_}.png"))
        p4.wait_for_selector("#s_look"); p4.click("#s_look"); p4.wait_for_timeout(150)
        ok(p4.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(18, 22, 27)", "nieuw ontwerp uit: oude palet terug")
        p4.reload(); p4.wait_for_selector("#tabs")
        ok(p4.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(18, 22, 27)" and p4.evaluate("JSON.parse(localStorage.getItem('yorick-coach')).settings.look") == "classic", "oude ontwerp blijft gekozen na herladen")
        c4.close()
        b.close()
        print("WebKit (Safari-engine)")
        try:
            wb = p.webkit.launch()
            wctx = wb.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, service_workers="block")
            wp = wctx.new_page(); wp.clock.set_fixed_time(FIXED); werrs = []; wp.on("pageerror", lambda e: werrs.append(str(e)))
            srv.dir = prev; wp.goto(srv.url); wp.wait_for_selector("#tabs"); fill_prev(wp); before = store(wp)
            srv.dir = cur; wp.reload(); wp.wait_for_selector("#tabs"); wp.wait_for_timeout(300)
            check_upgrade(wp, before); features(wp, shots=False, v6=True)   # iPhone: Safari-engine met het standaardontwerp
            ok(not werrs, f"geen JS-fouten in WebKit {werrs[:3]}")
            hm_checks(wb, srv, cur, prev, FIXED, "H&M WebKit")
            mob_checks(wb, srv, cur, prev, FIXED, "I4 WebKit")
            vandaag_hm_checks(wb, srv, cur, FIXED, "Vandaag-HM WebKit")
            dosis_checks(wb, srv, cur, "Dosis WebKit")
            veilig_checks(wb, srv, cur, FIXED, "Veilig WebKit")
            wb.close()
        except Exception as e:
            ok(False, f"WebKit-run: {str(e)[:300]}")
    srv.httpd.shutdown()

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--prev"); a = ap.parse_args()
    tmp = None
    if a.prev:
        tmp = pathlib.Path(tempfile.mkdtemp())
        subprocess.run(f"git -C {ROOT} archive {a.prev} | tar -x -C {tmp}", shell=True, check=True); prev = tmp
    else: prev = ROOT
    static_checks(ROOT, prev)
    browser_tests(ROOT, prev)
    if tmp: shutil.rmtree(tmp)
    print(f"\n{'GESLAAGD' if not FAILS else 'MISLUKT: ' + str(len(FAILS))} — screenshots in tests/out/")
    sys.exit(1 if FAILS else 0)

if __name__ == "__main__": main()
