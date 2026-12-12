// Browser-side key driver. The actual Game receives the same held keys and keydown actions as an interactive run.
export function driver(g){
 const state={entered:false,turning:0,leftCar:false,exitAt:0,clearAt:0,stopping:false}
 const set=(...codes)=>{g.keys.clear();for(let k of codes)if(k)g.keys.add(k)}
 const drive=()=>{
   const v=g.player.speed,x=g.p.x,z=g.p.z,stage=g.stage
   if(g.time<1.4)return
   if(!state.entered){g.key('KeyF');state.entered=true}
   if(g.time<1.85)return
   if(stage===5){
    if(g.driving){
     set('Space')
     if(Math.abs(v)<.2){g.key('KeyF');state.exitAt=g.time;state.leftCar=true;set()}
    }else if(g.time>state.exitAt+.83)set('KeyJ')
    return
   }
   if(stage===6&&!g.driving){
    if(!state.clearAt)state.clearAt=g.time
    set();if(g.time>state.clearAt+1.15)g.key('KeyF');return
   }
   if(stage===7){set('Space');return}
   if(stage<3){set('KeyW');return}
   if(!state.turning&&z< -65.8)state.turning=1
   if(state.turning===1){
    if(g.player.a<-1.4)state.turning=2
    set('KeyW',state.turning===1?'KeyD':'')
   }else if(state.turning===2){
    const desired=-Math.PI/2+Math.max(-.44,Math.min(.44,(z+76)/15))
    const diff=desired-(g.player.a+.115*g.steer)
    set('KeyW',diff<-.075?'KeyD':diff>.075?'KeyA':'')
   }else set('KeyW')
 }
 return drive
}
