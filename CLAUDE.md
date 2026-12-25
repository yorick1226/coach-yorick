# Coach-app Yorick — instructies voor Claude Code

Persoonlijke trainings-PWA (vanilla JS, geen framework), live op GitHub Pages: https://yorick1226.github.io/coach-yorick/
Gebruiker: Yorick (Nederlands). Antwoord en schrijf UI-teksten in het Nederlands, zinsvorm, geen hoofdletterlabels.

## Lees eerst
- **ONDERHOUD.md** bevat de harde regels en per versie wat er veranderde. Die regels gelden altijd.
- De belangrijkste:
  - `localStorage`-sleutel `yorick-coach` nooit wijzigen.
  - Oefeningcodes en sessie-id's nooit hergebruiken.
  - Bij elke release van app-bestanden of `plan.json`: `CACHE` in `sw.js` ophogen (en `APP_VERSION` in `js/core.js` bij codewijzigingen).
  - Geen gezondheidsdata in de repo: repo en site zijn openbaar.

## Structuur
- `index.html` + `css/app.css` + `js/core.js`, `views.js`, `insight.js`, `coach.js`, `checkin.js`, `app.js`. Dit zijn klassieke scripts met gedeelde globale scope; de volgorde in index.html doet ertoe.
- `plan.json` is het trainingsschema plus oefeningen, seizoen en mijlpalen. Het wordt meestal vanuit de coach-chat bijgewerkt: **altijd eerst `git pull`** voordat je iets wijzigt. **Na elke wijziging `python3 tools/plan_seal.py`** (sinds v4.65 laadt de app het versleutelde `plan.sealed.json`; de test faalt als dat niet bij `plan.json` hoort).
- `strava.json` wordt elke avond bijgewerkt door een geplande taak (commit "Strava-sync").
- `ics/` wordt gegenereerd door `python3 tools/build_ics.py`.
- `sync/Code.gs` is de Apps Script-backend (Google Sheet + Oura). Geheimen staan alleen in Script Properties, nooit in de repo.

## Testen en publiceren
- `python3 tests/run_tests.py --prev HEAD` (Playwright, Chromium + WebKit). Dit is een upgradetest vanaf de vorige commit en moet slagen.
- Pushen naar `main` start `.github/workflows/pages.yml`: eerst de tests, dan de deploy.
- Commits als `yorick1226 <yorick1226@users.noreply.github.com>`.

## Ontwerp
Donker, paars als merkkleur (`--pur`), oranje (`--trail`) voor wedstrijden, gletsjerblauw (`--glac`) voor de coach, mos (`--moss`) voor gedaan. Lettertype Archivo (zelf gehost, variabele breedte).
