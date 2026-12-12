import {size} from './map.js'
export const road=t=>t?.id==='road'||t?.id==='bridge'
export const ns=i=>[i-size,i%size===size-1?-1:i+1,i+size,i%size===0?-1:i-1]
export function layout(tiles,i){
 const t=tiles[i]
 if(!t)return null
 const mask=ns(i).reduce((m,n,b)=>m+(road(tiles[n])?1<<b:0),0)
 let name=t.id,angle=t.rot||0,stays=false,scale=1
 if(t.id==='road'){name='rd'+mask;angle=0}
 else if(t.id==='bridge'){
    name='span'
    angle=(mask&10)&&!(mask&5)?1:0
    stays=Math.floor(i/size)===19&&mask===5&&[i-size,i+size].every(n=>!road(tiles[n-1])&&!road(tiles[n+1]))
    if((mask&10)&&(mask&5)){name='rd'+mask;angle=0}
 }else{
   if(['flat','villa','high','office'].includes(t.id)&&((i*193+37)%421)%3===0)name+='2'
   scale=1+(t.level-1)*.135
   if(['high','office','flat'].includes(t.id))scale*=.88+((i*37)%19)*.014
 }
 return {name,angle,stays,scale}
}
export function autoAngle(tiles,i){
 const adj=ns(i)
 for(const k of [2,1,3,0])if(road(tiles[adj[k]]))return (2-k+4)%4
 return 0
}
