import * as T from 'three'
import {heroes,cast} from './roster.js'
import profiles from '../art/roster.json' with {type:'json'}
import {createAthlete,pose,dress} from './athlete.js'

export function createLineup(model,renderer,players,options){
 let current=''
 const cache=new Map()
 function kit(style,hero=options.hero,ids=cast(hero,options.mate,options.rivals),wardrobe=options.wardrobe){
  const partnerStyle=wardrobe?.[ids[1]]??heroes[ids[1]].kit
  const key=[...ids,style,partnerStyle].join(':')
  if(current===key)return
  current=key
  const main=profiles[hero].kits[style]
  const opponents=[['#fa4340','#711930','#ffeb41'],['#164ede','#082271','#48edff'],
   ['#fd4b64','#832051','#ffdd5a'],['#ff9220','#80312a','#ffed66']]
  const rival=opponents[hero%opponents.length]
  ids.forEach((id,i)=>{
   dress(players[i].g,i===1?partnerStyle:i?heroes[id].kit:style,id,i,i===0?null:i===1?main:rival)
  })
 }
 // Render transparent player portraits with the very same GLB and uniforms.
 // The small target is disposed after reading and the portraits are cached.
 function portrait(id,style){
  const key=id+':'+style
  if(cache.has(key))return cache.get(key)
  const scene=new T.Scene(),actor=createAthlete(model,style,id)
  const camera=new T.OrthographicCamera(-.384,.384,.365,-.365,.01,10)
  camera.position.set(0,1.75,2.6);camera.lookAt(0,1.68,0)
  const sun=new T.DirectionalLight(0xfff6eb,2.27),rim=new T.DirectionalLight(0xd0f8ff,2.5)
  sun.position.set(-2,4,4);rim.position.set(2,2,-2)
  scene.add(actor,new T.HemisphereLight(0xfffaff,0xffe4d2,1.72),sun,rim)
  pose(actor,{action:'idle',time:id*.61,look:0})
  actor.rotation.y=-.27
  const size=240
  const rt=new T.WebGLRenderTarget(size,size,{samples:4})
  rt.texture.colorSpace=T.SRGBColorSpace
  const pixels=new Uint8Array(size*size*4)
  const oldAlpha=renderer.getClearAlpha()
  renderer.setClearAlpha(0);renderer.setRenderTarget(rt)
  renderer.render(scene,camera)
  renderer.readRenderTargetPixels(rt,0,0,size,size,pixels)
  renderer.setRenderTarget(null);renderer.setClearAlpha(oldAlpha);rt.dispose()
  actor.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.dispose()})
  const c=document.createElement('canvas');c.width=c.height=size
  const ctx=c.getContext('2d'),im=ctx.createImageData(size,size)
  for(let y=0;y<size;y++)im.data.set(pixels.subarray(y*size*4,(y+1)*size*4),(size-1-y)*size*4)
  ctx.putImageData(im,0,0)
  const url=c.toDataURL()
  cache.set(key,url)
  return url
 }
 return {kit,portrait}
}
