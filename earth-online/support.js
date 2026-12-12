// Match-only powers. These events live on the fictional board and accept objective IDs only.
export const POWERS={
  lift:{name:'基地空投',icon:'plane',key:'Y',cool:28,duration:11,price:160},
  nova:{name:'洲际光弹',icon:'orbit',key:'Z',cool:20,duration:8,price:100},
  arc:{name:'星弧导弹',icon:'advance',key:'X',cool:13,duration:6,price:50},
  cancel:{name:'相位拦截',icon:'shield',key:'V',cool:12,price:0}
};
export const freshPowers=()=>({nova:0,arc:0,cancel:0,lift:0});
export const RELAYS={R1:'晨星',R2:'天穹',R3:'暮光'};
export const CORE=300, BONUS=2;
export function newOrbit(){
  return {cores:[CORE,CORE],relays:{R1:-1,R2:-1,R3:-1},flights:[],bursts:[],viewers:[false,false]};
}
export function income(s,team){
  return 5.2+s.points.filter(p=>p.owner===team).length*2.1+
    Object.values(s.orbit.relays).filter(owner=>owner===team).length*BONUS;
}
export function incoming(state,team){
  return state.orbit.flights.filter(m=>m.team!==team).sort((a,b)=>a.ends-b.ends)[0];
}
function resolve(s,m,canceled){
  const o=s.orbit;
  o.flights=o.flights.filter(p=>p!==m);
  if(!canceled){
    if(m.power==='nova')o.cores[1-m.team]=Math.max(0,o.cores[1-m.team]-100);
    else o.relays[m.relay]=m.team;
  }
  o.bursts.push({...m,canceled,at:s.now});
}
// These cards address only abstract game nodes. No map features or local entities.
function play(s,team,{power,relay}){
  if(!['nova','arc','cancel'].includes(power))return false;
  const player=s.players[team],def=POWERS[power],o=s.orbit;
  if(player.ready[power]>s.now||player.credits<def.price)return false;
  if(power==='cancel'){
    const m=incoming(s,team);
    if(!m)return false;
    resolve(s,m,true);
  }else{
    if(power==='arc'&&(typeof relay!=='string'||!Object.hasOwn(RELAYS,relay)||o.relays[relay]===team))return false;
    o.flights.push({id:++s.cardId,team,power,relay:power==='arc'?relay:null,start:s.now,ends:s.now+def.duration});
  }
  player.credits-=def.price;player.ready[power]=s.now+def.cool;
  return true;
}
export function orbitCommand(s,team,input){
  if(input.kind==='view'){
    if(!['global','local'].includes(input.mode))return false;
    s.orbit.viewers[team]=input.mode==='global';
    if(!s.multiplayer&&input.mode==='global')s.players[1].supportAt??=s.now+10;
    return true;
  }
  if(!s.orbit.viewers[team]||Object.keys(input).some(k=>!['kind','power','relay'].includes(k)))return false;
  return play(s,team,input);
}
export function updatePowers(s){
  s.sparks=s.sparks.filter(f=>s.now-f.at<1.65);
  const o=s.orbit;
  o.bursts=o.bursts.filter(f=>s.now-f.at<2);
  for(const m of o.flights)if(s.now>=m.ends)resolve(s,m,false);
  const ai=s.players[1];
  if(s.multiplayer||ai.supportAt===undefined)return;
  for(const m of o.flights)if(m.team===0&&s.now-m.start>=2.5&&m.id>(ai.lastCard||0)){
    ai.lastCard=m.id;
    ai.seen=(ai.seen||0)+1;
    if(ai.seen%2===0)play(s,1,{power:'cancel'});
  }
  if(s.now<ai.supportAt)return;
  const ids=Object.keys(RELAYS);
  const relay=ids.find(id=>o.relays[id]===0)||ids.find(id=>o.relays[id]!==1);
  const power=ai.nextArc&&relay?'arc':'nova';
  if(play(s,1,{power,relay})){
    ai.nextArc=power==='nova';ai.supportAt=s.now+16;
  }else ai.supportAt=s.now+1;
}

export function deliveryAt(m,now){
  const elapsed=Math.max(0,now-m.start);
  const k=elapsed/7.5,drop=Math.min(1,Math.max(0,(elapsed-7.5)/3.5));
  const dx=m.to.x-m.from.x,dy=m.to.y-m.from.y;
  const yaw=Math.atan2(dy,dx);
  const lead=1.76+drop*3;
  const x=m.from.x+dx*k+lead*Math.cos(yaw),y=m.from.y+dy*k+lead*Math.sin(yaw);
  const height=6.6+1.3*Math.sin(k*Math.PI)+Math.max(0,k-1)*3;
  return {x,y,yaw,height,drop,boxHeight:(1-drop)*6.2+.35};
}
