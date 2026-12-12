import {region} from './region.js';
import {freshPowers,newOrbit,orbitCommand,income,updatePowers,POWERS} from './support.js';
export const FIELD = {width:72,height:44};
export const STEP = .1;
export const FACTIONS=['#56edc4','#ff765a'];
export const TYPES={
  hq:{name:'指挥中心',icon:'flag',hp:560,r:.95,building:true,sight:12},
  outpost:{name:'前哨基地',icon:'flag',hp:290,r:1.03,building:true,cost:125,build:6,sight:11},
  reactor:{name:'能量站',icon:'bolt',hp:170,r:.72,building:true,cost:90,build:5,sight:6},
  factory:{name:'装配站',icon:'cube',hp:260,r:.85,building:true,cost:135,build:8,sight:7},
  relay:{name:'补给中继',icon:'orbit',hp:200,r:.68,building:true,cost:110,build:6,sight:10},
  ranger:{name:'侦察步兵',icon:'users',hp:70,r:.27,cost:45,build:3,speed:2.5,range:5.8,damage:6,reload:.72,sight:8},
  crawler:{name:'履带装甲',icon:'shield',hp:164,r:.52,cost:100,build:5,speed:1.55,range:7.3,damage:15,reload:1.25,sight:8},
  destroyer:{name:'驱逐舰',icon:'ship',hp:194,r:.98,cost:125,build:6,speed:2.18,range:8.1,damage:17,reload:1.22,sight:11,ship:true},
  carrier:{name:'航母',icon:'layers',hp:345,r:1.62,cost:225,build:10,speed:1.37,range:7.8,damage:12,reload:1.32,sight:12,ship:true},
  cutter:{name:'巡逻艇',icon:'navigation',hp:87,r:.55,cost:55,build:3.5,speed:3.22,range:5.5,damage:6,reload:.75,sight:9,ship:true},
  wing:{name:'巡航飞行器',icon:'plane',hp:98,r:.46,cost:130,build:6,speed:3.15,range:6.3,damage:10,reload:.90,sight:11,flying:true}
};
const key=(x,y)=>Math.floor(y)*FIELD.width+Math.floor(x);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const home=[{x:8.5,y:23.5},{x:63.5,y:20.5}];
const control=[{x:26.5,y:12.5},{x:36.5,y:22.5},{x:47.5,y:32.5}];
export const pointNames=['林场','渡口','车站'];
export const seaNames=['珊瑚湾','蓝色海峡','灯塔礁'];
export const roster=sea=>sea?['destroyer','carrier','wing','cutter']:['ranger','crawler','wing'];
export function unitName(type,sea){
  return (sea&&({hq:'海上指挥部',factory:'造船厂',outpost:'海上基地',reactor:'海上电站',relay:'补给平台',wing:'舰载机'})[type])||TYPES[type].name;
}
export const markerLetter=id=>String.fromCharCode(64+Number(id.slice(1)));
export const roadNodes=[
  [[-4,26],[9,25],[16,24],[23,25],[29,22.5],[44,22.5],[52,20],[66,22],[77,23]],
  [[-3,8],[15,9],[26.5,12.5],[31,9.5],[44,9.5],[52,14],[58,19],[63,20]],
  [[9,24],[15,30],[23,34.5],[44,34.5],[47.5,32.5],[56,33],[66,21]],
  [[10,25],[16,21],[18,15],[26.5,12.5],[30,3],[32,-4]],
  [[24,48],[23,34.5],[23,25],[26.5,12.5]],
  [[47,0],[47,14],[52,20],[47.5,32.5],[48,47]]
];
function roadDistance(x,y){
  let nearest=Infinity;
  for(const line of roadNodes)for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],dx=line[i][0]-a,dy=line[i][1]-b;
    const u=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy),0,1);
    nearest=Math.min(nearest,Math.hypot(x-a-u*dx,y-b-u*dy));
  }
  return nearest;
}
function hash(s){let n=5381;for(const c of s)n=(Math.imul(n,33)^c.charCodeAt(0))>>>0;return n;}
export function random(s){let n=s;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function normalizeSite(site={}){
  const lat=Number(site?.lat),lon=Number(site?.lon);
  return {
    name:String(site?.name||'自选区域').trim().slice(0,50)||'自选区域',
    lat:Number.isFinite(lat)?clamp(lat,-90,90):31.23,
    lon:Number.isFinite(lon)?clamp(lon,-180,180):121.47,
    water:site?.water===true,naval:site?.naval===true,
    layout:typeof site?.layout==='string'&&site.layout.length===12672&&/^[A-Za-z0-9+/]+$/.test(site.layout)?site.layout:null,
    source:['s2','s2dem','marble'].includes(site?.source)?site.source:null,shifted:site?.shifted===true
  };
}
// The same archipelago shapes are used for the water mesh, islands and route planning.
export function coast(isle,theta){
  return 1+.096*Math.sin(theta*3+isle.phase)+.062*Math.sin(theta*5-isle.phase)+.037*Math.cos(9*theta+isle.phase);
}
function makeSea(site,seed,rand){
  const islands=[
    [4,12,4,3],[13,7,3,3],[18,15,2.95,2.1],[8,36,5,3.5],[20,32,3,2],
    [29,39,3.6,2.6],[31,5,4.2,2.8],[28,21,2.4,2.65],[38,12,3,2.1],
    [36,33,2.5,2.4],[45,24,2.5,2.35],[53,13,4.1,2.7],[48,5,3.2,2.9],
    [56,31,2.7,2.3],[61,37,4.6,3],[67,9,4.4,3.1],[69,32,3.4,2.2]
  ].map(([x,y,rx,ry])=>({x:x+rand()*1.3-.65,y:y+rand()*1.3-.65,rx:rx*(.9+rand()*.18),ry,phase:rand()*6.28}));
  const terrain=Array.from({length:FIELD.width*FIELD.height},(_,i)=>{
    const x=i%FIELD.width+.5,y=Math.floor(i/FIELD.width)+.5;
    return islands.some(a=>{
      const dx=(x-a.x)/a.rx,dy=(y-a.y)/a.ry;
      return Math.hypot(dx,dy)<coast(a,Math.atan2(dy,dx))+.3;
    })?2:3;
  });
  return {site,seed,climate:'ocean',terrain,islands};
}
export function makeField(location){
  const site=normalizeSite(location);
  const seed=hash(`${site.lat.toFixed(2)}/${site.lon.toFixed(2)}/${site.water}`);
  const rand=random(seed);
  if(site.layout)return region(site,seed,rand,home,control);
  if(site.naval)return makeSea(site,seed,rand);
  const phase=rand()*6, phase2=rand()*6, bend=rand()*2+1;
  const climate=site.water?'pelagic':Math.abs(site.lat)>58?'tundra':Math.abs(site.lat)>18&&Math.abs(site.lat)<37&&site.lon<65&&site.lon>-25?'desert':'temperate';
  const terrain=[],roads=[],camps=[];
  for(let y=0;y<FIELD.height;y++)for(let x=0;x<FIELD.width;x++){
    const river=36.1+Math.sin(y*.15+phase)*bend;
    const closest=Math.min(...home.map(p=>distance(p,{x,y})-2.75),...control.map(p=>distance(p,{x,y})));
    const n=Math.sin(x*.27+phase)*Math.cos(y*.29+phase2)+Math.sin(x*.12-y*.11+phase)*.55+rand()*.32;
    const road=roadDistance(x+.5,y+.5);
    const bridge=[9,22,34].some(p=>Math.abs(y-p)<2);
    let tile=0;
    if(Math.abs(x-river)<(site.water?4.2:2.25))tile=bridge?4:3;
    else if(closest>3&&road>1.6&&n>1.10)tile=2;
    else if(closest>2&&road>.88&&n>.33)tile=1;
    terrain.push(tile);
    roads.push(road);
  }
  // Buildings and navigation share a single footprint.
  for(const [x,y] of [[6,17],[10,18],[15,18],[19,22],[20,26],[16,28],[12,30],[6,30],
    [25,16],[22,9],[28,10],[30,18],[27,26],[31,30],[15,36],[43,17],[46,20],[48,26],
    [52,28],[54,23],[56,16],[63,15],[67,26],[62,28],[50,35],[43,30],[58,31]]){
    const footprint=[key(x,y),key(x+1,y),key(x,y+1),key(x+1,y+1)];
    if(footprint.some(i=>terrain[i]===3||terrain[i]===4||roads[i]<.96))continue;
    footprint.forEach(i=>terrain[i]=5);
    camps.push({x:x+1,y:y+1,style:Math.floor(rand()*4)});
  }
  const riverCenters=Array.from({length:FIELD.height*3+1},(_,n)=>36.6+Math.sin((n/3-.5)*.15+phase)*bend);
  return {site,climate,terrain,seed,roads,camps,riverCenters};
}
export function newMatch(location,multiplayer=false) {
  const {site,climate,terrain}=makeField(location);
  const state={
    site,climate,terrain,multiplayer,entities:[],points:control.map((p,i)=>({...p,id:'P'+(i+1),owner:-1,side:-1,charge:0})),
    players:home.map(()=>({credits:310,power:3,score:0,aiAt:0,ready:freshPowers()})),orbit:newOrbit(),pulses:[],sparks:[],cardId:0,effects:[], now:0, ticks:0, nextId:1,winner:null,
  };
  for(let team=0;team<2;team++){
    const pos=home[team], facing=team===0?1:-1;
    spawn(state,team,'hq',pos.x,pos.y);
    spawn(state,team,'reactor',pos.x-facing*.5,pos.y+3.7);
    spawn(state,team,'factory',pos.x+facing*3.5,pos.y-1.8);
    if(site.naval){
      for(const [type,x,y] of [['destroyer',8.4,-2.5],['destroyer',9,2.95],['carrier',5,1.2],
        ['cutter',11,.1],['cutter',4.8,-5.4],['wing',3,-4.85]]){
        spawn(state,team,type,pos.x+facing*x,pos.y+facing*y);
      }
      continue;
    }
    for(const [x,y] of [[3.2,1.2],[2.3,2.2],[3.5,3.1],[4.6,2.25]]){
      spawn(state,team,'ranger',pos.x+facing*x,pos.y+y);
    }
    spawn(state,team,'crawler',pos.x+facing*4.9,pos.y-.29);
    spawn(state,team,'wing',pos.x+facing*.86,pos.y-2.66);
  }
  return state;
}
function spawn(state,team,type,x,y,build=0){
  const def=TYPES[type];
  const unit={id:state.nextId++,team,type,x,y,hp:build?def.hp*.31:def.hp,build,queue:[],cooldown:0,
    yaw:team===0?0:Math.PI,alt:def.flying?2.12:0,stance:'walk',order:null,path:[],pilot:null};
  state.entities.push(unit);
  return unit;
}
function occupancy(state,x,y,except=0){
  return state.entities.some(e=>e.id!==except&&e.hp>0&&TYPES[e.type].building&&distance(e,{x,y})<TYPES[e.type].r+.27);
}
function passable(state,x,y,unit,checkBuildings=true) {
  if(x<.21||y<.21||x>FIELD.width-.21||y>FIELD.height-.21)return false;
  if(TYPES[unit.type].flying)return true;
  const tile=state.terrain[key(x,y)];
  const valid=state.site.naval?tile===3&&!!(TYPES[unit.type].ship||TYPES[unit.type].building):tile!==2&&tile!==3&&tile!==5;
  return valid&&(!checkBuildings||!occupancy(state,x,y,unit.id));
}
export function buildable(state,team,type,x,y,remote=false){
  const def=TYPES[type];
  if(!def?.building||type==='hq'||!Number.isFinite(x)||!Number.isFinite(y))return false;
  if(!passable(state,x,y,{type,id:0},false))return false;
  if(!remote&&!state.entities.some(b=>b.team===team&&!b.build&&b.hp>0&&['hq','relay','outpost'].includes(b.type)&&distance(b,{x,y})<10))return false;
  for(const dx of [-def.r,def.r])for(const dy of [-def.r,def.r]){
    if(!passable(state,x+dx,y+dy,{type,id:0},false))return false;
  }
  if(state.points.some(p=>distance(p,{x,y})<2.6))return false;
  if(state.pulses?.some(m=>m.power==='lift'&&distance(m.to,{x,y})<3))return false;
  return !state.entities.some(e=>e.hp>0&&distance(e,{x,y})<(TYPES[e.type].r+def.r+.55));
}
function closestWalkable(state,unit,target){
  for(let r=0;r<5;r++){
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
      if(r&&Math.max(Math.abs(x),Math.abs(y))!==r)continue;
      const q={x:Math.floor(target.x)+x+.5,y:Math.floor(target.y)+y+.5};
      if(passable(state,q.x,q.y,unit))return q;
    }
  }
  return {x:unit.x,y:unit.y};
}
function routeClear(state,unit,a,b){
  const n=Math.ceil(distance(a,b)*5);
  for(let k=1;k<=n;k++)if(!passable(state,a.x+(b.x-a.x)*k/n,a.y+(b.y-a.y)*k/n,unit))return false;
  return true;
}
function findRoute(state,unit,target){
  const goal=closestWalkable(state,unit,target);
  if(routeClear(state,unit,unit,goal))return [goal];
  const from=key(unit.x,unit.y),to=key(goal.x,goal.y),open=[{id:from,g:0,f:0}];
  const costs=new Float32Array(FIELD.width*FIELD.height).fill(Infinity);
  const parents=new Int32Array(costs.length).fill(-1);
  costs[from]=0;
  const neighbors=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  for(let attempts=0;open.length&&attempts<2600;attempts++){
    let low=0;
    for(let i=1;i<open.length;i++)if(open[i].f<open[low].f)low=i;
    const node=open[low],last=open.pop();
    if(low<open.length)open[low]=last;
    if(node.id===to){
      const path=[];
      for(let n=to;n!==from&&n!==-1;n=parents[n])path.push({x:n%FIELD.width+.5,y:Math.floor(n/FIELD.width)+.5});
      const smooth=[];
      let current=unit;
      while(path.length){
        let index=0;
        while(index<path.length-1&&!routeClear(state,unit,current,path[index]))index++;
        current=path[index];
        smooth.push(current);
        path.length=index;
      }
      return smooth;
    }
    if(node.g>costs[node.id]+.001)continue;
    const x=node.id%FIELD.width+.5,y=Math.floor(node.id/FIELD.width)+.5;
    for(const [dx,dy] of neighbors){
      if(!passable(state,x+dx,y+dy,unit)||dx&&dy&&(!passable(state,x+dx,y,unit)||!passable(state,x,y+dy,unit)))continue;
      const id=key(x+dx,y+dy),cost=node.g+(dx&&dy?1.4142:1)+(state.terrain[id]===1?.26:0);
      if(cost>=costs[id]-.0001)continue;
      const estimate=Math.hypot(goal.x-x-dx,goal.y-y-dy);
      parents[id]=node.id;costs[id]=cost;open.push({id,g:cost,f:cost+estimate});
    }
  }
  return [];
}
function giveOrder(state,unit,target,kind='move'){
  unit.order={kind,x:target.x,y:target.y,target:target.id||0};
  let destination=target;
  if(kind==='attack'){
    const angle=Math.atan2(target.y-unit.y,target.x-unit.x);
    destination={x:target.x-Math.cos(angle)*(TYPES[unit.type].range*.75),y:target.y-Math.sin(angle)*(TYPES[unit.type].range*.75)};
  }
  unit.path=findRoute(state,unit,destination);
}
function power(state,team){
  const ready=state.entities.filter(e=>e.hp>0&&e.team===team&&!e.build);
  return ready.reduce((p,e)=>p+({hq:2,reactor:3,relay:-1,factory:-2,outpost:1}[e.type]||0),0);
}
function capacityUsed(state,team){
  return state.entities.reduce((sum,e)=>sum+(e.team===team&&e.hp>0?1+e.queue.length:0),state.pulses.filter(p=>p.team===team&&p.power==='lift').length);
}
function within(input){return Number.isFinite(input.x)&&Number.isFinite(input.y)&&input.x>=0&&input.y>=0&&input.x<FIELD.width&&input.y<FIELD.height;}
function deliverySpot(state,team,point){
  for(let d=3.5;d<=7.5;d+=.75)for(let i=0;i<24;i++){
    const a=(team?0:Math.PI)+i*2.4;
    const x=Math.floor(point.x+Math.cos(a)*d)+.5,y=Math.floor(point.y+Math.sin(a)*d)+.5;
    if(buildable(state,team,'outpost',x,y,true))return {x,y};
  }
}
function requestLift(state,team,input){
  const p=state.points.find(e=>e.id===input.point),player=state.players[team],def=POWERS.lift;
  if(!p||player.credits<def.price||player.ready.lift>state.now||capacityUsed(state,team)>=80)return false;
  const spot=deliverySpot(state,team,p);
  if(!spot)return false;
  player.credits-=def.price;player.ready.lift=state.now+def.cool;
  state.pulses.push({team,id:++state.cardId,from:{...home[team]},to:spot,point:p.id,start:state.now,ends:state.now+def.duration,power:'lift'});
  return true;
}
function landCargo(state){
  for(const m of state.pulses)if(m.power==='lift'&&m.ends<=state.now){
    state.pulses=state.pulses.filter(e=>m!==e);
    const {x,y}=m.to;
    const pos=buildable(state,m.team,'outpost',x,y,true)?m.to:deliverySpot(state,m.team,state.points.find(p=>p.id===m.point));
    let building=null;
    if(pos)building=spawn(state,m.team,'outpost',pos.x,pos.y,TYPES.outpost.build);
    else state.players[m.team].credits+=POWERS.lift.price;
    state.sparks.push({power:'lift',id:m.id,team:m.team,at:state.now,building:building?.id||0,spot:{...(pos||m.to),z:.33}});
  }
}
export function command(state,team,input){
  if((team!==0&&team!==1)||!input||state.winner!==null)return false;
  const player=state.players[team];
  const type=input.type, def=typeof type==='string'&&Object.hasOwn(TYPES,type)?TYPES[type]:null;
  const own=id=>state.entities.find(e=>e.id===id&&e.team===team&&e.hp>0);
  if(input.kind==='global'||input.kind==='view')return orbitCommand(state,team,input);
  if(input.kind==='power')return !state.orbit.viewers[team]&&input.power==='lift'&&requestLift(state,team,input);
  if(input.kind==='build'){
    if(!def||def.cost>player.credits||capacityUsed(state,team)>=80||!buildable(state,team,type,input.x,input.y))return false;
    player.credits-=def.cost;spawn(state,team,type,input.x,input.y,def.build);return true;
  }
  if(input.kind==='train'){
    const factory=own(input.id);
    if(!factory||factory.build||!def?.speed||factory.queue.length>=5||player.credits<def.cost||power(state,team)<0)return false;
    if(!roster(state.site.naval).includes(type))return false;
    if(factory.type==='carrier'?type!=='wing':!['factory','outpost'].includes(factory.type))return false;
    if(state.site.naval&&type==='wing'&&factory.type!=='carrier')return false;
    if(capacityUsed(state,team)>=80)return false;
    player.credits-=def.cost;factory.queue.push({type,time:def.build});return true;
  }
  if(input.kind==='pilot'||input.kind==='release'){
    const unit=own(input.id);
    if(!unit||!TYPES[unit.type].speed)return false;
    for(const e of state.entities)if(e.team===team&&e.pilot){e.pilot=null;e.stance='walk';}
    if(input.kind==='pilot'){
      if(!Number.isFinite(input.yaw))return false;
      unit.order=null;unit.path=[];
      unit.pilot={yaw:input.yaw%(Math.PI*2),forward:clamp(Number(input.forward)||0,-1,1),
        strafe:clamp(Number(input.strafe)||0,-1,1),lift:clamp(Number(input.lift)||0,-1,1),
        pitch:clamp(Number(input.pitch)||0,-1.4,1.2),run:input.run===true,low:input.low===true,fire:input.fire===true,time:state.now};
    }
    return true;
  }
  if(!['move','attack','advance','stop','recall','follow'].includes(input.kind)||!Array.isArray(input.ids))return false;
  const units=[...new Set(input.ids.slice(0,80))].map(own).filter(e=>e&&TYPES[e.type].speed);
  if(!units.length)return false;
  if(input.kind==='follow'){
    const leader=own(input.id);
    if(!leader?.pilot)return false;
    const followers=units.filter(e=>e!==leader);
    if(!followers.length)return false;
    followers.forEach((unit,i)=>{
      const ring=Math.floor(i/6),angle=(i%6)*Math.PI/3+.5*ring,r=1.16+ring*.72;
      unit.order={kind:'follow',target:leader.id,dx:r*Math.cos(angle),dy:r*Math.sin(angle)};
      unit.path=[];
    });
    return true;
  }
  if(input.kind==='stop'){for(const unit of units){unit.order=null;unit.path=[];}return true;}
  if(input.kind==='recall'){
    const hq=state.entities.find(e=>e.type==='hq'&&e.team===team);
    if(!hq)return false;
    units.forEach((u,i)=>giveOrder(state,u,{x:hq.x+(team?-1:1)*(1.7+i%4),y:hq.y+1+Math.floor(i/4)},'recall'));
    return true;
  }
  const enemy=input.kind==='attack'&&state.entities.find(e=>e.id===input.target&&e.team!==team&&e.hp>0&&(e.type==='hq'||visibleTo(state,team,e)));
  if(input.kind==='attack'&&!enemy||!enemy&&!within(input))return false;
  units.forEach((unit,i)=>{
    const cols=Math.ceil(Math.sqrt(units.length));
    const row=Math.floor(i/cols),n=Math.min(cols,units.length-row*cols);
    const spacing=state.site.naval?1.95:1;
    const dx=(i%cols-(n-1)/2)*spacing,dy=(row-(Math.ceil(units.length/cols)-1)/2)*spacing;
    const destination=enemy||{x:clamp(input.x+dx,.5,FIELD.width-.5),y:clamp(input.y+dy,.5,FIELD.height-.5)};
    unit.pilot=null;giveOrder(state,unit,destination,input.kind);
  });
  return true;
}
export function visibleTo(state,team,target){
  return state.entities.some(e=>e.team===team&&e.hp>0&&distance(e,target)<TYPES[e.type].sight);
}
function move(state,e,dx,dy,step){
  const d=Math.hypot(dx,dy);
  if(d<.000001)return;
  const portion=Math.min(1,step/d),x=e.x+dx*portion,y=e.y+dy*portion;
  if(passable(state,x,y,e)){e.x=x;e.y=y;}
  else {
    if(passable(state,x,e.y,e))e.x=x;
    if(passable(state,e.x,y,e))e.y=y;
  }
}
export function eyeHeight(unit){
  if(unit.type==='wing')return unit.alt+.10;
  if(TYPES[unit.type].ship)return {carrier:1.32,destroyer:1.0,cutter:.64}[unit.type];
  if(unit.type==='crawler')return .64;
  return unit.stance==='low'?.38:.615;
}
function blockedView(state,a,b){
  const steps=Math.ceil(distance(a,b)*3);
  for(let i=1;i<steps;i++){
    const t=i/steps, tile=state.terrain[key(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t)];
    if((tile===2||tile===5)&&a.alt*(1-t)+(b.alt||0)*t<1.05)return true;
  }
  return false;
}
function steer(state,e,def,dt){
  const {yaw,forward,strafe,lift,run,low}=e.pilot;
  e.yaw=yaw;
  e.stance=e.type!=='ranger'?'walk':low?'low':run&&forward>0?'run':'walk';
  if(def.flying)e.alt=clamp(e.alt+lift*dt*1.85,1.9,7.5);
  const pace=e.stance==='low'?.57:e.stance==='run'?1.53:1;
  const slow=(inCover(state,e)?.78:1)*(e.pressure>.65?.68:1);
  move(state,e,Math.cos(yaw)*forward-Math.sin(yaw)*strafe,Math.sin(yaw)*forward+Math.cos(yaw)*strafe,def.speed*dt*pace*slow);
}
function engage(state,unit,def,opponents){
  let target=null,best=Infinity;
  const manual=unit.pilot;
  if(manual&&!manual.fire)return null;
  for(const other of opponents){
    if(other.hp<=0)continue;
    const d=distance(unit,other);
    if(d>def.range||blockedView(state,unit,other))continue;
    let score=unit.order?.target===other.id?-1:d;
    if(manual){
      const angle=Math.atan2(other.y-unit.y,other.x-unit.x)-unit.yaw;
      const center=other.alt+(TYPES[other.type].building?.56:other.type==='wing'?0:.33);
      const slope=Math.atan2(center-eyeHeight(unit),Math.max(.05,d));
      const error=Math.hypot(Math.sin(angle),slope-Math.atan(manual.pitch));
      if(Math.cos(angle)<.1||error>.053+TYPES[other.type].r/Math.max(d,.4))continue;
      score=error+.001*d;
    }
    if(score<best){best=score;target=other;}
  }
  return target;
}
function inCover(state,e){
  return !e.alt&&state.terrain[key(e.x,e.y)]===1;
}
function pulse(state,e,def,target){
  const supported=state.entities.some(u=>u.team===e.team&&u.hp>0&&!u.build&&['hq','relay','outpost'].includes(u.type)&&distance(e,u)<16);
  const cover=target&&inCover(state,target);
  if(target?.type==='ranger')target.pressure=Math.min(1,(target.pressure||0)+(cover?.07:.17));
  const rate=e.type==='ranger'?.32:1;
  if(target)target.hp-=def.damage*rate*(supported?1:.80)*(cover?.74:1)*(target.stance==='low'?.8:1);
  e.cooldown=def.reload*rate*(supported?1:1.15)*(e.pressure>.65?1.38:1);
  const y=eyeHeight(e)-.075;
  const end=target?[target.x,target.y]:[e.x+def.range*Math.cos(e.yaw),e.y+def.range*Math.sin(e.yaw)];
  const endHeight=target?target.alt+(target.alt?0:.35):Math.max(.05,y+(e.pilot?.pitch||0)*def.range);
  state.effects.push({id:state.ticks+'-'+e.id,source:e.id,hit:target?.id||0,a:[e.x,e.y],b:end,y,endHeight,team:e.team,life:.26});
}
function followLeader(state,e){
  const order=e.order,leader=state.entities.find(u=>u.id===order.target);
  if(!leader?.pilot||leader.hp<=0){
    e.order=null;e.path=[];return;
  }
  const goal={x:clamp(leader.x+order.dx,.5,FIELD.width-.5),y:clamp(leader.y+order.dy,.5,FIELD.height-.5)};
  if(distance(e,goal)<.8){e.path=[];return;}
  if(order.retry>state.now||e.path.length&&distance(order,goal)<1.1)return;
  order.x=goal.x;order.y=goal.y;order.retry=state.now+.6;
  e.path=findRoute(state,e,goal);
}
function tickUnit(state,e,def,enemies,dt){
  e.cooldown=Math.max(0,e.cooldown-dt);
  if(e.pilot&&state.now-e.pilot.time>.5){e.pilot=null;e.stance='walk';}
  if(e.launch){
    e.launch=Math.max(0,e.launch-dt*.71);
    e.alt=2.12-1.31*e.launch;
    if(e.pilot)e.launch=0;
  }
  if(e.pilot)steer(state,e,def,dt);
  e.pressure=Math.max(0,(e.pressure||0)-dt*.145);
  if(e.order?.kind==='follow')followLeader(state,e);
  const recalling=e.order?.kind==='recall';
  if(recalling&&distance(e,home[e.team])<7){
    e.hp=Math.min(def.hp,e.hp+dt*def.hp*.09);
    if(e.hp>=def.hp){e.order=null;e.path=[];}
  }
  const target=recalling?null:engage(state,e,def,enemies);
  if(target&&!e.pilot)e.yaw=Math.atan2(target.y-e.y,target.x-e.x);
  if((target||e.pilot?.fire)&&e.cooldown===0)pulse(state,e,def,target);
  if(e.pilot||target&&e.order?.kind!=='move')return;
  if(e.order?.kind==='attack'){
    const enemy=enemies.find(u=>u.id===e.order.target&&u.hp>0);
    if(!enemy){e.order=null;e.path=[];}
    else if(state.ticks%12===e.id%12&&(!e.path.length||distance(enemy,e.order)>1.5)){
      if(enemy.type==='hq'||visibleTo(state,e.team,enemy))giveOrder(state,e,enemy,'attack');
      else e.order.kind='advance';
    }
  }
  // Do not make a formation converge on the same intermediate waypoint.
  while(e.path.length){
    const remaining=distance(e,e.path[0]);
    if(remaining<.10||(e.path.length>1&&remaining<.78&&routeClear(state,e,e,e.path[1])))e.path.shift();
    else break;
  }
  if(!e.path.length){
    if(!recalling&&e.order?.kind!=='attack'&&e.order?.kind!=='follow')e.order=null;
    return;
  }
  const next=e.path[0],before=distance(e,next);
  if(!target)e.yaw=Math.atan2(next.y-e.y,next.x-e.x);
  const tile=state.terrain[key(e.x,e.y)];
  move(state,e,next.x-e.x,next.y-e.y,def.speed*dt*(tile===1&&!def.flying?.78:1)*(e.pressure>.65?.68:1));
  e.blocked=before-distance(e,next)<.02?(e.blocked||0)+1:0;
  if(e.blocked>3){e.path=findRoute(state,e,e.path.at(-1));e.blocked=0;}
}
function runAI(state){
  const player=state.players[1];
  if(player.aiAt>state.now)return;
  player.aiAt=state.now+2.6;
  const own=state.entities.filter(e=>e.team===1&&e.hp>0);
  const factory=own.find(e=>e.type==='factory');
  const base=home[1];
  const rand=random(state.ticks+21);
  const build=power(state,1)<1?'reactor':!factory?'factory':!own.some(e=>e.type==='relay')?'relay':null;
  if(build)for(let i=0;i<10;i++){
    const x=base.x-3.5-i*.46,y=base.y+5-i*1.02;
    if(command(state,1,{kind:'build',type:build,x,y}))break;
  }
  if(factory&&!factory.queue.length&&own.length<26&&state.now>7){
    const carrier=own.find(e=>e.type==='carrier');
    const r=rand(),type=state.site.naval?(!carrier?'carrier':r<.49?'cutter':r<.82?'destroyer':'wing'):r<.60?'ranger':r<.87?'crawler':'wing';
    command(state,1,{kind:'train',id:state.site.naval&&type==='wing'?carrier.id:factory.id,type});
  }
  const enemies=state.entities.filter(e=>e.team===0&&e.hp>0);
  const danger=enemies.find(e=>distance(e,base)<11);
  const units=own.filter(e=>TYPES[e.type].speed);
  const contested=state.points.filter(p=>p.owner===1&&enemies.some(u=>distance(u,p)<4));
  const priority=[...contested,...state.points.filter(p=>p.owner!==1).reverse()];
  const wave=Math.floor(state.now/21);
  const frontal=priority[0]||enemies.find(e=>e.type==='hq');
  for(const [index,unit] of units.entries()){
    if(unit.hp<TYPES[unit.type].hp*.23&&!danger&&!unit.alt){
      if(unit.order?.kind!=='recall')command(state,1,{kind:'recall',ids:[unit.id]});
      continue;
    }
    if(unit.order?.kind==='recall'&&unit.hp<TYPES[unit.type].hp*.8)continue;
    const guard=state.points.find(p=>p.owner===1&&distance(unit,p)<3);
    if(guard&&!danger&&!unit.alt&&index%3===0)continue;
    const goal=danger||(index%4===3?priority[1]:null)||(index%4===2&&wave%2?priority.at(-1):null)||frontal;
    if(!goal)continue;
    if(Number.isInteger(goal.id)){
      if(danger||!unit.path.length)giveOrder(state,unit,goal,'attack');
    }else if(!unit.order||distance(unit.order,goal)>2.15){
      const dest={x:goal.x+(index%3-1),y:goal.y+(Math.floor(index/3)%3-1)};
      if(distance(unit,dest)>1.05)giveOrder(state,unit,dest,'advance');
    }
  }
}
function separate(state,units){
  for(let i=0;i<units.length;i++){
    const a=units[i];
    if(a.hp<=0||TYPES[a.type].building)continue;
    for(let j=0;j<i;j++){
      const b=units[j];
      if(b.hp<=0||TYPES[b.type].building||Math.abs(b.alt-a.alt)>.5)continue;
      const d=distance(a,b), gap=TYPES[a.type].r+TYPES[b.type].r-d;
      if(gap<=0)continue;
      const dx=d?a.x-b.x:.2,dy=d?a.y-b.y:.14;
      if(!a.pilot)move(state,a,dx,dy,gap*(a.path.length?.095:.35));
      if(!b.pilot)move(state,b,-dx,-dy,gap*(b.path.length?.095:.35));
    }
  }
}
export function tick(state,dt=STEP){
  if(state.winner!==null)return;
  state.now+=dt;state.ticks++;
  updatePowers(state);landCargo(state);
  if(!state.multiplayer)runAI(state);
  const teams=[state.entities.filter(e=>e.team===0),state.entities.filter(e=>e.team===1)];
  for(const side of [0,1]){
    const player=state.players[side];
    player.power=power(state,side);
    player.credits=Math.min(9999,player.credits+dt*income(state,side));
    for(const e of teams[side]){
      if(e.hp<=0)continue;
      const def=TYPES[e.type];
      if(e.build>0){
        e.build=Math.max(0,e.build-dt);
        if(!e.build)e.hp=Math.min(def.hp,e.hp+def.hp*.69);
      }else if(def.speed)tickUnit(state,e,def,teams[1-side],dt);
      if(!e.build&&e.queue.length&&player.power>=0){
        const job=e.queue[0];job.time-=dt;
        if(job.time<=0){
          e.queue.shift();
          const type=job.type;
          const deck=e.type==='carrier';
          const spot=deck?e:closestWalkable(state,{id:0,type},{x:e.x+(side===0?1.8:-1.8),y:e.y+1.4});
          const made=spawn(state,side,type,spot.x,spot.y);
          if(deck){
            made.yaw=e.yaw;made.alt=.81;
            made.launch=1;
            const limit=(v,n)=>clamp(v,.5,n-.5);
            giveOrder(state,made,{x:limit(made.x+Math.cos(e.yaw)*5,FIELD.width),y:limit(made.y+Math.sin(e.yaw)*5,FIELD.height)});
          }
        }
      }
    }
  }
  separate(state,state.entities);
  state.losses=(state.losses||[]).filter(loss=>state.now-loss.at<.6);
  for(const e of state.entities)if(e.hp<=0)state.losses.push({at:state.now,id:e.id,team:e.team,x:e.x,y:e.y});
  state.effects=state.effects.filter(e=>(e.life-=dt)>0);
  state.entities=state.entities.filter(e=>e.hp>0);
  for(const point of state.points){
    const present=[0,1].map(i=>teams[i].some(e=>e.hp>0&&TYPES[e.type].speed&&!TYPES[e.type].flying&&distance(e,point)<2.45));
    point.contested=present[0]&&present[1];
    if(point.contested)continue;
    if(!present[0]&&!present[1]){point.charge=Math.max(0,point.charge-dt);continue;}
    const team=present[0]?0:1;
    if(point.owner===team){point.side=-1;point.charge=0;continue;}
    if(point.side!==team){point.side=team;point.charge=0;}
    point.charge+=dt;
    if(point.charge>=4){point.owner=team;point.side=-1;point.charge=0;}
  }
  const owned=[0,1].map(team=>state.points.filter(p=>p.owner===team&&!p.contested).length);
  for(const i of [0,1])if(owned[i]>=2)state.players[i].score+=dt*(owned[i]===3?1.65:1.08);
  const won=[0,1].map(i=>state.orbit.cores[1-i]<=0||state.players[i].score>=100||!state.entities.some(e=>e.team===1-i&&e.type==='hq'));
  if(won[0]||won[1])state.winner=won[0]&&won[1]?2:won[0]?0:1;
}
export function snapshot(state,team){
  return {
    orbit:state.orbit,ticks:state.ticks,now:state.now,ready:{...state.players[team].ready},pulses:state.pulses,sparks:state.sparks,players:state.players.map(({credits,power,score},i)=>i===team?{credits,power,score}:{score}),
    entities:state.entities.filter(e=>e.team===team||e.type==='hq'||visibleTo(state,team,e)).map(e=>{
      const {id,type,x,y,hp,build,yaw,alt,stance}=e;
      const own=e.team===team;
      return {id,team:e.team,type,x,y,hp,build,yaw,alt,stance,queue:own?e.queue:[],
        cover:own&&!!TYPES[e.type].speed&&inCover(state,e),suppressed:own&&e.pressure>.65,
        order:own?e.order?.kind:undefined,path:own&&e.path.length?e.path:undefined};
    }),
    lost:(state.losses||[]).filter(e=>e.team===team||visibleTo(state,team,e)).map(e=>e.id),
    points:state.points,effects:state.effects.filter(e=>e.team===team||visibleTo(state,team,{x:e.a[0],y:e.a[1]})),
    winner:state.winner,
  };
}
