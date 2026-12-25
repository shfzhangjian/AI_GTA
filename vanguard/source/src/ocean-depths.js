import * as T from 'three'
import {coastDistance,coastZ,mapRandom,HALF_H,HALF_W} from './maps.js'

const v=new T.Vector3(),s=new T.Object3D(),tint=new T.Color()
const ceiling=2*Math.PI

function kelp(){
  const position=[],color=[],index=[],rng=mapRandom(716)
  for(let j=0;j<8;j++){
    const angle=j*2.4,w=.065+rng()*.073,h=.58+.87*rng()
    for(let k=0;k<=5;k++){
      const t=k/5
      const d=.19+.46*t*t+.1*Math.sin(t*4.8)
      const a=angle+.79*Math.sin(t*3.61)
      const l=w*(.24+Math.sin(t*2.92))
      const x=d*Math.sin(angle),z=d*Math.cos(angle)
      const offset=position.length/3
      for(const side of [-1,1]){
        position.push(x+side*l*Math.cos(a),h*t-.06,z-side*l*Math.sin(a))
        color.push(.009+t*.087,.039+t*.295,.052+t*.128)
      }
      if(k>0)index.push(offset-2,offset-1,offset,offset,offset-1,offset+1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const time=mat.userData.tide={value:0}
  mat.onBeforeCompile=shader=>{
    shader.uniforms.surge=time
    shader.vertexShader='uniform float surge;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
        float phase=surge*1.61+instanceMatrix[3].x*.47+position.y*.93;
        transformed.x+=position.y*position.y*(.13+.17*sin(phase));
        transformed.z+=position.y*position.y*.094*cos(phase*1.22);
      `)
  }
  const blades=new T.InstancedMesh(geo,mat,520)
  blades.name='Swaying kelp'
  blades.frustumCulled=false
  return blades
}

// The seabed is rendered only below the waterline. Rocks are clustered behind
// larger ones, rather than distributed evenly across navigation lanes.
export class Depths{
  constructor(parent){
    this.root=new T.Group()
    this.root.visible=false
    parent.add(this.root)
    const rocks=this.rocks=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),
      new T.MeshLambertMaterial({flatShading:true}),1360)
    rocks.frustumCulled=false
    rocks.name='Submerged outcrops'
    this.weeds=kelp()
    this.root.add(rocks,this.weeds)
    const sky=this.sky=new T.Mesh(new T.SphereGeometry(307,24,18),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      vertexShader:`varying vec3 facing;
      void main(){facing=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 facing;
      void main(){
        gl_FragColor=vec4(mix(vec3(.002,.026,.064),vec3(.016,.22,.26),.48+.49*normalize(facing).y),1.);
        #include <colorspace_fragment>
      }`
    }))
    sky.name='Abyss'
    this.root.add(sky)
    const shafts=this.shafts=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
      uniforms:{time:{value:0}},
      vertexShader:`varying vec2 q;varying float depth,seed;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        p.x-=p.y*.41;
        p.z+=p.y*.27;
        q=uv;
        vec4 mv=modelViewMatrix*p;
        depth=-mv.z;
        seed=instanceMatrix[3].x;
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader:`varying vec2 q;varying float depth,seed;uniform float time;
      void main(){
        float bands=.68+.21*sin(17.*q.x+seed+time)+.11*sin(56.*q.x-seed-.8*time);
        float fade=smoothstep(.4,3.,depth)*(1.-smoothstep(10.,25.,depth));
        float alpha=.115*bands*sin(q.x*3.141593)*q.y*q.y*fade;
        gl_FragColor=vec4(.151,.615,.661,alpha);
        #include <colorspace_fragment>
      }`
    }),110)
    shafts.frustumCulled=false
    shafts.name='Submarine sunbeams'
    this.root.add(shafts)
  }
  reset(map){
    this.root.visible=false
    if(!map.geo&&!Number.isFinite(coastZ(map,0)))return
    this.map=map
    this.cell=null
  }
  populate(cam){
    // One small, anchored cloud of deterministic seabed patches follows the
    // submarine. No per-kilometre instance buffers or full-map scans.
    const cx=Math.round(cam.position.x/14),cz=Math.round(cam.position.z/14)
    const cell=cx*10000+cz
    if(this.cell===cell)return
    this.cell=cell
    const rocks=this.rocks
    rocks.count=this.weeds.count=0
    for(let i=cx-6;i<=cx+6;i++)for(let j=cz-6;j<=cz+6;j++){
      const seed=i*73856093+j*19349663
      const x=(i+.4*Math.sin(seed))*14,z=(j+.43*Math.cos(seed))*14
      if(this.map.geo?coastDistance(this.map,x,z)<54:z<coastZ(this.map,x)+54)continue
      const rng=mapRandom(seed)
      for(let k=0;k<8;k++){
        const px=x+(rng()-.5)*6,pz=z+(rng()-.5)*6
        const scale=1.15+rng()**2*3.67
        const depth=-40.16
        s.position.set(px,depth,pz)
        s.scale.set(scale*(.7+rng()),scale*(.63+rng()*.36),scale)
        s.rotation.set(rng(),rng()*ceiling,rng()*.6)
        s.updateMatrix()
        rocks.setMatrixAt(rocks.count,s.matrix)
        rocks.setColorAt(rocks.count++,tint.setRGB(.031+rng()*.04,.146*rng()+.062,.162*rng()+.052))
        if(k<3){
          s.rotation.set(0,rng()*ceiling,0)
          s.scale.set(1.41,2.36+2.56*rng(),1.41)
          s.position.x+=scale*.85
          s.position.z+=.46
          s.updateMatrix()
          this.weeds.setMatrixAt(this.weeds.count++,s.matrix)
        }
      }
    }
    this.weeds.instanceMatrix.needsUpdate=true
    rocks.instanceMatrix.needsUpdate=true
    if(rocks.instanceColor)rocks.instanceColor.needsUpdate=true
  }
  update(cam,time,spray,on){
    this.root.visible=on
    if(!on)return
    this.populate(cam)
    this.sky.position.copy(cam.position)
    this.weeds.material.userData.tide.value=time
    const rays=this.shafts
    const {x,z}=cam.position
    const rand=mapRandom(712339)
    for(let i=0;i<rays.count;i++){
      const px=(rand()*48-x%48+72)%48-24+x
      const pz=(rand()*48-z%48+72)%48-24+z
      s.position.set(px+.36*Math.sin(time*.7+i),-20,pz)
      s.rotation.set(0,i*.65,0)
      s.scale.set(2+rand()*6.2,39.6,1)
      s.updateMatrix()
      rays.setMatrixAt(i,s.matrix)
    }
    rays.instanceMatrix.needsUpdate=true
    rays.material.uniforms.time.value=time
    for(let i=0;i<425;i++){
      v.set(x+(rand()*20-x%20+30+.14*Math.sin(i+time))%20-10,
        cam.position.y-8+(rand()*16+time*(.12+rand()*.17))%16,
        z+(rand()*20-z%20+30)%20-10)
      const size=.009+.031*rand()
      spray.mist(v.x,v.y,v.z,size,size,0,0xa3edff,.19+.36*rand(),1)
    }
  }
}
