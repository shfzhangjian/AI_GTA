import * as T from 'three'
import { terrain, random, clamp, sin, cos, tau } from './world.mjs'

// Each term is [amplitude, kx, kz, angular speed]. Two crossing trains of
// deep-water waves travel with the wind in the negative X and Z directions.
const seaSpan = 480,
  seaCells = 400,
  pitch = seaSpan / seaCells
const chop = [
  [0.041, 1.5, 0.9, 1.45],
  [0.026, 0.6, -2.4, 1.66],
  [0.037, 0.55, 0.43, 0.87],
]
const swell = [
  [0.64, 0.41, 0.23, 2.13],
  [0.35, 0.29, 0.55, 2.45],
  [0.17, 0.63, -0.37, 2.68],
  [0.08, 0.91, 0.68, 3.32],
]
const waveGLSL = (terms) =>
  terms.map(([a, kx, kz, w]) => `${a}*sin(dot(pt.xz,vec2(${kx},${kz}))+time*${w})`).join('+')
function amplitude(terms, x, z, t) {
  let y = 0
  for (let i = 0; i < terms.length; i++) {
    const k = terms[i]
    y += k[0] * sin(x * k[1] + z * k[2] + t * k[3])
  }
  return y
}
function exposure(x, z) {
  if (Math.abs(x) > 85 || Math.abs(z) > 85) return 1
  const k = clamp((-terrain(x, z) - 1.5) / 6)
  return k * k * (3 - 2 * k)
}
function surfaceVertex(i, j, t, storm) {
  const x = i * pitch,
    z = j * pitch
  return amplitude(chop, x, z, t) + (storm ? storm * exposure(x, z) * amplitude(swell, x, z, t) : 0)
}
// Sample the actual triangle the raft is on. PlaneGeometry splits each cell
// from its +X corner to its +Z corner, so a bilinear sample would drift.
export function wave(x, z, t, storm = 0) {
  storm = clamp(storm)
  const i = Math.floor(x / pitch),
    j = Math.floor(z / pitch)
  const u = x / pitch - i,
    v = z / pitch - j
  const b = surfaceVertex(i + 1, j, t, storm),
    c = surfaceVertex(i, j + 1, t, storm)
  if (u + v <= 1) return (1 - u - v) * surfaceVertex(i, j, t, storm) + u * b + v * c
  return (u + v - 1) * surfaceVertex(i + 1, j + 1, t, storm) + (1 - v) * b + (1 - u) * c
}

