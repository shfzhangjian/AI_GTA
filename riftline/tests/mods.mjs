import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { setTimeout as sleep } from 'node:timers/promises';
import WebSocket from 'ws';
import { Match, WEAPONS, cleanMods, statsFor, GRENADE, TICK, RESPAWN, MAX_TIME } from '../src/sim.js';
import { createServer, VERSION } from '../server.mjs';

const blank = () => WEAPONS.map(()=>[0,0,0]);
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' != '+b);
const advance = (m,n) => {for (let i=0;i<n;i++) m.step(TICK);};

function sandbox(mods) {
  const m=new Match();
  m.join('alpha',0,mods);
  for (let i=1;i<8;i++) m.join('unit'+i);
  for (const player of m.players) player.armor=player.maxArmor=0;
  const [p,q]=m.players;
  Object.assign(p,{x:-10,z:-24,shield:0});
  Object.assign(q,{x:-4,z:-24,shield:0});
  m.drainEvents();
  return {m,p,q};
}

test('Loadouts are seven independent triples of validated integers',()=>{
  assert.equal(WEAPONS.length,7);
  for (const invalid of [null,undefined,'123',{},true,9]) {
    assert.deepEqual(cleanMods(invalid),blank());
    assert.deepEqual(statsFor(0,invalid),statsFor(0,[0,0,0]));
  }
  const source=[[1,2,3,1],[false,1.5,'2'],[-1,99,Infinity],{0:1},[NaN,null,2],[],[1], [2,2,2]];
  const sanitized=cleanMods(source);
  assert.deepEqual(sanitized,[[1,2,3],[0,0,0],[0,0,0],[0,0,0],[0,0,2],[0,0,0],[1,0,0]]);
  source[0][0]=3;
  sanitized[1][0]=2;
  assert.deepEqual(sanitized[0],[1,2,3]);
  assert.deepEqual(sanitized[2],[0,0,0]);
  assert.equal(source[1][0],false);
});

test('Every core, energy and mobility combination is applied exactly once per item',()=>{
  const baseline=structuredClone(WEAPONS);
  for(const [i,w] of baseline.entries()) {
    for(let a=0;a<4;a++) for(let b=0;b<4;b++) for(let c=0;c<4;c++) {
      const got=statsFor(i,[a,b,c]);
      assert.deepEqual(got,{
        ...w,damage:a===1?Math.round(w.damage*1.1):w.damage,rate:a===2?w.rate*1.1:w.rate,
        heal:a===3?12:0,mag:b===1?Math.round(w.mag*1.25):w.mag,
        reload:b===2?w.reload*.8:w.reload,refund:b===3?Math.max(1,Math.round(w.mag/5)):0,
        speed:c===1?1.09:1,jump:c===2?1.15:1,regenDelay:c===3?3.5:5
      });
      got.mag=999;
    }
  }
  assert.deepEqual(WEAPONS,baseline);
});

test('Switching preserves each charge level. Respawns and replays restore all capacities',()=>{
  const gear=[[1,1,0],[0,1,2]];
  const {m,p,q}=sandbox(gear);
  gear[0][1]=0;
  const initial=m.snapshot().players[0];
  assert.equal(initial.ammo,38);
  assert.deepEqual(initial.mods,[1,1,0]);
  initial.mods[0]=0;
  assert.deepEqual(p.mods,[1,1,0]);
  assert.equal(initial.loadouts,undefined);
  m.input(p.id,{fire:true,ads:true,yaw:-Math.PI/2,pitch:-.07});
  m.step();
  assert.equal(q.hp,71);
  assert.equal(p.clips[0],37);
  m.input(p.id,{weapon:1});m.step();
  assert.deepEqual(p.mods,[0,1,2]);
  assert.equal(m.snapshot().players[0].ammo,50);
  m.input(p.id,{weapon:0});m.step();
  assert.equal(m.snapshot().players[0].ammo,37);
  m.hurt(q,p,100,q.weapon,false,p.x,1,p.z);
  advance(m,Math.ceil(RESPAWN/TICK));
  assert.equal(p.hp,100);
  assert.equal(p.clips[0],38);
  assert.deepEqual(p.mods,[1,1,0]);
  p.clips[1]=0;
  m.reset();
  assert.deepEqual(p.clips.slice(0,2),[38,50]);
  assert.deepEqual(m.snapshot().players[0].mods,[1,1,0]);
});

test('Sustained action rate and energy restoration use the equipped profile',()=>{
  const {m,p}=sandbox([[2,2,0]]);
  for (let i=0;i<30;i++) {
    m.input(p.id,{fire:true,yaw:0});
    m.step();
  }
  assert.equal(m.drainEvents().filter(e=>e.type==='shot').length,11);
  m.input(p.id,{reload:true});m.step();
  close(p.reload,1.32);
  advance(m,39);assert.ok(p.reload>0);
  m.step();assert.equal(p.reload,0);assert.equal(p.clips[0],30);
});

