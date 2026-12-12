import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import WebSocket from 'ws';
import { createServer, VERSION } from '../server.mjs';
import { Match, TICK, EYE, WEAPONS, GRENADE, RESPAWN, MAX_TIME, LIMIT } from '../src/sim.js';
import { MAPS } from '../src/maps.js';

const step=(m,n=1)=>{for(let i=0;i<n;i++) m.step(TICK);};
function fixture() {
  const m=new Match();
  for(let i=0;i<8;i++) m.join('player'+i);
  for (const p of m.players) p.shield=p.armor=p.maxArmor=0;
  m.drainEvents();
  return m;
}

test('All arenas have reachable spawns and autonomous bot matches',t=>{
  let seed=3007;
  t.mock.method(Math,'random',()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
  for (const map of MAPS) {
    const m=new Match({map:map.id});
    const id=m.join('测试');
    assert.equal(m.players.filter(p=>p.bot).length,7);
    assert.equal(m.players.find(p=>p.id===id).team,0);
    for(const spawn of map.spawns.flat()) {
      assert.equal(m.arena.blocker(spawn.x,0,spawn.z),undefined);
      assert.ok(m.arena.closest(spawn)?.edges.length);
    }
    let shots=0;
    for(let t=0;t<9000 && !m.ended;t++) {
      m.step(TICK);
      shots+=m.drainEvents().filter(e=>e.type==='shot').length;
    }
    assert.ok(m.ended && m.time<=MAX_TIME);
    assert.ok(shots>0);
    assert.equal(Math.max(...m.score),LIMIT);
    for (const p of m.players) {
      assert.ok(Number.isFinite(p.x) && Math.abs(p.x)<map.width/2);
      assert.ok(Number.isFinite(p.z) && Math.abs(p.z)<map.depth/2);
      assert.equal(m.arena.blocker(p.x,p.y,p.z),undefined);
    }
  }
});

test('Bots touching opposite sides of a wall can path around it',()=>{
  const m=new Match();
  const a={x:-1.91,z:1.2}, b={x:1.91,z:1.2};
  const next=m.arena.toward(a,b);
  assert.notEqual(next,b);
  assert.ok(m.arena.walkable(a,next));
  assert.ok(Math.abs(next.z-a.z)>1);
});

test('Movement, jump, wall collision, bounds, timeout, malformed inputs',()=>{
  const m=fixture(), p=m.players[0];
  Object.assign(p,{x:0,z:-8});
  m.input(p.id,{forward:1,jump:true,yaw:Math.PI});
  m.step();
  assert.ok(p.y>0);
  for(let i=0;i<50;i++) {
    m.input(p.id,{forward:1,sprint:true,yaw:Math.PI});m.step();
  }
  assert.equal(p.y,0); assert.ok(p.z<=-4.35 && p.z>=-4.38);
  Object.assign(p,{x:0,z:-22});
  for(let i=0;i<120;i++) {
    m.input(p.id,{forward:1,sprint:true,yaw:0});m.step();
  }
  assert.ok(p.z>-28); assert.ok(p.z<-26);
  m.input(p.id,{yaw:Infinity,pitch:NaN,forward:42,right:-Infinity,weapon:99});
  step(m,45);
  assert.equal(p.weapon,0);
  assert.ok(Number.isFinite(p.x+p.z+p.yaw+p.pitch) && Math.hypot(p.vx,p.vz)<.01);
});

test('Held movement survives firing, with sprint resuming on release',()=>{
  for (const [weapon,w] of WEAPONS.entries()) {
    const m=fixture(), p=m.players[0];
    Object.assign(p,{x:-10,z:-24});
    const run={weapon,forward:1,right:.25,sprint:true,yaw:-Math.PI/2};
    m.input(p.id,run);step(m,10);
    assert.ok(p.sprint);
    for(let i=0;i<Math.round(1/TICK);i++) {
      const {x,z}=p;
      m.input(p.id,{...run,fire:true});m.step();
      assert.ok(p.x>x && p.z>z && !p.sprint,w.name);
    }
    const shots=m.drainEvents().filter(e=>e.type==='shot' && e.id===p.id);
    assert.equal(shots.length,w.auto?w.rate:1);
    assert.equal(m.snapshot().players[0].ammo,w.mag-shots.length);
    m.input(p.id,run);m.step();
    assert.ok(p.sprint);
  }
});

test('No friendly fire, no wall hits through cover, kill score and timed protected respawn',()=>{
  const m=fixture(), [p,q,friend]=m.players;
  Object.assign(p,{x:0,z:-7});
  Object.assign(q,{x:0,z:7});
  m.input(p.id,{fire:true,ads:true,yaw:Math.PI});m.step();
  assert.equal(q.hp,100);
  assert.ok(Math.abs(m.drainEvents().find(e=>e.type==='shot').tz+4)<1e-6);
  Object.assign(p,{x:-8,z:-24});
  Object.assign(q,{x:6,z:-24});
  Object.assign(friend,{x:0,z:-24});
  for(let i=0;i<12;i++) { m.input(p.id,{fire:true,ads:true,yaw:-Math.PI/2});m.step(); }
  assert.equal(q.hp,0);assert.equal(friend.hp,100);
  assert.equal(q.deaths,1);assert.equal(p.kills,1);
  assert.deepEqual(m.score,[1,0]);
  const events=m.drainEvents();
  assert.ok(events.some(e=>e.type==='kill' && e.id===p.id && e.target===q.id && e.head));
  m.input(p.id,{});
  step(m,Math.ceil(RESPAWN/TICK));
  assert.ok(m.drainEvents().some(e=>e.type==='spawn' && e.id===q.id));
  assert.equal(q.hp,100);assert.ok(q.shield>0);
});

test('Distinct fire rates, semi-auto press, magazine preservation and reload',()=>{
  for (const weapon of WEAPONS.keys()) {
    const m=fixture(), p=m.players[0];
    m.input(p.id,{weapon});step(m,10);
    for (let i=0;i<30;i++) {m.input(p.id,{fire:true}); m.step();}
    const shots=m.drainEvents().filter(e=>e.type==='shot').length;
    assert.equal(shots,WEAPONS[weapon].auto ? WEAPONS[weapon].rate : 1);
    m.input(p.id,{weapon:(weapon+1)%WEAPONS.length});step(m,10);
    m.input(p.id,{weapon});step(m,10);
    assert.equal(m.snapshot().players[0].ammo,WEAPONS[weapon].mag-shots);
    m.input(p.id,{reload:true});m.step();
    assert.equal(p.reload,WEAPONS[weapon].reload);
    step(m,Math.ceil(p.reload/TICK));
    assert.equal(m.snapshot().players[0].ammo,WEAPONS[weapon].mag);
  }
});

test('New loadouts preserve slot IDs and the short pulse expires at its limit',()=>{
  assert.deepEqual(WEAPONS.slice(4,7).map(w=>w.key),['nova','volt','titan']);
  const m=fixture(), [p,q]=m.players;
  Object.assign(p,{x:-17,z:-24});
  Object.assign(q,{x:6,z:-24});
  const pulse={weapon:4,ads:true,yaw:-Math.PI/2,pitch:-.055};
  m.input(p.id,pulse);step(m,10);
  m.input(p.id,{...pulse,fire:true});m.step();
  const e=m.drainEvents().find(e=>e.type==='shot');
  assert.equal(q.hp,100);
  assert.ok(Math.abs(Math.hypot(e.tx-e.x,e.ty-e.y,e.tz-e.z)-WEAPONS[4].range)<1e-5);
  q.x=-11;
  m.input(p.id,pulse);step(m,10);
  m.input(p.id,{...pulse,fire:true});m.step();
  assert.equal(q.hp,100-WEAPONS[4].damage);
});

test('Grenade throw, cooldown, delayed blast, cover, splash damage and team immunity',()=>{
  const m=fixture(), [p,q,friend,covered]=m.players;
  Object.assign(p,{x:-8,z:0});
  m.input(p.id,{grenade:true});m.step();
  assert.equal(m.grenades.length,1);
  assert.ok(m.drainEvents().some(e=>e.type==='throw'));
  step(m,15);
  m.input(p.id,{grenade:true});m.step();
  assert.equal(m.grenades.length,1);
  Object.assign(q,{x:-3,z:0});Object.assign(friend,{x:-3,z:1});
  Object.assign(covered,{x:2.5,z:0});
  Object.assign(m.grenades[0],{x:-2.5,y:.2,z:0,vx:0,vy:0,vz:0});
  step(m,36);
  assert.ok(p.grenade>0 && !m.grenades.length);
  assert.equal(q.hp,0);assert.equal(friend.hp,100);assert.equal(covered.hp,100);
  const events=m.drainEvents();
  assert.equal(events.filter(e=>e.type==='explode').length,1);
  assert.ok(events.some(e=>e.type==='kill' && e.weapon===GRENADE));
});

test('Time limit, reset, seat replacement, full room and clean name',()=>{
  const m=fixture(), id=m.players[1].id;
  assert.throws(()=>m.join('ninth'),/已满/);
  m.leave(id);
  assert.ok(m.players[1].bot);
  const newId=m.join('<test>\n',2);
  assert.equal(m.players[1].name,'test');assert.notEqual(id,newId);
  m.time=MAX_TIME-TICK;m.step();
  assert.ok(m.ended);assert.equal(m.winner,-1);
  m.reset();
  assert.ok(!m.ended && !m.time);
  assert.equal(m.players[1].id,newId);
});

async function connect(url,clients) {
  const socket=new WebSocket(url);
  clients.push(socket);
  const queue=[];
  socket.on('message',data=>queue.push(JSON.parse(data.toString())));
  await once(socket,'open');
  return {
    send:msg=>socket.send(JSON.stringify(msg)),
    close:()=>socket.close(),
    async wait(predicate) {
      const stop=Date.now()+3000;
      while (Date.now()<stop) {
        while (queue.length) {
          const data=queue.shift();
          if (predicate(data)) return data;
        }
        await new Promise(resolve=>setTimeout(resolve,8));
      }
      throw new Error('Timed out waiting for room update');
    }
  };
}

test('HTTP assets, LAN info, WS room sync, replay, disconnect and nonexistent rooms',async t=>{
  let match;
  const server=createServer(options=>match=new Match(options)), clients=[];
  t.after(async ()=>{
    for(const socket of clients) socket.terminate();
    server.closeAllConnections();
    await new Promise(resolve=>server.close(resolve));
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const host='127.0.0.1:'+server.address().port, url='ws://'+host+'/ws';
  const get=path=>fetch('http://'+host+path);
  assert.equal((await get('/?room=AB123')).status,200);
  assert.match((await get('/assets/emblem.svg')).headers.get('Content-Type'),/image\/svg\+xml/);
  assert.match((await get('/src/sim.js')).headers.get('Content-Type'),/javascript/);
  assert.equal((await get('/server.mjs')).status,404);
  assert.equal((await get('/assets/%2e%2e%2fserver.mjs')).status,404);
  const info=await (await get('/api/lan')).json();
  assert.ok(Array.isArray(info.urls));
  assert.equal(info.version,VERSION);
  const awm=WEAPONS.findIndex(w=>w.key==='awm');
  assert.equal(awm,3);
  assert.notEqual(awm,GRENADE);
  assert.equal((await get('/assets/awm.glb')).status,200);
  const a=await connect(url,clients), b=await connect(url,clients);
  b.send({type:'join',code:'-----'});
  assert.match((await b.wait(d=>d.type==='error')).message,/找不到房间/);
  a.send({type:'create',name:'甲',map:1,weapon:2,difficulty:2});
  const first=await a.wait(d=>d.type==='welcome');
  assert.match(first.code,/^[A-Z2-9]{5}$/);assert.equal(first.map,1);
  b.send({type:'join',name:'乙',code:first.code.toLowerCase(),weapon:awm});
  const second=await b.wait(d=>d.type==='welcome');
  assert.equal(second.weaponCount,WEAPONS.length);
  assert.equal(first.code,second.code);assert.notEqual(first.id,second.id);
  const both=await a.wait(d=>d.state?.players.some(p=>p.id===second.id));
  assert.deepEqual(both.state.players.filter(p=>!p.bot).map(p=>p.team),[0,1]);
  assert.equal(both.state.players.find(p=>p.id===second.id).weapon,awm);
  b.send({type:'input',fire:true,weapon:awm});
  const shot=await a.wait(d=>d.events?.some(e=>e.type==='shot' && e.id===second.id));
  assert.equal(shot.events.find(e=>e.type==='shot'&&e.id===second.id).weapon,awm);
  assert.equal(shot.state.players.find(p=>p.id===second.id).ammo,WEAPONS[awm].mag-1);
  for (const weapon of [4,5,6]) {
    b.send({type:'input',weapon});
    const swap=await a.wait(d=>d.state?.players.some(p=>p.id===second.id && p.weapon===weapon));
    assert.equal(swap.state.players.find(p=>p.id===second.id).ammo,WEAPONS[weapon].mag);
  }
  match.time=MAX_TIME-TICK;
  await Promise.all([a,b].map(socket=>socket.wait(d=>d.state?.ended)));
  a.send({type:'replay'});
  for(const socket of [a,b]) {
    const welcome=await socket.wait(d=>d.type==='welcome');
    assert.equal(welcome.code,first.code);
    const restart=await socket.wait(d=>d.state && !d.state.ended);
    assert.deepEqual(restart.state.score,[0,0]);
    assert.equal(restart.state.players.filter(p=>!p.bot).length,2);
  }
  b.close();
  const last=await a.wait(d=>d.state?.players.filter(p=>!p.bot).length===1);
  assert.ok(last.state.players.some(p=>p.id===first.id));
});

test('Pregame room waits for its leader and transfers ownership',async t=>{
  let match;
  const server=createServer(options=>match=new Match(options)), clients=[];
  t.after(async ()=>{
    for(const socket of clients)socket.terminate();
    await new Promise(resolve=>server.close(resolve));
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const url='ws://127.0.0.1:'+server.address().port+'/ws';
  const a=await connect(url,clients),b=await connect(url,clients);
  a.send({type:'create',wait:true,map:1,name:'渡鸦'});
  const first=await a.wait(d=>d.type==='waiting');
  assert.equal(first.leader,first.id);
  b.send({type:'join',name:'渡鸦',code:first.code});
  const second=await b.wait(d=>d.type==='waiting');
  assert.notEqual(second.players[0].name,second.players[1].name);
  assert.equal(second.leader,first.id);
  b.send({type:'deploy'});
  await new Promise(resolve=>setTimeout(resolve,160));
  assert.equal(match.time,0);
  a.close();
  const next=await b.wait(d=>d.type==='waiting');
  assert.equal(next.leader,second.id);
  b.send({type:'deploy'});
  const welcome=await b.wait(d=>d.type==='welcome');
  assert.equal(welcome.map,1);
  const live=await b.wait(d=>d.type==='state'&&d.state.time>0);
  assert.equal(live.state.players.filter(p=>p.bot).length,7);
});

test('A reserved LAN invitation starts fresh after all players have left',async t=>{
  const server=createServer(undefined,{code:'AB2cd',map:1}),clients=[];
  t.after(async()=>{
    for(const socket of clients)socket.terminate();
    await new Promise(resolve=>server.close(resolve));
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const a=await connect('ws://127.0.0.1:'+server.address().port+'/ws',clients);
  for(const name of ['first','next']){
    a.send({type:'join',name,code:'AB2CD',weapon:3});
    const lobby=await a.wait(d=>d.type==='waiting');
    assert.equal(lobby.map,1);
    assert.equal(lobby.leader,lobby.id);
    assert.equal(lobby.players.length,1);
    assert.equal(lobby.players[0].weapon,3);
    assert.equal(lobby.players[0].name,name);
    a.send({type:'deploy'});
    const first=await a.wait(d=>d.type==='state');
    assert.equal(first.state.time,0);
    assert.deepEqual(first.state.score,[0,0]);
    a.send({type:'leave'});
  }
});

test('Every walkable navigation node and all twelve spawns share a connected component',()=>{
  assert.equal(MAPS.length,6);
  for (const [id,map] of MAPS.entries()) {
    assert.equal(map.id,id);
    const arena=new Match({map:id}).arena;
    const spawns=map.spawns.flat();
    assert.equal(spawns.length,12);
    const seen=new Set([arena.closest(spawns[0]).i]);
    for (const i of seen) for(const j of arena.nodes[i].edges) seen.add(j);
    assert.equal(seen.size,arena.nodes.filter(Boolean).length,map.name);
    for(const p of spawns) assert.ok(seen.has(arena.closest(p).i),map.name);
  }
});

test('Host and guest agree on the arena before and after deployment for every map',async t=>{
  const server=createServer(),clients=[];
  t.after(async()=>{
    for (const socket of clients) socket.terminate();
    await new Promise(resolve=>server.close(resolve));
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const url='ws://127.0.0.1:'+server.address().port+'/ws';
  for (const map of MAPS) {
    const host=await connect(url,clients),guest=await connect(url,clients);
    host.send({type:'create',wait:true,map:map.id,name:'host'});
    const lobby=await host.wait(d=>d.type==='waiting');
    assert.equal(lobby.map,map.id);
    guest.send({type:'join',code:lobby.code,name:'guest'});
    const joined=await guest.wait(d=>d.type==='waiting');
    assert.equal(joined.map,map.id);
    assert.equal(joined.players.length,2);
    host.send({type:'deploy'});
    await Promise.all([host,guest].map(async c=>{
      const ready=await c.wait(d=>d.type==='welcome');
      assert.equal(ready.map,map.id);
      assert.equal(ready.code,lobby.code);
      const live=await c.wait(d=>d.type==='state');
      assert.equal(live.state.players.filter(p=>!p.bot).length,2);
      c.close();
    }));
  }
});

test('New maps open onto clear lanes without direct sight between opposing spawns',()=>{
  for (const map of MAPS.slice(3)) {
    const a=new Match({map:map.id}).arena;
    for (const p of a.spawns.flat()) {
      const length=a.trace(p.x,.45,p.z,-Math.sin(p.yaw),0,-Math.cos(p.yaw),90,.6);
      assert.ok(length>=8,map.name+' '+p.x);
    }
    for (const p of a.spawns[0]) for (const q of a.spawns[1]) {
      const d=Math.hypot(q.x-p.x,q.z-p.z);
      assert.ok(a.trace(p.x,EYE,p.z,(q.x-p.x)/d,0,(q.z-p.z)/d)<d,map.name+' '+p.x+' '+q.x);
    }
  }
});
