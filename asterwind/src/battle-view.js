// The visible warning uses the same origin, facing, radius and clock as the
// simulation. Ground vertices follow the slope even at the first encounter.
import * as T from 'three'
import {makeSpirit} from './spirits.js'
import {makeWindFX} from './windfx.js'
import {height,dist,clamp} from './land.js'
import {burstCD} from './combat.js'
const {sin,cos,PI,max,min,abs}=Math
const $=id=>document.getElementById(id)
const color=(c,opacity=1)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false,side:T.DoubleSide})
const geom=new T.IcosahedronGeometry(1,1)
const core=color(0xfff4bd),shell=color(0xf41482,.53),flame=color(0xff7357,.39)
function ball(parent,r,material){
 const mesh=new T.Mesh(geom,material)
 mesh.scale.setScalar(r)
 parent.add(mesh)
 return mesh
}
function projectile(scene){
 const g=new T.Group();scene.add(g)
 ball(g,.17,core);ball(g,.27,shell)
 const corona=new T.Mesh(new T.TorusGeometry(.31,.025,4,12),flame)
 g.add(corona)
 const trail=Array.from({length:5},(_,i)=>ball(g,.187-.028*i,i%2?shell:flame))
 g.visible=false
 return {g,animate(o,t){
   g.visible=true;g.position.set(o.x,o.y,-o.s)
   corona.rotation.set(t*3.5,t*6,t)
   trail.forEach((q,i)=>q.position.set(-o.vx*(i+1)*.032,.061*sin(i+t*18),o.vs*(i+1)*.032))
 }}
}
function warning(scene){
 const mesh=new T.BufferGeometry()
 const vector=new T.Float32BufferAttribute(new Float32Array(2560*3),3)
 const rgba=new T.Float32BufferAttribute(new Float32Array(2560*4),4)
 mesh.setAttribute('position',vector);mesh.setAttribute('color',rgba)
 const o=new T.Mesh(mesh,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true}))
 scene.add(o);o.frustumCulled=false;o.renderOrder=4
 let n=0
 const red=new T.Color(0xff2c3d),orange=new T.Color(0xff932a),light=new T.Color(0xffed97),pink=new T.Color(0xff429b)
 function v(e,a,u,h,c,f,side=0){
    const x=e.x+sin(a)*u+side*cos(a),s=e.s+cos(a)*u-side*sin(a)
    const y=height(x,s)
    vector.setXYZ(n,x,(y<-10?e.y:y)+h,-s)
    rgba.setXYZW(n++,c.r,c.g,c.b,f)
 }
 function band(e,r0,r1,c,f,h,span=1){
   const steps=64
   for(let i=0;i<steps;i++){
     let a=i/steps*2*PI*span,b=(i+1)/steps*2*PI*span
     v(e,a,r0,h,c,f);v(e,a,r1,h,c,f);v(e,b,r0,h,c,f)
     v(e,b,r0,h,c,f);v(e,a,r1,h,c,f);v(e,b,r1,h,c,f)
   }
 }
 const orb=new T.Group();ball(orb,.215,core);ball(orb,.32,shell);scene.add(orb)
 return (e,t)=>{
   const isOrb=e.attack==='orb',cast=e.hp>0&&e.phase==='windup',hit=e.hp>0&&e.phase==='strike'
   o.visible=cast||hit&&!isOrb;orb.visible=cast&&isOrb
   if(!o.visible)return
   const r=e.range,k=e.progress
   n=0
   if(isOrb){
      orb.position.set(e.x+.42*sin(e.yaw),e.y+1.14,-e.s-.42*cos(e.yaw));orb.scale.setScalar(.3+1.2*k)
      for(const spread of (e.kind==='warden'?(e.rage?[-.68,-.34,0,.34,.68]:[-.38,0,.38]):[0])){
        const a=e.yaw+spread
        for(let i=0;i<29;i++){
           let u=.47+i*.39,q=.06+.052*k
           const c=i<29*k?light:pink
           for(const [d,w] of [[u,-q],[u,q],[u+.29,-q],[u+.29,-q],[u,q],[u+.29,q]])v(e,a,d,.16,c,.93,w)
        }
      }
      band(e,1.01,1.14,pink,.88,.19)
   }else if(cast){
     band(e,.01,r,red,.135+.19*k,.115)
     band(e,r-.11,r,red,.89,.24)
     band(e,r-.15,r-.063,light,.97,.256,k)
     band(e,r*k*.92,r*k*.92+.078,orange,.67,.19)
     band(e,r-.43,r-.29,red,.42+.27*sin(18*t),.15)
   }else{
     const wave=r*(.71+.46*k)
     band(e,.1,wave,red,(1-k)*.49,.16)
     band(e,wave-.28,wave,orange,1-k,.39)
     band(e,wave-.077,wave+.028,light,1-k,.44)
   }
   vector.needsUpdate=rgba.needsUpdate=true;mesh.setDrawRange(0,n)
 }
}
function tag(parent,cls){
 const el=document.createElement('div');el.className=cls;parent.appendChild(el)
 return el
}
const projected=new T.Vector3()
function project(el,cam,x,y,s,offset=0){
 const v=projected.set(x,y,-s).project(cam)
 if(v.z>=1||v.z<=0||abs(v.x)>1.08||abs(v.y)>1.18){el.hidden=true;return}
 el.hidden=false
 el.style.left=(.5+.5*v.x)*innerWidth+'px'
 el.style.top=max(22,(.5-.5*v.y)*innerHeight+offset)+'px'
}
export function makeBattleView(scene,material,p){
 const fx=makeWindFX(scene),hud=$('battleHUD')
 const enemies=p.enemies.map(e=>{
   const model=makeSpirit(e.kind,material)
   scene.add(model.root)
   const shadow=new T.Mesh(new T.CircleGeometry(e.radius*.97,24),color(0x271333,.36))
   shadow.rotation.x=-PI*.5;scene.add(shadow)
   const mark=tag(hud,'enemy')
   mark.innerHTML='<span>'+e.name+'</span><div class="hp"><b></b></div><i></i>'
   mark.hidden=true
   return {model,shadow,mark,label:mark.firstChild,bar:mark.querySelector('b'),warn:warning(scene)}
 })
 const pool=[],damages=[]
 let shake=0
 function signal(type,q){
   if(['hit','hurt','defeat','perfect','block'].includes(type))fx.trigger(type,q)
   if(type==='hurt')shake=.108
   if(type==='perfect')shake=.032
   if(type==='hit'){
     shake=q.crit||q.stage===3?.079:.032
     const el=tag(hud,'hitScore'+(q.crit?' crit':''))
     el.textContent=q.amount
     damages.push({el,...q,life:.72})
   }
 }
 function recoil(cam,t,dt){
   if(shake<.0006)return
   cam.position.x+=shake*cos(t*141);cam.position.y+=shake*sin(t*98)
   cam.updateMatrixWorld();shake*=Math.exp(-dt*16.5)
 }
 function update(dt,p,t,cam,touch){
    fx.update(dt,p)
    let boss=null
    const f=p.fight
    for(const e of p.enemies){
      const {model,shadow,mark,bar,label,warn}=enemies[e.id]
      const d=dist(e.x,e.s,p.x,p.s)
      const visible=(e.phase!=='dead'||e.progress<1)&&d<52
      model.root.visible=shadow.visible=visible
      warn(e,t)
      mark.hidden=true
      if(!visible)continue
      const king=e.kind==='warden'
      model.root.position.set(e.x,e.y,-e.s);model.root.rotation.y=-e.yaw
      model.update(dt,e,t)
      shadow.visible=!!e.hp
      shadow.position.set(e.x,e.y+.06,-e.s)
      if(king&&e.hp&&e.phase!=='idle'&&d<14)boss=e
      if(e.hp&&d<(king?18:11)){
         mark.className='enemy'+(e.id===f.lock?' locked':'')+(e.phase==='windup'?' cast':'')+(king&&boss?' leader':'')
         bar.style.transform='scaleX('+e.hp/e.maxHp+')'
         label.textContent=e.phase==='windup'?(e.attack==='orb'?'灵弹':'震击'):e.name
         project(mark,cam,e.x,e.y+(king?3.15:e.kind==='seer'?2.11:1.92),e.s)
      }
    }
    while(pool.length<p.shots.length)pool.push(projectile(scene))
    for(const [i,o] of pool.entries())if(p.shots[i])o.animate(p.shots[i],t);else o.g.visible=false
    for(let i=damages.length-1;i>=0;i--){
      const q=damages[i];q.life-=dt
      if(q.life<=0){q.el.remove();damages.splice(i,1);continue}
      const a=.72-q.life
      project(q.el,cam,q.x+.49+.31*a,q.y+.12+1.3*a,q.s)
      q.el.style.opacity=clamp(q.life/.23)
    }
    $('danger').style.opacity=clamp(f.hitFlash/.38)*.82
    $('boss').hidden=!boss
    if(boss){
      $('bossname').textContent=boss.rage?'风暴之主 · 狂怒':'风暴之主'
      $('bosshp').style.transform='scaleX('+boss.hp/boss.maxHp+')'
      $('bossnum').textContent=boss.hp+' / '+boss.maxHp
    }
    $('streak').hidden=f.hits<2||!f.hitsLeft
    $('streakValue').textContent=f.hits
    $('streak').style.opacity=clamp(f.hitsLeft/.36)
    $('counter').hidden=f.perfect<=0
    $('counter').textContent=touch?'完美闪避 · 点攻击反击':'完美闪避 · 按 J 反击'
    $('combat').hidden=!!(p.glide||p.home||!f.engaged&&p.s>14&&f.pose==='none'&&!f.burstCD)
    $('spell').style.setProperty('--cd',100*(1-f.burstCD/burstCD)+'%')
    $('burstTime').textContent=f.burstCD>0?f.burstCD.toFixed(1):'风压'
    $('magic').textContent=f.burstCD>0?f.burstCD.toFixed(1):'风压'
    $('magic').classList.toggle('cooldown',f.burstCD>0)
    $('dash').classList.toggle('cooldown',f.dodgeCD>0||p.energy<.18)
    $('attack').classList.toggle('ready',f.perfect>0)
    $('attack').textContent=f.perfect>0?'反击':'攻击'
    $('hud').classList.toggle('inBattle',f.engaged)
    $('hud').classList.toggle('flying',p.glide)
    $('hud').classList.toggle('inBoss',!!boss)
 }
 return {signal,update,recoil}
}
