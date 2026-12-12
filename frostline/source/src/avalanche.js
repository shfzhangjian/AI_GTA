// A powder avalanche has three different motions: an advancing dense toe,
// a much taller turbulent suspension cloud, and individual ice fragments.
import {
  Color,
  DataTexture,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  RepeatWrapping,
  ShaderMaterial,
} from 'three'
import { clamp, rand, smooth } from './simulation.js'

const TAU = 2 * Math.PI

// Bake four different illuminated, eroded powder plumes. RG hold lighting
// and optical density. BA store a looping vector field for turbulent flow.
// Keep the pixels across retries; the WebGL texture belongs to each run.
const tile = 192,
  side = tile * 2
let pixels
function powderMap() {
  if (!pixels) {
    pixels = new Uint8Array(side * side * 4)
    const random = rand(32539)
    const field = Float32Array.from({ length: 128 * 128 }, () => random() * 2 - 1)
    function noise(x, y, period = 128) {
      const mask = period - 1
      let i = Math.floor(x),
        j = Math.floor(y)
      const fx = smooth(x - i),
        fy = smooth(y - j)
      const l = i & mask,
        r = (i + 1) & mask
      const a = (j & mask) << 7,
        b = ((j + 1) & mask) << 7
      return (
        (field[l + a] * (1 - fx) + field[r + a] * fx) * (1 - fy) +
        (field[l + b] * (1 - fx) + field[r + b] * fx) * fy
      )
    }
    const index = (i, j) => (i + j * side) * 4
    const relief = new Float32Array(side * side)
    for (let j = 0; j < side; j++) {
      for (let i = 0; i < side; i++) {
        const p = index(i, j)
        const x = (i / tile) * 64,
          y = (j / tile) * 64
        const u = noise(x * 0.125, y * 0.125, 16),
          v = noise(y * 0.125 + 15, x * 0.125 + 39, 16)
        const a = noise(x * 0.5 + v, y * 0.5 + u, 64)
        const b = noise(y * 0.5 + 28 + u, x * 0.5 + 12 + v, 64)
        const f = noise(x + a, y + b)
        relief[p / 4] = u * 0.08 + a * 0.019 + f * 0.01 + noise(x * 2, y * 2) * 0.005
        pixels[p + 2] = (u * 0.72 + a * 0.28 + 1) * 127
        pixels[p + 3] = (v * 0.72 + b * 0.28 + 1) * 127
      }
    }
    const heights = new Float32Array(tile * tile)
    const at = (x, y) =>
      heights[Math.max(0, Math.min(tile - 1, x)) + Math.max(0, Math.min(tile - 1, y)) * tile]
    for (let n = 0; n < 4; n++) {
      const left = (n & 1) * tile,
        bottom = (n >> 1) * tile
      heights.fill(-0.4)
      // Smooth unions of lobes give us a height field with deep crevices.
      for (let k = 0; k < 50; k++) {
        const angle = k * 2.4 + n
        const r = !k ? 0.58 : k < 10 ? 0.32 + random() * 0.13 : 0.095 + random() * 0.17
        const d = !k ? 0 : (0.925 - r) * (0.6 + 0.4 * Math.sqrt(random()))
        const cx = Math.cos(angle) * d,
          cy = Math.sin(angle) * d
        const x0 = Math.max(0, Math.floor((cx - r + 0.9) * tile * 0.5))
        const y0 = Math.max(0, Math.floor((cy - r + 0.9) * tile * 0.5))
        const stopX = Math.min(tile, (cx + r + 1.1) * tile * 0.5)
        const stopY = Math.min(tile, (cy + r + 1.1) * tile * 0.5)
        for (let j = y0; j < stopY; j++) {
          const dy = (j * 2) / tile - 1 - cy
          for (let i = x0; i < stopX; i++) {
            const dx = (i * 2) / tile - 1 - cx,
              p = i + j * tile
            const h = (r * r - dx * dx - dy * dy) / (r * 1.4)
            const blend = Math.max(0.088 - Math.abs(heights[p] - h), 0)
            heights[p] = Math.max(heights[p], h) + (blend * blend) / 0.352
          }
        }
      }
      for (let j = 0; j < tile; j++)
        for (let i = 0; i < tile; i++) {
          const p = index(left + i, bottom + j)
          heights[i + j * tile] += relief[p / 4]
        }
      for (let j = 0; j < tile; j++)
        for (let i = 0; i < tile; i++) {
          const p = index(left + i, bottom + j)
          const h = at(i, j)
          const density = smooth((h + 0.105) * 3.3) * smooth(Math.min(i, j, tile - 1 - i, tile - 1 - j) / 13)
          // Estimate the optical depth toward the sun and the local normal.
          let shadow = 0
          for (let d = 2; d <= 64; d *= 2) {
            shadow += clamp(((at(i - (d >> 1), j + d) - h) * 46) / d)
          }
          const dx = at(i + 4, j) - at(i - 4, j)
          const dy = at(i, j + 4) - at(i, j - 4)
          const sun = (dx * 0.45 - dy + 0.038) / Math.hypot(dx, dy, 0.1)
          pixels[p] = clamp(0.38 + sun * 0.28 + (j / tile) * 0.32 - shadow * 0.098 + h * 0.31) * 255
          pixels[p + 1] = density * 255
        }
    }
  }
  const texture = new DataTexture(pixels, side, side)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

function plumeBatch(parent, count, weather) {
  const geometry = new InstancedBufferGeometry()
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3),
  )
  const origin = new InstancedBufferAttribute(new Float32Array(count * 4), 4).setUsage(DynamicDrawUsage)
  const form = new InstancedBufferAttribute(new Float32Array(count * 4), 4).setUsage(DynamicDrawUsage)
  const plane = new InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage)
  geometry.setAttribute('ground', plane)
  geometry.setAttribute('origin', origin)
  geometry.setAttribute('form', form)
  geometry.instanceCount = count
  const map = powderMap()
  const shader = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      powder: { value: map },
      seconds: { value: 0 },
      shadow: { value: new Color(weather === 'sunset' ? 0x52496f : 0x3f5f87) },
      sun: { value: new Color(weather === 'sunset' ? 0xffeed7 : 0xfaffff) },
    },
    vertexShader: `
      attribute vec4 origin, form;
      attribute vec3 ground;
      varying vec2 coord, variant;
      varying float phase, opacity, brightness, clearance;
      varying vec2 screen;
      void main(){
        float id=float(gl_InstanceID);
        float tile=mod(id,4.);
        variant=vec2(mod(tile,2.),floor(tile*.5));
        coord=position.xy+.5;
        phase=fract(id*.61803)*8.;
        brightness=form.w;
        vec4 mv=modelViewMatrix*vec4(origin.xyz,1.);
        opacity=form.z*smoothstep(.08,1.35,-mv.z);
        float c=cos(form.y), s=sin(form.y);
        vec2 offset=mat2(c,s,-s,c)*position.xy*origin.w*vec2(form.x,1.);
        mv.xy+=offset;
        vec3 worldOffset=vec3(offset,0.)*mat3(viewMatrix);
        clearance=ground.y+dot(worldOffset,vec3(-ground.x,1.,-ground.z));
        gl_Position=projectionMatrix*mv;
        screen=viewMatrix[2][2]>0. ? gl_Position.xy/max(.001,gl_Position.w) : vec2(1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D powder;
      uniform vec3 shadow, sun;
      uniform float seconds;
      varying vec2 coord, variant;
      varying float phase, opacity, brightness, clearance;
      varying vec2 screen;
      void main(){
        vec2 flow=texture2D(powder,coord*.39+vec2(phase+seconds*.042,-seconds*.12)).ba-.5;
        vec2 uv=clamp(coord+flow*.05,.006,.994);
        vec2 cloud=texture2D(powder,(uv+variant)*.5).rg;
        float a=cloud.y*opacity*smoothstep(-.18,.95,clearance);
        a*=.21+.79*smoothstep(.2,.94,length(screen));
        float l=clamp(cloud.x+brightness+.22*(coord.y-.5),0.,1.);
        vec3 col=mix(shadow,sun,l*l*(1.19-.19*l));
        gl_FragColor=vec4(col,a);
        #include <colorspace_fragment>
      }
    `,
  })
  shader.map = map
  const mesh = new Mesh(geometry, shader)
  mesh.name = 'Powder current'
  mesh.renderOrder = 2
  mesh.frustumCulled = false
  parent.add(mesh)
  return { origin, form, plane, seconds: shader.uniforms.seconds }
}

