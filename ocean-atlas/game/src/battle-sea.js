import * as T from 'three'

// A periodic noise field shared by the sky, the water surface and the foam.
function field() {
  const side = 256,
    data = new Uint8Array(side * side * 4)
  let seed = 19387
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    data[i] = seed >>> 24
  }
  const texture = new T.DataTexture(data, side, side)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.magFilter = T.LinearFilter
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

const clampedHeight = (aspect) => Math.round(Math.min(800, 640 / aspect))
const wave = `
uniform float time;
uniform sampler2D field;
varying vec3 pos;
float swell(vec2 p) {
  return .132*sin(dot(p,vec2(.45,.56))+time*1.45)
       + .091*sin(dot(p,vec2(.23,-.895))+time*1.85)
       + .068*sin(dot(p,vec2(.97,.52))-time*1.25)
       + .027*sin(dot(p,vec2(1.18,-2.27))+time*2.22);
}
`

const light = `
const vec3 sun = normalize(vec3(.347,.072,-.935));
float fbm(vec2 p) {
  float n=texture2D(field,p).x*.52;
  n+=texture2D(field,p*2.02).y*.26;
  n+=texture2D(field,p*4.04).z*.14;
  n+=texture2D(field,p*8.08).w*.08;
  return n;
}
vec3 atmosphere(vec3 dir) {
  float alt = max(.0,dir.y);
  float eye = max(0.,dot(dir,sun));
  vec3 haze = mix(vec3(.83,.892,.918),vec3(1.,.827,.62),pow(eye,6.));
  vec3 color=mix(haze,vec3(.17,.48,.765),1.-exp(-alt*6.8));
  return color + vec3(.29,.226,.15)*pow(eye,27.);
}
`

const skyVS = `
varying vec3 viewRay;
void main() {
  viewRay=position;
  vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
  gl_Position=p.xyww;
}`

const skyFS = `
varying vec3 viewRay;
uniform float time;
uniform sampler2D field;
${light}
void main() {
  vec3 dir=normalize(viewRay);
  float eye=max(0.,dot(dir,sun));
  vec3 color=atmosphere(dir);
  vec2 cloudP=dir.xz/(max(.0,dir.y)+.085)*.007+vec2(.00029*time,.0);
  float cl=fbm(cloudP);
  float vapor=smoothstep(.495,.69,cl)*smoothstep(.0,.07,dir.y);
  vec3 cloud=mix(vec3(.965,.985,1.),vec3(.58,.717,.812),smoothstep(.55,.79,cl));
  cloud+=vec3(.22,.127,.035)*pow(eye,6.);
  color=mix(color,cloud,vapor*.89);
  color+=vec3(.25,.21,.177)*pow(eye,238.)+vec3(.8,.78,.7)*smoothstep(.99966,.99981,eye);
  gl_FragColor=vec4(color,1.);
}`

const seaVS = `
${wave}
void main() {
  pos=(modelMatrix*vec4(position,1.)).xyz;
  vec2 edge=max(vec2(0.),abs(pos.xz)-vec2(68.));
  pos.xz+=sign(pos.xz)*edge*edge*.18;
  pos.y=swell(pos.xz);
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}
`
const seaFS = `
uniform mat4 reflectionView;
uniform sampler2D reflectionMap;
${wave}
${light}
void main() {
  vec3 eye=cameraPosition-pos;
  float dist=length(eye);
  eye/=dist;
  vec2 p=pos.xz;
  vec2 broad=vec2(swell(p+vec2(.12,0.)),swell(p+vec2(0.,.12)))-swell(p);
  vec2 wind1 = p*vec2(.009,.019)+time*vec2(.004,-.003);
  vec2 wind2 = vec2(p.y+p.x*.52,p.x-p.y*.52)*vec2(.028,.021)+time*vec2(-.007,.006);
  vec2 swell1 = texture2D(field,wind1).rg-.5;
  vec2 swell2 = texture2D(field,wind2+swell1*.0018).ba-.5;
  vec2 fine = texture2D(field,wind2*2.91+time*.011).rg-.5;
  vec2 d = -broad/.12 + swell1*.3 + swell2*.19 + fine*.138;
  vec3 normal=normalize(vec3(d.x,1.,d.y));
  vec3 reflected=reflect(-eye,normal);
  float fresnel=pow(1.-max(.0,dot(eye,normal)),3.2);
  float depth=fbm(.00086*p+time*.00023);
  float glint=max(.0,dot(reflected,sun));
  vec3 base=mix(vec3(.017,.161,.262),vec3(.034,.505,.547),smoothstep(.22,.86,depth+pos.y*.22));
  base += vec3(.024,.09,.091)*normal.z;
  vec3 sky=atmosphere(reflected);
  vec3 color=mix(base,sky,.042+fresnel*.614);
  vec4 image=reflectionView*vec4(p.x,0.,p.y,1.);
  vec2 coord=image.xy/image.w*.5+.5;
  coord+=d*vec2(.075,.178)+vec2(0.,pos.y*.048);
  if(min(coord.x,coord.y)>.0 && max(coord.x,coord.y)<1.){
    vec4 reflection=texture2D(reflectionMap,coord);
    color=mix(color,pow(max(vec3(0.),reflection.rgb),vec3(.455)),reflection.a*(.186+fresnel*.42));
  }
  float foam=smoothstep(.41,.515,pos.y+.21*swell1.y-.18*swell2.x);
  color=mix(color,vec3(.84,.946,.966),foam*.81);
  color+=vec3(1.,.82,.49)*(pow(glint,31.)*.21+pow(glint,350.)*.92+pow(glint,1100.)*1.92);
  color=mix(color,atmosphere(-eye),smoothstep(48.,340.,dist)*.95);
  gl_FragColor=vec4(color,1.);
}`

