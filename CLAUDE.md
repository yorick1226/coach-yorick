# Coach-app Yorick — instructies voor Claude Code

Persoonlijke trainings-PWA (vanilla JS, geen framework), live op GitHub Pages: https://yorick1226.github.io/coach-yorick/
Gebruiker: Yorick (Nederlands). Antwoord en schrijf UI-teksten in het Nederlands, zinsvorm, geen hoofdletterlabels.

## Lees eerst
- **ROADMAP.md** bevat de ontwikkelfases, de huidige fase en de open punten. Werk niet vooruit op een latere fase.
- **ONDERHOUD.md** bevat de harde regels en per versie wat er veranderde. Die regels gelden altijd.
- De belangrijkste:
  - `localStorage`-sleutel `yorick-coach` nooit wijzigen.
  - Oefeningcodes en sessie-id's nooit hergebruiken.
  - Bij elke release van app-bestanden of `plan.json`: `CACHE` in `sw.js` ophogen (en `APP_VERSION` in `js/core.js` bij codewijzigingen).
  - Geen gezondheidsdata in de repo: repo en site zijn openbaar.

## Structuur
- `index.html` + `css/app.css` + `js/core.js`, `judge.js`, `views.js`, `v6.js`, `insight.js`, `coach.js`, `dash.js`, `checkin.js`, `app.js`. Dit zijn klassieke scripts met gedeelde globale scope; de volgorde in index.html doet ertoe.
- `plan.json` is het trainingsschema plus oefeningen, seizoen en mijlpalen. Het wordt meestal vanuit de coach-chat bijgewerkt: **altijd eerst `git pull`** voordat je iets wijzigt. **Na elke wijziging `python3 tools/plan_seal.py`** (sinds v4.65 laadt de app het versleutelde `plan.sealed.json`; de test faalt als dat niet bij `plan.json` hoort).
- `strava.json` en `ics/` staan sinds 26 december 2026 niet meer in de repo (R3; ze staan in `.gitignore`). Zet ze niet terug in de repo: de repo is openbaar. De app haalt activiteiten via `sync/Code.gs` (recent en geschiedenis, R5). `tools/strava_build.py` en `strava_seal.py` worden niet meer gebruikt.
- **Uitzondering, besluit Yorick 27 december 2026 (v4.75):** het agenda-abonnement `ics/all.ics` staat bewust weer op de site. `tools/build_site.py` bouwt het tijdens de uitrol uit `plan.json` met `tools/build_ics.py`; in de repo komt geen `ics/`. Losse week-ics blijven weg. Bewust risico: het schema is zo op twee plekken openbaar (ook `plan.json`, dat ook blijft).
- Alleen bestanden in de allowlist van `tools/build_site.py` komen online.
- `sync/Code.gs` is de Apps Script-backend (Google Sheet, Oura en Strava). Geheimen staan alleen in Script Properties, nooit in de repo.

## Testen en publiceren
- **Releaseprocedure (sinds 27 december 2026):** code op een eigen branch, versienummer pas bij de integratie, en vóór elke push naar `main` `python3 tools/release_check.py`. Zie `ONDERHOUD.md`, "Releaseprocedure". Productie-uitrol alleen met akkoord van Yorick.
- `python3 tests/run_tests.py --prev HEAD` (Playwright, Chromium + WebKit). Dit is een upgradetest vanaf de vorige commit en moet slagen.
- Pushen naar `main` start `.github/workflows/pages.yml`: eerst de tests, dan de deploy.
- Commits als `yorick1226 <yorick1226@users.noreply.github.com>`.

## Ontwerp
Donker, paars als merkkleur (`--pur`), oranje (`--trail`) voor wedstrijden, gletsjerblauw (`--glac`) voor de coach, mos (`--moss`) voor gedaan. Lettertype Archivo (zelf gehost, variabele breedte).

---

# Permanente projectinstructies

Vastgelegd op verzoek van Yorick op 25 december 2026. Ze gelden voor al het ontwikkelwerk aan deze app.

**Bij tegenstrijdigheid:** een expliciete opdracht van Yorick gaat voor, daarna de harde regels in `ONDERHOUD.md`, daarna dit bestand, daarna `ROADMAP.md`. Meld het conflict; los het niet stilzwijgend op. Een opdracht om iets te bouwen heft de regels over kosten, privacy en gegevensbehoud niet vanzelf op.

## Doel

Een wetenschappelijk onderbouwde, persoonlijke AI-performancecoach die deze onderdelen combineert: hardlopen en conditie, kracht en spierontwikkeling, trainingsschema's, belasting en prestaties, slaap, stress en herstel, voeding en energiebalans, gewicht en lichaamssamenstelling, gezondheidsgegevens, AI-coaching en langetermijnanalyse.

- Dit is de app van Yorick zelf. Andere fitnessapps of repo's vallen hierbuiten; wijzig ze niet vanuit dit project.
- De visie is geen takenlijst. Bouw niets alleen omdat het hier of in `ROADMAP.md` staat; volg de actuele prioriteiten en eerdere besluiten van Yorick.

