// Re-run with "node extract.cjs". Raw inputs stay in .local/.
// The online portion downloads two fixed public assets. Chrome works offline.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { buildSync } = require('esbuild');
const source = 'https://commons.wikimedia.org/wiki/File:Kettukaripayattu.webm';
const footage = 'https://upload.wikimedia.org/wikipedia/commons/e/e6/Kettukaripayattu.webm';
const weights = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
process.chdir(__dirname);
fs.mkdirSync('.local', { recursive: true });
const model = path.resolve('.local/pose_landmarker_full.task');
const clip = '.local/duel.webm';
const input = '.local/input.mp4';
function prepare() {
  if (!fs.existsSync(model)) execFileSync('curl', ['-fsSL', weights, '-o', model]);
  const digest = createHash('sha256').update(fs.readFileSync(model)).digest('hex');
  if (digest !== '5134a3aad27a58b93da0088d431f366da362b44e3ccfbe3462b3827a839011b1')
    throw Error('Unexpected model revision. Check .local/pose_landmarker_full.task.');
  if (!fs.existsSync(clip)) {
    const video = execFileSync('curl', ['-fsSL', footage], { maxBuffer: 8 << 20 });
    execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-map', '0:v:0', '-an', '-c:v', 'copy', '-y', clip], { input: video });
  }
  const filter = 'trim=start_frame=37:end_frame=84,setpts=N/(24*TB),crop=128:166:166:26,scale=iw*4:ih*4:flags=lanczos';
  execFileSync('ffmpeg', ['-v', 'error', '-i', clip, '-an', '-vf', filter, '-r', '24', '-y', input]);
  for (const i of [57, 63]) {
    execFileSync('ffmpeg', ['-v', 'error', '-i', clip, '-an', '-vf', 'select=eq(n\\,'+i+'),scale=800:448:flags=lanczos',
      '-frames:v', '1', '-q:v', '2', '-y', 'frame-'+i+'.jpg']);
  }
}
async function measure() {
  // Keep the game's coordinate conversion, confidence-weighted interpolation
  // and ground solve. Only detector size and low-resolution thresholds change.
  const lib = fs.readFileSync('../../src/mocap.js', 'utf8')
    .replace('minPoseDetectionConfidence: 0.48', 'minPoseDetectionConfidence: 0.25')
    .replace('minPosePresenceConfidence: 0.45', 'minPosePresenceConfidence: 0.36')
    .replace('../vendor/mediapipe/lite.task', model)
    .replace('const frames = reconstruct(track, canvas.width, canvas.height);',
      'window.raw=track;window.usable=track.map(v=>!!measure(v,canvas.width,canvas.height));const frames = reconstruct(track, canvas.width, canvas.height);');
  const code = buildSync({
    stdin: { contents: lib + '\nwindow.capture=capture;', resolveDir: path.resolve('../../src') },
    bundle: true, write: false, format: 'iife', minify: true,
    loader: { '.bin': 'dataurl', '.task': 'dataurl', '.wasm': 'dataurl' },
  }).outputFiles[0].text;
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({ offline: true });
    await page.setContent('<input type="file" id="f">');
    await page.addScriptTag({ content: code });
    await page.setInputFiles('#f', input);
    return await page.evaluate(async () => {
      const data = await window.capture(document.getElementById('f').files[0]);
      const confidence = window.raw.map(row => row.image?.map(p => Math.min(p.visibility ?? 1, p.presence ?? 1)));
      return {frames: data.frames, usable: window.usable, confidence};
    });
  } finally { await browser.close(); }
}
const blend = (a,b,u) => a.map((x,i) => x + (b[i]-x)*u);
const round = (x,places=4) => +x.toFixed(places);
const median = a => a.sort((x,y)=>x-y)[a.length >> 1];
function convert(data) {
  // 37..44 warm up the tracker. Ignore padding and the repeated last sample.
  const take = seq => seq.slice(45-37, 74-37);
  const frames = take(data.frames);
  const usable = take(data.usable).filter(Boolean).length;
  if (frames.length !== 29 || usable !== 29) throw Error('Body visibility differs from the reviewed take');
  for (const side of ['L','R']) {
    // Four frames had left/right leg flips in the image-space check.
    for (const joint of ['knee','foot','toe']) {
      const key = joint+side;
      for (const [a,b] of [[53,57],[58,60]]) {
        for (let i=a+1;i<b;i++)
          frames[i-45][key] = blend(frames[a-45][key],frames[b-45][key],(i-a)/(b-a));
      }
    }
    // Both feet stay planted during the lower intercept. Ramp into a soft hold.
    for (const joint of ['foot','toe']) {
      const key = joint+side;
      const target = [0,1,2].map(axis => median(frames.slice(61-45).map(f=>f[key][axis])));
      frames.slice(58-45).forEach((f,i)=>{f[key]=blend(f[key],target,.87*Math.min(1,i/4))});
    }
  }
  const origin = frames[0].pelvis;
  const out = frames.map((f,i)=> {
    const a = frames[Math.max(0,i-1)], b = frames[Math.min(frames.length-1,i+1)];
    const frame={};
    for(const [k,v] of Object.entries(f)) {
      frame[k]=v.map((y,j)=>round(.25*a[k][j]+.5*y+.25*b[k][j]-(j===1?0:origin[j])));
      if (!frame[k].every(Number.isFinite)) throw Error('Invalid '+k+' at sample '+i);
    }
    return frame;
  });
  const keys = ['handL','handR','footL','footR'];
  const confidence = Object.fromEntries(keys.map((key,index)=>{
    const values = take(data.confidence).map(row=>row[[15,16,27,28][index]]);
    return [key,{
      mean: round(values.reduce((a,b)=>a+b)/values.length,3),
      minimum: round(Math.min(...values),3),
      above50: values.filter(v=>v>=.5).length,
    }];
  }));
  const rangesYMetres = {}, peakStepMetres = {};
  for (const k of ['handL','handR','pelvis','footL','footR']) {
    const y = out.map(f=>f[k][1]);
    rangesYMetres[k]=[Math.min(...y),Math.max(...y)];
    peakStepMetres[k]=round(Math.max(...out.slice(1).map((f,i)=>Math.hypot(...f[k].map((v,j)=>v-out[i][k][j])))));
  }
  const track = {source,title:'Kettukaripayattu',author:'adhithya kiran',license:'CC0 1.0',
    licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',start:1.884,duration:1.168,hit:round(18/28,6),
    forward:[-.8,-.6],hand:'L',frames:out};
  const report = {fps:24000/1001,capture:'MediaPipe Pose Landmarker Full float16 v1 + motion-lab/src/mocap.js',
    sourceFrames:[45,73],hitEstimate:63,nFrames:frames.length,usable,pointsPerFrame:Object.keys(out[0]).length,
    confidence,adjustedLegSamples:[54,55,56,59],footHoldStart:58,footHoldMaxMix:.87,rangesYMetres,peakStepMetres};
  fs.writeFileSync('track.json',JSON.stringify(track)+'\n');
  fs.writeFileSync('quality.json',JSON.stringify(report,null,2)+'\n');
  console.log('Wrote '+frames.length+' complete frames from '+source);
}
(async()=>{prepare();convert(await measure());})().catch(err=>{console.error(err);process.exitCode=1;});
