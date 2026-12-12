import * as T from 'three';
import {vec} from './world.js';
import {createExploration} from './exploration.js';
import {createHero} from './hero.js';
import {createTitan,createDrone} from './enemies.js';
import {createEffects} from './effects.js';

const {sin,cos,atan2,hypot,abs,PI,min,max}=Math;
const clamp=(v,lo=0,hi=1)=>max(lo,min(hi,v));
const smooth=x=>x*x*(3-2*x);
const lerp=(x,y,a)=>x+(y-x)*a;
const ease=(x,y,k,dt)=>lerp(x,y,1-Math.exp(-k*dt));
const angle=a=>atan2(sin(a),cos(a));
const flat=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const ahead=(yaw,pitch=0)=>vec(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch));
const facing=(from,to)=>atan2(to.x-from.x,from.z-to.z);
const vertical=(p,y)=>vec(p.x,p.y+y,p.z);

export function createGame(world,city,hud,audio,keys,onEnd){
  const {camera,scene}=world;
  const hero=createHero();scene.add(hero.root);
  const fx=createEffects(scene,hero);
  function enemy(isBoss,i){
    const model=isBoss?createTitan():createDrone();
    const e={...model,p:model.root.position,aim:vec(),boss:isBoss,max:isBoss?1540:72,index:i};
    scene.add(e.root);return e;
  }
  const boss=enemy(true,0),drones=Array.from({length:6},(_,i)=>enemy(false,i));
  const enemies=[boss,...drones],p=vec(),dir=vec();
  const g={p,dir,boss,enemies,calm:matchMedia('(prefers-reduced-motion: reduce)').matches};
  const say=hud.notify,sound=audio.event;
  const explore=createExploration(scene,fx,audio,say);
  function reset(){
    keys.clear();fx.reset();city.reset();explore.reset(g);say('');
    p.set(0,0,350);dir.set(0,0,-1);
    Object.assign(g,{
      time:0,form:0,from:0,t:1,weights:[1,0,0],yaw:0,pitch:0,roll:0,speed:0,steer:0,boost:false,
      drive:0,strafe:0,fire:0,slam:0,reload:0,pulse:0,energy:100,hp:100,hurt:0,invuln:0,rest:0,
      progress:0,combat:false,near:false,gate:0,lock:null,waypoint:vec(0,72,80),route:[],
      intro:1,viewYaw:0,orbit:0,orbitY:0,drag:false,orbitHold:0,shake:0,fov:53,
      lag:0,step:0,gun:0,stalled:false,damageTick:0,cityHits:0,kills:0,elapsed:0,started:false,
      end:null,finish:0,queued:null,routeAssist:true,paused:false,win:false,gateDist:Infinity
    });
    for(const e of enemies){
      Object.assign(e,{hp:e.max,hit:0,dead:0,charge:0,phase:0,walk:0,telegraph:null,cool:e.boss?3.4:3.1+e.index*1.22,steps:0});
      e.root.visible=e.boss||e.index<2;e.root.rotation.set(0,0,0);
      e.p.set(e.boss?0:(e.index%2?1:-1)*(26+e.index*3),e.boss?0:24+e.index*6,e.boss?80:136+e.index*16);
      e.aim.copy(e.p);
    }
    positionModels(0);cameraMove(0);updateGoal();fx.update(g,0,camera);hud.update(g,camera,0);
  }
  function shake(amount,lag=0){
    g.shake=min(1,g.shake+amount);if(g.lag===0&&!g.calm)g.lag=lag;
  }
  function collapse(q,r,power=1){
    const ruins=city.damage(q.x,q.y,q.z,r,power);if(!ruins.length)return;
    g.cityHits+=ruins.length;
    for(const b of ruins.slice(0,6)){
      fx.burst(vec(b.x,b.h*.33,b.z),6);fx.burst(vec(b.x,4,b.z),8);
    }
    if(flat(q,p)<120){shake(.25);sound('boom')}
  }
  function hurt(n) {
    if(g.invuln>0||g.t<1||g.end)return;
    g.hp=max(0,g.hp-n);g.invuln=.38;g.hurt=1;g.rest=0;
    shake(n>=10?.52:.24,.045);sound('hit');
    if(!g.hp){
      fx.burst(vertical(p,4),9);g.end='lose';g.finish=1.43;sound('lose');shake(1,.09);
    }
  }
  function destroy(e){
    g.kills++;e.hp=0;fx.burst(e.aim,e.boss?12:4);sound('boom');
    if(e.boss){
      g.combat=false;g.progress=2;g.lock=null;fx.warn(null);prepareRoute();
      g.hp=100;g.energy=100;g.stalled=false;
      shake(.78,.11);say(g.form===2?'巨像核心崩解  ·  飞越航环':matchMedia('(pointer:coarse)').matches?'巨像核心崩解  ·  点击战机升空':'巨像核心崩解  ·  按 3 升空',3);
      for(const d of drones){if(d.hp>0&&d.root.visible)fx.burst(d.p,4);d.hp=0;d.root.visible=false}
      collapse(e.p,63);
    }else{
      e.root.visible=false;g.hp=min(100,g.hp+5);g.energy=min(100,g.energy+15);
      shake(.15);
    }
  }
  function hit(e,amount) {
    if(e.hp<=0||!e.root.visible)return;
    e.hp-=amount;e.hit=1;
    if(e.hp<=0){destroy(e);return}
    if(e.boss&&!e.phase&&e.hp<e.max*.48){
      e.phase=1;g.energy=100;
      say('巨像暴走  ·  增援接近',1.8);sound('blast');shake(.36);
      fx.burst(boss.aim,6);fx.wave(vertical(boss.p,2),85,0xff4615,1);
      for(const d of drones.slice(3)){d.root.visible=true;d.cool=3+d.index*.77}
    }
  }
  function prepareRoute() {
    g.gate=0;g.routeAssist=true;g.gateDist=Infinity;
    const heading=flat(p,vec())>510?facing(p,vec()):g.yaw;
    const startAltitude=Math.min(160,p.y);
    g.route=[230,526,836].map((d,i)=>{
      const a=heading+[0,.11,.18][i],pos=p.clone().addScaledVector(ahead(a),d);
      pos.y=[107,153,198][i]+startAltitude*.36;
      return {pos,yaw:a};
    });
    g.waypoint=g.route[0].pos;fx.gate(g.waypoint,heading);
  }
  function checkGate(){
    if(g.progress!==2||g.form!==2||g.t<1)return;
    const {pos,yaw}=g.route[g.gate],dist=p.distanceTo(pos);
    const dot=p.clone().sub(pos).dot(ahead(yaw));
    if(abs(dot)<8&&dist<34.5){
      fx.burst(pos,4,true,false);sound('gate');g.gate++;g.energy=100;g.gateDist=Infinity;
      if(g.gate===3){
        g.progress=3;g.win=true;g.waypoint=null;fx.gate(null);g.end='win';g.finish=1.6;
        say('突破云层  ·  任务完成',1.45);sound('win');
      }else{
        const next=g.route[g.gate];g.waypoint=next.pos;fx.gate(next.pos,next.yaw);
        say('航环通过   '+g.gate+' / 3',.86);
      }
    }else{
      if(dist>g.gateDist+55&&g.routeAssist){g.routeAssist=false;say(matchMedia('(pointer:coarse)').matches?'点击航标重新对准':'已错过航环  ·  按 R 重新对准',2.8)}
      g.gateDist=min(dist,g.gateDist);
    }
  }
  function transform(form) {
    if(g.end||g.paused)return;
    g.started=true;
    if(g.t<1){g.queued=form;return}
    if(g.form===form)return;
    g.from=g.form;g.form=form;g.t=0;g.startY=p.y;g.initialSpeed=g.speed;
    g.strafe=g.drive=g.steer=g.fire=g.slam=0;g.boost=false;
    g.orbit=g.orbitY=g.orbitHold=0;
    if(form===1&&g.progress===0)g.progress=1;
    if(form===2&&g.progress===2){say('');if(flat(p,g.waypoint)>500)prepareRoute()}
    g.invuln=1.75;g.routeAssist=true;sound('morph');shake(.18);
    fx.wave(vertical(p,.5),g.from===0?8:21);
    fx.burst(vertical(p,g.from===1?9:1),2.2,true,false);
  }
  function morph(dt) {
    const {form,from}=g;
    const old=g.t;
    g.t=min(1,g.t+dt/1.55);const t=g.t,k=smooth(t);
    g.weights.fill(0);g.weights[form]=k;g.weights[from]=1-k;
    g.speed=g.initialSpeed*(1-k)**2*(1-t)**2;
    if(from===2)g.speed*=.4;
    if(form===2)g.speed+=66*k*k;
    p.addScaledVector(ahead(g.yaw),g.speed*dt);
    g.pitch=lerp(g.pitch,0,min(1,dt*6));g.roll=lerp(g.roll,0,min(1,dt*5));
    if(form===2){
      p.y=52*t*t+3.6*sin(PI*t);
      g.pitch=.33*k;
    }else{
      p.y=g.startY*(1-smooth(clamp((t-.12)/.83)))+(from===2?2.8:1.16)*sin(PI*t);
    }
    if(t>=.5&&old<.5){
      fx.burst(vertical(p,4),3.4,true,false);shake(.24);
    }
    if(t===1){
      g.from=form;g.weights[form]=1;g.drive=g.speed;
      if(form!==2){
        if(max(abs(p.x),abs(p.z))>677){
          p.x=clamp(p.x,-660,660);p.z=clamp(p.z,-660,660);g.yaw=facing(p,vec());g.viewYaw=g.yaw;
        }
        p.y=0;g.pitch=0;g.roll=0;
        const heavy=form===1||from===2;
        fx.wave(vertical(p,.45),heavy?38:9);fx.burst(vertical(p,.5),heavy?4:1,true);
        shake(heavy?.57:.21,heavy?.07:0);sound('land');collapse(p,heavy?12:4);g.slam=form===1?.66:0;
      }
      if(g.queued!==null){let next=g.queued;g.queued=null;transform(next)}
    }
  }
  function returnToRoute(){
    if(g.end||g.paused)return;
    if(g.progress===2){
      const {pos,yaw}=g.route[g.gate];g.yaw=yaw;p.copy(pos).addScaledVector(ahead(yaw),-175);
      if(g.form!==2){g.form=g.from=2;g.weights=[0,0,1]}
      g.speed=67;g.routeAssist=true;g.gateDist=Infinity;
    }else{
      p.set(0,0,350);g.yaw=0;g.speed=0;
      if(g.progress===3&&g.waypoint)g.yaw=facing(p,g.waypoint);
      if(g.progress===1){
        p.copy(boss.p).add(vec(0,0,boss.p.z<450?135:-135));g.yaw=facing(p,boss.p);
      }
      if(g.form===2){p.y=80;g.speed=67}
      collapse(p,5);
    }
    g.pitch=g.roll=g.drive=g.strafe=g.orbit=g.orbitY=g.orbitHold=0;
    g.from=g.form;g.weights=[0,0,0];g.weights[g.form]=1;g.t=1;g.queued=null;
    g.invuln=2;g.viewYaw=g.yaw;g.intro=0;sound('ui');say('已返回航线',1.2)
  }
  function pulse(){
    if(g.t<1||g.form===0||g.pulse>0||g.paused||g.end)return;
    explore.update(g,true);g.pulse=5;g.slam=1;g.invuln=.67;sound('blast');shake(.69,.07);
    const q=vertical(p,g.form===1?2:0);
    fx.wave(q,126,0x39cbff,.8);fx.wave(vertical(q,3),103,0x8ffaff,.65);fx.burst(q,6,true);
    collapse(q,53);
    for(const e of enemies)if(e.hp>0&&e.root.visible&&e.aim.distanceTo(q)<145){
      fx.beam(q,e.aim,.9,0x39ceff,.42);fx.burst(e.aim,3,true);hit(e,158);
    }
  }
  function down(a,b){return keys.has(a)||keys.has(b)}
  function move(dt) {
    const {form}=g;
    const x=+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
    const y=+down('KeyW','ArrowUp')-down('KeyS','ArrowDown');
    const wants=down('ShiftLeft','ShiftRight');
    if(x||y||wants||down('Space','KeyJ'))g.started=true;
    if(g.energy>29||!wants)g.stalled=false;
    g.boost=wants&&g.energy>0&&!g.stalled;
    g.energy=g.cores===9?100:clamp(g.energy+(g.boost?-23:12)*dt,0,100);
    if(!g.energy)g.stalled=true;
    g.steer=ease(g.steer,x,form===0?9:7,dt);
    if(form===0){
      const accel=(y===1||g.boost)?(g.boost?51:26):y===-1?(g.speed>0?-56:-17):0;
      g.speed=clamp(accel?g.speed+dt*accel:ease(g.speed,0,.66,dt),-21,110);
      if(!g.boost&&g.speed>72)g.speed=max(72,g.speed-37*dt);
      if(abs(g.speed)<.15&&!y)g.speed=0;
      const direction=g.speed<-.1?-1:1;
      g.yaw+=g.steer*dt*(1.85-abs(g.speed)*.008)*direction*clamp(abs(g.speed)/5);
      if(down('Space','KeyJ'))g.speed=ease(g.speed,0,5,dt);
    }else if(form===1){
      if(boss.hp>0&&flat(boss.p,p)<370){
        g.yaw+=angle(facing(p,boss.p)-g.yaw)*(1-Math.exp(-dt*4.6));
        g.strafe=ease(g.strafe,x*(g.boost?38:18),9,dt)
      }else{
        g.yaw+=g.steer*dt*1.98;g.strafe=0;
      }
      g.drive=ease(g.drive,(g.boost?42:20)*y*(x?.78:1),7,dt);
      g.speed=hypot(g.drive,g.strafe)*(g.drive<0?-1:1);
      g.step-=abs(g.speed)*dt;
      if(g.step<=0&&abs(g.speed)>1){
        g.step=7.6;sound('step');shake(.13);fx.wave(vertical(p,.22),6,0xbba285,.33)
      }
    }else{
      const assist=g.progress===2&&g.routeAssist;
      const d=assist?flat(p,g.waypoint):Infinity;
      let target=y*.69;
      if(assist&&!y)target=clamp(atan2(g.waypoint.y-p.y,max(6,d)),-.64,.64);
      g.pitch=ease(g.pitch,target,3.5,dt);
      g.roll=ease(g.roll,-g.steer*.88,4,dt);
      g.yaw+=g.steer*dt*(g.boost?1.08:1.49);
      if(!x&&assist)g.yaw+=clamp(angle(facing(p,g.waypoint)-g.yaw),-.66,.66)*dt*1.72;
      g.speed=ease(g.speed,g.boost?160:70,1.42,dt);
    }
    dir.copy(ahead(g.yaw,g.pitch));
    const old=p.clone();
    p.addScaledVector(dir,(form===1?g.drive:g.speed)*dt);
    if(form===1)p.addScaledVector(ahead(g.yaw+PI/2),g.strafe*dt);
    if(form===2){
      p.y=clamp(p.y,7,365);
      if(p.y<=7)g.pitch=max(g.pitch,0);
      if(p.y>=365)g.pitch=min(g.pitch,0);
    }
    if(boss.hp>0&&form!==2&&flat(boss.p,p)<(form===1?38:48)){
      const away=p.clone().sub(boss.p).normalize();p.copy(boss.p).addScaledVector(away,form===1?38:48);
      if(form===0&&g.progress===0){g.speed=0;transform(1)}
      else if(form===0)g.speed=-min(17,abs(g.speed)*.3);
      else g.drive=min(0,g.drive);
    }
    if(form===0){
      for(const b of city.buildings) {
        if(!b.alive||abs(p.x-b.x)>b.w/2+1.9||abs(p.z-b.z)>b.d/2+1.9)continue;
        if(g.boost||abs(g.speed)>48){
          collapse(p,6);g.speed*=.76;
        }else{
          if(abs(g.speed)>8){shake(.25);fx.burst(vertical(p,.65),1,false,false);sound('hit')}
          p.copy(old);g.speed*=-.3;
        }
        break;
      }
    }
    if((g.damageTick-=dt)<=0){
      g.damageTick=.06;
      collapse(p,form===0?2.18:form===1?7.45:9,form===0?0:1);
    }
    const border=form===2?1270:681;
    if(abs(p.x)>border||abs(p.z)>border){
      p.x=clamp(p.x,-border,border);p.z=clamp(p.z,-border,border);
      if(form===2){g.yaw=facing(p,vec());g.viewYaw=g.yaw;say('已抵达外海  ·  自动返航')}
      else if(form===0){g.speed*=-.5;say('到达海堤  ·  按 3 升空',1.2)}
    }
  }


  function hostiles(dt) {
    const dist=flat(p,boss.p);
    g.near=dist<210;
    if(boss.hp<=0){
      if(boss.dead<1){
        const last=boss.dead;boss.dead=min(1,boss.dead+dt/2.35);
        for(const f of [.2,.43,.56,.72,.86,.99])if(last<f&&boss.dead>=f){
          fx.burst(boss.p.clone().add(vec(sin(f*17)*10,45*(1-f)+5,cos(f*23)*9)),8);
          if(f>.7){shake(.38);sound('boom')}
        }
        if(boss.dead===1){boss.root.visible=false;fx.wave(vertical(boss.p,1.5),105,0xff700b,1.4)}
      }
      return;
    }
    if(g.progress===0&&g.near&&g.form===2)g.progress=1;
    g.combat=g.progress===1&&dist<366;
    const phase=boss.phase;
    if(g.combat&&g.t>=1){
      drones[2].root.visible=drones[2].hp>0;
      boss.walk=(dist>84&&boss.cool>1.2)?1:0;
      const delta=p.clone().sub(boss.p);delta.y=0;delta.normalize();
      if(boss.walk){
        boss.p.addScaledVector(delta,(phase?11:7.8)*dt);
        boss.p.x=clamp(boss.p.x,-651,651);boss.p.z=clamp(boss.p.z,-651,651);
        if((boss.steps-=dt)<0){
          boss.steps=1.05;collapse(boss.p,20);fx.wave(vertical(boss.p,.6),21,0xff8021);
          if(dist<135)shake(.17);
        }
      }
      boss.cool-=dt;
      if(boss.cool<=1.66&&!boss.telegraph){
        boss.telegraph=p.clone();
        sound('charge');say('高能反应  ·  横移避开红圈',1.26);
      }
      if(boss.cool<=0&&boss.telegraph){
        const t=boss.telegraph, r=phase?21:16;
        fx.beam(boss.aim,t,3.82,0xff3908,.54);
        fx.burst(t,8);fx.wave(vertical(t,.85),r*2.6,0xff4714,.67);
        sound('blast');collapse(t,r+4);
        if(t.distanceTo(p)<r)hurt(phase?22:17);
        else if(t.distanceTo(p)<56)shake(.26);
        if(phase){
          for(const side of [-1,1]){
            const q=t.clone().addScaledVector(ahead(g.yaw+PI/2),side*47);
            fx.beam(vertical(boss.aim,4),q,1.6,0xff4b08,.4);fx.burst(q,6);
            collapse(q,16);if(q.distanceTo(p)<11)hurt(11)
          }
        }
        boss.telegraph=null;boss.cool=phase?4.15:5.6;
      }
      boss.charge=clamp(1-boss.cool/1.66);
    }else{
      boss.walk=0;boss.telegraph=null;boss.charge=0;boss.cool=max(2.35,boss.cool);
    }
    boss.root.rotation.y=PI-facing(boss.p,p);
    boss.aim.copy(boss.p).addScaledVector(ahead(facing(boss.p,p)),8.65);boss.aim.y=36-boss.charge*2;
    fx.warn(boss.telegraph,phase?21:16,boss.charge);
    for(const d of drones){
      if(!d.hp||!d.root.visible)continue;
      const i=d.index,a=(i%2?1:-1)*(i<2?.79:1.27)+sin(g.time*.43+i)*.28;
      const orbit=facing(boss.p,p)+a;
      const radius=(i<2?46:59)+cos(g.time*.5+i)*12;
      const q=boss.p.clone().addScaledVector(ahead(orbit),radius);
      q.y=18+i*5.8+sin(g.time*1.58+i)*4;
      d.p.lerp(q,1-Math.exp(-dt*1.35));
      d.root.rotation.y=PI-facing(d.p,p);d.aim.copy(d.p);
      if(!g.combat||g.t<1||d.p.distanceTo(p)>206){d.charge=0;continue}
      d.cool-=dt;d.charge=clamp(1-d.cool);
      if(d.cool<=0){
        const point=vertical(p,g.form===1?9:1);
        if(g.boost||abs(g.speed)>15)point.addScaledVector(dir,-10);
        else hurt(3);
        fx.beam(d.p,point,.54,0xff5310,.28);fx.burst(point,1,false,false);
        d.cool=6.6+i*.41;
      }
    }
  }
  function fire(dt){
    g.lock=null;
    if(g.t<1||g.form===0||g.end)return;
    const origin=vertical(p,g.form===1?11:0);
    let best=Infinity;
    for(const e of enemies){
      if(e.hp<=0||!e.root.visible)continue;
      const delta=e.aim.clone().sub(origin),dist=delta.length(),dot=delta.normalize().dot(dir);
      if(dist>(g.form===2?420:327)||dot<(g.form===2?.71:.34))continue;
      const score=dist+(1-dot)*84+(e.boss?18:0);
      if(score<best){best=score;g.lock=e}
    }
    if(g.reload>0||!down('Space','KeyJ'))return;
    const side=(g.gun++)%2?1:-1;
    const socket=g.form===1?vec(side*4.28,10.21,-4.73):vec(side*3.64,-.35,-1);
    const a=hero.root.localToWorld(socket);
    const end=g.lock?g.lock.aim.clone():origin.addScaledVector(dir,308);
    const ray=new T.Ray(a,end.clone().sub(a).normalize()),box=new T.Box3(),test=vec();
    let wall=false,range=a.distanceTo(end);
    for(const b of city.buildings){
      if(!b.alive)continue;
      box.min.set(b.x-b.w*.5,0,b.z-b.d*.5);box.max.set(b.x+b.w*.5,b.h,b.z+b.d*.5);
      if(ray.intersectBox(box,test)&&test.distanceTo(a)<range){
        range=test.distanceTo(a);end.copy(test);wall=true;
      }
    }
    fx.beam(a,end,.47,0x36caff,.135);fx.flash(a,4.5,0x3acaff,.13);
    fx.burst(end,g.lock?1.9:1.16,true,false);
    g.reload=.134;g.fire=1;sound('shoot');
    if(wall)collapse(end,5,.51);
    else if(g.lock)hit(g.lock,g.form===1?16:14);
    if(g.form===2&&g.progress===0&&g.lock)g.progress=1;
  }
  function updateGoal(){
    if(g.progress<2){
      const q=vertical(boss.p,67);
      q.addScaledVector(ahead(g.yaw+PI/2),Math.min(38,flat(boss.p,p)*.16));q.y=53;
      g.waypoint=q;
    }
  }
  function positionModels(dt){
    hero.root.position.copy(p);
    hero.root.rotation.set(g.pitch,-g.yaw,g.roll,'YXZ');
    hero.update({dt,time:g.time,form:g.form,from:g.from,t:g.t,speed:g.speed,steer:g.steer,boost:g.boost,fire:g.fire,slam:g.slam});
    for(const e of enemies)if(e.root.visible){
      e.update({time:g.time+e.index,dt,walk:e.walk,charge:e.charge,phase:e.phase,hit:e.hit,dead:e.dead});
    }
  }
  function cameraMove(dt){
    const [car,mech,jet]=g.weights,intro=g.intro;
    const spin=sin(PI*g.t);
    const close=mech*smooth(clamp((135-flat(p,boss.p))/97))*clamp(1-boss.dead);
    const arc=g.calm?0:spin*(g.form===1?-.76:.68);
    if(!g.drag&&g.orbitHold<=0){g.orbit=ease(g.orbit,0,4,dt);g.orbitY=ease(g.orbitY,0,4,dt)}
    g.viewYaw+=angle(g.yaw-g.viewYaw)*(1-Math.exp(-dt*(g.calm?18:10)));
    const a=g.viewYaw+g.orbit+arc,back=ahead(a),right=ahead(a+PI/2);
    const narrow=clamp((1.54-camera.aspect)/.89);
    const setback=(car*(10.45-1.8*intro)+mech*33.2+close*5+jet*31+spin*9)*(1+narrow*.61);
    const side=(car*3.40*intro+mech*7.9+close*1.85)*(1-narrow*.51);
    const height=car*(3.45-1.13*intro)+mech*13.9-close*2.5+jet*10.3+spin*2.2;
    const pitch=(jet*(g.pitch*.63))+g.orbitY;
    const target=vertical(p,car*(1.25+.25*intro)+mech*10.9+close*4.65+jet*1.75+spin*1.4);
    target.addScaledVector(right,mech*7.92*(1-narrow*.76)+close*.47-car*.53*intro*(1-narrow));
    target.addScaledVector(back,car*(4-2.1*intro)+mech*9+jet*13);
    target.y+=Math.sin(pitch)*(8+jet*6);
    const pos=camera.position;
    pos.copy(p).addScaledVector(back,-setback*cos(pitch)).addScaledVector(right,side);
    pos.y+=height-setback*sin(pitch);
    pos.y=max(.46,pos.y);
    if(!g.calm&&g.shake>.001){
      const strength=g.shake*g.shake*(car*.24+mech*1.08+jet*.75);
      pos.x+=sin(g.time*134)*strength;pos.y+=cos(116*g.time)*strength;
      target.x+=cos(g.time*127)*strength*.37;
    }
    const fov=car*(53+min(abs(g.speed)/8,9))+mech*60+close*10+jet*61+(g.calm?0:(g.boost?7:0)+spin*5);
    g.fov=ease(g.fov,fov,6.5,dt);camera.fov=g.fov;camera.updateProjectionMatrix();
    camera.lookAt(target);camera.rotateZ((g.roll*jet*.21+g.steer*car*.027)*(g.calm?0:1));
    camera.updateMatrixWorld();
    city.occlude(pos,vertical(p,car*.75+mech*9));
  }
  function step(raw){
    if(g.paused)return;
    const dt=raw*(g.lag>0?.19:1);
    g.time+=dt;if(g.started&&!g.end)g.elapsed+=dt;
    g.hurt=max(0,g.hurt-raw*2.7);g.shake=max(0,g.shake-raw*1.58);
    g.lag=max(0,g.lag-raw);
    g.orbitHold-=dt;
    for(const [name,s] of [['fire',6.8],['slam',2.15],['reload',1],['pulse',1],['invuln',1]])g[name]=max(0,g[name]-s*dt);
    for(const e of enemies)e.hit=max(0,e.hit-6*dt);
    if(g.end){
      g.finish-=dt;
      if(g.finish<=0){onEnd(g.end);return}
      if(g.end==='win')p.addScaledVector(dir,dt*g.speed);
    }else {
      if(g.started)g.intro=ease(g.intro,0,3.3,dt);
      if(g.t<1)morph(dt);else move(dt);
      g.rest+=dt;
      if(g.rest>6)g.hp=min(100,g.hp+dt*4);
      dir.copy(ahead(g.yaw,g.pitch));
      hostiles(dt);checkGate();explore.update(g);
      hero.root.position.copy(p);hero.root.rotation.set(g.pitch,-g.yaw,g.roll,'YXZ');
      fire(dt);
    }
    updateGoal();positionModels(dt);city.update(dt,g.time,p);
  }
  function render(dt,display=true) {
    cameraMove(dt);fx.update(g,dt,camera);
    hud.update(g,camera,dt);if(display)world.render(g.time,p,dir);
  }
  reset();
  return {g,step,render,transform,returnToRoute,pulse,reset};
}
