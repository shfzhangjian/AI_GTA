"""Record the shipping HTML with Playwright. Run in BoxKit with Python 3.12.
Only the animation clock, cursor visibility and logging of audio events are
instrumented. Every game action is a pointer event on the normal controls.
Run without flags for the quick interaction test. --record captures 720 frames.
"""
from pathlib import Path
import os
import sys,math,json,wave,subprocess,base64,time
from playwright.sync_api import sync_playwright
import numpy as np
root=Path(__file__).resolve().parent
capture='--record' in sys.argv
W,H,F=1920,1080,24
cache=root/'cabin-take'
cache.mkdir(exist_ok=True)
clock="""(() => {
 const raf=window.requestAnimationFrame.bind(window),now=performance.now.bind(performance)
 let queue=[],active=false,clock=0,base=0;
 const events=[],motors=[];
 const stop=AudioBufferSourceNode.prototype.stop;
 AudioBufferSourceNode.prototype.stop=function(...args){
   if(active&&this.loop&&motors.length)motors.at(-1).end=(clock-base)/1000;
   return stop.apply(this,args);
 };
 window.requestAnimationFrame=fn=>active?queue.push(fn):raf(t=>active?queue.push(fn):fn(t));
 const play=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){
   if(active&&this.buffer&&this.loop){
     const data=this.buffer.getChannelData(0);
     let bytes='';
     for(const v of new Uint8Array(data.buffer))bytes+=String.fromCharCode(v);
     motors.push({start:(clock-base)/1000,end:30,data:btoa(bytes)});
   }
   if(active&&this.buffer&&args.length===3)events.push([(clock-base)/1000,args[1],args[2]]);
   return play.apply(this,args);
 };
 window.beginCapture=()=>{
   base=clock=now()+500;
   performance.now=()=>clock;
   active=true;
   const style=document.createElement('style');
   style.textContent='*{transition:none!important;animation-duration:0s!important}';
   document.head.append(style);
   let cursor=document.createElement('div');
   cursor.style.cssText='pointer-events:none;position:fixed;z-index:2147483647;left:-100px;top:0;width:0;height:0;filter:drop-shadow(1px 2px 2px #39201c85)';
   cursor.innerHTML='<div style="position:absolute;border:3px solid #fff6b4;border-radius:50%;transform:translate(-50%,-50%)"></div><svg width="26" height="32" viewBox="0 0 26 32"><path d="M2 2 L22 19 L13 19 L18 28 L13 30 L8 20 L2 26 Z" stroke="#513226" fill="#fff7df" stroke-width="2.2" stroke-linejoin="round"/></svg>';
   document.body.append(cursor);
   let last=-1000;
   document.addEventListener('pointermove',e=>{cursor.style.left=e.clientX+'px';cursor.style.top=e.clientY+'px'},true);
   document.addEventListener('pointerdown',()=>{last=clock},true);
   window.stepCapture=(n)=>{
     clock=base+n*1000/24;
     let t=(clock-last)/300;
     const s=cursor.firstChild.style;s.opacity=Math.max(0,1-t);s.width=s.height=14+42*Math.min(1,t)+'px';
     const batch=queue;queue=[];
     for(const cb of batch)cb(clock);
   };
   window.getEvents=()=>events;
   window.getMotors=()=>motors;
 };
})()"""
from math import sin,cos,pi
D=min(W*.601/7.58,H*.699/5.37)
def project(x,y,z,pose):
    scale,ax,ay,cy,cz=pose
    y-=cy;z-=cz
    return (round(W*.4435+D*scale*(x*cos(ay)+(z*cos(ax)+y*sin(ax))*sin(ay))),
            round(H*.5005-D*scale*(y*cos(ax)-z*sin(ax))))
net=(.744,.26,-.17,0,0)
front=(1.16,.265,-.27,0,-.72)
back=(1.16,.265,pi-.27,0,-.72)
tray=(1.01,.035,-.045,.7475,-.436)
opposite=(1.01,.035,pi-.045,.7475,-.436)
outside=(6.36/(4.6+.54+1.44*.16),.218,-.24,0,-.72)
inside=(outside[0],-.29,-.14,0,0)
roof=(6.36/(4.6+.54+2.1*.16),-.29,-.14,0,0)
events=[]
def step(at,pt,button='click',dur=.31):
    events.append((round(at*F),pt,button,round(dur*F)))
def point(at,x,y,z,pose,button='click',dur=.31):
    step(at,project(x,y,z,pose),button,dur)
