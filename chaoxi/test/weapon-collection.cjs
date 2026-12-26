const fs = require('node:fs'),
  es = require('esbuild'),
  { chromium } = require('playwright');
const objects = Object.fromEntries(
  ['hanyang', 'arisaka', 'zb26', 'krupp'].map((name) => [
    name,
    fs.readFileSync('assets/' + name + '.glb').toString('base64'),
  ]),
);
const code = es.buildSync({
  bundle: true,
  write: false,
  stdin: {
    resolveDir: process.cwd(),
    contents: `
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const l=new GLTFLoader(),r=new T.WebGLRenderer({antialias:true})
r.setSize(1000,950);document.body.style.margin=0;document.body.appendChild(r.domElement)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-.8,.8,.76,-.76,.01,22)
scene.background=new T.Color(0x29383a);const sun=new T.DirectionalLight(0xffeddd,2.52)
sun.position.set(4,4,-4);scene.add(sun,new T.HemisphereLight(0xe4ecff,0xab8875,2.36))
cam.position.set(0,0,4)
window.renderModels=async data=>{
 let j=0
 for(let [k,b] of Object.entries(data)){
 const g=await l.parseAsync(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer,'')
 const m=g.scene
 m.rotation.set(k==='krupp'?.4:.18,k==='krupp'?-1.04:-1.26,0)
 if(k==='krupp')m.scale.setScalar(.12)
 let box=new T.Box3().setFromObject(m,true)
 m.position.sub(box.getCenter(new T.Vector3()));m.position.y+=[.65,.46,.18,-.367][j++];scene.add(m)
 console.log(k,JSON.stringify(box.getSize(new T.Vector3())))
 }
 r.render(scene,cam)
}
`,
  },
}).outputFiles[0].text;
(async () => {
  const b = await chromium.launch({
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1000, height: 950 } });
    p.on('console', (e) => console.log(e.text()));
    await p.addScriptTag({ content: code });
    await p.evaluate((data) => renderModels(data), objects);
    await p.screenshot({ path: 'test/weapon-collection.jpg', quality: 92 });
  } finally {
    await b.close();
  }
})();
