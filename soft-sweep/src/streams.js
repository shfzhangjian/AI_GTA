import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {TAU} from './soil.js';
import {Mist} from './mist.js';

const surface=(color,roughness=.34,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
export function buildSprayer(name){
  const jet=name==='jet',g=new T.Group();
  const body=surface(jet?0x195755:0xf4ede1),ink=surface(0x202d2e,.64),accent=surface(jet?0xe5ad5d:0xdf9475),silver=surface(0xc2c7c4,.23,.84);
  function add(geo,mat,y,x=0,z=0){
    const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);g.add(obj);return obj;
  }
  const rod=(a,b,r,k,m)=>add(new T.CylinderGeometry(k,r,b-a,48),m,(a+b)/2);
  const box=(w,h,d,r,m,y,x=0,z=0)=>add(new RoundedBoxGeometry(w,h,d,3,r),m,y,x,z);
  const band=(y,r,m)=>add(new T.TorusGeometry(r,.28,8,56),m,y).rotation.x=Math.PI/2;
  const len=jet?36:14;
  rod(-.22,2,jet?2.3:3.9,jet?2.3:4.2,accent);rod(-.27,.1,jet?.93:2.4,1,ink);
  rod(1.65,8,3.2,4.1,ink);band(3,3.4,accent);band(6.1,3.95,silver);
  rod(7,len+3,jet?2.4:4,jet?2.45:5,silver);
  rod(len-3,len+4,4.1,5.35,ink);
  for(let i=0;i<7;i++)band(len-2.4+i*.86,4.23+i*.136,ink);
  box(13,32,14,4,body,len+18);
  box(13.16,19,4.6,1.94,ink,len+21,0,-2.1);
  for(let side of [-1,1]){
    for(let i=0;i<3;i++)box(.46,1.04,5,.2,accent,len+8+i*2,6.51*side,1).rotation.x=-.34;
    for(let i of [17,30])add(new T.CylinderGeometry(1.12,1.12,.5,14),silver,len+i,6.32*side,3.2).rotation.z=Math.PI/2;
  }
  box(10,13,26,3.8,body,len+27,0,14).rotation.x=-.18;
  const trigger=box(6,3.6,15,1.4,accent,len+17,0,11.6);g.userData.trigger=trigger;
  if(jet){
    box(10.6,11.4,16,3.2,ink,len+29,0,21.6).rotation.x=-.18;
    for(let i=0;i<5;i++)box(10.96,10.8,.61,.28,ink,len+28.4+i*.42,0,16+2.2*i).rotation.x=-.18;
    box(4.6,19,2.3,1.1,body,len+14,0,23);
    box(4.6,2.9,19,1.4,body,len+5.84,0,14);
    add(new T.CylinderGeometry(3.5,3.6,5,28),silver,len+30,0,31.2).rotation.x=Math.PI/2;
    const tube=new T.CatmullRomCurve3([new T.Vector3(0,len+30,33),new T.Vector3(0,len+33,39),new T.Vector3(2,len+43,46),new T.Vector3(7,len+62,53),new T.Vector3(7,len+125,62)]);
    add(new T.TubeGeometry(tube,42,2.65,14,false),ink,0);
  }else{
    const lathe=(mat,pts)=>add(new T.LatheGeometry(pts.map(([r,h])=>new T.Vector2(r,h)),64).rotateX(Math.PI/2),mat,len+27);
    lathe(ink,[[0,12],[7.8,12],[8.4,13],[8.4,17.6],[7.4,18],[0,18]]);
    const bottle=surface(0xefd7b8,.29);bottle.transparent=true;bottle.opacity=.48;bottle.depthWrite=false;
    lathe(bottle,[[6,17],[6.8,20],[12.5,24],[14,26],[14.32,30],[14,51],[13.6,54],[12,55],[0,55]]).renderOrder=6;
    lathe(accent,[[0,33],[13.69,33],[13.6,52],[12,54],[0,54]]);
    lathe(body,[[0,30],[13.5,30.36],[13.5,33],[0,33]]);
    for(let i=0;i<25;i++){
      const a=i*2.397,r=10+2.2*Math.cos(a*4);
      add(new T.SphereGeometry(.72+.66*Math.cos(a*3),12,8),body,len+27+r*Math.cos(a),r*Math.sin(a),29+2*Math.sin(a*7));
    }
    for(let i=0;i<4;i++)add(new T.TorusGeometry(14.13,.21,8,54),body,len+27,0,39+i*3);
  }
  return g;
}

const obj=new T.Object3D();
export class Streams{
  constructor(scene){
    this.mist=new Mist(scene);
    this.streams=[];this.carry=0;
    const m=this.froth=new T.InstancedMesh(new T.SphereGeometry(1,8,5),surface(0xecefed,.41),650);
    m.frustumCulled=false;m.visible=false;m.count=0;m.renderOrder=7;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);
  }
  emit(hand,s,p,dt){
    this.mist.emit(hand,s,p,dt);
  }
  finish(hand,s,p,dt,enabled){
    const water=this.mist.finish(hand,s,p,dt,enabled);
    const {froth,streams}=this;
    const redraw=froth.count>0;
    froth.count=0;
    if(this.soil!==s.soil||s.done){
      streams.length=this.carry=0;
      this.soil=s.soil;
    }
    const spawn=enabled&&p.active&&p.tool==='foam'&&!s.done;
    const rnd=Math.random,size=p.range;
    if(spawn){
      this.carry+=685*dt;
      for(;this.carry>=1;this.carry--){
        const a=rnd()*TAU,l=Math.sqrt(rnd()),u=Math.cos(a)*l*21*size,v=Math.sin(a)*l*19*size;
        const x=p.x+u*hand.right.x+v*hand.forward.x,z=p.z+u*hand.right.z+v*hand.forward.z;
        if(Math.abs(x)>=s.width/2||Math.abs(z)>=s.depth/2)continue;
        streams.push({start:hand.tip.clone(),end:new T.Vector3(x,s.floorAt(x,z)+.2,z),
          t:-dt*rnd(),life:.074+rnd()*.055,r:(.33+rnd()**2*1.35)*size});
      }
    }
    for(let i=streams.length-1;i>=0;i--){
      const a=streams[i],t=(a.t+=dt)/a.life;
      if(t>=1){
        hand.runoff?.lather(s,a.end.x,a.end.z,a.r);
        streams[i]=streams.at(-1);streams.pop();continue;
      }
      obj.position.lerpVectors(a.start,a.end,t);obj.position.y+=t*(1-t)*4;
      obj.scale.set(a.r,a.r*1.48,a.r);
      obj.updateMatrix();froth.setMatrixAt(froth.count++,obj.matrix);
    }
    froth.visible=!!froth.count;
    if(froth.count)froth.instanceMatrix.needsUpdate=true;
    return water||spawn||redraw||!!streams.length;
  }
}
