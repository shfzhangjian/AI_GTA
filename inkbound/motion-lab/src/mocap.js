// Offline editions embed the model. On the website load only the three
// local assets on demand. Selected video frames never leave the device.
import { FilesetResolver, PoseLandmarker } from '../vendor/mediapipe/vision.mjs';
import loaderData from '../vendor/mediapipe/loader.bin';
import wasmData from '../vendor/mediapipe/vision.wasm';
import modelData from '../vendor/mediapipe/lite.task';

async function decode(data) {
  // esbuild may percent-encode text or base64-encode binary data. Let the
  // browser decode both forms. For the web build allow only our known paths.
  if (
    !data.startsWith('data:') &&
    ![
      './vendor/mediapipe/loader.bin',
      './vendor/mediapipe/vision.wasm',
      './vendor/mediapipe/lite.task',
    ].includes(data)
  )
    throw Error('缺少动捕资源。');
  const response = await fetch(data);
  if (!response.ok) throw Error('动捕模型加载失败。');
  return new Uint8Array(await response.arrayBuffer());
}

async function loadDetector() {
  if (!(await FilesetResolver.isSimdSupported()))
    throw Error('当前浏览器不支持本地动捕所需的 WebAssembly SIMD，请使用新版 Chrome 或 Edge。');
  const script = URL.createObjectURL(new Blob([await decode(loaderData)], { type: 'text/javascript' }));
  const wasm = URL.createObjectURL(new Blob([await decode(wasmData)], { type: 'application/wasm' }));
  try {
    return await PoseLandmarker.createFromOptions(
      { wasmLoaderPath: script, wasmBinaryPath: wasm },
      {
        baseOptions: { modelAssetBuffer: await decode(modelData), delegate: 'CPU' },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.48,
        minTrackingConfidence: 0.45,
        minPosePresenceConfidence: 0.45,
      },
    );
  } catch (cause) {
    throw Error('动捕模型初始化失败，请在支持 WebGL 2 的新版浏览器中打开。', { cause });
  } finally {
    for (const el of [...document.scripts]) if (el.src === script) el.remove();
    URL.revokeObjectURL(script);
    URL.revokeObjectURL(wasm);
  }
}

function waitFor(video, event, action) {
  return new Promise((resolve, reject) => {
    const clean = () => {
      clearTimeout(timer);
      video.removeEventListener(event, ready);
      video.removeEventListener('error', fail);
    };
    function ready() {
      clean();
      resolve();
    }
    function fail() {
      clean();
      reject(Error('浏览器无法解码这段视频，请尝试 H.264 格式的 MP4 文件。'));
    }
    const timer = setTimeout(fail, 15000);
    video.addEventListener(event, ready);
    video.addEventListener('error', fail);
    try {
      action();
    } catch {
      fail();
    }
  });
}

// Some hardware decoders can play a VP9 stream but fail on repeated seeks.
// Resume at the next missing sample by letting the muted video advance from
// the beginning. MediaRecorder files without a duration use this path too.
async function sequential(video, next, duration, read) {
  const limit = performance.now() + 35000;
  video.playbackRate = 0.65;
  try {
    await video.play();
  } catch {
    throw Error('浏览器无法播放这段视频，请尝试 H.264 格式的 MP4 文件。');
  }
  while (next() <= duration + 1e-6) {
    if (video.error || performance.now() > limit) throw Error('视频解码停滞，请尝试 H.264 格式的 MP4 文件。');
    const end = Math.min(duration, video.currentTime);
    if (video.ended || end >= duration) {
      if (next() <= end + 0.022) read();
      return end;
    }
    if (next() <= end + 0.004) read();
    await new Promise((resolve) => setTimeout(resolve, 6));
  }
  return duration;
}

