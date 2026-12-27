#!/usr/bin/env python3
"""Bouwt de map die naar GitHub Pages gaat (v4.63, privacy fase 0).

Alleen de app-schil gaat online: een allowlist, niet de hele repo. Persoonlijke en ontwikkelbestanden
(strava.json, ics/, sync/, tests/, tools/, *.md) blijven in de repo maar komen niet meer op de site.
Gebruik: python3 tools/build_site.py <doelmap>   (de map wordt eerst leeggemaakt)
Faalt (exit 1) als er iets in de doelmap belandt dat er niet hoort, of als een bestand uit CORE in sw.js ontbreekt.
"""
import pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
# Losse bestanden en hele mappen die online mogen. Nieuw bestand voor de app? Hier toevoegen (zie ONDERHOUD.md).
FILES = ["index.html", "sw.js", "manifest.webmanifest", "plan.json", "plan.sealed.json", "privacy.html", "logo.svg",
         "icon-192.png", "icon-512.png", "apple-touch-icon.png",
         "splash-1125x2436.png", "splash-1170x2532.png", "splash-1179x2556.png", "splash-1290x2796.png",
         "tools/strava_pub.txt"]   # publieke sleutel; de app vergelijkt je hartslagsleutel ermee
DIRS = ["css", "js", "fonts", "img", "media"]
# Wat nooit online mag, ook niet als iemand het later aan de allowlist toevoegt.
FORBID = re.compile(r"(^|/)(strava[^/]*\.json|(?!all\.ics$)[^/]*\.ics|.*\.fit|.*\.gs|.*\.md|.*\.py|export[^/]*)$|^(ics(?!/all\.ics$)|sync|tests|tools(?!/strava_pub\.txt$))(/|$)", re.I)

def build(dest: pathlib.Path) -> list:
    if dest.exists(): shutil.rmtree(dest)
    dest.mkdir(parents=True)
    for f in FILES:
        src = ROOT / f
        if src.exists():
            (dest / f).parent.mkdir(parents=True, exist_ok=True); shutil.copy2(src, dest / f)
    for d in DIRS:
        if (ROOT / d).is_dir(): shutil.copytree(ROOT / d, dest / d)
    # v4.75 (27 dec 2026, op verzoek van Yorick): het agenda-abonnement staat weer online voor Apple Agenda.
    # Alleen ics/all.ics, gebouwd uit plan.json tijdens de uitrol; de repo zelf bevat geen ics/.
    sys.path.insert(0, str(ROOT / "tools")); import importlib; bi = importlib.import_module("build_ics"); importlib.reload(bi)
    bi.ROOT = ROOT; bi.main(str(dest / "ics"))
    (dest / ".nojekyll").write_text("")
    errs = []
    names = sorted(str(p.relative_to(dest)).replace("\\", "/") for p in dest.rglob("*") if p.is_file())
    errs += [f"verboden bestand in de uitrol: {n}" for n in names if FORBID.search(n)]
    core = re.search(r"const CORE = \[(.*?)\];", (ROOT / "sw.js").read_text(), re.S)
    for u in re.findall(r"'([^']+)'", core.group(1) if core else ""):
        u = u.split("?")[0]
        if u not in ("./", "") and not (dest / u).is_file(): errs.append(f"sw.js CORE noemt {u}, maar dat staat niet in de uitrol")
    return errs, names

if __name__ == "__main__":
    if len(sys.argv) != 2: sys.exit(__doc__)
    errs, names = build(pathlib.Path(sys.argv[1]))
    print(f"{len(names)} bestanden in de uitrol")
    for e in errs: print("FOUT:", e)
    sys.exit(1 if errs else 0)
