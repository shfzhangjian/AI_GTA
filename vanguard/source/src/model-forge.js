import * as T from 'three'

// All parts with the same motion share a single vertex-coloured mesh, including
// inset light strips. Display instances can share geometry and material.
const armor = new T.MeshStandardMaterial({
  vertexColors: true, roughness: 0.61, metalness: 0.13,
})
armor.onBeforeCompile = shader => {
  shader.vertexShader = 'attribute float radiance; varying float lamp;\n' + shader.vertexShader.replace(
    '#include <color_vertex>', '#include <color_vertex>\n lamp = radiance;'
  )
  shader.fragmentShader = 'varying float lamp;\n' + shader.fragmentShader.replace(
    '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += lamp * vColor.rgb;'
  )
}

const colors = new Map()
const Y = new T.Vector3(0, 1, 0)
export const TAU = Math.PI * 2
export const sides = [-1, 1]
export function lit(color, strength = 1.6) {return {color, strength}}
export function part(root, name = 'body', x = 0, y = 0, z = 0) {
  const b = new Forge()
  root._parts.push({b, name, x, y, z})
  return b
}
export function assembly() {
  const root = new T.Group()
  root._parts = []
  return root
}
export function finish(root, viewmodel = false) {
  for (const {b, name, x, y, z} of root._parts) {
    if (!b.p.length) continue
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3))
    g.setAttribute('radiance', new T.Float32BufferAttribute(b.l, 1))
    g.setIndex(b.indices)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    const mesh = new T.Mesh(g, armor)
    mesh.name = name
    mesh.position.set(x, y, z)
    mesh.castShadow = !viewmodel
    mesh.receiveShadow = !viewmodel
    mesh.frustumCulled = !viewmodel
    root.add(mesh)
  }
  delete root._parts
  return root
}

class Forge {
  p = []
  c = []
  l = []
  indices = []
  m = new T.Matrix4()
  at(x, y, z, rx, ry, rz, fn) {
    const prev = this.m
    const transform = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))
    this.m = prev.clone().multiply(transform.setPosition(x, y, z))
    fn()
    this.m = prev
  }
  face(color, points) {
    const id = color.color ?? color
    if (!colors.has(id)) colors.set(id, new T.Color(id))
    const c = colors.get(id), count = this.p.length / 3
    const m = this.m.elements
    for (const [x,y,z] of points) {
      this.p.push(
        x*m[0]+y*m[4]+z*m[8]+m[12],
        x*m[1]+y*m[5]+z*m[9]+m[13],
        x*m[2]+y*m[6]+z*m[10]+m[14],
      )
      this.c.push(c.r, c.g, c.b)
      this.l.push(color.strength || 0)
    }
    for (let i=2; i<points.length; i++) this.indices.push(count, count+i-1, count+i)
  }
  // Clockwise contours viewed from above, starting with the bottom ring.
  loft(color, rings, cap = true) {
    if (cap) this.face(color, rings[0])
    for (let k=1; k<rings.length; k++) {
      const a = rings[k-1], b = rings[k]
      for (let i=0; i<a.length; i++) {
        const j=(i+1)%a.length
        this.face(color, [a[i], b[i], b[j], a[j]])
      }
    }
    if (cap) this.face(color, [...rings[rings.length-1]].reverse())
  }
  // Custom tapered armour. Per level: y, width, depth, chamfer, x/z shift.
  shell(color,x,z,layers) {
    const bevel = layers.some(e => e[3])
    this.loft(color, layers.map(([y,w,d,c=0,dx=0,dz=0])=>{
      const l=x+dx-w/2, r=x+dx+w/2, f=z+dz+d/2, b=z+dz-d/2
      if (!bevel) return [[l,y,b],[r,y,b],[r,y,f],[l,y,f]]
      c=Math.min(c,w/2-0.0001,d/2-0.0001)
      return [
        [l+c,y,b],[r-c,y,b],[r,y,b+c],[r,y,f-c],
        [r-c,y,f],[l+c,y,f],[l,y,f-c],[l,y,b+c],
      ]
    }))
  }
  box(color,x,y,z,w,h,d,c=0,edge=0) {
    const a=y-h/2, b=y+h/2
    if (!edge) return this.shell(color,x,z,[[a,w,d,c],[b,w,d,c]])
    const e=Math.min(edge,w*.35,h*.47,d*.35)
    const bevel=[w-2*e,d-2*e,Math.max(c*.64,0)]
    this.shell(color,x,z,[[a,...bevel],[a+e,w,d,c],[b-e,w,d,c],[b,...bevel]])
  }
  lathe(color,x,z,layers,n=12,cap=true,offset=0) {
    this.loft(color,layers.map(([y,r,d=r])=>Array.from({length:n},(_,i)=>{
      const a=TAU*i/n+offset
      return [x+r*Math.cos(a),y,z+d*Math.sin(a)]
    })),cap)
  }
  cyl(color,x,y,z,r,h,n=12,top=r) {
    this.lathe(color,x,z,[[y-h/2,r],[y+h/2,top]],n,true,Math.PI/n)
  }
  rod(color,start,end,r,n=8,top=r) {
    const dir = new T.Vector3().fromArray(end).sub(new T.Vector3().fromArray(start))
    const h = dir.length(), prev = this.m
    const rot=new T.Quaternion().setFromUnitVectors(Y,dir.normalize())
    this.m=prev.clone().multiply(new T.Matrix4().makeRotationFromQuaternion(rot).setPosition(...start))
    this.cyl(color,0,h/2,0,r,h,n,top)
    this.m=prev
  }
  // Paint on a flat or sloped front panel using local xy coordinates.
  decal(color,pts,z=0) {
    const area = pts.reduce((a,[x,y],i)=>{
      const next=pts[(i+1)%pts.length]
      return a+x*next[1]-y*next[0]
    },0)
    const contour=pts.map(([x,y])=>[x,y,z])
    this.face(color,area<0?contour.reverse():contour)
  }
}

// Change construction frames before baking a part. Meshes keep identity scale,
// so rotation about a joint never scales the joint's parent or its siblings.
export function componentFrame(root, choose) {
  for (const item of root._parts) {
    const frame=choose(item.name)
    if(!frame)continue
    const [sx,sy,sz,dx=0,dy=0,dz=0]=frame
    item.x=item.x*sx+dx
    item.y=item.y*sy+dy
    item.z=item.z*sz+dz
    const a=item.b.p
    for(let i=0;i<a.length;i+=3) {
      a[i]*=sx
      a[i+1]*=sy
      a[i+2]*=sz
    }
  }
}
