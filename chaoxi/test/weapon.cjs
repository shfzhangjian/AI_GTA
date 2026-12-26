const { chromium } = require('playwright'),
  es = require('esbuild'),
  assert = require('node:assert/strict');
const bundle = es.buildSync({
  bundle: true,
  write: false,
  stdin: {
    resolveDir: process.cwd(),
    contents: `import * as T from 'three';import {weaponRig} from './src/weapon.js';import {weapons} from './src/arms.js'
 const r=new T.WebGLRenderer({antialias:true});r.setSize(1024,640);document.body.appendChild(r.domElement);document.body.style.margin=0
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1.6,.024,420)
 scene.add(cam);scene.background=new T.Color(0x9aa4a5)
 const light=new T.DirectionalLight(0xffe2b4,2.36);light.position.set(-38,65,-29);scene.add(light,new T.HemisphereLight(0xe4efff,0xb5a282,1.77))
 scene.traverse(o=>{if(o.isLight)o.layers.enable(1)})
 cam.layers.set(1)
 let rig=null,last=''
 window.draw=(key,role,aim=0,shot=0,progress=0,driver=false,blocked=0)=>{
 if(key+role!==last){rig?.dispose();if(cam.children.length)throw Error("old rig remains");rig=weaponRig(cam,{date:'1937',terrain:'land'},null,key,role);last=key+role;rig.group.traverse(o=>o.layers.set(1))}
 cam.fov=aim?(['krupp','cruiser','hago'].includes(key)?36:46):62;cam.updateProjectionMatrix()
 const duration=weapons[key]?.reload||0
 let x={time:0,fps:true,aim,move:false,sprint:false,hero:{},yaw:0,pitch:0,reload:progress?duration*(1-progress):0,reloadDuration:duration,driver,turret:.45,steer:.54,blocked}
 rig.update({...x,dt:0,fire:!!shot})
 if(shot)for(let i=0;i<shot;i++)rig.update({...x,dt:.01})
 rig.update({...x,dt:.01})
 r.render(scene,cam)
 let finite=true
 if(aim===1&&weapons[key]?.kind==='rifle'){
   const front=key==='zb26'?[-.042,.064,-.647]:[0,.0475,-.691]
   const v=new T.Vector3(...front).applyMatrix4(rig.group.matrixWorld).project(cam)
   if(Math.hypot(v.x,v.y)>.00001)throw Error(key+' sight point off axis')
 }
 for(let m of rig.muzzles){const v=m.getWorldPosition(new T.Vector3());if(!v.toArray().every(Number.isFinite)||v.z>=0)throw Error('Invalid muzzle '+key)}
 rig.group.traverseVisible(o=>{if(!o.matrixWorld.elements.every(Number.isFinite)||o.castShadow||o.receiveShadow)finite=false})
 return [r.info.render.calls,r.info.render.triangles,rig.muzzles.length,finite]
 }`,
  },
}).outputFiles[0].text;
(async () => {
  const b = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1024, height: 640 } }),
      errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text());
    });
    await p.addScriptTag({ content: bundle });
    for (let [name, ...args] of [
      ['hip', 'rifle', 'chinese'],
      ['ads', 'rifle', 'chinese', 1],
      ['bolt', 'rifle', 'chinese', 0, 24],
      ['clip', 'rifle', 'chinese', 0, 0, 0.5],
      ['wall', 'rifle', 'chinese', 0, 0, 0, false, 1],
      ['sea', 'krupp', 'sailor'],
      ['scope', 'krupp', 'sailor', 1],
      ['sea-shot', 'krupp', 'sailor', 0, 3, 0.025],
      ['bridge', 'krupp', 'sailor', 0, 0, 0, true],
      ['cruiser', 'cruiser', 'japanese'],
      ['tank', 'hago', 'japanese'],
      ['tank-aim', 'hago', 'japanese', 1],
      ['tank-driver', 'hago', 'japanese', 0, 0, 0, true],
      ['tank-shot', 'hago', 'japanese', 0, 3, 0.025],
      ['truck', 'truck', 'chinese'],
      ['hanyang', 'hanyang', 'qing'],
      ['hanyang-clip', 'hanyang', 'qing', 0, 0, 0.5],
      ['hanyang-aim', 'hanyang', 'qing', 1],
      ['arisaka', 'arisaka', 'japanese'],
      ['arisaka-clip', 'arisaka', 'japanese', 0, 0, 0.5],
      ['arisaka-aim', 'arisaka', 'japanese', 1],
      ['zb26', 'zb26', 'chinese'],
      ['zb26-aim', 'zb26', 'chinese', 1],
      ['zb26-mag', 'zb26', 'chinese', 0, 0, 0.26],
      ['zb26-new', 'zb26', 'chinese', 0, 0, 0.605],
      ['zb26-fire', 'zb26', 'chinese', 0, 4],
      ['zb26-swap', 'zb26', 'japanese'],
      ['none', 'none', 'archivist'],
    ]) {
      let [calls, tris, n, valid] = await p.evaluate(
        (a) => window.draw(...a),
        args,
      );
      console.log(name, calls, tris, n, valid);
      assert(valid);
      assert.equal(
        n,
        args[0] === 'krupp' ? 2 : ['none', 'truck'].includes(args[0]) ? 0 : 1,
      );
      assert.equal(calls > 0, args[0] !== 'none');
      if (calls > 0)
        await p.screenshot({
          path: 'test/weapon-' + name + '.jpg',
          quality: 92,
        });
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