let busy = false;
export async function capture(file, onProgress = () => {}) {
  if (busy) throw Error('正在识别上一段视频，请稍等。');
  if (!(file instanceof Blob) || !file.size) throw Error('请选择有效的视频文件。');
  const video = document.createElement('video');
  video.muted = video.playsInline = true;
  video.preload = 'auto';
  const url = URL.createObjectURL(file);
  const seek = (t) =>
    waitFor(video, 'seeked', () => {
      video.currentTime = t;
    });
  let detector;
  busy = true;
  try {
    onProgress(0);
    await waitFor(video, 'loadeddata', () => {
      video.src = url;
    });
    let duration = Math.min(6, video.duration);
    if (!video.videoWidth || !video.videoHeight || !(duration >= 0.2))
      throw Error('请选择时长至少 0.2 秒、能看到全身的视频。');
    onProgress(0.04);
    detector = await loadDetector();
    onProgress(0.12);
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 960 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext('2d', { alpha: false });
    const count = Math.round(duration * 24),
      track = [];
    const next = () => (track.length * duration) / count;
    const read = () => {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const result = detector.detectForVideo(canvas, Math.round(next() * 1000));
      track.push({ image: result.landmarks[0], world: result.worldLandmarks[0] });
      onProgress(0.12 + (0.86 * (track.length - 1)) / count);
    };
    read();
    if (Number.isFinite(video.duration)) {
      while (track.length <= count) {
        try {
          await seek(Math.min(next(), video.duration - 0.001));
        } catch {
          await waitFor(video, 'loadeddata', () => video.load());
          break;
        }
        read();
      }
    }
    if (track.length <= count) duration = await sequential(video, next, duration, read);
    if (!(duration >= 0.2)) throw Error('请选择时长至少 0.2 秒的视频。');
    const frames = reconstruct(track, canvas.width, canvas.height);
    onProgress(1);
    return { frames, duration };
  } finally {
    busy = false;
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(url);
    detector?.close();
  }
}

const lerp = (a, b, t) => a.map((v, k) => v + t * (b[k] - v));
const delta = (a, b) => a.map((v, k) => v - b[k]);
const add = (a, b) => a.map((v, k) => v + b[k]);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const quantile = (arr, q) => arr.slice().sort((a, b) => a - b)[Math.round(q * (arr.length - 1))];
const visibility = (p) => Math.min(p?.visibility ?? 1, p?.presence ?? 1);

// Repair dropped frames in place on the time grid. Low-visibility joints
// borrow more of their neighbors than a clear, fast-moving wrist or foot.
function smooth(track, get) {
  const src = track.map((q) => q && get(q));
  const reliable = src.filter((p) => p && p.w > 0.2).length;
  const threshold = reliable > src.length * 0.6 ? 0.1 : 0;
  const out = [];
  let prev = -1;
  for (let i = 0; i < src.length; i++) {
    const p = src[i];
    if (!p || p.w < threshold) continue;
    for (let j = prev + 1; j < i; j++)
      out[j] = prev < 0 ? p.v : lerp(out[prev], p.v, (j - prev) / (i - prev));
    out[i] = p.v;
    prev = i;
  }
  if (prev < 0) throw Error('这段视频缺少可用的全身关键点。');
  while (out.length < src.length) out.push(out[prev]);
  return out.map((v, i) => {
    const weight = clamp(src[i]?.w || 0, 0, 1);
    const before = out[i - 1] || v,
      after = out[i + 1] || v;
    const mid = lerp(before, after, 0.5);
    const next = lerp(v, mid, 0.76 - 0.45 * weight);
    const wide = lerp(out[i - 2] || before, out[i + 2] || after, 0.5);
    return lerp(next, wide, 0.25 * (1 - weight));
  });
}

