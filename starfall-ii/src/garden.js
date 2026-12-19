// The map meshes, materials and all animated pieces are part of the Blender files.
// One clock per battlefield drives winds, cloud shadows and the two shrines.
import { AdditiveBlending, Frustum, Matrix4 } from 'three'

const common = `
uniform float gardenTime, gardenFollow, gardenMotion;
uniform vec3 gardenHero;
uniform vec2 guardians;
uniform vec4 shrines;
varying vec3 gardenPos;
varying float gardenAlpha;
`
const surface = `
float brushHash(vec2 p){
  vec3 k=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  k+=dot(k,k.yzx+33.33);
  return fract((k.x+k.y)*k.z);
}
float bruise(vec2 p){
  vec2 cell=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(brushHash(cell),brushHash(cell+vec2(1.,0.)),f.x),
             mix(brushHash(cell+vec2(0.,1.)),brushHash(cell+vec2(1)),f.x),f.y);
}
float cloud(vec2 p) {
  vec2 wind=vec2(gardenTime*.047,gardenTime*.021);
  float a=bruise(p*.121-wind);
  float b=bruise(p*.313-wind*2.);
  return smoothstep(.19,.77,.72*a+.28*b);
}
float pulse(float x,float d){ return 1.-smoothstep(.0,d,abs(x)); }
float salt(vec2 v,float scale,float size) {
  vec2 a=v*scale;
  float n=brushHash(floor(a));
  vec2 f=fract(a)-.5;
  f.y+=f.x*(n-.5);
  return (1.-smoothstep(size*.42,size,abs(f.x)+2.*abs(f.y)))*(n-.44);
}
`
const sunlight = `
  vec2 field=gardenPos.xz;
  float sky=cloud(field);
  vec3 shade=mix(vec3(.51,.59,.77),vec3(1.105,1.04,.965),sky);
  diffuseColor.rgb*=shade;
  // Shafts of sun travel diagonally with the moving cloud bank.
  float ss=dot(field,vec2(.51,.68))-.43*gardenTime;
  float streak=smoothstep(.83,1.,sin(ss*.73+.21*sin(2.*ss)))*sky;
  diffuseColor.rgb+=vec3(.034,.021,.006)*streak;
`
const stone = `
  float sand=bruise(field*3.2+gardenPos.y*.18);
  diffuseColor.rgb*=.95+.093*sand;
  vec2 g=field*vec2(.91,1.03);
  float glimmer=pow(.5+.5*cos(g.x*1.13+g.y*.95-gardenTime*1.56),14.);
  float gilt=smoothstep(.035,.22,diffuseColor.r-diffuseColor.b)*smoothstep(.18,.55,diffuseColor.r);
  diffuseColor.rgb+=gilt*vec3(.37,.21,.037)*glimmer;
`
const ground = `
  vec2 f=(mat2(.81,.59,-.59,.81)*field);
  float seed=salt(f,5.0,.51)*.78 + salt(field,7.8,.48)*.41;
  diffuseColor.rgb*=1.+seed*.44;
  diffuseColor.rgb+=vec3(.010,.021,.001)*smoothstep(.71,.86,bruise(field*9.));
`
const river = `
  vec2 p=mat2(.7071,-.7071,.7071,.7071)*field;
  float t=gardenTime;
  vec2 k=p-vec2(.42*t,0.);
  // Distorted, overlapping caustics below the surface.
  vec2 w=k*vec2(2.12,3.1);
  w+=.83*vec2(sin(w.y+t*.49),cos(w.x-t*.47));
  float q=sin(w.x+t*.64)*cos(w.y-.54*t);
  float g=cos(w.x*.73+w.y*.91-.61*t)*sin(w.y*1.16+t*.78);
  float strands=pow(max(0.,1.-abs(q+g*.78)),6.);
  float ripple=sin(7.1*k.y+sin(4.2*k.x)-1.7*t);
  float sunGlint=smoothstep(.898,.989,ripple*sin(k.y*2.2+k.x*.86+t));
  float waterline=.68*sin(p.x*.27)*sin(p.x*.069)+.49*sin(p.x*.42);
  float widths=3.65+.45*sin(.31*p.x)+.31*cos(.87*p.x)+.21*cos(1.24*p.x);
  widths+=1.22*exp(-pow(abs((abs(p.x)-18.385)/3.9),2.));
  float depth=widths-abs(p.y-waterline);
  float foam=pulse(depth-.19-.083*ripple,.091)*smoothstep(.37,.69,bruise(k*2.1));
  float wash=1.-smoothstep(.19,.97,depth+.2*g);
  float d=length(gardenHero.xz-field);
  float wake=0.;
  if(gardenFollow>.5 && d<2.8) {
    float wave=.5+.5*cos(13.04*d-5.8*t+.22*ripple);
    wake=pow(wave,7.)*(1.-smoothstep(.6,2.6,d))*smoothstep(.4,.67,d)*(.31+.69*gardenMotion);
  }
  diffuseColor.rgb*=1.+.081*q+.058*g;
  diffuseColor.rgb+=vec3(.033,.086,.066)*strands+vec3(.31,.39,.37)*sunGlint;
  diffuseColor.rgb+=vec3(.42,.56,.47)*(foam+wake*.67)+vec3(.055,.074,.063)*wash;
`
const canopyLight = `
  // Overlapping brush marks, irregular in shape, with yellow-green lit edges.
  vec2 atlas=gardenPos.xz+vec2(.39,-.61)*gardenPos.y;
  float tufts=bruise(atlas*3.41);
  float leaves=bruise(atlas*9.76);
  float spots=salt(atlas,4.93,.52)+salt(atlas.yx,6.9,.38);
  float volume=.18+tufts*.6+leaves*.2;
  float paintBand=smoothstep(.46,.53,volume);
  float glint=smoothstep(.64,.77,volume+spots*.12)*(.5+.5*sky);
  diffuseColor.rgb*=.704+paintBand*.25+leaves*.32+.52*spots;
  diffuseColor.rgb+=glint*vec3(.153,.122,.04);
`
const foliage = `
  float gust=sin(gardenTime*1.44+gardenPos.x*.72+gardenPos.z*.153);
  gust+=.39*sin(gardenTime*2.82+gardenPos.z*1.66);
  float h=max(0.,gardenPos.y+.14);
  float amp=min(.19,h*.114/(.82+h*.46));
  transformed+=vec3(gust,-.15*gust,gust*.26)*amp/gardenScale;
`
const petal = `
  float seed=dot(color.rgb,vec3(19.4,53.7,31.6));
  float u=fract(seed+gardenTime*(.127+.037*fract(seed*.731)));
  float sw=seed+gardenTime*1.79;
  vec3 drift=vec3(.43*sin(sw)+1.86*u,(.50-u)*3.46+.14*sin(sw*.77),.39*cos(sw*.74)+.25*u);
  transformed+=drift/gardenScale;
  gardenAlpha=smoothstep(.0,.13,u)*(1.-smoothstep(.78,1.,u));
`
const firefly = `
  float seed=dot(color.rgb,vec3(41.2,21.7,19.8));
  float t=seed+gardenTime*(.73+fract(seed*.115));
  transformed+=vec3(.4*sin(t),.31*cos(t*1.72),.56*sin(t*.92))/gardenScale;
  gardenAlpha=.24+.76*pow(.5+.5*sin(t*2.4),3.);
`
const cinders = `
  float seed=dot(color.rgb,vec3(19.1,57.2,66.5));
  float u=fract(gardenTime*(.28+.18*fract(seed))+seed*.11);
  float a=seed+gardenTime*3.;
  transformed+=vec3(.16*cos(a),3.5*u-1.6,.23*sin(.56*a))/gardenScale;
  gardenAlpha=sin(u*3.14159)*(gardenPos.x<.0?guardians.x:guardians.y);
`
// Thin out only the part of a canopy between the hero and the camera.
// Screen-door coverage keeps opaque depth ordering without a second pass.
const canopy = `
  if (gardenPos.y>.42&&gardenFollow>.5) {
    vec3 h=-(viewMatrix*vec4(gardenHero,1.)).xyz;
    if (vViewPosition.z<h.z) {
      vec2 offset=vViewPosition.xy*(h.z/max(.1,vViewPosition.z))-h.xy;
      float k=1.-smoothstep(.89,1.72,length(offset*vec2(1.,.83)));
      float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if (dither<.93*k) discard;
    }
  }
`
const fish = (sign) => `
  vec2 axis=vec2(.7071)*${sign}.;
  float cycle=dot(gardenPos.xz,axis)*.19;
  float side=.14*sin(dot(axis,gardenPos.xz)*3.6-gardenTime*4.7);
  vec2 swim=axis*(1.41*sin(gardenTime*.62+cycle))+vec2(-axis.y,axis.x)*(.42*sin(gardenTime*1.29+cycle)+side);
  transformed.xz+=swim/gardenScale;
`
const energy = (active) => `
  vec2 k=gardenPos.xz-(gardenPos.x<0.?vec2(-13.):vec2(13.));
  float ring=.5+.5*sin(atan(k.y,k.x)*6.-gardenTime*2.+gardenPos.y*2.);
  totalEmissiveRadiance*=.03+(${active})*(.24+ring*.86);
  diffuseColor.rgb*=.09+.91*(${active});
`
const glow = `
  // Black vertices at the boundary of each halo have no additive contribution.
  float power=.75+.12*sin(gardenTime*3.61+gardenPos.x*.31)+.08*sin(gardenTime*6.4+gardenPos.z);
  if(length(gardenPos.xz+vec2(13.))<6.4) power*=guardians.x;
  if(length(gardenPos.xz-vec2(13.))<6.4) power*=guardians.y;
  totalEmissiveRadiance=diffuseColor.rgb*power;
  diffuseColor.rgb*=.15;
`
const winterLight = `
  vec2 field=gardenPos.xz;
  float nightCloud=cloud(field);
  float stripe=dot(field,vec2(.64,.47))+gardenTime*.35;
  float aurora=.5+.5*sin(stripe+.44*sin(stripe*2.12));
  diffuseColor.rgb*=mix(vec3(.65,.71,.95),vec3(1.07,1.05,1.),nightCloud);
  diffuseColor.rgb+=vec3(.0,.012,.018)*aurora;
`
const frostedStone = `
  vec2 ic=mat2(.707,-.707,.707,.707)*field;
  float cracks=bruise(ic*vec2(1.7,1.01)+.43*bruise(field*3.6));
  float band=pulse(cracks-.47,.027);
  float fleck=salt(ic,8.3,.29);
  float sunline=fract(.22*ic.x+.113*ic.y+.18*gardenTime);
  float sweep=smoothstep(.68,.98,cos(ic.x*.418+.046*ic.y-.69*gardenTime));
  float frost=smoothstep(3.,9.,abs(ic.x));
  float gold=smoothstep(.018,.211,diffuseColor.r-diffuseColor.b);
  diffuseColor.rgb+=vec3(.012,.022,.039)*(band+fleck)*(1.+frost);
  diffuseColor.rgb+=vec3(.039,.095,.117)*sweep*band;
  diffuseColor.rgb+=vec3(.31,.21,.084)*gold*pow(sunline,9.);
  // Blue ripples through the ice at the current player.
  if(gardenFollow>.5){
    float r=length(field-gardenHero.xz);
    if(r<3.1){
      float l=.5+.5*cos(5.9*r-3.2*gardenTime);
      float t=(1.-smoothstep(.4,3.,r))*(.56+.44*gardenMotion);
      diffuseColor.rgb+=t*vec3(.04,.14,.21)*(pow(l,6.)*.20+band*.87);
    }
  }
`
const shrineAt = `
  bool leftSide=gardenPos.x<0.;
  bool outside=abs(gardenPos.x)>15.;
  vec2 pedestal=outside?vec2(-21.,31.):vec2(-10.,0.);
  pedestal*=leftSide?1.:-1.;
  float isLive=outside?(leftSide?shrines.z:shrines.w):(leftSide?shrines.x:shrines.y);
`
const arcticVert = {
  Calendar: `
    float a=gardenTime*.067;
    vec2 offset=mat2(cos(a),-sin(a),sin(a),cos(a))*gardenPos.xz;
    transformed.xz+=(offset-gardenPos.xz)/gardenScale;
  `,
  Reliquary:
    shrineAt +
    `
    float a=gardenTime*1.67;
    vec2 v=gardenPos.xz-pedestal;
    vec2 moved=mat2(cos(a),-sin(a),sin(a),cos(a))*v;
    transformed.xz+=(moved-v)/gardenScale;
    transformed.y+=(.204+.14*sin(gardenTime*3.+pedestal.x)-6.*(1.-isLive))/gardenScale;
  `,
  Snow: `
    float seed=dot(color.rgb,vec3(51.45,18.14,15.1));
    float t=fract(gardenTime*(.104+.137*fract(seed*.76))+seed*.317);
    float flutter=seed+gardenTime*.97;
    vec2 drift=vec2(3.71*t+.61*cos(flutter),2.3*t+.47*sin(1.43*flutter));
    transformed+=vec3(drift.x,(.43-t)*8.2,drift.y)/gardenScale;
    gardenAlpha=smoothstep(.0,.11,t)*(1.-smoothstep(.83,1.,t))*.81;
  `,
  Dust: firefly,
  Pennant: `
    float a=clamp(1.-gardenPos.y*.417,.0,1.);
    float sw=sin(gardenTime*3.02+gardenPos.y*3.87+gardenPos.z*1.12);
    transformed+=vec3(a*(.34+.29*sw),a*.13*sw,a*(.32+.34*sw))/gardenScale;
  `,
}
const arcticFrag = {
  Stone: winterLight + frostedStone,
  Pennant: winterLight,
  Calendar: `
    float a=atan(gardenPos.x,gardenPos.z);
    totalEmissiveRadiance+=diffuseColor.rgb*(.29+.28*sin(7.*a+gardenTime*1.67));
  `,
  Aurora: `
    vec2 field=gardenPos.xz;
    vec2 v=mat2(.707,.707,-.707,.707)*field;
    float t=gardenTime*.39;
    float skyBand=v.y*.29+sin(v.x*.23+t+.6*sin(.33*v.x-t*.6));
    float wisps=bruise(vec2(.64*v.x-.58*t,v.y*.078+t*.064));
    float aur=pow(.5+.5*sin(skyBand),3.1)*wisps;
    diffuseColor.rgb*=vec3(.36,.47,.69);
    totalEmissiveRadiance*=.54;
    totalEmissiveRadiance+=aur*mix(vec3(.049,.37,.33),vec3(.186,.033,.36),.5+.5*cos(t+.16*v.x));
    totalEmissiveRadiance+=vec3(.021,.066,.087)*pulse(fract(.31*skyBand)-.5,.049);
  `,
  Ice:
    winterLight +
    `
    float e=sin(dot(field,vec2(.49,.81))+1.43*gardenPos.y-gardenTime*.99);
    float caustic=pow(max(.0,e),14.);
    float rim=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),1.7);
    totalEmissiveRadiance+=vec3(.11,.34,.51)*(.53*caustic+.89*rim);
  `,
  Corona:
    shrineAt +
    `
    float f=.76+.139*sin(gardenTime*2.836+gardenPos.x*.09);
    if(length(gardenPos.xz-pedestal)<1.57)f*=isLive;
    totalEmissiveRadiance=diffuseColor.rgb*f;
    diffuseColor.rgb*=.01;
  `,
  Lattice: `
    float k=.5+.5*cos(.49*gardenPos.x-.53*gardenPos.z-1.8*gardenTime);
    totalEmissiveRadiance*=.45+.88*k;
  `,
  Runes: `
    float k=.5+.5*cos(.49*gardenPos.x-.53*gardenPos.z-1.8*gardenTime);
    totalEmissiveRadiance*=.56+.75*k;
  `,
  Reliquary:
    shrineAt +
    `
    if(isLive<.5)discard;
    float k=.75+.21*sin(gardenTime*4.3);
    totalEmissiveRadiance+=k*diffuseColor.rgb;
  `,
  Restore:
    shrineAt +
    `
    diffuseColor.rgb=mix(vec3(.07,.18,.19),diffuseColor.rgb,isLive);
    totalEmissiveRadiance*=isLive;
  `,
  Snow: `
    totalEmissiveRadiance+=diffuseColor.rgb*.61;
  `,
  Dust: `
    totalEmissiveRadiance+=diffuseColor.rgb*.67;
  `,
}

