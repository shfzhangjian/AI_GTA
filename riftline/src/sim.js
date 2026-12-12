// Shared, deterministic-in-time arena rules. No renderer or network dependencies.
import { MAPS } from './maps.js';
import { ROLES, roleId, SLIDE_TIME, SLIDE_CD, SLIDE_EYE, DASH_TIME } from './roles.js';

export const TICK = 1/30, EYE = 1.62, MAX_TIME = 300, LIMIT = 30, COOLDOWN = 12, RESPAWN = 3;
// Arcade stats and model keys are shared by solo and multiplayer.
export const GRENADE = -1;
export const WEAPONS = [
  {key:'ar', name:'AR-27', title:'霜刃', type:'突击步枪', mode:'全自动', auto:true, mag:30, rate:10, reload:1.65, damage:26, spread:.008, fov:50},
  {key:'vx', name:'VX-9', title:'雨燕', type:'冲锋枪', mode:'全自动', auto:true, mag:40, rate:14, reload:1.45, damage:19, spread:.014, fov:55},
  {key:'sr', name:'SR-82', title:'长夜', type:'狙击步枪', mode:'半自动', scope:true, mag:8, rate:1.35, reload:2.2, damage:82, spread:.023, fov:23},
  {key:'awm', name:'AWM', title:'苍隼', type:'重型狙击', mode:'单发', scope:true, mag:5, rate:.72, reload:2.75, damage:105, spread:.036, fov:17},
  {key:'nova', name:'NX-6', title:'熔星', type:'近程脉冲', mode:'单发', mag:6, rate:3.4, reload:1.6, damage:68, range:18, spread:.017, fov:59},
  {key:'volt', name:'VT-12', title:'极光', type:'光束连发', mode:'全自动', auto:true, mag:36, rate:16, reload:1.25, damage:16, spread:.011, fov:48},
  {key:'titan', name:'TK-50', title:'磐石', type:'重型压制', mode:'全自动', auto:true, mag:80, rate:7, reload:2.9, damage:33, spread:.019, fov:53},
];
const R = .36, HEIGHT = 1.85, TAU = 2*Math.PI;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const num = (x, fallback = 0) => Number.isFinite(x) ? x : fallback;
const dist = (a,b) => Math.hypot(a.x-b.x, a.z-b.z);
const random = () => Math.random() * 2 - 1;
const validWeapon = i => Number.isInteger(i) && i >= 0 && i < WEAPONS.length;
const decay = (n, dt) => n - dt < 1e-6 ? 0 : n - dt;
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
const aiNames = ['KITE','PULSE','EMBER','POLAR','HUSH','VECTOR','RUNE','MIST'];
const eyeHeight = p => p.slide>0 ? SLIDE_EYE : EYE;
const centerHeight = p => p.slide>0 ? SLIDE_EYE*.72 : 1.23;
const nearby = (a,b) => Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<=10;
// Each squad has an anchor, a runner, a medic and a disruptor.
const botStyles = [
  {spacing:12,strafe:.27,slide:.052},
  {spacing:7,strafe:.72,slide:.18},
  {spacing:17,strafe:.42,slide:.065},
  {spacing:8,strafe:.54,slide:.12}
];
const controls = (p) => ({forward:0,right:0,yaw:p.yaw,pitch:p.pitch,fire:false,ads:false});

// The client chooses one integer in each slot. Only the simulation derives bonuses.
export function cleanMods(input) {
  return WEAPONS.map((_,i)=>{
    const row=Array.isArray(input) ? input[i] : null;
    return [0,1,2].map(slot=>{
      const choice=Array.isArray(row) ? row[slot] : 0;
      return Number.isInteger(choice) && choice>=1 && choice<=3 ? choice : 0;
    });
  });
}

export function statsFor(index,mods) {
  const base=WEAPONS[validWeapon(index) ? index : 0];
  const [core,charge,motion]=Array.isArray(mods) ? mods : [];
  const w={...base,speed:1,jump:1,regenDelay:5,heal:0,refund:0};
  if (core===1) w.damage=Math.round(base.damage*1.1);
  if (core===2) w.rate=base.rate*1.1;
  if (core===3) w.heal=12;
  if (charge===1) w.mag=Math.round(base.mag*1.25);
  if (charge===2) w.reload=base.reload*.8;
  if (charge===3) w.refund=Math.min(base.mag,Math.max(1,Math.round(base.mag*.2)));
  if (motion===1) w.speed=1.09;
  if (motion===2) w.jump=1.15;
  if (motion===3) w.regenDelay=3.5;
  return w;
}

