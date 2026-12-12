export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
export const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
export const mix=(a,b,k)=>a+(b-a)*k;
export const approach=(a,b,rate,dt)=>mix(a,b,1-Math.exp(-rate*dt));
export const gates=[[-23,105,-283],[25,65,-650],[-20,137,-1040]];
export const radius=22, bossZ=-1560;
export const newFlight=(phase='menu',demo=false)=>({
  phase, demo, time:0,elapsed:0,altitude:38,x:0,z:120,vx:0,vy:0,vz:0,bank:0,pitch:0,
  speed:0,hp:100,heat:0,boost:0,power:.35,recoil:0,shake:0,range:0,threat:0,
  damage:0,impact:0,gate:0,got:0,gateFlash:0,passed:false,locked:null,evade:0,
  hit:0,critical:0,shots:0,hits:0,chain:0,overload:false,cool:0,boss:300,beat:0,engine:0,
  yaw:0,look:0,aimX:0,aimY:0,flash:0,bx:0,bz:bossZ,death:0,rise:0,
  fall:0,eye:0,charge:0,end:false,side:1,attackTimer:0,boosted:false
});
export function setPhase(s,phase){s.phase=phase;s.elapsed=0}
const saw=x=>Math.min(1,Math.max(-1,x));
function autopilot(s){
  let x=0,y=92,fire=false,boost=false;
  let t=s.elapsed;
  if(s.phase==='flight'){
    const i=s.gate, [tx,ty]=gates[i]||[5,75];
    x=tx;y=ty;
    boost=s.time>5.57&&s.time<8.26;
  }
  if(s.phase==='fight'){
    x=t<1.04?-16:t<3.64?57:t<6.26?-54:26;
    y=t<2.4?77:t<4?51:t<6?86:57;
    fire=t>.5 && (t-.5)%2.96<2.03;
  }
  return {x:saw((x-s.x)*.065),y:saw((y-s.altitude)*.069),fire,boost,
    aimX:.37*Math.sin(s.time*1.78),aimY:.37*Math.cos(s.time*1.05),assist:true}
}
// Fixed simulation steps keep input, the cinematic and audio cue sheet in sync.
export function advance(s,dt,input,io){
  const emit=(id,v,u)=>io.sound.cue(s.time,id,v,u);
  const prev=s.elapsed, oldX=s.x,oldY=s.altitude,oldZ=s.z;
  s.time+=dt;s.elapsed+=dt;
  const t=s.elapsed;
  const cross=at=>prev<at&&t>=at;
  for(const [k,decay] of Object.entries({recoil:13,shake:6.4,damage:4.5,impact:10,hit:17,flash:4.5})){
    s[k]*=Math.exp(-dt*decay);
  }
  for(const k of ['critical','evade','gateFlash','cool'])s[k]=Math.max(0,s[k]-dt);
  if(s.phase==='menu'){s.power=.86;s.altitude=116;return}
  if(s.phase==='done'||s.phase==='lost'){s.end=true;return}
  const i=s.demo?autopilot(s):input;
  const launch=s.phase==='launch',cruise=s.phase==='flight',fight=s.phase==='fight';
  if(launch||cruise||fight){
    if(s.time>=s.beat*.125+1.33){emit('beat',s.beat++,fight?1:0)}
  }
  if(s.time>s.engine){
    emit('engine',s.speed/195,s.phase==='finale'?.14:Math.min(1.38,.65*s.power+s.speed*.004));
    s.engine=s.time+.08;
  }
  s.power=.35+.65*ease(s.time/1.28);
  if(launch){
    if(cross(1.16)){s.shake=.89;emit('lift');s.impact=.08}
    const lift=ease((t-1.14)/1.58);
    s.altitude=38-2.5*Math.sin(Math.PI*ease(t/1.16))+lift*54;
    s.look=.154*Math.sin(Math.PI*lift)-.079*lift;
    s.vz=ease((t-1.72)/1.1)*142;
    s.vy=52*Math.sin(Math.PI*lift);
    s.z-=s.vz*dt;
    if(t>=2.82)setPhase(s,'flight');
  }
  if(cruise||fight){
    const thrust=i.boost && (cruise || !!(i.x||i.y));
    if(thrust&&!s.boosted)emit('dash',i.x);
    s.boosted=thrust;
    s.boost=approach(s.boost,thrust?1:0,5,dt);
    const lateral=fight?78:48;
    s.vx=approach(s.vx,i.x*(lateral+s.boost*43),8,dt);
    s.vy=approach(s.vy,i.y*(54+29*s.boost),8,dt);
    const xmax=cruise?43:106;
    s.x=clamp(s.x+dt*s.vx,-xmax,xmax);
    s.altitude=clamp(s.altitude+s.vy*dt,35,212);
    if(Math.abs(s.x)===xmax)s.vx=0;
    if(s.altitude===35||s.altitude===212)s.vy=0;
    s.bank=approach(s.bank,saw(s.vx/62),5,dt);
    s.pitch=approach(s.pitch,saw(s.vy/58),5,dt);
    s.aimX=approach(s.aimX,i.aimX,39,dt);s.aimY=approach(s.aimY,i.aimY,39,dt);
    s.vz=Math.min(142+s.boost*65,Math.max(0,(s.z+1355)*1.26));
    s.z-=s.vz*dt;
  }
  s.speed=Math.hypot(s.vx,s.vy,s.vz);
  if(cruise){
    s.yaw=approach(s.yaw,-.41*i.aimX-s.vx*.0015,3,dt);
    s.look=approach(s.look,-.074-.27*i.aimY+s.pitch*.16,3.2,dt);
    let target=gates[s.gate];
    if(target){
      const [x,y,z]=target;
      s.range=s.z-z;
      if(s.range<=0){
        s.passed=Math.hypot(s.x-x,s.altitude-y)<=radius;
        s.gateFlash=1;s.gate++;
        if(s.passed){s.got++;s.flash=1;emit('gate',Math.sign(x))}
        else emit('pass',Math.sign(x-s.x));
      }
    }else s.range=s.z-bossZ;
    if(s.z<=-1190){setPhase(s,'fight');s.attackTimer=.65}
  }
  if(fight){
    s.bx=32*Math.sin(t*1.12);
    s.bz=bossZ+23*Math.sin(t*1.84);
    s.range=Math.hypot(s.bx-s.x,60-s.altitude,s.z-s.bz-41);
    s.attackTimer-=dt;
    if(!s.locked&&s.attackTimer<=0){
      s.locked={x:s.x,y:s.altitude};s.attackTimer=1.15;emit('alert');
    }
    if(s.locked){
      s.charge=clamp(1-s.attackTimer/1.15);
      s.threat=1-Math.min(1,Math.hypot(s.locked.x-s.x,s.locked.y-s.altitude)/26);
      if(s.attackTimer<=0){
        emit('enemy');io.attack(s.locked);
        if(s.threat>0){
          s.hp=Math.max(0,s.hp-35);s.damage=1;s.shake=1;emit('damage');
          if(s.hp===0){setPhase(s,'lost');emit('down');emit('engine',0,0);s.end=true;return}
        }else{s.evade=.7;s.shake=.22;emit('pass',Math.sign(s.locked.x-s.x))}
        s.locked=null;s.charge=s.threat=0;s.attackTimer=1.43;
      }
    }
    s.heat=clamp(s.heat-(s.overload?.65:i.fire?.08:.48)*dt);
    if(s.heat<.06)s.overload=false;
    if(i.fire&&!s.overload&&s.cool===0){
      s.side=-s.side;s.cool=.155;
      const quality=io.fire(i.assist);
      s.recoil=1;s.shake=Math.max(.16,s.shake);s.shots++;
      s.heat=clamp(s.heat+.079);if(s.heat>=.999)s.overload=true;
      emit('shot',s.side,Math.sin(s.shots*13));
      if(quality>0){
        emit('hit');s.chain++;s.hits++;
        s.hit=quality===2?.95:.42;
        if(quality===2)s.critical=.13;
        s.boss=Math.max(0,s.boss-(quality===2?6.7:2.55)*(1+.14*s.got));
        if(s.boss<=0){
          setPhase(s,'break');s.locked=null;s.charge=s.threat=0;
          s.shake=.99;s.impact=.52;emit('break');io.burst('break');
          s.origin={x:s.x,y:s.altitude,z:s.z,bx:s.bx,bz:s.bz};
        }
      }else s.chain=0;
    }
  }
  if(s.phase==='break'&&!fight){
    const k=ease(t/1.8);
    s.death=ease(t/1.6);s.bank*=Math.exp(-3*dt);s.vx*=.95;s.vy*=.95;s.vz*=.95;
    s.heat=Math.max(0,s.heat-dt*.56);s.boost*=.951;
    s.x=mix(s.origin.x,0,k);s.altitude=mix(s.origin.y,69,k);
    s.z=mix(s.origin.z,-1390,k);
    if(cross(.35)||cross(.72))io.burst('debris');
    if(t>=226/120-1e-6){setPhase(s,'finale');emit('drop')}
  }
  if(s.phase==='finale'&&s.elapsed>0){
    s.fall=clamp((t/.72)**2);
    s.rise=ease((t-.67)/2.12);
    s.z=-1390-120*ease((t-.45)/2.53);s.altitude=69+41*ease((t-.7)/2.21);
    if(cross(.72)){s.shake=1.8;s.impact=.27;emit('land');io.burst('land')}
    if(cross(1.8)){emit('eye');s.eye=1;s.shake=.42}
    s.range=Math.hypot(-1730-s.z+98,431-s.altitude);
    if(t>=3-1e-6){setPhase(s,'done');emit('engine',0,0);s.end=true}
  }
  if(s.phase==='break'||s.phase==='finale'||s.phase==='done')
    s.speed=Math.hypot(s.x-oldX,s.altitude-oldY,s.z-oldZ)/dt;
}
