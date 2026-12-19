import * as T from 'three'
export const boneNames=[
 'Root','Hips','Spine','Chest','Neck','Head',
 'LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand',
 'LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase',
 'TailBase','TailMid','TailEnd'
]
export function makeRunner(game,id){
 const count=game.bones(),stride=count*7+1
 const data=new Float32Array(game.memory.buffer,game.skin(id),game.vertexCount()*7)
 const triangles=new Uint32Array(game.memory.buffer,game.faces(),game.indexCount())
 const bind=new Float32Array(game.memory.buffer,game.restPose(),stride)
 const pose=new Float32Array(game.memory.buffer,game.skeletons()+id*stride*4,stride)
 const parents=new Int32Array(game.memory.buffer,game.parents(),count)
 if(count!==boneNames.length)throw Error('Skeleton layout differs from runtime')
 const positions=[],weights=[],idx=[],colors=[],color=new T.Color()
 for(let n=0;n<data.length;n+=7){
    positions.push(data[n],data[n+1],data[n+2])
    idx.push(data[n+3],data[n+4],0,0)
    weights.push(1-data[n+5],data[n+5],0,0)
    color.setHex(data[n+6]);colors.push(color.r,color.g,color.b)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(idx,4))
 geo.setIndex(Array.from(triangles))
 geo.computeVertexNormals()
 const material=new T.MeshStandardMaterial({roughness:.7,vertexColors:true,side:T.DoubleSide})
 const mesh=new T.SkinnedMesh(geo,material)
 mesh.name='WindSprint_'+id
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true
 const bones=boneNames.map(name=>{const b=new T.Bone();b.name=name;return b})
 const world=new T.Vector3(),inv=new T.Quaternion()
 function apply(frame){
    for(let j=0;j<count;j++){
        const b=bones[j],p=parents[j]
        b.position.fromArray(frame,j*7)
        b.quaternion.fromArray(frame,j*7+3)
        if(p>=0){
            inv.fromArray(frame,p*7+3).invert()
            b.position.sub(world.fromArray(frame,p*7)).applyQuaternion(inv)
            b.quaternion.premultiply(inv)
        }
    }
 }
 bones.forEach((b,j)=>(parents[j]<0?mesh:bones[parents[j]]).add(b))
 apply(bind)
 mesh.updateMatrixWorld(true)
 mesh.bind(new T.Skeleton(bones))
 function update(hide=false){
    mesh.visible=!hide&&!!pose[stride-1]
    if(mesh.visible)apply(pose)
 }
 return {mesh,bones,update,bindOffsets:bones.map(b=>b.position.toArray())}
}
