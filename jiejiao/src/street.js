import * as THREE from 'three'

// Local axes: shop faces +Z. All four families share one diffuse atlas.
// Shop name, projecting sign, fascia, lettering, canopy, stock, storeys.
const STORES = [
  ['三镇热干面', '热干面', '#bd251b', '#fff2b5', '#ea3c20', 'diner', 3],
  ['桥头小卖部', '烟酒', '#086058', '#fffad6', '#159d85', 'shelf', 4],
  ['顺风汽修', '补胎', '#103e76', '#ffcb32', '#185f9c', 'garage', 2],
  ['沿江菜市场', '早市', '#efbe46', '#882813', '#fd5d25', 'fruit', 2],
  ['江城大药房', '药房', '#007070', '#fffbec', '#2ab7a0', 'shelf', 5],
  ['码头鱼馆', '活鱼', '#1d4f66', '#f9f0da', '#307faf', 'diner', 3],
  ['老街照相馆', '冲印', '#613633', '#ffd681', '#a43327', 'shutter', 4],
  ['永久理发店', '理发', '#ece2b6', '#b42318', '#214f92', 'mirror', 3],
  ['四季鲜果', '鲜果', '#537022', '#fff283', '#7fb63d', 'fruit', 4],
  ['江畔旅社', '住宿', '#aa272a', '#fff2c7', '#c2282b', 'mirror', 5],
  ['一品汤包', '汤包', '#f6d698', '#711b14', '#e5492a', 'diner', 2],
  ['好运五金', '五金', '#294976', '#fffbea', '#5585ab', 'shutter', 3],
]
const BOOTHS = [
  ['沙瓤西瓜', '#15976b', '#84be3c', '#386d1b'],
  ['现摘蜜橘', '#ff6824', '#ffb300', '#f57308'],
  ['红心番茄', '#d53020', '#f83219', '#be221d'],
  ['水蜜桃', '#ca3955', '#ffb184', '#ef7478'],
  ['本地香梨', '#64a428', '#f4cc46', '#9fbe3e'],
  ['紫葡萄', '#3166bc', '#965596', '#593264'],
]
const TAU = Math.PI * 2
const SIZE = 2048
const WHITE = [0.92, 0.075, 0.92, 0.075]
const seed = (s) => () => ((s = Math.imul(1664525, s) + 1013904223 >>> 0) / 4294967296)
const paper = '#fff3cf'
const steel = '#48545b'
const ink = '#263139'