// The toe darkens the snow under and in front of the airborne powder.
// Drape a feathered patch over the current track instead of casting hundreds
// of overlapping transparent shadows from individual plumes.
function groundShadow(group, trail) {
  const cols = 28,
    rows = 13
  const geometry = new PlaneGeometry(48, 26, cols, rows)
  const position = geometry.attributes.position
  const colors = new Float32BufferAttribute(new Float32Array(position.count * 4), 4)
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i) + 0.86 * Math.sin(x * 0.7) + Math.cos(x * 0.37)
    colors.setXYZW(
      i,
      0.018,
      0.059,
      0.13,
      0.59 * smooth(1 - Math.abs(y) / 13) * smooth((24 - Math.abs(x)) / 11),
    )
  }
  geometry.setAttribute('color', colors)
  const mesh = new Mesh(
    geometry,
    new MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  )
  mesh.frustumCulled = false
  mesh.renderOrder = -1
  group.add(mesh)
  return function updateShadow(frontS) {
    for (let j = 0; j <= rows; j++) {
      const s = frontS + 12 - j * 2,
        cx = trail.center(s)
      for (let i = 0; i <= cols; i++) {
        const x = (48 * i) / cols - 24
        position.setXYZ(j * (cols + 1) + i, cx + x, trail.height(s, x) + 0.038, -s)
      }
    }
    position.needsUpdate = true
  }
}

