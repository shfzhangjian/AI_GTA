import * as T from 'three'

export function disposeTree(root, shared=[]){
 const geometries=new Set(),materials=new Set(),textures=new Set()
 root.traverse(object=>{
  if(object.isInstancedMesh)object.dispose()
  if(object.geometry)geometries.add(object.geometry)
  for(const material of (Array.isArray(object.material)?object.material:[object.material])){
   if(!material)continue
   materials.add(material)
   for(const value of Object.values(material)){
    if(value?.isTexture&&!shared.includes(value))textures.add(value)
   }
  }
 })
 for(const geometry of geometries)geometry.dispose()
 for(const material of materials)material.dispose()
 for(const texture of textures)texture.dispose()
 root.removeFromParent()
}

export function ribbon(group,mat,steps,bands,fn,shadow=false){
 const pos=[],uv=[],rgb=[],idx=[]
 for(let i=0;i<=steps;i++)for(let j=0;j<=bands;j++){
  let [p,u,v,c]=fn(i,j)
  pos.push(p.x,p.y,p.z);uv.push(u,v)
  if(c)rgb.push(...c)
  if(i*j){let a=i*(bands+1)+j,b=a-1,d=b-bands-1,e=d+1;idx.push(d,e,b,b,e,a)}
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(rgb.length)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals()
 let o=new T.Mesh(g,mat);o.receiveShadow=true;o.castShadow=shadow;group.add(o)
 return o
}
