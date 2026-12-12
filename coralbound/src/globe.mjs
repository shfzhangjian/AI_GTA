// A spherical chart of the playable archipelago. The same transform is used by
// the terrain, island labels, moorings, live raft and the great-circle preview.
import * as T from 'three'
import { terrain, random, clamp } from './world.mjs'
import { ports } from './islands.mjs'
import { route as seaRoute, distance, islandAt } from './navigation.mjs'

const { PI, sin, cos, hypot, atan2 } = Math
const vector = (...xyz) => new T.Vector3(...xyz)
const longitude = (x) => x * 0.0168
const latitude = (z) => -z * 0.0146
const sphere = (u, v, r = 1) => vector(sin(u) * cos(v), sin(v), cos(u) * cos(v)).multiplyScalar(r)
const project = (x, z, r = 1) => sphere(longitude(x), latitude(z), r)
const up = vector(0, 1, 0)
const heading = (a, b) => atan2(b.x - a.x, a.z - b.z)
const style = `
#atlas{--sun:#ffda85;--pale:#fff6dc;--aqua:#87ebdf;--ink:#082737;--edge:clamp(18px,3vw,62px);
  --side:clamp(286px,25.5vw,408px);position:fixed;inset:0;z-index:150;isolation:isolate;overflow:hidden;
  color:var(--pale);font:500 15px/1.45 'Avenir Next','PingFang SC','Microsoft YaHei',sans-serif;
  background:radial-gradient(ellipse at 34% 45%,#12687a 0%,#10374f 34%,#081f36 65%,#061524 100%)}
#atlas *{box-sizing:border-box}
#atlas button{font:inherit;color:inherit;line-height:1.25;cursor:pointer;border:0;background:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:0}
#atlas button:focus-visible{outline:2px solid var(--sun);outline-offset:3px}
#atlas canvas{display:block;pointer-events:none;position:absolute;inset:0;width:100%;height:100%}
#atlas .sky{z-index:-1}
#atlas .space{position:absolute;inset:0 calc(var(--side) + var(--edge) * 1.6) 0 0;cursor:grab;touch-action:none}
#atlas .space:active{cursor:grabbing}
#atlas .mast{position:absolute;top:var(--edge);left:var(--edge);display:flex;align-items:center;gap:13px;pointer-events:none;filter:drop-shadow(0 2px 3px #03151f80)}
#atlas .mast b{font:900 34px 'Kaiti SC','STKaiti','STSong',serif;letter-spacing:4px}
#atlas .mast small{display:block;color:var(--sun);font:700 10px 'Avenir Next',Arial;letter-spacing:3px;margin-top:5px}
#atlas .mast svg{width:58px;height:58px}
#atlas .weather{position:absolute;top:calc(var(--edge) + 7px);right:calc(var(--edge) + 60px);height:34px;display:flex;align-items:center;gap:8px;font-size:14px;letter-spacing:1px;color:#d4f8f4}
#atlas .weather svg{width:24px;color:var(--sun)}
#atlas .warning{color:#ffb48d}
#atlas [data-exit]{position:absolute;right:var(--edge);top:var(--edge);width:44px;height:44px;border:1px solid #fcf6db85;border-radius:50%;background:#0a283c}
#atlas [data-exit]:hover,#atlas .reset:hover{background:#266078}
#atlas .side{position:absolute;top:calc(var(--edge) + 72px);bottom:var(--edge);right:var(--edge);width:var(--side);display:flex;flex-direction:column;justify-content:center;gap:clamp(13px,2.7vh,36px)}
#atlas .enter{display:flex;align-items:center;justify-content:space-between;letter-spacing:2px;font-size:15px;color:var(--sun);padding:0 4px 12px;border-bottom:1px solid #b4e6e957}
#atlas .enter small{font-size:13px;color:#a6c6d2;letter-spacing:.7px}
#atlas .ports{display:grid;gap:2px;margin-top:7px}
#atlas [data-port]{padding:0 13px;min-height:clamp(43px,6.5vh,72px);text-align:left;justify-content:flex-start;border-radius:6px;color:#e7f4ed;gap:12px;font-weight:600;transition:background .2s}
#atlas [data-port]:hover{background:#a5e1ee17}
#atlas [data-port][aria-pressed=true]{background:linear-gradient(90deg,#eab3583b,#daa95210);box-shadow:inset 3px 0 var(--sun);color:var(--sun)}
#atlas [data-port] i{border:1px solid #89abb4;border-radius:50%;color:#b7dcec;font-size:12px;display:grid;place-content:center;width:24px;height:24px;font-style:normal}
#atlas [data-port][aria-pressed=true] i{background:var(--sun);color:#222e36;border-color:transparent}
#atlas [data-port] b{font-size:17px;letter-spacing:1.8px}
#atlas [data-port] em{font-style:normal;color:var(--aqua);font-size:14px}
#atlas [data-port] span{margin-left:auto;font-weight:500;font-variant-numeric:tabular-nums;font-size:14px}
#atlas .detail{border-top:1px solid #b4e6e957;padding-top:18px}
#atlas .dest{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:23px;font-weight:700;letter-spacing:2px}
#atlas .dest span{font-size:14px;letter-spacing:.5px;color:var(--aqua);font-weight:600}
#atlas .story{margin:9px 0 14px;line-height:1.65;color:#cce2ec;min-height:3.3em}
#atlas [data-route]{width:100%;height:51px;font-size:17px;color:#122d32;letter-spacing:2px;font-weight:750;border-radius:8px;background:linear-gradient(#ffe199,#ffc46a);box-shadow:0 4px 18px #04192970}
#atlas [data-route]:hover{filter:brightness(1.1)}
#atlas [data-route] svg{width:21px;height:21px}
#atlas .sail{font-size:13px;line-height:1.5;color:#b1d6e2;margin-top:12px}
#atlas .hud{position:absolute;bottom:var(--edge);left:var(--edge);pointer-events:none}
#atlas .hud strong{font-size:15px;letter-spacing:1px;color:#a8fff6}
#atlas .hud small{display:block;color:#c4dce4;margin-top:5px;font-size:13px}
#atlas .hud .dot{height:9px;width:9px;background:#70fff6;border-radius:50%;display:inline-block;box-shadow:0 0 8px #66fded;margin-right:9px}
#atlas .reset{position:absolute;bottom:var(--edge);right:calc(var(--side) + 2.1 * var(--edge));border:1px solid #b7dbdc63;background:#0a273cbd;border-radius:30px;color:#c4e1e7;padding:9px 14px;font-size:13px}
#atlas .reset svg{width:17px;height:17px}
#atlas .labels{position:absolute;inset:0;pointer-events:none}
#atlas .pin,#atlas .locator{position:absolute;top:0;left:0;white-space:nowrap;will-change:transform}
#atlas .pin{transition:none;border-radius:4px;padding:5px 10px;box-shadow:0 3px 10px #062b3a70;background:#082c3be8;border:1px solid #dcfffa85;color:#fff7de;font-size:14px;font-weight:650;letter-spacing:1px;pointer-events:auto}
#atlas .pin:hover,#atlas .pin.selected{background:#ffdc8c;border-color:#fff3c6;color:#163341;z-index:2}
#atlas .pin::after{content:'';position:absolute;bottom:-6px;left:calc(50% - 5px);height:9px;width:9px;transform:rotate(45deg);background:inherit;border-right:inherit;border-bottom:inherit}
#atlas .locator{z-index:3;display:flex;flex-direction:column;align-items:center;text-shadow:0 1px 4px #09263f,0 0 3px #052334;font-size:13px;font-weight:700;pointer-events:none;color:#fff}
#atlas .locator i{display:block;border:2px solid #fff;background:#10d9cf;border-radius:50%;width:13px;height:13px;box-shadow:0 0 0 5px #57ffdb52,0 0 7px 7px #0b6b867d;margin-top:5px}
#atlas .pin[hidden],#atlas .locator[hidden]{display:none}
@media (max-height:720px) and (min-width:731px){
 #atlas{--edge:20px}
 #atlas .side{top:73px;gap:13px}#atlas .story{font-size:14px;margin:5px 0 10px}
 #atlas .detail{padding-top:11px}#atlas .dest{font-size:19px}
 #atlas [data-route]{height:44px}#atlas .sail{margin-top:8px}
}
@media (max-width:730px) and (orientation:portrait){
 #atlas{--edge:15px;--tray:clamp(235px,33vh,328px);
 background:radial-gradient(ellipse at 45% 32%,#156071,#0c2945 48%,#061624 76%)}
 #atlas .space{inset:53px 0 var(--tray)}
 #atlas .mast{gap:8px}#atlas .mast b{font-size:24px;letter-spacing:2px}#atlas .mast small{display:none}
 #atlas .mast svg{width:36px;height:36px}
 #atlas [data-exit]{width:35px;height:35px}#atlas .weather{top:var(--edge);right:60px;font-size:12px}
 #atlas .weather svg{width:18px}
 #atlas .side{inset:auto var(--edge) 0;width:auto;height:var(--tray);gap:8px;justify-content:flex-start;overflow:auto;touch-action:pan-y;padding-bottom:10px}
 #atlas .ports{grid-template-columns:repeat(5,1fr);margin:0;gap:3px}
 #atlas [data-port]{flex-direction:column;padding:5px 0;gap:4px;border:1px solid #b7dbdc46;min-height:55px}
 #atlas [data-port][aria-pressed=true]{box-shadow:inset 0 -2px var(--sun)}
 #atlas [data-port] b{font-size:13px;letter-spacing:0}
 #atlas [data-port] span{margin:0;font-size:11px}#atlas [data-port] i,#atlas .enter{display:none}
 #atlas [data-port] em{position:absolute;align-self:flex-end;margin-right:2px;font-size:10px}
 #atlas .detail{padding-top:8px}#atlas .dest{font-size:17px}
 #atlas .story{font-size:13px;min-height:0;margin:4px 0 9px;line-height:1.48}
 #atlas [data-route]{height:44px;font-size:16px}#atlas .sail{margin-top:6px;font-size:12px}
 #atlas .hud{bottom:calc(var(--tray) + 11px)}#atlas .hud strong{font-size:12px}#atlas .hud small{font-size:11px}
 #atlas .reset{bottom:calc(var(--tray) + 12px);right:var(--edge);font-size:12px;padding:8px}
 #atlas .pin{font-size:11px;padding:4px 6px}
}
@media (max-height:566px) and (orientation:landscape){
 #atlas{--edge:10px;--side:clamp(216px,34vw,285px)}
 #atlas .side{top:54px;gap:5px;justify-content:flex-start;overflow:auto;touch-action:pan-y}
 #atlas .mast b{font-size:21px}#atlas .mast small,#atlas .enter,#atlas [data-port] em{display:none}
 #atlas .mast svg,#atlas [data-exit]{width:34px;height:34px}
 #atlas .weather{top:10px}#atlas .ports{grid-template-columns:1fr 1fr;margin:0}
 #atlas [data-port]{min-height:30px;gap:5px;padding:0 5px}
 #atlas [data-port] i{display:none}#atlas [data-port] b,#atlas [data-port] span{font-size:12px;letter-spacing:0}
 #atlas .detail{padding-top:6px}#atlas .dest{font-size:16px}#atlas .dest span{font-size:11px}
 #atlas .story{font-size:12px;margin:4px 0 6px;min-height:0;line-height:1.4}#atlas .sail{font-size:11px;margin-top:5px}
 #atlas [data-route]{height:35px;font-size:14px}#atlas .pin{padding:3px 6px;font-size:11px}
 #atlas .hud strong,#atlas .hud small,#atlas .reset{font-size:11px}#atlas .reset{padding:6px;right:calc(var(--side) + 2.1 * var(--edge))}
}
`

