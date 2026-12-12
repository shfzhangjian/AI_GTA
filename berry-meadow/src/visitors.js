import * as T from 'three'

const styles=`
.bm-visitors{position:absolute;inset:0;overflow:hidden;pointer-events:none;isolation:isolate;z-index:1}
.bm-visitors .bm-guest{position:absolute;top:0;left:0;display:flex;flex-direction:column;align-items:center;gap:.32rem;width:max-content;line-height:1.35;will-change:transform}
.bm-guest .bm-name{display:flex;align-items:center;gap:.34rem;padding:.16rem .63rem .18rem .34rem;font-size:clamp(11px,.8rem,16px);max-width:min(36vw,11.5rem);color:#633c39;background:#fff8e6f5;border:2px solid #fffef9;box-shadow:0 2px 0 #76442245,0 .13rem .5rem #4b2f2338,inset 0 -2px 0 #ffd89980;border-radius:2rem;font-weight:900}
.bm-name span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;unicode-bidi:plaintext}
.bm-name::before{content:"";width:.75em;height:.75em;flex:none;background:var(--guest);border-radius:50%;box-shadow:inset 1px 2px 0 #ffffff7d,inset -1px -2px 0 #46152026,0 0 0 .075rem #7f43442e}
.bm-guest .bm-speech{position:relative;max-width:min(43vw,13rem);font-size:clamp(12px,.88rem,17px);font-weight:750;text-align:center;color:#603c3a;background:#fffefd;padding:.42rem .76rem;border-radius:1rem;border:.13rem solid var(--guest);box-shadow:0 .21rem .52rem #45372338;overflow-wrap:anywhere;unicode-bidi:plaintext;margin-bottom:.17rem}
.bm-guest .bm-speech::after{position:absolute;bottom:-.39rem;left:calc(50% - .34rem);content:"";width:.61rem;height:.61rem;background:#fffefd;transform:rotate(45deg);border-bottom:.13rem solid var(--guest);border-right:.13rem solid var(--guest)}
.bm-guest .bm-speech span{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.bm-visitors [hidden]{display:none}
`
const {clamp,damp}=T.MathUtils
function node(kind,cls,parent){
 const el=document.createElement(kind)
 el.className=cls
 parent.append(el)
 return el
}

// The exported dress, ribbons, cuffs and boots share three pink dyes.
// Ratios in linear RGB are constant even where the exporter baked in occlusion.
function dye(source,target,hex){
 const base=new T.Color(hex),trim=base.clone().multiplyScalar(.68)
 const edge=base.clone().lerp(new T.Color(0xffffff),.46)
 for(let i=0;i<source.count;i++){
  const r=source.getX(i),g=source.getY(i)/r,b=source.getZ(i)/r
  const tone=Math.abs(g-.133)<.008&&Math.abs(b-.269)<.01?base:
   Math.abs(g-.0505)<.005&&Math.abs(b-.158)<.01?trim:
   Math.abs(g-.418)<.01&&Math.abs(b-.528)<.01?edge:null
  if(!tone)continue
  const ao=tone===trim?r/.876:r
  target.setXYZ(i,tone.r*ao,tone.g*ao,tone.b*ao)
 }
 target.needsUpdate=true
}

