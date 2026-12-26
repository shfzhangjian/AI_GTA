import * as T from 'three';

// Skin swatches and bind-pose proportions in blender/figures.py. The six armatures
// use the same facial loops, with an additional fit applied to the archivist.
const people = {
  chinese: [0xc48f6e, 0.73, 1.012],
  japanese: [0xbd8764, 0.48, 0.959],
  sailor: [0xb97d5c, 0.57, 1.042],
  qing: [0xbf8262, 0.82, 0.985],
  meiji: [0xbc8964, 0.68, 1.026],
  archivist: [0xcc9676, 0, 0.988],
};
const skinLayers = new Map();
let clothTile = null,
  users = 0;
function randomSequence(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Pack thread relief, tight grain, larger dye variation and individual fibres
// in one mipmapped tile. Fine weave fades to the mean thread colour at distance.
function weave() {
  const n = 256,
    data = new Uint8Array(n * n * 4),
    rng = randomSequence(8087),
    mottle = new Float32Array(n * n);
  for (let count = 4; count <= 128; count *= 2) {
    const knots = Float32Array.from(
      { length: count * count },
      () => rng() - 0.5,
    );
    for (let y = 0; y < n; y++) {
      const v = (y * count) / n,
        j = v | 0,
        t = v - j;
      for (let x = 0; x < n; x++) {
        const u = (x * count) / n,
          i = u | 0,
          s = u - i,
          next = (i + 1) % count,
          below = (j + 1) % count;
        const a = knots[j * count + i] * (1 - s) + knots[j * count + next] * s;
        const b =
          knots[below * count + i] * (1 - s) + knots[below * count + next] * s;
        mottle[y * n + x] += ((1 - t) * a + t * b) * (count < 16 ? 0.28 : 0.17);
      }
    }
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const index = y * n + x,
        k = index * 4;
      const thread = (x + y) & 4,
        warp = Math.sin((thread ? x : y) * Math.PI * 0.5);
      const fleck = rng() - 0.5;
      data[k] = Math.floor(127 + warp * 69 + fleck * 84);
      data[k + 1] = Math.floor(127 + fleck * 250);
      data[k + 2] = Math.round(
        255 * T.MathUtils.clamp(0.5 + mottle[index], 0, 1),
      );
      data[k + 3] = Math.floor(
        125 +
          Math.cos(x * Math.PI * 0.25 + mottle[index] * 4) * 67 +
          fleck * 89,
      );
    }
  const texture = new T.DataTexture(data, n, n);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

// Face-local albedo projection. In this canvas one unit is one millimetre.
// The origin is on the face centreline at a height of 1.60 m in bind space.
function complexion(key) {
  const node = document.createElement('canvas'),
    n = 512;
  node.width = node.height = n;
  const g = node.getContext('2d'),
    r = randomSequence(174320 + Object.keys(people).indexOf(key) * 421);
  const facialHair = people[key][1],
    civil = key === 'archivist';
  g.fillStyle = '#cccccc';
  g.fillRect(0, 0, n, n);
  g.setTransform(n / 200, 0, 0, n / 200, n / 2, n * 0.38);
  const oval = (x, y, w, h, tone, opacity, angle = 0) => {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(w, h);
    const gradient = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, tone);
    gradient.addColorStop(1, tone + '00');
    g.fillStyle = gradient;
    g.globalAlpha = opacity;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  };
  const stroke = (a, b, c, color, opacity, width) => {
    g.globalAlpha = opacity;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(...a);
    g.quadraticCurveTo(...b, ...c);
    g.stroke();
    g.globalAlpha = 1;
  };
  // Shading under the brim, along the jaw and around the bridge.
  oval(0, -41, 107, 36, '#514c52', civil ? 0.14 : 0.7);
  oval(0, 91, 49, 23, '#ffffff', 0.41);
  oval(0, 113, 70, 19, '#393036', 0.64);
  oval(0, 47, 21, 11, '#3b2b29', 0.65);
  oval(0, 62, 37, 8, '#552426', 0.48);
  oval(0, 70, 27, 8, '#de9282', 0.45);
  oval(0, 76, 23, 6, '#594341', 0.53);
  oval(0, 28, 9, 26, '#fff9eb', 0.53);
  oval(0, 33, 17, 11, '#f18e75', 0.42);
  oval(0, 15, 4, 20, '#ffffff', 0.52);
  for (let side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    oval(74, 21, 18, 48, '#7b625c', 0.39);
    oval(34, -5, 34, 22, '#47372f', 0.73);
    oval(35, -15, 28, 9, '#4b3023', 0.6, -0.07);
    oval(33, 8, 24, 10, '#794845', 0.58, -0.075);
    oval(46, 24, 29, 23, '#ef8678', civil ? 0.59 : 0.36);
    oval(42, 18, 24, 10, '#ffe5d9', 0.44, -0.32);
    oval(52, 51, 19, 38, '#7d5b4e', 0.31, 0.31);
    oval(12, 16, 7, 28, '#5b433b', 0.34, -0.12);
    oval(16, 40, 8, 8, '#9a4933', 0.35);
    oval(8, 43, 9, 4, '#211615', 0.41);
    oval(3, 53, 3, 7, '#fff2db', 0.49, 0.13);
    oval(23, 66, 4, 5, '#49201e', 0.6);
    stroke([15, 0], [27, -15], [52, -6], '#38201c', 0.66, 1.14);
    stroke([18, 0], [32, 12], [49, -2], '#472a21', 0.82, 1.52);
    stroke([17, 2], [34, 13], [50, 0], '#f7dbc6', 0.66, 0.89);
    stroke([21, 9], [39, 14], [50, 5], '#54473b', 0.36, 0.7);
    stroke([17, 42], [30, 54], [29, 66], '#69473b', civil ? 0.22 : 0.47, 0.92);
    for (let i = 0; i < 4; i++)
      stroke(
        [48, 1],
        [54, 1 + i],
        [57 + 6 * r(), -2 + i * 3],
        '#775852',
        0.28,
        0.43,
      );
    for (let i = 0; i < 67; i++) {
      let t = r(),
        x = 12 + t * 43,
        y = -13 - 6 * Math.sin(t * 2.23) + r() * 3;
      stroke(
        [x, y],
        [x + 3, y - 1],
        [x + 6 * r(), y - 3 * r()],
        '#1f1a16',
        0.23 + r() * 0.43,
        0.14 + r() * 0.43,
      );
    }
    if (facialHair) {
      oval(44, 81, 29, 46, '#484449', facialHair * 0.78, 0.5);
      oval(11, 56, 18, 8, '#463b36', facialHair * 0.44);
      for (let i = 0; i < 1800; i++) {
        let x = 69 * r(),
          y = 44 + r() * 63;
        if (y < 76 && x < 27 && (y > 61 || y < 51 || x < 4)) continue;
        if (x < 30 && y < 76 && r() > 0.53) continue;
        if (x > 26 && y < 82 - x * 0.55 + r() * 12) continue;
        stroke(
          [x, y],
          [x + 0.18, y + 0.28],
          [x + r() * 0.7, y + 0.45 + r() * 0.68],
          '#282425',
          facialHair * (0.21 + r() * 0.37),
          0.19 + r() * 0.32,
        );
      }
    }
    for (let i = 0; i < 95; i++) {
      const x = 19 + 49 * r(),
        y = 12 + 46 * r();
      oval(x, y, 0.4 + 0.85 * r(), 0.45 + r(), '#5c3228', 0.07 + r() * 0.27);
    }
    g.restore();
  }
  const pixels = g.getImageData(0, 0, n, n);
  for (let i = 0; i < n * n; i++) {
    const grain = (r() - 0.5) * 24;
    for (let c = 0; c < 3; c++) pixels.data[i * 4 + c] += grain;
  }
  g.putImageData(pixels, 0, 0);
  const t = new T.CanvasTexture(node);
  t.anisotropy = 2;
  return t;
}

const shared = `
uniform vec4 uCut;
uniform vec4 uStyle;
uniform vec3 uSkin;
varying vec3 vRest;
varying vec4 vFabric;
`;

const vertexDetail = `
vec3 pBind=position;
if(uCut.x>.5){
 pBind.y/=.935;
 pBind.x/=(pBind.y>1.475?.94:.82);
 pBind.z/=.91;
 if(pBind.y>1.49 && pBind.y<1.564)pBind.x/=.80+.20*(pBind.y-1.49)/.074;
}
vRest=pBind;
vec3 dye=color.rgb;
float skinPaint=(1.-smoothstep(.04,.12,distance(dye.gb/max(.001,dye.r),uSkin.gb/uSkin.r))) *step(.24,dye.r);
float brassPaint=step(.36,dye.r)*step(2.45,dye.g/max(.001,dye.b))*step(.235,dye.g);
if(pBind.y>1.632 && (uStyle.y>.5 || (uStyle.z>.5 && (pBind.y<1.684 || pBind.y>1.72))))brassPaint=0.;
float leatherPaint=step(.018,dye.r)*step(1.78*dye.g,dye.r)*step(.54*dye.b,dye.g)*(1.-skinPaint)*(1.-brassPaint);
float helmet=uCut.y*step(1.609,pBind.y)*(1.-brassPaint)*step(.063,dye.r)*step(dye.r,.133);
vFabric=vec4(skinPaint,brassPaint,leatherPaint,helmet);

// Shallow cheek volume and a less abrupt transition between the nose bridge
// and forehead. Everything is evaluated before the original skinning step.
if(pBind.y>1.485 && abs(pBind.x)<.105){
 float lowJaw=(1.-smoothstep(1.497,1.57,pBind.y));
 transformed.x*=1.+lowJaw*(uCut.w-1.);
 vec2 cheek=(vec2(abs(pBind.x),pBind.y)-vec2(.045,1.575))/vec2(.028,.018);
 transformed.z+=.0019*exp(-dot(cheek,cheek))*skinPaint*smoothstep(.067,.093,pBind.z);
 if(abs(pBind.x)<.012 && pBind.z>.104 && pBind.y>1.61 && pBind.y<1.619)
   transformed.z-=.0064*skinPaint;
 // The rigid brow strip follows the curvature of the forehead.
 if(dye.r<.031 && pBind.z>.093 && pBind.y>1.612 && pBind.y<1.626){
   transformed.y-=.0009*cos(146.*pBind.x);
   transformed.z-=.00086;
 }
}
`;

const fragmentDetail = `
uniform sampler2D uThreads;
uniform sampler2D uComplexion;
float seam(float dist,float along){
  float rise=1.-smoothstep(.00042,.0015,abs(dist));
  float stitch=step(.28,fract(along*276.))*rise;
  return (stitch*.46-.13*rise-.12*(1.-smoothstep(.0004,.0018,abs(dist-.0015))));
}
`;
const finishDye = `
vec3 pRest=vRest;
float sx=abs(pRest.x),sy=pRest.y,sz=pRest.z;
float skin=vFabric.x,brass=vFabric.y,leather=vFabric.z,helmet=vFabric.w;
float face=smoothstep(1.465,1.52,sy)*(1.-smoothstep(1.66,1.71,sy))*(1.-smoothstep(.081,.1,sx))*smoothstep(.045,.095,sz);
float headHair=step(1.5,sy)*step(diffuseColor.r,.027)*(1.-step(1.63,sy)*uCut.y);
float cloth=1.-clamp(skin+brass+leather+helmet+headHair,0.,1.);
vec2 loom=pRest.xy+pRest.z*vec2(.73,-.41);
vec4 thread=texture2D(uThreads,loom*6.)-.5;
vec4 wear=texture2D(uThreads,(pRest.yz+pRest.x*vec2(.33,-.81))*1.82)-.5;
vec4 knot=texture2D(uThreads,pRest.xy*1.2+pRest.z*.71)-.5;
float width=max(.00005,length(fwidth(pRest)));
float closeUp=1.-smoothstep(.0011,.0043,width);
float fineStitch=0.;
if(closeUp>0. && sy>.32){
 if(sy>.81 && sy<1.45 && sz>.092 && sx<.18 && uCut.x<.5 && uStyle.w<.5){
   fineStitch+=seam(sx-.009,sy);
   if(uStyle.x>.5 && abs(sy-1.233)<.053 && abs(sx-.081)<.051){
     vec2 edge=vec2(.048,.05)-abs(vec2(sx-.081,sy-1.233));
     fineStitch+=seam(min(edge.x,edge.y),sx+sy);
     fineStitch+=seam(sy-1.256,sx);
   }
 }
 if(sy>1.63 && sx<.11)fineStitch+=seam(sy-1.674,sx+sz);
 if(sy<.8 && sy>.39 && sx>.125)fineStitch+=seam(sz-.012,sy);
 fineStitch+=seam(sy-.833,sx+sz)+seam(sy-1.447,sx+sz);
}
float mudZone=clamp(1.-smoothstep(.11,.56,sy)+.38*exp(-pow(abs(sy-.49)*18.,2.))+.14,.0,1.);
float mud=clamp(.14+wear.b*.57+knot.b*.48,0.,.47)*mudZone*(1.-uCut.x*.8);
float grain=thread.r*.26+thread.g*.12+thread.b*.3+wear.b*.49;
float wave=sin(sy*189.+sin(sx*51.+sz*16.)*2.2+2.*wear.b);
float folds=(wave*.052+sin(sy*272.+sx*14.)*.022)*smoothstep(.003,.015,sz+.15);
diffuseColor.rgb*=1.+cloth*(grain+folds+fineStitch*closeUp-.062);
diffuseColor.rgb*=1.+leather*(wear.b*.57+thread.g*.38+thread.a*.15);
diffuseColor.rgb*=1.+helmet*(thread.g*.4+thread.b*.34+wear.b*.42);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.096,.056),mud*(cloth+leather*.8));
diffuseColor.rgb*=1.+headHair*(thread.a*.56+thread.b*.34);
// Seam occlusion is measured in the original garment, not world space.
if(sy>1.15 && sy<1.49 && sx<.203 && sz>.085){
   float pocket=smoothstep(1.228,1.252,sy)*(1.-smoothstep(1.252,1.256,sy))*
       (1.-smoothstep(.047,.062,abs(sx-.081)))*uStyle.x;
   float lapel=(1.-smoothstep(.0,.032,sx))*(1.-uStyle.w);
   float strap=(1.-smoothstep(.012,.037,abs(sx-.127)))*(uStyle.x+uStyle.z);
   float collar=smoothstep(1.37,1.414,sy)*(1.-smoothstep(1.414,1.423,sy));
   diffuseColor.rgb*=1.-cloth*(pocket*.39+lapel*.2+strap*.28+collar*.26);
   if(uStyle.x+uStyle.z>.5 && sx>.08 && sx<.16 && sy<1.385){
      diffuseColor.rgb*=1.+leather*seam(abs(sx-.127)-.012,sy)*closeUp*1.61;
   }
}
if(sy>1.632 && uStyle.y>.5 && diffuseColor.r>diffuseColor.b){
 float braid=sin(1380.*sy+sin(sz*86.)+pRest.x*80.);
 diffuseColor.rgb*=1.+(.18*braid+.37*thread.a)*closeUp;
}
float eye=0.;
vec3 glow=vec3(0.);
if(skin>.01){
 vec2 skinUV=vec2(.5+pRest.x*5.,.62+(sy-1.6)*5.);
 vec3 skinLight=texture2D(uComplexion,skinUV).rgb*1.25;
 float jaw=1.-smoothstep(1.5,1.521,sy);
 skinLight=mix(vec3(1.),skinLight,face);
 skinLight*=1.+.091*thread.g+.092*thread.b+.15*wear.b;
 if(sy>1.42)skinLight*=1.-.36*jaw;
 // Cool at the temples, warmer at ears, chin and cheeks.
 if(sy>1.541 && sy<1.615 && sx>.076 && sz<.062){
   vec2 ear=(pRest.yz-vec2(1.581,.023))/vec2(.017,.013);
   skinLight*=mix(vec3(1.),vec3(.72,.47,.38),exp(-dot(ear,ear)));
 }
 if(face>0. && sy>1.58){
   skinLight*=1.-.13*smoothstep(1.591,1.628,sy)*face*(1.-uCut.x);
 }
 diffuseColor.rgb*=mix(vec3(1.),skinLight*vec3(1.01,.975,.964),skin);
 glow+=skin*vec3(.017,.005,.003)*skinLight;
}
if(face>.01 && abs(sy-1.602)<.007 && sx>.014 && sx<.049){
  vec2 xy=(vec2(sx,sy)-vec2(.031,1.602))*1000.;
  float rad=length(xy);
  float iris=1.-smoothstep(4.31,5.09,rad);
  float pupil=1.-smoothstep(2.24,2.79,rad);
  float irisPlane=step(.082+uCut.z,sz);
  float streak=sin(atan(xy.y,xy.x)*35.)*.14;
  float ring=1.-smoothstep(3.41,4.51,rad);
  float visible=iris*irisPlane;
  vec3 irisColor=mix(vec3(.014,.008,.006),vec3(.09,.041,.014)*(1.+streak),ring);
  irisColor=mix(irisColor,vec3(.004,.003,.002),pupil);
  float flash=1.-smoothstep(.31,.88,length(xy-vec2(-1.27*sign(pRest.x),1.91)));
  glow+=vec3(.815,.84,.86)*flash*visible*closeUp;
  eye=visible;
  diffuseColor.rgb=mix(diffuseColor.rgb,irisColor,visible);
}
diffuseColor.rgb=max(vec3(.001),diffuseColor.rgb);
`;

const finishSurface = `
float glossiness=clamp(roughnessFactor+.059*cloth-.191*leather-.113*helmet-.38*brass-.18*skin-.39*eye+.09*thread.g,.21,.99);
roughnessFactor=glossiness;
metalnessFactor=max(metalnessFactor,brass*.54+helmet*.24);
totalEmissiveRadiance+=glow;
`;

const relief = `
// Project thread relief into the local tangent plane without adding UVs to
// shared meshes. Mip filtering and fading keep distant soldiers stable.
float fibreHeight=thread.r*.39+thread.a*.14+thread.g*.26+wear.b*.19;
vec3 fibreGradient=vec3(dFdx(fibreHeight),dFdy(fibreHeight),0.);
normal=normalize(normal+fibreGradient*(cloth*.59+leather*.47+helmet*.39+skin*.17)*closeUp);
`;

function surface(material, key, skinTexture) {
  const m = material.clone(),
    [tone, , jaw] = people[key];
  m.vertexColors = true;
  m.name = key + '_woven';
  m.customProgramCacheKey = () => 'chaoxi-costume-v1';
  m.onBeforeCompile = (program) => {
    program.uniforms.uThreads = { value: clothTile };
    program.uniforms.uComplexion = { value: skinTexture };
    program.uniforms.uSkin = { value: new T.Color(tone) };
    program.uniforms.uStyle = {
      value: new T.Vector4(
        key === 'chinese' || key === 'japanese' ? 1 : 0,
        key === 'sailor' ? 1 : 0,
        key === 'meiji' ? 1 : 0,
        key === 'qing' ? 1 : 0,
      ),
    };
    program.uniforms.uCut = {
      value: new T.Vector4(
        key === 'archivist' ? 1 : 0,
        key === 'japanese' ? 1 : 0,
        key === 'japanese' ? 0.03 : 0.026,
        jaw,
      ),
    };
    program.vertexShader =
      shared +
      program.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n' + vertexDetail,
      );
    program.fragmentShader = program.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\n' + shared + fragmentDetail,
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' + finishDye,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        '#include <metalnessmap_fragment>\n' + finishSurface,
      )
      .replace(
        '#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\n' + relief,
      );
  };
  return m;
}

// Geometry and bone ownership stay with the caller. Only the material and
// shared textile/complexion maps are managed here, including in the gallery.
export function dress(m, key) {
  const parts = [];
  if (!Object.hasOwn(people, key)) return () => {};
  m.traverse((node) => {
    if (
      !node.isSkinnedMesh ||
      !node.geometry?.attributes?.color ||
      !node.material?.isMeshStandardMaterial
    )
      return;
    if (!clothTile) clothTile = weave();
    if (!skinLayers.has(key))
      skinLayers.set(key, { texture: complexion(key), users: 0 });
    const layer = skinLayers.get(key),
      original = node.material;
    const replacement = surface(original, key, layer.texture);
    node.material = replacement;
    parts.push({ node, original, replacement, layer });
    layer.users++;
    users++;
  });
  return () => {
    for (const { node, original, replacement, layer } of parts) {
      if (node.material === replacement) node.material = original;
      replacement.dispose();
      if (--layer.users === 0) {
        layer.texture.dispose();
        skinLayers.delete(key);
      }
      if (--users === 0) {
        clothTile.dispose();
        clothTile = null;
      }
    }
    parts.length = 0;
  };
}
