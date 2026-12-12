import test from 'node:test';
import assert from 'node:assert/strict';
import { Match, shape, PIECES } from '../public/engine.js';

const humans = ['a','b','c'].map((id,i)=>({id,name:id.toUpperCase(),avatar:i}));
const duel = (seed=17) => new Match({size:2,players:humans.slice(0,2),seed});
const me = (game,id='a') => game.snapshot(id).me;
const act = (game,action,id='a') => game.input(id,action);

// Stage a close-to-complete test position without replacing the piece or RNG.
function setupRows(p, rows, holes) {
  for (const y of rows) {
    p.board.fill(8,y*10,y*10+10);
    for (const x of holes) p.board[y*10+x]=0;
  }
}

test('paired bags, private preview, hold gating and drop shadow', () => {
  const game = duel();
  assert.equal(PIECES[1],'I');
  assert.deepEqual(shape(1),[[0,0],[1,0],[2,0],[3,0]]);
  assert.deepEqual(shape(0),[]);
  const first = me(game);
  assert.equal(first.active.color,4);
  assert.equal(first.active.ghostY,18);
  assert.deepEqual(first.next,me(game,'b').next);
  assert.equal(first.next.length,5);
  assert.equal(game.snapshot('a').opponents[0].next,undefined);
  assert.equal(act(game,'hold'),true);
  const held = me(game);
  assert.equal(held.hold,first.active.color);
  assert.equal(held.active.color,first.next[0]);
  assert.equal(act(game,'hold'),false);
  act(game,'drop');
  const placed = me(game);
  assert.equal(placed.canHold,true);
  assert.equal(placed.board.slice(190),'0001111000');
  assert.deepEqual([...new Set([held.hold,held.active.color,placed.active.color,...placed.next.slice(0,4)])].sort(), [1,2,3,4,5,6,7]);
  act(game,'hold');
  assert.equal(me(game).active.color,held.hold);
  assert.deepEqual(me(game).next,placed.next);
  assert.equal(first.board,'0'.repeat(200));
});

test('I rotation uses wall and floor kicks; lock delay resets on movement', () => {
  const game = duel(3);
  assert.equal(me(game).active.color,1);
  act(game,'cw');
  while (act(game,'left')) {}
  assert.equal(me(game).active.cells.every(([x])=>x===0),true);
  assert.ok(act(game,'ccw'));
  assert.equal(Math.min(...me(game).active.cells.map(([x])=>x)),0);
  while (act(game,'soft')) {}
  assert.equal(me(game).active.ghostY,0);
  assert.equal(me(game).score,19);
  assert.ok(act(game,'cw'));
  assert.deepEqual(me(game).active.cells.map(([,y])=>y),[16,17,18,19]);
  game.step(300);
  assert.ok(act(game,'right'));
  game.step(300);
  assert.equal(me(game).board,'0'.repeat(200));
  game.step(180);
  assert.equal(me(game).board.split('1').length,5);
  assert.equal(game.snapshot('a').events.at(-1).type,'lock');
});

test('consecutive clears send bonus garbage and report pre-collapse row positions', () => {
  const game = duel();
  setupRows(game.players[0],[18,19],[4,5]);
  act(game,'drop');
  assert.equal(me(game).board,'0'.repeat(200));
  assert.equal(me(game,'b').pending,2);
  setupRows(game.players[0],[19],[3,4,5,6]);
  act(game,'drop');
  assert.equal(me(game).combo,2);
  assert.equal(me(game).lines,3);
  assert.equal(me(game,'b').pending,4);
  const {events} = game.snapshot('a');
  assert.deepEqual(events.filter(e=>e.type==='clear').map(e=>e.rows), [[18,19],[19]]);
  assert.deepEqual(events.filter(e=>e.type==='attack').map(e=>e.amount), [2,2]);
  assert.deepEqual(game.snapshot('b').events.map(e=>e.type),['attack','attack']);
  act(game,'drop');
  assert.equal(me(game).combo,0);
  game.step(3501);
  assert.deepEqual(game.snapshot('a').events,[]);
});