function equip(p,index) {
  p.weapon=index;
  p.mods=p.loadouts[index];
  p.stats=p.variants[index];
}

// Ray v need not be normalized. Rays behind or parallel to an outside face miss.
function entry(x,y,z,dx,dy,dz,x0,x1,y0,y1,z0,z1) {
  let near=0, far=Infinity;
  if (Math.abs(dx)<1e-8) {
    if (x<x0 || x>x1) return Infinity;
  } else {
    const a=(x0-x)/dx, b=(x1-x)/dx;
    near=Math.max(near, Math.min(a,b)); far=Math.min(far, Math.max(a,b));
    if (near>far) return Infinity;
  }
  if (Math.abs(dz)<1e-8) {
    if (z<z0 || z>z1) return Infinity;
  } else {
    const a=(z0-z)/dz, b=(z1-z)/dz;
    near=Math.max(near, Math.min(a,b)); far=Math.min(far, Math.max(a,b));
    if (near>far) return Infinity;
  }
  if (Math.abs(dy)<1e-8) {
    if (y<y0 || y>y1) return Infinity;
  } else {
    const a=(y0-y)/dy, b=(y1-y)/dy;
    near=Math.max(near, Math.min(a,b)); far=Math.min(far, Math.max(a,b));
  }
  return near<=far ? near : Infinity;
}

class Arena {
  constructor(data) {
    this.hw=data.width/2;
    this.hd=data.depth/2;
    this.boxes=data.boxes.map(({x,z,w,d,h}) => ({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h}));
    this.spawns=data.spawns;
    this.routes=new Map();
    this.w=Math.floor(data.width);
    this.nodes=Array.from({length:this.w*Math.floor(data.depth)},(_,i)=>{
      const x=i%this.w+.5-this.hw, z=Math.floor(i/this.w)+.5-this.hd;
      if (this.blocker(x,0,z,R+.08)) return null;
      return {i,x,z,edges:[]};
    });
    for (const n of this.nodes) {
      if (!n) continue;
      for (const i of [n.i-1,n.i+1,n.i-this.w,n.i+this.w]) {
        const to=this.nodes[i];
        if (to && Math.abs(n.x-to.x)<=1 && this.walkable(n,to)) n.edges.push(i);
      }
    }
  }
  blocker(x,y,z,r=R) {
    for (const b of this.boxes) {
      if (y<b.h && x>b.x0-r && x<b.x1+r && z>b.z0-r && z<b.z1+r) return b;
    }
  }
  trace(x,y,z,dx,dy,dz,max=150,r=0) {
    let t=max;
    if (dy<0) t=Math.min(t,-y/dy);
    if (dx!==0) t=Math.min(t,(Math.sign(dx)*this.hw-x)/dx);
    if (dz!==0) t=Math.min(t,(Math.sign(dz)*this.hd-z)/dz);
    for (const b of this.boxes) {
      const d=entry(x,y,z,dx,dy,dz,b.x0-r,b.x1+r,0,b.h,b.z0-r,b.z1+r);
      if (d<t) t=d;
    }
    return t;
  }
  visible(a,b,h=centerHeight(b)) {
    const eye=a.y+eyeHeight(a);
    return this.trace(a.x,eye,a.z,b.x-a.x,b.y+h-eye,b.z-a.z,1)>=1;
  }
  walkable(a,b) {
    // Characters standing flush against a wall must still be able to route away.
    return this.trace(a.x,.02,a.z,b.x-a.x,0,b.z-a.z,1,R-1e-5)>=1;
  }
  closest(p) {
    const i=Math.floor(p.x+this.hw)+Math.floor(p.z+this.hd)*this.w;
    const direct=this.nodes[i];
    if (direct) return direct;
    let best=null, min=Infinity;
    for (const n of this.nodes) {
      if (!n || !n.edges.length) continue;
      const d=(n.x-p.x)**2+(n.z-p.z)**2;
      if (d<min && this.walkable(p,n)) { min=d; best=n; }
    }
    return best;
  }
  // Cache a bounded set of reverse flood fills so teammates can share routes.
  toward(start,goal) {
    if (this.walkable(start,goal)) return goal;
    const a=this.closest(start), b=this.closest(goal);
    if (!a || !b) return goal;
    let next=this.routes.get(b.i);
    if (!next) {
      next=new Int32Array(this.nodes.length).fill(-1);
      const queue=[b.i];
      next[b.i]=b.i;
      for (let i=0; i<queue.length; i++) {
        for (const j of this.nodes[queue[i]].edges) {
          if (next[j]!==-1) continue;
          next[j]=queue[i]; queue.push(j);
        }
      }
      if (this.routes.size>=40) this.routes.delete(this.routes.keys().next().value);
      this.routes.set(b.i,next);
    }
    let waypoint=a;
    for (let i=0;i<12;i++) {
      const n=this.nodes[next[waypoint.i]];
      if (!n || n===waypoint || !this.walkable(start,n)) break;
      waypoint=n;
    }
    return waypoint;
  }
}