test('Only a direct opposing elimination grants health and charge, both capped',()=>{
  const {m,p,q}=sandbox([[3,3,0]]);
  p.hp=74;p.clips[0]=8;
  m.hurt(p,q,20,0,false,q.x,1,q.z);
  assert.equal(p.hp,74);assert.equal(p.clips[0],8);
  m.hurt(p,q,100,GRENADE,false,q.x,1,q.z);
  assert.equal(p.hp,74);assert.equal(p.clips[0],8);
  const eliminate=(victim,item)=>m.hurt(p,victim,100,item,false,victim.x,1,victim.z);
  for(const v of m.players) v.shield=0;
  eliminate(m.players[2],0);
  eliminate(m.players[3],1);
  assert.equal(p.hp,74);assert.equal(p.clips[0],8);
  eliminate(m.players[5],0);
  assert.equal(p.hp,86);assert.equal(p.clips[0],14);
  p.hp=98;p.clips[0]=29;
  eliminate(m.players[7],0);
  assert.equal(p.hp,100);assert.equal(p.clips[0],30);
  // A final unit of energy can pay for the action that earns the refill.
  m.reset();p.clips[0]=1;
  Object.assign(p,{x:-10,z:-24});Object.assign(q,{x:-4,z:-24,hp:1,shield:0,armor:0,maxArmor:0});
  m.input(p.id,{fire:true,ads:true,yaw:-Math.PI/2,pitch:-.07});m.step();
  assert.equal(p.clips[0],6);assert.equal(p.reload,0);
});

test('Speed, jump and the recovery delay follow switching immediately',()=>{
  const {m,p}=sandbox([[0,0,1],[0,0,2],[0,0,3]]);
  const ref=sandbox();
  for (const s of [{m,p},ref]) {
    s.m.input(s.p.id,{forward:1,yaw:-Math.PI/2});s.m.step();
  }
  close(p.vx,ref.p.vx*1.09);
  m.input(p.id,{weapon:1,jump:true});m.step();
  close(p.vy,6.3*1.15-18*TICK);
  p.lastHit=m.time;p.hp=60;
  advance(m,110);
  assert.equal(p.hp,60);
  m.input(p.id,{weapon:2});m.step();
  close(p.hp,60+18*TICK);
  m.input(p.id,{weapon:0});m.step();
  close(p.hp,60+18*TICK);
  advance(m,45);
  assert.ok(p.hp>61);
});

async function peer(url,clients) {
  const socket=new WebSocket(url), queue=[];
  clients.push(socket);
  socket.on('message',buf=>queue.push(JSON.parse(buf.toString())));
  await once(socket,'open');
  return {
    send:msg=>socket.send(JSON.stringify(msg)),
    async read(predicate) {
      const end=Date.now()+3000;
      while(Date.now()<end) {
        while(queue.length) {
          const message=queue.shift();
          if(message.type==='error') assert.fail(message.message);
          if(predicate(message)) return message;
        }
        await sleep(5);
      }
      assert.fail('Timed out waiting for a room update');
    }
  };
}

test('LAN verifies loadouts at create/join, rejects input overrides and keeps builds for replays',async t=>{
  let match;
  const server=createServer(options=>match=new Match(options)),clients=[];
  t.after(async()=>{
    for(const client of clients) client.terminate();
    await new Promise(resolve=>server.close(resolve));
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const url='ws://127.0.0.1:'+server.address().port+'/ws';
  assert.equal(VERSION,'1.5');
  const a=await peer(url,clients),b=await peer(url,clients);
  const bogus={mods:[[3,3,3],[1,1,1]],stats:{mag:800,speed:150},loadouts:[[3,3,3]],ammo:900};
  a.send({type:'create',wait:true,name:'alpha',weapon:0,mods:[[1,1,1],[2,2,2]]});
  const host=await a.read(d=>d.type==='waiting');
  assert.deepEqual(host.players[0].mods,[1,1,1]);
  b.send({type:'join',code:host.code,name:'beta',weapon:1,mods:['123',[true,1,-5,2],[4,3.5,'1']]});
  const guest=await b.read(d=>d.type==='waiting');
  const human=state=>state.players.find(p=>p.id===guest.id);
  assert.deepEqual(human(guest).mods,[0,1,0]);
  a.send({type:'deploy',...bogus});
  const first=await a.read(d=>d.type==='state');
  assert.equal(first.state.players[0].ammo,38);
  assert.equal(human(first.state).ammo,50);
  assert.deepEqual(human(first.state).mods,[0,1,0]);
  assert.ok(first.state.players.filter(p=>p.bot).every(p=>p.mods.every(v=>v===0)));
  b.send({type:'input',...bogus,weapon:2});
  const changed=await a.read(d=>d.type==='state'&&human(d.state).weapon===2);
  assert.deepEqual(human(changed.state).mods,[0,0,0]);
  assert.equal(human(changed.state).ammo,WEAPONS[2].mag);
  b.send({type:'input',...bogus,weapon:1});
  const back=await a.read(d=>d.type==='state'&&human(d.state).weapon===1);
  assert.deepEqual(human(back.state).mods,[0,1,0]);
  assert.equal(human(back.state).ammo,50);
  match.time=MAX_TIME-TICK;
  await a.read(d=>d.state?.ended);
  a.send({type:'replay',...bogus});
  const replay=await a.read(d=>d.type==='state'&&!d.state.ended);
  assert.deepEqual(replay.state.players[0].mods,[1,1,1]);
  assert.deepEqual(human(replay.state).mods,[0,1,0]);
  assert.equal(human(replay.state).ammo,50);
});
