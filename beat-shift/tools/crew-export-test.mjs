// node tools/crew-export-test.mjs [--blender] after building BeatShift.html.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,mkdtempSync,readFileSync,readdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {unzipSync} from 'fflate'
import {chromium} from 'playwright-core'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {keys,rigFrom} from '../src/dance.js'
import {roster} from '../src/crew.js'

const output=mkdtempSync('/tmp/beatshift-crew-')
const lanes=[0,1,2,-1,1,0,3,-1]
const parse=bytes=>new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')

// Check actual attachments at each pivot, not just the hero ID in the ZIP.
function parts(scene){
  const rig=rigFrom(scene),result=[]
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return
    let joint=mesh.parent
    while(joint&&!keys.includes(joint.name))joint=joint.parent
    assert.ok(joint&&rig[joint.name]===joint)
    const hash=createHash('sha256').update(mesh.geometry.attributes.position.array)
    if(mesh.geometry.index)hash.update(mesh.geometry.index.array)
    result.push([joint.name,mesh.material.name,hash.digest('hex')])
  })
  assert.equal(new Set(result.map(p=>p[0])).size,keys.length)
  return result.sort()
}

function importToBlender(zip,materials){
  const command=resolve('把八拍导入Blender.command')
  const previous=new Set(readdirSync(output))
  execFileSync(command,[zip,'--no-open'],{stdio:'inherit'})
  const folders=readdirSync(output).filter(name=>!previous.has(name)&&name.startsWith('BeatShift-'))
  assert.equal(folders.length,1)
  const blend=join(output,folders[0],'BeatShift.blend')
  const app='/Applications/Blender.app/Contents/MacOS/Blender'
  const check=`
import bpy, json, sys
from pathlib import Path
scene = bpy.context.scene
motion = json.loads(Path(bpy.data.filepath).with_name('motion.json').read_text())
assert scene.frame_end == len(motion['frames'])
assert scene.render.fps == motion['fps']
assert len(scene.timeline_markers) == len(motion['markers'])
assert any(sound.packed_file for sound in bpy.data.sounds)
assert set(json.loads(sys.argv[-1])) <= set(bpy.data.materials.keys())
for i in [1, 80, 205, scene.frame_end]:
    scene.frame_set(i)
    for name, values in motion['frames'][i-1].items():
        obj = bpy.data.objects[name]
        assert obj.animation_data.action
        x,y,z,qx,qy,qz,qw = values
        assert max(abs(a-b) for a,b in zip(obj.location,(x,-z,y))) < 1e-5
        assert abs(sum(a*b for a,b in zip(obj.rotation_quaternion,(qw,qx,-qz,qy)))) > .99999
`
  execFileSync(existsSync(app)?app:'blender',['--factory-startup','-b',blend,'--python-exit-code','1','--python-expr',check,'--',JSON.stringify(materials)],{stdio:'inherit'})
}

const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
const errors=[],exports=[]
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(pathToFileURL(resolve('BeatShift.html')).href)
  await page.locator('#loading.done').waitFor({state:'attached',timeout:15000})
  await page.tap('#disciplines button[data-kind=street]')
  await page.evaluate(loop=>localStorage.setItem('beatshift.loop.street.0',JSON.stringify(loop)),lanes)
  for(const hero of [1,2,3]){
    const {file,name,code}=roster[hero]
    await page.tap('#heroButton')
    await page.tap(`.crewCards [data-id="${hero}"]`)
    assert.equal(await page.textContent('#heroButton b'),name)
    await page.tap('#jam')
    const [download]=await Promise.all([page.waitForEvent('download',{timeout:12000}),page.tap('#export')])
    const zip=join(output,code+'.zip')
    await download.saveAs(zip)
    const data=unzipSync(readFileSync(zip))
    const motion=JSON.parse(new TextDecoder().decode(data['motion.json']))
    assert.equal(motion.hero,hero)
    assert.equal(motion.kind,'street')
    assert.deepEqual(motion.lanes,lanes)
    assert.equal(motion.frames.length,240)
    assert.equal(data['loop.wav'].length,768044)
    assert.ok(data['loop.wav'].subarray(44).some(Boolean))
    const gltf=await parse(data['Dancer.glb'])
    const source=await parse(readFileSync('public/'+file+'.glb'))
    const expected=parts(source.scene)
    assert.deepEqual(parts(gltf.scene),expected)
    const [clip]=gltf.animations
    assert.equal(clip.tracks.length,keys.length+1)
    assert.equal(clip.duration,motion.frames.length/motion.fps)
    exports.push([zip,[...new Set(expected.map(p=>p[1]))]])
    console.log('PASS',code,hero,zip)
    await page.tap('#jamExit')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
if(process.argv.includes('--blender')){
  for(const [zip,materials] of exports)importToBlender(zip,materials)
  console.log('PASS · Blender imports with matching materials, animation and packed audio')
}