// GLB batches are static, so their world bounds only need to be calculated once.
// Thin, wide batches like the bridge deck benefit particularly from box tests.
// Every bound includes extra margin for its largest shader displacement.
function viewFilter(scene) {
  const frustum = new Frustum()
  const clip = new Matrix4()
  const batches = []
  const drift = {
    Snow: 7,
    Petals: 3.4,
    KoiRed: 2.6,
    KoiWhite: 2.6,
    Cinders: 2.7,
    Dust: 1.55,
    Firefly: 1.5,
    Pennant: 1.7,
    Reliquary: 1.9,
    Calendar: 1.2,
  }
  scene.updateWorldMatrix(true, true)
  scene.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.visible) return
    const geometry = mesh.geometry
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    const kind = mesh.material.name.replace(/^(Garden|Frost)_/, '')
    const bounds = geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
    bounds.expandByScalar(drift[kind] ?? 0.9)
    // Preserve the custom animation padding, including when rendering with
    // Three's built-in sphere test before the first call with a game camera.
    if (drift[kind] && !['Reliquary', 'Calendar'].includes(kind)) {
      if (!geometry.boundingSphere) geometry.computeBoundingSphere()
      geometry.boundingSphere.radius += drift[kind] / Math.max(0.0001, mesh.matrixWorld.getMaxScaleOnAxis())
    }
    batches.push({ mesh, bounds })
  })
  return (camera) => {
    if (camera) {
      clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      frustum.setFromProjectionMatrix(clip)
    }
    for (const { mesh, bounds } of batches) {
      // Shadow casters may contribute outside the view, even behind the camera.
      mesh.visible = !camera || mesh.castShadow || frustum.intersectsBox(bounds)
    }
  }
}

