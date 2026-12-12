import assert from 'node:assert/strict';
import { Run, maxLife } from '../src/game.js';
import { songs } from '../src/music.js';
import { readFileSync } from 'node:fs';
for (const asset of ['animals', 'props']) {
  const glb = readFileSync(new URL('../public/' + asset + '.glb', import.meta.url));
  assert.equal(glb.toString('utf8', 0, 4), 'glTF');
  const nodes = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12))).nodes.map((n) => n.name);
  for (const key of asset === 'animals'
    ? ['Bunny', 'Kitty', 'Bear']
    : ['Star', 'Candy', 'Balloon', 'Note', 'Boss', 'Cake'])
    assert(nodes.includes(key));
}
for (const [id, song] of songs.entries()) {
  const bps = song.bpm / 60;
  assert.equal(song.bosses.length, 2);
  assert(song.pattern.length > 100);
  for (const fps of [24, 30, 60, 90, 120, 144]) {
    const events = {};
    const play = new Run(id, (kind, payload) => {
      (events[kind] ??= []).push(payload);
    });
    const laneCommands = play.items.filter((v, i) => i && v.lane !== play.items[i - 1].lane);
    const jumps = play.hazards.filter((h) => h.lane === null);
    for (let i = 0; i < ((5 + song.beats) * fps) / bps && !play.done; i++) {
      const t = -4 + (i * bps) / fps;
      if (laneCommands.length && t >= laneCommands[0].beat - 0.18) {
        const next = laneCommands.shift();
        play.move(next.lane - play.lane);
      }
      if (jumps.length && t >= jumps[0].beat - 0.42 * bps) {
        jumps.shift();
        play.leap();
      }
      play.update(t);
      assert(Math.abs(play.ahead(play.beat)) < 0.0001);
      assert(Number.isFinite(play.dist) && Number.isFinite(play.jump));
    }
    assert.equal(play.heart, maxLife);
    assert.equal(play.got, song.pattern.length, song.title + ' @ ' + fps + ' FPS');
    assert(!events.hit);
    assert(events.boost.length >= 3);
    assert.equal(events.boss.length, 2);
    assert.deepEqual(events.finish, [true]);
    assert(Object.values(play.counts).every((v) => v > 0));
    if (fps === 60) console.log(song.title, play.counts, 'score', play.score, 'boosts', events.boost.length);
  }
  const idle = new Run(id, () => {});
  for (let i = -4; i < song.beats + 1; i += 0.1) idle.update(i);
  assert(idle.done && idle.heart === 0);
}
console.log('Passed all 18 playthroughs and 3 idle failure cases.');
