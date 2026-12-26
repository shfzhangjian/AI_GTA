import * as T from 'three';
import { ambulance, critter, lightStudio } from './models.js';
import { S, C, clamp, damp, mix, rise } from './drive.js';

const vs = `
  varying vec2 xy;
  void main(){
    gl_Position=vec4(position.xy,1.,1.);
    xy=vec2(position.x,-position.y)*.5;
  }
`;
const fs = `
  precision highp float;
  varying vec2 xy;
  uniform sampler2D plate;
  uniform sampler2D heights;
  uniform vec4 frame;
  uniform vec4 van;
  uniform vec4 pet;
  uniform float t;
  uniform float grade;
  uniform float season;
  uniform float focus;
  const float C=.7599342;
  const float S=.65;
  float oval(vec2 q,vec2 dims,float power) {
    vec2 v=abs(q/dims);
    return pow(pow(v.x,power)+pow(v.y,power),1./power);
  }
  vec2 turn(vec2 uv,float a){
    return vec2(uv.x*cos(a)-uv.y*sin(a),uv.x*sin(a)+uv.y*cos(a));
  }
  void main(){
    vec2 wp=frame.xy+frame.zw*xy;
    vec2 uv=vec2(.5)+wp*vec2(1./38.,-1./28.);
    float h=texture(heights,uv).r*7.96875-.7;
    float depth=(h+wp.y*C)/S;
    float hh=h;
    if(h<.25) hh-=.126;
    gl_FragDepth=clamp((49.9-(hh+wp.y*C)/S)/99.9,0.,1.);
    // A very shallow macro lens. Keep the centre of the play field crisp.
    float edge=length(xy*vec2(1.14,1.8));
    float blur=smoothstep(.48,1.05,edge)*3.65+smoothstep(1.4,5.,h)*.5;
    float lod=max(focus,blur);
    vec2 road=vec2(wp.x,(wp.y+van.z*C+(wp.x-van.x)*grade*C)/S)-van.xy;
    vec2 rabbit=vec2(wp.x,(wp.y+pet.z*C)/S)-pet.xy;
    if(length(road)<2.7 || length(rabbit)<1.35)lod=focus;
    vec3 col=textureLod(plate,uv,lod).rgb;
    if(h<-.195 && col.b>col.r+.08) {
      float ripple=sin(wp.x*9.+wp.y*20.+t*2.3)*sin(39.*wp.y+t*2.+sin(6.*wp.x+t*.8));
      col=textureLod(plate,uv+vec2(.00042,.00037)*ripple,lod).rgb;
      col+=smoothstep(.925,.998,ripple)*vec3(.185,.184,.15);
    }
    vec2 contact=turn(road,van.w);
    vec2 castUV=turn(road-vec2(.51,.358),van.w);
    float a=oval(contact,vec2(.995,1.52),3.8);
    float b=oval(castUV,vec2(1.068,1.635),4.);
    float under=1.-smoothstep(.81,1.31,a);
    float tyres=1.-smoothstep(.26,1.32,length((abs(contact)-vec2(.91,.98))/vec2(.34,.44)));
    float paw=1.-smoothstep(.53,1.,length((rabbit-vec2(.02,.045))*vec2(1.52,1.83)));
    float shadow=1.-smoothstep(.87,1.18,b);
    float ao=(1.-smoothstep(.48,.8,length(rabbit)))*pet.w;
    float shade=(1.-smoothstep(.57,.876,length(rabbit-vec2(.27,.214))))*pet.w;
    float close=1.-smoothstep(.35,1.45,h-van.z);
    col*=1.-max(under*close,ao)*vec3(.45,.52,.55);
    col*=1.-max(shadow*close,shade)*vec3(.332,.36,.37);
    col*=1.-max(tyres*close,paw*pet.w*.64)*vec3(.59,.61,.59);
    col*=1.-.235*smoothstep(.324,1.,edge);
    col=mix(col,vec3(.032,.149,.125),.105*smoothstep(.59,1.1,edge));
    col=mix(vec3(dot(col,vec3(.28,.58,.14))),col,1.066);
    col=col*vec3(.975,1.,1.02)+vec3(.014,.009,.02);
    if(season==1.)col*=vec3(.908,.963,1.013);
    gl_FragColor=vec4(col,1.);
  }
`;
const uni = (v) => ({ value: v });
const { sin, cos, atan, hypot, PI } = Math;
export function view(canvas, asset) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.974;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-10, 10, 6, -6, 0.1, 100);
  const van = ambulance(),
    pets = [0, 1, 2].map(critter);
  for (const pet of pets) scene.add(pet.root);
  scene.add(van.root);
  const sun = lightStudio(renderer, scene);
  const uniforms = {
    plate: uni(null),
    heights: uni(null),
    frame: uni(new T.Vector4()),
    van: uni(new T.Vector4()),
    pet: uni(new T.Vector4()),
    t: uni(0),
    grade: uni(0),
    season: uni(0),
    focus: uni(0),
  };
  const field = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: vs,
      fragmentShader: fs,
      depthWrite: true,
      depthTest: true,
    }),
  );
  field.frustumCulled = false;
  field.renderOrder = -100;
  scene.add(field);
  const cache = [],
    loader = new T.TextureLoader();
  function prepare(i) {
    return (cache[i] ??= Promise.all([
      loader.loadAsync(asset('map' + i + '.webp')),
      loader.loadAsync(asset('map' + i + '-z.png')),
    ]).then(([plate, height]) => {
      plate.colorSpace = T.NoColorSpace;
      height.generateMipmaps = false;
      height.minFilter = T.LinearFilter;
      return [plate, height];
    }));
  }
  const anchor = new T.Vector3();
  const cam = { x: 0, v: 0, w: 22, h: 13, scale: 1, width: 1, height: 1, zoom: 1 };
  function resize() {
    const w = innerWidth,
      h = innerHeight,
      d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4600000 / (w * h)));
    cam.width = w;
    cam.height = h;
    renderer.setPixelRatio(d);
    renderer.setSize(w, h, false);
    camera.updateProjectionMatrix();
  }
  resize();
  let pet, stage;
  async function install(i) {
    const [plate, height] = await prepare(i);
    stage = i;
    uniforms.plate.value = plate;
    uniforms.heights.value = height;
    uniforms.season.value = i;
    for (const a of pets) a.root.visible = false;
    pet = pets[i];
    pet.root.visible = true;
    sun.intensity = [2.62, 1.69, 2.49][i];
    sun.color.set([0xffedc4, 0xe7f8ff, 0xffd69c][i]);
    scene.environmentIntensity = [0.65, 0.61, 0.65][i];
  }
  function screen(x, z, h = 0) {
    return [(x - cam.x) * cam.scale + cam.width / 2, (z * S - h * C - cam.v) * cam.scale + cam.height / 2];
  }
  function groundPoint(x, y) {
    const wx = (x - cam.width / 2) / cam.scale + cam.x;
    let v = (y - cam.height / 2) / cam.scale + cam.v,
      z = v / S;
    for (let i = 0; i < 4; i++) z = (v + rise(stage, wx, z) * C) / S;
    return [wx, z];
  }
  function follow(game, dt, instant) {
    const { car, level, t, phase, timer } = game;
    const aspect = cam.width / cam.height;
    const wide = clamp((aspect - 1.05) / 0.49),
      mobile = clamp((1.16 - aspect) / 0.49);
    let width = clamp(
      Math.max(Math.min(21.95, aspect * 19), aspect * 12.51),
      Math.min(12.3, aspect * 26),
      32,
    );
    width = Math.min(width, 26.4 * aspect);
    const time = Math.min(1, game.travel / 5.5);
    const intro = stage === 0 ? 1 - time : 0;
    const autoZoom = phase === 'done' || phase === 'delivering' ? 0.835 : 1;
    const req = width * game.zoom * autoZoom;
    cam.w = instant ? req : mix(cam.w, req, damp(3.2, dt));
    cam.h = cam.w / aspect;
    cam.scale = cam.width / cam.w;
    const tar = game.carry ? level.droppoint : level.patient;
    let x = car.x + clamp((tar[0] - car.x) * 0.306, -cam.w * 0.185, cam.w * 0.185) + car.vx * 0.135;
    let y =
      car.z * S -
      (game.track.height(car.x, car.z) + 1.39) * C +
      clamp((tar[1] - car.z) * 0.174, -cam.h * 0.19, cam.h * 0.19) +
      car.vz * 0.09;
    if (phase === 'done' || phase === 'delivering') {
      x = mix(car.x, level.home[0], 0.42);
      y -= 0.64;
    }
    if (!game.carry && stage !== 0) {
      // Keep the goal marker clear of ears and the corner buttons on short displays.
      const vPet = level.patient[1] * S - (stage === 1 ? 2.83 : 2.56) * C;
      y = Math.min(y, vPet + cam.h * 0.5 - 1.94);
    }
    if (mobile > 0 && !game.carry && stage !== 0) {
      const dx = tar[0] - car.x;
      if (Math.abs(dx) < cam.w * 0.76) x = mix(x, car.x + dx * 0.448, mobile);
    }
    const center = car.z * S - game.track.height(car.x, car.z) * C;
    const minPad = Math.min(cam.h * 0.32, Math.max(1.84, 82 / cam.scale));
    y = clamp(y, center - cam.h * 0.5 + minPad, center + cam.h * 0.5 - minPad - 1.7);
    x = mix(x, -2.62 * mobile, intro);
    y = mix(y, 0.09 - 0.366 * wide - 0.43 * mobile, intro);
    const ex = Math.max(0, 18.92 - cam.w * 0.5),
      ey = Math.max(0, 13.93 - cam.h * 0.5);
    const dampen = instant ? 1 : damp(4.23, dt);
    cam.x = clamp(mix(cam.x, x, dampen), -ex, ex);
    cam.v = clamp(mix(cam.v, y, dampen), -ey, ey);
    Object.assign(camera, { left: -cam.w * 0.5, right: cam.w * 0.5, top: cam.h * 0.5, bottom: -cam.h * 0.5 });
    camera.position.set(cam.x, 50 * S, cam.v / S + 50 * C);
    camera.lookAt(cam.x, 0, cam.v / S);
    camera.updateProjectionMatrix();
    uniforms.focus.value = clamp(Math.log2(120 / (cam.scale * renderer.getPixelRatio())), 0, 2);
    uniforms.frame.value.set(cam.x, cam.v, cam.w, cam.h);
  }
  function draw(g, dt, instant = false) {
    const { car: a, t, track, level, phase, timer } = g;
    follow(g, dt, instant);
    const ground = track.height(a.x, a.z),
      dir = [sin(a.yaw), cos(a.yaw)];
    const tilt = (u, v) => track.height(a.x + dir[0] * u + dir[1] * v, a.z + dir[1] * u - dir[0] * v);
    const pitch = -atan((tilt(1, 0) - tilt(-1, 0)) * 0.5);
    const roll = atan((tilt(0, 0.94) - tilt(0, -0.94)) / 1.88);
    const rough = a.ground.grass || 0;
    const bounce =
      0.011 * sin(t * 2.65) +
      (0.005 + rough * 0.033) * sin(a.distance * 12.56) * a.speed * 0.23 +
      a.wind * 0.023 * sin(t * 33);
    van.root.position.set(a.x, ground + 0.023, a.z);
    van.root.rotation.y = a.yaw;
    van.chassis.rotation.set(pitch, 0, roll);
    van.body.position.y = bounce - (g.carry ? 0.059 : 0);
    van.body.rotation.set(a.pitch, 0, a.lean + a.wind * sin(t * 29) * 0.02);
    van.lens.emissiveIntensity = 0.13 + Math.pow(Math.max(0, cos(t * (g.carry ? 8 : 3.1))), 3) * 1.12;
    van.hatch.visible = g.carry && phase !== 'done' && (phase !== 'delivering' || timer < 1.26);
    van.key.rotation.y = a.keyAngle + sin(t * 1.8) * 0.048;
    for (const w of van.wheels) {
      w.spin.rotation.x = a.distance / 0.416;
      w.hub.rotation.y = w.front ? a.turn * 0.061 : 0;
    }
    sun.position.set(a.x - 4.35, ground + 10, a.z - 3.03);
    sun.target.position.set(a.x, ground + 0.8, a.z);
    const [px, pz] = level.patient,
      py = track.height(px, pz) + 0.016;
    let x = px,
      y = py,
      z = pz,
      sz = [1.13, 1.16, 1.22][stage],
      shade = 1;
    const bob = 0.02 * sin(t * 3.45);
    let face = clamp((a.x - x) * 0.066, -0.48, 0.48);
    if (g.carry) {
      const r = phase === 'loading' ? clamp(timer / 0.81) : 1;
      const l = r * r * (3 - 2 * r);
      van.body.localToWorld(anchor.set(0, 1.85, 0.074));
      const { x: cx, y: ch, z: cz } = anchor;
      x = mix(px, cx, l);
      z = mix(pz, cz, l);
      y = mix(py, ch, l) + sin(r * PI) * 1.76;
      sz = mix(sz, 0.61, l);
      shade = 1 - l;
      face = mix(face, clamp(dir[0] * 0.52, -0.53, 0.53), l);
      if (phase === 'delivering' || phase === 'done') {
        const f = phase === 'done' ? 1 : clamp((timer - 0.81) / 0.98),
          [u, v] = level.droppoint;
        x = mix(cx, u, f);
        z = mix(cz, v - 0.18, f);
        y = mix(ch, track.height(u, v) + 0.23, f) + sin(PI * f) * 1.5;
        sz = mix(0.61, 1.07, f);
        shade = f;
        face = 0;
      }
    }
    pet.root.position.set(x, y + bob, z);
    pet.root.scale.set(sz, sz * (1 + bob * 0.82), sz);
    pet.root.rotation.set(0, face, g.carry ? a.lean * 0.73 : sin(t * 1.96) * 0.028);
    pet.head.rotation.y = 0.098 * sin(t * 2.15);
    pet.head.rotation.z = sin(t * 2.7) * 0.058;
    const blink = 1 - 0.937 * Math.pow(Math.max(0, cos(t * 1.66 + 2.45)), 122);
    pet.eyes.forEach((e) => (e.scale.y = blink));
    pet.ears.forEach(
      (e, i) =>
        (e.rotation.x =
          0.08 * sin(t * 3.78 + i) +
          0.25 * Math.pow(Math.max(0, cos(t * 2.04)), 12) +
          a.speed * 0.043 * (g.carry ? 1 : 0)),
    );
    uniforms.t.value = t;
    uniforms.grade.value = a.ground.grade || 0;
    uniforms.van.value.set(a.x, a.z, ground, a.yaw);
    uniforms.pet.value.set(x, z, y, shade);
    renderer.render(scene, camera);
  }
  return { cam, install, resize, prepare, draw, screen, groundPoint };
}
