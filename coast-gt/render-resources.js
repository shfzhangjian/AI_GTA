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
