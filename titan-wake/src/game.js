import * as T from 'three';
import {createCity} from './city.js';
import {createCockpit} from './cockpit.js';
import {makeBeast,makeTitan} from './giants.js';
import {makeView} from './render.js';
import {Sound} from './sound.js';
import {makeEffects} from './effects.js';
import {clamp,ease,mix,gates,advance,newFlight} from './flight.js';
import {display} from './hud.js';

const $=id=>document.getElementById(id);
const record=new URL(location.href).searchParams.has('render'), mobile=matchMedia('(pointer: coarse)').matches;
const V=T.Vector3,core=new V(),eye=new V(),origin=new V(),end=new V(),vec=new V();
const keys=new Set(),sound=new Sound(record),clock=new T.Timer();clock.connect(document);
const hud=display($('hud')),button=(id,handler)=>$(id).addEventListener('click',handler);
const pad={x:0,y:0},mouse={x:0,y:0,down:false};
let s=newFlight(),pause=false,help=false,joy=null,padFire=null,acc=0,skip=false,aimAssist=false;
let view,city,cockpit,beast,titan,fx,cam,scene;
const w=$('world'),hc=$('hud');
function resize(){
  if(!record&&!pause&&innerWidth<=innerHeight)togglePause();
  let ratio=clamp(innerWidth/innerHeight,4/3,2.34);
  let width=Math.min(innerWidth,innerHeight*ratio),height=width/ratio;
  const root=$('stage');root.style.width=width+'px';root.style.height=height+'px';
  const scale=record?1:Math.min(devicePixelRatio,2,Math.sqrt((mobile?1.22:2.85)*1e6/(width*height)));
  const W=Math.round(width*scale),H=Math.round(height*scale);
  hc.width=W;hc.height=H;view.resize(W,H);
  if(pause||s.end||record)draw();
}
function project(p,r){
  const pos=p.clone().project(cam);
  const z=-p.clone().applyMatrix4(cam.matrixWorldInverse).z;
  return {x:.5+.5*pos.x,y:.5-.5*pos.y,r:r*.5*cam.projectionMatrix.elements[5]/Math.max(1,z)};
}
function setModels(){
  const t=s.time,m=s.phase,menu=m==='menu',last=m==='finale'||m==='done';
  beast.root.visible=m!=='launch'&&(menu||s.z<-235);
  if(menu){
    beast.root.position.set(8,0,-1442);beast.root.rotation.y=-.32;
    beast.update(t*.65,{charge:.18+.16*Math.sin(t*1.7)});
  }else if(beast.root.visible){
    beast.root.position.set(s.bx,0,s.bz);
    beast.root.rotation.y=Math.atan2(s.x-s.bx,s.z-s.bz);
    beast.update(t,{charge:s.charge,hit:s.hit,death:s.death});
  }
  beast.target.getWorldPosition(core);
  titan.root.visible=last;
  if(last){
    titan.root.position.set(0,(1-s.fall)*480,-1730);
    titan.update(t,{rise:s.rise});
    titan.target.getWorldPosition(eye);
  }
  const a=cam.aspect;
  let fov=63, yaw=s.yaw, pitch=s.look, roll=-s.bank*.138;
  cam.position.set(s.x,s.altitude,s.z);
  if(menu){
    fov=53;cam.position.set(-73+5*Math.cos(t*.24),93+3*Math.sin(t*.36),-1236+6*Math.sin(t*.23));
    s.altitude=cam.position.y;
    yaw=-.065+.015*Math.sin(t*.34);pitch=-.121+.012*Math.cos(t*.27);roll=.026;
  }else if(m==='flight'){
    fov=63+6*s.boost;
  }else if(m==='fight'||m==='lost'||m==='break'){
    const ramp=m==='fight'?ease(s.elapsed/1.02):1;
    const dead=m==='break'?ease(s.elapsed/1.6):0;
    const lookYaw=Math.atan2(s.x-core.x,s.z-core.z);
    const lookPitch=Math.atan2(core.y-s.altitude,Math.hypot(s.z-core.z,s.x-core.x));
    yaw=mix(s.yaw,lookYaw+s.vx*.00152,ramp)*(1-dead);
    pitch=mix(s.look,lookPitch+.034+s.vy*.00143,ramp);
    pitch=mix(pitch,-.212,dead);
    fov=mix(63+6*s.boost,55+dead*9,ramp);
  }else if(last){
    const k=m==='done'?3:s.elapsed;
    const heading=Math.atan2(eye.y-cam.position.y,cam.position.z-eye.z);
    pitch=mix(-.212,.537,ease((k-.06)/1.10));
    pitch=mix(pitch,heading,ease((k-.94)/1.29));
    fov=64+11*ease(k/.82)-22*ease((k-1.18)/1.16)-30*ease((k-2.15)/.84);
    roll=-.065*Math.sin(Math.PI*ease((k-.45)/1.93));yaw=0;
  }
  const vib=.0015+s.shake*.021;
  cam.position.y+=.25*Math.sin(t*1.93)+s.shake*.62*Math.sin(51*t);
  cam.rotation.set(pitch+vib*Math.sin(t*37)+s.recoil*.0055,
    yaw+vib*.69*Math.cos(t*26),roll+vib*.61*Math.sin(t*31),'YXZ');
  cam.fov=fov+Math.max(0,1.65-a)*15;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  scene.fog.density=menu?.00105:last?mix(.00131,.00051,ease((m==='done'?3:s.elapsed)/1.08)):.00131;
}
function aim(assist){
  const target=project(core,11);
  const cursor=assist?{x:target.x,y:target.y}:{x:.5+s.aimX*.5,y:.5+s.aimY*.5};
  const d=Math.hypot((cursor.x-target.x)*cam.aspect,cursor.y-target.y);
  return {target,cursor,d};
}
const io={
  sound,
  fire(assist){
    setModels();
    const {cursor,d,target}=aim(assist);
    const quality=d<target.r*1.36?2:d<target.r*3.2?1:0;
    origin.set(s.side*10,-7.1,-9).applyQuaternion(cam.quaternion).add(cam.position);
    end.set(cursor.x*2-1,1-cursor.y*2,.3).unproject(cam).sub(cam.position).normalize();
    end.multiplyScalar(quality?cam.position.distanceTo(core)-2:425).add(cam.position);
    if(quality===2)end.lerp(core,.32);
    fx.beam(s.time,origin,end,false);
    return quality;
  },
  attack(lock){
    setModels();end.set(lock.x,lock.y,s.z);
    end.addScaledVector(vec.subVectors(end,core).normalize(),71);fx.beam(s.time,core,end,true);
  },
  burst(type){setModels();fx.burst(s,type,core)}
};
function draw(){
  setModels();
  const t=s.time;
  fx.update(s,beast.root);city.update(t);
  s.aspect=cam.aspect;
  cockpit.update(t,s);
  view.render(scene,cam,cockpit,s);
  const data=aim(s.demo||aimAssist);
  if(s.phase==='flight'&&s.gate<3)data.gate=project(vec.set(...gates[s.gate]),22);
  hud(s,data,mobile?pad:null);
}
function clearInput(){
  keys.clear();mouse.x=mouse.y=pad.x=pad.y=0;aimAssist=mouse.down=false;joy=padFire=null;
}
function ui(){
  const live=s.phase!=='menu'&&!s.end&&!pause&&!help;
  $('ui').hidden=false;
  $('home').hidden=live||s.phase!=='menu'||help;
  $('panel').hidden=live||!$('home').hidden;
  $('veil').hidden=live;
  $('tools').classList.toggle('flying',live);
  $('pause').hidden=!live;
  $('tools').hidden=live&&record;
  hc.style.cursor=live?(s.demo?'default':'none'):'default';
  if($('panel').hidden)return;
  const passed=s.phase==='done';
  $('stateLabel').textContent=help?'FLIGHT MANUAL':pause?'STANDBY   /   TW – 07':passed?'SIGNAL LOST   /   06':'CONNECTION LOST';
  $('panelTitle').textContent=help?'驾驶指南':pause?'飞行暂停':passed?'发现未知巨像':'机体失联';
  $('report').hidden=help;$('guide').hidden=!help;
  $('keys').hidden=mobile;$('touchGuide').hidden=!mobile;
  $('report').textContent=pause?'澜港 · 06 区      '+(s.demo?'自动演示':'手动驾驶')+'      '+s.time.toFixed(1)+' S\n'+(mobile?'拖动摇杆横移或升降，按住脉冲键攻击。':'A D 横移 · W S 升降 · Shift 加速\n左键连发 · 空格锁定连发 · P 暂停'):
    (passed?'机械兽已清除。高空出现了第二个信号。':'遇到锁定警报时，持续向空旷一侧横移。')+
    '\n航路校准  '+s.got+' / 3       命中率  '+Math.round(s.hits/Math.max(1,s.shots)*100)+'%       '+s.time.toFixed(1)+' S';
  $('resume').hidden=!pause;
  $('retry').hidden=help;
  $('retry').classList.toggle('primary',!pause);
  $('retry').textContent=s.demo?'亲自驾驶':'重新出击';
  $('back').classList.toggle('small',!help);
  $('back').classList.toggle('primary',help);
}
function begin(demo=false){
  clearInput();pause=help=false;acc=0;skip=true;fx.clear();
  s=newFlight('launch',demo);sound.begin();sound.cue(0,'start');ui();
}
function home(){
  sound.stop();clearInput();pause=help=false;acc=0;fx.clear();s=newFlight();ui();
}
function togglePause(){
  if(s.phase==='menu'||s.end)return;
  pause=!pause;clearInput();sound.pause(pause);ui();skip=true;
}
function toggleMute(){
  sound.setMute(!sound.mute);$('sound').classList.toggle('silent',sound.mute);
}
async function screen(){
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{ $('screen').hidden=true }
}
function bind(){
  button('start',()=>begin());button('demo',()=>begin(true));button('retry',()=>begin());
  button('pause',togglePause);button('resume',togglePause);button('sound',toggleMute);button('screen',screen);
  button('helpButton',()=>{help=true;ui()});button('back',home);
  if(!document.fullscreenEnabled)$('screen').hidden=true;
  window.addEventListener('resize',resize);
  window.addEventListener('keydown',e=>{
    const k=e.code;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(k))e.preventDefault();
    if(e.repeat)return;
    if(k==='KeyM')return toggleMute();
    if(k==='KeyF')return screen();
    if(k==='Escape'||k==='KeyP')return help?home():togglePause();
    if(k==='KeyV'&&(s.phase==='menu'||s.end))return begin(true);
    if(k==='KeyR'&&(s.end||pause))return begin();
    if(k==='Enter'){
      if(document.activeElement?.tagName==='BUTTON'&&!document.activeElement.closest('[hidden]'))return;
      return pause?togglePause():help?home():s.phase==='menu'||s.end?begin():null;
    }
    if(!pause)keys.add(k);
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  function motion(e){
    const rect=hc.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
    if(e.pointerType==='touch'){
      if(joy===e.pointerId){pad.x=clamp((x-.132)*cam.aspect/.074,-1,1);pad.y=clamp((.69-y)/.074,-1,1)}
    }else{
      mouse.x=clamp(2*x-1,-.98,.98);mouse.y=clamp(2*y-1,-.98,.98);
    }
  }
  hc.addEventListener('pointermove',motion);
  hc.addEventListener('pointerdown',e=>{
    if(s.phase==='menu'||s.end||pause)return;
    hc.setPointerCapture(e.pointerId);
    if(e.pointerType==='touch'){
      if(e.clientX<innerWidth/2)joy=e.pointerId;else padFire=e.pointerId;
    }else if(e.button===0)mouse.down=true;
    motion(e);
  });
  function up(e){
    if(e.pointerType!=='touch')mouse.down=false;
    if(e.pointerId===joy){pad.x=pad.y=0;joy=null}
    if(e.pointerId===padFire)padFire=null;
  }
  window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  window.addEventListener('blur',()=>{if(!pause&&!record)togglePause()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!record&&!pause)togglePause()});
}
const has=(a,b)=>Number(keys.has(a)||keys.has(b));
function tick(){
  aimAssist=keys.has('Space')||padFire!==null;
  const x=has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')+pad.x;
  const y=has('KeyW','ArrowUp')-has('KeyS','ArrowDown')+pad.y;
  advance(s,1/120,{x:clamp(x,-1,1),y:clamp(y,-1,1),boost:!!has('ShiftLeft','ShiftRight')||padFire!==null&&s.phase==='flight',
    aimX:mouse.x,aimY:mouse.y,assist:aimAssist,fire:mouse.down||aimAssist},io);
}
function loop(){
  clock.update();
  if(pause||s.end)return;
  acc+=skip?0:Math.min(clock.getDelta(),.1);skip=false;
  while(acc>=1/120&&!s.end){tick();acc-=1/120}
  draw();if(s.end)ui();
}
async function init(){
  view=await makeView(w,record||!mobile);
  cam=view.camera;scene=view.scene;
  city=createCity(scene);cockpit=createCockpit();beast=makeBeast();titan=makeTitan();
  scene.add(beast.root,titan.root);
  fx=makeEffects(scene,cam);
  bind();resize();draw();ui();$('wait').hidden=true;
  if(!record)view.renderer.setAnimationLoop(loop);
  const status=()=>({...s,pause,help,calls:view.renderer.info.render.calls,triangles:view.renderer.info.render.triangles});
  window.titan={ready:true,status};
  if(record){
    let mix=document.createElement('canvas'),g=mix.getContext('2d');
    Object.assign(window.titan,{begin,home,audio:duration=>sound.render(duration),
      frame(count=4,capture=false){
        for(let j=0;j<count&&!s.end&&!pause;j++)tick();
        draw();if(s.end)ui();
        if(!capture)return status();
        if(mix.width!==w.width||mix.height!==w.height){mix.width=w.width;mix.height=w.height}
        g.drawImage(w,0,0);g.drawImage(hc,0,0);
        return {data:mix.toDataURL('image/jpeg',.962).split(',')[1],phase:s.phase,time:s.time};
      }
    });
  }
}
init().catch(err=>{console.error(err);$('wait').innerHTML='<b>TW–07</b><span>驾驶舱加载失败，请使用支持 WebGL 2 的浏览器并开启硬件加速。</span>'});