// A single camera cannot measure absolute depth. Recover horizontal travel
// from the midpoint of the hips in pixels. Use the change in apparent body
// size as a conservative depth estimate, assuming a fixed camera and lens.
function measure({ image, world }, width, height) {
  if (image?.length !== 33 || world?.length !== 33) return null;
  const inside = (i) => {
    const q = image[i];
    return visibility(q) > 0.24 && q.x >= 0 && q.x <= 1 && q.y >= 0 && q.y <= 1;
  };
  if (!inside(23) || !inside(24) || !(inside(27) || inside(28)) || !inside(0)) return null;
  const screen = image.map((v) => [v.x * width, v.y * height]);
  const pos = world.map((v) => [v.x, -v.y, -v.z]);
  const center = lerp(screen[23], screen[24], 0.5);
  const hip = lerp(pos[23], pos[24], 0.5);
  const local = pos.map((v) => delta(v, hip));
  if (!local.flat().every(Number.isFinite) || !screen.flat().every(Number.isFinite)) return null;
  let numerator = 0,
    denominator = 0;
  for (const i of [7, 8, 11, 12, 25, 26, 27, 28]) {
    const [x, y] = delta(screen[i], center);
    const w = visibility(image[i]);
    numerator += w * (x * local[i][0] - y * local[i][1]);
    denominator += w * (x * x + y * y);
  }
  const mpp = numerator / denominator;
  if (!(mpp > 0 && mpp < 0.1)) return null;
  const floor = Math.max(...[27, 28, 29, 30, 31, 32].filter(inside).map((i) => screen[i][1]));
  return { local, image, center, mpp, floor };
}

function reconstruct(raw, width, height) {
  const track = raw.map((item) => measure(item, width, height));
  const valid = track.filter(Boolean);
  if (valid.length < Math.max(4, 0.55 * track.length))
    throw Error('没有连续识别到全身。请固定机位，让一人朝画面右侧，头部和双脚都留在画面内。');
  const root = smooth(track, (q) => ({ v: [q.center[0], q.mpp, q.floor], w: 0.75 }));
  const nominal = quantile(
    valid.map((q) => q.mpp),
    0.5,
  );
  const floor = quantile(
    valid.map((q) => q.floor),
    0.9,
  );
  const scale = root.map((_, i) => {
    const nearby = root.slice(Math.max(0, i - 6), i + 7).map((q) => q[1]);
    return clamp(quantile(nearby, 0.5), nominal * 0.65, nominal * 1.45);
  });
  const motion = scale.map((_, i) => {
    const window = scale.slice(Math.max(0, i - 4), i + 5);
    return window.reduce((a, b) => a + b, 0) / window.length;
  });
  const points = {};
  for (const i of [7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32])
    points[i] = smooth(track, (q) => ({ v: q.local[i], w: visibility(q.image[i]) }));
  return root.map(([x, , bottom], i) => {
    const local = { head: lerp(points[7][i], points[8][i], 0.5) };
    let ground = Infinity;
    for (const [k, side] of ['L', 'R'].entries()) {
      const joint = (id) => points[id + k][i];
      const foot = joint(27);
      const axis = delta(joint(31), joint(29));
      const len = Math.hypot(...axis);
      const toe = add(foot, len > 0.015 ? axis.map((v) => (v * 0.17) / len) : [0.17, 0, 0]);
      // Match the native sample convention: ankle plus shoe direction.
      for (const [key, value] of Object.entries({
        shoulder: joint(11),
        elbow: joint(13),
        hand: joint(15),
        hip: joint(23),
        knee: joint(25),
        foot,
        toe,
      }))
        local[key + side] = value;
      ground = Math.min(ground, foot[1] - 0.09, joint(29)[1], joint(31)[1]);
    }
    const jump = Math.max(0, (floor - bottom) * motion[i] - 0.065);
    const depth = motion[0] - motion[i];
    const z =
      Math.max(0, Math.abs(depth) - nominal * 0.025) * Math.sign(depth) * 0.9 * Math.max(width, height);
    const pelvis = [(x - root[0][0]) * motion[i], jump - ground, z || 0];
    const frame = { pelvis };
    for (const [name, value] of Object.entries(local)) frame[name] = add(pelvis, value);
    return frame;
  });
}