# Hand fold each of the visible panels. Turn and drill the two sides.
for t,x,y in [(.40,-3.35,0),(1.12,3.35,0),(1.88,0,1.77),(2.60,0,-1.77)]:point(t,x,y,.04,net)
for t,x in [(4.03,-1.43),(4.55,1.43)]:point(t,x,-.76,.048,front)
step(5.03,'otherside')
for t,x in [(5.86,-1.43),(6.38,1.43)]:point(t,x,-.76,-1.488,back)
step(6.85,'otherside')
for t,x in [(7.68,-1.43),(8.36,1.43)]:point(t,x,-.76,.048,front)
step(9.04,'bench:disc')
step(9.48,'rimcut:4')
# Move with the real scissors. Punch four discs and fit them one at a time.
for n in range(4):
    point(9.87+.84*n,-2.1+1.4*n,2.76,.92,tray,'move',.56)
for n in range(4):
    point(13.06+n*.44,-2.1+n*1.4,1.9,.96,tray)
for t,x in [(14.87,-1.43),(15.38,1.43)]:point(t,x,-.76,.745,tray)
step(15.91,'otherside')
for t,x in [(16.76,-1.43),(17.24,1.43)]:point(t,x,-.76,-1.785,opposite)
def cabin(at,x,y,z,button='click',dur=.31):
    point(at,-x,y,-z-.72,inside,button,dur)
step(17.77,'rigopen')
cabin(18.20,-1.43,.02,-.063)
cabin(18.59,-1.43,-.76,-.401)
point(19.03,.10,0,-.656,roof)
point(19.45,.64,.13,.064,outside)
point(19.87,.15,-.15,.064,outside)
point(20.44,1.24,.08,.064,outside)
cabin(21.08,-.75,.74,-.965,'down')
cabin(21.46,.15,-.15,-.059,'up',.36)
point(21.89,.277,.396,.236,outside)
point(22.25,1.003,.396,.236,outside,'down')
point(22.60,1.24,.08,.059,outside,'up',.34)
cabin(23.03,-1.987,.357,-.305)
cabin(23.42,-1.987,-.317,-.305,'down')
cabin(23.94,-.064,.564,-.535,'up',.5)
step(24.46,'bench:power')
step(24.88,'bench:try')
step(25.43,'rdrive:1')
step(26.03,(W-23,H-16),'move',.57)
def center(key,scope='x'):
    el=page.locator('[data-'+scope+'="'+key+'"]').first
    box=el.bounding_box(timeout=3200)
    assert box,key
    return (box['x']+box['width']/2,box['y']+box['height']/2)
def read():
    return page.evaluate("""() => {
      const d=JSON.parse(localStorage.getItem('boxkit.draft.2'))
      const p=d.parts.find(x=>x.van==='near')
      const far=d.parts.find(x=>x.van==='far')
      const br=p?.bores||[]
      return {fold:d.links.filter(l=>l.angle===90).length,holes:[br.length,far?.bores?.length||0],
       axles:br.filter(h=>h.twin).length,loose:d.parts.filter(q=>q.rim).length,
       drilled:d.parts.filter(q=>q.rim&&q.bores?.length).length,
       wheels:br.reduce((n,h)=>n+Number(!!h.wheel)+Number(!!h.back),0),gear:br.some(h=>h.gear),
       ports:p?.ports?.length||0,wired:p?.power?.routes?.length||0,on:p?.power?.on||false,step:document.querySelector('.bench .tools .chosen,.bench .go')?.dataset.x,
       warn:document.querySelector('#toast.show')?.textContent,road:document.querySelector('#roadStatus progress')?.value}
    }""")
def getframe():
    return base64.b64decode(client.send('Page.captureScreenshot',{'format':'jpeg','quality':95,'fromSurface':True,'optimizeForSpeed':True})['data'])
