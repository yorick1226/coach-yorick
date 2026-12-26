# Integratie Herstel & Mobiliteit · stap I0 (voorbereiding)

26 december 2026. Bij deze stap is niets aan de app, `plan.json`, de Sheet of de sync veranderd.

**Besluiten van 26 december:** P1a, P2a en P3a (je volgt mijn adviezen). ID1b: nordic en copenhagen worden krachtoefeningen. Nordic hamstring bestaat al als `NH` ("Nordic hamstring (excentrisch)", herhalingen, alternatief `HC`). De module verwijst daarnaar, dus er komt geen nieuwe code. Copenhagen krijgt de nieuwe krachtcode `CPH`, die nooit eerder gebruikt is. `nordic` en `copenhagen` vervallen als `mobex`-codes, zodat er 16 nieuwe mobiliteitsoefeningen overblijven.

## 1 · Uitgangspunt en back-up

- **Main:** v4.66.5, commit `fef1c91`, `CACHE` = `coach-v136`. Daarop bouwt I1 voort, na een nieuwe `git pull`.
- **Back-uptag is niet gelukt.** De proxy van deze omgeving weigert het pushen van tags; alleen de dev-branch mag. Ik ben daar niet omheen gegaan. De commit `fef1c91` blijft in de geschiedenis van main staan, dus terugzetten kan altijd. Wil je toch een tag, maak die dan zelf aan:

```bash
git tag -a backup/voor-herstel-mobiliteit fef1c91 -m "Back-up vóór integratie Herstel & Mobiliteit"
```

```bash
git push origin backup/voor-herstel-mobiliteit
```

- **Je gegevens.** Je trainingsgegevens staan niet in de repo, maar op je telefoon en in de Sheet. Maak vóór I2 (het moment dat jij de flag aanzet) een back-up: Meer → **Kopieer back-upcode**, en bewaar die tekst ergens buiten de app, bijvoorbeeld in Notities. Met de flag uit (I1) leest of schrijft de module niets.

## 2 · Pijn: van de lichaamskaart naar je ochtendcheck

**Hoe pijn nu werkt in de app.** Pijn wordt per dag opgeslagen als `S.daily[datum].pains = {plek: score 0–10}`. De keuze is uit `PAIN_LOCS`: Kuit L/R, Scheen L/R, Achilles/hiel L/R, Knie L/R, Heup/lies, Onderrug, Voet, Schouder en Anders. Een score van 4 of meer maakt je dag **rood**. Dat gaat naar de Sheet (`enqueue('daily')`) en staat in je weektekst ("Pijn: Kuit L max 5").

**Het voorstel.** Pijn uit de module komt in **datzelfde veld**, via dezelfde `setPains`. Zo werken je bestaande pijnregels (rood, coach, rugregels) zonder wijziging, en is er maar één pijnregistratie. De module krijgt geen eigen pijnveld.

De lichaamskaart heeft 16 gebieden, met links en rechts. Zo komen ze terecht:

| Kaartgebied | Wordt in `pains` | Opmerking |
|---|---|---|
| Kuit en achillespees L/R | **zie P1** | De kaart heeft één gebied; de app kent er twee |
| Scheen L/R | Scheen L/R | één op één |
| Enkel L/R | **zie P2** | De app heeft geen enkel |
| Voet L/R | Voet | De kant gaat verloren |
| Bil en heup, heupbuiger, binnenkant dij | Heup/lies | De kant gaat verloren |
| Onderrug | Onderrug | Hierdoor gelden je bestaande rugregels |
| Schouder | Schouder | |
| Voorkant dij, achterkant dij | **zie P3** | De kaart heeft geen knie |
| Nek, borst, buik, bovenrug, zijkant rug | Anders | |

**Te beslissen:**
- **P1 · Kuit of achillespees.** (a) De kaart vraagt bij dit gebied "kuit of achillespees/hiel?" en schrijft dan het juiste veld. (b) Altijd "Kuit". **Mijn advies: (a).** Achillesklachten vragen een andere aanpak dan kuitklachten, en de app maakt dat onderscheid nu al.
- **P2 · Enkel.** (a) Schrijven als "Anders". (b) "Enkel L" en "Enkel R" toevoegen aan `PAIN_LOCS`. Oude gegevens blijven dan geldig, maar het verandert wat je ochtendcheck toont, en dus het bestaande datamodel. **Mijn advies: (a)** voor nu, en (b) pas als je enkelpijn echt vaker wilt volgen.
- **P3 · Knie.** (a) Een kniegebied (L/R) op de kaart toevoegen dat "Knie L/R" schrijft. (b) Dijpijn als "Anders". **Mijn advies: (a).** Knie staat in je app en bergaf belast je die zwaar; dat de kaart hem mist, is een gat.

De score blijft 0–10, met dezelfde grens van 4 als in de app. De module voegt geen nieuwe pijnregel toe. Tot de beslisregels zijn goedgekeurd, beslissen de bestaande regels.

## 3 · Nieuwe id's

Ik heb gecontroleerd of deze codes ooit in `plan.json` op main voorkwamen, in alle 20 versies in de geschiedenis: als routine, mobiliteitsoefening, krachtoefening of sessie-id. **Geen ervan is ooit gebruikt**, dus er wordt niets hergebruikt.

- **Routines (11 nieuw):** `WU_BERG2`, `NA_DUUR`, `KRACHT_ON`, `KUIT_NA`, `AVOND`, `NA_FIETS`, `BRICK_T`, `ZWEM_DROOG`, `ONDH_RUST`, `ONDH_DRUK`, `ONDH_TAPER`.
  - De 28 bestaande routines (`RUG`, `WU_*`, `CD_*`, `REC_*`, `MOB_*`, `RUG_B/C`) houden hun id en inhoud.
- **Mobiliteitsoefeningen (18 nieuw):** `stepdown`, `copenhagen`, `nordic`, `calfbent`, `spanish`, `bandevert`, `shortfoot`, `sidelegab`, `slbridge`, `chintuck`, `wrist`, `hikestep`, `drill_a`, `drill_b`, `drill_hb`, `bander`, `streamline`, `zitenkel`.
  - De 67 bestaande blijven ongewijzigd.
- **Aliassen in het prototype:** `hip9090` → `9090` en `calfecc` → `calfslow`. Die worden niet als nieuwe codes opgeslagen.
  - `drill_a` en `drill_b` verwezen eerder naar `askip`, maar zijn nu eigen oefeningen met een eigen code. `askip` zelf blijft bestaan.

**ID1 · Te beslissen:**
- `nordic` (nordic hamstring) en `copenhagen` (Copenhagen-adductor) zijn eigenlijk krachtoefeningen.
- (a) Ik zet ze in `mobex` als korte onderhoudsvariant, zonder gewicht of herhalingsregistratie.
- (b) Ze worden krachtoefeningen in `exercises`, met een nieuwe hoofdlettercode. Dan vallen ze onder je bestaande krachtlogging en progressie.
- **Mijn advies: (b)** als je ze in je krachtsessies wilt zien, anders (a). Dat weet jij beter dan ik.

## 4 · Wat ik in I0 nog niet kon doen

- **De back-uptag:** zie hierboven.
- **Een "flag uit = app identiek"-test** schrijf ik pas in I1, omdat die tegen de echte app draait.
- **Wat bij I1 wijzigt:** `index.html`, `js/` (nieuwe module), `css/`, `media/` (nieuw), `tools/build_site.py`, `sw.js`, `js/core.js` (`APP_VERSION` en één nieuw veld in `migrate()`). Dat is een productie-deploy met de flag uit, en daarvoor vraag ik je apart akkoord.