const svg = (paths) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`
const compass = `<svg viewBox="0 0 60 60" fill="none" stroke="#ffdd98">
<circle cx="30" cy="30" r="25"/><circle cx="30" cy="30" r="20" stroke-dasharray="1 4.23"/>
<path d="M30 0v8m0 44v8M0 30h8m44 0h8M9 9l6 6m30 30 6 6M9 51l6-6m30-30 6-6"/>
<g transform="rotate(26 30 30)"><path d="M30 8 38 30 30 52 22 30Z" fill="#124357"/><path d="M30 8 30 30 22 30Z M30 30 38 30 30 52Z" fill="#ffdf9d"/><path d="M30 8 38 30H30Z" fill="#ff8170" stroke="none"/></g><circle cx="30" cy="30" r="3" fill="#fff9d3"/></svg>`
function layout() {
  const root = document.createElement('section')
  root.id = 'atlas'
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-label', '群岛航图')
  root.innerHTML = `<style>${style}</style>
   <canvas class="sky"></canvas>
   <div class="space"><canvas class="orb"></canvas><div class="labels">
     ${ports.map((p, i) => `<button class="pin" data-pin="${i}">${p.name}</button>`).join('')}
     <div class="locator">你<i></i></div>
   </div></div>
   <div class="mast">${compass}<div><b>群岛航图</b><small>CORALBOUND</small></div></div>
   <div class="weather"></div>
   <button data-exit aria-label="关闭航图" title="关闭航图 (G / Esc)">${svg('<path d="M5 5l14 14M19 5 5 19"/>')}</button>
   <div class="side">
     <div><div class="enter">选择目的地<small></small></div>
     <div class="ports">${ports.map((p, i) => `<button data-port="${i}"><i>0${i + 1}</i><b>${p.name}</b><em></em><span></span></button>`).join('')}</div></div>
     <div class="detail"><div class="dest"><b></b><span></span></div><p class="story"></p>
       <button data-route>${svg('<path d="M21 3 4 10l7 3 3 7Z" fill="currentColor"/>')}设为航点</button>
       <div class="sail"></div>
     </div>
   </div>
   <div class="hud"><strong></strong><small>拖动旋转地球　·　G 返回</small></div>
   <button class="reset">${svg('<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>')}回到我的位置</button>`
  document.body.append(root)
  return root
}

function stars(canvas) {
  const rng = random(5631),
    w = (canvas.width = innerWidth),
    h = (canvas.height = innerHeight)
  const ctx = canvas.getContext('2d')
  for (let i = 0; i < w * h * 0.00071; i++) {
    const x = rng(0, w),
      y = rng(0, h),
      r = rng(0.35, 1.3)
    ctx.fillStyle = 'rgba(214,242,255,' + rng(0.19, 0.74) + ')'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * PI)
    ctx.fill()
    if (i % 34 === 0) {
      ctx.fillRect(x - 3 * r, y - 0.47, 6 * r, 0.94)
      ctx.fillRect(x - 0.47, y - 3 * r, 0.94, 6 * r)
    }
  }
}

function buildPlanet(scene) {
  const planet = new T.Group()
  scene.add(planet)
  const add = (group, geo, mat) => {
    const mesh = new T.Mesh(geo, mat)
    group.add(mesh)
    return mesh
  }
  const rng = random(7401)
  const sea = new T.ShaderMaterial({
    vertexShader: `
      varying vec3 n; varying vec3 pos;
      void main(){ n = normalMatrix*normal; pos = position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
      varying vec3 n; varying vec3 pos;
      void main(){
        vec3 N=normalize(n);
        float light = dot(N,vec3(-.42,.72,.54))*.5+.5;
        float tide=sin(pos.x*11.+cos(pos.y*19.))+sin(pos.z*15.+cos(pos.y*25.+pos.x*11.));
        vec3 color=mix(vec3(.003,.038,.155),vec3(.004,.42,.695),pow(light,1.6)+tide*.024);
        float rim=pow(1.-max(N.z,0.),2.9);
        color+=vec3(.04,.75,1.05)*rim;
        color+=vec3(.45,.70,.74)*pow(max(0.,dot(N,normalize(vec3(-.3,.57,.83)))),36.)*.46;
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
  add(planet, new T.SphereGeometry(1, 128, 80), sea)
  const halo = add(
    scene,
    new T.PlaneGeometry(2.7, 2.7),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        'varying vec2 v; void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v;void main(){float d=max(0.,length(v)-1.);gl_FragColor=vec4(.15,.82,1.,.48*exp(-d*26.)+.13*exp(-d*10.));}',
    }),
  )
  halo.position.z = -1.32
  const grid = []
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 90; j++)
      grid.push(
        ...sphere((i * PI) / 12, ((j - 45) * PI) / 90, 1.001).toArray(),
        ...sphere((i * PI) / 12, ((j - 44) * PI) / 90, 1.001).toArray(),
      )
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j < 180; j++)
      grid.push(
        ...sphere((j * PI) / 90, (i * PI) / 12, 1.001).toArray(),
        ...sphere(((j + 1) * PI) / 90, (i * PI) / 12, 1.001).toArray(),
      )
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(grid, 3))
  planet.add(
    new T.LineSegments(
      geometry,
      new T.LineBasicMaterial({ color: 0x9af3ee, transparent: true, opacity: 0.17, depthWrite: false }),
    ),
  )
  const lit = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const pts = [],
    colors = []
  function facet(a, b, c, color) {
    pts.push(...a.toArray(), ...b.toArray(), ...c.toArray())
    for (let i = 0; i < 3; i++) colors.push(...color.toArray())
  }
  // Triangulate actual terrain, with a stepped turquoise reef skirt at sea level.
  const rows = []
  for (let j = 0; j <= 104; j++) {
    const row = []
    for (let i = 0; i <= 104; i++) {
      const x = (i - 52) * 1.46 + rng(-0.41, 0.41),
        z = (j - 52) * 1.46 + rng(-0.41, 0.41)
      const y = terrain(x, z)
      const r = 1.004 + Math.max(0, y) ** 0.92 * 0.014
      row.push({ y, p: project(x, z, r) })
    }
    rows.push(row)
  }
  function land(a, b, c) {
    const h = (a.y + b.y + c.y) / 3
    if (h < -1.8) return
    const tone =
      h < -1.18
        ? 0x0a97bf
        : h < -0.55
          ? 0x1acdc2
          : h < -0.17
            ? 0x87efdf
            : h < 0.45
              ? 0xffdb87
              : h < 0.79
                ? 0xc5d457
                : h < 1.8
                  ? 0x7ac44b
                  : h < 4
                    ? 0x48ae51
                    : h < 6
                      ? 0x23875a
                      : 0x2c7252
    facet(a.p, b.p, c.p, new T.Color(tone).multiplyScalar(rng(0.87, 1.06)))
  }
  for (let i = 1; i < rows.length; i++)
    for (let j = 1; j < rows[i].length; j++) {
      const a = rows[i - 1][j - 1],
        b = rows[i][j - 1],
        c = rows[i][j],
        d = rows[i - 1][j]
      land(a, b, c)
      land(c, d, a)
    }
  const terrainGeo = new T.BufferGeometry()
  terrainGeo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  terrainGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  terrainGeo.computeVertexNormals()
  add(planet, terrainGeo, lit)
  // Each tiny rock, tree crown, cloud and wave is a color instance.
  const rock = new T.DodecahedronGeometry(1, 0),
    peak = new T.ConeGeometry(1, 1, 6),
    stick = new T.CylinderGeometry(0.75, 1, 1, 5)
  const solid = new T.MeshLambertMaterial({ flatShading: true }),
    parts = new Map(),
    dummy = new T.Object3D()
  const shape = (geo, x, z, base, w, h, d, color, rot = 0, lean = 0) => {
    const p = project(x, z)
    dummy.position.copy(p).multiplyScalar(base)
    dummy.quaternion.setFromUnitVectors(up, p)
    dummy.rotateY(rot)
    dummy.rotateZ(lean)
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    if (!parts.has(geo)) parts.set(geo, [])
    parts.get(geo).push([dummy.matrix.clone(), color])
  }
  for (let j = 0; j < 720; j++) {
    const x = rng(-65, 65),
      z = rng(-59, 62),
      h = terrain(x, z),
      base = 1.003 + Math.max(h, 0) ** 0.92 * 0.014
    if (h > 0.58) {
      const s = rng(0.012, 0.031)
      shape(rock, x, z, base + s * 0.53, s, s * 1.17, s, rng() > 0.38 ? 0x147458 : 0x7bc13e, rng(0, 6))
    } else if (h < -3.7 && rng() < 0.39) {
      shape(rock, x, z, 1.0006, 0.009, 0.0014, 0.0023, 0x67d7e3, rng(-0.31, 0.31))
    }
  }
  for (const [x, z, height, w] of [
    [-32, -18, 0.14, 0.1],
    [-28, -13, 0.1, 0.08],
    [-21, -23, 0.17, 0.09],
    [-14, -24, 0.19, 0.095],
    [-38, 13, 0.18, 0.103],
    [54, -38, 0.234, 0.095],
    [59, -36, 0.168, 0.086],
    [-53, -49, 0.18, 0.087],
    [-50, -46, 0.103, 0.069],
    [-48, 49, 0.071, 0.056],
  ]) {
    const base = 1 + Math.max(0, terrain(x, z)) ** 0.92 * 0.013
    shape(peak, x, z, base + height * 0.32, w, height, w * 0.82, x < -47 ? 0x4c5970 : 0x657d73, 0.6)
    shape(peak, x, z, base + height * 0.671, w * 0.31, height * 0.31, w * 0.26, x > 50 ? 0xfff8da : 0xc4bf98, 0.6)
  }
  for (const [x, z] of [
    [38, 17],
    [43, 20],
    [40, 24],
    [-45, 53],
    [-50, 48],
    [-5, 6],
    [-19, 19],
    [-3, -22],
    [52, -34],
    [-26, 13],
    [-11, -5],
  ]) {
    const base = 1.004 + Math.max(0, terrain(x, z)) ** 0.92 * 0.014
    shape(stick, x, z, base + 0.035, 0.006, 0.077, 0.006, 0xad682d)
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3
      shape(
        rock,
        x + 1.18 * cos(a),
        z - 1.18 * sin(a),
        base + 0.079,
        0.031,
        0.008,
        0.011,
        i % 2 ? 0x91d232 : 0x31a646,
        a,
        -0.26,
      )
    }
  }
  for (const [geo, list] of parts) {
    const o = new T.InstancedMesh(geo, solid, list.length)
    list.forEach(([m, c], i) => {
      o.setMatrixAt(i, m)
      o.setColorAt(i, new T.Color(c))
    })
    planet.add(o)
  }
  const sun = new T.DirectionalLight(0xffefd9, 2.1)
  sun.position.set(-3, 6, 4)
  scene.add(sun, new T.HemisphereLight(0xeaffff, 0xb2d3fd, 1.98))
  return { planet, solid, rock, add }
}

