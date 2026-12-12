const paths={
  back:'<path d="M11 5 4 12l7 7M4 12h16"/>',
  arrow:'<path d="M15.5 5 8 12l7.5 7"/>',
  pause:'<path stroke-width="5" d="M7 5v14M17 5v14"/>',
  star:'<path fill="#ffcf37" stroke="#e58a28" stroke-width="1.35" d="M11 2.7q1-1.5 2 0l2.8 5.6 6.1.8q1.5.3.6 1.5l-4.6 4.5 1.1 6q.2 1.6-1.3.8L12 19.1l-5.7 2.8q-1.5.8-1.3-.8l1.1-6-4.6-4.5q-.9-1.2.6-1.5l6.1-.8Z"/><path stroke="#fff9cf" stroke-width="1.5" d="m11 7-1.4 2.7"/>',
  flag:'<path d="M4 21V3m1 1Q9 2 13 4T21 4v10q-4 2-8 0t-8 0" fill="#fd7893" stroke="#8a4957" stroke-width="1.8"/>',
  jump:'<path d="M5 11l7-7 7 7m-7-7v12M5 20h14"/>',
  run:'<path d="M3 10h7l3-5 3 4 5 1M15 8l-4 5 5 3-2 5m-4-8-3 4H2"/><circle cx="16.5" cy="3" r="2.2" fill="currentColor" stroke="none"/>',
  kart:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 16v5M3 10l6 1m12-1-6 1"/>',
  bolt:'<path fill="#fff8ad" stroke="#fff8ad" d="m13 2-9 12h7l-.6 8L20 9h-7Z"/>',
  go:'<path d="M6 4l13 8-13 8Z" fill="currentColor" />'
}
const icon=id=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[id]+'</svg>'

