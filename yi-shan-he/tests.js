import assert from "node:assert/strict";
import {
  puzzle,
  initial,
  moves,
  after,
  checked,
  notation,
} from "./src/rules.js";
import { choose } from "./src/ai.js";
const b = initial();
const perft = (b, s, d) =>
  d ? moves(b, s).reduce((a, m) => a + perft(after(b, m), -s, d - 1), 0) : 1;
assert.equal(b.length, 90);
assert.equal(perft(b, 1, 1), 44);
assert.equal(perft(b, 1, 2), 1920);
assert.equal(perft(b, 1, 3), 79666);
assert.equal(notation(b, [64, 1]), "炮八进七");
assert(moves(b, 1, 64).some((m) => m[1] === 1));
let line = Array(90).fill(0);
line[4] = -1;
line[85] = 1;
line[40] = 5;
assert(!moves(line, 1, 40).some((m) => m[1] === 39));
line[40] = 0;
assert(checked(line, 1) && checked(line, -1));
line[4] = 0;
line[3] = -1;
line[12] = 5;
line[22] = 5;
line[14] = 5;
assert(checked(line, -1) && moves(line, -1).length === 0);
const chooseResult = [0, 1, 2].map((l) => choose(b, -1, l));
for (let level = 0; level < 3; level++)
  assert(moves(b, -1).some((m) => m.join() == chooseResult[level].join()));
for (const [i, m] of [
  [27, 9],
  [45, 49],
  [63, 67],
].entries()) {
  const start = puzzle(i);
  assert(!checked(start, -1) && !checked(start, 1));
  assert(moves(start, 1).some((x) => x.join() === m.join()));
  assert(!moves(after(start, m), -1).length);
  assert(!moves(after(start, choose(start, 1, 1)), -1).length);
}
console.log("perft, notation, check, mate and AI OK");
