import {DEFS} from './sim.js'
// Screen-space symbology replaces illegible silhouettes at strategic distances.
export function overlay(a,g){
 const w=a.world,now=a.state.time
 const cells=new Set()
 if(a.state.defense){
   const d=a.state.defense
   const h=a.state.entities.find(u=>u.team===0&&u.kind==='hq')
   if(h){
     const q=w.screen(h.x,h.z),b=w.screen(d.x,d.z)
     const angle=Math.atan2(b.y-q.y,b.x-q.x),l=Math.min(Math.hypot(b.x-q.x,b.y-q.y),w.h*.31)
     g.save();g.translate(q.x,q.y);g.rotate(angle);g.fillStyle='#ff8449'
     for(let j=0;j<3;j++){const k=l-j*10-now*22%10;g.beginPath();g.moveTo(k,0);g.lineTo(k+10,9);g.lineTo(k+10,-9);g.fill()}
     g.restore()
   }
   const boss=a.state.entities.find(e=>e.boss)
   if(boss){
     const q=w.screen(boss.x,boss.z,boss.y)
     g.save();g.fillStyle='#46120a';g.fillRect(q.x-38,q.y-56,76,21)
     g.font='bold 12px system-ui';g.textAlign='center';g.fillStyle='#ffbd75';g.fillText('重装首领',q.x,q.y-41);g.restore()
   }
 }
 const selected=a.chosen[0]
 const own=a.own
 const truck=selected?.kind==='hauler'
 if(truck||!document.getElementById('ledger').hidden){
   for(const e of own)if(e.kind==='hauler'){
     const dest=w.units.get(e.delivery)?.e
     if(!dest)continue
     const p=w.screen(e.x,e.z),b=w.screen(dest.x,dest.z)
     g.save();g.strokeStyle=e.load?'#ffde68':'#78ffdb';g.lineWidth=1.6
     g.setLineDash([6,7]);g.lineDashOffset=-now*15
     g.beginPath();g.moveTo(p.x,p.y);g.lineTo(b.x,b.y);g.stroke();g.restore()
   }
 }
 if(['jammer','usv','drone','sam'].includes(selected?.kind)){
   const {x,y}=w.screen(selected.x,selected.z)
   const r=DEFS[selected.kind].range*w.ppm
   g.save();g.beginPath();g.ellipse(x,y,r,r*.64,0,0,Math.PI*2);g.strokeStyle='#86ffdcab';g.setLineDash([7,6]);g.stroke();g.restore()
 }
 for(const {root,e} of w.units.values()){
   const d=DEFS[e.kind],tiny=d.r*root.scale.x*w.ppm<(d.r<.6?1.15:4.1),spot=e.spot>now&&e.team!==a.team,active=a.ids.includes(e.id)
   if(!tiny&&!spot&&e.kind!=='hauler')continue
   const {x,y}=w.screen(root.position.x,root.position.z,root.position.y)
   if(x<0||x>w.w||y<0||y>w.h)continue
   const index=Math.round(x/11)+':'+Math.round(y/11)
   if(!active&&cells.has(index))continue
   cells.add(index)
   g.save();g.translate(x,y)
   if(tiny){
     if(e.air)g.rotate(Math.PI-root.rotation.y)
     const r=active?6:d.building?5:e.air||e.naval?4:3
     g.lineWidth=1.3;g.strokeStyle='#00121ff0';g.fillStyle=active?'#fff':e.team===a.team?'#6ae6ff':'#ff7452'
     g.beginPath()
     if(e.air){g.moveTo(0,-r*1.4);g.lineTo(r,r);g.lineTo(0,r*.5);g.lineTo(-r,r)}
     else if(d.building)g.rect(-r,-r,r*2,r*2)
     else if(e.naval){g.moveTo(-2*r,-.5*r);g.lineTo(r*2,-.5*r);g.lineTo(r,r);g.lineTo(-r,r)}
     else g.arc(0,0,r,0,Math.PI*2)
     g.closePath();g.fill();g.stroke()
   }
   if(spot){
     g.fillStyle='#ffbf51';g.beginPath();const z=-Math.max(9,d.height*w.ppm)
     g.moveTo(-4,z-5);g.lineTo(4,z-5);g.lineTo(0,z);g.fill()
   }
   if(e.kind==='hauler'&&!tiny&&w.ppm>3&&(active||truck||!document.getElementById('ledger').hidden)){
     const h=-d.height*root.scale.y*w.ppm-22
     g.fillStyle='#071829cc';g.fillRect(-40,h-4,80,20);g.fillStyle='#a3ffde'
     g.font='600 12px system-ui';g.textAlign='center';g.fillText(e.status+'  '+e.load,0,h+10)
   }
   g.restore()
 }
}
