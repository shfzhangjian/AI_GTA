import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { setTimeout as sleep } from 'node:timers/promises';
import WebSocket from 'ws';
import { Match, EYE, TICK, RESPAWN, MAX_TIME } from '../src/sim.js';
import { ROLES, DASH_TIME, SLIDE_TIME, SLIDE_CD, SLIDE_EYE } from '../src/roles.js';
import { createServer, VERSION } from '../server.mjs';

const advance=(m,t)=>{for(let n=0;n<Math.round(t/TICK);n++) m.step();};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6, a+' != '+b);
function arena(role=0) {
  const m=new Match();
  for(let i=0;i<8;i++) m.join('P'+i,0,undefined,i===0 ? role : 0);
  const [p,q,ally]=m.players;
  Object.assign(p,{x:-10,z:-24,yaw:0});
  Object.assign(q,{x:-4,z:-24,yaw:0});
  for(const player of m.players) player.shield=0;
  m.drainEvents();
  return {m,p,q,ally};
}
function act(m,p,data) {
  m.input(p.id,data);
  m.step();
  return m.drainEvents();
}
function hurt(m,p,q,amount) {
  m.hurt(p,q,amount,p.weapon,false,q.x,q.y,q.z);
  return m.drainEvents().find(e=>e.type==='hit');
}

test('Armor absorbs before health and recharges independently of temporary spawn protection',()=>{
  assert.deepEqual(ROLES.map(r=>r.armor),[60,30,40,35]);
  const {m,p,q}=arena(1);
  p.shield=1;
  assert.equal(hurt(m,q,p,500),undefined);
  assert.equal(p.armor,30);
  advance(m,1);
  assert.equal(p.shield,0);
  const first=hurt(m,q,p,18);
  assert.deepEqual([first.absorbed,first.damage,first.broken,p.hp,p.armor],[18,0,false,100,12]);
  advance(m,4);
  const second=hurt(m,q,p,32);
  assert.deepEqual([second.absorbed,second.damage,second.broken,p.hp,p.armor],[12,20,true,80,0]);
  advance(m,4.9);assert.equal(p.hp,80);assert.equal(p.armor,0);
  advance(m,1.1);close(p.armor,10);close(p.hp,98);
  advance(m,3);assert.equal(p.hp,100);assert.equal(p.armor,30);
  assert.equal(hurt(m,q,p,30).broken,true);
  assert.equal(hurt(m,q,p,10).broken,false);
});

test('Bastion restores only its own armor and blocks half damage for four seconds',()=>{
  const {m,p,q,ally}=arena();
  p.armor=0;p.lastHit=0;ally.armor=1;ally.lastHit=0;
  const events=act(m,p,{skill:true});
  assert.deepEqual(events,[{type:'skill',id:p.id,role:0,x:p.x,y:p.y,z:p.z}]);
  assert.equal(p.guard,4);assert.equal(p.skillCD,18);
  assert.equal(p.armor,60);assert.equal(ally.armor,1);
  const hit=hurt(m,q,p,140);
  assert.equal(hit.absorbed,60);assert.equal(hit.damage,10);
  advance(m,4);
  assert.equal(p.guard,0);
  assert.equal(hurt(m,q,p,10).damage,10);
  assert.deepEqual(act(m,p,{skill:true}),[]);
  hurt(m,q,p,999);advance(m,RESPAWN);
  assert.equal(p.hp,100);assert.equal(p.armor,60);assert.ok(p.shield>0);
  assert.ok(p.skillCD>10);assert.equal(p.guard,0);
  m.reset();assert.equal(p.skillCD,0);
});

test('Vixen uses a fixed movement vector or faces forward, and cannot cross thin walls',()=>{
  const {m,p}=arena(1);
  act(m,p,{skill:true,right:1,yaw:0});
  assert.equal(p.skillCD,8);assert.equal(p.dash,DASH_TIME);
  assert.ok(p.x>-10);close(p.z,-24);
  act(m,p,{forward:1,yaw:Math.PI});advance(m,.24);
  assert.equal(p.dash,0);assert.ok(p.x>-6);
  m.reset();
  Object.assign(p,{x:0,z:-21});
  act(m,p,{skill:true,yaw:Math.PI});
  advance(m,.4);
  assert.ok(p.z>-21 && p.z<=-19.91);
  assert.equal(m.arena.blocker(p.x,p.y,p.z),undefined);
  assert.equal(p.dash,0);
});

