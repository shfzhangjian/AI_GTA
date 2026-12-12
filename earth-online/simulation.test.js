import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newMatch,command,tick,snapshot,TYPES} from './simulation.js';

const sites = [
  {lat:31.22,lon:121.43}, {lat:25,lon:34},
  {lat:66,lon:20}, {lat:3,lon:130,water:true}
];
function advance(s,ticks){
  for(let i=0;i<ticks;i++)tick(s);
}
function soldiers(s,team){
  return s.entities.filter(e=>e.team===team&&e.type==='ranger');
}
test('Both teams can reach every objective with a ground squad in every climate',()=>{
  for(const site of sites)for(const team of [0,1])for(const index of [0,1,2]){
    const s=newMatch(site,true),point=s.points[index];
    const ids=soldiers(s,team).map(e=>e.id);
    assert(command(s,team,{kind:'move',ids,x:point.x,y:point.y}));
    advance(s,400);
    assert.equal(point.owner,team,s.climate+' / '+team+' / '+point.id);
  }
});
test('Only the leader’s own team can turn on follow and the order ends on release',()=>{
  for(const team of [0,1]){
    const s=newMatch({lat:31.2,lon:121.4},true);
    const [leader,...others]=soldiers(s,team);
    const drive=()=>command(s,team,{kind:'pilot',id:leader.id,yaw:team?Math.PI:0,forward:1});
    const follow={kind:'follow',id:leader.id,ids:others.map(u=>u.id)};
    assert(!command(s,team,follow));
    assert(drive());
    assert(!command(s,1-team,follow));
    assert(command(s,team,follow));
    const origin=others.map(u=>u.x);
    for(let i=0;i<19;i++){drive();tick(s);}
    assert(others.every(e=>e.order?.kind==='follow'));
    assert(others.every((e,i)=>(e.x-origin[i])*(team?-1:1)>1));
    assert(command(s,team,{kind:'release',id:leader.id}));
    tick(s);
    assert(others.every(e=>!e.order&&!e.path.length));
  }
});
test('First-person control affects the shared match and respects team ownership',()=>{
  const s=newMatch(sites[0],true);
  const [unit]=soldiers(s,0),[opponent]=soldiers(s,1);
  assert(!snapshot(s,0).entities.some(u=>u.id===opponent.id));
  Object.assign(opponent,{x:unit.x+2,y:unit.y});
  s.entities=s.entities.filter(e=>[unit,opponent].includes(e)||e.type==='hq');
  assert(command(s,0,{kind:'pilot',id:unit.id,yaw:0,pitch:-.14,fire:true}));
  tick(s);
  assert(opponent.hp<TYPES.ranger.hp);
  for(const team of [0,1]){
    assert(snapshot(s,team).effects.some(e=>e.source===unit.id&&e.hit===opponent.id));
  }
  assert(!command(s,1,{kind:'pilot',id:unit.id,yaw:0}));
  assert(command(s,0,{kind:'release',id:unit.id}));
  s.entities.splice(s.entities.indexOf(opponent),1);
  unit.hp=20;
  assert(command(s,0,{kind:'recall',ids:[unit.id]}));
  advance(s,110);
  assert.equal(unit.hp,TYPES.ranger.hp);
});
test('Construction and training spend resources and complete over time',()=>{
  const s=newMatch(sites[0],true);
  const factory=s.entities.find(e=>e.team===0&&e.type==='factory');
  const funds=s.players[0].credits;
  const build={kind:'build',type:'relay',x:6,y:22};
  assert(command(s,0,build));
  const relay=s.entities.at(-1);
  assert(!command(s,0,build));
  assert(command(s,0,{kind:'train',type:'ranger',id:factory.id}));
  assert.equal(s.players[0].credits,funds-TYPES.relay.cost-TYPES.ranger.cost);
  advance(s,61);
  assert.equal(relay.build,0);
  assert.equal(soldiers(s,0).length,5);
});
test('AI builds, captures and wins an undefended match',()=>{
  const s=newMatch(sites[0]);
  const count=s.entities.length;
  advance(s,460);
  assert(s.points.some(p=>p.owner===1));
  assert(s.entities.length>count);
  advance(s,1200);
  assert.equal(s.winner,1);
});

