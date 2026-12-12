import * as T from 'three'
const V=T.Vector3
export class Effects{
  constructor(scene){
    this.scene=scene
    this.bits=[]
    this.pool=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({toneMapped:false}),650)
    this.pool.count=0;this.pool.frustumCulled=false
    scene.add(this.pool)
    this.o=new T.Object3D()
    this.col=new T.Color()
    this.waves=[]
    this.geo=new T.RingGeometry(.94,1,64)
    this.disc=new T.CircleGeometry(1,64)
  }
  add(p,v,size,color,duration=.4,gravity=16){
    if(this.bits.length<520)this.bits.push({p:p.clone(),v,size,color,duration,life:duration,gravity})
  }
  spray(p,color,n=10,force=6,size=.22){
    for(let i=0;i<n;i++){
      let velocity=new V(Math.random()-.5,Math.random()-.23,Math.random()-.5).multiplyScalar(force*1.8)
      this.add(p,velocity,(.36+Math.random())*size,i%4===0?0xfff6cf:color,.15+Math.random()*.53)
    }
  }
  explode(p,big){
    const k=big?1.6:1
    this.spray(p,0xff5716,22,9*k,.49*k)
    this.spray(p,0xffb218,21,7*k,.46*k)
    this.spray(p,0x293e53,16,10*k,.32*k)
    for(let i=0;i<13;i++){
      const v=new V(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(5*k)
      this.add(p,v,(Math.random()+.5)*k,0x4a5769,.48+Math.random()*.5,0)
    }
    this.wave(p,0xff8916,k*5,.35)
  }
  beam(a,b,color){
    const p=a.clone().lerp(b,.5)
    this.bits.push({p,color,len:a.distanceTo(b),look:b.clone(),duration:.085,life:.085,size:.135})
    this.spray(a,0x4affff,4,4,.15)
  }
  wave(p,color,radius,duration,alert=false){
    let ring=new T.Mesh(this.geo,new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,depthWrite:false}))
    ring.rotation.x=-Math.PI/2
    ring.position.copy(p)
    let area
    if(alert){
      area=new T.Mesh(this.disc,new T.MeshBasicMaterial({color:0xff0033,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.26}))
      area.rotation.x=-Math.PI/2;area.position.copy(p);area.position.y-=.025;area.scale.setScalar(radius)
      this.scene.add(area)
    }
    ring.scale.setScalar(.001)
    this.scene.add(ring)
    this.waves.push({ring,area,radius,duration,life:duration})
  }
  update(dt,bullets){
    let count=0,o=this.o
    const instance=(c)=>{
      o.updateMatrix()
      this.pool.setMatrixAt(count,o.matrix)
      this.pool.setColorAt(count++,this.col.set(c))
    }
    for(let i=this.bits.length-1;i>=0;i--){
      const b=this.bits[i]
      if((b.life-=dt)<=0){this.bits.splice(i,1);continue}
      const k=b.life/b.duration
      if(b.look){
        o.position.copy(b.p);o.lookAt(b.look)
        o.scale.set(b.size*k*2,b.size*k*2,b.len);instance(b.color)
        o.scale.set(b.size*k,b.size*k,b.len+.1);instance(0xeeffff)
      }else{
        b.v.y-=b.gravity*dt;b.p.addScaledVector(b.v,dt)
        if(b.p.y<.08&&b.v.y<0){b.v.y*=-.3;b.p.y=.08}
        o.position.copy(b.p);o.rotation.set(b.life*7,b.life*9,b.life*5);o.scale.setScalar(b.size*Math.sqrt(k))
        instance(b.color)
      }
    }
    for(const b of bullets){
      if(count>646)break
      o.position.copy(b.p)
      o.lookAt(b.p.clone().add(b.v))
      const d=b.r
      o.scale.set(d*1.45,d*1.45,d*5);instance(0xff0055)
      o.position.addScaledVector(b.v,.028)
      o.scale.set(1.8*d,1.8*d,d*2.2);instance(0xffcd62)
    }
    this.pool.count=count
    this.pool.instanceMatrix.needsUpdate=true
    if(this.pool.instanceColor)this.pool.instanceColor.needsUpdate=true
    for(let i=this.waves.length-1;i>=0;i--){
      const a=this.waves[i],p=1-(a.life-=dt)/a.duration
      if(p>=1){
        for(let s of [a.area,a.ring])if(s){s.removeFromParent();s.material.dispose()}
        this.waves.splice(i,1)
      }else{
        a.ring.scale.setScalar(a.radius*(a.area?p:1-(1-p)**2))
        a.ring.material.opacity=a.area?1:1-p
        if(a.area)a.area.material.opacity=.2+.24*p+.07*Math.cos(36*p)
      }
    }
  }
  dispose(){this.pool.dispose();this.geo.dispose();this.disc.dispose()}
}
