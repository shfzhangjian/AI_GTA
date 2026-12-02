/* 无浏览器试跑：把 game.html 的模块脚本整段搬到 node 里，用假 WebGL/假 DOM 推帧，
   看能不能启动、开局、打起来不报错。只验逻辑与动画装配，不管像素。 */
import fs from 'fs';
import * as THREE from 'three';
import {GLTFLoader} from './libs/jsm/loaders/GLTFLoader.js';
import * as SKEL from './libs/jsm/utils/SkeletonUtils.js';

globalThis.self = globalThis; globalThis.window = globalThis;
const BASE = process.env.BASE || 'http://127.0.0.1:8420';
globalThis.location = { href: BASE + '/game.html', origin: BASE, protocol: 'http:', host: '127.0.0.1:8420' };
globalThis.ProgressEvent = class { constructor(type, o) { Object.assign(this, o || {}, { type }); } };
globalThis.Event = globalThis.ProgressEvent;
const _fetch = globalThis.fetch;
globalThis.fetch = (u, o) => _fetch(typeof u === 'string' ? new URL(u, BASE + '/game.html').href : u, o);
const _Request = globalThis.Request;
globalThis.Request = class Request extends _Request {           /* three 的 FileLoader 直接 new Request(相对路径) */
  constructor(input, init) { super(typeof input === 'string' ? new URL(input, BASE + '/game.html').href : input, init); }
};
globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() { } });
globalThis.devicePixelRatio = 1; globalThis.innerWidth = 1280; globalThis.innerHeight = 720;

/* ---- 假 WebGL2 上下文：让 three 以为拿到了真的 WebGL2RenderingContext ---- */
globalThis.WebGLRenderingContext = class WebGLRenderingContext { };
globalThis.WebGL2RenderingContext = class WebGL2RenderingContext extends globalThis.WebGLRenderingContext { };
const STRING_P = new Map();     /* 参数 id → 该返回的字符串 */
const CONST = new Map();        /* gl.XXX 常量名 → 数字 id */
let nextId = 0x10000;
const STR_CONST = { VERSION: 'WebGL 2.0', SHADING_LANGUAGE_VERSION: 'OpenGL ES GLSL ES 3.00', RENDERER: 'MockGL', VENDOR: 'MockVendor' };
function constId(name) {
  if (!CONST.has(name)) {
    const id = Object.prototype.hasOwnProperty.call(STR_CONST, name) ? (++nextId) : (++nextId);
    CONST.set(name, id);
    if (STR_CONST[name]) STRING_P.set(id, STR_CONST[name]);
  }
  return CONST.get(name);
}
const glTarget = new globalThis.WebGL2RenderingContext();
const gl = new Proxy(glTarget, {
  get(t, k) {
    if (typeof k !== 'string') return t[k];
    if (k in t && k !== 'getParameter' && k !== 'getExtension') return t[k];
    if (/^[A-Z][A-Z0-9_]*$/.test(k)) return constId(k);          /* 常量 */
    if (k === 'getParameter') return p => (STRING_P.has(p) ? STRING_P.get(p) : 4096);
    if (k === 'getExtension') return n => (n === 'WEBGL_debug_renderer_info' ? { UNMASKED_VENDOR_WEBGL: constId('VENDOR'), UNMASKED_RENDERER_WEBGL: constId('RENDERER') } : null);
    if (k === 'getSupportedExtensions') return () => ['EXT_color_buffer_float'];
    if (k === 'isExtensionSupported') return () => false;
    if (k === 'getContextAttributes') return () => ({ alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'default', failIfMajorPerformanceCaveat: false });
    if (k === 'getShaderPrecisionFormat') return () => ({ rangeMin: 127, rangeMax: 127, precision: 23 });
    if (k === 'checkFramebufferStatus') return () => 0x8cd5;
    if (k === 'getProgramParameter') return (p, n) => (n === CONST.get('ACTIVE_UNIFORMS') ? 0 : n === CONST.get('ACTIVE_ATTRIBUTES') ? 0 : 1);
    if (k === 'getFramebufferAttachmentParameter') return () => 0x1406;
    if (k === 'getError') return () => 0;
    if (k === 'getUniformLocation') return () => ({});
    if (k === 'getAttribLocation') return () => 0;
    if (k === 'createShader' || k === 'createProgram' || k === 'createTexture' || k === 'createBuffer') return () => ({});
    return () => undefined;                                            /* 其余调用全部吞掉 */
  },
  set(t, k, v) { t[k] = v; return true; }
});
gl.canvas = null;
function mkEl(tag) {
  const el = {
    tagName: (tag || 'div').toUpperCase(), children: [], style: {}, dataset: {}, _cls: new Set(),
    textContent: '', innerHTML: '', width: 1280, height: 720, clientWidth: 1280, clientHeight: 720,
    classList: {
      add: (...c) => c.forEach(x => el._cls.add(x)), remove: (...c) => c.forEach(x => el._cls.delete(x)),
      contains: c => el._cls.has(c), toggle: (c, f) => { (f === undefined ? !el._cls.has(c) : f) ? el._cls.add(c) : el._cls.delete(c); }
    },
    get className() { return [...el._cls].join(' '); }, set className(v) { el._cls = new Set(String(v).split(/\s+/)); },
    appendChild(c) { el.children.push(c); return c; }, removeChild(c) { }, clear() { el.children.length = 0; },
    setAttribute() { }, getAttribute() { return null; }, click() { }, focus() { },
    insertAdjacentHTML() { }, addEventListener() { }, removeEventListener() { },
    getBoundingClientRect: () => ({ x: 0, y: 0, width: 1280, height: 720, left: 0, top: 0 }),
    getContext: () => gl, toDataURL: () => 'data:,',
    get parentElement() { return el.__pe || (el.__pe = mkEl('div')); }, parentNode: null, parent: null,
    onerror: null, onload: null,
  };
  return el;
}
const els = {};
globalThis.document = {
  createElement: mkEl, createElementNS: (ns, t) => mkEl(t), body: mkEl('body'), documentElement: mkEl('html'),
  getElementById: id => els[id] || (els[id] = mkEl('div')),
  querySelector: s => els[s] || (els[s] = mkEl('div')),
  querySelectorAll: () => [mkEl('div'), mkEl('div'), mkEl('div'), mkEl('div')],
  addEventListener() { }, removeEventListener() { }, createTextNode: () => ({}),
};
globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } };
let rafQ = [];
globalThis.requestAnimationFrame = cb => { rafQ.push(cb); return rafQ.length; };
globalThis.cancelAnimationFrame = () => { };
globalThis.addEventListener = () => { }; globalThis.removeEventListener = () => { };
globalThis.matchMedia = () => ({ matches: false, addEventListener() { } });
globalThis.HTMLCanvasElement = function () { }; globalThis.OffscreenCanvas = function () { };