test('Clover restores nearby living allies including self. No revive, overflow or enemy healing',()=>{
  const {m,p,q,ally}=arena(2);
  const [dead,far]=[m.players[4],m.players[6]];
  for(const who of [p,ally,q,dead,far])Object.assign(who,{hp:28,lastHit:0,z:-24});
  Object.assign(ally,{x:0,hp:84});
  Object.assign(dead,{x:-7,hp:0,respawn:2});
  far.x=.1;
  act(m,p,{skill:true});
  assert.equal(p.skillCD,16);
  assert.deepEqual([p.hp,ally.hp,q.hp,dead.hp,far.hp],[68,100,28,0,28]);
});

test('Kestrel slows only enemies in the radius for three seconds, including fast movement',()=>{
  const {m,p,q,ally}=arena(3);
  const far=m.players[3];
  Object.assign(far,{x:1,z:-24});
  Object.assign(ally,{x:-8,z:-24});
  for(const who of [q,ally,far])m.input(who.id,{right:1,yaw:0});
  act(m,p,{skill:true});
  assert.equal(p.skillCD,14);
  assert.deepEqual([p.slow,q.slow,ally.slow,far.slow],[0,3,0,0]);
  close(q.vx,ally.vx*.6);
  for(const who of [q,ally])m.input(who.id,{slide:true,right:1,yaw:0});
  m.step();close(q.vx,ally.vx*.6);
  advance(m,3);
  assert.equal(q.slow,0);
});

test('Slide lowers the eye and hit volume, retains movement direction and cancels on jump',()=>{
  const {m,p,q}=arena();
  m.input(q.id,{slide:true,right:1,yaw:0});
  const start=act(m,p,{fire:true,ads:true,yaw:-Math.PI/2});
  assert.deepEqual(start.find(e=>e.type==='slide'),{type:'slide',id:q.id,x:-4,y:0,z:-24});
  assert.equal(start.find(e=>e.type==='shot').y,EYE);
  assert.ok(q.x>-4);assert.equal(q.armor,q.maxArmor);
  assert.equal(q.slide,SLIDE_TIME);assert.equal(q.slideCD,SLIDE_CD);
  act(m,p,{});advance(m,.1);
  const low=act(m,p,{slide:true,fire:true,ads:true,yaw:-Math.PI/2});
  assert.ok(p.x>-10);
  assert.equal(low.find(e=>e.type==='shot').y,SLIDE_EYE);
  assert.ok(q.armor<q.maxArmor);
  act(m,p,{jump:true});
  assert.equal(p.slide,0);assert.ok(p.y>0 && p.slideCD>0);
  advance(m,.9);
  assert.equal(q.slide,0);
  assert.deepEqual(act(m,p,{slide:true}),[]);
  advance(m,2);
  assert.equal(p.slideCD,0);
  act(m,p,{jump:true});act(m,p,{slide:true});
  assert.equal(p.slide,0);assert.equal(p.slideCD,0);
});

test('A held action does not loop across cooldowns. Short taps between ticks survive once',()=>{
  const {m,p}=arena(3);
  for(let i=0;i<450;i++) actAndKeep({slide:true,skill:true});
  function actAndKeep(input){m.input(p.id,input);m.step();}
  const events=m.drainEvents();
  assert.equal(events.filter(e=>e.type==='skill').length,1);
  assert.equal(events.filter(e=>e.type==='slide').length,1);
  assert.equal(p.skillCD,0);assert.equal(p.slideCD,0);
  m.input(p.id,{});
  m.input(p.id,{skill:true,slide:true});
  m.input(p.id,{});
  m.step();
  assert.deepEqual(m.drainEvents().map(e=>e.type),['skill','slide']);
});