function boatsAndSky(base) {
  const { planet, add, rock } = base,
    rng = random(742),
    clouds = []
  const cloudColors = [0xc9e5ed, 0xffffff, 0xdff4f6, 0x8fb3cb]
  const sprite = new T.MeshLambertMaterial({ flatShading: true })
  const boltShape = new T.BufferGeometry()
  boltShape.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [-0.01, 0, 0, 0.028, 0, 0, -0.021, -0.06, 0, -0.021, -0.06, 0, 0.014, -0.044, 0, -0.025, -0.116, 0],
      3,
    ),
  )
  const boltMat = new T.MeshBasicMaterial({ color: 0xffe78b, side: T.DoubleSide })
  for (let i = 0; i < 32; i++) {
    const storm = i === 0,
      group = new T.Group()
    planet.add(group)
    const puff = new T.InstancedMesh(rock, sprite, storm ? 16 : 7)
    const dummy = new T.Object3D()
    for (let j = 0; j < puff.count; j++) {
      const x = rng(-0.087, 0.087),
        r = rng(0.022, 0.056)
      dummy.position.set(x, rng(-0.012, 0.011), rng(-0.02, 0.017))
      dummy.scale.set(r * 1.14, r * 0.58, r * 0.72)
      dummy.rotation.set(0, 3 * j, 0.2 * j)
      dummy.updateMatrix()
      puff.setMatrixAt(j, dummy.matrix)
      puff.setColorAt(j, new T.Color(storm ? [0x3e526b, 0x61799b, 0x414863][j % 3] : cloudColors[j % 4]))
    }
    group.add(puff)
    clouds.push({
      group,
      lon: storm ? 0.68 : rng(-PI, PI),
      lat: storm ? -0.057 : rng(-1.38, 1.38),
      size: rng(0.5, 1.12),
    })
  }
  const bolt = add(clouds[0].group, boltShape, boltMat)
  const raft = new T.Group()
  planet.add(raft)
  const beamGeo = new T.CylinderGeometry(1, 1, 1, 7),
    wood = new T.MeshLambertMaterial({ color: 0xe6ab4a })
  const binding = new T.MeshLambertMaterial({ color: 0x784424 })
  for (let i = -3; i <= 3; i++) {
    const beam = add(raft, beamGeo, wood)
    beam.scale.set(0.009, 0.102, 0.009)
    beam.position.x = i * 0.016
  }
  for (let y of [-0.033, 0.032]) {
    const beam = add(raft, beamGeo, binding)
    beam.scale.set(0.005, 0.116, 0.005)
    beam.rotation.z = PI / 2
    beam.position.set(0, y, 0.011)
  }
  const mast = add(raft, beamGeo, binding)
  mast.scale.set(0.005, 0.135, 0.005)
  mast.position.set(-0.024, 0.042, 0.048)
  mast.rotation.x = 0.75
  const sailGeo = new T.BufferGeometry()
  sailGeo.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        -0.022, 0.091, 0.097, 0.012, 0.03, 0.082, -0.022, 0.009, 0.018, 0.012, 0.03, 0.082, 0.058, 0.018, 0.021,
        -0.022, 0.009, 0.018,
      ],
      3,
    ),
  )
  add(raft, sailGeo, new T.MeshBasicMaterial({ color: 0xff6435, side: T.DoubleSide }))
  const sailEdge = new T.LineSegments(new T.EdgesGeometry(sailGeo), new T.LineBasicMaterial({ color: 0xffefd0 }))
  raft.add(sailEdge)
  const ring = add(
    planet,
    new T.RingGeometry(0.025, 0.033, 32),
    new T.MeshBasicMaterial({ color: 0xffd76c, side: T.DoubleSide }),
  )
  const track = new T.InstancedMesh(
    new T.CylinderGeometry(0.005, 0.005, 1, 7),
    new T.MeshBasicMaterial({ color: 0xffdf83 }),
    64,
  )
  track.frustumCulled = false
  planet.add(track)
  const dummy = new T.Object3D()
  // Reuse the sailing planner. Recalculate only after significant travel,
  // but keep the first dash aligned to the live position on every frame.
  let origin,
    target,
    waypoints = []
  function route(p, b, riding) {
    if (!origin || target !== b || distance(p, origin) > 3.5) {
      origin = { x: p.x, z: p.z }
      target = b
      const home = riding < 0 ? ports[islandAt(p)] : null
      const from = home || p
      waypoints = seaRoute(from, b)
      if (!waypoints.length) waypoints = [b]
      if (home && home !== b) waypoints.unshift(home)
    }
    while (waypoints.length > 1 && distance(p, waypoints[0]) < 1.4) waypoints.shift()
    let a = project(p.x, p.z),
      k = 0,
      total = 0,
      from = p
    for (const waypoint of waypoints) {
      const c = project(waypoint.x, waypoint.z)
      const theta = a.angleTo(c),
        denom = sin(theta)
      const n = Math.min(64 - k, Math.ceil(theta / 0.056))
      function point(t) {
        const s = Math.sin(t * PI)
        const v = a
          .clone()
          .multiplyScalar(sin(theta * (1 - t)) / denom)
          .addScaledVector(c, sin(theta * t) / denom)
        return v.multiplyScalar(1.023 + s * Math.min(0.15, 0.18 * theta))
      }
      for (let j = 0; j < n; j++) {
        const start = point(j / n),
          end = point((j + 0.57) / n)
        dummy.position.lerpVectors(start, end, 0.5)
        dummy.scale.set(1, start.distanceTo(end), 1)
        dummy.quaternion.setFromUnitVectors(up, end.sub(start).normalize())
        dummy.updateMatrix()
        track.setMatrixAt(k++, dummy.matrix)
      }
      total += distance(from, waypoint)
      from = waypoint
      a = c
    }
    track.count = k
    track.instanceMatrix.needsUpdate = true
    ring.position.copy(a).multiplyScalar(1.02)
    ring.quaternion.setFromUnitVectors(vector(0, 0, 1), a)
    return { distance: Math.round(total), direction: heading(p, waypoints[0]) }
  }
  function animate(time, state) {
    clouds.forEach(({ group, lon, lat, size }, i) => {
      const storm = i === 0
      group.visible = storm ? state.storm > 0.07 : true
      if (!group.visible) return
      group.position.copy(sphere(lon + time * (storm ? 0.014 : 0.011), lat, storm ? 1.133 : 1.084))
      if (group.position.distanceToSquared(project(state.p.x, state.p.z, 1.095)) < 0.041) group.visible = false
      group.quaternion.setFromUnitVectors(vector(0, 0, 1), group.position.clone().normalize())
      group.scale.setScalar((storm ? 1.1 + 0.66 * state.storm : size) * (1 + 0.075 * sin(time * 1.2 + i)))
      if (!storm && group.position.z > 0.45 && Math.abs(lat) < 0.75) group.scale.multiplyScalar(0.63)
    })
    bolt.visible = sin(time * 3.5) > 0.59 || sin(time * 6.6) > 0.93
    ring.scale.setScalar(1 + 0.21 * sin(time * 3))
    const boat = state.riding >= 0 ? state.p : state.rafts?.[0]
    raft.visible = !!boat
    if (boat) {
      const p = project(boat.x, boat.z)
      raft.position.copy(p).multiplyScalar(1.031 + 0.005 * sin(time * 2))
      raft.quaternion.setFromUnitVectors(vector(0, 0, 1), p)
      raft.rotateZ(0.11 * sin(time * 2.7) - 0.16)
      raft.scale.setScalar(1.22)
    }
  }
  return { route, animate }
}

