const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { pathToFileURL } = require('url'),
  { resolve } = require('path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  try {
    page.on('pageerror', (e) => console.log('error', e.stack));
    await page.goto(pathToFileURL(resolve('白板幸存者.html')).href);
    await page.waitForFunction(() => ready);
    const output = await page.evaluate(() => {
      muted = true;
      const samples = [];
      for (let i = 0; i < 27; i++) {
        Math.random = randomSeed(100 + i * 17);
        preferences.view = i % 2 === 1;
        newGame(i % 3, i >= 18);
        const g = G,
          order = [],
          choices = [];
        let used = 0,
          update = 0;
        for (let f = 0; f < 60 * 155 && !g.ended; f++) {
          if (panel) throw Error('Combat interrupted by ' + panel);
          const goal = seekGoal(),
            p = g.p;
          if (!g.boss) {
            if (order.at(-1) !== goal.id) order.push(goal.id);
            if (dist(p, goal) > 50) g.waypoint = { x: goal.x, y: goal.y };
          } else if (++update % 22 === 1) {
            const a = angle(goal, p);
            if (dist(p, goal) > 480) g.waypoint = at(goal, a, 300);
            else g.waypoint = at(goal, a + 0.7, 210);
          }
          if (g.paper && f % 78 === 0) Fracture.strike();
          if (g.paper && f % 239 === 0) Quill.twirl();
          if (g.fp) g.turn = angle(p, goal) + PI / 2;
          if (p.charge >= 100 && (g.boss || g.here || g.foes.some((f) => dist(f, p) < 50))) {
            castPet();
            used++;
          }
          cameraMove(1 / 60);
          simulate(1 / 60);
          if (f % 180 === 0) playFrame();
          if (!Number.isFinite(p.hp + p.x + p.y)) throw Error('Bad position');
        }
        if (!g.won || g.captured !== 3) throw Error('Failed to reach the next round ' + i);
        samples.push({
          id: i,
          pet: g.pet,
          thirdPerson: g.fp,
          paper: g.paper,
          ringouts: g.ringouts,
          order: order.join(''),
          outcome: panel,
          secs: round(g.time),
          hp: g.p.hp,
          count: g.captured,
          k: g.kills,
          lv: g.level,
          boss: g.boss && round(g.boss.hp),
          ult: used,
          broken: g.broken,
          bounces: g.bounces,
        });
        if (g.won) {
          runAction('next');
          if (g.round !== 2 || g.ended || g.p.hp !== g.p.maxhp) throw Error('Next round');
        }
      }
      return samples;
    });
    console.table(output);
  } finally {
    await browser.close();
  }
})();