export function raceScreen(kart){
  const theme=kart?'#319ba6':'#ef547f'
  const title=kart?'甜心卡丁车':'软糖障碍赛'
  return `
<style>
:host{display:block;isolation:isolate}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;touch-action:none}
#view{--ink:#693f46;--accent:${theme};--shadow:${kart?'#1c6e8c':'#cc3c64'};--cream:#fff9e8;--edge:clamp(12px,2.8vmin,28px);--left:max(env(safe-area-inset-left),var(--edge));--right:max(env(safe-area-inset-right),var(--edge));--bottom:max(env(safe-area-inset-bottom),var(--edge));--top:max(env(safe-area-inset-top),var(--edge));position:absolute;inset:0;overflow:hidden;background:#ffe8d0;color:var(--ink);font:800 16px/1.45 ui-rounded,'Arial Rounded MT Bold','PingFang SC','Microsoft YaHei',sans-serif;letter-spacing:.02em}
#scene,#speed{position:absolute;inset:0;width:100%;height:100%;display:block}
#speed{pointer-events:none;background:radial-gradient(ellipse,transparent 48%,#fffacc59 88%,#fffbedbf);opacity:0;transition:.18s}
#speed.active{opacity:1}
svg{width:1.48em;height:1.48em;display:block;flex:none}
button{margin:0;display:inline-flex;align-items:center;justify-content:center;gap:.36em;background:var(--cream);border:3px solid white;color:var(--ink);font:inherit;cursor:pointer;box-shadow:0 4px 0 #b97f77,0 7px 16px #5f294441;border-radius:100px;padding:.66em 1.15em;transition:transform .12s,background .12s}
button:focus-visible{outline:4px solid #ffe862;outline-offset:5px}
@media(hover:hover){button:hover{transform:translateY(-3px);filter:brightness(1.045)}}
button:active,button.pressed{transform:translateY(4px) scale(.96);filter:brightness(.97)}
.primary{background:var(--accent);color:white;box-shadow:0 5px var(--shadow),0 8px 16px #89436040;text-shadow:0 2px #75314538;border-color:#fff;min-width:72%;font-size:1.11em}
.primary svg{width:1.05em;height:1.05em}
[hidden]{display:none!important}
#back,#pause,.panel,#hud,#controls,#big,#note,#turn{position:absolute}
#back,#pause{top:var(--top)}
#back{left:var(--left);padding:.65em 1.1em .65em .75em}
#pause{right:var(--right);width:49px;height:49px;padding:0}
#pause svg{width:1.2em}
.panel{padding:1.64em 1.79em 1.88em;border-radius:2.1em;background:var(--cream);border:5px solid #fff;box-shadow:0 7px 0 #dab39f,0 20px 56px #6f304343;text-align:center;z-index:3;font-size:clamp(14px,2.1vmin,18px)}
.panel:after{content:'';position:absolute;inset:6px;border:2px dashed #edc1a8;border-radius:1.6em;pointer-events:none}
#intro{top:49%;right:max(6.7vw,var(--right));transform:translateY(-50%);width:min(23em,41vw)}
h1,h2,p{margin:0}
h1,h2{font-size:2.04em;font-weight:1000;line-height:1.3;letter-spacing:.035em;white-space:nowrap;color:var(--ink);text-shadow:0 3px #ffdbba}
.place{display:inline-flex;gap:.4em;color:var(--accent);align-items:center;font-size:.87em;margin-bottom:.48em}
.place svg{width:1.29em}
.rules{display:grid;gap:.69em;margin:1.3em 0 1.5em}
.rule{display:flex;gap:.7em;align-items:center;justify-content:flex-start;text-align:left;font-size:.95em;white-space:nowrap}
.key{display:flex;align-items:center;justify-content:center;gap:.36em;min-width:5.3em}
kbd{display:inline-flex;align-items:center;justify-content:center;padding:.23em .76em;color:var(--ink);background:#ffe5c9;border-radius:.62em;border:1px solid #ecc09e;box-shadow:0 2px 0 #ecc09e;font:inherit;font-size:.91em}
kbd svg{width:1em;height:1.46em}
.flip svg,#right svg{transform:rotate(180deg)}
#intro .key>svg{width:1.93em;height:1.93em}
#hud{top:var(--top);left:var(--left);right:calc(62px + var(--right));display:flex;align-items:center;gap:14px}
.pill{display:inline-flex;align-items:center;gap:.32em;background:var(--cream);border:3px solid white;box-shadow:0 4px 0 #b97f77,0 7px 16px #5f294435;border-radius:99px;line-height:1;height:49px;padding:0 .86em;white-space:nowrap}
#place,#score{font-family:ui-rounded,'Arial Rounded MT Bold',sans-serif;font-weight:1000;font-size:1.53em}
#place{color:var(--accent)}
#clock{font-variant-numeric:tabular-nums}
#stars{margin-left:auto}
#stars svg{width:1.68em;height:1.68em}
#track{position:absolute;left:calc(50% + 31px);transform:translateX(-50%);font-size:.93em;gap:.64em}
#progress,#tank{overflow:hidden;position:relative;border-radius:99px;background:#e8d0c9;box-shadow:inset 0 2px #b983813f}
#progress{height:12px;width:clamp(70px,19vw,380px)}
#meter,#power{display:block;position:absolute;inset:0;transform-origin:left;background:linear-gradient(90deg,#ffa065,#ff5c8a);border-radius:inherit}
#leftover{min-width:3.4em;text-align:right}
#controls{left:calc(var(--left) + 1.65vw);right:calc(var(--right) + 1.65vw);bottom:calc(var(--bottom) + .82vh);display:flex;align-items:flex-end;gap:clamp(12px,2vw,24px);pointer-events:none}
#controls button{pointer-events:auto}
#left,#right,#action{height:clamp(60px,10.5vmin,96px);width:clamp(60px,10.5vmin,96px);padding:0}
#left,#right{font-size:1.43em;border-width:4px}
#action{display:flex;flex-direction:column;gap:0;font-size:clamp(13px,1.97vmin,18px);width:clamp(76px,12vmin,105px);height:clamp(76px,12vmin,105px);min-width:0}
#action svg{width:1.88em;height:1.88em}
#special{display:flex;flex-direction:column;align-items:center;gap:12px;margin-left:auto}
#tank{height:15px;width:100%;border:3px solid white;box-shadow:0 3px 6px #60304455}
#power{background:#ffcf38}
#big{left:50%;top:36%;transform:translate(-50%,-50%);color:#fff;font-family:ui-rounded,'Arial Rounded MT Bold','PingFang SC',sans-serif;font-weight:1000;font-size:clamp(62px,13vw,144px);-webkit-text-stroke:.10em var(--accent);paint-order:stroke fill;text-shadow:0 .09em var(--shadow);white-space:nowrap}
#note,#turn{left:50%;transform:translateX(-50%);border-radius:100px;color:white;white-space:nowrap;pointer-events:none;font-size:clamp(14px,2.1vmin,21px);padding:.45em 1.15em;text-shadow:0 2px #9f2a6547}
#note{top:27%;background:#bf4479e0}
#turn{top:calc(var(--top) + 68px);background:#644790cd}
#veil{position:absolute;inset:0;background:#5733495e;backdrop-filter:blur(5px);z-index:2}
#paused{left:50%;top:49%;transform:translate(-50%,-50%);display:grid;min-width:min(20em,90vw);gap:1.2em}
#paused p{color:#9e6c6a;font-size:.9em}
#paused button{min-width:10em}
#view:not([data-phase=ready]) :is(#intro,#back),#view:not([data-phase=pause]) :is(#paused,#veil),#view:is([data-phase=ready],[data-phase=pause]) :is(#hud,#controls,#pause,#big,#turn,#note),#view:not([data-phase=count],[data-phase=done]) #big,#view[data-phase=done] :is(#controls,#pause,#turn,#note){display:none}
@media(pointer:coarse){.physical{display:none}}
@media(pointer:fine){.touch{display:none}}
@media(max-width:810px){
 .panel{font-size:14px}
 #hud{gap:9px;font-size:14px}
 .pill{height:43px;padding:0 .64em}
 #pause{height:43px;width:43px}
 #hud{right:calc(var(--right) + 52px)}
 #track{left:calc(50% + 26px)}
 #leftover{display:none}
 #intro{right:var(--right);width:min(349px,47vw)}
}
@media(max-aspect-ratio:1/1){
 #intro{right:auto;left:50%;top:calc(var(--top) + 51px);width:min(90vw,355px);transform:translateX(-50%);padding:1.14em 1.65em 1.4em}
 #intro h1{font-size:1.75em}
 .rules{margin:.87em 0 1.1em;gap:.65em}
 .place{display:none}
 #back{font-size:.9em;padding:.46em .88em}
 #controls{left:var(--left);right:var(--right)}
}
@media(max-width:600px){
 #track{top:55px;height:32px;font-size:.86em;border-width:2px;box-shadow:0 3px 0 #b97f77}
 #progress{width:39vw;height:9px}
 #leftover{display:block}
 #turn{top:calc(var(--top) + 100px)}
}
@media(max-height:530px) and (orientation:landscape){
 #intro{font-size:12px;padding:1.28em 1.55em 1.45em;width:292px}
 .rules{margin:.89em 0 1.11em}
 #turn{left:20%;font-size:12px}
 #left,#right{height:52px;width:52px}
 #action{width:64px;height:64px}
 #tank{height:12px}
 #paused{font-size:12px}
}
@media(max-height:660px) and (orientation:portrait){
 #intro{font-size:12px;top:calc(var(--top) + 45px)}
}
</style>
<div id="view" data-phase="ready">
<canvas id="scene" aria-label="${title}赛道"></canvas>
<div id="speed"></div>
<button id="back">${icon('back')}返回乐园</button>
<div id="intro" class="panel">
  <div class="place">${icon(kart?'kart':'run')}${kart?'薄荷海湾':'草莓云桥'} · 5 人竞速</div>
  <h1>${title}</h1>
  <div class="rules">
    <div class="rule"><div class="key"><kbd>${icon('arrow')}</kbd><kbd class="flip">${icon('arrow')}</kbd></div>${kart?'左右转向，顺着弯道跑':'左右换道，躲开高布丁'}</div>
    <div class="rule"><div class="key"><kbd class="physical">空格</kbd><kbd class="touch">${kart?'冲刺':'跳跃'}</kbd></div>${kart?'按住冲刺，松开蓄能':'跳过矮矮的糖果栏'}</div>
    <div class="rule"><div class="key">${icon('star')}</div>${kart?'吃星补能，踩箭头加速':'每收集 3 颗星就加速'}</div>
  </div>
  <button id="go" class="primary">${icon('go')}开始比赛</button>
</div>
<div id="hud">
  <span class="pill">第 <b id="place">1</b> 名</span>
  <span class="pill" id="clock">0:00</span>
  <span class="pill" id="track"><i id="progress"><i id="meter"></i></i><b id="leftover"></b>${icon('flag')}</span>
  <span class="pill" id="stars">${icon('star')}<b id="score">0</b></span>
</div>
<button id="pause" aria-label="暂停">${icon('pause')}</button>
<div id="controls">
  <button aria-label="向左" id="left">${icon('arrow')}</button>
  <button aria-label="向右" id="right">${icon('arrow')}</button>
  <div id="special">
    ${kart?'<div id="tank"><i id="power"></i></div>':''}
    <button id="action" class="primary">${icon(kart?'bolt':'jump')}${kart?'冲刺':'跳跃'}</button>
  </div>
</div>
<div id="big"></div><div id="turn" hidden></div><div id="note" hidden></div>
<div id="veil"></div>
<div id="paused" class="panel">
  <h2>比赛暂停</h2><p>${title} · ${kart?'薄荷海湾':'草莓云桥'}</p>
  <button id="resume" class="primary">${icon('go')}继续比赛</button>
  <button id="exit">${icon('back')}退出比赛</button>
</div>
</div>`
}