const wakeVS = `
${wave}
varying vec2 local;
void main() {
  local=uv;
  pos=(modelMatrix*vec4(position,1.)).xyz;
  pos.y=swell(pos.xz)+.052;
  gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`
const wakeFS = `
${wave}
${light}
varying vec2 local;
uniform float opacity;
void main() {
  float x=1.-local.x;
  float y=abs(local.y-.5)*2.;
  float n=fbm(pos.xz*.022-vec2(time*.017,0.));
  float line=.026 + .96*x + .175*sin(min(3.14,x*9.));
  float v=1.-smoothstep(.014,.07+x*.23,abs(y-line+n*.14-.075));
  float wash=smoothstep(.25,.39,x)*(1.-smoothstep(.05,.57,y+n*.33));
  float mask=clamp((v+wash)*smoothstep(.216,.715,n),0.,1.);
  float alpha=mask*smoothstep(.0,.06,x)*(1.-smoothstep(.21,1.,x))*opacity;
  gl_FragColor=vec4(mix(vec3(.34,.86,.87),vec3(1.),n+.21),alpha);
}`

export function swell(x, z, t) {
  return (
    0.132 * Math.sin(x * 0.45 + z * 0.56 + t * 1.45) +
    0.091 * Math.sin(x * 0.23 - z * 0.895 + t * 1.85) +
    0.068 * Math.sin(x * 0.97 + z * 0.52 - t * 1.25) +
    0.027 * Math.sin(x * 1.18 - z * 2.27 + t * 2.22)
  )
}

function island(scene, x, z, radius, h) {
  // Coastal relief with mossy rock faces, a narrow band of sand and tree
  // clusters. The detached islands taper into the fog at the horizon.
  const meshGeo = new T.PlaneGeometry(radius * 2, radius * 1.12, 99, 64).rotateX(-Math.PI / 2)
  const colors = [],
    vertices = meshGeo.attributes.position
  const color = new T.Color(),
    canopy = []
  const rand = (i) => Math.abs(Math.sin(154.628 * i + z) * 4439.747) % 1
  for (let i = 0; i < vertices.count; i++) {
    const u = vertices.getX(i) / radius,
      w = vertices.getZ(i) / (radius * 0.56)
    const cone = Math.max(0, 1 - u * u - w * w)
    const crag =
      0.047 * Math.sin(39 * u + 3 * w) + 0.035 * Math.sin(50 * w + 31 * u) + 0.042 * (rand(i) - 0.5)
    const ridges = 0.74 + 0.21 * Math.sin(6 * u + z) + 0.108 * Math.sin(9 * w + 21 * u)
    const elevation = (Math.sqrt(cone) * (ridges + crag) - 0.23) * h
    vertices.setY(i, elevation)
    color.setHex(elevation < 0.46 ? 0xe5c989 : crag < -0.021 ? 0x535954 : 0x2c5146)
    color.multiplyScalar(0.63 + rand(2 * i) * 0.6)
    colors.push(color.r, color.g, color.b)
    if (elevation > 0.78 && rand(3 * i) > 0.77 && radius > 19) {
      const scale = 0.23 + rand(i) * 0.56
      canopy.push(
        new T.Matrix4()
          .makeScale(scale, scale * 1.27, scale)
          .setPosition(vertices.getX(i), elevation + 0.19, vertices.getZ(i))
      )
    }
  }
  meshGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  meshGeo.computeVertexNormals()
  const hillside = new T.Mesh(
    meshGeo,
    new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  )
  hillside.position.set(x, 0, z)
  scene.add(hillside)
  if (canopy.length) {
    const woods = new T.InstancedMesh(
      new T.IcosahedronGeometry(1),
      new T.MeshLambertMaterial({ color: 0x153e34, flatShading: true }),
      canopy.length
    )
    canopy.forEach((m, i) => woods.setMatrixAt(i, m))
    hillside.add(woods)
  }
}