def write_audio(log):
    # Replay the exact cue offsets reported by Web Audio at the frame clock.
    raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(root/'handmade.mp3'),'-ar','48000','-ac','2','-f','f32le','-'])
    cues=np.frombuffer(raw,dtype=np.float32).reshape(-1,2)
    track=np.zeros((48000*30,2),np.float32)
    for start,off,length in log:
        k=round(48000*start);j=round(48000*off)
        n=min(len(track)-k,len(cues)-j,round(48000*length))
        if k<0 or n<1:continue
        part=cues[j:j+n].copy()
        m=min(n,560)
        part[-m:]*=np.linspace(1,0,m)[:,None]
        track[k:k+n]+=part
    motors=page.evaluate('getMotors()')
    assert motors,'motor sound was not started'
    for motor in motors:
        start,end=(round(motor[k]*48000) for k in ('start','end'))
        mono=np.frombuffer(base64.b64decode(motor['data']),dtype='<f4')
        sound=np.resize(mono,end-start)
        m=min(len(sound),1500)
        sound[:m]*=np.linspace(0,1,m);sound[-m:]*=np.linspace(1,0,m)
        track[start:end]+=sound[:,None]
    assert np.abs(track).max()>.005,log
    track*=.89/np.abs(track).max()
    with wave.open(str(cache/'sound.wav'),'wb') as out:
        out.setparams((2,2,48000,0,'NONE','NONE'))
        out.writeframes((track*32760).astype('<i2').tobytes())

def run():
    for scope,key in [('op','mode-1'),('x','tool:8'),('x','carload:0'),('x','carstart:0')]:
        page.mouse.click(*center(key,scope))
        page.wait_for_timeout(180)
    page.wait_for_timeout(600)
    page.evaluate('beginCapture()')
    page.wait_for_timeout(160)
    previous=(-100,390);last=-1;start=time.time()
    samples={0,65,95,142,201,263,318,393,492,523,576,672,719}
    for frame,pt,button,dur in events+[(719,(W-23,H-16),'end',0)]:
        if isinstance(pt,str):pt=center(pt)
        if button=='end':pt=previous
        begin=max(last+1,frame-dur)
        for n in range(last+1,frame+1):
            # The recording clock is stepped uniformly. Fast tests skip
            # only static presentation frames, keeping all button events.
            if not capture and n%3 and n!=frame and n not in samples:continue
            page.evaluate('n=>stepCapture(n)',n)
            if n>=begin:
                u=1 if frame==begin else (n-begin)/(frame-begin)
                u=u*u*(3-2*u)
                page.mouse.move(*[a+(b-a)*u for a,b in zip(previous,pt)])
            if n==frame:
                if button in ('click','down'):page.mouse.down()
                if button in ('click','up'):page.mouse.up()
                page.evaluate('n=>stepCapture(n)',n)
            if capture or n in samples:
                pic=getframe()
                if capture:(cache/('%04d.jpg'%n)).write_bytes(pic)
                if n in samples:(cache/('snap%03d.jpg'%n)).write_bytes(pic)
        previous=pt;last=frame
        state=read()
        print(frame,button,tuple(round(x) for x in pt),json.dumps(state,ensure_ascii=True),round(time.time()-start,1),flush=True)
        if errors:raise RuntimeError(errors)
        if frame==round(2.60*F):assert state['fold']==4
        if frame==round(6.38*F):assert state['holes']==[2,2]
        if frame==round(8.36*F):assert state['axles']==2
        if frame==round(14.38*F):assert state['drilled']==4
        if frame==round(17.24*F):assert state['wheels']==4 and not state['loose']
        if frame==round(21.08*F):assert state['step']=='bench:wire' and state['gear'] and state['ports']==2
        if frame==round(23.94*F):assert state['wired']==3
        if frame==round(24.46*F):assert state['on']
    assert state.get('road',0)>7
    log=page.evaluate('getEvents()')
    (cache/'events.json').write_text(json.dumps(log))
    print('Recorded cues',len(log),flush=True)
    if capture:write_audio(log)

with sync_playwright() as pl:
    browser=pl.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or ('C:/Program Files/Google/Chrome/Application/chrome.exe' if os.name=='nt' else None),headless=True,args=['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page(viewport={'width':W,'height':H},device_scale_factor=1)
    client=page.context.new_cdp_session(page)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script(clock)
    page.goto((root/'index.html').as_uri())
    page.wait_for_selector('body[data-ready=y]',timeout=40000)
    try:run()
    except Exception:
        (cache/'error.jpg').write_bytes(getframe())
        print('Failed',read(),errors,flush=True)
        raise
    finally:browser.close()
if capture:
    subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate',str(F),'-start_number','0','-i',str(cache/'%04d.jpg'),'-i',str(cache/'sound.wav'),'-t','30','-vf','scale=1920:1080:flags=lanczos:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-threads','6','-crf','16','-preset','fast','-movflags','+faststart','-c:a','aac','-b:a','192k',str(root/'media'/'gameplay.mp4')],check=True)
