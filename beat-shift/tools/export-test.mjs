import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import {unzipSync} from 'fflate'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {tracks} from '../src/rhythm.js'
const errors=[]
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
  await page.goto(pathToFileURL(resolve('BeatShift.html')).href)
  await page.locator('#loading.done').waitFor({state:'attached',timeout:6000})
  for(const [index,song] of tracks.entries()){
    await page.evaluate(index=>localStorage.setItem('beatshift.loop.'+index,JSON.stringify([0,1,2,-1,3,0,2,1])),index)
    await page.tap('#jam')
    const [download]=await Promise.all([page.waitForEvent('download',{timeout:6000}),page.tap('#export')])
    const file='/tmp/'+download.suggestedFilename()
    await download.saveAs(file)
    const items=unzipSync(readFileSync(file))
    const wave=items['loop.wav']
    assert.equal((wave.length-44)/4,Math.round(48000*8*60/song.bpm))
    assert.ok(wave.subarray(44).some(Boolean))
    const glb=items['Dancer.glb']
    const gltf=await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
    assert.equal(gltf.animations[0].tracks.length,16)
    assert.ok(Math.abs(gltf.animations[0].duration-8*60/song.bpm)<.001)
    assert.ok(gltf.scene.getObjectByName('Hips'))
    console.log(file,glb.length,wave.length,gltf.animations[0].duration)
    await page.waitForTimeout(260)
    await page.screenshot({path:'/tmp/bs-export.png'})
    await page.tap('#jamExit')
    await page.tap('#next')
  }
  await page.click('#disciplines button[data-kind=street]')
  await page.evaluate(()=>localStorage.setItem('beatshift.loop.street.0',JSON.stringify([0,1,2,-1,1,0,3,-1])))
  await page.tap('#jam')
  await page.tap('#record')
  const [jam]=await Promise.all([page.waitForEvent('download',{timeout:7000}),page.tap('#export')])
  const file='/tmp/'+jam.suggestedFilename()
  await jam.saveAs(file)
  const data=unzipSync(readFileSync(file))
  const motion=JSON.parse(new TextDecoder().decode(data['motion.json']))
  assert.equal(motion.kind,'street')
  assert.deepEqual(motion.markers.map(m=>m.name),['Popping','Wave','Sweep','Wave','Popping','Headspin'])
  assert.equal(motion.frames.length,240)
  assert.ok(motion.frames.slice(185,230).some(f=>Math.abs(f.Hips[6])<.12))
  assert.equal(data['loop.wav'].length,768044)
  console.log('Street animation and 48 kHz audio pass',file)
  assert.deepEqual(errors,[])
  console.log('PASS · offline GLB/WAV export, 3 tempos')
}finally{await browser.close()}