export class Match {
  constructor({map=0,difficulty=1}={}) {
    this.map=Number.isInteger(map) && MAPS[map] ? map : 0;
    this.difficulty=[0,1,2].includes(difficulty) ? difficulty : 1;
    this.arena=new Arena(MAPS[this.map]);
    this.nextId=1;
    this.players=Array.from({length:8}, (_,slot)=>this.makeBot(slot));
    this.reset();
  }
  makeBot(slot) {
    return {slot,id:this.nextId++,name:aiNames[slot],bot:true,team:slot%2,role:Math.floor(slot/2),loadouts:cleanMods(),weapon:[0,4,5,1,6,0,2,6][slot]};
  }
  reset() {
    this.events=[]; this.time=0; this.score=[0,0];
    this.ended=false; this.winner=-1; this.grenades=[];
    for (const p of this.players) {
      p.kills=p.deaths=0;
      this.spawn(p,true);
    }
  }
  join(name,weapon=0,mods,role=0) {
    const balance=this.players.reduce((a,p)=>a+(p.bot?0:p.team===0?1:-1),0);
    const slot=this.players.findIndex(p=>p.bot && p.team===(balance<=0?0:1));
    if (slot<0) throw new Error('房间已满，最多容纳 8 人');
    name=typeof name==='string'?Array.from(name.replace(/[\u0000-\u001f\u007f<>\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,16).join(''):'';
    const id=this.nextId++;
    const base=name;
    for(let n=2;this.players.some(q=>q.name===name);n++)name=base+' '+n;
    const p={slot,id,name:name||'访客 '+id,team:slot%2,bot:false,role:roleId(role),loadouts:cleanMods(mods),weapon:validWeapon(weapon)?weapon:0,kills:0,deaths:0};
    this.players[slot]=p;
    this.spawn(p,this.time<.25);
    return p.id;
  }
  leave(id) {
    const i=this.players.findIndex(p=>p.id===id && !p.bot);
    if (i<0) return;
    const bot=this.players[i]=this.makeBot(i);
    bot.kills=bot.deaths=0;
    this.spawn(bot);
  }
  spawn(p,initial=false) {
    p.variants??=p.loadouts.map((mods,i)=>statsFor(i,mods));
    equip(p,p.weapon);
    const points=this.arena.spawns[p.team];
    let s=points[Math.floor(p.slot/2)%points.length];
    if (!initial) {
      let best=-Infinity;
      for (const point of points) {
        let nearest=40, value=Math.random() * 2;
        for (const q of this.players) {
          if (q===p || !q.hp) continue;
          const d=dist(point,q);
          if (d<1.4) value-=80;
          if (q.team!==p.team) nearest=Math.min(nearest,d);
        }
        if (value+nearest>best) {best=value+nearest; s=point;}
      }
    }
    Object.assign(p,{x:s.x,y:0,z:s.z,vx:0,vy:0,vz:0,yaw:s.yaw,pitch:0,
      armor:ROLES[p.role].armor,maxArmor:ROLES[p.role].armor,
      skillCD:initial?0:(p.skillCD??0),slideCD:0,slide:0,dash:0,guard:0,slow:0,dirX:0,dirZ:0,
      hp:100,respawn:0,shield:initial?1:2,reload:0,grenade:0,ads:false,sprint:false,
      ready:0,carry:0,ground:true,lastHit:-20,clips:p.variants.map(w=>w.mag),
      botState:{think:0,target:null,way:null,react:0,missX:0,missY:0,phase:random()*3}});
    p.input=controls(p);
    this.events.push({type:'spawn',id:p.id});
  }
  input(id,data) {
    const p=this.players.find(q=>q.id===id);
    if (!p || p.bot || !p.hp || !data || this.ended) return;
    const c=p.input;
    c.forward=clamp(num(data.forward),-1,1);
    c.right=clamp(num(data.right),-1,1);
    c.yaw=num(data.yaw,p.yaw)%TAU;
    c.pitch=clamp(num(data.pitch,p.pitch),-1.54,1.54);
    c.sprint=!!data.sprint;
    c.ads=!!data.ads;
    c.press ||= !!data.fire && !c.fire;
    c.fire=!!data.fire;
    c.jump ||= !!data.jump;
    c.grenade ||= !!data.grenade;
    c.reload ||= !!data.reload;
    // Keep short taps until the next simulation tick, never repeat a held key.
    c.skill ||= data.skill===true && !c.skillDown;
    c.slide ||= data.slide===true && !c.slideDown;
    c.skillDown=data.skill===true;
    c.slideDown=data.slide===true;
    if (validWeapon(data.weapon)) c.weapon=data.weapon;
    p.inputTime=this.time;
  }
  think(p,dt) {
    const b=p.botState, c=p.input;
    const reach=p.stats.range ?? 46, style=botStyles[p.role];
    const skill=p.team===0 && this.players.filter(q=>!q.bot).length===1 ? 1 : this.difficulty;
    b.think-=dt;
    if (b.think<=0) {
      b.think=.16+Math.random()*.12;
      let nearest=Infinity, best=Infinity, seek, target;
      for (const q of this.players) {
        if (!q.hp || q.team===p.team) continue;
        const d=dist(p,q);
        if (d<nearest) {nearest=d; seek=q;}
        const exposure=d-(q===b.target?5:0);
        if (exposure<best && d<reach && this.arena.visible(p,q)) { best=exposure; target=q; }
      }
      if (target!==b.target) b.react=this.time+[.72,.45,.26][skill]+Math.random()*.15;
      b.target=target;
      if (!p.skillCD) {
        if (p.role===0) c.skill=p.armor<p.maxArmor*.66 && !!target;
        if (p.role===1) c.skill=!p.slide && !!target && dist(p,target)>7 && dist(p,target)<20;
        if (p.role===2) c.skill=this.players.some(q=>q.team===p.team && q.hp>0 && q.hp<=76 && nearby(p,q));
        if (p.role===3) c.skill=this.players.some(q=>q.team!==p.team && q.hp>0 && !q.slow && nearby(p,q));
      }
      if (target) {
        const error=[.064,.039,.025][skill]+.12/Math.max(3,dist(p,target));
        b.missX=random()*error; b.missY=random()*error*.74;
        if (best>9 && best<23 && p.grenade===0 && Math.random()<.018) c.grenade=true;
      }
      if (!target) {
        if (p.role===2 && !p.skillCD && !c.skill) {
          const ally=this.players.find(q=>q.team===p.team && q!==p && q.hp && q.hp<=76 && dist(p,q)<24);
          if (ally) seek=ally;
        }
        b.way=seek ? this.arena.toward(p,seek) : null;
        if (p.clips[p.weapon]<p.stats.mag*.35) c.reload=true;
      }
      const goal=target||b.way;
      if (!p.slideCD && !p.dash && !c.skill && goal && dist(p,goal)>6 && Math.random()<style.slide) c.slide=true;
    }
    const q=b.target?.hp ? b.target : null;
    const aim=q || b.way;
    c.press=c.fire=c.sprint=c.ads=false;
    c.forward=c.right=0;
    if (!aim) return;
    const d=dist(p,aim);
    const desired=Math.atan2(p.x-aim.x,p.z-aim.z)+(q ? b.missX : 0);
    const diff=angle(desired-p.yaw);
    c.yaw=angle(p.yaw+clamp(diff,-dt*5,dt*5));
    c.pitch=q ? Math.atan2(q.y+centerHeight(q)-p.y-eyeHeight(p),d)+b.missY : 0;
    if (q) {
      c.forward=d>Math.min(style.spacing,reach*.55) ? .69 : d<5 ? -.4 : .05;
      c.right=style.strafe*Math.sin(this.time*2.1+b.phase);
      const cycle=(this.time+b.phase+10)%1.8;
      c.ads=true;
      c.fire=this.time>b.react && Math.abs(diff)<.12 && cycle<[.78,1.16,1.5][skill];
      c.press=c.fire && p.ready===0;
      if (c.grenade) c.pitch=.32;
    } else if (d>.16) {
      c.forward=Math.cos(diff)*.88; c.right=-Math.sin(diff)*.88;
      c.sprint=d>6 && !p.reload;
    }
  }
  lockDirection(p) {
    const {yaw,right,forward}=p.input;
    const length=Math.hypot(forward,right);
    const f=length ? forward/length : 1, r=length ? right/length : 0;
    p.dirX=r*Math.cos(yaw)-f*Math.sin(yaw);
    p.dirZ=-f*Math.cos(yaw)-r*Math.sin(yaw);
  }
  activate(p) {
    if (p.skillCD || !p.hp) return;
    const {id,role,x,y,z}=p;
    p.skillCD=ROLES[role].cd;
    if (role===0) {
      p.armor=p.maxArmor;
      p.guard=4;
    } else if (role===1) {
      p.slide=0;
      p.dash=DASH_TIME;
      this.lockDirection(p);
    } else {
      for (const q of this.players) {
        if (!q.hp || !nearby(p,q)) continue;
        if (role===2 && q.team===p.team) q.hp=Math.min(100,q.hp+40);
        if (role===3 && q.team!==p.team) q.slow=3;
      }
    }
    this.events.push({type:'skill',id,role,x,y,z});
  }
  move(p,dt) {
    const c=p.input;
    p.yaw=c.yaw; p.pitch=c.pitch;
    p.ads=c.ads && !p.reload;
    if (c.jump && p.ground) {
      p.slide=0;
      p.vy=6.3*p.stats.jump;
      p.ground=false;
    } else if (c.slide && p.ground && !p.slideCD && !p.dash) {
      p.slide=SLIDE_TIME;
      p.slideCD=SLIDE_CD;
      this.lockDirection(p);
      this.events.push({type:'slide',id:p.id,x:p.x,y:p.y,z:p.z});
    }
    p.sprint=c.sprint && c.forward>0 && !c.fire && !p.ads && !p.reload && !p.slide && !p.dash;
    const factor=p.stats.speed*(p.slow ? .6 : 1);
    if (p.dash || p.slide) {
      const speed=factor*(p.dash ? 22 : 5+7*p.slide/SLIDE_TIME);
      p.vx=p.dirX*speed;
      p.vz=p.dirZ*speed;
    } else {
      const speed=factor*(p.sprint?8:p.ads?3.1:5.4)/Math.max(1,Math.hypot(c.forward,c.right));
      const k=1-Math.exp(-(p.ground?21:8)*dt);
      const sn=Math.sin(p.yaw), cs=Math.cos(p.yaw);
      p.vx+=((c.right*cs-c.forward*sn)*speed-p.vx)*k;
      p.vz+=((-c.forward*cs-c.right*sn)*speed-p.vz)*k;
    }
    // Split fast motion into short sweeps, including diagonal movement at corners.
    const a=this.arena;
    const n=Math.max(1,Math.ceil(Math.hypot(p.vx,p.vz)*dt/R));
    for (let i=0;i<n;i++) {
      const x=clamp(p.x+p.vx*dt/n,R-a.hw,a.hw-R);
      const bx=a.blocker(x,p.y,p.z);
      if (!bx) p.x=x;
      else {p.x=p.vx>0?bx.x0-R:bx.x1+R; p.vx=0;}
      const z=clamp(p.z+p.vz*dt/n,R-a.hd,a.hd-R);
      const bz=a.blocker(p.x,p.y,z);
      if (!bz) p.z=z;
      else {p.z=p.vz>0?bz.z0-R:bz.z1+R; p.vz=0;}
    }
    p.vy-=18*dt;
    let floor=0;
    if (p.y>0) {
      for (const b of a.boxes) {
        if (p.y>=b.h && p.x>b.x0-R && p.x<b.x1+R && p.z>b.z0-R && p.z<b.z1+R) floor=Math.max(floor,b.h);
      }
    }
    p.y+=p.vy*dt;
    p.ground=p.y<=floor;
    if (p.ground) {p.y=floor;p.vy=0;}
  }
  hurt(p,q,damage,weapon,head,x,y,z) {
    if (!q.hp || q.shield || this.ended || (p.team===q.team && p!==q)) return;
    const amount=Math.round(damage*(q.guard ? .5 : 1));
    if (amount<=0) return;
    const absorbed=Math.min(q.armor,amount);
    q.armor-=absorbed;
    const broken=absorbed>0 && q.armor===0;
    damage=Math.min(q.hp,amount-absorbed);
    q.hp-=damage; q.lastHit=this.time;
    this.events.push({type:'hit',id:p.id,target:q.id,damage,absorbed,broken,head,x,y,z});
    if (!q.hp) {
      q.deaths++;
      q.respawn=RESPAWN;
      q.vx=q.vy=q.vz=q.reload=0;
      q.slide=q.dash=q.guard=q.slow=0;
      q.ads=q.sprint=false;
      if (p!==q) {
        p.kills++;
        this.score[p.team]++;
        if (p.hp && weapon===p.weapon) {
          p.hp=Math.min(100,p.hp+p.stats.heal);
          p.clips[weapon]=Math.min(p.stats.mag,p.clips[weapon]+p.stats.refund);
        }
      }
      this.events.push({type:'kill',id:p.id,target:q.id,weapon,head});
      if (this.score[p.team]>=LIMIT) this.finish();
    }
  }
  shoot(p) {
    const w=p.stats;
    p.ready=1/w.rate-p.carry; p.shield=0;
    p.clips[p.weapon]--;
    const spread=p.ads ? .0007 : w.spread;
    const yaw=p.yaw+random()*spread, pitch=p.pitch+random()*spread;
    const dx=-Math.sin(yaw)*Math.cos(pitch),dy=Math.sin(pitch),dz=-Math.cos(yaw)*Math.cos(pitch);
    const x=p.x, y=p.y+eyeHeight(p), z=p.z;
    let t=this.arena.trace(x,y,z,dx,dy,dz,w.range);
    let victim=null, head=false;
    for (const q of this.players) {
      if (q.team===p.team || !q.hp) continue;
      const top=q.y+HEIGHT-(EYE-eyeHeight(q));
      const body=entry(x,y,z,dx,dy,dz,q.x-.36,q.x+.36,q.y,top-.36,q.z-.31,q.z+.31);
      const helmet=entry(x,y,z,dx,dy,dz,q.x-.235,q.x+.235,top-.36,top,q.z-.235,q.z+.235);
      if (Math.min(body,helmet)<t) {t=Math.min(body,helmet);victim=q;head=helmet<body;}
    }
    const tx=x+dx*t, ty=y+dy*t, tz=z+dz*t;
    this.events.push({type:'shot',id:p.id,weapon:p.weapon,x,y,z,tx,ty,tz});
    if (victim) this.hurt(p,victim,head?w.damage*1.8:w.damage,p.weapon,head,tx,ty,tz);
  }
  toss(p) {
    p.shield=0; p.grenade=COOLDOWN; p.ready=.42;
    const a=p.pitch+.18, v=17*Math.cos(a);
    this.grenades.push({id:this.nextId++,owner:p.id,x:p.x,y:p.y+eyeHeight(p),z:p.z,
      vx:-Math.sin(p.yaw)*v,vy:17*Math.sin(a),vz:-Math.cos(p.yaw)*v,fuse:1.65});
    this.events.push({type:'throw',id:p.id});
  }
  updateGrenades(dt) {
    const a=this.arena, r=.1;
    for (const g of this.grenades) {
      const x=g.x+g.vx*dt, z=g.z+g.vz*dt;
      if (Math.abs(x)>a.hw-r || a.blocker(x,g.y-r,g.z,r)) g.vx*=-.52;
      else g.x=x;
      if (Math.abs(z)>a.hd-r || a.blocker(g.x,g.y-r,z,r)) g.vz*=-.52;
      else g.z=z;
      g.vy-=17*dt;
      const y=g.y+g.vy*dt;
      const b=a.blocker(g.x,y-r,g.z,r);
      if (b || y<r) {
        g.y=(b?.h||0)+r+.0001;
        g.vy*=-.36;g.vx*=.71;g.vz*=.71;
      } else g.y=y;
      g.fuse-=dt;
      if (g.fuse>0) continue;
      const p=this.players.find(q=>q.id===g.owner);
      this.events.push({type:'explode',id:g.owner,x:g.x,y:g.y,z:g.z});
      if (!p) continue;
      for (const q of this.players) {
        const dx=q.x-g.x,dy=q.y+(q.slide ? .56 : .9)-g.y,dz=q.z-g.z;
        const d=Math.hypot(dx,dy,dz);
        if (d<7.5 && a.trace(g.x,g.y,g.z,dx,dy,dz,1)>=1) {
          this.hurt(p,q,(1-d/7.5)*(q===p?84:165),GRENADE,false,q.x,q.y+.9,q.z);
        }
      }
    }
    this.grenades=this.grenades.filter(g=>g.fuse>0);
  }
  finish() {
    this.ended=true;
    this.winner=this.score[0]===this.score[1]?-1:this.score[0]>this.score[1]?0:1;
  }
  tick(dt) {
    this.time+=dt;
    for (const p of this.players) {
      p.skillCD=decay(p.skillCD,dt);
      if (!p.hp) {
        p.respawn=decay(p.respawn,dt);
        if (!p.respawn) this.spawn(p);
        continue;
      }
      // Retain fractional intervals during sustained fire at any frame/tick rate.
      p.carry=p.input.fire && p.ready>0 && p.stats.auto ? Math.max(0,dt-p.ready) : 0;
      for (const key of ['shield','grenade','ready','slideCD','slide','dash','guard','slow']) p[key]=decay(p[key],dt);
      if (p.reload) {
        p.reload=decay(p.reload,dt);
        if (!p.reload) p.clips[p.weapon]=p.stats.mag;
      }
      if (p.bot) this.think(p,dt);
      else if (this.time-p.inputTime>.45) p.input=controls(p);
      const c=p.input;
      if (validWeapon(c.weapon) && c.weapon!==p.weapon) {
        equip(p,c.weapon);p.reload=0;p.ready=.23;
      }
      if (p.hp<100 && p.lastHit+p.stats.regenDelay<this.time) p.hp=Math.min(100,p.hp+18*dt);
      if (p.armor<p.maxArmor && this.time-p.lastHit>5+1e-7) p.armor=Math.min(p.maxArmor,p.armor+10*dt);
    }
    // Resolve all area effects at the same instant before anyone moves.
    for (const p of this.players) if (p.hp && p.input.skill) this.activate(p);
    for (const p of this.players) if (p.hp) this.move(p,dt);
    for (const p of this.players) {
      if (!p.hp) continue;
      const c=p.input;
      const canFire=!p.reload && !p.ready;
      if (canFire && c.grenade && !p.grenade) this.toss(p);
      else if (canFire && p.clips[p.weapon] && (c.press || (c.fire && p.stats.auto))) this.shoot(p);
      if ((c.reload || !p.clips[p.weapon]) && !p.reload && p.clips[p.weapon]<p.stats.mag) {
        p.reload=p.stats.reload;
        this.events.push({type:'reload',id:p.id});
      }
      c.press=c.jump=c.reload=c.grenade=c.slide=c.skill=false;
      if (this.ended) return;
    }
    this.updateGrenades(dt);
    if (this.time>=MAX_TIME-1e-6) {this.time=MAX_TIME;this.finish();}
  }
  step(dt=TICK) {
    dt=clamp(num(dt),0,.25);
    const n=Math.ceil(dt/TICK);
    for (let i=0;i<n && !this.ended;i++) this.tick(dt/n);
  }
  snapshot() {
    const players=this.players.map(p=>({
      id:p.id,name:p.name,team:p.team,bot:p.bot,x:p.x,y:p.y,z:p.z,
      role:p.role,armor:Math.ceil(p.armor),maxArmor:p.maxArmor,skillCD:p.skillCD,
      slide:p.slide,slideCD:p.slideCD,dash:p.dash,guard:p.guard,slow:p.slow,
      vx:p.vx,vy:p.vy,vz:p.vz,yaw:p.yaw,pitch:p.pitch,hp:Math.ceil(p.hp),
      weapon:p.weapon,mods:[...p.mods],ammo:p.clips[p.weapon],reload:p.reload,grenade:p.grenade,
      respawn:p.respawn,shield:p.shield,kills:p.kills,deaths:p.deaths,sprint:p.sprint,ads:p.ads,
    }));
    return {time:this.time,remaining:MAX_TIME-this.time,score:[...this.score],limit:LIMIT,ended:this.ended,
      winner:this.winner,players,grenades:this.grenades.map(({id,owner,x,y,z})=>({id,owner,x,y,z}))};
  }
  drainEvents() {
    const result=this.events;this.events=[];return result;
  }
}