## Huidige prioriteit: de webapp afronden

- De webapp gaat voor tot alle kernfuncties zijn uitgewerkt, getest en geoptimaliseerd.
- **Begin niet met Capacitor, Xcode, HealthKit of andere native iOS-ontwikkeling** zonder expliciete toestemming. Installeer er ook nog niets voor.
- Ga pas naar een volgende fase als de huidige voldoende is afgerond én Yorick daar expliciet toestemming voor geeft.

## Kosten: extra budget is €0

- Kies eerst gratis en open source. Zoek gratis alternatieven voordat je iets betaalds noemt.
- Voeg nooit een betaalde API, plugin, dienst of abonnement toe zonder expliciete toestemming, en maak geen betaald account aan.
- Meld **vooraf** als een keuze later geld kan kosten. Maak onderscheid tussen eenmalig, terugkerend en gebruiksafhankelijk.
- Gebruik bestaande infrastructuur en abonnementen. Houd rekening met de limieten en voorwaarden van gratis abonnementen.
- Beperk API-verkeer, opslag en AI-tokens. Bouw zelf als dat technisch en financieel verstandig is.

## Yorick leert mee

Werk als senior engineer, architect en programmeermentor. Het doel is dat Yorick de app zelf kan bouwen, onderhouden en repareren.

Bij een **belangrijke** implementatie (nieuwe functie, koppeling, opslag of architectuur):
1. **Vooraf:** wat je bouwt, waarom zo, en waar relevant de alternatieven met voor- en nadelen.
2. **Uitleg:** hoe het technisch werkt, welke bestanden en onderdelen meedoen, en de belangrijkste programmeerconcepten in gewone taal.
3. **Daarna:** hoe Yorick het zelf test, en waar hij kijkt als het misgaat.
4. **Vastleggen:** de beslissing en de reden in de versieregel in `ONDERHOUD.md`.

Bij een kleine fix volstaan een paar zinnen. Kies begrijpelijke, onderhoudbare code boven slimme code.

## Architectuur

- Houd rekenregels, weergave, opslag en koppelingen uit elkaar, zodat ze herbruikbaar en testbaar blijven. Verwerk data op één centrale plek.
- Geef elke databron een duidelijke grens: vertaal externe data bij binnenkomst naar het eigen formaat van de app.
- Houd nieuwe browserspecifieke aanroepen (opslag, delen, trillen, OAuth-redirect) bij elkaar in een kleine functie, niet verspreid door de schermen.
- Houd de mobiele weergave goed en de authenticatie veilig.
- **Geen refactoring of architectuurwijziging alleen als voorbereiding op een native app.** Weeg het mee als je dat deel toch al aanpast.

## Data-principes (uit de data- en API-audit van 25 december 2026)

- **Werk in werkpakketten (R3, R4, …) uit `ROADMAP.md`, in die volgorde.** Een pakket is pas af als alle punten onder "Klaar als" aantoonbaar gelden en Yorick het heeft goedgekeurd. Nieuwe wensen komen eerst als pakket of punt in `ROADMAP.md`; geen tweede roadmap of los traject.
- **Haal alleen data op die je gebruikt.** Een nieuw veld uit Strava of Oura komt er pas in als het in een berekening, beoordeling of advies meetelt. Streef niet naar volledige API-dekking.
- **Drempels nooit automatisch overnemen.** FTP, LTHR, drempeltempo en zones hebben één bevestigde waarde met bron en datum. Een andere bron of berekening levert hooguit een voorstel en een melding.
- **Geen stille fouten.** Een koppeling die faalt, toont dat in Meer; een berekening met te weinig data toont "onvoldoende gegevens".
- **Gezondheidsdata alleen privé:** `localStorage`, de eigen Sheet, of versleuteld. Nooit leesbaar in de openbare repo, de site, tests of screenshots.
- **Niets nieuws naar een taalmodel** (export, in-app AI) voordat R7 voor die bron is afgerond.
- Werkt een sessie aan iets wat de roadmap of het audit-rapport raakt: werk `ROADMAP.md` bij in dezelfde commit.

## Ontwikkelstandaarden

- Preserve existing functionality. Never remove working functionality without a clear reason and approval.
- Avoid unnecessary rewrites, dependencies and vendor lock-in.
- Keep the architecture modular, maintainable and scalable.
- Use Git; create a checkpoint before major changes.
- Never expose API keys, access tokens or sensitive health data.
- Verify third-party API terms and AI-processing restrictions before building on a data source.
- Never present mock data or placeholders as working functionality.
- Test with real data where safely possible. Never put real health data in the repo, tests or screenshots.
- Implement proper error handling; handle missing and incomplete data correctly.
- Prevent duplicate records and measurements.
- Clearly distinguish measured values from calculated estimates.
- Use scientifically supported methods. Communicate limitations and uncertainties; never invent sources.
- Document important architectural decisions.
- Never introduce recurring costs without explicit approval.