function paintAtlas(region) {
  const stores=STORES.map((entry,i)=>{
    let [base,fg,stripe,kind,floors]=entry.slice(2);
    const title=region.shops[i],tag=title.slice(-Math.min(3,title.length));
    if(region.theme==='old'){
      floors=1+i%2;
      [base,fg,stripe]=i%3?['#6d1d14','#ffe182','#b53123']:['#153e39','#ffde94','#9f2827'];
    }
    if(region.theme==='lake'||region.theme==='park'){floors=2+i%2;if(i%3) [base,fg,stripe]=['#264334','#fff1cd','#7f4532']}
    if(region.theme==='ice'){stripe=i%2?'#268ca2':'#b52c3c'}
    if(region.id==='sh')floors=Math.max(3,floors);
    if(region.id==='sy')floors=1+i%3;
    return [title,tag,base,fg,stripe,kind,floors];
  });
  const cvs = document.createElement('canvas')
  cvs.width = cvs.height = SIZE
  const ctx = cvs.getContext('2d', {alpha: false})
  const rand = seed(6551)
  const uv = {}
  function color(c, x, y, w, h) {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  function grad(top, bottom, y, h) {
    const f = ctx.createLinearGradient(0, y, 0, y + h)
    f.addColorStop(0, top)
    f.addColorStop(1, bottom)
    return f
  }
  function cell(k, x, y, w, h, bg, draw) {
    const p = 5
    ctx.save()
    ctx.translate(x, y)
    ctx.beginPath()
    ctx.rect(0, 0, w, h)
    ctx.clip()
    color(bg, 0, 0, w, h)
    draw(w, h)
    uv[k] = [(x + p) / SIZE, 1 - (y + h - p) / SIZE, (x + w - p) / SIZE, 1 - (y + p) / SIZE]
    ctx.restore()
  }
  function text(str, x, y, size, fill, maxWidth, kai = false, weight = 0) {
    ctx.font = '900 ' + size + 'px ' + (kai ? 'KaiTi, STKaiti, ' : '') + '"Microsoft YaHei", "PingFang SC", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (weight) {
      ctx.lineWidth = weight
      ctx.lineJoin = 'round'
      ctx.strokeStyle = fill
      ctx.strokeText(str, x, y, maxWidth)
    }
    ctx.fillStyle = fill
    ctx.fillText(str, x, y, maxWidth)
  }
  function scuff(w, h, count = 300) {
    for (let i = 0; i < count; i++) {
      color(i % 3 ? '#3227190d' : '#fff9dd20', rand() * w, rand() * h, 1 + rand() * 4, rand() * 2 + 0.5)
    }
  }
  color('#ffffff', 0, 0, SIZE, SIZE)
  stores.forEach(([title, shingle, base, fg, stripe, kind], i) => {
    cell('shop' + i, i % 3 * 682, Math.floor(i / 3) * 102, 682, 102, base, (w, h) => {
      color(grad('#ffffff19', '#0b0f271a', 0, h), 0, 0, w, h)
      const callig = kind === 'diner' || i === 6
      if (callig) {
        ctx.lineWidth = 2
        ctx.strokeStyle = fg
        ctx.strokeRect(13, 11, w - 26, h - 22)
        for (const x of [17, w - 47]) for (const y of [15, h - 25]) color(fg, x, y, 30, 10)
      } else {
        for (let x = 0; x < w; x += 7) color('#0a172015', x, 0, 1, h)
        for (const x of [16, w - 74]) for (let k = -1; k < 2; k++) color(fg, x, 48 + k * 13, 57, 6)
      }
      const gap = Math.min(106, 524 / title.length)
      for (let j = 0; j < title.length; j++) {
        const x = w / 2 + (j - title.length / 2 + 0.5) * gap
        text(title[j], x + 2, h / 2 + 6, 74, '#15122152', 75, callig, 2)
        text(title[j], x, h / 2 + 3, 74, fg, 75, callig, callig ? 3 : 1.3)
      }
      scuff(w, h, 780)
    })
    // Recessed interior. Dark, occluded base with small bright goods behind glass.
    cell('store' + i, i % 4 * 512, 408 + Math.floor(i / 4) * 168, 512, 168, '#253a41', (w, h) => {
      color(grad('#101a22', '#60676a', 0, h), 0, 0, w, h)
      color('#151f28', 0, 22, w, 107)
      for (let j = 0; j < 6; j++) color('#d6e8c2', 29 + 79 * j, 16, 46, 2)
      const packs = ['#e49f48','#cb4931','#f1dfae','#7ec0cc','#429573','#c8ce46','#94402e']
      if (kind === 'shelf' || kind === 'mirror') {
        for (const x of [10, 114, 298, 402]) {
          color('#707e78', x - 4, 28, 106, 108)
          color('#2e3940', x, 31, 98, 102)
          if (kind === 'shelf') {
            for (let y = 45; y < 136; y += 18) {
              for (let a = 1; a < 92; a += 8) {
                const height = 6 + rand() * 8
                color(packs[Math.floor(rand() * packs.length)], x + a, y - height, 7, height)
                color('#fff0c885', x + a, y - 4, 7, 2)
              }
              color('#abb2a3', x, y, 98, 2)
            }
          } else {
            color(grad('#698793', '#adbdac', 26, 83), x + 4, 32, 90, 72)
            color('#33746b', x + 16, 82, 32, 41)
            color('#53372d', x, 93, 98, 4)
          }
        }
      } else if (kind === 'garage' || kind === 'shutter') {
        const span = kind === 'garage' ? 170 : 330
        color(grad('#474e4e','#aaa99b', 8, 145), 0, 8, span, 145)
        for (let y = 9; y < 153; y += 6) {
          color('#21323c72', 0, y, span, 2)
          color('#e4e1cf4e', 0, y + 2, span, 1)
        }
        text(shingle, span / 2, 83, 47, '#833528ab', 140)
        color('#84796e', span + 23, 80, w - span - 62, 52)
        if (kind === 'garage') {
          for (const x of [263, 377, 443]) {
            for (let y = 124; y >= 46 + rand() * 50; y -= 18) {
              color('#101719', x - 31, y, 62, 15)
              color('#253137', x - 31, y + 3, 62, 3)
            }
          }
        }
      } else {
        for (let j = 0; j < 9; j++) {
          const x = 16 + j * 54
          color(j % 3 === 0 ? '#c5382b' : '#eee3b0', x, 27, 48, 31)
          text(['鲜','香','辣','脆','爽','甜','酥','嫩','好'][j], x + 24, 44, 20, j % 3 ? '#893521' : '#fde7a4', 34)
        }
        for (let j = 0; j < 4; j++) {
          const x = [19, 128, 298, 407][j]
          color('#875033', x, 95, 88, 38)
          color('#a67647', x - 4, 91, 96, 7)
          if (kind === 'fruit') {
            for (let k = 0; k < 74; k++) color(packs[j + 1], x + rand() * 81, 76 + rand() * 14, 6, 5)
          } else {
            for (const dx of [9, 58]) {
              color('#ab3220', x + dx, 110, 24, 27)
              color('#f4e1b9', x + dx, 84, 16, 7)
            }
          }
        }
      }
      if (kind !== 'garage' && kind !== 'shutter') {
        ctx.save()
        ctx.transform(1, 0, -0.6, 1, 50, 0)
        for (let x = 0; x < w; x += 128) {
          color('#d9fcfb16', x, 0, 19, h)
          color('#d9fcfb16', x + 25, 0, 6, h)
        }
        ctx.restore()
        color('#aacfd623', 0, 0, w, h)
        color(base, 0, 120, w, 25)
        for (let x = 52; x < w; x += 101) text(title, x, 134, 14, fg, 85)
        for (const x of [40, 417]) {
          color('#e8ce88', x, 51, 49, 46)
          text('特价', x + 25, 65, 20, '#d83220', 44)
          color('#b44b21', x + 8, 79, 33, 3)
          color('#b44b21', x + 8, 85, 27, 3)
        }
      }
      color(grad('#0c142686', '#0c142600', 0, 65), 0, 0, w, 65)
      scuff(w, h)
    })
    cell('side' + i, i * 126, 912, 126, 320, i % 3 ? base : stripe, (w, h) => {
      ctx.strokeStyle = fg
      ctx.lineWidth = 4
      ctx.strokeRect(11, 12, w - 22, h - 24)
      for (let k = 0; k < shingle.length; k++) {
        text(shingle[k], w / 2, h / 2 + 2 + (k - (shingle.length - 1) / 2) * 94, 88, fg, 88, false, 2)
      }
    })
  })
  BOOTHS.forEach(([title, stripe], i) => {
    cell('stall' + i, 1512 + i % 2 * 268, 912 + Math.floor(i / 2) * 106, 268, 106, paper, (w, h) => {
      ctx.lineWidth = 4
      ctx.strokeStyle = stripe
      ctx.strokeRect(10, 10, w - 20, h - 20)
      text(title, w / 2, h / 2 + 1, 58, '#482519', w - 34, true, 2)
    })
  })
  const wall = (w, h, i) => {
    if (i !== 1) {
      for (let row = 0; row < h / 9; row++) {
        const y = row * 9
        color('#49382c1a', 0, y, w, 1)
        for (let x = -18 * (row % 2); x < w; x += i === 2 ? 36 : 18) {
          color('#49382c16', x, y, 1, 9)
          if (rand() > 0.6) color(rand() > 0.5 ? '#fffdf61a' : '#2c29220c', x, y, 18, 9)
        }
      }
    }
    color(grad('#4f403540', '#4f403500', 0, 41), 0, 0, w, 41)
    for (let k = 0; k < 160; k++) color('#5b493808', rand() * w, 0, rand() * 11, rand() * 65)
    scuff(w, h, 1600)
  }
  const plaster = ['#ddd3b8', '#f0dcc5', '#c98965', '#acbdb8']
  plaster.forEach((tint, i) => {
    cell('floor' + i, i % 2 * 768, 1232 + Math.floor(i / 2) * 224, 768, 224, tint, (w, h) => {
      wall(w, h, i)
      for (const x of [49, 303, 557]) {
        color('#2e241d35', x + 3, 46, 170, 131)
        color(i === 2 ? '#fff8dd' : '#dad6c4', x - 6, 33, 176, 136)
        color('#343b3d', x, 39, 164, 124)
        for (let k = 0; k < 3; k++) {
          const a = x + 4 + k * 53
          color(grad('#32454f', '#8ba9b0', 42, 118), a, 43, 49, 116)
          if (rand() < 0.42) {
            const l = 19 + rand() * 30
            color(rand() > 0.4 ? '#c1b39f' : '#6b908f', a, 44, l, 115)
            for (let j = 0; j < l; j += 6) color('#25212423', a + j, 44, 2, 115)
          } else {
            color('#d0e1dd27', a + 6, 43, 15, 116)
          }
          color('#ffffff7a', a - 3, 41, 2, 121)
        }
        color('#323c40', x, 74, 164, 4)
        color('#dce5db', x, 78, 164, 1)
        color(grad('#121b2491', '#121b2400', 39, 44), x, 39, 164, 44)
        color('#ede6d6', x - 8, 166, 180, 5)
        color(grad('#4833326a', '#48333200', 171, 16), x - 6, 171, 182, 16)
      }
    })
  })
  cell('wall', 1536, 1232, 512, 448, '#e0d9c7', (w,h) => wall(w,h,0))
  cell('ac', 0, 1680, 196, 124, '#e2e0d1', (w,h) => {
    ctx.fillStyle = '#576066'
    ctx.beginPath()
    ctx.arc(65, 61, 51, 0, TAU)
    ctx.fill()
    for (let i = 0; i < 3; i++) {
      const phi = i * TAU / 3
      ctx.beginPath()
      ctx.ellipse(65 + 24 * Math.cos(phi), 61 + 24 * Math.sin(phi), 24, 12, phi, 0, TAU)
      ctx.fillStyle = '#32393c'
      ctx.fill()
    }
    for (let y = 13; y < h; y += 5) color('#e0dac9', 9, y, 116, 1.5)
    for (let x = 20; x < 120; x += 14) color('#e0dac9', x, 8, 2, h - 16)
    color('#bb462f', 135, 17, 42, 12)
    color('#a9a89e', 135, 34, 39, 3)
    scuff(w, h)
  })
  cell('tiles', 210, 1680, 512, 336, '#465461', (w,h) => {
    for (let y = 0; y < h; y += 19) {
      for (let x = 0; x < w; x += 15) {
        color(grad('#ffffff13','#06091475', y, 18), x, y, 15, 18)
        color('#d8ecff57', x, y, 3, 18)
        color('#000e1644', x + 10, y, 4, 18)
      }
    }
  })
  const tex = new THREE.CanvasTexture(cvs)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return {region,stores,uv, material: new THREE.MeshStandardMaterial({map: tex, vertexColors: true, roughness: 0.85})}
}