export function createVisitors({scene,toy,shadow,project,walk}){
 const roster=new Map(),layer=document.createElement('div')
 layer.className='bm-visitors'
 node('style','',layer).textContent=styles
 function mount(){
  const hud=document.getElementById('hud')
  if(hud&&layer.parentNode!==hud)hud.prepend(layer)
 }
 function spawn(x,z,a){
  const group=new T.Group(),model=new T.Group(),shade=shadow(0,0,1.31,1.08),parts=[]
  function part(key,x,y){
   const pivot=new T.Group(),mesh=toy('farmer'+key)
   const source=mesh.geometry
   mesh.geometry=source.clone()
   parts.push([source,mesh.geometry])
   mesh.castShadow=false
   pivot.position.set(x,y,0);mesh.position.set(-x,-y,0)
   pivot.add(mesh);model.add(pivot)
   return pivot
  }
  const head=part('Head',0,1),body=part('Body',0,.573)
  const limbs=[1,-1].map(sign=>({
   sign,arm:part(sign===1?'ArmL':'ArmR',sign*.246,.881),
   leg:part(sign===1?'LegL':'LegR',sign*.144,.462)
  }))
  model.scale.setScalar(1.05)
  group.position.set(x,walk().height(x,z),z);group.rotation.y=a
  shade.position.set(x,group.position.y+.044,z)
  group.add(model);scene.add(group,shade)
  const tag=node('div','bm-guest',layer),bubble=node('div','bm-speech',tag)
  const words=node('span','',bubble),nick=node('span','',node('div','bm-name',tag))
  bubble.hidden=true
  return {group,model,shade,parts,head,body,limbs,tag,nick,bubble,words,until:0,
   stride:0,amount:0,phase:Math.random()*6.28,wave:0}
 }
 function remove(v){
  scene.remove(v.group,v.shade)
  v.tag.remove()
  for(const [,geo] of v.parts)geo.dispose()
 }
 function sync(list){
  const live=new Set()
  for(const {id,name,color,x,z,a} of list){
   if(id==null||!Number.isFinite(x)||!Number.isFinite(z))continue
   const face=Number.isFinite(a)?a:0
   const hex=/^#[a-f\d]{6}$/i.test(color)?color:'#ff85aa'
   let v=roster.get(id)
   if(!v){v=spawn(x,z,face);roster.set(id,v)}
   live.add(id)
   v.x=x;v.z=z;v.face=face
   if(v.name!==name){
    v.name=name
    v.nick.textContent=String(name||'小伙伴').slice(0,32)
   }
   if(v.hex!==hex){
    v.hex=hex
    v.tag.style.setProperty('--guest',hex)
    for(const [src,dst] of v.parts)dye(src.attributes.color,dst.attributes.color,hex)
   }
  }
  for(const [id,v] of roster)if(!live.has(id)){remove(v);roster.delete(id)}
  if(roster.size)mount()
  else layer.remove()
 }
 function say(id,text){
  const v=roster.get(id)
  if(!v||!text)return
  v.words.textContent=String(text).slice(0,160)
  v.bubble.hidden=false
  v.until=performance.now()+clamp(3500+v.words.textContent.length*100,3900,8000)
  v.wave=.8
 }
 function pose(v,dt,t){
  const {group,model,shade,head,body,limbs}=v,p=group.position
  const gap=Math.hypot(v.x-p.x,v.z-p.z)
  const snap=gap>3.6
  const alpha=snap||gap<.004?1:1-Math.exp(-13*dt)
  const step=snap?0:gap*alpha
  p.x+=(v.x-p.x)*alpha;p.z+=(v.z-p.z)*alpha
  const floor=walk().height(p.x,p.z)
  p.y=snap?floor:damp(p.y,floor,29,dt)
  const angle=v.face-group.rotation.y
  group.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-18*dt))
  shade.position.set(p.x,floor+.044,p.z)
  v.stride+=step*4.635
  v.amount=damp(v.amount,Math.min(1.18,step/Math.max(dt,.001)/3.38),15,dt)
  v.wave=Math.max(0,v.wave-dt)
  const s=Math.sin(v.stride),c=Math.cos(v.stride),k=v.amount
  const wave=Math.sin(v.wave*Math.PI/.8)
  model.position.y=.006+Math.abs(s)*.065*k
  model.rotation.x=.098*k
  body.rotation.y=.121*s*k
  head.rotation.y=-.07*s*k+.087*Math.sin(t*1.42+v.phase)*(1-k)
  head.rotation.x=-.094+.032*Math.sin(v.stride*2)*k
  head.rotation.z=.032*c*k+.026*Math.sin(t*1.54+v.phase)-wave*.083
  head.position.y=1+.013*Math.sin(t*3.04+v.phase)
  for(const {arm,leg,sign} of limbs){
   const gait=s*k*sign,hello=sign===1?wave:0
   leg.rotation.x=.757*gait
   leg.position.y=.462+.086*Math.max(0,-c*sign)*k
   arm.rotation.x=-.735*gait-.38*hello
   arm.rotation.z=sign*(.068+.035*Math.sin(t*3.07+v.phase))+hello*(2.04+.44*Math.sin(v.wave*24))
  }
  return project(p.x,p.y+2.44,p.z)
 }
 function update(dt,t,editing){
  if(!roster.size)return
  mount()
  if(layer.hidden!==editing)layer.hidden=editing
  const now=performance.now(),tags=[]
  for(const v of roster.values()){
   v.group.visible=v.shade.visible=!editing
   if(editing)continue
   if(v.until&&v.until<=now){
    v.until=0;v.bubble.hidden=true;v.words.textContent=''
   }
   const [x,y]=pose(v,dt,t)
   const hidden=x<0||x>innerWidth||y>innerHeight||y<0
   if(v.tag.hidden!==hidden)v.tag.hidden=hidden
   if(!hidden)tags.push({tag:v.tag,x,y})
  }
  // Stack labels above each other when friends stand on the same plot.
  const placed=[]
  for(const item of tags.sort((a,b)=>b.y-a.y)){
   const {tag,x,y}=item,w=tag.offsetWidth,h=tag.offsetHeight
   const left=clamp(x-w/2,5,innerWidth-w-5)
   let top=y-h
   for(const r of placed){
    if(left<r.right+3&&left+w>r.left-3&&top+h>r.top-3&&top<r.bottom+3)top=r.top-h-3
   }
   top=Math.max(3,top)
   placed.push({tag,left,top,right:left+w,bottom:top+h})
  }
  for(const {tag,left,top} of placed){
   const transform='translate3d('+Math.round(left)+'px, '+Math.round(top)+'px, 0px)'
   if(tag.style.transform!==transform)tag.style.transform=transform
  }
 }
 function dispose(){
  for(const v of roster.values())remove(v)
  roster.clear();layer.remove()
 }
 return {sync,say,update,dispose}
}
