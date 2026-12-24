# Tests prototype V4

Start een server in de hoofdmap van de repo en draai daarna de suites:

    python3 -m http.server 8767
    node proto/v4/tests/v4.js            # V4-fouten en randgevallen
    node proto/v4/tests/v4b.js webkit    # catalogus en iPhone-pagina; zonder argument Chromium

Alle suites gebruiken Playwright en `http://localhost:8767/proto/v4/`. `regels3_v4.js` draait in Node, zonder browser.
