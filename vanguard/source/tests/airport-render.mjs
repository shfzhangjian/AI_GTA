// Exercise the real WebGL path with the simulation clock frozen. A tiny pan
// should move edges, never make an entire runway alternate with the grass.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright'

const bundle=await build({
  bundle:true,write:false,format:'iife',define:{AUDIO_FILES:'{}',MAP_COVERS:'[]'},
  stdin:{resolveDir:process.cwd(),contents:`
    import {World} from './src/world.js'
    import {openingView} from './src/command-view.js'
    import {createGame,snapshot} from './src/sim.js'
    const g=createGame({mapId:22,seed:1,difficulty:0})
    const w=window.world=new World(document.querySelector('canvas'))
    w.reset(g.map,0,snapshot(g))
    openingView(w,false)
    w.sampleFlights(0,0,0)
    w.render(.05)
  `}
})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
  for(const [width,height] of [[1180,670],[844,390],[390,844]]){
    const touch=width<1000
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:touch?2:1,hasTouch:touch,isMobile:touch})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await p.route('http://field.test/**',r=>r.fulfill({contentType:'text/html',body:
      '<meta name="viewport" content="width=device-width, initial-scale=1">'+
      '<style>html,body,canvas{display:block;margin:0;width:100%;height:100%;overflow:hidden}</style><canvas></canvas>'}))
    await p.goto('http://field.test/')
    await p.addScriptTag({content:bundle.outputFiles[0].text})
    const results=await p.evaluate(()=>{
      const w=window.world,gl=w.gl.getContext(),report={}
      const camera=w.camera.bind(w),opening={...w.view}
      for(const high of [true,false]){
        w.leave()
        w.quality(high)
        for(const shot of ['command','runway','hangar','flight']){
          Object.assign(w.view,opening)
          if(shot==='runway'){
            w.view.x=688;w.view.z=350;w.view.zoom=.12
          }
          w.lens()
          const x=w.view.x,z=w.view.z
          const fp=shot==='flight'||shot==='hangar'
          if(fp)w.enter(w.state.entities.find(e=>e.kind==='infantry'))
          let delta=0
          // Reproduce a view beside the hangars and an oblique high view
          // across both runways without moving or spawning any unit.
          if(fp)w.camera=()=>{
            camera()
            if(shot==='flight'){
              w.cam.position.set(-393+delta*.4,154,254+delta)
              w.cam.rotation.set(-.374,2.12-Math.PI,0,'YXZ')
            }else{
              w.cam.position.set(-300+delta*.4,1.67,44+delta)
              w.cam.rotation.set(-.05,3.06-Math.PI,0,'YXZ')
            }
            w.cam.updateMatrixWorld()
          }
          const width=w.canvas.width,height=w.canvas.height,n=width*height
          const pixels=()=>new Uint8Array(n*4)
          let a=pixels(),b=pixels(),c=pixels(),reversed=0
          w.render(0)
          const count=10
          for(let i=0;i<count;i++){
            delta=i*.0095
            if(!fp)w.focus(x+delta*.4,z+delta)
            w.render(0)
            gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,c)
            if(i>1)for(let j=1;j<c.length;j+=4){
              const u=b[j]-a[j],v=b[j]-c[j]
              if(u>18&&v>18||u< -18&&v< -18)reversed++
            }
            ;[a,b,c]=[b,c,a]
          }
          const key=shot+(high?'High':'Low')
          report[key]=reversed/((count-2)*n)
          if(shot==='runway'){
            // An invisible surface also has zero flicker. Check asphalt
            // coverage and contrast against the adjacent grass as well.
            const sample=z=>{
              const cy=height-1-Math.floor(w.screen(x,z,0).y*height/w.h)
              let sum=0
              for(let i=0;i<width;i++)sum+=b[4*(cy*width+i)+1]
              return sum/width
            }
            report[key+'Contrast']=sample(298)-sample(343)
          }
          w.camera=camera
          if(fp)w.leave()
        }
      }
      return report
    })
    console.log('Airport',width,results)
    assert.deepEqual(errors,[])
    for(const [k,v] of Object.entries(results)){
      if(k.endsWith('Contrast'))assert.ok(v>16, width+' '+k+' invisible runway '+v)
      else assert.ok(v<.002, width+' '+k+' brightness reversal rate '+v)
    }
    await p.close()
  }
}finally{await browser.close()}
