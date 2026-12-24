"""V4.1 · dezelfde kernroutes in WebKitGTK (WebKitWebDriver + Selenium). Dit is de WebKit-engine op Linux, NIET Safari op iOS:
geen iOS-mediabeleid, geen schermvergrendeling, geen echte touch. Wat hier slaagt, zegt iets over JS/CSS-compatibiliteit, niet over de iPhone.
Draai: xvfb-run -a python webkit41.py"""
import sys, time, json
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.webkitgtk.options import Options
U = 'http://localhost:8767/proto/v43/'
o = Options(); o.binary_location = '/usr/bin/MiniBrowser' if False else o.binary_location
d = webdriver.WebKitGTK(options=o); d.set_window_size(390, 844)
ok = bad = 0; res = []
def T(n, f):
    global ok, bad
    try: f(); ok += 1; res.append('ok   ' + n)
    except Exception as e: bad += 1; res.append('FOUT ' + n + ': ' + str(e).split('\n')[0][:220])
def css(s): return d.find_element(By.CSS_SELECTOR, s)
def klik(s): d.execute_script("document.querySelector(arguments[0]).click()", s)   # echte DOM-klik; WebKitGTK-driver mist soms pointer-events in Xvfb
def wacht(js, t=8):
    e = time.time() + t
    while time.time() < e:
        v = d.execute_script('return ' + js)
        if v: return v
        time.sleep(.1)
    raise Exception('time-out: ' + js)
def fouten(): return d.execute_script('return window.__err || []')
def open_(s, h=''):
    d.get(U + 'index.html?s=' + s + ('#' + h if h else '')); d.execute_script("window.__err=[];addEventListener('error',e=>__err.push(e.message))"); wacht("document.querySelector('#view *')")
def naar(k):
    for _ in range(40):
        if d.execute_script('return window.__sp && __sp.w().k') == k: return
        klik('.sp [data-a="skip"]'); time.sleep(.06)
    raise Exception('oefening ' + k + ' niet bereikt')
def t1():
    open_('rustigmorgen'); klik('.rm-card [data-play]'); wacht("document.querySelector('.sp .sp-play')"); naar('anklerock'); time.sleep(1.2)
    r = d.execute_script("const fv=document.querySelector('.sp .fv'),s=document.querySelector('.sp-src');return {video:!!(fv&&!fv.hidden),rs:fv?fv.readyState:-1,err:fv&&fv.error?fv.error.code:null,src:s.textContent,ernst:s.dataset.ernst,mp4:document.createElement('video').canPlayType('video/mp4; codecs=\"avc1.42E01E\"'),webm:document.createElement('video').canPlayType('video/webm; codecs=\"vp9\"')}")
    print('  webkit video:', json.dumps(r, ensure_ascii=False))
    if r['video'] and r['ernst'] != 'fout': return
    if not r['video'] and r['ernst'] == 'fout' and 'laadt niet' in r['src']: return   # terugval werkt en zegt waarom
    raise Exception(json.dumps(r, ensure_ascii=False))
T('Vandaag → voorstel → ankle rocks: video, of zichtbare terugval met reden', t1)
def t2():
    open_('rustigmorgen'); klik('.rm-card [data-play]'); wacht("document.querySelector('.sp .sp-play')"); klik('.sp [data-a="play"]'); time.sleep(.4); klik('.sp [data-a="stop"]')
    klik('.sp-sheet [data-a="pijnnu"]'); wacht("document.querySelector('.sp-sheet [data-a=\"einde\"]')"); klik('.sp-sheet [data-a="einde"]'); time.sleep(.2); klik('.sp [data-a="weg"]'); time.sleep(.2)
    klik('#tabs [data-tab=meer]'); time.sleep(.2); klik('[data-play="KUIT_NA"]'); wacht("document.querySelector('.v3sheet [data-startok]')")
    if d.execute_script("return !!document.querySelector('.sp')"): raise Exception('speler gestart zonder vraag')
