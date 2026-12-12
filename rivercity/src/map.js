export const size=28
export const river=z=>z>=18&&z<=20
export function plan(mode='normal'){
 const tiles=Array(size*size).fill(null)
 function put(x,z,id,rot=0){tiles[x+z*size]={id,level:1,rot}}
 const vertical=(x,a,b)=>{for(let z=a;z<=b;z++)put(x,z,river(z)?'bridge':'road')}
 const street=(z,a,b)=>{for(let x=a;x<=b;x++)put(x,z,'road')}
 if(mode==='empty'){
   street(14,10,17);vertical(11,11,16);vertical(16,12,17)
   put(13,13,'hall');put(10,12,'power',1);put(10,13,'water',1);put(10,15,'recycle',2)
   return tiles
 }
 for(const z of [8,11,14,17])street(z,z===8?5:z===11?6:8,z===14?22:20)
 for(const x of [8,11,14,17,20])vertical(x,x===8?5:8,x===11||x===17?23:17)
 street(22,9,20)
 // Each pair of lots faces its closest avenue.
 const rows={
  9:['villa','flat','high','school','tech','high','flat','villa'],
  10:['villa','flat','shop','high','office','high','hospital','flat'],
  12:['school','high','office','park','landmark','office','high','flat'],
  13:['flat','shop','mall','hall','office','hotel','park','shop'],
  15:['flat','park','hotel','shop','high','mall','park','stadium'],
  16:['villa','shop','park','bus','park','shop','villa','villa']
 }
 for(const [z,ids] of Object.entries(rows))ids.forEach((id,j)=>put(9+j+Math.floor(j/2),+z,id,+z%3===0?2:0))
 for(const [x,z,id,r] of [
 [5,7,'power'],[6,7,'factory'],[7,7,'recycle'],[7,6,'water',1],[9,6,'solar',3],[9,7,'factory'],[10,7,'tech'],[5,9,'solar',2],[7,9,'factory',2],
 [12,7,'flat'],[13,7,'high'],[15,7,'flat'],[16,7,'high'],[18,7,'flat'],[19,7,'villa'],
 [7,12,'fire',1],[7,13,'shop',1],[7,14,'villa',1],[21,12,'flat',3],[21,13,'police',3],[21,15,'villa',3],[21,16,'shop',3],
 [10,21,'villa'],[12,21,'park'],[13,21,'villa'],[14,21,'shop'],[16,21,'park'],[18,21,'villa'],[19,21,'villa'],
 [12,23,'villa',2],[13,23,'villa',2],[15,23,'villa',2],[16,23,'villa',2]
 ])put(x,z,id,r||0)
 return tiles
}
