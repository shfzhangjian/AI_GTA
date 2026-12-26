const { chromium } = require('playwright'),
  esbuild = require('esbuild'),
  fs = require('fs');
(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1024, height: 615 },
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.stack));
    page.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text());
    });
    const script = esbuild.buildSync({
      stdin: {
        contents: `import * as T from "three";import {scenery} from "./src/scenery";import {layout} from "./src/sim";import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js"
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1024/615,.024,420),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const loader=new GLTFLoader(),lib={}
 document.body.appendChild(renderer.domElement);document.body.style.margin=0;renderer.setSize(1024,615);renderer.shadowMap.enabled=true
 window.terrainData=async assets=>{for(const key in assets)lib[key]=(await loader.parseAsync(Uint8Array.from(atob(assets[key]),c=>c.charCodeAt(0)).buffer,'')).scene}
 function model(type,scale=1){const group=lib[type].clone();group.scale.setScalar(scale);return group}
 function seaMesh(scene,x,z,w,d,y){let m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:0x346365}));m.rotation.x=-1.57;m.position.set(x,y,z);scene.add(m);return m}
 window.paint=async (id,terrain,yaw=0,mode='hold')=>{
 const c={id,terrain,mode},map=layout(c),start=performance.now()
 scene.clear();scene.background=new T.Color(0xdae9ed);scene.fog=new T.Fog(0xccccbb,63,map.sea?234:154)
 const key=new T.DirectionalLight(0xffe2b4,2.36);key.position.set(-38,65,-29);key.castShadow=true;Object.assign(key.shadow.camera,{left:-63,right:63,bottom:-65,top:62,near:1,far:190});key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;key.shadow.normalBias=.031;scene.add(key,new T.HemisphereLight(0xe4efff,0xb5a282,1.77))
 const stage=scenery(scene,c,map,model,seaMesh)
 let elapsed=performance.now()-start
 cam.position.set(0,map.sea?1.78:1.59,30);cam.rotation.set(0,-yaw,0,'YXZ');renderer.render(scene,cam)
 
 if (!renderer.info.render.triangles || !renderer.info.render.calls) throw Error('Empty frame for '+id)
 if ((mode==='record')!==!!stage.roof || (map.river||map.sea||map.port)!==!!stage.water.length) throw Error('Incorrect region for '+id)
 stage.dispose();for(let p of stage.own)p.dispose();key.shadow.dispose()
 for(let p of [...stage.water,stage.dest,stage.roof]) if(p){p.geometry.dispose();p.material.dispose()}
 return {...renderer.info.render,elapsed}
 }`,
        resolveDir: process.cwd(),
      },
      bundle: true,
      write: false,
    }).outputFiles[0].text;
    await page.addScriptTag({ content: script });
    await page.evaluate(
      (assets) => window.terrainData(assets),
      Object.fromEntries(
        ['warehouse', 'truck'].map((key) => [
          key,
          fs.readFileSync('assets/' + key + '.glb').toString('base64'),
        ]),
      ),
    );
    for (let rec of [
      ['sihang', 'city'],
      ['yalu', 'sea'],
      ['shore', 'sea', 0.77],
      ['pingxingguan', 'hill'],
      ['beidaying', 'city', -0.57],
      ['jiangqiao', 'snow'],
      ['weihai', 'port'],
      ['shanghai', 'city'],
      ['changle', 'river'],
      ['nj', 'city', 0, 'record'],
    ]) {
      console.log(rec[0], await page.evaluate((v) => paint(...v), rec));
      await page.screenshot({
        path: 'test/terrain-' + rec[0] + '.jpg',
        quality: 86,
      });
    }
    if (errors.length) throw Error(errors.join('\n'));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.log(e.stack);
  process.exitCode = 1;
});