const noise = `
float hash(vec2 p) {
  vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
float n(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);
}
float fbm(vec2 p){return .5*n(p)+.26*n(p*2.11)+.15*n(p*4.31)+.09*n(p*9.44);}
`
const vertexShader = `
varying vec3 pt; uniform float time;
#ifdef SEA
 attribute float openWater;
 uniform float storm,under;
#endif
void main(){
 pt=(modelMatrix*vec4(position,1.)).xyz;
 #ifdef SEA
 pt.y+=${waveGLSL(chop)};
 if(storm>0. && under<.5) pt.y+=storm*openWater*(${waveGLSL(swell)});
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
}`
const skyShader =
  `
varying vec3 pt;uniform float time,day,dusk,storm,flash;
` +
  noise +
  `
void main(){
 vec3 dir=normalize(pt-cameraPosition);
 float h=max(0.,dir.y);
 vec3 c=mix(vec3(.91,.976,1.),vec3(.035,.565,.887),smoothstep(-.06,.34,h));
 c=mix(c,vec3(.047,.29,.72),smoothstep(.30,.91,h));
 vec3 sd=normalize(vec3(.86,.46,-.46));
 float glow=max(0.,dot(sd,dir));
 c+=pow(glow,8.)*vec3(.53,.31,.12)+smoothstep(.9991,.9996,glow)*vec3(1.);
 c=mix(c,mix(vec3(1.,.59,.31),vec3(.35,.33,.64),smoothstep(.03,.45,h)),dusk*.83);
 float stars=step(.9977,hash(floor(dir.xy*534.)))*smoothstep(.08,.29,h);
 c=mix(vec3(.033,.072,.18)+vec3(.12,.19,.25)*exp(-h*5.)+stars, c, day);
 vec2 uv=dir.xz/(.155+h)*1.6+vec2(.012*time,1.25);
 float a=fbm(uv+fbm(uv*1.12)*.41);
 float v=smoothstep(.475,.59,a)*smoothstep(.0,.092,h);
 vec3 cloud=mix(vec3(.63,.82,.93),vec3(1.,.998,.954),smoothstep(.53,.666,a+.07*(n(uv-vec2(.15,.07))-.48)+.07*h));
 cloud*=mix(vec3(.16,.2,.3),vec3(1),day)*mix(vec3(1),vec3(1.,.72,.6),dusk);
 c=mix(c,cloud,v*.97);
 if(storm>0.){
    // Separate winds at different altitudes keep the heavy cloud shelf rolling.
    vec2 sheet=dir.xz/(.21+h);
    vec2 wind=vec2(.095,.048)*time;
    float shelf=fbm(sheet*1.31+wind+a*.43);
    float scud=fbm(sheet*3.7+wind*2.77+vec2(shelf*2.24,a*.78));
    float density=smoothstep(.21,.77,shelf*.66+scud*.34+h*.085);
    float rim=pow(max(0.,dot(dir,normalize(vec3(.68,.39,-.56)))),8.);
    vec3 cloudbank=mix(vec3(.50,.615,.68),vec3(.092,.155,.234),density);
    cloudbank+=vec3(.19,.17,.13)*rim*(1.-density);
    cloudbank=mix(vec3(.49,.605,.675),cloudbank,smoothstep(-.018,.25,h));
    cloudbank*=mix(vec3(.21,.29,.39),vec3(1.),day);
    cloudbank+=flash*vec3(.132,.154,.172)*(.3+.7*(1.-density));
    c=mix(c,cloudbank,storm);
 }
 gl_FragColor=vec4(c,1.);
}`
const oceanShader =
  `
varying vec3 pt;uniform float time,day,dusk,under,storm,flash;uniform sampler2D heightMap;
` +
  noise +
  `
void main(){
 vec3 look=normalize(cameraPosition-pt);
 vec2 q=pt.xz;
 float depth=(texture2D(heightMap,clamp(q/170.+.5,.001,.999)).r-.5)*40.+pt.y;
 float dist=length(cameraPosition-pt);
 vec2 flow=vec2(.33,.14)*time;
 float roll=fbm(q*vec2(1.03,2.08)+flow);
 float l=n(q*vec2(2.25,6.2)+flow*1.76+2.7*roll);
 float crest=n(q*vec2(1.93,8.01)-flow*.96+roll*3.64);
 float r=.6*roll+.21*l+.19*crest;
 float reflection=pow(1.-abs(look.y),3.);
 vec3 shallow=vec3(.19,.937,.843);
 vec3 blue=mix(vec3(.016,.702,.797),vec3(.014,.345,.64),smoothstep(3.5,11.,depth+3.*roll));
 vec3 col=mix(shallow,blue,smoothstep(.12,3.3,depth+roll*.96));
 col+=vec3(.06,.28,.22)*(roll-.46)+vec3(1.)*(l-.5)*.044;
 col=mix(col,vec3(.61,.86,.965),min(.78,reflection*(.29+.51*r)));
 float sun=pow(max(0.,dot(normalize(look.xz),normalize(vec2(-.86,.46)))),7.);
 float glitter=smoothstep(.728-.075*sun,.792-.064*sun,r);
 col+=vec3(.95,.97,1.)*(glitter+smoothstep(.832,.867,l)*(.235+sun*.63));
 float foam=1.-smoothstep(.044,.11,depth+.145*(r-.5));
 float breaker=sin(depth*13.+time*1.36+roll*3.45+n(q*.29)*2.);
 foam=max(foam,smoothstep(.74,1.,breaker+.98*(r-.5))*(1.-smoothstep(.04,.8,depth))*.87);
 foam=max(foam,smoothstep(.59,.77,roll)*.7*(1.-smoothstep(.08,.45,depth)));
 if(storm>0. && under<.5){
    float deep=smoothstep(1.5,7.5,depth-pt.y);
    vec3 normal=normalize(cross(dFdx(pt),dFdy(pt)));
    float fresnel=pow(1.-clamp(abs(dot(normal,look)),0.,1.),3.);
    float elevation=pt.y/max(.24,storm);
    float ridge=smoothstep(-.83,.97,elevation+.32*normal.x);
    vec3 trough=mix(vec3(.075,.53,.56),vec3(.028,.141,.205),smoothstep(.03,6.5,depth));
    vec3 rough=mix(trough,vec3(.12,.445,.49),ridge*deep);
    rough=mix(rough,vec3(.44,.56,.625),fresnel*(.48+.46*roll));
    rough+=vec3(.17,.24,.26)*(r-.43)+vec3(.095,.13,.14)*flash;
    float lace=n(q*vec2(1.37,2.48)+time*vec2(3.3,2.)+roll*2.);
    float spray=.50*lace+.29*l+.21*crest;
    float peak=smoothstep(.51,.91,elevation+.54*(roll-.47));
    float cap=peak*smoothstep(.27,.61,spray+.19*peak);
    float spindrift=smoothstep(.20,.80,elevation)*smoothstep(.62,.80,spray);
    float wash=(1.-smoothstep(.08,1.28,depth))*smoothstep(.52,.94,breaker+spray*.56);
    foam=max(foam,storm*max(.85*wash,deep*min(1.,cap+spindrift)));
    col=mix(col,rough,storm);
 }
 if(under>.5){
    col=mix(vec3(.016,.485,.615),vec3(.64,.985,1.),r*1.04+abs(look.y)*.21);
    col=mix(col,vec3(.016,.45,.58),smoothstep(2.,20.,dist));foam=0.;
 }
 col=mix(col,vec3(.99,1.,.985),foam);
 if(under<.5)col=mix(col,vec3(.76,.9,.995),smoothstep(48.,200.,dist));
 col*=mix(vec3(.12,.23,.4),vec3(1.),day)*mix(vec3(1),vec3(1.,.76,.73),dusk);
 if(under<.5 && storm>0.){
    vec3 haze=mix(vec3(.10,.17,.26),vec3(.49,.605,.675),day)+flash*vec3(.06,.07,.08);
    col+=storm*(1.-day)*vec3(.048,.11,.14)*(.43+foam+smoothstep(.04,.72,pt.y)*.47);
    col=mix(col,haze,storm*smoothstep(15.,81.,dist));
 }
 float transparency=under>.5?1.:min(1.,.24+.64*smoothstep(.0,1.65,depth)+reflection*.28+foam*.96+glitter);
 if(under<.5)transparency=mix(transparency,1.,storm*smoothstep(.2,2.25,depth));
 gl_FragColor=vec4(col,transparency);
}`