T('pijn → handmatig via Meer: eerst de pijnvraag', t2)
def t3():
    open_('rustigmorgen'); klik('.rm-card [data-weg="1"]'); time.sleep(.2)
    if d.execute_script("return !!document.querySelector('.rm-card')"): raise Exception('nog op Vandaag')
    klik('#tabs [data-tab=meer]'); time.sleep(.1); klik('[data-go=studio]'); wacht("document.querySelector('.focus')")
    if 'Niet vandaag' not in d.execute_script("return document.querySelector('.focus').textContent"): raise Exception('aandachtspunt niet bijgewerkt')
T('Niet vandaag: Vandaag en Studio gelijk', t3)
def t4():
    d.get(U + 'speler.html?r=WU_BERG2&snel=1'); wacht("window.__sp"); klik('.sp-play'); wacht("__sp.ph().ph==='work'", 20)
    time.sleep(1.5); e0 = d.execute_script('return __sp.elapsed()'); klik('.sp-play'); time.sleep(1.2); e1 = d.execute_script('return __sp.elapsed()')
    if abs(e1 - e0) > .25: raise Exception('timer loopt door in pauze: %.2f → %.2f' % (e0, e1))
T('timer staat stil in pauze', t4)
def t5():   # het prototype bewaart alleen met ?bewaar=1 (sessionStorage); zonder dat is herladen bewust een schone lei
    d.get(U + 'index.html?s=rustigmorgen&bewaar=1'); d.execute_script("sessionStorage.clear()"); open_('rustigmorgen&bewaar=1'); klik('.rm-card [data-play]'); wacht("document.querySelector('.sp .sp-play')"); klik('.sp [data-a="play"]'); wacht("__sp.ph().ph==='work'", 20); time.sleep(1)
    d.refresh(); wacht("document.querySelector('#view *')"); time.sleep(.3)
    if not d.execute_script("return !!document.querySelector('[data-hervat]')"): raise Exception('geen hervat-kaart na herladen')
T('herladen tijdens een routine: hervatten aangeboden', t5)
# V4.3 · startpoort en beginbeeld in WebKit
def t6():
    open_('mozart', 'studio'); wacht("document.querySelector('.focus')")
    if d.execute_script("return !!document.querySelector('.focus [data-play]')"): raise Exception('focuskaart heeft een startknop')
    klik('.focus [data-blok]'); wacht("document.querySelector('.v3sheet') && /past vandaag niet/i.test(document.querySelector('.v3sheet').textContent)")
    if d.execute_script("return !!document.querySelector('.sp')"): raise Exception('speler toch geopend')
    d.get(U + 'speler.html?r=KUIT_NA&s=mozart'); wacht("document.querySelector('.sp-leeg')")
    if d.execute_script("return !!window.__sp"): raise Exception('directe link start de speler')
T('V4.3 · Mozart: aandachtspunt en directe link starten de kuitroutine niet', t6)
def t7():
    d.get(U + 'speler.html?k=anklerock&s=rustigmorgen'); wacht("document.querySelector('.sp .sp-play')"); time.sleep(.6)
    r = d.execute_script("const im=document.querySelector('.fv-still'),v=document.querySelector('.fv');return {img:!!im&&!im.hidden&&im.complete&&im.naturalWidth>0,klaar:v.dataset.klaar||null,op:getComputedStyle(v).opacity,fit:getComputedStyle(im).objectFit}")
    print('  webkit beginbeeld:', json.dumps(r))
    if not r['img'] or r['fit'] != 'contain': raise Exception(json.dumps(r))
    if r['klaar'] != '1' and float(r['op']) > 0.5: raise Exception('lege video boven het beginbeeld: ' + json.dumps(r))
T('V4.3 · beginhouding zichtbaar vóór de start (vaste afbeelding, video pas met frame)', t7)
d.quit(); print('\n'.join(res)); print('webkitgtk: %d goed, %d fout' % (ok, bad)); sys.exit(1 if bad else 0)
