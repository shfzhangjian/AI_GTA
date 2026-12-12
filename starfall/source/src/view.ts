import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { createSky } from './sky'
import { createCottage } from './cottage'
import { createLandscape } from './landscape'
import { createNearfield } from './nearfield'
import { sampleFrame, type Settings } from './frame'

function outputPass() {
  return new ShaderPass(
    new THREE.ShaderMaterial({
      name: 'Neutral print, vignette and final dither',
      uniforms: { tDiffuse: { value: null } },
      depthTest: false,
      depthWrite: false,
      vertexShader: `
      varying vec2 vUv;
      void main() { vUv=uv; gl_Position=vec4(position.xy,0.,1.); }
    `,
      fragmentShader: `
      uniform sampler2D tDiffuse;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2. - 1.;
        float falloff = 1. - .135*dot(p,p);
        vec3 col = max(texture2D(tDiffuse,vUv).rgb, vec3(0.))*falloff;
        // A soft black pedestal keeps detail in the very darkest slate and firs
        // after Neutral's toe. The bloom threshold has already been applied.
        float x = min(col.r,min(col.g,col.b));
        float pedestal = sqrt(max(0.,x*.116)) - x;
        col += max(pedestal,0.)*(1.-smoothstep(.024,.106,x));
        gl_FragColor = vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        float n = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
        gl_FragColor.rgb += (n-.5)/255.;
      }
    `,
    }),
  )
}

export function createView(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
  })
  if (!context || !context.getExtension('EXT_color_buffer_float')) {
    throw new Error('浏览器需要启用 WebGL2 和浮点渲染缓冲区。请开启硬件加速后重试。')
  }
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: false })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.outputColorSpace = THREE.SRGBColorSpace
  const camera = new THREE.PerspectiveCamera(58, 1, 0.12, 4000)
  const scene = new THREE.Scene()
  const sky = createSky(scene, camera, renderer)
  const backdrop = createLandscape(scene, sky.texture)
  const home = createCottage(scene)
  const front = createNearfield(scene)
  // Float MSAA support is format-specific. Keep the HDR pipeline even on
  // WebGL2 devices with no multisampling support for RGBA16F.
  const counts: Int32Array = context.getInternalformatParameter(
    context.RENDERBUFFER,
    context.RGBA16F,
    context.SAMPLES,
  )
  const samples = counts.find((count) => count <= 4) ?? 0
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples })
  const composer = new EffectComposer(renderer, target)
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.46, 0.86, 0.46)
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(bloom)
  composer.addPass(outputPass())
  let scale = 1
  function resize() {
    const w = window.innerWidth,
      h = window.innerHeight
    const px = Math.min(Math.max(window.devicePixelRatio, 1.2), Math.sqrt(3340000 / (w * h)), 2) * scale
    renderer.setPixelRatio(px)
    renderer.setSize(w, h, false)
    composer.setSize(canvas.width, canvas.height)
    camera.aspect = w / h
  }
  window.addEventListener('resize', resize)
  resize()

  function draw(state: Settings, seconds: number) {
    const frame = sampleFrame(camera, state.minutes, seconds)
    const a = camera.aspect
    const portrait = THREE.MathUtils.clamp((1.47 - a) / 0.87, 0, 1)
    // Fixed rail and small counter-pan, both sampled from civil time, even when scrubbing.
    const dx = state.parallax ? 1.25 * Math.sin(Math.PI * (state.minutes / 590 - 0.5)) : 0
    const preset = state.preset
    const yaw = [-0.027, 0.036, -0.021][preset] ?? 0
    const pitch = [6.4, 11, 7.4][preset] ?? 7
    const vfov = [55, 60, 56][preset] ?? 58
    camera.fov = vfov + 12 * portrait
    camera.position.set(dx - 2.08 * portrait, 4.2 + portrait * 0.76, portrait * 7.4)
    camera.rotation.set(
      THREE.MathUtils.degToRad(pitch + portrait * 2.6),
      dx * 0.014 + yaw + 0.045 * portrait,
      0,
      'YXZ',
    )
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    backdrop(frame)
    home(frame)
    front(frame)
    sky.update(frame, state)
    bloom.strength = state.bloom
    composer.render(0)
  }
  return {
    renderer,
    scene,
    camera,
    draw,
    resize,
    bloom,
    target,
    lowerResolution() {
      if (scale > 0.64) {
        scale *= 0.88
        resize()
      }
    },
  }
}