export function openGlobe(state, onSelect, onClose) {
  if (document.getElementById('atlas')) return
  const root = layout(),
    $ = (sel) => root.querySelector(sel)
  const space = $('.space'),
    locator = $('.locator')
  const buttons = ports.map((p, i) => $('[data-port="' + i + '"]'))
  const pins = ports.map((p, i) => $('[data-pin="' + i + '"]'))
  const anchor = ports.map((p) => project(p.cx, p.cz, 1.12))
  const renderer = new T.WebGLRenderer({ canvas: $('.orb'), alpha: true, antialias: true })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 12)
  camera.position.z = 5
  const base = buildPlanet(scene),
    { planet } = base,
    { route, animate } = boatsAndSky(base)
  let width,
    height,
    radius,
    yaw = 0,
    pitch = 0.008,
    targetY = 0,
    targetX = 0,
    index = -1
  let frame,
    last = performance.now(),
    drag = null,
    closed = false,
    vel = 0,
    prev = '',
    weather = ''
  const origin = performance.now()
  function resize() {
    width = space.clientWidth
    height = space.clientHeight
    radius = Math.min(width * 0.404, height * 0.386)
    camera.right = width / (2 * radius)
    camera.left = -camera.right
    camera.top = height / (2 * radius)
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    stars($('.sky'))
  }
  function focus(x, z, strength = 0.67) {
    targetY = -longitude(x) * strength
    yaw = targetY + atan2(sin(yaw - targetY), cos(yaw - targetY))
    targetX = latitude(z) * strength
    vel = 0
  }
  function choose(i, move = true) {
    index = i
    buttons.forEach((b, j) => {
      b.setAttribute('aria-pressed', String(i === j))
      pins[j].classList.toggle('selected', i === j)
    })
    const to = ports[i]
    $('.dest b').textContent = to.name
    $('.story').textContent = to.description
    if (move) focus(to.cx, to.cz)
    prev = ''
  }
  function update() {
    const { p, visited = [], riding = -1, rafts = [] } = state
    const sig = [p.x, p.z, index, riding, rafts.length, visited.join('.')].join('/')
    if (prev !== sig) {
      prev = sig
      locator.firstChild.textContent = riding >= 0 ? '竹筏' : '你'
      locator.lastChild.style.display = riding >= 0 ? 'none' : ''
      const current = ports[index],
        path = route(p, current, riding),
        direction = path.direction
      const distance = (port) => Math.round(hypot(port.x - p.x, port.z - p.z))
      const bearing = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][
        (Math.round((direction * 4) / PI) + 8) % 8
      ]
      buttons.forEach((b, i) => {
        b.querySelector('span').textContent = distance(ports[i]) + ' m'
        b.querySelector('em').textContent = visited.includes(i) ? '✓' : ''
      })
      $('.dest span').textContent = distance(current) < 2 ? '已到泊点' : bearing + '　航程 ' + path.distance + ' m'
      $('.enter small').textContent = '已登岛 ' + visited.length + ' / ' + ports.length
      $('.sail').textContent =
        riding >= 0
          ? 'WASD 划筏，W 向北，D 向东。设置航点后按 T 自动航行。'
          : rafts.length
            ? '靠近竹筏按 E 登筏，沿航点方向划行。'
            : '先在岸边制作竹筏，登筏后沿航点划行。'
      $('.hud strong').innerHTML =
        '<i class="dot"></i>' +
        (riding >= 0 ? '竹筏' : '我的位置') +
        '　' +
        Math.round(p.x) +
        '，' +
        Math.round(p.z)
    }
    const status = state.storm > 0.55 ? '风暴来袭' : state.storm > 0.07 ? '海上有风浪' : '海面平静'
    if (weather !== status) {
      weather = status
      $('.weather').classList.toggle('warning', state.storm > 0.07)
      $('.weather').innerHTML =
        svg(
          state.storm > 0.07
            ? '<path d="M6 16a5 5 0 0 1 0-10 6 6 0 0 1 11 2 4 4 0 0 1 1 8M13 10l-4 6h5l-4 6"/>'
            : '<path d="M1 15q3-3 6 0t6 0t6 0l3 1M1 20q3-3 6 0t6 0t6 0l3 1M6 11a6 6 0 0 1 12 0M12 1v1m8 1-1 1M4 3l1 1"/>',
        ) + weather
    }
  }
  const tmp = vector()
  function label(el, pos, player = false) {
    tmp.copy(pos).applyQuaternion(planet.quaternion)
    el.hidden = tmp.z < 0.035
    if (el.hidden) return
    const x = width * 0.5 + tmp.x * radius,
      y = height * 0.5 - tmp.y * radius + (player && state.riding >= 0 ? radius * 0.102 + 18 : 0)
    el.style.transform =
      'translate(' +
      x +
      'px,' +
      y +
      'px) translate(-50%,' +
      (player ? 'calc(-100% + 6px)' : 'calc(-100% - 8px)') +
      ')'
  }
  function draw(now) {
    if (closed) return
    const dt = clamp((now - last) * 0.001, 0, 0.09),
      time = (now - origin) * 0.001
    last = now
    if (!drag) {
      const t = 1 - Math.exp(-dt * 5)
      yaw += (targetY - yaw) * t
      pitch += (targetX - pitch) * t
      targetY += vel * dt
      vel *= Math.exp(-dt * 5)
    }
    planet.rotation.set(pitch + 0.012 * sin(time * 0.53), yaw + 0.019 * sin(time * 0.42), 0, 'XYZ')
    update()
    animate(time, state)
    pins.forEach((pin, i) => label(pin, anchor[i]))
    label(locator, project(state.p.x, state.p.z, 1.056), true)

    renderer.render(scene, camera)
    frame = requestAnimationFrame(draw)
  }
  function down(e) {
    if (e.target.closest('button') || drag || e.button !== 0) return
    space.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
    targetY = yaw
    targetX = pitch
    vel = 0
  }
  function move(e) {
    if (e.pointerId !== drag?.id) return
    const dx = (e.clientX - drag.x) / radius,
      dy = (e.clientY - drag.y) / radius
    drag.x = e.clientX
    drag.y = e.clientY
    targetY = yaw += dx
    targetX = pitch = clamp(pitch + dy, -1.23, 1.23)
    vel = clamp(dx * 12, -1.5, 1.5)
  }
  function release(e) {
    if (e.pointerId === drag?.id) drag = null
  }
  function close(selected = false) {
    if (closed) return
    closed = true
    cancelAnimationFrame(frame)
    window.removeEventListener('keydown', keys, true)
    window.removeEventListener('resize', resize)
    const resources = new Set()
    scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose()
      if (o.geometry) resources.add(o.geometry)
      if (o.material) resources.add(o.material)
    })
    resources.forEach((r) => r.dispose())
    renderer.dispose()
    renderer.forceContextLoss()
    root.remove()
    if (selected) onSelect(index)
    else onClose()
  }
  function keys(e) {
    if (e.code === 'KeyG' || e.code === 'Escape') {
      e.preventDefault()
      e.stopImmediatePropagation()
      if (!e.repeat) close()
    }
  }
  space.addEventListener('pointerdown', down)
  space.addEventListener('pointermove', move)
  space.addEventListener('pointerup', release)
  space.addEventListener('pointercancel', release)
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'wheel'])
    root.addEventListener(type, (e) => e.stopPropagation())
  root.addEventListener('click', (e) => {
    e.stopPropagation()
    const b = e.target.closest('button')
    if (!b) return
    b.blur()
    if (b.hasAttribute('data-exit')) return close()
    if (b.hasAttribute('data-route')) return close(true)
    if (b.classList.contains('reset')) return focus(state.p.x, state.p.z, 1)
    const port = b.dataset.port ?? b.dataset.pin
    if (port !== undefined) choose(Number(port))
  })
  window.addEventListener('resize', resize)
  window.addEventListener('keydown', keys, true)
  resize()
  const visited = state.visited || []
  let initial = ports[state.waypoint] ? state.waypoint : ports.findIndex((p, i) => i > 0 && !visited.includes(i))
  if (initial === -1) initial = 0
  choose(initial, false)
  draw(performance.now())
  return () => close()
}
