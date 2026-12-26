// 验收脚本：npm test（完整） / npm test -- quick（只截开局）
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const htmlFile = path.join(root, '羌塘无人区.html');
const quick = process.argv.slice(2).includes('quick');
const DT = 1 / 60;

if (!existsSync(htmlFile)) {
  console.error('找不到 羌塘无人区.html，先运行 npm run build');
  process.exit(1);
}
const url = pathToFileURL(htmlFile).href;

const failures = [];
const errors = [];
const assert = (ok, message) => { if (!ok) throw new Error(message); };

async function check(name, fn) {
  try {
    const note = await fn();
    console.log(`✓ ${name}${note ? `（${note}）` : ''}`);
  } catch (error) {
    failures.push(name);
    console.log(`✗ ${name}：${error.message.split('\n')[0]}`);
  }
}

function watch(page, label) {
  page.on('pageerror', (e) => errors.push(`[${label}] pageerror: ${e.message}`));
  page.on('console', (m) => {
    const text = m.text();
    const shader = /shader|WebGLProgram|GL_INVALID|INVALID_(OPERATION|VALUE|ENUM)|context lost/i.test(text);
    // SwiftShader 回读时的性能告警不算错误
    if (/GPU stall|performance warning|Automatic fallback to software/i.test(text)) return;
    if (m.type() === 'error' || (m.type() === 'warning' && shader)) errors.push(`[${label}] ${m.type()}: ${text.slice(0, 600)}`);
  });
  page.on('request', (r) => {
    if (!/^(file|data|blob):/.test(r.url())) errors.push(`[${label}] 单文件不应联网：${r.url().slice(0, 200)}`);
  });
}

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });

