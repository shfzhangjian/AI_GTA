import {openGame,openBrowser} from './browser.mjs';
import {writeFileSync, mkdirSync} from 'node:fs';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
mkdirSync('captures',{recursive:true});mkdirSync('qa',{recursive:true});
const browser=await openBrowser();
let encoder;
try{
  const page=await openGame(browser,1920,1080);
  await page.screenshot({path:'captures/TitanWake.jpg',quality:96});
  await page.evaluate(()=>titan.begin(true));
  const fps=60;
  encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg',
    '-framerate',String(fps),'-i','pipe:0','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-crf','16',
    '-preset','fast','-threads','10','-g','120','-an','qa/picture.mp4'],{stdio:['pipe','ignore','inherit']});
  const closePromise=once(encoder,'close');
  let n=0,phase='';
  while(n<fps*30){
    const f=await page.evaluate(count=>titan.frame(count,true),n?120/fps:0);
    const bytes=Buffer.from(f.data,'base64');
    if(phase!==f.phase){console.log(f.phase,n,f.time.toFixed(3));phase=f.phase}
    if(n===276)writeFileSync('captures/flight.jpg',bytes);
    if(n===708)writeFileSync('captures/battle.jpg',bytes);
    if(n===1296)writeFileSync('captures/arrival.jpg',bytes);
    if(n===1379)writeFileSync('qa/last.jpg',bytes);
    if(f.phase==='done')break;
    if(!encoder.stdin.write(bytes))await once(encoder.stdin,'drain');
    if(n%180===0)console.log('frame '+n);
    n++;
  }
  encoder.stdin.end();
  const status=await page.evaluate(()=>titan.status());
  assert.equal(status.phase,'done');assert.equal(n,23*fps);
  const raw=await page.evaluate(d=>titan.audio(d),n/fps);
  writeFileSync('qa/mix.raw',Buffer.from(raw,'base64'));
  writeFileSync('qa/flight-log.json',JSON.stringify(status,null,2));
  const [code]=await closePromise;assert.equal(code,0);
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i','qa/picture.mp4',
    '-f','s16le','-ar','48000','-ac','2','-i','qa/mix.raw','-map','0:v','-map','1:a',
    '-c:v','copy','-af','loudnorm=I=-16:TP=-1.5:LRA=8,afade=t=out:st=22.92:d=0.08',
    '-ar','48000','-c:a','aac','-b:a','256k','-movflags','+faststart','-metadata','title=重霄 · TITAN WAKE',
    'TitanWake-Gameplay.mp4'],{stdio:'inherit'});
  mkdirSync('previews',{recursive:true});
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i','TitanWake-Gameplay.mp4',
    '-vf','fps=30','-c:v','libx264','-crf','21','-maxrate','7800k','-bufsize','8000k',
    '-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart','previews/gameplay.mp4'],{stdio:'inherit'});
  console.log('Master encoded:',n,'frames');
}finally{if(encoder&&!encoder.stdin.writableEnded)encoder.stdin.end();await browser.close()}