// Bake a complete variant to one indexed geometry before cloning it along the road.
const tints = new Map()
function batch(atlas) {
  const pos = [], col = [], tex = [], indices = []
  function vertex(p, c, u = WHITE[0], v = WHITE[1], shade = 1) {
    if (!tints.has(c)) tints.set(c, new THREE.Color(c))
    const tint = tints.get(c)
    pos.push(...p)
    col.push(tint.r * shade, tint.g * shade, tint.b * shade)
    tex.push(u, v)
  }
  function quad(a, b, c, d, tint, key) {
    const k = pos.length / 3
    const [u, v, s, t] = atlas.uv[key] || WHITE
    vertex(a, tint, u, v)
    vertex(b, tint, s, v)
    vertex(c, tint, s, t)
    vertex(d, tint, u, t)
    indices.push(k, k+1, k+2, k, k+2, k+3)
  }
  function box(x, y, z, w, h, d, tint, front, sides, top) {
    const a = x - w/2, b = x + w/2, lo = y - h/2, hi = y + h/2, l = z - d/2, r = z + d/2
    quad([a,lo,r],[b,lo,r],[b,hi,r],[a,hi,r],front ? '#ffffff' : tint, front)
    quad([b,lo,l],[a,lo,l],[a,hi,l],[b,hi,l],tint, sides === 'wall' ? sides : undefined)
    quad([b,lo,r],[b,lo,l],[b,hi,l],[b,hi,r],sides && sides !== 'wall' ? '#ffffff' : tint, sides)
    quad([a,lo,l],[a,lo,r],[a,hi,r],[a,hi,l],sides && sides !== 'wall' ? '#ffffff' : tint, sides)
    quad([a,hi,r],[b,hi,r],[b,hi,l],[a,hi,l],tint,top)
    quad([a,lo,l],[b,lo,l],[b,lo,r],[a,lo,r],tint)
  }
  function tube(start, end, r0, r1, color, n = 7) {
    const axis = new THREE.Vector3().subVectors(new THREE.Vector3(...end), new THREE.Vector3(...start)).normalize()
    const right = new THREE.Vector3().crossVectors(axis, Math.abs(axis.x) < 0.9 ? new THREE.Vector3(1,0,0) : new THREE.Vector3(0,0,1)).normalize()
    const up = new THREE.Vector3().crossVectors(axis, right).normalize()
    const k = pos.length / 3
    for (let i = 0; i < n; i++) {
      const phi = i * TAU/n
      const arm = right.clone().multiplyScalar(Math.cos(phi)).addScaledVector(up, Math.sin(phi))
      vertex([start[0] + arm.x*r0, start[1] + arm.y*r0, start[2] + arm.z*r0], color)
      vertex([end[0] + arm.x*r1, end[1] + arm.y*r1, end[2] + arm.z*r1], color)
      const a = k + 2*i, b = k + 2*((i+1)%n)
      indices.push(a,b,b+1, a,b+1,a+1)
    }
    for (let i = 1; i < n-1; i++) indices.push(k,k+2*i+2,k+2*i,k+1,k+2*i+1,k+2*i+3)
  }
  function oval(x,y,z, rx,ry,rz, tint, n = 6, m = 4, jitter) {
    const k = pos.length / 3
    vertex([x, y-ry, z], tint, undefined, undefined, 0.65)
    for (let j = 1; j < m; j++) {
      const phi = Math.PI * (j / m - 0.5), r = Math.cos(phi)
      for (let i = 0; i < n; i++) {
        const angle = TAU * (i + (j%2)*0.31)/n
        const l = jitter ? 0.8 + jitter()*0.46 : 1
        vertex([x+rx*l*r*Math.cos(angle), y+ry*l*Math.sin(phi), z+rz*l*r*Math.sin(angle)], tint, undefined, undefined,
          jitter ? 0.49 + j/m * 0.52 + jitter()*0.34 : 0.68 + j/m * 0.45)
      }
    }
    const pole = pos.length / 3
    vertex([x,y+ry,z], tint)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m - 1; j++) {
        const a = k + 1 + i + n*j, b = k + 1 + (i+1)%n + n*j
        if (j === 0) indices.push(k,a,b)
        if (j === m - 2) indices.push(a,pole,b)
        else indices.push(a,a+n,b, b,a+n,b+n)
      }
    }
  }
  function finish(name) {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3))
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col,3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(tex,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    const mesh = new THREE.Mesh(geo, atlas.material)
    mesh.castShadow = mesh.receiveShadow = true
    mesh.name = name
    return mesh
  }
  return {box, quad, tube, oval, finish}
}

