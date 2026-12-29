#!/usr/bin/env python3
"""Planschematest (R3b punt 7, 27 december 2026).

Controleert de vorm van plan.json, zodat een tikfout van de coach de app niet stuk maakt.
- Fout (de releasetest faalt): onbekend sessietype, dag buiten zijn week, week niet op maandag, weeknummer klopt niet,
  definitieve week zonder dagen, verkeerde tgt.hr of tgt.pace.
- Waarschuwing (blokkeert niets): een conceptweek zonder dagen. Die mag leeg zijn tot de coach hem invult;
  binnen 7 dagen staat er een duidelijke waarschuwing bij, want dan toont Vandaag "Nog niet gepland".

Gebruik: python3 tests/plan_schema.py [plan.json] [--today JJJJ-MM-DD]
Ook aangeroepen door tests/run_tests.py.
"""
import datetime as dt, json, pathlib, sys

TYPES = {"run", "bike", "swim", "strength", "plyo", "hyrox", "mobility", "rest", "walk", "race", "sport"}


def iso_week(d):
    y, w, _ = d.isocalendar()
    return f"{y}-W{w:02d}"


def check(plan, today=None):
    """Geeft (fouten, waarschuwingen) terug, als lijsten met zinnen."""
    errs, warns = [], []
    today = today or dt.date.today()
    for w in plan.get("weeks", []):
        wid, start = w.get("id", "?"), w.get("start", "")
        try:
            mon = dt.date.fromisoformat(start)
        except ValueError:
            errs.append(f"{wid}: start '{start}' is geen datum"); continue
        if mon.weekday() != 0: errs.append(f"{wid}: start {start} is geen maandag")
        if iso_week(mon) != wid: errs.append(f"{wid}: start {start} hoort bij {iso_week(mon)}")
        if w.get("status") not in ("concept", "definitief"): errs.append(f"{wid}: status '{w.get('status')}' is niet concept of definitief")
        days = w.get("days", [])
        if not days:
            if w.get("status") == "definitief": errs.append(f"{wid}: definitieve week zonder dagen")
            else:
                left = (mon - today).days
                if -6 <= left <= 7: warns.append(f"{wid} (vanaf {start}) is nog leeg en begint binnen 7 dagen: Vandaag toont dan 'Nog niet gepland'")
            continue
        for d in days:
            try:
                dd = dt.date.fromisoformat(d.get("date", ""))
            except ValueError:
                errs.append(f"{wid}: dag '{d.get('date')}' is geen datum"); continue
            if not (mon <= dd <= mon + dt.timedelta(days=6)): errs.append(f"{wid}: dag {dd} valt buiten de week")
            for s in d.get("s", []):
                sid = s.get("id", "?")
                if s.get("t") not in TYPES: errs.append(f"{sid}: onbekend type '{s.get('t')}' (toegestaan: {', '.join(sorted(TYPES))})")
                tgt = s.get("tgt") or {}
                hr = tgt.get("hr")
                if hr is not None:
                    nums = [x for x in ([*(hr.get("doel") or [])] + [hr.get("waarschuw"), hr.get("max")]) if x is not None] if isinstance(hr, dict) else None
                    if not isinstance(hr, dict) or not nums: errs.append(f"{sid}: tgt.hr moet doel, waarschuw of max hebben")
                    elif not all(isinstance(x, (int, float)) and 80 <= x <= 220 for x in nums): errs.append(f"{sid}: tgt.hr bevat een waarde buiten 80–220")
                    else:
                        doel = hr.get("doel")
                        if doel is not None and (len(doel) != 2 or doel[0] > doel[1]): errs.append(f"{sid}: tgt.hr.doel moet [laag, hoog] zijn")
                        if doel and hr.get("max") is not None and hr["max"] < doel[1]: errs.append(f"{sid}: tgt.hr.max ligt onder het doelbereik")
                        if hr.get("waarschuw") is not None and hr.get("max") is not None and hr["waarschuw"] > hr["max"]: errs.append(f"{sid}: tgt.hr.waarschuw ligt boven max")
                pace = tgt.get("pace")
                if pace is not None and not (isinstance(pace, list) and len(pace) == 2 and all(isinstance(x, (int, float)) for x in pace) and pace[0] <= pace[1]):
                    errs.append(f"{sid}: tgt.pace moet [snelst, langzaamst] in seconden per km zijn")
    return errs, warns


if __name__ == "__main__":
    args = sys.argv[1:]
    today = None
    if "--today" in args:
        i = args.index("--today"); today = dt.date.fromisoformat(args[i + 1]); del args[i:i + 2]
    path = pathlib.Path(args[0]) if args else pathlib.Path(__file__).resolve().parent.parent / "plan.json"
    e, w = check(json.loads(path.read_text()), today)
    for x in w: print("let op:", x)
    for x in e: print("fout:", x)
    print("planschema in orde" if not e else f"{len(e)} fout(en)")
    sys.exit(1 if e else 0)
