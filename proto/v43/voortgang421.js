/* V4.2.1 · één bron voor voortgang: metingen, sessies, gevoel en pijn (FICTIEF).
   - Weken zijn ISO-weken, berekend uit datums, in hetzelfde formaat als de productie-app (plan.json: "2026-W52").
     2026 heeft een week 53 (28 dec – 3 jan); daarna begint 2027 bij W01. Er bestaat geen "week 55".
   - Ontbrekend is niet hetzelfde als "geen klachten": per sessie is pijn 'nee' (gevraagd, geen pijn), 'ja', of null (niet gevraagd
     of niet beantwoord). Gevoel is null als je na de routine niets tikte. Grafieken tonen null als gat, nooit als nul of als gemiddelde.
   - De lopende week telt niet mee in percentages: die is nog niet om.
   - Alle teksten in Voortgang, traject en weekreview worden hieruit afgeleid. Er staat nergens een vaste conclusie. */
(function(W){
  'use strict';
  /* ---------- ISO-weken ---------- */
  const DAG = 864e5;
  const utc = d => typeof d === 'string' ? new Date(d + 'T00:00:00Z') : new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  function wk(d){ const t = utc(d), dn = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - dn + 3); const j = t.getUTCFullYear(), j4 = new Date(Date.UTC(j, 0, 4));
    const n = 1 + Math.round(((t - j4) / DAG - 3 + ((j4.getUTCDay() + 6) % 7)) / 7); return j + '-W' + String(n).padStart(2, '0'); }
  function maandag(key){ const [j, n] = key.split('-W').map(Number); const j4 = new Date(Date.UTC(j, 0, 4)); return new Date(j4.getTime() + (-((j4.getUTCDay() + 6) % 7) + (n - 1) * 7) * DAG); }
  const plus = (key, n) => wk(new Date(maandag(key).getTime() + n * 7 * DAG + 3 * DAG));
  const tussen = (a, b) => Math.round((maandag(b) - maandag(a)) / (7 * DAG));
  const weken = (a, b) => { const out = []; for(let k = a; tussen(k, b) >= 0; k = plus(k, 1)) out.push(k); return out; };
  const MND = ['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
  const dm = d => d.getUTCDate() + ' ' + MND[d.getUTCMonth()];
  const nr = key => Number(key.split('-W')[1]);
  /* "wk 53" of, in een ander jaar dan vandaag, "wk 2 (2027)" */
  const label = (key, ref) => 'wk ' + nr(key) + (key.slice(0, 4) !== (ref || VANDAAG).slice(0, 4) ? ' van ' + key.slice(0, 4) : '');
  const bereik = key => { const m = maandag(key), z = new Date(m.getTime() + 6 * DAG); return dm(m) + ' – ' + dm(z) + (m.getUTCFullYear() !== z.getUTCFullYear() ? ' ' + z.getUTCFullYear() : ''); };
  const weeksInJaar = j => nr(wk(j + '-12-28'));

  /* ---------- vandaag (prototype) ---------- */
  const VANDAAG_DATUM = '2026-12-24'; const VANDAAG = wk(VANDAAG_DATUM);

  /* ---------- trainingsblokken (fictief) ---------- */
  const BLOKKEN = [{n:'Opbouw najaar', van:'2026-W37', tot:'2026-W44'}, {n:'Voorbereiding Ibiza', van:'2026-W45', tot:'2026-W48'}, {n:'Herstel', van:'2026-W49', tot:'2026-W49'}, {n:'Basis en kracht', van:'2026-W50', tot:'2027-W02'}];

  /* ---------- metingen: knie-naar-muur, cm, met datum (fictief) ---------- */
  const METING = {n:'Knie-naar-muur', eenheid:'cm', fout:2.0, interval:3};   // volgende hertest = laatste meting + 3 ISO-weken, over de jaargrens heen
  const METINGEN = [{d:'2026-09-15', L:6.0, R:10.5}, {d:'2026-10-06', L:6.5, R:11.0}, {d:'2026-10-27', L:7.0, R:11.0}, {d:'2026-11-17', L:7.5, R:10.5}, {d:'2026-12-08', L:7.0, R:11.5}, {d:'2026-12-22', L:7.5, R:11.0}]
    .map(x => Object.assign({wk: wk(x.d)}, x));

  /* ---------- sessies Kuit en achillespees, per keer (fictief) ----------
     vrij/stijf: jouw tik na de routine (1–5), null = niet getikt. pijn: 'nee' | 'ja' | null (niet gevraagd of niet beantwoord). */
  const S = (d, vrij, stijf, pijn) => ({d, wk: wk(d), vrij, stijf, pijn});
  const SESSIES = [
    S('2026-11-02',2,4,'nee'), S('2026-11-04',2,4,'nee'), S('2026-11-07',null,null,null),
    S('2026-11-10',2,4,'nee'), S('2026-11-13',2,4,'nee'),
    S('2026-11-16',2,4,'nee'), S('2026-11-18',3,3,'nee'), S('2026-11-21',2,4,'nee'),
    S('2026-11-25',null,null,null),
    S('2026-11-30',3,3,'nee'), S('2026-12-02',3,3,'nee'), S('2026-12-05',3,3,'nee'),
    S('2026-12-08',3,3,'nee'), S('2026-12-11',3,3,'nee'),
    S('2026-12-14',3,3,'nee'), S('2026-12-16',4,2,'nee'), S('2026-12-19',3,3,'nee'),
    S('2026-12-21',4,2,'nee'), S('2026-12-23',4,2,'nee')];
  const GEPLAND = 3;   // per week, zoals goedgekeurd

  /* ---------- per week afleiden ---------- */
  const gem = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
  function week(key, ses){ ses = ses || SESSIES; const xs = ses.filter(s => s.wk === key);
    return {wk:key, lopend: key === VANDAAG, gepland:GEPLAND, gedaan:xs.length, vrij:gem(xs.map(s => s.vrij)), stijf:gem(xs.map(s => s.stijf)),
      getikt: xs.filter(s => s.vrij != null).length, pijnNee: xs.filter(s => s.pijn === 'nee').length, pijnJa: xs.filter(s => s.pijn === 'ja').length, pijnOnbekend: xs.filter(s => s.pijn == null).length}; }
  /* pijn in een week: 'ja' als er ooit ja is; 'nee' alleen als élke sessie 'nee' zei; anders 'onbekend' (ook als er geen sessie was) */
  const pijnStatus = w => w.pijnJa ? 'ja' : (w.gedaan && w.pijnNee === w.gedaan) ? 'nee' : w.gedaan ? 'deels onbekend' : 'geen sessie';

  /* ---------- routines per week, alle routines (fictief) ---------- */
  const GEDAAN = [['2026-W45',3,1,1],['2026-W46',3,0,0],['2026-W47',2,2,1],['2026-W48',1,0,2],['2026-W49',1,2,0],['2026-W50',3,1,0],['2026-W51',3,2,1],['2026-W52',2,1,0]]
    .map(([k, plan, opt, skip]) => ({wk:k, plan, opt, skip, lopend: k === VANDAAG}));
  const GEVOEL_HEUP = [{wk:'2026-W48', vrij:3, stijf:3}, {wk:'2026-W50', vrij:3, stijf:3}, {wk:'2026-W52', vrij:4, stijf:2}];

  /* ---------- afgeleide zinnen (dezelfde in Voortgang, traject, kaart en weekreview) ---------- */
  const f1 = x => String(Math.round(x * 10) / 10).replace('.', ',');
  const fs = x => (x >= 0 ? '+' : '−') + f1(Math.abs(x));
  function metingZin(van, tot){ const a = van || METINGEN[0], z = tot || METINGEN[METINGEN.length - 1], d = z.L - a.L, n = METINGEN.filter(m => tussen(a.wk, m.wk) >= 0 && tussen(m.wk, z.wk) >= 0).length;
    const vs = z.R - z.L, groot = METINGEN.filter(m => m.R - m.L > METING.fout).length;
    return 'Links van '+f1(a.L)+' cm ('+label(a.wk)+') naar '+f1(z.L)+' cm ('+label(z.wk)+'): '+fs(d)+' cm over '+n+' metingen. '
      + (Math.abs(d) <= METING.fout ? 'Dat valt binnen de aangenomen meetfout van ±'+f1(METING.fout)+' cm: geen vooruitgang of achteruitgang vast te stellen.' : 'Dat is meer dan de aangenomen meetfout van ±'+f1(METING.fout)+' cm.')
      + ' Rechts is bij elke meting meer dan die meetfout groter ('+groot+' van '+METINGEN.length+'; nu '+f1(vs)+' cm).'; }
  function aanleidingZin(tot){ const v = METINGEN.filter(m => tussen(m.wk, tot) >= 0).slice(-3); const vs = v.map(m => m.R - m.L);
    return 'Knie-naar-muur links '+v.length+' keer achter elkaar '+f1(Math.min(...vs))+(Math.min(...vs) !== Math.max(...vs) ? ' tot '+f1(Math.max(...vs)) : '')+' cm minder dan rechts ('+v.map(m => label(m.wk)).join(', ')+')'; }

  W.VG = {wk, maandag, plus, tussen, weken, label, bereik, nr, weeksInJaar, VANDAAG, VANDAAG_DATUM, BLOKKEN, METING, METINGEN, SESSIES, GEPLAND, week, pijnStatus, GEDAAN, GEVOEL_HEUP, metingZin, aanleidingZin, f1, fs, gem};
})(window);