function shop(atlas, index) {
  const {box, quad, tube, finish} = batch(atlas)
  const [title, , base, , stripe, kind, floors] = atlas.stores[index]
  const rand = seed(4542 + index * 641)
  const style = [1,0,3,2,0,1,2,3,1,0,2,3][index]
  const trim = ['#f0edde', '#ead1ae', '#ded5b7', '#d8e4d8'][style]
  const old=atlas.region.theme==='old',ice=atlas.region.theme==='ice';
  const wash=old?['#ada69d','#d6c9aa','#dec9a5','#a6a6a1'][style]:atlas.region.id==='hz'?'#fffaf0':atlas.region.id==='sh'?['#af6047','#c79372','#c17d55','#988670'][style]:['#fffef4','#ffead2','#dfba9d','#d3e9ea'][style]
  const roof = 4.13 + (floors-1)*3.1
  const post = kind === 'garage' ? steel : '#9a9b8d'
  box(0,0.12,-3.78, 9.97,0.24,8.26,'#817f71')
  box(0,2.14,-4.14, 9.81,3.97,7.82,wash,undefined,'wall')
  box(0,1.58,-0.22, 9.23,2.74,0.11,ink,'store'+index)
  for (const x of [-4.76, 4.76]) {
    box(x,2.13,-0.1, 0.41,4.03,0.64,trim)
    box(x,0.61,-0.08, 0.44,0.94,0.68,post)
  }
  for (const x of (kind === 'garage' || kind === 'shutter' ? [kind === 'garage' ? -1.57 : 1.36] : [-2.76,-0.78,0.78,2.76])) {
    box(x,1.59,-0.12,0.064,2.76,0.15,post)
  }
  box(0,3.54,0, 9.36,1.27,0.53,steel,'shop'+index)
  box(0,4.17,0, 9.63,0.085,0.7,trim)
  box(0,2.91,0, 9.4,0.066,0.62,base)
  if (![2,6,9].includes(index)) {
    const n = index % 2 ? 15 : 13
    for (let j = 0; j < n; j++) {
      const c = j%2 && index !== 3 ? paper : stripe
      const a = (j/n - 0.5)*8.97, b = ((j+1)/n - 0.5)*8.97
      quad([a,2.49,1.56],[b,2.49,1.56],[b,2.91,0.14],[a,2.91,0.14],c)
      quad([a,2.91,0.14],[b,2.91,0.14],[b,2.49,1.56],[a,2.49,1.56],c)
      quad([a,2.31,1.56],[b,2.31,1.56],[b,2.49,1.56],[a,2.49,1.56],c)
      quad([a,2.31,1.56],[(a+b)/2,2.21,1.56],[b,2.31,1.56],[a,2.33,1.56],c)
    }
    for (const x of [-4.42, 4.42]) tube([x,2.04,0],[x,2.46,1.54],0.035,0.035,steel,5)
  }
  // The signs that hang across the sidewalk are readable from either direction.
  if (index !== 4 && index !== 10) {
    const x = index % 2 ? -4.36 : 4.38
    for (const y of [3.77, 6.01]) box(x,y,0.81, 0.11,0.093,1.51,steel)
    box(x,4.87,0.96, 0.29,2.69,1.07,base,undefined,'side'+index)
  }
  for (let j = 0; j < floors-1; j++) {
    const y = 4.13 + j*3.1
    box(0,y+1.55,-3.98,9.83,3.1,7.95,wash,'floor'+style,'wall')
    box(0,y,-3.97,9.94,0.12,8.1,trim)
    for (const x of [-3.285,0,3.285]) box(x,y+0.735,0.048,2.35,0.075,0.18,trim)
    const side = (index+j) % 2 ? -1 : 1
    if (index % 3 !== 0 || j % 2 === 0) {
      const x = side*1.68
      box(x,y+1.08,0.195,0.86,0.53,0.43,'#d5d2bd','ac')
      box(x,y+0.785,0.19,0.93,0.068,0.52,steel)
      tube([x+0.38,y+1.13,0.18],[x+0.6,y+0.69,0.04],0.042,0.032,'#a8a797',5)
    }
    if ((index + j) % 3 !== 2) {
      const x = -side*(j%2 === 0 ? 1.64 : 3.28), w = j%2 === 0 ? 6.15 : 2.71
      const left = x-w/2, right = x+w/2
      box(x,y+0.17,0.5, w,0.2,1.14,trim)
      box(x,y+0.47,1.01, w,0.44,0.12,style === 2 ? '#a97156' : wash)
      box(x,y+1.22,1.01, w+0.06,0.075,0.075,steel)
      for (const a of [left, right]) {
        box(a,y+0.71,0.54,0.09,0.86,0.99,trim)
        box(a,y+1.22,0.54,0.075,0.075,0.99,steel)
      }
      for (let a = left; a < right; a += 0.31) box(a,y+0.94,1.01,0.031,0.57,0.031,steel)
      if (rand() < 0.62) {
        box(x,y+2.31,0.86,w,0.028,0.028,steel)
        for (let a = left + 0.46; a < right - 0.33; a += 0.8) {
          const c = ['#3f759c','#e65930','#eee9d9','#a7d9d4','#e7ae3b'][Math.floor(rand()*5)]
          if (rand() < 0.62) {
            box(a,y+1.94,0.86,0.49,0.74,0.052,c)
            box(a,y+2.19,0.86,0.743,0.226,0.058,c)
          } else {
            box(a,y+1.83,0.86,0.602,0.98,0.048,c)
            box(a,y+1.43,0.86,0.607,0.06,0.055,paper)
          }
        }
      }
    }
  }
  const pipe = index%2 === 0 ? -4.69 : 4.69
  tube([pipe,0.25,0.23],[pipe,roof,0.23],0.073,0.073,'#9ba5a1')
  box(0,roof,-3.99,10.02,0.23,8.62,trim)
  if (old || atlas.region.id==='hz' || style === 2 || index === 0 || index === 7) {
    const x = 4.99
    quad([-x,roof+0.08,0.52],[x,roof+0.08,0.52],[x,roof+1.82,-3.91],[-x,roof+1.82,-3.91],'#ffffff','tiles')
    quad([x,roof+0.08,-8.34],[-x,roof+0.08,-8.34],[-x,roof+1.82,-3.91],[x,roof+1.82,-3.91],'#ffffff','tiles')
    for (const a of [-x,x]) {
      const dir = Math.sign(a)
      quad([a,roof,-3.91+dir*4.43],[a,roof,-3.91-dir*4.43],[a,roof+1.8,-3.91],[a,roof+1.8,-3.91],wash)
    }
    tube([-5,roof+1.82,-3.91],[5,roof+1.82,-3.91],0.16,0.16,steel)
  } else {
    box(0,roof+0.32,-0.09,9.82,0.47,0.24,wash)
    box(0,roof+0.58,-0.09,9.96,0.09,0.34,trim)
    box(1.93,roof+0.89,-5,3.16,1.72,3.07,wash)
    box(1.93,roof+1.8,-5,3.4,0.12,3.21,trim)
    tube([-2.7,roof,-1.8],[-2.7,roof+1.61,-1.8],0.88,0.88,'#909e9e',12)
    for (const h of [0.36,1.24,1.61]) tube([-2.7,roof+h,-1.8],[-2.7,roof+h+0.06,-1.8],0.92,0.92,'#cbd9d3',12)
  }
  if(old){
    box(0,4.03,.88,10,.21,1.6,'#48362c')
    box(0,4.17,1.44,10.1,.12,.55,'#967449')
    for(const x of [-4.75,4.75]){
     box(x,1.99,1.28,.24,3.88,.24,'#952714')
     box(x,.32,1.28,.41,.44,.4,'#747071')
    }
  }
  if(ice){
   box(0,4.09,.61,10,.23,1.5,'#fcfeff')
   box(0,roof+.18,-3.99,10.02,.19,8.62,'#f1feff')
  }
  return finish(title)
}

