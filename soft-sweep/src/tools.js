import {BrushWater} from './brush-water.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {clamp} from './soil.js';
import {Bristles, finishHandle} from './bristles.js';
import {Cloth} from './cloth.js';
import {Squeegee} from './squeegee.js';
import {buildSprayer,Streams} from './streams.js';

export const tools=['air','vacuum','brush','spray','jet','foam','squeegee','cloth'];
const Y=new T.Vector3(0,1,0);
const matte=(color,roughness=.36,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
function build(name){
  const group=new T.Group(),mint=matte(0x93c4ad),ivory=matte(0xfff6e4),teal=matte(0x36695e),
    dark=matte(0x29322e),black=matte(0x100f0d),silver=matte(0xe0dcd5,.25,.8),blue=matte(0x73bbdf),amber=matte(0xff9752);
  const clear=new T.MeshStandardMaterial({color:0x82b7bf,transparent:true,opacity:.24,roughness:.14,metalness:.33,side:T.DoubleSide,depthWrite:false});
  const part=(geo,mat,y=0,x=0,z=0)=>{
    const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);group.add(obj);return obj;
  };
  const wall=(start,end,r1,r2,mat,open=false)=>part(new T.CylinderGeometry(r2,r1,end-start,48,1,open),mat,(start+end)/2);
  const ring=(y,r,t,mat)=>{const m=part(new T.TorusGeometry(r,t,8,48),mat,y);m.rotation.x=Math.PI*.5;return m};
  const round=(w,h,d,r,mat,y,x,z)=>part(new RoundedBoxGeometry(w,h,d,3,r),mat,y,x,z);
  switch(name){
    case 'jet':case 'foam':return buildSprayer(name);
    case 'air':{
      wall(0,13,7.4,7,ivory,true);ring(0,7.4,.61,ivory);wall(.35,10,6.9,6.5,dark,true);
      wall(9,10,6.7,6.7,black);
      wall(12,28,7.3,11.6,mint);ring(13,7.4,.4,silver);wall(28,46,11.6,11.6,mint);
      for(let j=0;j<4;j++)ring(42+j*1.2,11.56,.21,teal);
      wall(46,50,11.54,9.6,mint);wall(50,51,9.5,9.1,dark);ring(50,9.4,.6,mint);
      for(let j=1;j<=6;j++)ring(51,1.38*j,.33,mint);
      const h=round(12,12,38,5,mint,33,0,21);h.rotation.x=.12;
      round(8,6,5,2,amber,27,0,16);round(11,11,4,2,ivory,31,0,39);
      break;
    }
    case 'vacuum':{
      // Open sleeve. The bore stays clear, so grains travel visibly beyond the lip.
      wall(0,4,5.8,6,dark,true);ring(0,5.75,.56,dark);
      wall(.2,3.8,5.1,5.36,black,true);ring(4,6,.4,silver);
      wall(4,31,6.1,9.6,clear,true);
      wall(31,47,9.6,11.35,clear,true);
      ring(31,9.55,.36,silver);ring(47,11.37,.52,teal);
      wall(38,47,4,8.6,silver);
      for(let i=0;i<6;i++)ring(39+i*1.24,4.6+i*.59,.2,dark);
      wall(47,74,11.5,10.9,ivory);wall(74,77,10.9,9,teal);
      round(5,10,4,1.8,teal,58,10,0);
      for(let i=0;i<5;i++)ring(66+i*1.3,11.08,.21,dark);
      break;
    }
    case 'brush':{
      // Filaments have their own deformable mesh. The ferrule is rigid.
      round(23.4,1.2,8.36,.48,dark,14.24,0,0);
      round(24,12,9,1.2,silver,20,0,0);
      for(let i=0;i<2;i++)round(24.4,1,9.4,.45,silver,16+i*2,0,0);
      const wood=matte(0xc38245,.41);
      finishHandle(wood,silver);
      round(23,11,8.7,3,wood,28,0,0);
      round(13,38,8,4,wood,46,0,0);
      for(let x of [-7,7])part(new T.SphereGeometry(1,14,10),silver,22,x,4.16).scale.set(1,1,.72);
      break;
    }
    case 'spray':{
      const trim=matte(0x377795,.24,.32),seal=matte(0x245568,.48);
      wall(0,5,4.15,4.65,blue);ring(.03,2,.46,ivory);wall(-.05,.25,.92,.92,dark);
      ring(4.4,4.59,.21,trim);
      for(let i=0;i<21;i++)round(.36,3.38,.49,.15,blue,2.32,4.43*Math.sin(i*.2992),4.43*Math.cos(i*.2992));
      round(10.9,26.9,10.9,3.5,ivory,17.9,0,0);
      round(11.07,18.5,1.58,.73,blue,19.5,0,-1.3);
      round(10.92,10.7,11.5,2.4,blue,23.45,0,7.24);
      part(new T.CylinderGeometry(1.5,1.5,11.15,18),trim,13.3,0,3.74).rotation.z=Math.PI/2;
      const trigger=new T.Group();
      trigger.position.set(0,13.3,3.74);group.add(trigger);group.userData.trigger=trigger;
      const lever=new T.Mesh(new RoundedBoxGeometry(4.5,4.65,16,4,1.76),blue);
      lever.position.set(0,-.44,7);trigger.add(lever);
      for(let i=0;i<5;i++){
        const bar=new T.Mesh(new RoundedBoxGeometry(3.43,.57,.62,2,.28),trim);
        bar.position.set(0,-2.7,6.3+i*1.48);trigger.add(bar);
      }
      const shape=(m,profile)=>{
        const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),72);
        return part(g.rotateX(Math.PI/2),m,23.5);
      };
      shape(trim,[[0,11],[6.12,11],[6.5,11.4],[6.5,13],[6.27,13.45],[0,13.45]]);
      shape(ivory,[[0,13.2],[7.26,13.2],[7.7,13.6],[7.7,19.6],[7.15,20],[0,20]]);
      for(let j=0;j<40;j++){
        const a=j*Math.PI/20;
        round(.44,.44,5,.17,ivory,23.5+7.7*Math.cos(a),7.7*Math.sin(a),16.55);
      }
      shape(seal,[[0,20],[6.58,20],[6.58,20.43],[0,20.43]]);
      const pet=new T.MeshPhysicalMaterial({color:0xa2e5f2,roughness:.08,metalness:.06,clearcoat:1,clearcoatRoughness:.11,
        transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false});
      const fill=matte(0x67b9cb,.13,.21);
      fill.transparent=true;fill.opacity=.66;fill.depthWrite=false;
      shape(pet,[[6.1,20.1],[6.1,22.7],[6.57,23.6],[11.4,26],[12.46,27.24],[12.85,29],[12.7,31],
        [12.7,53],[12.93,53.2],[12.87,54.9],[12.35,56.06],[11.29,56.55],[9.92,56.6],[7.85,55.83],[0,55.7]]).renderOrder=8;
      shape(fill,[[0,34],[11.7,34.1],[12.14,33.86],[12.2,34.36],[12.22,53],[11.7,55],[10,56],[7.7,55.17],[0,55.17]]).renderOrder=7;
      part(new T.CylinderGeometry(.59,.56,33,18),ivory,23.5,0,36.4).rotation.x=Math.PI/2;
      for(let i=0;i<3;i++){
        const rim=part(new T.TorusGeometry(12.7,.22,8,64),pet,23.5,0,47+i*1.65);
        rim.renderOrder=9;
      }
      break;
    }
  }
  return group;
}