function squall(uniforms) {
  // One draw call. Wrap world-space drops around the camera instead of
  // parenting them to the view, so turning and moving through rain feel natural.
  const rand = random(97313)
  const points = []
  for (let i = 0; i < 3100; i++) {
    const x = rand(0, 34),
      y = rand(0, 19),
      z = rand(0, 34)
    points.push(x, y, z, x, y, z)
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const rain = new T.LineSegments(
    geometry,
    new T.ShaderMaterial({
      transparent: true,
      depthTest: true,
      depthWrite: false,
      uniforms,
      vertexShader: `
      uniform float time, storm;
      varying float alpha;
      void main(){
        float seed=fract(position.x*13.89+position.z*3.9);
        float tail=float(gl_VertexID%2);
        vec3 cell=vec3(34.,19.,34.);
        vec3 wind=vec3(-7.9-1.24*sin(time*1.36),-18.8,-4.84);
        vec3 fall=vec3(-7.9,-18.8,-4.84)*time+vec3(.91*cos(time*1.36),0.,0.);
        vec3 rel=mod(position+fall*(.78+.33*seed)-cameraPosition+.5*cell,cell)-.5*cell;
        float dist=length(rel);
        alpha=(.18+.21*seed)*smoothstep(.43,2.45,dist)*(1.-smoothstep(9.,16.,dist));
        alpha*=smoothstep(-.82,.21,cameraPosition.y+rel.y)*storm*(1.-tail*.76);
        vec3 pt=cameraPosition+rel-wind*tail*(.012+.013*seed);
        gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
      }`,
      fragmentShader: `
      uniform float day,flash;
      varying float alpha;
      void main(){
        gl_FragColor=vec4(vec3(.79,.915,1.)*(.63+.37*day+.12*flash),alpha);
      }`,
    }),
  )
  rain.frustumCulled = false
  rain.renderOrder = 4
  rain.visible = false
  return rain
}

// Diffuse sheet lightning with a gradual, irregular pulse and no strobe.
function lightning(t) {
  const phase = t % 51.3
  const distance = Math.min(Math.abs(phase - 6.6), Math.abs(phase - 25.9), Math.abs(phase - 39.8))
  return Math.exp(-6.5 * distance * distance)
}

export function atmosphere(scene) {
  const lights = new T.HemisphereLight(0xfffaff, 0xffddbf, 1.56)
  const sun = new T.DirectionalLight(0xffedca, 2.25)
  scene.add(lights, sun, sun.target)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 97 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00024
  sun.shadow.normalBias = 0.024
  sun.shadow.radius = 2
  scene.fog = new T.FogExp2(0xb5e6ff, 0.013)
  const N = 440,
    data = new Uint16Array((N + 1) ** 2),
    ground = new T.PlaneGeometry(170, 170, N, N).rotateX(-Math.PI / 2)
  const pos = ground.attributes.position,
    colors = [],
    c = new T.Color()
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i),
      z = pos.getZ(i),
      y = terrain(x, z)
    pos.setY(i, y)
    data[i] = T.DataUtils.toHalfFloat(0.5 - y / 40)
    c.set('#ffe2a4')
      .lerp(new T.Color('#ce965e'), 0.68 * clamp((0.37 - y) * 3.8))
      .lerp(new T.Color('#bcc890'), 0.83 * clamp(-y * 1.23))
      .lerp(new T.Color('#65bcbc'), clamp(-0.28 * y))
    c.lerp(new T.Color('#97bc47'), clamp((y - 1.02 + 0.144 * sin(2 * z) + 0.15 * sin(x * 2.4)) * 2.1)).lerp(
      new T.Color('#42873c'),
      clamp((y - 1.81) * 0.36),
    )
    colors.push(...c.toArray())
  }
  const heights = new T.DataTexture(data, N + 1, N + 1, T.RedFormat, T.HalfFloatType)
  heights.magFilter = heights.minFilter = T.LinearFilter
  heights.needsUpdate = true
  const u = {
    time: { value: 0 },
    storm: { value: 0 },
    flash: { value: 0 },
    day: { value: 1 },
    dusk: { value: 0 },
    under: { value: 0 },
    heightMap: { value: heights },
  }
  ground.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  ground.computeVertexNormals()
  const sand = new T.MeshLambertMaterial({ vertexColors: true })
  sand.onBeforeCompile = (sh) => {
    sh.uniforms.time = u.time
    sh.vertexShader =
      'varying vec3 gp;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ngp=position;')
    sh.fragmentShader =
      'varying vec3 gp;uniform float time;\n' +
      noise +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>

    vec2 p=gp.xz;
    float grain=hash(floor(p*87.));
    float s=fbm(p*1.23);
    float ripple=sin(p.x*15.+sin(p.y*6.)*.7+3.*s);
    diffuseColor.rgb*=.84+.18*s+.093*grain+.037*ripple;
    diffuseColor.rgb*=1.-.25*smoothstep(.86,.896,n(p*33.));
    if(gp.y<0.){
      vec2 v=p*2.17+vec2(time*.32,0.);
      float caustic=abs(n(v+2.5*fbm(v*.86))-n(v*.88+time*.49));
      diffuseColor.rgb+=vec3(.12,.31,.31)*(1.-smoothstep(.0,.087,caustic))*min(1.,-gp.y);
    }
   `,
      )
  }
  const land = new T.Mesh(ground, sand)
  land.receiveShadow = true
  scene.add(land)
  const sky = new T.Mesh(
    new T.SphereGeometry(330, 36, 24),
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: skyShader,
      uniforms: u,
      side: T.BackSide,
      depthWrite: false,
    }),
  )
  sky.renderOrder = -100
  const surface = new T.PlaneGeometry(seaSpan, seaSpan, seaCells, seaCells).rotateX(-Math.PI / 2)
  const water = surface.attributes.position
  const depthFactors = new Float32Array(water.count)
  for (let i = 0; i < water.count; i++) depthFactors[i] = exposure(water.getX(i), water.getZ(i))
  surface.setAttribute('openWater', new T.BufferAttribute(depthFactors, 1))
  const sea = new T.Mesh(
    surface,
    new T.ShaderMaterial({
      defines: { SEA: 1 },
      vertexShader,
      fragmentShader: oceanShader,
      uniforms: u,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
    }),
  )
  sea.material.forceSinglePass = true
  const rain = squall(u)
  scene.add(sky, sea, rain)
  // A thin layer of scattered sunlight at depths where the sky is occluded.
  const column = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: u,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 tc; void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:
        `varying vec2 tc; uniform float time,day;` +
        noise +
        `
    void main(){
      vec2 p=tc-vec2(.67,1.58);
      float x=p.x/abs(p.y);
      float beam=fbm(vec2(x*16.+time*.31,time*.25));
      float fine=n(vec2(x*110.,time*.43));
      float a=(.14*pow(tc.y,3.)+smoothstep(.44,.86,beam)*(.164+.093*fine)*pow(tc.y,1.42))*day;
      gl_FragColor=vec4(.49,.98,1.,a);
    }`,
    }),
  )
  column.frustumCulled = false
  column.renderOrder = 10
  scene.add(column)
  const rng = random(804),
    birds = []
  for (let i = 0; i < 10; i++) {
    let bird = new T.Group(),
      wings = []
    for (let s of [-1, 1]) {
      let wing = new T.BufferGeometry()
      wing.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [0, 0, 0.17, 0.51 * s, 0.2, 0.13, 0.94 * s, 0.06, -0.07, 0.51 * s, 0.2, -0.13, 0, 0, -0.18],
          3,
        ),
      )
      wing.setIndex([0, 1, 3, 1, 2, 3, 0, 3, 4])
      let w = new T.Mesh(wing, new T.MeshBasicMaterial({ color: i % 3 ? 0x254864 : 0xfffef3, side: T.DoubleSide }))
      bird.add(w)
      wings.push(w)
    }
    scene.add(bird)
    birds.push({ bird, wings, x: rng(-5, 32), y: rng(6.4, 14), z: rng(-47, -22), a: rng(0, tau) })
  }
  const far = []
  for (let i = 0; i < 25; i++) {
    let a = (i / 25) * tau,
      r = rng(97, 155)
    for (let j = 0; j < 4; j++) {
      let h = rng(6, 15) * (j === 0 ? 1.54 : 0.77),
        o = new T.Mesh(
          new T.CylinderGeometry(rng(2, 7), rng(11, 23), h, 8, 1),
          new T.MeshLambertMaterial({ color: 0x407a90, flatShading: true }),
        )
      o.position.set(sin(a) * r + rng(-12, 12), h * 0.46 - 3, cos(a) * r + rng(-12, 12))
      o.rotation.z = rng(-0.28, 0.28)
      scene.add(o)
      far.push(o)
    }
  }
  const cloudLight = new T.Color(0xb6d2eb),
    cloudShadow = new T.Color(0x88a5b5)
  const cloudMist = new T.Color(0x7d9aac),
    nightMist = new T.Color(0x1a2b42)
  return (p, t, hour, storm = 0) => {
    const val = sin(((hour - 6) / 24) * tau),
      day = clamp((val + 0.19) * 3.1),
      dusk = clamp(1 - Math.abs(val - 0.115) * 3.5)
    storm = clamp(storm)
    const flash = p.under ? 0 : lightning(t) * storm * storm
    u.storm.value = storm
    u.flash.value = flash
    rain.visible = !p.under && storm > 0.015
    if (rain.visible) rain.geometry.setDrawRange(0, Math.ceil(3100 * (0.12 + 0.88 * storm)) * 2)
    u.time.value = t
    u.day.value = day
    u.under.value = +p.under
    u.dusk.value = dusk
    sun.position.set(p.x + -24, p.y + 36, p.z + 18)
    sun.target.position.set(p.x, p.y, p.z)
    sun.intensity = (0.25 + day * 2.45) * (p.under ? 0.57 : 1)
    sun.color.set(p.under ? 0x9dffff : 0xffedd0).lerp(new T.Color('#ff9256'), dusk * 0.87)
    lights.intensity = (0.55 + day * 1.19) * (p.under ? 1.25 : 1)
    lights.color.set(p.under ? 0xcaeeff : 0xe4f4ff).lerp(new T.Color('#639df9'), 1 - day)
    lights.groundColor.set(p.under ? 0x7acee2 : 0xffd8bb)
    scene.fog.density = p.under ? 0.062 : 0.0119
    scene.fog.color
      .set(p.under ? 0x047495 : 0xb2e2ff)
      .lerp(new T.Color('#ffab79'), dusk * 0.65)
      .lerp(new T.Color('#172742'), 1 - day)
    if (storm > 0 && !p.under) {
      sun.intensity *= 1 - 0.71 * storm + 0.12 * flash
      sun.color.lerp(cloudLight, storm)
      lights.color.lerp(cloudLight, storm * 0.75)
      lights.groundColor.lerp(cloudShadow, storm)
      lights.intensity *= 1 - 0.12 * storm + 0.19 * flash + 0.31 * storm * (1 - day)
      scene.fog.density += 0.009 * storm
      scene.fog.color.lerp(cloudMist, storm).lerp(nightMist, storm * (1 - day))
      scene.fog.color.multiplyScalar(1 + flash * 0.15)
    }
    for (let { bird, wings, x, y, z, a } of birds) {
      bird.visible = !p.under && day > 0.3 && storm < 0.56
      let b = a + t * 0.22
      bird.position.set(x + 11 * cos(b), y + 1.4 * sin(b), z + 9 * sin(b))
      bird.rotation.y = -b
      wings[0].rotation.z = 0.33 * Math.sin(t * 4.9 + a)
      wings[1].rotation.z = -wings[0].rotation.z
    }
    for (let m of far) m.visible = !p.under
    sky.visible = !p.under
    column.visible = p.under
    sea.material.depthWrite = p.under || storm > 0.16
    scene.background = p.under ? scene.fog.color : null
  }
}