// The public callbacks take elapsed match seconds, current hero, active
// objectives and optionally a camera whose world matrix has been updated.
function animateMap(scene, winter) {
  const updateBatches = viewFilter(scene)
  const clock = { value: 0 },
    focus = { value: [0, 1.18, 0] },
    follow = { value: 0 },
    motion = { value: 0 },
    guardians = { value: [1, 1] },
    shrines = { value: [1, 1, 1, 1] },
    seen = new Set()
  let lamp
  const animations = {
    Petals: petal,
    Firefly: firefly,
    Cinders: cinders,
    KoiRed: fish(1),
    KoiWhite: fish(-1),
    Tree: foliage,
    Bloom: foliage,
    Grass: foliage,
    ...arcticVert,
  }
  const effects = {
    Ground: sunlight + ground,
    Stone: sunlight + stone,
    Tree: sunlight + canopyLight,
    Bloom: sunlight + canopyLight,
    Grass: sunlight,
    Roof: sunlight,
    River: sunlight + river,
    KoiRed: 'diffuseColor.rgb*=vec3(.62,.83,.95);',
    KoiWhite: 'diffuseColor.rgb*=vec3(.64,.91,.94);',
    Dragon: energy('guardians.x'),
    Titan: energy('guardians.y'),
    Glow: glow,
  }
  scene.traverse((o) => {
    if (!o.isMesh || seen.has(o.material)) return
    const m = o.material
    seen.add(m)
    const kind = m.name.replace(/^(Garden|Frost)_/, '')
    if (kind === 'Aether') {
      lamp = m
      return
    }
    const mask = ['Tree', 'Bloom', 'Stone', 'Roof', 'Ice'].includes(kind)
    const floating = ['Petals', 'Firefly', 'Cinders', 'Glow', 'Snow', 'Corona', 'Vapor', 'Dust'].includes(
      kind,
    )
    const additive = ['Glow', 'Cinders', 'Firefly', 'Corona', 'Vapor', 'Dust'].includes(kind)
    if (floating) {
      m.transparent = true
      m.depthWrite = false
      m.forceSinglePass = true
      if (additive) m.blending = AdditiveBlending
      m.opacity = kind === 'Glow' ? 0.64 : kind === 'Corona' ? 0.76 : 1
      if (kind === 'Glow' || kind === 'Corona') m.emissiveMap = null
    }
    const anim = animations[kind] || ''
    const paint = (winter ? arcticFrag : effects)[kind] || ''
    if (!mask && !floating && !anim && !paint) return
    m.customProgramCacheKey = () => (kind === 'Bloom' ? 'Garden_Tree' : m.name) + '-starlight-v2'
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, {
        gardenTime: clock,
        gardenHero: focus,
        gardenFollow: follow,
        gardenMotion: motion,
        guardians,
        shrines,
      })
      s.vertexShader =
        common +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        gardenPos=(modelMatrix*vec4(transformed,1.)).xyz;
        gardenAlpha=1.;
        float gardenScale=max(.001,length(modelMatrix[0].xyz));
        ${anim}
      `,
        )
      s.fragmentShader =
        common +
        surface +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        ${paint}
        ${mask ? canopy : ''}
        ${floating ? 'diffuseColor.a*=gardenAlpha;' : ''}
        ${['Firefly', 'Cinders'].includes(kind) ? 'totalEmissiveRadiance+=diffuseColor.rgb*1.76;' : ''}
      `,
        )
    }
  })
  return (seconds, hero, stations, camera) => {
    updateBatches(camera)
    clock.value = seconds
    follow.value = hero ? 1 : 0
    if (hero) {
      focus.value[0] = hero.x
      focus.value[2] = hero.z
      motion.value = hero.run ? 1 : 0
    }
    if (lamp) lamp.emissiveIntensity = 1.42 + 0.18 * Math.sin(seconds * 2.7) + 0.086 * Math.sin(seconds * 5.9)
    if (stations)
      for (let i = 0; i < stations.length; i++) {
        const p = stations[i]
        if (winter && i < 4) shrines.value[i] = p.cd > 0 ? 0 : 1
        if (p.kind === 'dragon') guardians.value[0] = p.hp > 0 ? 1 : 0
        if (p.kind === 'titan') guardians.value[1] = p.hp > 0 ? 1 : 0
      }
  }
}
export const wakeGarden = (scene) => animateMap(scene, false)
export const wakeSkybridge = (scene) => animateMap(scene, true)
