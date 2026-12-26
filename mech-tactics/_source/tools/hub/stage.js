import * as T from 'three';
import {Field} from '../../src/field.js';
import {createGame,apply,reachable} from '../../src/rules.js';
const game=createGame(), field=new Field(document.createElement('canvas'));
const tick=field.frame;field.frame=()=>{};field.makePortraits=()=>{};
const sounds={play(){}},B=game.units[0],F=game.units[1],RB=game.units[6],RF=game.units[7];
const seed=321; let s=seed;
const clamp=x=>Math.min(1,Math.max(0,x)),curve=x=>(x=clamp(x),x*x*(3-2*x));
async function setup(){
  await field.load(game.units);
  Math.random=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
  const b=field.units.get(B.id),f=field.units.get(F.id);
  const move=(u,x,z,speed)=>{field.highlight(null); const ev=apply(game,{type:'move',id:u.id,x,z});if(!ev)throw Error('move');field.move(u,ev,sounds,speed).then(()=>field.sync(game.units))};
  const shift=(u,speed)=>{field.highlight(null); if(!apply(game,{type:'transform',id:u.id}))throw Error('shift');field.transform(u,sounds,false,speed)};
  const fire=(u,v,speed)=>{field.highlight(null);const ev=apply(game,{type:'attack',id:u.id,target:v.id});if(!ev)throw Error('attack');field.attack(u,v,ev,sounds,()=>{},speed)};
  const show=(u,x,z)=>{const moves=reachable(game,u);field.highlight(u,moves,[],null,moves.find(m=>m.x===x&&m.z===z))};
  field.highlight(null);
  let t=0;
  performance.now=()=>1000*t;
  field.last=0;window.requestAnimationFrame=()=>{};
  const frameAction=new Map([
    [0,()=>show(B,6,4)],[13,()=>move(B,6,4,.59)],
    [61,()=>shift(B,.81)],[126,()=>fire(B,RB,.49)],
    [180,()=>shift(F,.81)],[242,()=>move(F,8,1,.467)],[309,()=>fire(F,RF,.51)]
  ]);
  const camera=field.camera;
  const aim=(x,y,z,height,yaw,tilt)=>{
    const focus=new T.Vector3(x,y,z);
    camera.top=height/2;camera.bottom=-camera.top;camera.right=camera.top*16/9;camera.left=-camera.right;
    camera.updateProjectionMatrix();
    camera.position.copy(focus).addScaledVector(new T.Vector3(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)),52);
    camera.lookAt(focus);
    if(field.shake>0){camera.position.x+=field.shake*(Math.random()-.5);camera.position.y+=field.shake*(Math.random()-.5);field.shake=Math.max(0,field.shake-.92/24)}
    camera.updateMatrixWorld();
  };
  field.updateCamera=()=>{
    const p=b.root.position,q=f.root.position;
    if(t<2.25){
      const c=curve(t/2.36);
      aim(-1.85+1.64*c,1,0,21.65-14.45*c,-.26+.24*c,.73-.19*c);
    }else if(t<5){
      const a=(t-2.25)/2.75;
      aim(0,1.86-.9*curve((a-.29)/.68),0,4.92-1.06*a,.145+.75*a,.429+.076*a);
    }else if(t<7.25){
      const a=(t-5)/2.25;
      aim(4.72+1.26*a,1.1,0,9.9-1.67*a,.33-.27*a,.655+.068*a);
    }else if(t<9.875){
      const a=(t-7.25)/2.625;
      aim(-10.4,1.68-.44*curve(a)+.28*Math.sin(Math.PI*a),-7.8,4.96-.56*a,.16-.51*a,.28+.29*a);
    }else if(t<12.625){
      const a=(t-9.875)/2.75;
      aim(q.x+1,1.49+f.body.position.y*.55,-7.8,8.6+.87*Math.sin(a*Math.PI),.25-.44*a,.47+.22*a);
    }else{
      const a=(t-12.625)/2.375;
      aim(7.75,1.63,-7.8,6.76-.47*a,-.4+.36*a,.76-.17*a);
    }
  };
  const render=field.renderer.render.bind(field.renderer);
  window.take=async (i,draw)=>{
    t=i/24;frameAction.get(i)?.();
    field.renderer.render=draw?render:()=>{};
    tick();
    const result=draw?field.el.toDataURL('image/jpeg',.97).split(',')[1]:null;
    await Promise.resolve();await Promise.resolve();
    return result;
  };
}
setup().catch(e=>console.error(e.stack));