function stall(atlas, i) {
  const {box, tube, quad, oval, finish} = batch(atlas)
  const [name, shade, light, dark] = BOOTHS[i]
  const rand = seed(479 + 1789 * i)
  const wood = '#af6e31', pale = '#deae66'
  // Wheeled produce stand, wicker trays and painted card.
  for (const x of [-1.21,1.21]) {
    for (const z of [-0.29,-1.07]) box(x,0.46,z,0.09,0.72,0.09,steel)
    tube([x-0.065,0.226,-0.61],[x+0.065,0.226,-0.61],0.23,0.23,ink,10)
  }
  box(0,0.62,-0.66,2.94,0.46,1.06,wood)
  box(0,0.86,-0.66,3.04,0.11,1.18,pale)
  for (const h of [0.41,0.65]) box(0,h,-0.122,2.91,0.07,0.055,pale)
  for (let j = 0; j < 3; j++) {
    const x = j - 1
    const paint = j === 1 ? '#d98d34' : shade
    box(x,0.98,-0.64,0.98,0.18,1,paint)
    box(x,1.07,-0.66,0.96,0.03,0.96,'#673d27')
    for (const z of [-0.13,-1.14]) box(x,1.074,z,0.985,0.075,0.052,paint)
    for (const a of [-0.46,0.46]) box(x+a,1.076,-0.64,0.063,0.11,1,paint)
    const melon = (j === 0 && i === 2) || (j !== 2 && i === 0)
    const n = melon ? 2 : 3
    for (let k = 0; k < n*n + 2; k++) {
      const peak = k >= n*n
      const a = x + (peak ? k%2 * 0.35 - 0.175 : ((k%n + 0.5)/n - 0.5)*0.85)
      const b = -0.62 + (peak ? 0 : ((Math.floor(k/n)+0.5)/n-0.5)*0.87)
      const size = (melon ? 0.197 : 0.126)*(0.94 + rand()*0.18)
      const c = melon ? (k%2 ? '#53992c' : '#348438') : (rand() < 0.45 ? light : dark)
      oval(a, 1.05 + size * (peak ? 2.19 : 0.84), b, size, size, size*1.08, c, melon ? 7 : 5, melon ? 5 : 3)
    }
  }
  box(0.04,0.75,-0.038,1.42,0.54,0.062,pale,'stall'+i)
  box(0.01,0.76,-1.92,2.64,1.04,0.72,shade)
  for (const y of [0.24,0.58,0.92,1.26]) box(0.01,y,-1.93,2.71,0.05,0.8,pale)
  const cx = i%2 ? 0.28 : -0.28, z = -1.26
  tube([cx,0,z],[cx,3.09,z],0.051,0.034,steel)
  tube([cx,2.93,z],[cx,3.13,z],0.098,0.085,shade)
  for (let j = 0; j < 12; j++) {
    const a = TAU*j/12, b = TAU*(j+1)/12
    const pt = (angle,r,y) => [cx+Math.cos(angle)*1.78*r, y, z+Math.sin(angle)*1.45*r]
    const A = pt(a,1,2.41), B = pt(b,1,2.41), C = pt(b,0.036,3.005), D = pt(a,0.036,3.005)
    const tint = j%2 ? '#fff5ce' : shade
    quad(B,A,D,C,tint)
    quad(A,B,C,D,tint)
    quad(pt(b,1,2.19),pt(a,1,2.19),A,B,tint)
    quad(pt(a,1,2.19),pt(b,1,2.19),B,A,tint)
    if (j%2 === 0) tube([cx,2.29,z],pt(a,0.74,2.56),0.014,0.014,steel,4)
  }
  return finish(name)
}

