(() => {
  window.stepKey = (code) => {
    for (const t of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(t, { code, bubbles: true }));
  };
  const plans = [['KeyL', 'KeyZ'], ['KeyK', 'KeyZ'], ['KeyZ']];
  const arms = [1, 2, 3],
    arenas = [0, 1, 3];
  let bout = -1,
    start = 0,
    pressed = false,
    prev = '',
    n = 0,
    heights = 0;
  const keys = (code) => {
    stepKey(code);
    window.scripted.push([window.ii, code]);
  };
  window.scripted = [];
  window.events = [];
  window.runPilot = (i) => {
    window.ii = i;
    if (i === 0) keys('KeyO');
    const g = G,
      p = g.p,
      t = g.training,
      f = t.foe,
      s = p.silk;
    if (t.i !== bout) {
      bout = t.i;
      start = i;
      n = 0;
      pressed = false;
      heights = 0;
      if (bout >= plans.length) return 'end';
      if (!bout) keys('Digit' + arms[bout]);
      for (let j = 0; j < 4 && g.realm !== arenas[bout]; j++) keys('KeyN');
    }
    if (
      !pressed &&
      f.art &&
      f.art.wind - f.art.t <= [0.248, 0.273, 0.225, 0.27, 0.238, 0.23, 0.242, 0.238][bout]
    ) {
      if (bout % 2 === 0) keys('KeyL');
      keys('KeyI');
      pressed = true;
    }
    if (
      s &&
      s.kind !== 'parry' &&
      s.kind !== 'throw' &&
      s.t > 0.085 &&
      s.chain === n &&
      n < plans[bout].length
    ) {
      keys(plans[bout][n++]);
    }
    const kind = s?.taken
      ? 'equip'
      : s?.releasedPole
        ? 'loose'
        : f.toss
          ? f.toss.landed
            ? 'land'
            : 'fly'
          : s?.kind || f.art?.kind || 'rest';
    if (kind !== prev || start === i) {
      window.events.push([i, bout, kind, s?.hits || 0, g.p.weapon, f.arm, g.realm, g.paper, p.hp]);
      prev = kind;
    }
    if (i - start > 218) return 'miss-' + bout + ' ' + [dist(p, f), p.hemCD, f.art?.kind, p.hp];
    return kind;
  };
})();
