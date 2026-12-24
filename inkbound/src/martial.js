// Kinematics shared by the third-person rig, paper outline, eye camera and gallery.
const Martial = (() => {
  const gravity = 1430,
    speed = 461,
    load = 0.097,
    airtime = (2 * speed) / gravity,
    rollLength = 0.532;
  function fresh() {
    return {
      z: 0,
      vz: 0,
      age: -1,
      brace: 0,
      air: 0,
      vx: 0,
      vy: 0,
      landing: -1,
      tuck: 0,
      turn: 0,
      bank: 0,
      plant: 0,
      dive: false,
    };
  }
  function jump() {
    if (Net.action('jump')) return;
    if (!playing() || G.p.airAction || Acro.counter(false) || Acro.jump()) return;
    const p = G.p,
      m = p.form;
    if (m.age >= 0 || m.landing >= 0) return;
    if (p.dash > 0) {
      m.next = true;
      return;
    }
    Duel.resetHold(p);
    m.age = 0;
    m.vz = speed;
    m.next = false;
    m.dive = false;
  }
  function roll(m, u) {
    m.turn = TAU * smooth(0.086, 0.91, u);
    m.tuck = smooth(0.001, 0.192, u) * (1 - smooth(0.776, 1, u));
    m.plant = smooth(0.095, 0.27, u) * (1 - smooth(0.49, 0.64, u));
    m.bank = sin(TAU * u) * m.tuck;
  }
  function land(g, m) {
    const p = g.p;
    m.z = 0;
    m.vz = 0;
    m.age = -1;
    m.air = 0;
    m.landing = 0;
    spray(p, ink, m.dive ? 24 : 7, 116, 8);
    wave(p, m.dive ? 159 : 55, m.dive ? scarlet : ink, 0.26);
    playSound('hit', m.dive ? 0.89 : 0.31, m.dive ? 0.75 : 0.89);
    if (m.dive) {
      Fracture.impact(p, 151, null, 352, 5);
      for (const f of g.foes)
        if (dist(f, p) < 151 + f.r) hurtEnemy(f, heroDamage() * 1.86, 263, p, false, 1570);
      punch(8);
    } else punch(1.4);
    m.dive = false;
  }
  function tick(g, dt, v) {
    const p = g.p,
      m = p.form;
    if (p.dash <= 0) {
      roll(m, 0);
      m.caught = null;
      if (m.next) jump();
      if (p.queueSpin && !p.pendingSmash) {
        p.queueSpin = false;
        Quill.twirl();
      }
      if (p.queueHeavy != null && p.spin <= 0) {
        const a = p.queueHeavy;
        p.queueHeavy = null;
        Fracture.strike(a);
      }
    }
    if (m.age >= 0) {
      const prev = m.age;
      m.age += dt;
      m.brace = smooth(0, load, m.age) * (1 - smooth(load, load + 0.11, m.age));
      if (m.age >= load) {
        if (prev < load) {
          m.vx = v.x;
          m.vy = v.y;
          playSound('swish', 0.48, 1.28);
          wave(p, 39, ink, 0.19);
        }
        const h = min(dt, m.age - load);
        m.z += m.vz * h - 0.5 * gravity * h * h;
        m.vz -= gravity * h;
        m.air = smooth(0, 45, m.z);
        const steer = 1 - Math.exp(-h * (v.mag > 0.04 ? 5.3 : 1.36));
        m.vx = mix(m.vx, v.x, steer);
        m.vy = mix(m.vy, v.y, steer);
        v = { x: m.vx, y: m.vy, mag: hypot(m.vx, m.vy) };
        if (m.z <= 0 && m.vz < 0) land(g, m);
      }
    }
    if (m.landing >= 0) {
      m.landing += dt;
      m.brace = sin(PI * clamp(m.landing / 0.19)) * 0.97;
      if (m.landing >= 0.19) {
        m.landing = -1;
        m.brace = 0;
      }
    }
    if (p.dash > 0) roll(m, clamp(1 - (p.dash - dt) / rollLength));
    return v;
  }
  function distance(p, dt) {
    // The velocity peaks around inversion and brakes on the forward foot.
    const u = clamp(1 - p.dash / rollLength),
      v = clamp(u + dt / rollLength);
    return 183.35 * (v - u - (0.48 * (sin(TAU * v) - sin(TAU * u))) / TAU);
  }
  function pose(act, t) {
    const m = fresh(),
      d = t - 0.29;
    if (act === 5 && d >= 0) {
      let u = clamp(d - load, 0, airtime);
      m.z = speed * u - 0.5 * gravity * u * u;
      m.air = smooth(0, 45, m.z);
      m.brace =
        smooth(0, load, d) * (1 - smooth(load, load + 0.11, d)) +
        sin(PI * clamp((d - load - airtime) / 0.19));
    } else if (act === 6) roll(m, clamp(d / rollLength));
    return m;
  }
  function pivot(root, m) {
    if (!m?.tuck) return root;
    const tilt = 0.78 * m.tuck * sin(m.turn * 0.5);
    return Ink3.frame(Ink3.frame(root, [0, 31, 0], 0, m.turn, tilt), [0, -31, 0]);
  }
  return { fresh, jump, tick, distance, pose, rollLength, pivot };
})();