function tree(atlas, i) {
  const {tube, oval, finish} = batch(atlas)
  const rand = seed(89171 + i*6327)
  const trunk = '#725541'
  const paint = '#dfddbe'
  const color = [
    ['#356539','#52772b','#669930','#92b135'],
    ['#1f643e','#428444','#5f9e48','#80ba50'],
    ['#566524','#7d942b','#9fb135','#bfcb44'],
    ['#295e43','#36733f','#5f943e','#7ca744'],
  ][i]
  const h = [4.22,4.95,4.57,5.15][i]
  if(atlas.region.id==='hrb'){
    tube([0,0,0],[0,6.5,0],.25,.1,trunk)
    for(let j=0;j<4;j++){
     const y=1.3+j*1.16,rad=1.95-j*.29;
     tube([0,y,0],[0,y+2.65,0],rad,.03,'#196067',9)
     tube([0,y+.31,0],[0,y+2.7,0],rad*.98,.042,'#effbff',9)
    }
    return finish('雪松'+i)
  }
  if(atlas.region.id==='bj'&&i!==1)color.splice(0,4,'#ce581a','#dd7721','#efaa24','#ffc632')
  if(atlas.region.id==='hz'&&i===2)color.splice(0,4,'#cc658a','#f397b2','#faadbb','#ffd3d8')
  const tilt = rand()*0.43 - 0.215
  tube([0,0,0],[0,1.07,0],0.238,0.19,paint,9)
  tube([0,1.07,0],[tilt,3.31,0],0.195,0.148,trunk,9)
  tube([tilt,3.21,0],[-tilt,h+0.76,0],0.16,0.073,trunk,8)
  for (let j = 0; j < 6; j++) {
    const angle = TAU*(j+rand()*0.3)/6
    const x = Math.cos(angle), z = Math.sin(angle)
    const mid = [0.76*x, 2.96+rand()*0.45, z*0.76]
    const y = h + rand()*0.82 - 0.56
    tube([tilt,2.05+rand()*0.68,0], mid,0.11,0.075,trunk,6)
    tube(mid,[x*1.27,y,1.27*z],0.081,0.041,trunk,5)
    const radius = 0.85 + rand()*0.49
    oval(x*1.26,y,1.26*z,radius,1.09,radius,color[j%2],8,5,rand)
    oval(x*1.43,y+0.62,1.43*z,radius*0.85,0.87,radius*0.91,color[j%2+1],7,4,rand)
    oval(x*1.81,y+0.15,1.81*z,0.8,0.61,0.7,color[j%2+1],5,3,rand)
  }
  for (let j = 0; j < 4; j++) {
    const a = TAU * (j+0.42)/4
    oval(Math.cos(a)*0.86,h+1.15+rand()*0.6,Math.sin(a)*0.86,1.19,1.08,1.18,color[2+j%2],8,5,rand)
  }
  oval(0,h+1.82,0,1.29,1.04,1.29,color[3],8,5,rand)
  return finish('行道树'+i)
}

