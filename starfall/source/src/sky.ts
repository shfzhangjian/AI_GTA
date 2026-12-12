import * as THREE from 'three'
import type { Frame, Settings } from './frame'
import fragmentShader from './sky.frag.glsl?raw'

function randomStream(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function lattices() {
  const rand = randomStream(79173)
  const data = new Uint8Array(512 * 512 * 4)
  for (let i = 0; i < data.length; ++i) data[i] = rand() * 256
  const noise = new THREE.DataTexture(data, 512, 512)
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping
  noise.minFilter = noise.magFilter = THREE.LinearFilter
  noise.needsUpdate = true
  return noise
}

function catalog() {
  const points = new THREE.BufferGeometry()
  const xyz: number[] = [],
    properties: number[] = []
  const random = randomStream(219539)
  function add(x: number, y: number, z: number, luminosity: number, tint: number) {
    xyz.push(x, y, z)
    properties.push(luminosity, tint, random() * 6.28)
  }
  // Uniform solid-angle distribution. Foreground stars lie in front of the rift.
  for (let i = 0; i < 68500; ++i) {
    const y = random() * 2 - 1,
      r = Math.sqrt(1 - y * y),
      a = random() * Math.PI * 2
    const flux = Math.min(6.5, 0.065 / Math.pow(0.0058 + random(), 0.816))
    add(Math.cos(a) * r, y, Math.sin(a) * r, flux, random())
  }
  const geometry = new THREE.Float32BufferAttribute(xyz, 3)
  points.setAttribute('position', geometry)
  points.setAttribute('photometry', new THREE.Float32BufferAttribute(properties, 3))
  return points
}

const pointVS = /* glsl */ `
  uniform mat3 uToWorld;
  uniform float uDusk,uDawn,uSeconds,uPixel;
  attribute vec3 photometry;
  varying vec3 light;
  varying float size, radius, spikes;
  void main() {
    vec3 d = uToWorld * position;
    vec3 dir = mat3(viewMatrix)*d;
    vec4 clip = projectionMatrix * vec4(dir,1.);
    gl_Position = clip.xyww;
    float horizon = smoothstep(.025,.185,d.y);
    float mass = exp(-.064/max(d.y,.014));
    float strength = photometry.x;
    float seed = photometry.z;
    float tint = photometry.y;
    vec3 color = mix(vec3(.45,.66,1.),vec3(.98,.935,.855),smoothstep(.14,.70,tint));
    color = mix(color,vec3(1.,.58,.24),smoothstep(.73,1.,tint));
    float phase = uSeconds*(2.91+seed*.77)+seed*12.;
    float twinkle = .048+.26*(1.-smoothstep(.01,.51,d.y));
    color *= 1.0 + twinkle * (.6*sin(phase)+.53*sin(phase*1.33+vec3(.1,1.,3.1)));
    float day = uDusk+uDawn;
    float fade = 1.-.946*smoothstep(0.,1.,day);
    float mag = smoothstep(.97,4.73,strength);
    spikes = mag;
    radius = max(.43,(.38+mag*.63+smoothstep(.09,1.,strength)*.20)*uPixel);
    size = ceil(max(3., uPixel*(3.6 + smoothstep(.35,1.36,strength)*9.+32.*mag)));
    gl_PointSize = size;
    float filterWeight = min(1.,uPixel*uPixel+.12);
    light = strength*color*horizon*mass*fade*filterWeight;
  }`

const pointFS = /* glsl */ `
  varying vec3 light;
  varying float size, radius, spikes;
  void main() {
    // gl_PointCoord is a view-space square. The pupil never rotates with the sky.
    vec2 p = (gl_PointCoord-.5)*size;
    float rr = dot(p,p)/(radius*radius);
    float psf = exp(-.5*rr);
    if(size>5.) {
      vec2 uv = abs(p)/radius;
      float wing = exp(-min(uv.x,uv.y)*2.9 - max(uv.x,uv.y)*.22);
      psf += .049*exp(-sqrt(rr)*.4) + spikes*.32*wing;
    }
    gl_FragColor = vec4(light*psf,1.);
  }`

export function createSky(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
) {
  const toWorld = new THREE.Matrix3()
  const uniforms = {
    uToWorld: { value: toWorld },
    uNoise: { value: lattices() },
    uDusk: { value: 0 },
    uDawn: { value: 0 },
    uSeconds: { value: 0 },
    uMinutes: { value: 0 },
    uWidth: { value: 1 },
    uDust: { value: 1 },
    uStrength: { value: 1 },
    uPixel: { value: 1 },
  }

  const dome = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
      varying vec3 vRay;
      void main() {
        vRay = position;
        vec4 clip = projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position = clip.xyww;
      }`,
      fragmentShader,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  )
  const stars = new THREE.Points(
    catalog(),
    new THREE.ShaderMaterial({
      vertexShader: pointVS,
      fragmentShader: pointFS,
      uniforms,
      depthWrite: false,
      transparent: true,
      blending: THREE.AdditiveBlending,
    }),
  )

  dome.name = 'Galactic radiance and atmosphere'
  stars.name = 'Stellar PSFs'
  dome.frustumCulled = stars.frustumCulled = false
  dome.renderOrder = 900
  stars.renderOrder = -100
  const skyLayer = 1
  camera.layers.enable(skyLayer)
  dome.layers.set(skyLayer)
  stars.layers.set(skyLayer)
  scene.add(dome, stars)

  const cube = new THREE.WebGLCubeRenderTarget(192, { type: THREE.HalfFloatType, depthBuffer: false })
  const probe = new THREE.CubeCamera(0.1, 10, cube)
  probe.layers.set(skyLayer)
  const rad = Math.PI / 180
  const latitude = 36 * rad,
    azimuth = -45 * rad
  const pole = new THREE.Vector3(
    Math.cos(latitude) * Math.sin(azimuth),
    Math.sin(latitude),
    Math.cos(latitude) * Math.cos(azimuth),
  )
  const spin = new THREE.Matrix4(),
    base = new THREE.Matrix4()
  const across = new THREE.Vector3(),
    up = new THREE.Vector3(),
    back = new THREE.Vector3()
  let lastSample = -10,
    lastStyle = ''
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    lastSample = -10
  })

  function update(f: Frame, s: Settings) {
    // Both inverse ray sampling and forward star projection use this same
    // orthonormal matrix. A sidereal day is 23 h 56 m 04 s.
    const angle = s.tilt * rad
    across.set(Math.cos(angle), -Math.sin(angle), -0.06495).normalize()
    up.crossVectors(back.set(0, 0, 1), across).normalize()
    back.crossVectors(across, up)
    base.makeBasis(across, up, back)
    spin.makeRotationAxis(pole, (-(f.minutes - 130) * Math.PI * 2) / 1436.0667)
    toWorld.setFromMatrix4(spin.multiply(base))
    uniforms.uDusk.value = f.dusk
    uniforms.uDawn.value = f.dawn
    uniforms.uSeconds.value = f.seconds
    uniforms.uMinutes.value = f.minutes
    uniforms.uWidth.value = s.width
    uniforms.uDust.value = s.dust
    uniforms.uStrength.value = s.galaxy ? s.intensity : 0
    // The river is rough, so a low-resolution six-face HDR reflection at
    // a fraction of a simulated minute suffices. Changes to optical controls are immediate.
    const style = [s.width, s.dust, s.intensity, s.tilt, s.galaxy].join(',')
    if (Math.abs(lastSample - f.minutes) > 0.16 || style !== lastStyle) {
      uniforms.uPixel.value = 0.27
      probe.update(renderer, scene)
      lastSample = f.minutes
      lastStyle = style
    }
    uniforms.uPixel.value = THREE.MathUtils.clamp(renderer.domElement.height / 975, 0.74, 2.25)
  }
  return { texture: cube.texture, update }
}