export function createAvalanche(scene, trail) {
  const group = new Group()
  group.name = 'Avalanche'
  scene.add(group)
  const random = rand(817 + trail.seed)
  const layers = []
  function addBank(n, span, layer) {
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5 + (random() - 0.5) * 0.7) / n - 0.5) * span
      layers.push({ x, layer, phase: random(), size: random(), speed: random(), drift: random() - 0.5 })
    }
  }
  // Draw the distant, lofted snow before the denser rolling head.
  addBank(8, 68, 0)
  addBank(16, 65, 1)
  addBank(27, 58, 2)
  addBank(37, 50, 3)
  addBank(44, 46, 4)
  addBank(17, 23, 5)
  const updateShadow = groundShadow(group, trail)
  const { origin, form, plane, seconds } = plumeBatch(group, layers.length, trail.weather)

  // Snow blocks and fine spray fly ahead of the powder on ballistic arcs.
  const debris = Array.from({ length: 770 }, (_, i) => {
    const block = i < 110
    return {
      x: (random() - 0.5) * (block ? 45 : 50),
      speed: (0.7 + random() * 0.83) * (block ? 0.67 : 1.25),
      phase: random(),
      drift: random() - 0.5,
      lead: random(),
      top: (0.8 + random() ** 2 * 8) * (block ? 0.66 : 1),
      size: block ? 0.06 + random() ** 3 * 0.37 : 0.009 + random() * 0.044,
    }
  })
  const ice = new IcosahedronGeometry(1)
  const color = new Color(),
    shades = []
  const v = ice.attributes.position
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i)
    v.setXYZ(i, x + y * 0.26, y * 0.68, z * (0.96 + x * 0.27))
    color.setHex(y < 0 ? 0xa4c9e8 : 0xf4fbff)
    shades.push(color.r, color.g, color.b)
  }
  ice.setAttribute('color', new Float32BufferAttribute(shades, 3))
  ice.computeVertexNormals()
  const crystal = new MeshStandardMaterial({ vertexColors: true })
  // Keep nearby debris from blocking the entire lens in either camera.
  crystal.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      transformed*=smoothstep(.12,2.85,-(modelViewMatrix*instanceMatrix[3]).z);
    `,
    )
  }
  const fragments = new InstancedMesh(ice, crystal, debris.length)
  fragments.name = 'Avalanche spray'
  fragments.frustumCulled = false
  fragments.instanceMatrix.setUsage(DynamicDrawUsage)
  group.add(fragments)
  const piece = new Object3D()

  function update(frontS, time) {
    seconds.value = time
    updateShadow(frontS)
    for (let i = 0; i < layers.length; i++) {
      const b = layers[i]
      const phase = (b.phase + time * (0.24 + b.speed * 0.18) * (1 + b.layer * 0.34)) % 1
      const roll = phase * TAU
      const wave = Math.sin(roll)
      const life = Math.sin(phase * Math.PI)
      const swirl = b.drift * wave
      let x = b.x + 3 * swirl,
        y,
        s,
        size,
        width,
        light,
        alpha = 1
      if (b.layer === 0) {
        s = frontS - 20 - b.speed * 3
        y = 6 + b.phase * 4 + 1.2 * wave
        size = 20 + 7 * b.size + 2 * wave
        width = 1.29
        light = -0.04
      } else if (b.layer === 1) {
        s = frontS - 13 - 3 * b.speed + wave * 1.5
        y = 3 + (10 + 4 * b.size) * phase
        size = (15 + 10 * b.size) * (0.72 + 0.42 * phase)
        width = 0.96 + b.speed * 0.33
        alpha = smooth(life * 2.8)
        light = -0.18 + 0.18 * phase
      } else if (b.layer === 2) {
        s = frontS - 7 - wave * 2.5 - b.phase * 2
        y = 1 + Math.pow(life, 1.4) * (2 + 4 * b.speed)
        size = 10 + 6 * b.size + 1.6 * wave
        width = 1.05 + b.phase * 0.37
        light = -0.17 + 0.04 * life
      } else if (b.layer === 3) {
        s = frontS - 3 + wave * 1.6 - b.speed * 1.5
        y = 0.45 + life * (1 + b.size * 3)
        size = (5.5 + 6 * b.size) * (0.73 + life * 0.25)
        width = 1.22
        light = -0.12
      } else if (b.layer === 4) {
        // Escaping fingers of spray wrap around the sides of the camera.
        const wing = smooth((Math.abs(x) - 1.5) / 7)
        s = frontS - 2 + (3 + 6 * wing) * phase
        y = 0.35 + (1 + b.size * 2.7) * life
        size = (3 + b.speed * 6) * (0.45 + 0.93 * phase)
        width = 1.1 + b.phase * 0.55
        alpha = life * 0.58
        light = 0.05
      } else {
        s = frontS + phase * (8 + 7 * b.size)
        y = 0.26 + life * (0.93 + 1.6 * b.speed)
        size = 5 + 4 * phase
        width = 0.78 + b.speed * 0.28
        alpha = life * 0.3
        light = 0.29
      }
      // Fade the base against the local terrain plane to avoid hard cuts.
      plane.setXYZ(
        i,
        (trail.height(s, x + 1) - trail.height(s, x - 1)) * 0.5,
        y,
        (trail.height(s - 1, x) - trail.height(s + 1, x)) * 0.5,
      )
      origin.setXYZW(i, trail.center(s) + x, trail.height(s, x) + y, -s, size)
      form.setXYZW(i, width, b.drift * 0.66 + wave * 0.43, alpha, light)
    }
    origin.needsUpdate = form.needsUpdate = plane.needsUpdate = true
    for (let i = 0; i < debris.length; i++) {
      const d = debris[i]
      const t = (time * d.speed + d.phase) % 1
      const arc = 4 * t * (1 - t)
      const x = d.x + t * d.drift * 8
      const s = frontS - 4 + t * (4 + d.lead * 8)
      piece.position.set(trail.center(s) + x, trail.height(s, x) + arc * d.top, -s)
      piece.rotation.set(t * 14 + d.phase, t * 9 * d.drift, x + t * 7)
      piece.scale.setScalar(d.size * clamp(arc * 2))
      piece.updateMatrix()
      fragments.setMatrixAt(i, piece.matrix)
    }
    fragments.instanceMatrix.needsUpdate = true
  }
  update(-44, 0)
  return { update }
}
