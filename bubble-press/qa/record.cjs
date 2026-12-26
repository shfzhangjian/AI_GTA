// node qa/record.cjs [--proof | --publish]
// By default, save qa/recording/gameplay.mp4. With --publish, also copy
// the finished video to media/gameplay.mp4 only if it does not exist.
// Capture the standalone game while driving Chrome with Playwright.
// No answer data or game callbacks are used. Identify a differently coloured
// pocket from the current bitmap and send real pointer events at its centre.
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {spawn,execFileSync}=require('node:child_process');
const {once}=require('node:events');
const assert=require('node:assert/strict');
const { chromium } = require('playwright');
const proof=process.argv.includes('--proof');
const fps=30, N=fps*30;
const out=path.join(__dirname,'recording');
fs.mkdirSync(out,{recursive:true});
const movie=path.join(out,'play.mp4'), pcm=path.join(out,'mix.pcm');
const result=path.join(out,'gameplay.mp4');
const publish=process.argv.includes('--publish');
const published=path.join(__dirname,'..','media','gameplay.mp4');
if(proof && publish) throw new Error('Choose --proof or --publish, not both.');
if(publish && fs.existsSync(published)) throw new Error('media/gameplay.mp4 already exists. Run without --publish to save a local copy.');
const stamp=f=>Math.round(1000*f/fps);
const wait=ms=>new Promise(done=>setTimeout(done,ms));

function setupRecording(){
  // Use the page's own audio graph, scheduling each event on the capture
  // timeline so that both native Web Audio channels stay synced to the taps.
  const mix=new OfflineAudioContext(2,48000*30,48000);
  const getSeconds=()=>Math.max(0,(performance.now()-window.t0)/1000);
  window.AudioContext=function(){
    return new Proxy(mix,{get(ctx,prop){
      if(prop==='currentTime')return getSeconds();
      if(prop==='state')return 'running';
      const value=ctx[prop];
      return typeof value==='function'?value.bind(ctx):value;
    }});
  };
  window.finishAudio=async()=>{
    const buf=await mix.startRendering(),l=buf.getChannelData(0),r=buf.getChannelData(1);
    const samples=new Int16Array(buf.length*2);
    let peak=0;
    for(let i=0;i<l.length;i++){
      samples[2*i]=Math.round(l[i]*32767);samples[2*i+1]=Math.round(r[i]*32767);
      peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
    }
    const v=new Uint8Array(samples.buffer);
    let binary='';
    for(let j=0;j<v.length;j+=16384)binary+=String.fromCharCode(...v.subarray(j,j+16384));
    return {audio:btoa(binary),peak};
  };
  // In a headless browser the native cursor is absent from screenshots.
  // Draw its position from the actual pointer events, including a press cue.
  let x=0,y=0,down=false,pressTime=-1000,upTime=-1000;
  addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY},true);
  addEventListener('pointerdown',e=>{x=e.clientX;y=e.clientY;down=true;pressTime=performance.now()},true);
  addEventListener('pointerup',()=>{down=false;upTime=performance.now()},true);
  const start=new WeakMap();
  const animation=Element.prototype.animate;
  Element.prototype.animate=function(...args){
    const a=animation.apply(this,args);
    a.pause();start.set(a,performance.now());
    return a;
  };
  window.syncFrame=()=>{
    const now=performance.now();
    for(const a of document.getAnimations()){
      if(!start.has(a)){start.set(a,now);a.pause()}
      a.currentTime=now-start.get(a);
    }
    let cursor=document.getElementById('mouseIndicator');
    if(!cursor){
      cursor=document.createElement('div');cursor.id='mouseIndicator';
      cursor.style.cssText='position:fixed;top:0;left:0;z-index:4000;pointer-events:none;transform-origin:0 0;width:0;height:0';
      cursor.innerHTML='<i style="position:absolute;left:-23px;top:-23px;border-radius:50%;width:46px;height:46px;border:3px solid #ffdc39;box-shadow:0 0 1px 1px #35251c55"></i>'+
        '<svg viewBox="0 0 38 46" width="34" height="42" style="position:absolute;left:-10px;top:-6px;transform-origin:10px 6px;filter:drop-shadow(1px 3px 1.4px #19213368)" fill="#fffefa" stroke="#292824" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 23.1V6.3c0-5.4 7.2-5.4 7.2 0v11.1c.7-4.4 6.6-4 6.6.2v1.9c.9-4 6.4-3.1 6.4.7v2.5c1.8-2.7 5.2-1.8 5.2 1.7v6.8c0 5-3 9.7-5.1 11H15.5L4 27.3c-4-5.8 1.3-9.3 6.5-4.2Z"/><path d="M17.7 16v5m6.6-3.4v4.8m6.4-2.3V24"/></svg>';
      document.body.append(cursor);
    }
    cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';
    const u=Math.min(1,(now-pressTime)/305);
    cursor.firstChild.style.opacity=String(1-u);
    cursor.firstChild.style.transform='scale('+(.46+1.16*(1-(1-u)**2))+')';
    cursor.lastChild.style.transform='rotate(-17deg) scale('+(down?.79:1+.10*Math.exp((upTime-now)/75))+')';
  };
}

