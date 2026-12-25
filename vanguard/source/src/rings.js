import * as T from 'three'
import {DEFS} from './sim.js'

// Ground-space rings respect hull, terrain and building depth. The line stays
// the same width on screen when the commander zooms in on a platoon.
export function selectionRings(scene){
  const base=new T.RingGeometry(.5,1,80)
  const g=new T.InstancedBufferGeometry().copy(base)
  const data=new T.InstancedBufferAttribute(new Float32Array(256*4),4)
  const dimensions=new T.InstancedBufferAttribute(new Float32Array(256*2),2)
  g.setAttribute('details',data)
  g.setAttribute('band',dimensions)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{scale:{value:1}},
    vertexShader:`attribute vec4 details; attribute vec2 band;
      uniform float scale; varying float edge; varying float team;
      void main(){
        edge=length(position.xy)*2.-1.;
        team=details.w;
        vec2 p=normalize(position.xy)*(band.x+(edge-.5)*band.y*scale);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(details.xyz+vec3(p.x,0.,p.y),1.);
      }`,
    fragmentShader:`varying float edge; varying float team;
      void main(){
        vec3 c=team>1.5?vec3(1.,.35,.23):team>.5?vec3(.95,1.,1.):vec3(.37,.95,1.);
        float v=smoothstep(.04,.28,min(edge,1.-edge));
        gl_FragColor=vec4(mix(vec3(.08,.17,.21),c,v),.48+.47*v);
      }`
  })
  const mesh=new T.Mesh(g,material)
  mesh.renderOrder=2
  mesh.frustumCulled=false
  scene.add(mesh)
  return (world,ids,hover,live,cinema)=>{
    let count=0
    if(!cinema&&!world.view.fps){
      const selected=new Set(ids)
      for(const {root,e} of world.units.values()){
        const own=world.team===e.team,hovered=e.id===hover
        if(e.naval&&e.kind!=='boat')continue
        if(!hovered&&(!selected.has(e.id)||e.kind==='hq'&&!live))continue
        const p=root.position
        data.setXYZW(count,p.x,e.kind==='boat'?-.085:p.y+.055,p.z,own?selected.has(e.id)?0:1:2)
        dimensions.setXY(count++,DEFS[e.kind].r*root.scale.x*1.17+3/world.ppm,world.classic?2.8:3.8)
      }
    }
    g.instanceCount=count
    material.uniforms.scale.value=1/world.ppm
    dimensions.needsUpdate=data.needsUpdate=true
  }
}