test('Fleet scenarios start afloat and every objective is reachable',()=>{
  for(const site of sites)for(const team of [0,1])for(const index of [0,1,2]){
    const s=newMatch({...site,naval:true},true);
    const fleet=s.entities.filter(e=>e.team===team&&TYPES[e.type].ship);
    assert.equal(fleet.length,5);
    for(const e of fleet)assert.equal(s.terrain[Math.floor(e.x)+72*Math.floor(e.y)],3);
    const {x,y}=s.points[index];
    assert(command(s,team,{kind:'move',ids:fleet.map(e=>e.id),x,y}));
    advance(s,350);
    assert.equal(s.points[index].owner,team);
  }
});

test('Shipyard and carrier queues are distinct, mobile and team-owned',()=>{
  const s=newMatch({naval:true},true);
  const yard=s.entities.find(e=>e.team===0&&e.type==='factory');
  const carrier=s.entities.find(e=>e.team===0&&e.type==='carrier');
  const train=(from,type,team=0)=>command(s,team,{kind:'train',id:from.id,type});
  assert(!train(yard,'wing'));
  assert(!train(carrier,'ranger'));
  assert(!train(carrier,'wing',1));
  assert(train(carrier,'wing'));
  assert(train(yard,'destroyer'));
  assert(command(s,0,{kind:'move',ids:[carrier.id],x:21,y:24}));
  const initial=carrier.x;
  advance(s,61);
  const wings=s.entities.filter(e=>e.team===0&&e.type==='wing');
  assert.equal(wings.length,2);
  assert.equal(s.entities.filter(e=>e.team===0&&e.type==='destroyer').length,3);
  assert(carrier.x>initial);
  assert(Math.hypot(wings[1].x-carrier.x,wings[1].y-carrier.y)<.5);
  advance(s,20);
  assert(wings[1].alt>2);
});

test('Only globe cards affect the orbital board, both views share the same match',()=>{
  const s=newMatch(sites[0],true);
  const view=(team,mode)=>command(s,team,{kind:'view',mode});
  const use=(team,power,relay)=>command(s,team,{kind:'global',power,relay});
  const credits=s.players[0].credits;
  assert(!command(s,0,{kind:'power',power:'nova'}));
  assert(!use(0,'nova'));
  assert(view(0,'global'));
  assert(!command(s,0,{kind:'power',power:'lift',point:'P1'}));
  assert(!command(s,0,{kind:'global',power:'nova',x:5,y:2}));
  for(const bad of [null,{},'__proto__','P1','R0','R1xxx',{x:1,y:2}])assert(!use(0,'arc',bad));
  assert(!use(0,'__proto__'));
  assert(!use(0,'cancel'));
  assert.equal(credits,s.players[0].credits);
  assert(use(0,'nova'));
  assert(!use(0,'nova'));
  assert(!use(0,'cancel'));
  assert.deepEqual(snapshot(s,0).orbit,snapshot(s,1).orbit);
  assert(!use(1,'cancel'));
  assert(view(1,'global'));
  assert(use(1,'cancel'));
  assert.equal(s.orbit.flights.length,0);
  assert(s.orbit.bursts[0].canceled);
  assert(use(0,'arc','R1'));
  assert(!use(1,'cancel'));
  assert(view(0,'local'));
  assert.equal(s.pulses.length,0);
  advance(s,62);
  assert.equal(s.orbit.relays.R1,0);
  assert.equal(s.points[0].owner,-1);
  assert.equal(s.orbit.cores[1],300);
  const balance=s.players[0].credits;
  advance(s,10);
  assert(Math.abs(s.players[0].credits-balance-7.2)<.01);
  assert.equal(s.entities.find(e=>e.type==='hq'&&e.team===1).hp,TYPES.hq.hp);
});
test('Only one incoming card is canceled, orbital capture never changes local points',()=>{
  const s=newMatch(sites[0],true);
  for(const team of [0,1])assert(command(s,team,{kind:'view',mode:'global'}));
  assert(command(s,0,{kind:'global',power:'nova'}));
  assert(command(s,0,{kind:'global',power:'arc',relay:'R1'}));
  assert(command(s,1,{kind:'global',power:'cancel'}));
  assert.equal(s.orbit.bursts[0].power,'arc');
  assert.equal(s.orbit.flights.length,1);
  advance(s,86);
  assert.deepEqual(s.orbit.cores,[300,200]);
  assert.equal(s.orbit.relays.R1,-1);
  assert(s.points.every(p=>p.owner===-1));
});
test('Both sides can lose their orbital core on the same tick',()=>{
  const s=newMatch(sites[1],true);
  for(const team of [0,1]){
    s.orbit.cores[team]=100;
    assert(command(s,team,{kind:'view',mode:'global'}));
    assert(command(s,team,{kind:'global',power:'nova'}));
  }
  advance(s,85);
  assert.equal(s.winner,2);
});
test('A depleted orbital core ends both clients’ match with local HQ intact',()=>{
  const s=newMatch({naval:true},true);
  const play=()=>command(s,0,{kind:'global',power:'nova'});
  assert(command(s,0,{kind:'view',mode:'global'}));
  for(const amount of [200,100,0]){
    assert(play());advance(s,81);
    assert.equal(s.orbit.cores[1],amount);
    if(amount)advance(s,121);
  }
  assert.equal(s.entities.find(e=>e.type==='hq'&&e.team===1).hp,TYPES.hq.hp);
  for(const team of [0,1])assert.equal(snapshot(s,team).winner,0);
  assert(!play());
});
test('AI joins the global layer after it is opened, time keeps running in local view',()=>{
  const s=newMatch(sites[0]);
  advance(s,135);assert(!s.orbit.flights.length);
  assert(command(s,0,{kind:'view',mode:'global'}));
  assert(command(s,0,{kind:'view',mode:'local'}));
  advance(s,115);
  assert.equal(s.orbit.flights[0].team,1);
  advance(s,78);
  assert.equal(s.orbit.cores[0],200);
});