async function main(){
  const opts={args:['--enable-unsafe-swiftshader','--hide-scrollbars','--force-color-profile=srgb']};
  const browser=await chromium.launch(opts).catch(()=>chromium.launch({...opts,channel:'chrome'}));
  let encode;
  try{
    const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.5,offline:true,locale:'zh-CN'});
    const errors=[];
    p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
    await p.addInitScript(setupRecording);
    const epoch=new Date('2026-01-01T00:00:00Z');
    await p.clock.install({time:epoch});
    await p.clock.pauseAt(new Date(+epoch+20000));
    await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
    for(let i=0;i<300 && !await p.evaluate(()=>!!window.__ready);i++)await wait(70);
    await p.evaluate(async()=>{if(!window.__ready)throw Error('page not ready');await document.fonts.ready;window.t0=performance.now()});
    const cdp=await p.context().newCDPSession(p);
    if(!proof){
      encode=spawn('ffmpeg',['-hide_banner','-v','warning','-nostats','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-vf','scale=1920:1080:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','5','-crf','16','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an',movie],{stdio:['pipe','ignore','inherit'],windowsHide:true});
    }
    let f=0, pos={x:0,y:0};
    const center=async selector=>{
      const r=await p.locator(selector).boundingBox();assert(r,selector);
      return {x:r.x+r.width/2,y:r.y+r.height/2};
    };
    const frame=async()=>{
      await p.evaluate(()=>window.syncFrame());
      const snap=[11,46,116,133,155,305,519,635,790,838,873].includes(f);
      if(!proof||snap){
        const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:97,fromSurface:true,clip:{x:0,y:0,width:1280,height:720,scale:1.5},optimizeForSpeed:true});
        const jpeg=Buffer.from(data,'base64');
        if(snap)fs.writeFileSync(path.join(out,(proof?'test-':'take-')+f+'.jpg'),jpeg);
        if(!proof&&!encode.stdin.write(jpeg))await once(encode.stdin,'drain');
      }
      if(f%90===0)console.log('frame',f,'game time',await p.evaluate(()=>performance.now()-window.t0));
      const ms=stamp(f+1)-stamp(f);
      f++;
      await p.clock.runFor(ms);
    };
    const until=async end=>{while(f<end)await frame()};
    async function move(q,end,arc=0){
      const from=pos, span=end-f;
      assert(span>0,'time travelled '+f+' to '+end);
      const len=Math.max(.1,Math.hypot(q.x-from.x,q.y-from.y));
      for(let j=1;j<=span;j++){
        const t=j/span, k=t*t*(3-2*t), bend=Math.sin(Math.PI*k)*arc/len;
        pos={x:from.x+(q.x-from.x)*k-(q.y-from.y)*bend,y:from.y+(q.y-from.y)*k+(q.x-from.x)*bend};
        await p.mouse.move(pos.x,pos.y);await frame();
      }
    }
    async function click(selector,at,arc=0){
      await move(await center(selector),at,arc);
      await p.mouse.down();await until(at+3);await p.mouse.up();
    }
    async function scan(){
      return p.evaluate(()=>{
        const c=document.querySelector('#wrap'),rect=c.getBoundingClientRect();
        const rows=+c.dataset.rows,cols=+c.dataset.cols;
        const pitch=rect.width/(cols+.33),dy=(rect.height-1.29*pitch)/(rows-1);
        const img=document.createElement('canvas');img.width=c.width;img.height=c.height;
        const g=img.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);
        const candidates=[];
        for(let r=0;r<rows;r++)for(let j=0;j<cols-r%2;j++){
          const x=pitch*(j+.665+.5*(r%2)),y=.645*pitch+r*dy;
          const rad=Math.max(4,Math.floor(.106*pitch*c.width/rect.width));
          const d=g.getImageData(Math.round(x*c.width/rect.width)-rad,Math.round(y*c.height/rect.height)-rad,2*rad,2*rad).data;
          const rgb=[0,0,0];
          for(let k=0;k<d.length;k+=4)for(let channel=0;channel<3;channel++)rgb[channel]+=d[k+channel]/(d.length/4);
          candidates.push({x:rect.x+x,y:rect.y+y,rgb,r,j});
        }
        const ref=[0,1,2].map(k=>candidates.map(b=>b.rgb[k]).sort((a,b)=>a-b)[candidates.length>>1]);
        for(const b of candidates)b.diff=Math.hypot(...b.rgb.map((v,i)=>v-ref[i]));
        return {candidates,level:+document.querySelector('#count').textContent,renderer:c.dataset.renderer};
      });
    }

    // Fast sweep to open, then select the new challenge through the UI.
    const free=await scan();
    const at=(r,j)=>free.candidates.find(b=>b.r===r&&b.j===j);
    console.log('capture',free.renderer,free.candidates.length);
    pos=at(1,3);await p.mouse.move(pos.x,pos.y);await until(3);
    await p.mouse.down();await until(16);await p.mouse.up();
    await move(at(2,1),25,-18);await p.mouse.down();
    await move(free.candidates.filter(b=>b.r===2).at(-2),49,5);
    await move(free.candidates.filter(b=>b.r===3).at(-1),54,6);
    await move(at(3,1),74,-4);await p.mouse.up();
    await click('[data-mode=odd]',91,-59);
    await click('[data-odd=color]',113,-48);
    const landings=[146,199,254,326,389,456,537,621,717,838];
    const swatches={4:1,7:2,9:3};
    for(let i=1;i<=10;i++){
      if(i>1)await until(landings[i-2]+38);
      else await until(125);
      if(swatches[i]){
        await click('[data-color="'+swatches[i]+'"]',f+13,-28);
        await until(f+2);
      }
      const s=await scan();
      assert.equal(s.level,i,'unexpected game level');
      const different=s.candidates.sort((a,b)=>b.diff-a.diff);
      const target=different[0];
      console.log('level',i,'of 10, VISIBLE colour gap',target.diff.toFixed(2),'next',different[1].diff.toFixed(2),'row',target.r,'col',target.j);
      assert(target.diff>different[1].diff+3,'could not see the colour difference');
      const landing=landings[i-1];
      if(i>=7){
        const hold=landing-f-20;
        if(hold>4){
          const inspect=s.candidates.find(b=>Math.abs(b.x-640)<170&&Math.abs(b.y-360)<95&&Math.abs(b.x-target.x)>130);
          if(inspect)await move(inspect,f+Math.min(24,hold),i%2===0?42:-48);
          await until(landing-20);
        }
      }
      await move(target,landing,i%2===0?-26:24);
      await p.mouse.down();await until(landing+12);await p.mouse.up();
      await until(landing+14);
      if(i<10)await move({x:Math.max(46,Math.min(1230,pos.x+65)),y:Math.min(630,pos.y+51)},landing+25,7);
    }
    await move({x:1108,y:640},873,25);
    await until(N);
    assert.equal(await p.locator('#complete').isVisible(),true);
    assert.equal(await p.locator('#instruction').innerText(),'每关都一次找对！');
    assert.deepEqual(errors,[]);
    if(encode){
      encode.stdin.end();const [code]=await once(encode,'exit');assert.equal(code,0);encode=null;
    }
    const {audio,peak}=await p.evaluate(()=>window.finishAudio());
    console.log('audio peak',peak);
    assert(peak>.1 && peak<=1);
    if(!proof){
      fs.writeFileSync(pcm,Buffer.from(audio,'base64'));
      execFileSync('ffmpeg',['-loglevel','error','-y','-i',movie,'-f','s16le','-ar','48000','-ac','2','-i',pcm,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','224k','-af','volume=1.18','-t','30','-movflags','+faststart',result],{windowsHide:true});
      console.log('Saved',result);
      if(publish){
        fs.mkdirSync(path.dirname(published),{recursive:true});
        fs.copyFileSync(result,published,fs.constants.COPYFILE_EXCL);
        console.log('Published',published);
      }
    }
    console.log('PASS',f,'frames, all ten levels, time',stamp(f));
  }finally{if(encode)encode.stdin.end();await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
