// npm run build && node tests/trailer.mjs
// Add --preview to quickly review key frames without encoding the whole video.
import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, rm, writeFile, rename } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';

const preview=process.argv.includes('--preview'), start=Date.now();
const project=fileURLToPath(new URL('../',import.meta.url));
const out=join(project,'captures'), scratch=await mkdtemp(join(tmpdir(),'rift-demo-'));
const video=join(scratch,'frames.mp4'), audio=join(scratch,'stereo.raw');
const target=join(out,'实机演示.mp4'), staging=join(out,'实机演示.part.mp4');
const fps=30, rate=48000, limit=fps*35;
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chromium',args:['--ignore-gpu-blocklist','--use-angle=d3d11','--enable-gpu']});
let encoder;
try {
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  const cdp=await page.context().newCDPSession(page);
  const errors=[];
  page.on('pageerror',e=>{ errors.push(e.message); console.error(e); });
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  // The original game creates and schedules every voice. Substitute the device
  // clock so slow frame readback never changes timing, pitch or the musical beat.
  await page.addInitScript(({rate,limit,fps})=>{
    let seed=89754;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    window.clock=0;
    window.AudioContext=function(){
      const ctx=window.mix=new OfflineAudioContext(2,rate*limit/fps,rate);
      return new Proxy(ctx,{get(obj,k){
        if(k==='state')return 'running';
        if(k==='currentTime')return window.clock;
        const v=obj[k];return typeof v==='function'?v.bind(obj):v;
      }});
    };
  },{rate,limit,fps});
  await page.goto(pathToFileURL(join(project,'index.html')).href+'?test');
  await page.waitForFunction(()=>window.sim&&document.querySelector('#loading').hidden);
  await page.addStyleTag({content:'* {transition:none !important}'});
  await page.evaluate(async({fps,preview})=>{
    await document.fonts.ready;
    sim.reset();
    sim.world.quality(false);
    let dead=-1, takeoff=-1, won=-1;
    const {g,world}=sim, draw=world.render;
    const keys=new Set();
    const hold=(code,on)=>{
      if(on===keys.has(code))return;
      if(on) keys.add(code); else keys.delete(code);
      window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
    };
    const tap=code=>{hold(code,true);hold(code,false)};
    // Stills use exactly the same ticks and inputs as the full run.
    window.tick=i=>{
      window.clock=i/fps;
      if(i===0)tap('KeyX');
      hold('KeyW',i>=45&&i<134);
      if(i===134)tap('Digit2');
      hold('Space',i>=186&&dead<0);
      if(dead<0&&i>=200&&g.pulse<=0)tap('KeyE');
      hold('KeyD',(i>=245&&i<287)||(g.gate===1&&g.gateDist>255&&g.gateDist<284));
      hold('KeyA',(i>=401&&i<446&&dead<0)||(g.gate===2&&g.gateDist<34));
      if(dead>=0&&i===dead+78){takeoff=i;tap('Digit3')}
      const flying=takeoff<0?-1:i-takeoff;
      hold('ShiftLeft',flying>100&&flying<198);
      const key=[16,116,161,192,204,288,350,459].includes(i)||
        (dead>=0&&i===dead+35)||[27,75,149,212].includes(flying)||(won!==-1&&i===won+20);
      world.render=!preview||key?draw:()=>{};
      sim.advance(1/fps);
      if(g.progress>=2&&dead<0)dead=i;
      if(g.end==='win'&&won<0)won=i;
      const done=won>=0&&i>=won+35;
      return {key,done,frame:i,form:g.form,hp:Math.round(g.hp),boss:g.boss.hp,gate:g.gate,
        buildings:g.cityHits,paused:g.paused,end:g.end,dead,takeoff,won};
    };
  },{fps,preview});
  let encoded;
  if(!preview) {
    encoder=spawn('ffmpeg',['-nostdin','-v','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0',
      '-an','-c:v','libx264','-threads','6','-preset','fast','-crf','16','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
      '-vf','scale=out_color_matrix=bt709:out_range=tv',video],{stdio:['pipe','ignore','inherit'],windowsHide:true});
    encoded=once(encoder,'exit');
  }
  let result;
  for(let i=0;i<limit;i++){
    result=await page.evaluate(i=>window.tick(i),i);
    if(result.paused||result.end==='lose')throw new Error(JSON.stringify(result));
    if(preview&&result.key){
      await page.screenshot({path:join(scratch,'still-'+String(i).padStart(4,'0')+'.png')});
    }else if(!preview) {
      const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:96,fromSurface:true,optimizeForSpeed:true});
      if(!encoder.stdin.write(Buffer.from(data,'base64')))await once(encoder.stdin,'drain');
    }
    if(i%90===0||result.done)console.log(Math.round((Date.now()-start)/100)/10+'s',JSON.stringify(result));
    if(result.done)break;
  }
  assert.ok(result.done&&result.gate===3,JSON.stringify(result));
  assert.deepEqual(errors,[]);
  if(preview) {
    console.log('Preview frames:',scratch);
  } else {
    encoder.stdin.end();
    const duration=(result.frame+1)/fps;
    const byteCount=await page.evaluate(async duration=>{
      const rendered=await window.mix.startRendering(), l=rendered.getChannelData(0),r=rendered.getChannelData(1);
      const pcm=new Int16Array(Math.round(duration*rendered.sampleRate)*2);
      for(let i=0;i<pcm.length/2;i++){
        pcm[2*i]=Math.round(Math.min(1,Math.max(-1,l[i]))*32767);
        pcm[2*i+1]=Math.round(Math.min(1,Math.max(-1,r[i]))*32767);
      }
      window.pcm=new Uint8Array(pcm.buffer);
      return window.pcm.length;
    },duration);
    const chunks=[];
    for(let pos=0;pos<byteCount;pos+=524288){
      const data=await page.evaluate(pos=>{
        let s='';const chunk=window.pcm.subarray(pos,pos+524288);
        for(let j=0;j<chunk.length;j+=8192)s+=String.fromCharCode(...chunk.subarray(j,j+8192));
        return btoa(s);
      },pos);
      chunks.push(Buffer.from(data,'base64'));
    }
    await writeFile(audio,Buffer.concat(chunks));
    const [code]=await encoded;
    assert.equal(code,0);
    execFileSync('ffmpeg',['-nostdin','-v','error','-y','-i',video,'-f','s16le','-ar',String(rate),'-ac','2','-i',audio,
      '-c:v','copy','-af','afade=t=in:d=0.16,afade=t=out:st='+(duration-.65)+':d=0.65,volume=1.4',
      '-c:a','aac','-b:a','256k','-movflags','+faststart',staging],{windowsHide:true});
    const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,width,height,pix_fmt,avg_frame_rate,duration,sample_rate,channels','-of','json',staging],{windowsHide:true}));
    console.log(info);
    const [v,a]=info.streams;
    assert.ok(v.codec_name==='h264'&&v.pix_fmt==='yuv420p'&&v.width===1280&&v.height===720&&v.avg_frame_rate==='30/1');
    assert.ok(a.codec_name==='aac'&&a.channels===2&&+a.sample_rate===rate);
    assert.ok(Math.abs(v.duration-a.duration)<.04&&Math.abs(v.duration-duration)<.04);
    await rename(staging,target);
    await rm(scratch,{recursive:true});
    console.log('Saved',target,'in',Math.round((Date.now()-start)/100)/10,'s');
  }
}finally{
  if(encoder&&encoder.exitCode===null)encoder.kill();
  await browser.close();
}
