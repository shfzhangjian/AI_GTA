import * as T from 'three';
import { dice } from './sim';

// Tileable value noise mipmap shared by clouds, foam and refracted water.
function noiseMap() {
  const N = 512,
    r = dice('stormcloud'),
    out = new Uint8Array(N * N * 4),
    a = new Float32Array(N * N);
  let weight = 0.55;
  for (let n = 8; n <= N; n *= 2) {
    const noise = Float32Array.from({ length: n * n }, r);
    for (let y = 0; y < N; y++) {
      let j = ((y * n) / N) | 0,
        k = (y * n) / N - j;
      k = k * k * (3 - 2 * k);
      for (let x = 0; x < N; x++) {
        const i = ((x * n) / N) | 0,
          o = (i + 1) % n,
          v = (j + 1) % n;
        let t = (x * n) / N - i;
        t = t * t * (3 - 2 * t);
        const u = noise[j * n + i] * (1 - t) + noise[j * n + o] * t,
          b = noise[v * n + i] * (1 - t) + noise[v * n + o] * t;
        a[y * N + x] += weight * (u + (b - u) * k);
        if (n === 64) out[(y * N + x) * 4 + 1] = 255 * (u + (b - u) * k);
      }
    }
    weight *= 0.5;
  }
  for (let i = 0; i < a.length; i++) {
    out[i * 4] = Math.min(255, a[i] * 237);
    out[i * 4 + 2] = Math.min(255, Math.abs(a[i] - 0.5) * 600);
    out[i * 4 + 3] = 255;
  }
  let tex = new T.DataTexture(out, N, N);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
export function skyRig(scene, c, map) {
  const sky = map.sea ? 0xabc0c8 : c.terrain === 'snow' ? 0xcbd2d4 : 0xe1c8a5;
  const night = ['yangmingbao', 'xifeng'].includes(c.id),
    cloud = noiseMap();
  const uniforms = {
    tex: { value: cloud },
    time: { value: 0 },
    night: { value: night ? 1 : 0 },
    haze: { value: new T.Color(night ? 0x445264 : sky) },
    storm: { value: map.sea ? 0.12 : c.terrain === 'snow' ? 0.18 : 0.045 },
  };
  scene.background = uniforms.haze.value;
  scene.fog = new T.Fog(uniforms.haze.value, 55, 185);
  const dome = new T.Mesh(
    new T.SphereGeometry(330, 46, 32),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
   varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
      fragmentShader: `
   varying vec3 dir;uniform float time,storm,night;uniform vec3 haze;uniform sampler2D tex;
   void main(){
    vec3 d=normalize(dir);float h=max(0.,d.y);
    vec3 sun=normalize(vec3(-.48,.33,-.86));
    float q=max(0.,dot(d,sun));
    vec3 zen=mix(vec3(.038,.121,.21),vec3(.008,.016,.044),night);
    vec3 col=mix(haze*1.05,zen,pow(smoothstep(0.,.85,h),.38));
    vec2 p=d.xz/(h+.13)*vec2(.108,.16)+vec2(time*.00185,-.115);
    float n=texture2D(tex,p).r*.68+texture2D(tex,p*2.37+.3).r*.23+texture2D(tex,p*6.71).r*.09;
    float shade=texture2D(tex,p+sun.xz*.022).r;
    vec3 warm=mix(vec3(1.,.73,.43),vec3(.36,.55,.83),night);
    float light=pow(q,7.);
    vec3 lit=mix(vec3(.65,.71,.75),vec3(.09,.135,.19),night)+warm*light*.54;
    vec3 shadow=mix(vec3(.091,.132,.17),vec3(.014,.031,.058),night);
    vec3 vapour=mix(lit,shadow,smoothstep(.38,.69,n+shade*.19));
    float cover=smoothstep(.43,.61,n+storm*.55)*smoothstep(.008,.07,h);
    col=mix(col,vapour,cover);
    col+=warm*(.27*light+.77*pow(q,92.)+2.7*pow(q,1720.)+8.*smoothstep(.99955,.99968,q))*(1.-cover*.91)*(1.-night*.84);
    col=min(col,vec3(.66))+vec3(.33)*(1.-exp(-max(col-.66,vec3(0.))*3.));gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`,
    }),
  );
  dome.renderOrder = -50;
  scene.add(dome);
  const key = new T.DirectionalLight(
    night ? 0x9fc5f8 : 0xffdfae,
    night ? 0.92 : 3.25,
  );
  key.position.set(-49, 58, -68);
  key.castShadow = true;
  Object.assign(key.shadow.camera, {
    left: -61,
    right: 61,
    bottom: -62,
    top: 62,
    near: 1,
    far: 200,
  });
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.00023;
  key.shadow.normalBias = 0.024;
  key.shadow.radius = 2.4;
  const skyFill = new T.HemisphereLight(
    0xcce3fc,
    0xb5a182,
    night ? 0.54 : 1.52,
  );
  const bounce = new T.DirectionalLight(0xe5edff, 0.48);
  bounce.position.set(30, 9, 14);
  scene.add(key, skyFill, bounce);
  function seaMesh(s, x, z, w, d, y) {
    let ocean = map.sea;
    const water = new T.Mesh(
      new T.PlaneGeometry(w, d, ocean ? 196 : 50, ocean ? 196 : 22),
      new T.ShaderMaterial({
        uniforms: { ...uniforms, sea: { value: ocean ? 1 : 0 } },
        vertexShader: `
    varying vec3 pos;uniform float time,sea;
    void main(){
      vec4 p=modelMatrix*vec4(position,1.);
      float amp=.013+sea*.065;
      p.y+=amp*(sin(p.x*.52+p.z*.73+time*1.17)+.61*sin(p.z*1.14-p.x*.71-time*1.46));
      pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
    }`,
        fragmentShader: `
    varying vec3 pos; uniform float time,sea,night;uniform vec3 haze;uniform sampler2D tex;
    float heightAt(vec2 q){
      vec2 p=vec2(.68,1.45)*q;
      return texture2D(tex,p*.041+time*vec2(.024,-.021)).r*.67+
       texture2D(tex,p*.013-time*vec2(.009,.004)).r+
       texture2D(tex,p*.071+time*vec2(-.009,.013)).g*.085+
       texture2D(tex,p*.14-time*.021).r*.159;
    }
    void main(){
      bool above=cameraPosition.y>60.;
      float l=distance(cameraPosition,pos);
      vec2 p=pos.xz+sin(pos.zx*.98+time*.73)*.13;
      float h=heightAt(p);
      float e=above?.21:clamp(l*.003,.033,.29);
      vec3 n=normalize(vec3(h-heightAt(p+vec2(e,0.)),e*3.65,h-heightAt(p+vec2(0.,e))));
      vec3 v=normalize(cameraPosition-pos);
      vec3 r=reflect(-v,n);
      float fr=pow(1.-max(0.,dot(n,v)),4.);
      vec3 water=mix(vec3(.018,.055,.053),vec3(.008,.068,.092),sea);
      vec3 body=mix(water*.55,water*1.82,smoothstep(.39,1.66,h));
      vec3 refl=mix(haze,vec3(.09,.185,.26),smoothstep(0.,.55,r.y));
      float spec=pow(max(dot(r,normalize(vec3(-.48,.33,-.86))),0.),122.);
      float white=smoothstep(1.23,1.49,h)*sea;
      vec3 col=mix(body,refl,.07+fr*.78)+vec3(.43,.56,.62)*white+vec3(1.,.78,.49)*spec*(above?.08:2.15);
      gl_FragColor=vec4(mix(col*(1.-.65*night),haze,above?0.:smoothstep(52.,215.,l)),1.);
      #include <colorspace_fragment>
    }`,
      }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(x, y, z);
    s.add(water);
    return water;
  }
  return { dome, key, seaMesh, cloud, time: uniforms.time };
}

// Low cost screen-space contact shading, warm highlights, optical falloff and damage response.
export function finishPass(renderer) {
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.UnsignedByteType,
    depthTexture: new T.DepthTexture(1, 1),
    samples: 0,
  });
  const out = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    color: { value: target.texture },
    depth: { value: target.depthTexture },
    stepPx: { value: new T.Vector2() },
    hurt: { value: 0 },
    blast: { value: 0 },
    time: { value: 0 },
  };
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms,
      vertexShader: `varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
 varying vec2 p;uniform sampler2D color;uniform sampler2D depth;uniform vec2 stepPx;uniform float time,hurt,blast;
 float zAt(vec2 v){return .024/(1.-texture2D(depth,v).x*.99994285);}
 void main(){
  vec2 q=p-.5;
  vec3 mid=texture2D(color,p).rgb,blur=vec3(0.);
  float z=zAt(p);
  float shadow=0.;
  for(int i=0;i<8;i++){
   float a=float(i)*2.39996;
   vec2 dir=vec2(sin(a),cos(a))*stepPx;
   float b=zAt(p+dir*(2.+float(i)*1.55));
   float d=(z-b)/(.006+z*.022);
   shadow+=smoothstep(.12,1.1,d)*(1.-smoothstep(2.,5.,d));
   blur+=max(vec3(0.),texture2D(color,p+dir*(2.+float(i)*1.83)).rgb-.52);
  }
  mid=mid*(1.-.049*shadow)+blur*.031;
  float l=dot(mid,vec3(.2126,.7152,.0722));
  vec3 col=mix(vec3(l),mid,.89);
  col=pow(max(col,0.),vec3(1.066));
  col=col*vec3(1.055,1.031,.994)+vec3(.004,.009,.013)*(1.-l);
  float v=dot(q,q);
  col*=1.-smoothstep(.064,.56,v)*.49;
  col+=blast*vec3(.37,.195,.062);
  col=mix(col,vec3(.22,.035,.009),hurt*smoothstep(.008,.4,v));
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(time*22.),vec2(.06711056,.00583715))));
  gl_FragColor=vec4(col+(grain-.5)*.012,1.);
  #include <colorspace_fragment>
 }`,
    }),
  );
  out.add(quad);
  const size = new T.Vector2();
  return {
    render(scene, eye, time, hurt, blast, hands) {
      if (!eye.isPerspectiveCamera) {
        renderer.render(scene, eye);
        return;
      }
      renderer.getDrawingBufferSize(size);
      target.setSize(size.x, size.y);
      uniforms.stepPx.value.set(1 / size.x, 1 / size.y);
      uniforms.time.value = time;
      uniforms.hurt.value = hurt;
      uniforms.blast.value = blast;
      renderer.setRenderTarget(target);
      renderer.render(scene, eye);
      // Resolve the world first. Weapon geometry has its own near depth range, with shared lighting.
      if (hands?.visible) {
        const bg = scene.background,
          oldClear = renderer.autoClear,
          oldMask = eye.layers.mask;
        try {
          renderer.autoClear = false;
          scene.background = null;
          renderer.clearDepth();
          eye.layers.set(1);
          renderer.render(scene, eye);
        } finally {
          eye.layers.mask = oldMask;
          scene.background = bg;
          renderer.autoClear = oldClear;
        }
      }
      renderer.setRenderTarget(null);
      renderer.render(out, camera);
    },
    dispose() {
      target.dispose();
      quad.material.dispose();
      quad.geometry.dispose();
    },
  };
}
