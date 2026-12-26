import { C, clamp, rise } from './drive.js';
const { PI, sin, cos, hypot, atan2, random } = Math,
  TAU = 2 * PI;
const frac = (x) => x - Math.floor(x);
export function effects(canvas, V) {
  const ctx = canvas.getContext('2d'),
    screen = V.screen,
    cam = V.cam;
  const motes = [],
    bits = [];
  let trail = 0;
  for (let i = 0; i < 105; i++) motes.push({ x: random(), y: random(), f: random(), k: random() });
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 1.6);
    canvas.width = innerWidth * d;
    canvas.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  resize();
  function burst(x, z, h, party) {
    for (let i = 0; i < (party ? 44 : 17); i++) {
      const t = TAU * random(),
        r = 0.85 + random() * 2.24;
      bits.push({
        x,
        z,
        h,
        dx: r * cos(t),
        dz: r * sin(t),
        dy: random() * 3.1 + 2.68,
        age: 0,
        ttl: 0.58 + random() * 0.72,
        color: ['#fff5ac', '#ffbb24', '#ff7352', '#fff9d3', '#ffab7b'][i % 5],
        size: 0.06 + random() * 0.07,
        party,
      });
    }
  }
  function dot(x, y, r, color, fade = 1) {
    ctx.fillStyle = color;
    ctx.globalAlpha = clamp(fade);
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.1, r), 0, TAU);
    ctx.fill();
  }
  function draw(g, dt) {
    const { car: a, level, t, stage } = g,
      px = cam.scale;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, cam.width, cam.height);
    // Chimney in the same rotated coordinate frame as the clinic
    const [hx, hz, ha] = level.home;
    const [cx, cy] = screen(
      hx + 1.15 * cos(ha) + 0.98 * sin(ha),
      hz + 1.15 * sin(ha) - 0.98 * cos(ha),
      rise(stage, hx, hz) + 4.75,
    );
    for (let j = 0; j < 7; j++) {
      let f = frac(t * 0.363 + j / 7);
      dot(
        cx + px * (f * f * 0.86 + sin(f * 6.13) * 0.091),
        cy - px * f * 1.94,
        (0.091 + f * 0.334) * px,
        '#fffbef',
        0.46 * (1 - f),
      );
    }
    // Soft tyre dust and damp spray, emitted behind the wheels.
    if (a.speed > 1.3 && g.phase === 'driving') {
      trail += a.speed * dt * (a.ground.wet ? 19 : 5.4);
      while (trail >= 1) {
        trail--;
        const l = (random() > 0.5 ? 1 : -1) * 0.86,
          wet = a.ground.wet;
        bits.push({
          x: a.x - 1.04 * sin(a.yaw) + l * cos(a.yaw),
          z: a.z - 1.04 * cos(a.yaw) - l * sin(a.yaw),
          h: a.ground.h + 0.126,
          size: 0.04 + random() * 0.105,
          age: 0,
          ttl: 0.35 + random() * 0.37,
          dx: random() - 0.5,
          dz: random() - 0.5,
          dy: wet ? 1 + random() * 2 : 0.32,
          color: wet ? '#bdedfa' : a.ground.grass > 0.15 ? '#d9dc72' : '#ffe3aa',
          dust: true,
          wet,
        });
      }
    }
    for (let j = bits.length - 1; j >= 0; j--) {
      let p = bits[j];
      p.age += dt;
      if (p.age > p.ttl) {
        bits.splice(j, 1);
        continue;
      }
      const f = p.age / p.ttl,
        k = p.age;
      const [x, y] = screen(
        p.x + k * p.dx,
        p.z + k * p.dz,
        p.h + p.dy * k - (p.dust ? (p.wet ? 3.8 : 0) : 4.8) * k * k,
      );
      if (p.dust) dot(x, y, p.size * px * (0.53 + f), p.color, (p.wet ? 0.8 : 0.42) * (1 - f));
      else {
        const r = p.size * px * (1 - f * f);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(f * 4.3);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = clamp(1.85 - f * 2);
        if (p.party) ctx.fillRect(-r * 0.48, -r, r * 0.96, r * 2);
        else {
          ctx.beginPath();
          for (let j = 0; j < 8; j++) {
            let a = (TAU * j) / 8,
              b = j % 2 ? 0.346 * r : r;
            ctx.lineTo(b * cos(a), b * sin(a));
          }
          ctx.fill();
        }
        ctx.restore();
      }
    }
    if (g.waypoints.length) {
      const [x, z] = g.waypoints.at(-1),
        [X, Y] = screen(x, z, g.track.height(x, z) + 0.12);
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = '#fff7d3';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.ellipse(X, Y, px * 0.367, px * 0.195, 0, 0, TAU);
      ctx.stroke();
    }
    if (stage === 1) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#e9f8ff';
      for (let j = 0; j < motes.length; j++) {
        const m = motes[j],
          x = frac(m.x - t * 0.123) * cam.width,
          y = frac(m.y + t * (0.88 + m.k * 0.31)) * cam.height;
        ctx.beginPath();
        ctx.globalAlpha = 0.21 + m.f * 0.36;
        ctx.lineWidth = 0.76 + m.f * 0.9;
        ctx.moveTo(x, y);
        ctx.lineTo(x - 3 - m.k * 3, y + 11 + m.k * 13);
        ctx.stroke();
      }
      for (const [x, z, w, d, angle] of level.puddles) {
        for (let i = 0; i < 4; i++) {
          const f = frac(t * 1.19 + i * 0.25);
          const [a, b] = screen(
            x + cos(i * 42) * w * 0.7 * cos(angle),
            z + cos(i * 42) * w * 0.7 * sin(angle) + 0.22 * sin(i + 5),
            0.051,
          );
          ctx.strokeStyle = '#c3eeff';
          ctx.lineWidth = 1.7;
          ctx.globalAlpha = 0.8 * (1 - f);
          ctx.beginPath();
          ctx.ellipse(a, b, (0.055 + f * 0.316) * px, (0.028 + f * 0.17) * px, 0, 0, TAU);
          ctx.stroke();
        }
      }
    } else {
      for (let j = 0; j < 54; j++) {
        let m = motes[j],
          u = frac(m.x + t * (0.008 * m.k + 0.002)),
          v = frac(m.y - t * (0.011 + m.f * 0.009));
        const x = u * cam.width + sin(t * 0.55 + j) * 21,
          y = v * cam.height + sin(t * 0.75 + j * 8) * 13;
        const fade = (0.32 + 0.36 * sin(j * 34 + t * 1.66)) * (0.4 + m.f * 0.61);
        dot(x, y, 1 + m.k * 1.85, '#fff7b0', fade);
        dot(x, y, 4.4 + m.k * 2.55, '#ffe372', fade * 0.12);
      }
      for (let i = 0; i < (stage === 0 ? 3 : 14); i++) {
        const m = motes[i],
          f = frac(t * (0.038 + 0.041 * m.f) + m.y);
        const x = frac(m.x + t * 0.055 + m.f * 0.13) * (cam.width + 22) - 11 + cos(t * 1.5 + m.f) * 29;
        const y = f * cam.height + sin(t * 2 + i) * 23;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(sin(t * 1.75 + i) * 1.36);
        ctx.fillStyle = stage === 2 ? ['#ffc03c', '#f59836', '#ffdd52'][i % 3] : '#badc45';
        ctx.globalAlpha = clamp(sin(f * PI) * 1.54) * 0.89;
        ctx.beginPath();
        ctx.ellipse(0, 0, (0.095 + 0.067 * m.k) * px, (0.019 + 0.045 * abs(cos(t * 2 + i))) * px, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }
  return {
    draw,
    resize,
    burst,
    reset: () => {
      bits.length = 0;
      trail = 0;
    },
  };
}
const abs = Math.abs;
