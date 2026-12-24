/* Houding voor de lichaamskaart: rechtop, armen iets van het lichaam zodat romp en armen niet overlappen. Gedeeld door generator en kaart. */
window.KAART_POSE = (() => { const sp = {root:{p:[0,96.5,0]}, L:{leg:{ik:[0.5,7.2,11.5], pole:[1,0,0.1], fd:[1,0,0.12]}, arm:{sf:2, sa:24, e:9}}, R:{leg:{ik:[0.5,7.2,-11.5], pole:[1,0,-0.1], fd:[1,0,-0.12]}, arm:{sf:2, sa:24, e:9}}};
  return {n:'kaart', views:[{n:'voor', yaw:-90, pitch:2}, {n:'achter', yaw:90, pitch:2}], props:[], acc:{}, kf:[{hold:1, tr:1, p:sp}, {hold:1, tr:1, p:sp}]}; })();