/* ---- 载入 game.html 的模块代码 ---- */
const html = fs.readFileSync(new URL('./game.html', import.meta.url), 'utf8');
const i = html.indexOf('<script type="module">'), j = html.indexOf('</script>', i);
let src = html.slice(i + 22, j).replace(/^import[^;]+;$/gm, '');   /* 剥掉 import，改用注入的 */
/* 假 GL 撑不住真实的 drawcall：把 render 包起来，只数不验像素 */
if (!src.includes('renderer.render(scene,camera);')) throw new Error('找不到 render 调用，脚本骨架变了');
src = src.replace('  renderer.render(scene,camera);}', '  GL.render++;try{renderer.render(scene,camera);}catch(e){GL.renderFail=GL.renderFail||e;}}');
src = 'const GL={render:0,renderFail:null};\n' + src;
src += '\nreturn {GL,G,PL:()=>PL,EN:()=>EN,act,onKey,keys,startGame,selOrigin,resetRun,toTitle,TPL,CLIPS,SLOT,ORIGINS,WPN,ETYPES,RANKS,playerInst,spawnInst,playClip,playDur,weapGroup,updateHud,spawnEnemy,trailPts};';

const api = new Function('THREE', 'GLTFLoader', 'SKEL', 'fetch', 'localStorage', 'requestAnimationFrame', 'cancelAnimationFrame', 'addEventListener', 'document', 'window', 'innerWidth', 'innerHeight', 'devicePixelRatio', 'performance', 'AudioContext',
  src)(THREE, GLTFLoader, SKEL, (u, o) => fetch(typeof u === 'string' ? new URL(u, BASE + '/game.html').href : u, o), globalThis.localStorage, globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, globalThis.addEventListener, globalThis.document, globalThis, innerWidth, innerHeight, 1, performance, undefined);

console.log('模块加载完成，等待模型…');
/* 等 loadTemplate 的 Promise 都落地 */
for (let t = 0; t < 400 && Object.keys(api.TPL).length < 6; t++) await new Promise(r => setTimeout(r, 50));
console.log('模板: ' + Object.keys(api.TPL).join(',') + ' | 动画库 ' + Object.keys(api.CLIPS).length + ' 条');
if (Object.keys(api.TPL).length < 6) { console.log('模型没加载齐，退出'); process.exit(1); }

