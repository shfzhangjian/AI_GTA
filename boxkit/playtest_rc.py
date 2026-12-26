"""Browser smoke test of the two-channel build and both room control modes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,os
root=Path(__file__).resolve().parent
url='https://shfzhangjian.github.io/AI_GTA/boxkit/' if '--live' in sys.argv else (root/'index.html').as_uri()
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME_PATH') or ('C:/Program Files/Google/Chrome/Application/chrome.exe' if os.name=='nt' else None),headless=True,args=['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
 page=b.new_page(viewport={'width':1440,'height':900})
 err=[]
 page.on('pageerror',lambda e:(err.append(str(e)),print(str(e),e.stack[:450],flush=True)))
 page.on('console',lambda m:print(m.text[:185],flush=True) if m.type=='error' else None)
 def shot(n):
    page.wait_for_timeout(290);page.screenshot(path=str(root/('rc_'+n+'.jpg')),quality=91)
 def hit(k):
    print(k,flush=True)
    page.locator('[data-x="'+k+'"]').first.click(timeout=10500);page.wait_for_timeout(150)
 def openpage(mode):
    page.goto(url+'?demo='+mode,timeout=90000,wait_until='domcontentloaded')
    page.wait_for_selector('body[data-ready=y]',timeout=50000)
 def read():return page.locator('#pilot output').text_content(timeout=6000)
 def stored(key):return page.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)
 def drive(k,ms):
    page.keyboard.down(k);page.wait_for_timeout(ms);page.keyboard.up(k);page.wait_for_timeout(180)
 def car():
    return next(o for o in stored('boxkit.room.2.0') if o['kind']=='a')
 try:
    openpage('steering')
    shot('begin')
    hit('rcpick:servo')
    shot('joints')
    hit('rcpick:pin1');hit('rcpick:pin2')
    hit('rcpick:rx')
    shot('connect')
    hit('rcpick:servo');hit('rcpick:ch2')
    assert page.locator('[data-x=rcroom]').is_disabled()
    hit('rcpick:servo');hit('rcpick:ch1')
    hit('rcpick:esc');hit('rcpick:ch2')
    assert not page.locator('[data-x=rcroom]').is_disabled()
    shot('ready')
    hit('rcturn:1');shot('turn')
    hit('rcroom')
    shot('pilot')
    hit('follow')
    page.wait_for_timeout(1000)
    shot('closeup')
    hit('follow')
    print(read(),flush=True)
    page.keyboard.down('w');page.keyboard.down('d');page.wait_for_timeout(550)
    print(read(),flush=True)
    page.keyboard.up('d');page.keyboard.up('w')
    hit('theme:1');shot('night');hit('theme:2');hit('theme:0')
    hit('park')
    assert not stored('boxkit.room.2.0') and not stored('boxkit.draft.2')
    hit('savefree');hit('keep');hit('place')
    if page.locator('[data-x=radioPower]').inner_text()=='通电':hit('radioPower')
    before=car()
    page.keyboard.down('ArrowRight');page.wait_for_timeout(350)
    assert '右' in read()
    drive('ArrowUp',700);page.keyboard.up('ArrowRight')
    after=car()
    print('Turn',before,after,flush=True)
    assert after['x']<before['x'] and after['r']<before['r'] and after['travel']>0
    drive('s',420)
    assert car()['travel']<after['travel']
    hit('radioPower')
    hold=car();drive('w',350)
    assert car()==hold and '断开' in read()
    hit('radioPower');hit('park')
    assert page.locator('[data-x=pilot]').is_visible()
    hit('pilot');hit('park')
    # Start a fresh mobile session to keep the test drive independent of the parked car.
    page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
    page.on('pageerror',lambda e:err.append(str(e)))
    openpage('rc');shot('phone')
    hit('follow')
    cdp=page.context.new_cdp_session(page)
    def touch(i,key):
       rect=page.locator('[data-radio="'+key+'"]').bounding_box()
       return dict(id=i,x=rect['x']+rect['width']*.5,y=rect['y']+rect['height']*.5)
    right,gas=touch(1,'right'),touch(2,'go')
    def fingers(phase,points):
       cdp.send('Input.dispatchTouchEvent',dict(type=phase,touchPoints=points))
    fingers('touchStart',[right])
    fingers('touchStart',[right,gas])
    page.wait_for_function("()=>/前进.*右/.test(document.querySelector('#pilot output').textContent)",timeout=6500)
    fingers('touchEnd',[])
    page.wait_for_function("()=>/待命.*直行/.test(document.querySelector('#pilot output').textContent)",timeout=6500)
    shot('phoneFollow');hit('park');shot('phoneBench')
    hit('rcwire:steer')
    assert page.locator('[data-x=rcroom]').is_disabled()
    hit('rcpick:ch1');hit('rcpick:servo')
    assert not page.locator('[data-x=rcroom]').is_disabled()
    assert not err,err
    print('PASS steering, channel wiring, trial, room placement, powered arc, reverse, stop and mobile',flush=True)
 except Exception:
    shot('fail')
    print('ERROR',page.locator('body').inner_text()[:520],flush=True)
    raise
 finally:b.close()
