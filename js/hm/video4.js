/* V4 · vooraf gerenderde bewegingen (MakeHuman CC0-model, Blender Cycles) en de uitleg die erbij hoort.
   Sleutels zijn de bestaande oefeningcodes uit plan.json. Een oefening zonder video valt terug op 2D, daarna op de lichaamskaart. */
(function(){
'use strict';
window.VID4 = {
  anklerock: {src:'media/hm/anklerock', side:'L', camKort:'van opzij', loopS:2.96, eindS:1.25, w:600, h:750,
    richting:[{van:[0.422,0.523], naar:[0.34,0.541], a:0.03, b:0.42}] /* V4.2: knie stopt vóór de muur (proj fr 30) */, hints:[{a:0.03, b:0.42, t:'Knie over je tweede teen naar de muur'}, {a:0.42, b:0.6, t:'Hiel blijft liggen'}, {a:0.6, b:0.98, t:'Rustig terug'}], cam:'van opzij, zodat je knie, tenen en hiel ziet',
    info:{doel:'Meer enkelbuiging onder belasting: nodig voor bergaf lopen, steile klimmen en diep zakken. In je plan hoort hij bij het aandachtspunt linkerenkel.',
      start:'Uitvalspas voor een muur. Voorste voet ongeveer 10 cm van de muur, handen tegen de muur, gewicht op de voorste voet.',
      stappen:['Knie recht naar voren over je tweede teen, richting de muur.', 'Hiel blijft op de grond. Kort vasthouden.', 'Rustig terug. Gaat het makkelijk, zet de voet een paar centimeter verder van de muur.'],
      eind:'Knie raakt de muur net, of komt er dichtbij. Hiel ligt nog plat.',
      fouten:['hiel komt los van de grond','knie valt naar binnen','voet draait naar buiten','verend doorduwen in plaats van rustig bewegen'],
      makkelijker:'Voet dichter bij de muur, minder ver naar voren.', moeilijker:'Voet in kleine stappen verder van de muur.',
      stop:'Stop bij een knellende of scherpe pijn voor in de enkel, of pijn die na afloop blijft. Het is geen test van hoe ver je komt.',
      bewijs:'Knie-naar-muur is als meting redelijk betrouwbaar (Bennell e.a., 1998; niet opnieuw nagelezen). Dat herhaald oefenen de enkelbuiging blijvend vergroot, is beperkt onderzocht: gangbare praktijk.'}},
  stepdown: {src:'media/hm/stepdown', side:'L', camKort:'schuin voor', loopS:4.96, eindS:3.5, w:600, h:750, cam:'schuin van voren op kniehoogte, zodat je ziet of de knie boven de tweede teen blijft',
    richting:[{van:[0.65,0.38], naar:[0.67,0.455], a:0.1, b:0.7}] /* naast de heup, omlaag: een pijl bij de knie leest door het perspectief als 'knie naar binnen' */, hints:[{a:0.1, b:0.7, t:'Drie tellen zakken, knie boven je tweede teen'}, {a:0.7, b:0.77, t:'Hiel tikt alleen de grond'}, {a:0.77, b:0.98, t:'Omhoog met het steunbeen'}],
    info:{doel:'Excentrische kracht van de quadriceps voor het afdalen. Voorgestelde oefening: staat nog niet in je plan.',
      start:'Op een stevige verhoging van 15–20 cm. Linkervoet plat op de rand, rechtervoet vrij ervoor, handen in de zij.',
      stappen:['Zak in drie tellen door je linkerknie. De knie blijft boven je tweede teen.', 'Je rechterhiel tikt de grond, zonder gewicht.', 'Duw omhoog met het linkerbeen tot je rechtop staat.'],
      eind:'Rechtop, bekken recht, vrije voet hangt voor de verhoging.',
      fouten:['knie valt naar binnen','bekken zakt aan de vrije kant','vallen in plaats van zakken','afzetten met de vrije voet'],
      makkelijker:'Lagere verhoging of iets vasthouden.', moeilijker:'Hogere verhoging, langzamer, of een rugzak.',
      stop:'Stop bij pijn vóór of in de knie (achter de knieschijf).',
      bewijs:'Aanname met redelijke basis: afdalen is excentrisch werk, en eerdere excentrische belasting vermindert spierpijn bij een volgende keer. Onderzoek naar precies deze oefening als voorbereiding op een ultratrail ken ik niet. Dosering is een voorstel; laat die nakijken.'}},
  wgs: {src:'media/hm/wgs', side:'L', camKort:'schuin voor', loopS:5.96, eindS:3.9, w:600, h:750,
    richting:[], hints:[{a:0.06, b:0.32, t:'Elleboog naar de binnenkant van je voet'}, {a:0.46, b:0.82, t:'Borst draait open, kijk mee naar je hand'}, {a:0.83, b:0.98, t:'Rustig terug'}], cam:'schuin van voren, zodat je de rotatie van de borstkas ziet',
    info:{doel:'Heup, lies, hamstring en bovenrug in één beweging. Als warming-up voor kracht, Hyrox en heuvelwerk.',
      start:'Grote uitvalspas, linkervoet voor. Beide handen binnen de voorste voet op de grond, achterbeen gestrekt op de bal van de voet.',
      stappen:['Linkerelleboog omlaag naar de binnenkant van je voorste voet.', 'Terug naar de handen op de grond.', 'Linkerarm open naar het plafond. De borstkas draait mee, je kijkt mee naar je hand.', 'Rustig terug. Na de herhalingen de andere kant.'],
      eind:'Arm recht boven de schouder, borstkas open naar opzij, voorste knie boven de voet.',
      fouten:['voorste knie valt naar binnen','draaien vanuit de onderrug in plaats van de bovenrug','heup zakt ver door','adem inhouden of haasten'],
      makkelijker:'Achterknie op de grond, elleboog alleen richting de knie.', moeilijker:'Na het openen het voorste been strekken voor de hamstring.',
      stop:'Stop bij scherpe pijn in lies of heup, of tintelingen in de arm.',
      bewijs:'Gangbare warming-up-praktijk. Onderzoek naar precies deze oefening ken ik niet; dat het als onderdeel van een dynamische warming-up werkt, is aannemelijk maar niet apart aangetoond.'}}
};
/* V4.2.1: kuitrek tegen de muur, de meest gebruikte oefening in je schema (±48× in plan.json; cooldown na elk loopje, mobiliteit enkel en achterketen).
   Zelfde model en licht als ankle rocks. Voorste been links gestrekt (knie 0,4° gebogen, gemeten in het model), voorvoet ±23° omhoog tegen de muur, hiel op de vloer.
   NIET beoordeeld door een fysio of trainer. */
VID4.wallcalf = {src:'media/hm/wallcalf', side:'L', camKort:'van opzij', loopS:3.96, eindS:2.0, w:600, h:750, cam:'van opzij, zodat je ziet dat de knie gestrekt blijft en de hiel op de grond',
  richting:[{van:[0.596,0.38], naar:[0.549,0.364], a:0.02, b:0.31}] /* heup naar de muur (proj fr 1 → 30) */,
  hints:[{a:0.02, b:0.31, t:'Heup rustig naar de muur, knie blijft gestrekt'}, {a:0.31, b:0.75, t:'Hiel plat, adem rustig door'}, {a:0.75, b:0.99, t:'Langzaam terug'}],
  info:{doel:'Comfort en bereik van de kuit na het lopen. Een rustmoment, geen trainingsprikkel.',
    start:'Voor een muur, handen tegen de muur op schouderhoogte. Voorvoet links tegen de muur, hiel op de grond, knie gestrekt. Achterste voet plat op de grond.',
    stappen:['Breng je heup rustig naar de muur tot je rek in de kuit voelt.', 'Knie blijft gestrekt, hiel blijft plat. 20 tot 30 seconden blijven en rustig doorademen.', 'Langzaam terug.'],
    eind:'Heup dichter bij de muur, voorste been nog gestrekt, hiel plat. Rek in het midden van de kuit.',
    fouten:['doorveren','knie overstrekken of juist buigen','hiel loslaten','rek in de knieholte of de pees in plaats van de kuit'],
    makkelijker:'Minder ver naar de muur, of de voorvoet lager tegen de muur.', moeilijker:'Geen zinvolle progressie. Voor belastbaarheid: langzaam zakken op een trede.',
    stop:'Stop bij steken in de achillespees of de knieholte, of bij tintelen.',
    bewijs:'Rekken vergroot het bereik kortdurend (Behm e.a., 2016). Rekken na inspanning versnelt herstel van kracht of spierpijn niet aantoonbaar (Afonso e.a., 2021). Samenvattingen nagekeken, niet de volledige tekst.'}};
/* V4.2: tweede camera voor de step-down, recht van voren op kniehoogte: daar zie je het best of de knie naar binnen valt.
   Zelfde beweging en timing als de schuine opname. De pijl staat naast de heup, niet op de knie (zie V4.1).
   V4.2: frontaal opnieuw gerenderd met de camera dichterbij (stepdown.py --cam front2), zonder uitsnede of opschaling. */
VID4.stepdown.cams = [
  {src:'media/hm/stepdown', camKort:'schuin voor', richting:VID4.stepdown.richting},
  {src:'media/hm/stepdown_f', camKort:'van voren', richting:[{van:[0.61,0.44], naar:[0.615,0.52], a:0.1, b:0.7}], cam:'recht van voren op kniehoogte: de knie moet boven de tweede teen blijven, het bekken vlak'}];
})();