/* 推帧 */
let now = 0;
function frames(n, ms = 16.7) {
  for (let k = 0; k < n; k++) {
    now += ms;
    const q = rafQ; rafQ = [];
    for (const cb of q) cb(now);
  }
}
function tap(code, hold = 3) { api.keys[code] = 1; api.onKey(code); frames(hold); api.keys[code] = 0; frames(2); }

frames(3);
console.log('\n== 标题页：出身轮换取舍 ==');
for (let o = 0; o < 4; o++) { api.selOrigin(o); frames(6); console.log('  ' + api.ORIGINS[o].name + ' → ' + api.ORIGINS[o].tpl + ' 已建实例: ' + !!api.playerInst(api.ORIGINS[o].tpl)); }

console.log('\n== 开局：砍 30 秒 ==');
api.startGame();
frames(5);
console.log('  状态 ' + api.G.state);
api.onKey('Enter'); frames(3); api.onKey('Enter'); frames(3); api.onKey('Enter'); frames(3);  /* 跳过剧情 */
console.log('  跳过剧情后状态 ' + api.G.state + ' · 玩家 ' + (api.PL() ? '在' : '没') + ' · 当前动作 ' + (api.PL() && api.PL().inst.cur ? api.PL().inst.cur.getClip().name : '—'));
let err = null;
try {
  if (!process.env.JUMPONLY) {
  for (let sec = 0; sec < 40; sec++) {
    const PL = api.PL(), EN = api.EN().filter(e => !e.dead);
    if (EN.length) {   /* 自动追着最近的敌兵砍，把攻击/受击/死亡/掉落全走一遍 */
      const t = EN[0];
      PL.ry = Math.atan2(t.p.x - PL.p.x, t.p.z - PL.p.z);
      const near = Math.hypot(t.p.x - PL.p.x, t.p.z - PL.p.z) < 2.4;
      api.keys.KeyW = near ? 0 : 1; api.keys.KeyD = 0; api.keys.KeyA = 0; api.keys.KeyS = 0;
      frames(near ? 2 : 8);
      if (near) tap('KeyJ', 3); else frames(2);
    } else { tap('KeyW', 14); tap('KeyJ', 4); }
    if (sec % 5 === 0) tap('Space', 3);
    if (sec % 7 === 0) { api.PL().qi = 100; tap('KeyI', 2); }
    if (sec % 6 === 0) tap('KeyF', 2);
    if (sec === 12) { PL.owned.push('mao', 'dadao'); tap('Tab', 2); }
    frames(2);
    if (sec % 10 === 9) {
      const PL = api.PL(), EN = api.EN();
      console.log('  +' + (sec + 1) + 's 击破' + api.G.kills + ' 波' + api.G.wave + ' 场上' + EN.length +
        ' 体' + Math.round(PL.hp) + '/' + PL.maxhp + ' 军衔' + api.RANKS[api.G.rank] + ' 兵器' + PL.owned.length +
        ' 动作' + (PL.inst.cur ? PL.inst.cur.getClip().name : '—') +
        ' 敌动作' + (EN[0] && EN[0].inst.cur ? EN[0].inst.cur.getClip().name : '—') +
        ' 尸' + EN.filter(e => e.dead).length + ' 掉落' + api.EN().length);
    }
    if (api.G.state === 'dead') { console.log('  玩家阵亡（第 ' + api.G.kills + ' 击破时）'); break; }
    if (api.G.state === 'win') { console.log('  吕布已讨取（' + api.G.kills + ' 击破）'); break; }
  }
  const EN = api.EN();
  console.log('  结束时场上 ' + EN.length + ' 敌，其中已死 ' + EN.filter(e => e.dead).length + '  · 吕布 ' + (api.G.boss ? '已出场 hp' + Math.round(api.G.boss.hp) : '未出场'));
  /* 长局：奶着打，直到军衔封顶、吕布出关、讨取或阵亡 */
  if (api.G.state === 'play') {
    console.log('\n== 长局：推到吕布 ==');
    let lastRank = -1, lastBoss = false;
    for (let it = 0; it < 4000 && api.G.state === 'play'; it++) {
      const PL = api.PL(), all = api.EN().filter(e => !e.dead);
      const foes = all.filter(e => e.kind === 'boss').length ? all.filter(e => e.kind === 'boss') : all;
      if (PL.hp < PL.maxhp * .55) PL.hp = PL.maxhp;         /* 只保证别半路死 */
      if (foes.length) {
        const t = foes[0];
        PL.ry = Math.atan2(t.p.x - PL.p.x, t.p.z - PL.p.z);
        const near = Math.hypot(t.p.x - PL.p.x, t.p.z - PL.p.z) < 2.6;
        api.keys.KeyW = near ? 0 : 1;
        frames(near ? 2 : 6);
        if (near) { tap('KeyJ', 3); if (it % 9 === 0) { PL.qi = 100; tap('KeyI', 2); } }
        else frames(2);
      } else frames(6);
      if (api.G.rank !== lastRank) { lastRank = api.G.rank; console.log('   军衔 ' + api.RANKS[api.G.rank] + '（方块 ' + api.G.blocks + '）· 击破 ' + api.G.kills); }
      if (api.G.boss && !lastBoss) { lastBoss = true; console.log('   吕布出场 hp' + Math.round(api.G.boss.hp)); }
      if (api.G.boss && it % 300 === 0) console.log('    Boss ' + Math.round(api.G.boss.hp / api.G.boss.maxhp * 100) + '% · 动作 ' + (api.G.boss.inst.cur ? api.G.boss.inst.cur.getClip().name : '—') + ' · 尸体 ' + api.EN().filter(e => e.dead).length);
    }
    console.log('  长局结束：状态 ' + api.G.state + ' · 击破 ' + api.G.kills + ' · 军衔 ' + api.RANKS[api.G.rank]);
  }
  }
  /* 跳跃 / 落地斩 / 刀光拖尾 / 右键重击 */
  console.log('\n== 跳跃与落地斩 ==');
  api.toTitle(); api.resetRun(); api.G.state = 'play';
  {
    const PL = api.PL(); PL.p.set(0, 0, 0); PL.ry = 0;
    for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft']) api.keys[k] = 0;
    api.spawnEnemy('dao', 1.6, 0.6);
    const foe = api.EN().find(e => !e.dead);
    const hp0 = foe ? foe.hp : -1;
    api.act('jump'); frames(4);
    console.log('  起跳 air=' + PL.air + ' y=' + PL.p.y.toFixed(2) + ' · 动作 ' + (PL.inst.cur ? PL.inst.cur.getClip().name : '—'));
    if (!PL.air || !(PL.p.y > 0)) throw new Error('跳不起来');
    api.act('combo'); frames(3);
    console.log('  空中斩 slam=' + PL.slam + ' · 动作 ' + (PL.inst.cur ? PL.inst.cur.getClip().name : '—') + ' · 拖尾点 ' + api.trailPts.length);
    if (!PL.slam) throw new Error('空中攻击没转落地斩');
    if (!api.trailPts.length) throw new Error('刀光拖尾没记录轨迹');
    for (let i = 0; i < 60 && PL.air; i++) frames(5);
    if (PL.air) throw new Error('迟迟不落地的跳？');
    console.log('  落地 P(' + PL.p.x.toFixed(2) + ',' + PL.p.z.toFixed(2) + ') 敌(' + (foe ? foe.p.x.toFixed(2) + ',' + foe.p.z.toFixed(2) + ' 场内=' + api.EN().includes(foe) : '—') + ')');
    console.log('  落地 敌 hp ' + hp0.toFixed(0) + '→' + (foe ? Math.round(foe.hp) : '—') + ' 阵亡=' + (foe && foe.dead) + ' · 动作 ' + (PL.act ? PL.act.k : '—'));
    if (foe && !foe.dead && !(foe.hp < hp0)) throw new Error('落地冲击没伤到兵');
    for (let i = 0; i < 30 && PL.act; i++) frames(5);
    if (PL.air || PL.p.y !== 0) throw new Error('落地后状态没归位');
    PL.qi = 20; PL.ry = 0;
    api.act('heavy');
    console.log('  气不满放重击 → ' + (PL.act ? PL.act.k : '—') + '（期望 over）');
    if (!PL.act || PL.act.k !== 'over') throw new Error('重击没起手');
    for (let i = 0; i < 20 && PL.act; i++) frames(4);
    frames(30);
  }
  /* 败北线：血皮站着挨刀 */
  console.log('\n== 败北：Death 动画与结算 ==');
  api.toTitle(); api.resetRun(); api.G.state = 'play';
  for (let it = 0; it < 900 && api.G.state === 'play'; it++) {
    api.PL().hp = 1;
    api.keys.KeyW = 0; frames(6);
  }
  const PL = api.PL();
  console.log('  状态 ' + api.G.state + ' · 玩家动作 ' + (PL.inst.cur ? PL.inst.cur.getClip().name : '—') + '（期望 Death_B）');
  if (api.G.state !== 'dead') console.log('  ✗ 没走到败北结算');
  frames(120);
} catch (e) { err = e; }
if (err) { console.log('\n✗ 运行中抛错：' + err.stack); process.exit(1); }
console.log('\n渲染调用 ' + api.GL.render + ' 次' + (api.GL.renderFail ? '（假 GL 首次报错：' + api.GL.renderFail.message + '）' : '，全部无异常'));
console.log(err ? '✗' : '✓ 30 秒战斗推演无异常');