function lamp(atlas, i) {
  const {box, tube, oval, finish} = batch(atlas)
  const iron = '#334957', gold = '#f3af32', cinnabar = '#ef2a16'
  const h = i ? 6.87 : 6.52
  tube([0,0,0],[0,0.37,0],0.24,0.19,iron,8)
  tube([0,0.36,0],[0,1.32,0],0.146,0.122,iron,8)
  tube([0,1.31,0],[0,h,0],0.087,0.059,iron,8)
  for (const y of [0.37,1.3,h-1.63]) tube([0,y,0],[0,y+0.057,0], y<2?0.184:0.103, y<2?0.184:0.103,gold,8)
  tube([0,h-0.047,0],[0,h+0.42,0.66],0.062,0.057,iron)
  tube([0,h+0.42,0.66],[0,h+0.42,1.89],0.057,0.049,iron)
  tube([0,h-0.66,0],[0,h+0.42,1.49],0.034,0.034,iron)
  oval(0,h+0.393,2.11,0.24,0.116,0.53,iron,8,4)
  oval(0,h+0.327,2.11,0.208,0.092,0.452,'#fff9d4',8,4)
  const y = h - 1.44
  box(0,y,0,2.06,0.085,0.085,iron)
  for (const dir of [-1,1]) {
    const x = 0.637*dir
    tube([0,y+0.35,0],[dir*0.45,y,0],0.031,0.031,iron,5)
    tube([x,y-0.19,0],[x,y,0],0.021,0.021,iron,5)
    oval(x,y-0.514,0,0.39,0.345,0.39,cinnabar,10,6)
    for (const a of [0.22,0.854]) tube([x,y-a,0],[x,y-a+0.059,0],0.188,0.188,gold,10)
    tube([x,y-1.21,0],[x,y-0.835,0],0.064,0.03,'#e24415',6)
    tube([x,y-0.987,0],[x,y-0.932,0],0.055,0.055,gold,6)
  }
  return finish('沿江路灯'+i)
}

export function createStreetKit(region) {
  const atlas = paintAtlas(region)
  function family(factory, n) {
    const cache = []
    return (index = 0) => {
      const i = ((Math.floor(index)%n)+n)%n
      if (!cache[i]) cache[i] = factory(atlas, i)
      return cache[i].clone()
    }
  }
  return {
    shop: family(shop, STORES.length),
    stall: family(stall, BOOTHS.length),
    tree: family(tree, 4),
    lamp: family(lamp, 2),
  }
}
