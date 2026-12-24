// Verify the finished offline file, including camera-space handoff and projectile deflection.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict');
const { resolve } = require('node:path'),
  { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1152, height: 648 }, offline: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
    });
    await page.goto(pathToFileURL(resolve('白板幸存者.html')).href);
    await page.waitForFunction(() => ready, null, { polling: 20 });
    for (const [width, height, mode3d] of [
      [1152, 648, true],
      [390, 844, true],
      [1152, 648, false],
    ]) {
      await page.setViewportSize({ width, height });
      const result = await page.evaluate((mode3d) => {
        resize();
        muted = true;
        home();
        Math.random = randomSeed(55);
        preferences.view = mode3d;
        newGame(0);
        const g = G,
          p = g.p;
        g.yaw = 0;
        g.view = Number(mode3d);
        g.fp = mode3d;
        g.foes = [];
        g.spawn = 50;
        p.inv = 0;
        let theta = 0,
          bend = 0,
          margin = 1;
        const key = 'avatar';
        const check = (ok, n) => {
          if (!ok) throw Error(n);
        };
        check(Ink3.enabled, 'No WebGL2');
        playFrame();
        Quill.twirl();
        Quill.twirl();
        check(p.spinCount === 1, 'cooldown');
        launch(at(p, 0, 81), PI, 'arrow', 10, 234, 450, { evil: true, r: 4 });
        const shot = g.shots[0];
        for (let i = 1; i <= 81; i++) {
          simulate(1 / 60);
          playFrame();
          const state = Quill.tracks.get(key);
          check(state.tip.every(Number.isFinite), 'invalid tip');
          const q = Ink3.scope(state.tip, Ink3.cam);
          margin = min(margin, q.x / W, q.y / H, 1 - q.x / W, 1 - q.y / H);
          const flex = hypot(...state.bend);
          bend = max(bend, flex);
          check(flex <= 7.80001, 'excessive flex');
          if (p.spin > 0) {
            let angle = Quill.spinCurve(Quill.spinOf(p)).theta;
            check(angle >= theta, 'spin went backwards');
            theta = angle;
          }
          if (i === 2) check(shot.evil, 'parry before wrist lifted');
          if (i === 14)
            check(
              !shot.evil && shot.kind === 'blade' && shot.v === 615 && p.parries === 1 && shot.x > 60,
              'parry',
            );
          check(!panel, 'interrupted');
        }
        const rest = hypot(...Quill.tracks.get(key).bend);
        check(p.hp === p.maxhp && p.spin === 0 && abs(theta / TAU - 2) < 0.00001, 'two rotations');
        check(bend > 1.6 && rest < 0.47, 'recovery');
        check(g.broken === 0, 'distant crate broken early');
        Fracture.strike(-PI / 2);
        for (let i = 0; i < 7; i++) simulate(1 / 60);
        check(!g.shots.some((s) => s.smash), 'premature release');
        for (let i = 0; i < 11; i++) simulate(1 / 60);
        check(g.broken && g.debris.length > 5, 'no break');
        const count = g.debris.length;
        for (let i = 0; i < 110; i++) simulate(1 / 60);
        check(g.bounces > 0 && g.debris.some((s) => s.rest), 'no bouncing or settling');
        Quill.twirl();
        Fracture.strike(0);
        check(p.queueHeavy === (mode3d ? -PI / 2 : 0), 'queued strike');
        for (let i = 0; i < 66; i++) simulate(1 / 60);
        check(p.queueHeavy == null && p.pendingSmash, 'missed queued attack');
        Quill.twirl();
        check(p.spinCount === 2, 'duplicate action');
        for (let i = 0; i < 101; i++) {
          if (i === 3 || i === 42 || i === 70) changeView();
          cameraMove(1 / 60);
          simulate(1 / 60);
          if (i % 2 === 0) playFrame();
          check(c.globalAlpha === 1 && !panel, 'state leak');
        }
        check(Ink3.gl.getError() === 0, 'WebGL');
        return {
          key,
          W,
          H,
          rotations: theta / TAU,
          margin: +margin.toFixed(4),
          maxBend: +bend.toFixed(3),
          rest: +rest.toFixed(3),
          parries: p.parries,
          fragments: count,
          bounces: g.bounces,
        };
      }, mode3d);
      console.log(result);
      assert(result.margin > 0, 'Tip should stay in the frame');
    }
    console.log(
      await page.evaluate(() => {
        const check = (ok, why) => {
          if (!ok) throw Error(why);
        };
        function reset(board = true) {
          Math.random = randomSeed(213);
          preferences.view = false;
          newGame(0, board);
          G.foes = [];
          G.spawn = 80;
          G.buddy.fire = 80;
          G.p.inv = 0;
          G.p.fire = 55;
        }
        function steps(n, render = false) {
          for (let j = 0; j < n; j++) {
            simulate(1 / 60);
            if (render) playFrame();
            check(!panel && c.globalAlpha === 1, 'panel or alpha leak');
          }
        }
        for (let a of [0, PI / 2, PI, -PI / 2]) {
          reset();
          let f = spawn('walker', at(G.p, a, 149));
          f.hp = f.maxhp = 125;
          hurtEnemy(f, 14, 60, G.p, false, 1720);
          check(f.flying && f.hp === 111, 'first hit should be nonlethal');
          steps(48);
          check(G.kills === 1 && G.ringouts === 1 && G.falls.length === 1, 'exit missed or counted twice');
          steps(65);
          check(G.kills === 1 && G.falls.length === 0, 'fall cleanup');
        }
        reset();
        const target = spawn('walker', at(G.p, 0, 89));
        hurtEnemy(target, 1000, 0, G.p, false, 1700);
        steps(62);
        check(G.kills === 1 && G.ringouts === 1, 'lethal launch counted twice');
        reset();
        const guard = spawn('guard', G.seals[0], G.seals[0]);
        hurtEnemy(guard, 5, 0, G.p, false, 2100);
        check(!guard.flying && !G.ringouts, 'guardian bypass');
        reset(false);
        let p = G.p;
        Martial.jump();
        steps(22);
        const high = p.form.z;
        check(high > 65, 'apex missing');
        launch({ x: 0, y: 10 }, -PI / 2, 'arrow', 10, 400, 60, { evil: true, r: 4 });
        steps(11);
        check(p.hp === p.maxhp, 'airborne player hit by low arrow');
        steps(30);
        check(p.form.z === 0 && p.form.landing < 0, 'landing did not settle');
        launch({ x: 0, y: 10 }, -PI / 2, 'arrow', 10, 400, 60, { evil: true, r: 4 });
        steps(2);
        check(p.hp < p.maxhp, 'ground target should take damage');
        reset(true);
        p = G.p;
        Martial.jump();
        steps(25);
        Fracture.strike();
        check(p.form.dive, 'air attack did not commit');
        steps(12);
        check(G.broken > 0 && p.form.z === 0, 'plunge landing failed');
        reset(false);
        p = G.p;
        keys.add('KeyD');
        Martial.jump();
        steps(9);
        doDash();
        let rotation = 0;
        for (let j = 0; j < 36; j++) {
          steps(1, true);
          rotation = max(rotation, p.form.turn);
        }
        keys.clear();
        check(rotation > 6.2 && p.x > 180, 'air roll');
        steps(22);
        check(p.form.z === 0 && p.dash === 0 && p.form.tuck === 0, 'roll recovery');
        const level = G.level,
          player = G.p,
          round = G.round;
        G.fp = true;
        G.view = 1;
        G.yaw = 1.82;
        Doodle.toggle();
        cameraMove(0.021);
        steps(5, true);
        Doodle.toggle();
        steps(6, true);
        check(
          G.fp && G.p === player && G.level === level && G.round === round && abs(G.yaw - 1.82) < 0.001,
          'mode switch lost progress',
        );
        return { fourEdges: true, guard: true, lethal: true, parabola: high, plunge: true, airRoll: rotation };
      }),
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
