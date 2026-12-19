import * as T from 'three'
import { sight, visibleTo } from './fog.js'

function layer(size) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  return c.getContext('2d')
}

// Store unexplored terrain separately from live sight. Clearing an explored
// region is permanent for this match; only the current sight mask is rebuilt.
export class Recon {
  constructor(scene, extent = 350) {
    this.extent = extent
    this.unknown = layer(extent)
    this.mask = layer(extent)
    this.brush = layer(256)
    this.unknown.fillStyle = '#08151e'
    this.unknown.fillRect(0, 0, extent, extent)
    this.unknown.globalCompositeOperation = 'destination-out'
    const gradient = this.brush.createRadialGradient(128, 128, 0, 128, 128, 128)
    gradient.addColorStop(0, '#000')
    gradient.addColorStop(0.82, '#000')
    gradient.addColorStop(0.9, '#000e')
    gradient.addColorStop(1, '#0000')
    this.brush.fillStyle = gradient
    this.brush.fillRect(0, 0, 256, 256)
    this.texture = new T.CanvasTexture(this.mask.canvas)
    this.texture.flipY = false
    this.texture.generateMipmaps = false
    this.texture.minFilter = T.LinearFilter
    this.strength = { value: 1 }
    this.last = -Infinity
    this.attach(scene)
  }
  attach(scene) {
    const applied = new Set()
    scene.traverse((o) => {
      if (!o.isMesh && !o.isLine) return
      for (const mat of [].concat(o.material || [])) {
        if (applied.has(mat) || mat.isShaderMaterial) continue
        applied.add(mat)
        const before = mat.onBeforeCompile,
          key = mat.customProgramCacheKey()
        mat.customProgramCacheKey = () => key + '-recon' + this.extent
        mat.onBeforeCompile = (s, r) => {
          before.call(mat, s, r)
          s.uniforms.visionMap = { value: this.texture }
          s.uniforms.visionStrength = this.strength
          s.vertexShader =
            'varying vec2 vVision;\n' +
            s.vertexShader.replace(
              '#include <project_vertex>',
              `
            #include <project_vertex>
            vec4 visionPos=vec4(transformed,1.);
            #ifdef USE_INSTANCING
              visionPos=instanceMatrix*visionPos;
            #endif
            vVision=(modelMatrix*visionPos).xz;
          `,
            )
          s.fragmentShader =
            'varying vec2 vVision; uniform sampler2D visionMap; uniform float visionStrength;\n' +
            s.fragmentShader.replace(
              '#include <fog_fragment>',
              `
            #include <fog_fragment>
            float edgeVision = 1.-smoothstep(${this.extent / 2 + 3}.,${this.extent / 2 + 61}.,max(abs(vVision.x),abs(vVision.y)));
            float shade = texture2D(visionMap,vVision/${this.extent}.+.5).a*edgeVision;
            vec3 haze = mix(vec3(.49,.55,.59),vec3(.03,.075,.108),visionStrength);
            gl_FragColor.rgb = mix(gl_FragColor.rgb,haze,shade*(.54+.46*visionStrength));
          `,
            )
        }
      }
    })
  }
  update(g, mode, clock) {
    this.strength.value = mode === 1 ? 1 : 0
    for (const u of g.units) u.concealed = !!u.team && !visibleTo(g, 0, u)
    if (clock - this.last < 0.075 && this.enabled === g.fog) return
    this.enabled = g.fog
    this.last = clock
    const extent = this.extent,
      c = this.mask,
      memory = this.unknown
    c.globalCompositeOperation = 'source-over'
    c.clearRect(0, 0, extent, extent)
    if (g.fog !== false) {
      const sources = []
      if (g.bank.scan && g.time < g.bank.scan.until) sources.push([g.bank.scan, g.bank.scan.radius])
      for (const u of g.units) if (!u.team && u.hp > 0) sources.push([u, sight(u)])
      for (const n of g.nodes) if (n.owner === 0) sources.push([n, 36])
      for (const [p, r] of sources) {
        memory.drawImage(this.brush.canvas, extent / 2 + p.x - r, extent / 2 + p.z - r, 2 * r, 2 * r)
      }
      c.fillStyle = 'rgba(9,20,29,.46)'
      c.fillRect(0, 0, extent, extent)
      c.globalAlpha = 0.7
      c.drawImage(memory.canvas, 0, 0)
      c.globalAlpha = 1
      c.globalCompositeOperation = 'destination-out'
      for (const [p, r] of sources) {
        const size = r + 5
        c.drawImage(this.brush.canvas, extent / 2 + p.x - size, extent / 2 + p.z - size, 2 * size, 2 * size)
      }
    }
    this.texture.needsUpdate = true
  }
  dispose() {
    this.texture.dispose()
  }
}