test('four-line attack, cancellation, warning period and incoming row holes', () => {
  const game = duel(3);
  for (const id of ['a','b']) act(game,'cw',id);
  setupRows(game.players[0],[16,17,18,19],[5]);
  act(game,'drop');
  assert.equal(me(game,'b').pending,6);
  setupRows(game.players[1],[18,19],[5]);
  act(game,'drop','b');
  assert.equal(me(game,'b').pending,4);
  assert.equal(me(game).pending,0);
  game.step(3100);
  act(game,'drop','b');
  assert.equal(me(game,'b').pending,4);
  game.step(100);
  act(game,'drop','b');
  assert.equal(me(game,'b').pending,0);
  const base=me(game,'b').board.slice(160);
  assert.equal([...base].filter(c=>c==='8').length,36);
  const raised = game.snapshot('b').events.at(-1);
  assert.equal(raised.type,'garbage');
  assert.equal(raised.target,'a');
  assert.equal(raised.amount,4);
});

test('overflow awards KO once, confirms the winner and freezes the game', () => {
  const game = duel();
  setupRows(game.players[0],[18,19],[4,5]);
  act(game,'drop');
  game.step(3200);
  game.players[1].board[0]=7;
  act(game,'drop','b');
  const result = game.snapshot('a');
  assert.ok(result.ended);
  assert.equal(result.alive,1);
  assert.equal(result.me.rank,1);
  assert.equal(result.me.ko,1);
  assert.equal(result.opponents[0].rank,2);
  assert.equal(result.opponents[0].active,null);
  assert.equal(result.events.at(-1).type,'ko');
  assert.equal(result.events.at(-1).target,'b');
  assert.equal(act(game,'drop'),false);
  assert.equal(game.quit('b'),false);
  game.step(17000);
  assert.deepEqual(game.snapshot('a'),result);
});

test('target cycling, invalid inputs and spectator snapshot after disconnect', () => {
  const game = new Match({players:humans,size:3,seed:123});
  assert.equal(me(game).target,'b');
  assert.equal(act(game,'target'),true);
  assert.equal(me(game).target,'c');
  assert.equal(act(game,'target:a'),false);
  assert.equal(act(game,'target:__proto__'),false);
  assert.equal(act(game,'target:b'),true);
  assert.equal(game.quit('b'),true);
  assert.equal(game.quit('b'),false);
  assert.equal(me(game,'b').rank,3);
  assert.equal(me(game).target,'c');
  assert.equal(act(game,'target:b'),false);
  assert.equal(act(game,'drop','b'),false);
  assert.equal(act(game,null),false);
  assert.equal(act(game,'not-an-input'),false);
  assert.equal(game.snapshot('absent'),null);
  assert.equal(game.quit('c'),true);
  const result = game.snapshot('b');
  assert.ok(result.ended);
  assert.equal(result.opponents.find(p=>p.rank===1).id,'a');
  assert.equal(me(game).ko,0);
});

test('seeded matches replay identically, bot controls are private', () => {
  const opts={size:9,seed:426,players:humans.slice(0,1),difficulty:2};
  const one = new Match(opts), two = new Match(opts);
  for (const game of [one,two]) {
    assert.equal(game.input('b1','drop'),false);
    for (const action of ['hold','cw','right','drop','ccw','drop']) {
      game.step(1540);
      act(game,action);
    }
    game.step(34000);
  }
  assert.deepEqual(one.snapshot('a'),two.snapshot('a'));
});

test('99-player simulation with real bot clears completes with 99 distinct ranks', t => {
  const game = new Match({players:humans.slice(0,1),size:99,seed:17,difficulty:0});
  const start = performance.now();
  game.step(40000);
  const snap = game.snapshot('a');
  assert.equal(snap.total,99);
  assert.equal(snap.me.rank,0);
  assert.equal(snap.opponents.length,98);
  assert.equal(new Set(snap.opponents.map(p=>p.id)).size,98);
  assert.ok(snap.opponents.every(p=>p.bot && /^[0-8]{200}$/.test(p.board)));
  assert.ok(snap.opponents.some(p=>p.lines>0));
  assert.ok(new Set(snap.opponents.map(p=>p.board)).size>80);
  while (!game.ended && game.elapsed<360000) game.step(20);
  assert.ok(game.ended);
  assert.equal(game.alive,1);
  assert.deepEqual(game.players.map(p=>p.rank).sort((a,b)=>a-b),Array.from({length:99},(_,i)=>i+1));
  t.diagnostic('99 players, '+(game.elapsed/1000).toFixed(2)+' simulation seconds in '+(performance.now()-start).toFixed(1)+' ms');
});
