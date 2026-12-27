#!/usr/bin/env python3
"""Controle vóór een push naar main (R3b punt 8, besluit Yorick 27 december 2026).

Meer Claude-sessies werken aan deze app. Elke sessie werkt op een eigen branch; versienummers worden pas
bij de integratie gekozen. Dit script controleert of de integratie veilig is:

  1. de branch bevat alles wat al op origin/main staat (niemand overschrijft andermans werk);
  2. APP_VERSION en CACHE zijn hoger dan op origin/main (geen versiebotsing);
  3. alle ?v= in index.html (behalve de iconen) zijn gelijk aan APP_VERSION;
  4. ONDERHOUD.md heeft een versieregel voor deze versie;
  5. plan.sealed.json hoort bij plan.json (zelfde controle als de releasetest).

Gebruik:  git fetch origin main && python3 tools/release_check.py
Faalt (exit 1) met een uitleg per punt. Het script verandert niets.
"""
import pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def git(*a):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True)


def version_of(text):
    m = re.search(r"const APP_VERSION = '([\d.]+)'", text)
    return tuple(int(x) for x in m.group(1).split(".")) if m else None


def cache_of(text):
    m = re.search(r"const CACHE = 'coach-v(\d+)'", text)
    return int(m.group(1)) if m else None


def main():
    errs, notes = [], []
    base = "origin/main"
    if git("rev-parse", "--verify", base).returncode:
        print("origin/main onbekend: eerst `git fetch origin main`."); return 1
    if git("merge-base", "--is-ancestor", base, "HEAD").returncode:
        errs.append("deze branch mist commits van origin/main: eerst `git merge origin/main` en opnieuw testen")
    core, sw = (ROOT / "js/core.js").read_text(), (ROOT / "sw.js").read_text()
    v, c = version_of(core), cache_of(sw)
    mv = version_of(git("show", base + ":js/core.js").stdout)
    mc = cache_of(git("show", base + ":sw.js").stdout)
    vs = ".".join(map(str, v)) if v else "?"
    if not v or not c:
        errs.append("APP_VERSION of CACHE niet gevonden")
    else:
        if mv and v <= mv: errs.append(f"APP_VERSION {vs} is niet hoger dan op main ({'.'.join(map(str, mv))})")
        if mc and c <= mc: errs.append(f"CACHE coach-v{c} is niet hoger dan op main (coach-v{mc})")
    html = (ROOT / "index.html").read_text()
    bad = sorted({x for x in re.findall(r"\?v=([\d.]+)", html) if x != vs and x != "3"})
    if bad: errs.append(f"index.html heeft ?v= {', '.join(bad)} naast {vs}")
    if f"v{vs} " not in (ROOT / "ONDERHOUD.md").read_text(): errs.append(f"ONDERHOUD.md heeft geen versieregel voor v{vs}")
    chk = subprocess.run([sys.executable, str(ROOT / "tools/plan_seal.py"), "--check"], cwd=ROOT, capture_output=True, text=True)
    if chk.returncode: errs.append("plan.sealed.json hoort niet bij plan.json: `python3 tools/plan_seal.py`")
    for n in notes: print("let op:", n)
    for e in errs: print("fout:", e)
    if errs: return 1
    print(f"klaar voor integratie: v{vs}, coach-v{c}, bovenop origin/main")
    return 0


if __name__ == "__main__":
    sys.exit(main())
