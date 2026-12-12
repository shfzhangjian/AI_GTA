import * as T from 'three';
import {assembly} from './pieces.js';
import {FACTIONS,TYPES} from './simulation.js';
import {deliveryAt} from './support.js';

const pi=Math.PI;
function airframe(team){
  const plane=new T.Group();
  const white='#dbe0dc',navy='#2a465d',window='#234a5a',trim='#7695a8';
  plane.add(assembly(p=>{
    p('glass',white,0,0,0,4.48,1,1.03);
    p('glass',navy,0,-.11,0,4.2,.91,1.02);
    p('glass',team,0,.018,0,4.32,.67,1.075);
    p('glass',white,.13,.088,0,4.23,.88,1.04);
    p('glass',window,1.57,.238,0,.89,.364,.72);
    p('round',navy,-1.438,.309,0,1.33,.16,.45,0,0,-.28);
    p('round',white,-1.86,.587,0,.785,1.08,.139,0,0,.48);
    p('round',team,-2.039,.934,0,.73,.167,.146,0,0,.48);
    for(const side of [-1,1]){
      p('round',trim,.046,.354,side*1.46,.942,.164,2.66,0,side*.127);
      p('round',white,.071,.419,side*1.46,.847,.086,2.61,0,side*.127);
      p('round',team,-.11,.392,side*2.682,.81,.164,.24,0,side*.127);
      p('round',navy,-1.775,.475,side*.637,.528,.095,1.4,0,side*.22);
      p('round',white,-1.83,.53,side*.647,.42,.048,1.34,0,side*.22);
      for(let j=0;j<4;j++)p('round',window,.825-j*.348,.133,side*(.497+j*.005),.157,.113,.057);
      for(const z of [.92,1.96]){
        const x=.35-z*.11;
        p('disk',navy,x,.128,side*z,.396,.822,.396,0,0,pi/2);
        p('disk',white,x+.365,.128,side*z,.405,.163,.405,0,0,pi/2);
        p('disk',team,x-.42,.128,side*z,.338,.064,.338,0,0,pi/2);
        p('disk',navy,x-.46,.128,side*z,.224,.03,.224,0,0,pi/2);
      }
      for(let n=0;n<3;n++)p('block',navy,-.03,.473,side*(1.25+n*.124),.54,.024,.065);
    }
  }));
  return plane;
}
function parachute(team){
  const group=new T.Group();
  group.add(assembly(p=>{
    p('round','#99653b',0,0,0,.81,.74,.82);
    for(const k of [-1,1]){
      p('block',team,.231*k,0,0,.082,.764,.846);
      p('block','#edd8ab',0,.24*k,0,.83,.063,.852);
      for(const j of [-1,1])p('disk','#fff4d0',.51*k,.99,.51*j,.021,1.58,.021,.432*j,0,-.432*k);
    }
    p('glass','#dfeae8',0,1.95,0,2.05,.69,2.05);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      p('glass',i%2?team:'#ffefe0',Math.sin(a)*.53,1.9,Math.cos(a)*.53,.562,.8,1.13,0,a);
    }
  }));
  return group;
}
function construction(){
  const root=new T.Group();
  const frame=assembly(p=>{
    for(const i of [-1,1]){
      for(const j of [-1,1]){
        p('block','#898984',1.18*i,.93,1.08*j,.054,1.89,.054);
        p('block','#ffb341',1.18*i,1.91,1.08*j,.088,.13,.088);
      }
      for(const y of [.25,.84,1.42]){
        p('block','#e8a344',1.18*i,y,0,.035,.054,2.2);
        p('block','#e8a344',0,y,1.08*i,2.4,.055,.035);
      }
      p('block','#798382',1.19*i,.83,0,.043,.05,2.49,.54*i);
      p('block','#798382',0,.83,i*1.09,2.69,.055,.047,0,0,.48*i);
    }
  });
  const crane=assembly(p=>{
    p('block','#d18f3a',.32,0,0,2.02,.094,.118);
    p('block','#454d4d',-.52,-.061,0,.37,.17,.24);
    p('block','#c07f27',.22,.12,0,1.29,.046,.052,0,0,-.136);
    p('block','#445553',.939,-.31,0,.019,.58,.023);
    p('block','#ecc178',.939,-.635,0,.265,.117,.29);
  });
  const tower=assembly(p=>{
    p('block','#c78d3c',-1.22,1.31,-1.02,.18,2.64,.18);
    for(let i=0;i<8;i++)p('block','#524d46',-1.22,.19+i*.33,-1.02,.193,.089,.195);
  });
  crane.position.set(-1.22,2.59,-1.02);
  root.add(frame,tower,crane);return root;
}
export class Director {
  constructor(view){
    this.view=view;this.pool=new Map();this.preview=null;
    this.focus=new T.Vector3();this.pos=new T.Vector3();this.aim=new T.Vector3();
    this.camera=new T.PerspectiveCamera(54,1,.06,170);
    this.lens=null;
  }
  get(key,maker){
    if(!this.pool.has(key)){
      const obj=maker();
      this.view.scene.add(obj);this.pool.set(key,obj);
    }
    const item=this.pool.get(key);item.visible=true;
    return item;
  }
  ghost(g){
    if(g.lens||g.pilotId||!g.preview||!g.pointer)return;
    const v=this.view,at=g.world(g.pointer),ok=g.canPlace();
    const item=this.get('ghost-'+g.preview,()=>{
      const model=v.template(g.preview,g.team).clone();
      model.traverse(o=>{
        if(!o.isMesh)return;
        o.castShadow=false;
        o.material=new T.MeshBasicMaterial({transparent:true,opacity:.55,depthWrite:false});
      });
      return model;
    });
    item.traverse(o=>{if(o.isMesh)o.material.color.set(ok?'#74ffd3':'#ff624f');});
    item.position.set(at.x,v.floor(at.x,at.y)+.04,at.y);
  }
  update(s,g,dt){
    this.pool.forEach(o=>o.visible=false);
    const v=this.view,lens=g.lens,clock=g.powerBar.visualTime;
    this.ghost(g);
    let n=0;
    for(const u of s.entities)if(u.build){
      const works=this.get('works'+n++,construction);
      const scale=TYPES[u.type].r*(v.field.site.naval?1.24:1);
      works.position.set(u.x,v.floor(u.x,u.y),u.y);
      works.scale.set(scale,Math.min(1,u.build*2),scale);
      works.children[2].rotation.y=-.78+Math.sin(clock*1.7+u.id)*.77;
    }
    let heading=0,mode='',at=null,scale=1;
    for(const m of s.pulses){
      const team=FACTIONS[m.team],follow=lens?.event===m.id;
      const f=deliveryAt(m,clock);
      const plane=this.get('lift'+m.team,()=>airframe(team));
      plane.position.set(f.x,f.height,f.y);
      plane.rotation.order='YXZ';plane.rotation.set(.048*Math.sin(clock*1.72),-f.yaw,.017);
      if(f.drop>0){
        const parcel=this.get('cargo'+m.team,()=>parachute(team));
        const opening=Math.min(1,f.drop*4);
        parcel.children[0].scale.set(.74+.26*opening,.43+.57*opening,.74+.26*opening);
        parcel.position.set(m.to.x,v.floor(m.to.x,m.to.y)*(1-f.boxHeight/6.55)+f.boxHeight,m.to.y);
        parcel.rotation.x=Math.sin(f.drop*pi*3)*.067;
        parcel.rotation.y=clock*.33;
        if(follow){mode='降伞投送';at=this.focus.copy(parcel.position);at.y+=.81;heading=f.yaw;}
      }else if(follow){mode='运输机跟拍';at=plane.position;heading=f.yaw;}
    }
    if(!lens){this.lens=null;return false;}
    if(lens.event&&!at){
      const fx=s.sparks.find(e=>e.id===lens.event);
      if(fx?.building){
        lens.base=fx.building;lens.event=null;lens.until=clock+7.5;
      }else if(fx){
        const {x,y,z}=fx.spot;
        at=this.focus.set(x,v.floor(x,y)+z,y);
        mode='投送结束';
      }
    }
    if(lens.base){
      const u=s.entities.find(e=>e.id===lens.base);
      if(u){
        at=this.focus.set(u.x,v.floor(u.x,u.y)+.76,u.y);
        mode=g.label(u.type)+(u.build?' · 施工 '+Math.floor((1-u.build/TYPES[u.type].build)*100)+'%':' · 基地视角');
        heading=clock*.105;scale=1.05;
      }
    }
    if(!at||lens.until<clock){g.endWatch();this.lens=null;return false;}
    const c=this.camera;
    c.aspect=v.w/v.h;c.fov=c.aspect<1?66:51;c.updateProjectionMatrix();
    const side=lens.side?1.35:0,theta=heading+lens.turn+side;
    const isCargo=mode==='降伞投送';
    const isBase=!!lens.base;
    const r=lens.distance*scale*(c.aspect<1?1.45:1)*(isCargo?.75:1);
    const angle=theta+(isBase?.85:isCargo?.12:.52);
    const elev=Math.min(1.41,Math.max(.07,lens.tilt+(isBase?.24:0)+(isCargo?.16:0)));
    this.pos.set(at.x-Math.cos(angle)*r*Math.cos(elev),at.y+r*Math.sin(elev),at.z-Math.sin(angle)*r*Math.cos(elev));
    this.pos.y=Math.max(this.pos.y,v.floor(this.pos.x,this.pos.z)+.86);
    const speed=this.lens===lens?1-Math.exp(-dt*10):1;
    c.position.lerp(this.pos,speed);
    this.aim.lerp(at,speed);
    c.lookAt(this.aim);c.updateMatrixWorld();
    lens.place={x:at.x,y:at.z};
    if(lens.label!==mode){
      lens.label=mode;document.getElementById('view-label').textContent=mode;
    }
    this.lens=lens;
    return true;
  }
}
