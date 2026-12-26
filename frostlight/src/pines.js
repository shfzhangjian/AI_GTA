import * as T from 'three'

// Each tier is a closed whorl. Its lowest ring forms a sawtooth fringe of
// hanging needles. Two more rings describe the overhang and crest of the snow.
const types = [
  {boughs: [6, 6, 5, 5, 4, 3], cap: .78, width: 1.00, seed: 217},
  {boughs: [6, 5, 5, 4, 4, 4], cap: .75, width: .96, seed: 549},
  {boughs: [5, 5, 5, 4, 4, 3, 3], cap: .8, width: .97, seed: 884}
]
function spruce({boughs, cap, width, seed}) {
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
  const pos = [], rgb = [], indices = []
  const color = new T.Color()
  const lean = (rand() - .5) * .048
  function vertex(angle, r, y, tint, light = 1) {
    const index = pos.length / 3
    pos.push(Math.sin(angle) * r + y*y*lean, y, Math.cos(angle) * r)
    color.set(tint).multiplyScalar(light)
    rgb.push(color.r, color.g, color.b)
    return index
  }
  function band(lo, hi) {
    for (let j = 0; j < lo.length; ++j) {
      const k = (j+1) % lo.length
      if (typeof hi === 'number') indices.push(lo[j], lo[k], hi)
      else if (j % 2) indices.push(lo[j],lo[k],hi[k], lo[j],hi[k],hi[j])
      else indices.push(lo[j],lo[k],hi[j], lo[k],hi[k],hi[j])
    }
  }
  const foot = [], stem = []
  for (let j = 0; j < 5; ++j) {
    const a = j * Math.PI * .4
    foot.push(vertex(a, .029, 0, 0x41273a))
    stem.push(vertex(a, .012, .64, 0x80464b))
  }
  band(foot, stem)
  for (let k = 0; k < boughs.length; ++k) {
    const n = boughs[k]
    const t = k / (boughs.length - 1)
    const base = .119 + t * (cap - .119) + (rand()-.5)*.025
    const radius = width * (.21 - t*.146) * (.94 + rand()*.1)
    const phase = k*2.39996 + rand()*.24
    const top = Math.min(1, base + .308 - t*.041)
    const underside = vertex(0,0,base+.061,0x071f30)
    const apex = vertex(0,0,top,t > .95 ? 0xf4fdff : 0x6689ad)
    const hanging=[], hedge=[], cornice=[], crest=[]
    for (let j = 0; j < n*2; ++j) {
      const tip = !(j % 2)
      const a = phase + (j + (rand() - .5)*.32) * Math.PI/n
      const r = radius * (tip ? .83 + .21*rand() : .40 + .26*rand())
      const y = base + (tip ? -.053*rand() : .024 + .04*rand())
      const h = (.038+.033*rand()) * (1-.28*t)
      const shade = .78 + .24*rand()
      hanging.push(vertex(a,r,y, tip ? 0x12615f : 0x08263b,shade))
      const edge = (angle, rad, height) => {
        hedge.push(vertex(angle,rad,height,tip ? 0x24857a : 0x0d4855,shade))
        cornice.push(vertex(angle,rad,height,tip ? 0xa1c8ed : 0x435f84,shade))
      }
      if(tip) {
        const span = (Math.PI/n)*(.167 + rand()*.17)
        edge(a-span,r*.945,y+h)
        edge(a+span,r*.923,y+h+.032*(rand()-.5))
      } else edge(a,r*.77,y+h+.015)
      crest.push(vertex(a+.034,r*(tip ? .874 : .62),y+h+.039+rand()*.019, tip ? 0xf3fdff : 0x94b7db,shade))
    }
    for (let j = 0; j < hanging.length; ++j)
      indices.push(underside,hanging[(j+1)%hanging.length],hanging[j])
    // Two points at the snow lip round off each branch, with just one
    // central point below it for the needles and one above for the ridge.
    for(let i=0;i<n;i++){
      const a=2*i,b=a+1,c=(a+2)%(2*n)
      const e=3*i,f=e+1,g=e+2,h=(e+3)%(3*n)
      indices.push(hanging[a],hedge[f],hedge[e],hanging[a],hanging[b],hedge[f],
        hanging[b],hedge[g],hedge[f],hanging[b],hanging[c],hedge[h],hanging[b],hedge[h],hedge[g])
      indices.push(cornice[e],cornice[f],crest[a],cornice[f],cornice[g],crest[a],
        cornice[g],crest[b],crest[a],cornice[g],cornice[h],crest[c],cornice[g],crest[c],crest[b])
    }
    band(crest,apex)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

export function createPines(scene) {
  const groups = types.map(()=>[])
  function add(x,z,h,y=0) {
    const p = Math.sin(x*.427 + z*1.733 + h*.517)*971.321
    const q = p - Math.floor(p)
    const m = new T.Matrix4().makeRotationY(q*18.85)
    m.scale(new T.Vector3(h,h,h)).setPosition(x,y,z)
    groups[Math.floor(q*groups.length)].push(m)
  }
  function flush() {
    const material = new T.MeshStandardMaterial({vertexColors:true,roughness:.91})
    groups.forEach((list,i)=>{
      if (!list.length) return
      const tree = new T.InstancedMesh(spruce(types[i]),material,list.length)
      tree.name = 'Winter spruce '+(i+1)
      list.forEach((matrix,j)=>tree.setMatrixAt(j,matrix))
      tree.computeBoundingSphere()
      tree.matrixAutoUpdate=false
      scene.add(tree)
      list.length=0
    })
  }
  return {add, flush}
}