export function createSea(scene) {
  const noise = field()
  const reflection = new T.WebGLRenderTarget(640, 384, { depthBuffer: true })
  const mirror = new T.PerspectiveCamera()
  mirror.layers.set(1)
  const reflectionView = new T.Matrix4(),
    clearColor = new T.Color(),
    ray = new T.Vector3()
  const uniforms = {
    time: { value: 0 },
    field: { value: noise },
    reflectionView: { value: reflectionView },
    reflectionMap: { value: reflection.texture },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(900, 32, 32),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: skyVS,
      fragmentShader: skyFS,
      side: T.BackSide,
      depthWrite: false,
    })
  )
  sky.frustumCulled = false
  sky.renderOrder = -10
  scene.add(sky)
  const ocean = new T.Mesh(
    new T.PlaneGeometry(220, 220, 235, 235).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({ uniforms, vertexShader: seaVS, fragmentShader: seaFS })
  )
  ocean.frustumCulled = false
  scene.add(ocean)
  scene.fog = new T.FogExp2(0xc3d6df, 0.0086)
  island(scene, -70, -95, 46, 14)
  island(scene, -38, -96, 18, 7)
  island(scene, 101, -134, 57, 12)
  island(scene, 131, -66, 44, 22)
  island(scene, -111, -12, 28, 15)
  const hemi = new T.HemisphereLight(0xf1f8ff, 0x9cc3d8, 1.73)
  const sun = new T.DirectionalLight(0xffe1b5, 2.56)
  sun.position.set(18, 23, -30)
  const fill = new T.DirectionalLight(0xffefd8, 1.33)
  fill.position.set(-24, 18, 19)
  for (const source of [hemi, sun, fill]) source.layers.enable(1)
  scene.add(hemi, sun, fill)
  const strip = new T.PlaneGeometry(20, 11, 46, 22).rotateX(-Math.PI / 2).translate(-5, 0, 0)
  return {
    wake() {
      const material = new T.ShaderMaterial({
        uniforms: { ...uniforms, opacity: { value: 1 } },
        vertexShader: wakeVS,
        fragmentShader: wakeFS,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -2,
      })
      const foam = new T.Mesh(strip, material)
      foam.frustumCulled = false
      scene.add(foam)
      return foam
    },
    update(t) {
      uniforms.time.value = t
    },
    // Render only the ships into a small, vertically mirrored view. The
    // water shader offsets this projection using its instantaneous normals.
    reflect(renderer, camera) {
      const h = clampedHeight(camera.aspect)
      if (reflection.height !== h) reflection.setSize(640, h)
      mirror.projectionMatrix.copy(camera.projectionMatrix)
      mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
      mirror.position.copy(camera.position)
      mirror.position.y *= -1
      camera.getWorldDirection(ray)
      ray.y *= -1
      mirror.up.set(0, -1, 0)
      mirror.lookAt(ray.add(mirror.position))
      mirror.updateMatrixWorld()
      reflectionView.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
      const alpha = renderer.getClearAlpha()
      renderer.getClearColor(clearColor)
      renderer.setClearColor(0x000000, 0)
      renderer.setRenderTarget(reflection)
      renderer.render(scene, mirror)
      renderer.setRenderTarget(null)
      renderer.setClearColor(clearColor, alpha)
    },
    dispose() {
      reflection.dispose()
      noise.dispose()
    },
  }
}
