import * as T from 'three'
export function bindKit(rig,pack){
  const {root:base,skeleton}=rig
  const {raw,m,n}=pack
  const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0))
  const data=new DataView(bytes.buffer)
  const palette=m.map(hex=>new T.Color('#'+hex))
  const geom=new T.BufferGeometry(),points=[],colors=[],ids=[],weights=[]
  for(let k=0;k<10*n;k+=10){
    for(let a=0;a<6;a+=2)points.push(data.getInt16(k+a,true)/6000)
    colors.push(...palette[bytes[k+6]].toArray())
    ids.push(bytes[k+7],bytes[k+8],0,0)
    const w=bytes[k+9]/255
    weights.push(w,1-w,0,0)
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
  geom.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  geom.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,n*10),1))
  geom.computeVertexNormals()
  const skin=new T.SkinnedMesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.75}))
  base.add(skin)
  skin.bind(skeleton,base.matrixWorld.clone())
  skin.frustumCulled=false
  return skin
}
