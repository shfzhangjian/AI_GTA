import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The middle leg follows the eastbound avenue between the high rises.
// Positions are world coordinates and never move with the visual pulses.
const route=[
  [-345,30,24],[-309,54,-142],[-160,78,-160],
  [0,105,-160],[153,131,-173],[180,146,-327]
]
const TAU=Math.PI*2, radius=12.6
const vec=(...xyz)=>new T.Vector3(...xyz)
function band(inner,outer,n,fraction,segments){
  const pieces=[]
  for(let i=0;i<n;i++){
    const start=TAU*(i+(1-fraction)*.5)/n
    pieces.push(new T.RingGeometry(inner,outer,segments,1,start,TAU*fraction/n))
  }
  return mergeGeometries(pieces)
}
function layer(parent,geometry,r,g,b,opacity=1){
  const mat=new T.MeshBasicMaterial({
    color:new T.Color(r,g,b),side:T.DoubleSide,forceSinglePass:true,
    transparent:opacity<1,opacity,depthWrite:opacity>=1,fog:false
  })
  const m=new T.Mesh(geometry,mat)
  parent.add(m)
  return m
}

export class Skyway{
  constructor(scene){
    this.points=route.map(xyz=>vec(...xyz))
    this.axes=this.points.map((p,i)=>{
      const a=this.points[i-1]||vec(-345,0,125)
      const b=this.points[i+1]||vec(180,0,-345)
      const inward=p.clone().sub(a).setY(0).normalize()
      return inward.add(b.clone().sub(p).setY(0).normalize()).normalize()
    })
    this.group=new T.Group()
    this.group.name='Skyway'
    scene.add(this.group)
    this.active=new T.Group()
    this.group.add(this.active)
    const r=radius
    layer(this.active,new T.TorusGeometry(r,.41,10,104),3.9,1.53,.033)
    layer(this.active,band(r-.91,r-.69,4,.81,24),3.7,2.67,.89)
    this.ticks=layer(this.active,band(r+.88,r+1.36,40,.67,4),2.8,1.35,.09)
    this.glow=layer(this.active,band(r-1.5,r+1.9,1,1,108),2.7,.83,.015,.19)
    // Four inset approach marks point to the opening in either direction.
    const marks=[]
    for(let n=0;n<4;n++)for(let s of [-1,1]){
      const mark=new T.PlaneGeometry(.53,1.98)
      mark.rotateZ(-s*.74)
      mark.translate(10.82,s*.58,0)
      mark.rotateZ(n*Math.PI*.5)
      marks.push(mark)
    }
    layer(this.active,mergeGeometries(marks),4,2.7,.61)
    // Dim dashed preview gives the next turn without showing all six gates.
    this.preview=layer(this.group,band(r-.32,r+.32,22,.72,6),2.3,1.11,.07,.46)
    this.pulse=layer(this.group,band(r-.52,r+.52,12,.93,9),2.1,3.4,1.3,.86)
    this.diff=vec()
    this.reset()
  }
  reset(){
    this.count=0
    this.group.visible=false
    this.pulse.visible=false
    this.fade=0
    this.lastTime=0
    this.place()
  }
  get goal(){return this.points[this.count]||null}
  place(){
    const move=(obj,index)=>{
      obj.visible=index<this.points.length
      if(!obj.visible)return
      obj.position.copy(this.points[index])
      obj.quaternion.setFromUnitVectors(vec(0,0,1),this.axes[index])
    }
    move(this.active,this.count)
    move(this.preview,this.count+1)
  }
  update(g,dt){
    if(g.time<this.lastTime)this.reset()
    this.lastTime=g.time
    this.group.visible=g.air&&(!!this.goal||this.fade>0)
    if(!this.group.visible)return
    if(this.fade>0){
      this.fade=Math.max(0,this.fade-dt/.55)
      this.pulse.visible=this.fade>0
      this.pulse.scale.setScalar(1+(1-this.fade**2)*.69)
      this.pulse.material.opacity=.89*this.fade
    }
    if(!this.goal)return
    this.ticks.rotation.z=g.time*.096
    this.glow.material.opacity=.15+.041*Math.sin(g.time*2.6)
    // A shallow slab accepts slow hovering and oblique approaches. Use the
    // fuselage's central position, so rotor tips never invalidate a pass.
    const d=this.diff.subVectors(g.p,this.goal)
    const ahead=d.dot(this.axes[this.count])
    if(Math.abs(ahead)>4.25||d.lengthSq()-ahead*ahead>radius*radius)return
    this.pulse.position.copy(this.active.position)
    this.pulse.quaternion.copy(this.active.quaternion)
    this.pulse.visible=true
    this.pulse.scale.setScalar(1)
    this.pulse.material.opacity=.89
    this.fade=1
    this.count++
    this.place()
    g.audio.event(this.goal?'checkpoint':'win')
    g.toast(this.goal?'穿环成功　'+this.count+' / 6　·　下一环高度 '+this.goal.y+' 米':'空中挑战完成　·　六环全通',this.goal?2:4)
  }
}