function geoScene(naval){
  let bytes='';
  for(let i=0;i<72*44;i++){
    const x=i%72,y=Math.floor(i/72),wet=x>30+Math.sin(y*.18)*9;
    bytes+=String.fromCharCode((wet?128:0)|41,wet?140:90,(x+y)%45);
  }
  return {name:'海岸',lat:31,lon:120,naval,source:'s2dem',layout:btoa(bytes)};
}
test('Elevation board round-trips to the same playable coast for both clients',()=>{
  for(const naval of [true,false]){
    const site=geoScene(naval);
    const s=newMatch(site,true),r=newMatch(JSON.parse(JSON.stringify(s.site)),true);
    assert.deepEqual(s.terrain,r.terrain);
    assert(s.terrain.includes(3));
    assert(s.terrain.some(t=>t!==3));
    assert(JSON.stringify({kind:'create',site}).length<15360);
    for(const side of [0,1]){
      const ids=s.entities.filter(u=>u.team===side&&TYPES[u.type].speed).map(u=>u.id);
      assert(command(s,side,{kind:'move',ids,x:36.5,y:22.5}));
      for(const u of s.entities.filter(e=>ids.includes(e.id)))assert(u.path.length>0);
    }
  }
});
test('An airlift delivers one working forward base and respects credits and cooldown',()=>{
  for(const naval of [true,false])for(const team of [0,1]){
    const s=newMatch(geoScene(naval),true);
    const p={kind:'power',power:'lift',point:'P2'};
    const credits=s.players[team].credits;
    assert(!command(s,team,{...p,point:'P4'}));
    assert(command(s,team,p));
    assert(!command(s,team,p));
    assert.equal(s.players[team].credits,credits-160);
    assert.equal(snapshot(s,1-team).pulses[0].power,'lift');
    assert(!command(s,1-team,{kind:'power',power:'cancel'}));
    advance(s,111);
    const base=s.entities.find(e=>e.type==='outpost');
    assert(base&&base.build>0);
    assert.equal(base.team,team);
    const job={kind:'train',id:base.id,type:naval?'cutter':'ranger'};
    assert(!command(s,team,job));
    advance(s,64);
    assert.equal(base.build,0);
    assert(command(s,team,job));
    assert(!command(s,1-team,job));
    const n=s.entities.length;
    advance(s,40);
    assert.equal(s.entities.length,n+1);
  }
});
