// Capture real local input sessions from the bundled game. Clock the animation frames at
// a fixed sample rate so costly WebGL readbacks never cause speed changes or dropped frames.
const fs = require('node:fs'),
  path = require('node:path'),
  { chromium } = require('playwright');
process.chdir(path.join(__dirname, '..'));
const name = process.argv[2] || 'sea',
  width = Number(process.argv[3] || 1920),
  rate = Number(process.argv[4] || 30);
const out = '.reel/' + name + '-' + width + '-' + rate;
fs.mkdirSync(out, { recursive: true });
const shots = {
  night: ['长城抗战·喜峰口', '', '', 7.8],
  line: ['淞沪会战', '', 'zb26', 9.5],
  sea: ['黄海海战', 'dingyuan', '', 7.2],
  fleet: ['黄海海战', 'dingyuan', '', 4.7],
  deck: ['黄海海战', 'cruiser', '', 3.4],
  shanghai: ['淞沪会战', '', '', 10],
  rush: ['四行仓库保卫战', '', 'hanyang', 10],
  gun: ['四行仓库保卫战', '', 'zb26', 9.5],
  tank: ['淞沪会战', 'hago', '', 8.5],
  hill: ['平型关大捷', '', '', 8.5],
  archive: ['南京总受降', '', '', 4.5],
};
const [stage, vehicle, gun, seconds] = shots[name];
const main = async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: [
      '--enable-unsafe-swiftshader',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
    ],
  });
  try {
    const p = await browser.newPage({
        viewport: { width, height: Math.round((width * 9) / 16) },
      }),
      errors = [];
    p.on('pageerror', (e) => {
      console.error(e.stack);
      errors.push(e.message);
    });
    p.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error(msg.text().slice(0, 300));
        errors.push(msg.text());
      }
    });
    await p.addInitScript(
      ({ seconds }) => {
        window.renderTime = 0;
        window.decodes = 0;
        const original = window.requestAnimationFrame.bind(window),
          cancel = window.cancelAnimationFrame.bind(window);
        let pending = new Map(),
          id = 50000;
        window.requestAnimationFrame = (fn) => {
          if (
            !document.querySelector('#battle') ||
            document.querySelector('#battle').hidden
          )
            return original(fn);
          pending.set(++id, fn);
          return id;
        };
        window.cancelAnimationFrame = (n) => {
          if (!pending.delete(n)) cancel(n);
        };
        window.ready = () => pending.size > 0 && window.decodes === 3;
        window.advance = (t) => {
          let f = [...pending.values()];
          pending.clear();
          for (const cb of f) cb(t);
          if (!f.length) throw Error('No frame ' + t);
        };
        try {
          localStorage.chaoMusic = '0';
        } catch {}
        window.AudioContext = class extends OfflineAudioContext {
          constructor() {
            super(2, Math.ceil(48000 * (seconds + 1)), 48000);
            window.track = this;
          }
          get currentTime() {
            return window.renderTime;
          }
          get state() {
            return 'running';
          }
          async decodeAudioData(...a) {
            const b = await super.decodeAudioData(...a);
            window.decodes++;
            return b;
          }
          createBufferSource() {
            let x = super.createBufferSource(),
              f = x.start.bind(x);
            x.start = (t, ...args) => f(t || window.renderTime, ...args);
            return x;
          }
        };
        window.soundFile = async () => {
          const b = await window.track.startRendering(),
            L = b.getChannelData(0),
            R = b.getChannelData(1),
            arr = new Int16Array(L.length * 2);
          for (let i = 0; i < L.length; i++) {
            arr[2 * i] = Math.max(-32767, Math.min(32767, L[i] * 32767));
            arr[2 * i + 1] = Math.max(-32767, Math.min(32767, R[i] * 32767));
          }
          const bytes = new Uint8Array(arr.buffer);
          let s = '';
          for (let i = 0; i < bytes.length; i += 8192)
            s += String.fromCharCode(...bytes.subarray(i, i + 8192));
          return btoa(s);
        };
      },
      { seconds },
    );
    await p.context().setOffline(true);
    await p.goto(
      require('node:url').pathToFileURL(path.resolve('index.html')).href,
    );
    await p.evaluate(
      ({ stage, vehicle, gun, name }) => {
        const act = (a) =>
          document.querySelector('[data-act="' + a + '"]').click();
        const opt = (k, v) =>
          document
            .querySelector('[data-opt="' + k + '"][data-value="' + v + '"]')
            .click();
        if (name !== 'sea' && name !== 'deck' && name !== 'fleet') {
          act('atlas');
          let q = document.querySelector('#search');
          q.value = stage;
          q.dispatchEvent(new Event('input', { bubbles: true }));
          act('home');
        }
        if (document.querySelector('h1').textContent !== stage)
          throw Error(document.querySelector('h1').innerText);
        act('setup');
        if (vehicle) opt('vehicle', vehicle);
        if (gun) opt('gun', gun);
        if (!['sea', 'deck', 'fleet', 'archive'].includes(name))
          opt('rule', 'charge');
        opt('fps', 'true');
        act('start');
      },
      { stage, vehicle, gun, name },
    );
    await p.waitForFunction(() => window.ready(), null, {
      polling: 100,
      timeout: 25000,
    });
    await p.evaluate(
      ({ name, rate }) => {
        window.key = (code, on) =>
          document.dispatchEvent(
            new KeyboardEvent(on ? 'keydown' : 'keyup', {
              code,
              key: code,
              bubbles: true,
            }),
          );
        window.tap = (k) => {
          key(k, true);
          key(k, false);
        };
        document.querySelector('[data-act="skip"]').click();
        tap('KeyI');
        window.timeBase = performance.now();
        if (name === 'deck' || name === 'tank') tap('KeyF');
        if (['fleet', 'hill', 'shanghai'].includes(name)) tap('KeyC');
        window.held = {};
        window.playFrame = (i) => {
          const t = i / rate,
            hold = (k, b) => {
              if (!!held[k] !== !!b) {
                held[k] = b;
                key(k, b);
              }
            };
          window.renderTime = t;
          if (name === 'fleet') {
            hold('KeyW', true);
            hold('ArrowRight', t < 0.34);
            hold('Space', t >= 2.1 && t < 2.31);
          } else if (name === 'sea') {
            hold('KeyW', t < 4.5);
            hold('KeyQ', t > 1.45 && t < 3.53);
            hold('Space', (t >= 2.26 && t < 2.52) || (t >= 5.77 && t < 6.03));
          } else if (name === 'deck') {
            hold('KeyW', true);
            hold('KeyA', t < 1.38);
          } else if (name === 'archive') {
            hold('KeyW', t < 2.5);
            hold('ArrowLeft', t > 0.85 && t < 1.1);
            hold('ArrowDown', t > 1.6 && t < 1.76);
          } else if (name === 'tank') {
            hold('KeyW', t < 3.18);
            if (i === Math.round(2.5 * rate)) tap('KeyF');
            hold('KeyQ', t > 3.18 && t < 5.25);
            hold('ArrowDown', t >= 3.33 && t < 3.372);
            hold('Space', (t > 3.9 && t < 4.13) || (t > 6.8 && t < 7.03));
          } else {
            const mg = name === 'gun' || name === 'line',
              bridge = name === 'rush';
            if (name === 'hill' && i === Math.round(rate * 3.42)) tap('KeyC');
            hold(
              'KeyW',
              t > 0.14 &&
                t < (name === 'line' ? 3.7 : mg ? 2.58 : bridge ? 4.22 : 4.85),
            );
            if (name === 'line') {
              hold('ArrowRight', t > 1.37 && t < 1.412);
              hold('ArrowLeft', t > 3.77 && t < 3.824);
            } else if (name !== 'night') {
              hold('ArrowLeft', t < 0.108);
              hold('ArrowRight', t > 1.37 && t < 1.48);
            }
            hold('KeyQ', t > (mg ? 4.05 : 5.4) && t < (mg ? 5.34 : 7.42));
            hold('Space', mg ? t > 3.3 && t < 6.13 : t > 4.6 && t < 7.16);
            hold('KeyD', !mg && t > 6.95 && t < 7.52);
          }
          advance(timeBase + ((i + 1) * 1000) / rate);
          let frame = document
            .getElementById('render')
            .toDataURL('image/jpeg', 0.962);
          return [
            frame.slice(frame.indexOf(',') + 1),
            document.getElementById('health').innerText,
            document.getElementById('progress').innerText,
          ];
        };
      },
      { name, rate },
    );
    const frames = Math.round(rate * seconds);
    let start = Date.now();
    for (let i = 0; i < frames; i++) {
      const [data, hud, progress] = await p.evaluate((i) => playFrame(i), i);
      fs.writeFileSync(
        out + '/' + String(i).padStart(4, '0') + '.jpg',
        Buffer.from(data, 'base64'),
      );
      if (i % rate === 0)
        console.log(
          i,
          hud,
          progress,
          Math.round((Date.now() - start) / 100) / 10,
          'seconds',
        );
      if (errors.length) throw Error('Browser errors in ' + name);
    }
    const pcm = await p.evaluate(() => window.soundFile());
    fs.writeFileSync(out + '/game.pcm', Buffer.from(pcm, 'base64'));
    console.log('Recorded', frames, stage, 'with in-game audio');
  } finally {
    await browser.close();
  }
};
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