test('Both AI squads include four roles. All use abilities and can slide in live play',t=>{
  let seed=187;
  t.mock.method(Math,'random',()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
  const m=new Match();
  for(const team of [0,1])assert.deepEqual(m.players.filter(p=>p.team===team).map(p=>p.role),[0,1,2,3]);
  const skills=new Set(),slides=new Set();
  while(!m.ended) {
    m.step();
    for(const e of m.drainEvents()) {
      if(e.type==='skill') skills.add(e.role);
      if(e.type==='slide') slides.add(e.id);
    }
  }
  assert.equal(skills.size,4);
  assert.ok(slides.size>=4);
});

async function peer(url,clients) {
  const ws=new WebSocket(url),queue=[];
  clients.push(ws);
  ws.on('message',data=>queue.push(JSON.parse(data)));
  await once(ws,'open');
  return {
    send:obj=>ws.send(JSON.stringify(obj)),
    async wait(test) {
      const until=Date.now()+3000;
      while(Date.now()<until) {
        while(queue.length) {
          const d=queue.shift();
          if(d.type==='error')assert.fail(d.message);
          if(test(d))return d;
        }
        await sleep(5);
      }
      assert.fail('Room update timed out');
    }
  };
}

test('LAN roles are chosen at join only. Skill and slide events replicate, cooldowns cannot be forged',async t=>{
  let match;
  const clients=[],server=createServer(opts=>match=new Match(opts));
  t.after(async()=>{
    for(const ws of clients)ws.terminate();
    await new Promise(resolve=>server.close(resolve));
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const url='ws://127.0.0.1:'+server.address().port+'/ws';
  const a=await peer(url,clients), b=await peer(url,clients);
  assert.equal(VERSION,'1.5');
  a.send({type:'create',name:'Fox',role:1,wait:true});
  const host=await a.wait(d=>d.type==='waiting');
  assert.equal(host.players[0].role,1);
  b.send({type:'join',name:'Guest',code:host.code,role:'999'});
  const guest=await b.wait(d=>d.type==='waiting');
  assert.deepEqual(guest.players.map(p=>p.role),[1,0]);
  a.send({type:'deploy',role:3});
  const me=d=>d.state.players.find(p=>p.id===guest.id);
  const initial=await a.wait(d=>d.type==='state');
  assert.equal(initial.state.players[0].maxArmor,30);
  assert.equal(me(initial).maxArmor,60);
  const spoof={type:'input',role:2,armor:999,skillCD:0,slideCD:0,dash:5,slow:2,guard:100};
  b.send({...spoof,skill:'true',slide:1});
  const quiet=await a.wait(d=>d.state?.time>0);
  assert.equal(me(quiet).skillCD,0);
  b.send({...spoof,skill:true,slide:true});
  const broadcast=await a.wait(d=>d.events?.some(e=>e.type==='skill'&&e.id===guest.id));
  const player=me(broadcast);
  assert.equal(player.role,0);assert.equal(player.armor,60);
  assert.equal(player.guard,4);assert.equal(player.dash,0);assert.equal(player.slow,0);
  assert.equal(player.skillCD,18);assert.equal(player.slideCD,SLIDE_CD);
  assert.ok(broadcast.events.some(e=>e.type==='slide'&&e.id===guest.id));
  b.send({type:'input'});b.send({...spoof,skill:true,slide:true});
  const later=await a.wait(d=>d.state?.time>broadcast.state.time+.1);
  assert.ok(me(later).skillCD>17 && me(later).skillCD<18);
  assert.ok(me(later).slideCD>2 && me(later).slideCD<SLIDE_CD);
  match.time=MAX_TIME-TICK;
  await a.wait(d=>d.state?.ended);
  b.send({type:'replay',role:1});
  const reset=await a.wait(d=>d.type==='state'&&!d.state.ended);
  assert.equal(me(reset).role,0);assert.equal(me(reset).skillCD,0);
  assert.equal(me(reset).armor,60);assert.equal(me(reset).slide,0);
});
