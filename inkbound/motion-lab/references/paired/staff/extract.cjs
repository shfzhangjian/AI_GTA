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
  const filter = 'trim=start_frame=147:end_frame=193,setpts=N/(24*TB),crop=112:150:166:46,scale=iw*4:ih*4:flags=lanczos';
  execFileSync('ffmpeg', ['-v', 'error', '-i', clip, '-an', '-vf', filter, '-r', '24', '-y', input]);
}
async function measure() {
  // Keep the game's coordinate conversion, confidence-weighted interpolation
  // and ground solve. Only detector size and low-resolution thresholds change.
  const lib = fs.readFileSync('../../../src/mocap.js', 'utf8')
    .replace('minPoseDetectionConfidence: 0.48', 'minPoseDetectionConfidence: 0.25')
    .replace('minPosePresenceConfidence: 0.45', 'minPosePresenceConfidence: 0.36')
    .replace('../vendor/mediapipe/lite.task', model)
    .replace('const frames = reconstruct(track, canvas.width, canvas.height);',
      'window.raw=track;window.usable=track.map(v=>!!measure(v,canvas.width,canvas.height));const frames = reconstruct(track, canvas.width, canvas.height);');
  const code = buildSync({
    stdin: { contents: lib + '\nwindow.capture=capture;', resolveDir: path.resolve('../../../src') },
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
// Screen observations, zero-based source frame, static-background shift,
// left actor's head, belt, near and far grips, rear and leading hem anchors,
// then the right actor's near and far grips. Coordinates in source pixels.
// The nearer arm controls the legible side of the shaft. Far grips are estimates.
const marks=[
 [156,-1.2,154,89,151,119,137,115,160,126,143,174,218,137,245,122],
 [158,0,153,86,150,115,132,104,160,111,143,174,200,122,233,117],
 [160,1.3,154,85,149,115,135,99,167,106,143,173,190,104,222,108],
 [162,2.4,154,84,148,115,138,100,167,107,143,172,186,98,217,104],
 [164,3.5,154,83,147,114,150,93,167,108,143,171,186,105,205,97],
 [166,4.6,154,85,146,115,168,88,164,110,143,171,194,112,189,90],
 [168,5.6,155,86,146,116,173,90,167,111,143,171,193,113,188,92],
 [170,6.6,155,88,146,117,168,95,166,112,143,171,192,112,190,93],
 [172,7.6,155,91,145,121,162,113,168,92,143,171,191,99,194,116],
 [174,8,155,92,145,123,163,114,168,91,143,171,191,99,190,117],
 [176,8.1,155,91,144,123,162,113,167,91,143,171,191,98,191,116],
 [178,7.8,154,90,144,121,161,110,167,92,143,170,193,110,188,99],
 [180,5,150,86,142,116,164,91,160,105,142,168,194,118,181,97],
 [182,3.5,145,82,139,112,157,85,158,99,141,162,192,117,177,89],
 [184,2.5,136,81,135,111,138,90,160,94,136,157,185,116,203,99],
 [186,-.2,132,82,132,112,129,97,158,96,132,155,177,111,207,108]
];
const add=(a,b)=>a.map((v,k)=>v+b[k]),sub=(a,b)=>a.map((v,k)=>v-b[k]);
const mul=(a,s)=>a.map(x=>x*s),mix=(a,b,r)=>add(a,mul(sub(b,a),r));
const dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0),len=a=>Math.hypot(...a),unit=a=>mul(a,1/(len(a)||1));
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function twoBone(base,end,pole,a,b) {
  const delta=sub(end,base), axis=unit(delta), d=clamp(len(delta),.06,a+b-.001);
  const along=(d*d+a*a-b*b)/(2*d);
  const swing=unit(sub(pole,mul(axis,dot(axis,pole))));
  return add(add(base,mul(axis,along)),mul(swing,Math.sqrt(Math.max(0,a*a-along*along))));
}
function arm(f,side,grip,pole){
  const root=f['shoulder'+side],d=sub(grip,root);
  const end=add(root,mul(unit(d),clamp(len(d),.13,.571)));
  f['hand'+side]=end;
  f['elbow'+side]=twoBone(root,end,pole,.295,.281);
}
function leftActor(row) {
  const [n,pan,hx,hy,bx,by,rx,ry,lx,ly,rear,front]=row;
  // The skirt conceals the lower joints. Lock their estimates to the
  // visible hem supports instead of treating the spectator track as legs.
  const pt=(x,y,z)=>[(x-pan-192)*.0183,(156-y)*.0189,z];
  const pelvis=pt(bx,by,-.165),head=pt(hx,hy,-.196);
  const f={pelvis,head};
  const chest=mix(pelvis,head,.67);
  const turn=clamp((rx-hx+16)/32,0,1);
  for(const side of ['L','R']){
    const near=side==='R', k=near?1:-1;
    f['shoulder'+side]=add(chest,[k*(-.115+.16*turn),0,k*.145]);
    const hip=f['hip'+side]=add(pelvis,[-k*.062,0,k*.079]);
    const ankle=f['foot'+side]=pt(near?rear:front-5,151,-.165+k*.145);
    f['toe'+side]=add(ankle,[.145,-.071,k*.049]);
    f['knee'+side]=twoBone(hip,ankle,[1,0,k*.32],.411,.407);
  }
  arm(f,'R',pt(rx,ry,.01),[-.2,-1,.33]);
  arm(f,'L',pt(lx,ly,-.273),[.20,-1,-.45]);
  return f;
}
function rightActor(raw,row) {
  const [n,pan]=row;
  const delta=[1.03-pan*.018,0,.235];
  const f=Object.fromEntries(Object.entries(raw).map(([k,p])=>[k,add(p,delta)]));
  const wrist=(base,x,y,z)=>mix(base,[(x-pan-192)*.018,(170-y)*.0173,z],.66);
  const near=wrist(f.handL,row[12],row[13],.115);
  const far=wrist(f.handR,row[14],row[15],-.116);
  arm(f,'L',near,[.31,-1,.42]);arm(f,'R',far,[.34,-1,-.42]);
  return f;
}
function solve(data){
 const actor0=[],actor1=[];
 for(let n=156;n<=186;n++){
   const i=(n-156)/2;
   const row=mix(marks[Math.floor(i)],marks[Math.ceil(i)],i%1);
   actor0.push(rightActor(data.frames[n-147],row));
   actor1.push(leftActor(row));
 }
 function filter(rows){return rows.map((f,i)=>Object.fromEntries(Object.keys(f).map(k=>{
   const a=(rows[i-1]||f)[k],b=(rows[i+1]||f)[k];
   return [k,mix(f[k],mix(a,b,.5),.5)];
 })))}
 const actors=[{hand:'L',forward:[-.96,-.28],frames:filter(actor0)},{hand:'R',forward:[.96,.28],frames:filter(actor1)}];
 const event=(n,kind,by)=>({t:(n-156)/30,kind,by});
 const events=[event(162,'guard',1),event(166,'counter',1),event(168,'guard',0),event(174,'guard',0),event(180,'counter',0),event(184,'evade',1)];
 const pair={source,title:'Kettukaripayattu',author:'adhithya kiran',license:'CC0 1.0',start:6.514,duration:1.251,hit:.6,actors,events};
 const score=j=>data.confidence.slice(9,40).reduce((sum,row)=>sum+row[j],0)/31;
 const quality={sourceFrames:[156,186],fps:24000/1001,actor0FullBody:data.usable.slice(9,40).filter(Boolean).length,
   actor0RawScores:{leftWrist:score(15),rightWrist:score(16),leftAnkle:score(27),rightAnkle:score(28)},
   actor1ManualKeys:marks.length,actor1ManualInterpolation:31-marks.length,actor1Legs:'inferred from hem anchors',impactFrame:174,
   pelvisSeparationM:actors[0].frames.map((f,i)=>len(sub(f.pelvis,actors[1].frames[i].pelvis)))};
 const save=(name,obj)=>fs.writeFileSync(name,JSON.stringify(obj,(_,v)=>typeof v==='number'?+v.toFixed(5):v)+'\n');
 save('pair.json',pair);save('quality.json',quality);
 console.log(quality);
}
(async()=>{prepare();solve(await measure())})().catch(err=>{console.error(err);process.exitCode=1});