export class Hand{
  constructor(scene){
    this.group=new T.Group();this.group.visible=false;scene.add(this.group);
    this.parts=tools.map(build);this.group.add(...this.parts);
    this.brush=new Bristles(scene);
    this.brushWater=new BrushWater(scene);
    this.squeegee=new Squeegee(scene);
    this.cloth=new Cloth(scene);
    this.streams=new Streams(scene);
    this.axis=new T.Vector3();this.tip=this.group.position;
    this.right=new T.Vector3();this.forward=new T.Vector3();
    this.pointer=new T.Mesh(new T.RingGeometry(.965,1,80),new T.MeshBasicMaterial({color:0xfffce7,transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide}));
    this.pointer.rotation.x=-Math.PI/2;scene.add(this.pointer);
    this.pointer.visible=false;
  }
  update(s,p,camera,yaw,enabled){
    this.group.visible=enabled;
    this.pointer.visible=enabled;
    s.uni.swTool.value.set(p.x,p.z,enabled?.13:0,enabled&&p.tool==='brush'&&p.active?1:0);
    this.squeegee.update(this,s,p,yaw,enabled&&p.tool==='squeegee');
    this.cloth.update(this,s,p,yaw,enabled&&p.tool==='cloth');
    if(enabled&&p.tool==='cloth'&&p.active)this.runoff?.wipeCloth?.(p);
    if(!enabled)return;
    const n=tools.indexOf(p.tool);
    for(let i=0;i<this.parts.length;i++)this.parts[i].visible=i===n;
    if(n>=6)return;
    if(n===2){
      this.brush.contact(s,p,yaw);
      return;
    }
    const size=p.range*(n===1?1:1-.29*p.zoom);
    this.group.scale.setScalar(size);
    const c=Math.cos(yaw),a=Math.sin(yaw);
    this.right.set(c,0,-a);this.forward.set(a,0,c);
    const theta=.38+clamp((p.u-.70)/.28)*1.1;
    const ex=Math.cos(theta),ez=Math.sin(theta);
    this.axis.copy(this.right).multiplyScalar(ex).addScaledVector(this.forward,ez);
    p.pushX=-this.axis.x;p.pushZ=-this.axis.z;
    this.axis.y=[.62,.8,1.7,1.05,.78,.88][n];this.axis.normalize();
    this.group.quaternion.setFromUnitVectors(Y,this.axis);
    this.group.rotateY(yaw+(n===3?1.38-theta*.36:n>=4?.43-theta*.36:0));
    if(n===3)this.parts[n].userData.trigger.rotation.x=p.active?.055+.16*Math.sin(p.time*18):.48;
    const bottom=s.floorAt(p.x,p.z);
    const base=s.kind===0?Math.max(21.4,bottom):s.id==='wood'?Math.max(15,bottom):bottom;
    const rise=[13.5,5.1,1.3,24,24,22][n];
    this.tip.set(p.x,base+(rise+(p.active?0:3.4))*size,p.z);
    if(n===0||n===3)this.tip.addScaledVector(this.axis,size*(n===0?16:19));
    if(n>=4){
      this.tip.addScaledVector(this.axis,size*(n===4?34:28));
      this.parts[n].userData.trigger.rotation.x=p.active?.11:.43;
    }
    this.pointer.position.set(p.x,base+.66,p.z);this.pointer.scale.setScalar(size*[22,16,12,18,9,21][n]);
    this.pointer.material.opacity=p.active?.23:.63;
  }
  finish(s,p,dt,enabled){
    const solved=enabled&&p.active&&p.tool==='brush'&&this.brush.solved===p.time;
    const b=solved||this.brush.update(this,s,p,dt,enabled);
    if(!solved){
      p.shed=0;
      this.brushWater.step(this,s,p,dt,false);
      if(p.brush)p.brush.shed=p.shed;
    }
    const a=this.squeegee.finish(s,p,dt);
    const c=this.cloth.finish(s,p,dt);
    const d=this.streams.finish(this,s,p,dt,enabled);
    return a||b||c||d;
  }
}