try {
  const context = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  watch(page, 'test');

  await page.goto(`${url}?test`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => {
    const g = window.game;
    return g && g.drive && g.car && g.camera && g.scene && g.renderer && g.input && g.action && g.step && g.render && g.reset;
  }, null, { timeout: 120000 });

  const step = (frames = 1) => page.evaluate(([n, dt]) => { for (let i = 0; i < n; i++) window.game.step(dt); }, [frames, DT]);
  const reset = async (s, frames = 2) => { await page.evaluate((v) => window.game.reset(v), s); await step(frames); };
  const action = (name) => page.evaluate((n) => window.game.action(n), name);

  const state = () => page.evaluate(() => {
    const { drive, car, camera, input } = window.game;
    car.updateWorldMatrix(true, true);
    camera.updateWorldMatrix(true, false);
    const V = car.position.constructor;
    const average = (name) => {
      const sum = new V();
      let count = 0;
      car.traverse((o) => { if (o.name === name) { sum.add(o.getWorldPosition(new V())); count++; } });
      return count ? sum.divideScalar(count) : null;
    };
    const head = average('headLamp');
    const tail = average('tailLamp');
    const flat = (v) => { v.y = 0; return v.normalize().toArray(); };
    const e = camera.matrixWorld.elements;
    return {
      s: drive.s,
      speed: drive.speed,
      pos: car.getWorldPosition(new V()).toArray(),
      cam: camera.getWorldPosition(new V()).toArray(),
      camRight: flat(new V(e[0], e[1], e[2])),
      camForward: flat(new V(-e[8], -e[9], -e[10])),
      carForward: head && tail ? flat(head.sub(tail)) : null,
      input: Object.fromEntries(['gas', 'back', 'left', 'right', 'hand'].map((k) => [k, !!input[k]])),
    };
  });

  // 没开 preserveDrawingBuffer：在 rAF 里 render，让这一帧被合成后再截图
  async function shot(file) {
    const range = await page.evaluate(() => new Promise((resolve, reject) => {
      requestAnimationFrame(() => {
        try {
          window.game.render();
          // 必须在 render 的同一任务里读画布
          const probe = document.createElement('canvas');
          probe.width = 64;
          probe.height = 36;
          const ctx = probe.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(window.game.renderer.domElement, 0, 0, 64, 36);
          const data = ctx.getImageData(0, 0, 64, 36).data;
          let min = 255;
          let max = 0;
          for (let i = 0; i < data.length; i += 4) {
            const light = (data[i] + data[i + 1] + data[i + 2]) / 3;
            min = Math.min(min, light);
            max = Math.max(max, light);
          }
          requestAnimationFrame(() => resolve(max - min));
        } catch (error) {
          reject(error);
        }
      });
    }));
    await page.screenshot({ path: path.join(root, file), type: 'jpeg', quality: 92, timeout: 120000 });
    assert(range > 8, `${file} 画面接近纯色（明暗差 ${range.toFixed(1)}）`);
    return file;
  }

  await step(2);
  await page.locator('#loader').waitFor({ state: 'hidden' });
  const start = await state();
  await check('开局截图 preview.jpg', () => shot('preview.jpg'));

  if (!quick) {
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const dist = (a, b) => Math.hypot(...sub(a, b));
    const testS = start.s + 40;

    async function releaseAll() {
      for (const key of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'Space']) {
        await page.keyboard.up(key);
      }
    }
    async function holding(keys, fn) {
      try {
        for (const key of keys) await page.keyboard.down(key);
        return await fn();
      } finally {
        await releaseAll();
      }
    }

    await check('前后灯命名且车头朝向与开局镜头一致', () => {
      assert(start.carForward, '车上找不到 headLamp / tailLamp');
      const alignment = dot(start.carForward, start.camForward);
      assert(alignment > 0.7, `车头与镜头前方夹角过大，dot=${alignment.toFixed(2)}`);
    });

    await check('无自带 rAF：不调用 step 时状态不动', async () => {
      await reset(testS);
      await holding(['KeyW'], () => step(60));
      const before = await state();
      await page.waitForTimeout(500);
      const after = await state();
      assert(before.s === after.s && dist(before.pos, after.pos) < 1e-6, `s ${before.s} → ${after.s}`);
    });

    await check('reset(s) 瞬移并清零速度', async () => {
      await reset(testS, 0);
      const now = await state();
      assert(Math.abs(now.s - testS) < 2, `期望 s=${testS}，实际 ${now.s}`);
      assert(Math.abs(now.speed) < 0.5, `speed=${now.speed}`);
      assert(dist(now.cam, now.pos) < 40, '相机没有跟到车旁');
    });

    const sets = [
      ['WASD', { gas: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD' }],
      ['方向键', { gas: 'ArrowUp', back: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }],
    ];
    for (const [label, keys] of sets) {
      await check(`${label} 写入 input 并在松开后清除`, async () => {
        for (const [field, key] of Object.entries(keys)) {
          const down = await holding([key], async () => (await state()).input);
          assert(down[field], `${key} 按下后 input.${field} 不为真`);
          assert(!(await state()).input[field], `${key} 松开后 input.${field} 未清除`);
        }
      });

      await check(`${label} 前进/后退方向（相机投影）`, async () => {
        for (const [field, sign] of [['gas', 1], ['back', -1]]) {
          await reset(testS);
          const a = await state();
          await holding([keys[field]], () => step(120));
          const b = await state();
          const along = dot(sub(b.pos, a.pos), a.camForward);
          assert(along * sign > 0.3, `${field} 沿镜头前方位移 ${along.toFixed(2)} m`);
        }
      });

      await check(`${label} 左右转向（相机投影）`, async () => {
        const run = async (turn) => {
          await reset(testS);
          return holding([keys.gas], async () => {
            await step(60);
            const a = await state();
            if (turn) await page.keyboard.down(turn);
            await step(45);
            const b = await state();
            return {
              lateral: dot(sub(b.pos, a.pos), a.camRight),
              heading: b.carForward ? dot(b.carForward, a.camRight) : 0,
            };
          });
        };
        // 与只踩油门对比，抵消弯道本身的影响
        const straight = await run(null);
        for (const [turn, sign] of [[keys.left, -1], [keys.right, 1]]) {
          const result = await run(turn);
          const lateral = (result.lateral - straight.lateral) * sign;
          const heading = (result.heading - straight.heading) * sign;
          assert(lateral > 0.05, `${turn} 屏幕横向位移方向错误或过小：${(lateral * sign).toFixed(3)} m`);
          assert(heading > 0.01, `${turn} 车头偏转方向错误或过小：${(heading * sign).toFixed(3)}`);
        }
      });
    }

    await check('空格手刹写入 input.hand', async () => {
      const down = await holding(['Space'], async () => (await state()).input);
      assert(down.hand, '按下后 input.hand 不为真');
      assert(!(await state()).input.hand, '松开后未清除');
    });

    await check('暂停 / 继续', async () => {
      await reset(testS);
      await holding(['KeyW'], async () => {
        await step(60);
        await action('pause');
        const a = await state();
        await step(60);
        const b = await state();
        await action('pause');
        await step(60);
        const c = await state();
        assert(Math.abs(b.s - a.s) < 1e-3 && dist(a.pos, b.pos) < 1e-3, '暂停时仍在移动');
        assert(c.s > b.s + 0.3, '取消暂停后没有继续前进');
      });
    });

    await check('重新开始', async () => {
      await reset(testS + 100);
      await action('restart');
      await step(2);
      const now = await state();
      assert(Math.abs(now.s - start.s) < 2, `s=${now.s}，开局 ${start.s}`);
      assert(Math.abs(now.speed) < 0.5, `speed=${now.speed}`);
    });

    await check('车内视角 cockpit.jpg', async () => {
      await reset(testS);
      const outside = await state();
      await action('camera');
      await step(30);
      const inside = await state();
      try {
        assert(dist(outside.cam, inside.cam) > 1, '切换后相机位置几乎没变');
        assert(dist(inside.cam, inside.pos) < dist(outside.cam, outside.pos), '车内相机没有比车外更靠近车');
        assert(dot(inside.camForward, inside.carForward ?? outside.camForward) > 0.7, '车内视角没有朝向车头');
        return await shot('cockpit.jpg');
      } finally {
        await action('camera');
        await step(30);
      }
    });

    await check('隐藏界面 / 声音开关', async () => {
      const visible = () => page.evaluate(() => [...document.body.querySelectorAll('*')].filter((el) =>
        el !== window.game.renderer.domElement && !['SCRIPT', 'STYLE'].includes(el.tagName) &&
        el.getClientRects().length && el.checkVisibility({ opacityProperty: true, visibilityProperty: true })).length);
      const before = await visible();
      await action('hud');
      await page.waitForTimeout(600);
      const hidden = await visible();
      await action('hud');
      await page.waitForTimeout(600);
      await action('sound');
      await action('sound');
      assert(hidden < before, `可见元素 ${before} → ${hidden}`);
      assert((await visible()) === before, '再次切换后界面没有恢复');
    });

    await check('湖边截图 lakeside.jpg (s=720)', async () => {
      await action('restart');
      await reset(720);
      const now = await state();
      assert(Math.abs(now.s - 720) < 2, `s=${now.s}`);
      return shot('lakeside.jpg');
    });

    await check('实时跑完全程 midway.jpg / finish.jpg（从 s=0，不瞬移）', async () => {
      const { LENGTH, roadX } = await import('./route.js');
      const road = Array.from({ length: LENGTH + 121 }, (_, s) => roadX(s));
      const MID_S = 420; // 湖畔右弯
      await releaseAll();
      await action('restart');

      // 测试用追路控制器：只写 input 的四个布尔量，不碰车辆位置、朝向和速度
      await page.evaluate(([samples, length]) => {
        const game = window.game;
        const { drive, car, input } = game;
        const forward = new car.position.constructor();
        const xAt = (s) => {
          const i = Math.max(0, Math.min(samples.length - 2, Math.floor(s)));
          return samples[i] + (samples[i + 1] - samples[i]) * (s - i);
        };
        const heading = (s) => Math.atan(xAt(s + 1) - xAt(s));
        const stats = { frames: 0, maxSpeed: 0, maxLateral: 0, offroad: 0, maxJump: 0, startS: drive.s };
        window.testRun = {
          stats,
          drive(untilS, maxFrames) {
            for (let i = 0; i < maxFrames && drive.s < untilS && drive.finished !== true; i++) {
              const s = drive.s;
              const v = Math.abs(drive.speed);

              // 前瞻点与车头方向的偏差 → 纯追踪曲率 → 期望舵量
              const ahead = 5 + v * 0.45;
              const dx = xAt(s + ahead) - car.position.x;
              const dz = -(s + ahead) - car.position.z;
              forward.set(0, 0, -1).applyQuaternion(car.quaternion);
              const error = Math.atan2(dx, -dz) - Math.atan2(forward.x, -forward.z);
              const curvature = 2 * Math.sin(error) / Math.hypot(dx, dz);
              const maxAngle = Math.min(0.56, Math.atan(2.78 * 9.2 / Math.max(1, v * v)));
              const wanted = Math.max(-1, Math.min(1, Math.atan(curvature * 2.78) / maxAngle));
              input.right = wanted - drive.steer > 0.04;
              input.left = wanted - drive.steer < -0.04;

              // 按前方弯道限速
              let limit = 40;
              for (let d = 0; d <= 70; d += 5) {
                const bend = Math.abs(heading(s + d + 6) - heading(s + d)) / 6;
                limit = Math.min(limit, Math.sqrt(6.5 / Math.max(bend, 1e-4) + 2 * 6 * d));
              }
              input.back = v > limit + 1.5;
              input.gas = !input.back && v < limit;

              const before = car.position.clone();
              game.step(1 / 60);
              stats.frames++;
              stats.maxJump = Math.max(stats.maxJump, Math.hypot(car.position.x - before.x, car.position.z - before.z));
              stats.maxSpeed = Math.max(stats.maxSpeed, Math.abs(drive.speed) * 3.6);
              const slope = xAt(drive.s + 1) - xAt(drive.s);
              stats.maxLateral = Math.max(stats.maxLateral, Math.abs(car.position.x - xAt(drive.s)) / Math.hypot(1, slope));
              if (drive.offroad) stats.offroad++;
              if (drive.s >= length) break;
            }
            return { ...stats, s: drive.s, speed: drive.speed * 3.6, finished: drive.finished === true };
          },
        };
      }, [road, LENGTH]);

      try {
        const run = (untilS, frames) => page.evaluate(([s, n]) => window.testRun.drive(s, n), [untilS, frames]);
        const mid = await run(MID_S, 60 * 180);
        assert(mid.startS < 1, `起点不是 s=0：${mid.startS}`);
        assert(mid.s >= MID_S, `没开到湖畔弯道，停在 s=${mid.s.toFixed(1)}`);
        assert(mid.speed > 40, `湖畔弯道车速过低：${mid.speed.toFixed(0)} km/h`);
        await shot('midway.jpg');

        const end = await run(LENGTH, 60 * 180);
        assert(end.finished, `未完赛，停在 s=${end.s.toFixed(1)}`);
        await releaseAll();
        await page.evaluate(() => {
          const { input, step } = window.game;
          input.gas = input.back = input.left = input.right = false;
          for (let i = 0; i < 180; i++) step(1 / 60); // 过线后让游戏自己刹停
        });
        await page.waitForTimeout(800);
        await shot('finish.jpg');

        const ui = await page.evaluate(() => ({
          time: document.querySelector('#finish-time').textContent.trim(),
          speed: Number(document.querySelector('#finish-speed').textContent),
        }));
        const seconds = end.frames / 60;
        const average = LENGTH / seconds * 3.6;
        const offroad = end.offroad / 60;
        const summary = `结算用时 ${ui.time}、均速 ${ui.speed} km/h；物理 ${seconds.toFixed(1)} s，最高 ${end.maxSpeed.toFixed(0)} km/h，` +
          `弯道截图 ${mid.speed.toFixed(0)} km/h @ s=${Math.round(mid.s)}，最大偏离中线 ${end.maxLateral.toFixed(2)} m，偏离路面 ${offroad.toFixed(2)} s`;
        assert(end.maxJump < 1, `单帧位移 ${end.maxJump.toFixed(2)} m，疑似瞬移`);
        assert(seconds > 70 && seconds < 150, `用时不合理：${summary}`);
        assert(ui.speed > 55 && ui.speed < 115 && Math.abs(ui.speed - average) < 3, `结算均速异常：${summary}`);
        assert(end.maxSpeed < 115, `最高车速异常：${summary}`);
        assert(offroad === 0, `驶出路面：${summary}`);
        return summary;
      } finally {
        await page.evaluate(() => {
          const { input } = window.game;
          input.gas = input.back = input.left = input.right = false;
          delete window.testRun;
        });
      }
    });

    await check('碰撞框截图 debug.jpg', async () => {
      await action('restart');
      await reset(testS);
      await page.evaluate(() => window.game.drive.debug(true));
      try {
        await step(2);
        return await shot('debug.jpg');
      } finally {
        await page.evaluate(() => window.game.drive.debug(false));
      }
    });

    await check('普通模式可启动', async () => {
      const normal = await context.newPage();
      watch(normal, 'normal');
      await normal.goto(url, { waitUntil: 'load', timeout: 120000 });
      await normal.locator('#loader.done').waitFor({ state: 'attached', timeout: 120000 });
      await normal.locator('#loader').waitFor({ state: 'hidden' });
      await normal.close();
    });
  }

  await check('WebGL 状态正常', async () => {
    const gl = await page.evaluate(() => {
      window.game.render();
      const context = window.game.renderer.getContext();
      return { lost: context.isContextLost(), error: context.getError() };
    });
    assert(!gl.lost && gl.error === 0, JSON.stringify(gl));
  });
} catch (error) {
  failures.push('启动');
  console.log(`✗ 启动失败：${error.message.split('\n')[0]}`);
} finally {
  await browser.close();
}

await check('没有控制台 / shader / 联网错误', () => {
  if (errors.length) console.log([...new Set(errors)].slice(0, 20).join('\n'));
  assert(!errors.length, `${errors.length} 条`);
});

console.log(failures.length ? `\n失败 ${failures.length} 项：${failures.join('、')}` : '\n全部通过');
process.exit(failures.length ? 1 : 0);
