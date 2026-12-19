import { Match } from '../src/sim.js'
import { IDS } from '../src/data.js'
for (let i = 0; i < 6; i++) {
  let m = new Match(IDS[i], 1, () => {}, 13071 + i, true)
  m.autoplay = true
  for (let j = 0; j < 30 * 660 && m.winner == null; j++) m.step(1 / 30)
  if (m.winner == null) throw new Error('Bridge stalemate ' + i)
  console.log(
    i,
    ~~m.t,
    m.winner,
    m.score,
    m.buildings.map((t) => ~~t.hp),
    m.heroes.map((u) => [Math.round(u.x), Math.round(u.z)].join('/')).join(' '),
  )
}
