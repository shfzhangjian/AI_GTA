import * as T from 'three'
import {Extensions,modeTabs} from './extras.js'
import * as W from './world.js'
import {ico,logo} from './icons.js'
import {cutting,folding,pathPoint,total,die} from './paper.js'
import {play,mute} from './audio.js'
const $=id=>document.getElementById(id)
const {pivot,cam,pool,hard,renderer,ents}=W
import {toyNames as names,colorsByToy} from './catalog.js'
import {animalParts,animalPins} from './animals.js'
import {vehicleParts,vehiclePins,actuate} from './vehicles.js'
import {glyph} from './studioUI.js'
let motor=0,distance=0,steer=0
const machine=()=>cfg.id>=8
const papers=['快递箱','牛奶盒','饼干盒','麦片盒']
const steps=['选材','裁剪','折叠','拼装','装饰'],symbols=['box','cut','fold','join','paint']
const tips=['选择喜欢的玩具和纸盒，拖动模型可以转一圈。','从剪刀开始，沿虚线拖动。也能长按引导点，让剪刀自己沿线走。','按亮起的标记，依次把纸板折成立体纸盒。','把零件拖到同号圆点。也可以先点零件，再点安装位置。','搭配颜色和表情，选贴纸后点玩具。做好后收入作品柜。']
let phase=0,cfg={id:0,stock:0,color:0,smile:false,stickers:[]},completed=false,viewing=false
let piece,cut,fold,chosen=0,stamp=0,angle=-.355,pitch=.214,spin=-.355,tilt=.214,drag=null
let folded=0,assembled=[],length=0,hover=-1,shots=[],mobile=false,unit=1,cc,viewScale
let timer=0,toastTime=0,last=0,blinkTimer=0,hopAt=-1e4,actAt=0,foldAt=0,cutAt=0,snapAt=0,lastSnap=-1,progressAt=-1e5
let motion=!matchMedia('(prefers-reduced-motion:reduce)').matches
let album=[],silent=false,saveOk=true,stageGood=false
const sat=n=>Math.max(0,Math.min(1,n))
const ease=t=>(t=sat(t),t*t*(3-2*t))
const pop=t=>1+2.7*(sat(t)-1)**3+1.7*(sat(t)-1)**2
const time=()=>performance.now()*.001
const key='boxkit.works.v1'
try{album=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(album))album=[];silent=localStorage.getItem('boxkit.mute')==='1';mute(silent)}catch{saveOk=false}
const esc=s=>s.replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))
const checked='<span class="check">'+ico('check')+'</span>'
const sheet=(title,icon,inside)=>'<div class="paper"><span class="tape"></span><h2>'+ico(icon)+title+'</h2><div class="rule"></div>'+inside+'</div>'
const button=(op,desc,cl='',disabled=false)=>'<button class="'+cl+'" data-op="'+op+'" '+(disabled?'disabled':'')+'>'+desc+'</button>'
const round=(op,icon,label)=>'<button class="round" data-op="'+op+'" title="'+label+'" aria-label="'+label+'">'+ico(icon)+'</button>'
const cta=(op,title,icon='arrow',off=false)=>button(op,title+ico(icon),'action',off)
const back=()=>button('back',ico('back')+'上一步','minor')
function toast(text){
 $('toast').textContent=text;$('toast').classList.add('show')
 clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').classList.remove('show'),2050)
}
function bar(){
 $('bar').innerHTML='<div class="brand">'+logo+'<b>纸盒玩具屋</b></div><div class="steps">'+steps.map((n,i)=>{
  let body=ico(i<phase?'check':symbols[i])+n
  return i<phase&&!viewing?button('phase-'+i,body,'step past'):'<span class="step '+(i===phase?'active':i<phase?'past':'')+'">'+body+'</span>'
 }).join('<em>›</em>')+'</div><div class="tools">'+button('shelf',ico('shelf')+'作品柜<i>'+album.length+'</i>','book')+round('sound',silent?'mute':'sound',silent?'开启声音':'静音')+round('help','help','玩法说明')+'</div>'
 if(phase===0||phase===5||plus.mode)$('bar').querySelector('.steps').outerHTML=modeTabs(plus.mode)
 else $('bar').querySelector('.brand').outerHTML=button('phase-0',$('bar').querySelector('.brand').innerHTML,'brand')
}
function left(){
 if(phase!==0){$('left').replaceChildren();return}
 const family=Math.floor(cfg.id/4)
 const nav='<div class="families">'+['经典','新伙伴','机械'].map((n,i)=>button('family-'+i,n,i===family?'chosen':'')).join('')+'</div>'
 $('left').innerHTML=sheet('玩具图纸','list',nav+'<div class="plans">'+names.map((n,i)=>Math.floor(i/4)!==family?'':button('toy-'+i,'<img src="'+W.thumbs[i]+'" draggable="false" alt=""><b>'+n+'</b>'+(cfg.id===i?checked:''),'choice '+(cfg.id===i?'on':''))).join('')+'</div>')
}
function partNames(){return machine()?vehicleParts[cfg.id-8]:cfg.id>=4?animalParts[cfg.id-4]:['身体',cfg.id===3?'左耳机':'左耳朵',cfg.id===3?'右耳机':'右耳朵','小脸蛋',['小铃铛','胡萝卜','小星星','控制台'][cfg.id]]}
function panel(){
 let html=''
 if(phase===0){
  html=sheet('挑选纸盒','box','<div class="materials">'+papers.map((n,i)=>button('paper-'+i,'<img src="'+W.papers[i]+'" draggable="false" alt=""><b>'+n+'</b>'+(cfg.stock===i?checked:''),'chip '+(cfg.stock===i?'on':''))).join('')+'</div>'+cta('next','开始裁剪','cut'))
 }else if(phase===1||phase===2){
  let isCut=phase===1,progress=isCut?length/total:folded/5,full=progress>=1
  let hint=isCut?'按住剪刀，沿虚线裁出盒身。长按不动可以辅助裁剪。':'点击圆点，沿折痕折起纸板。'
  html=sheet(isCut?'沿线裁剪':'折出盒身',symbols[phase],'<p class="txt">'+(full?(isCut?'剪好啦！把它折成立体纸盒吧。':'纸盒成形啦，准备装上小零件！'):hint)+'</p><div class="stat"><span>'+(isCut?'裁剪进度':'已折纸板')+'</span><b id="progressNum">'+(isCut?Math.floor(progress*100)+'%':folded+' / 5')+'</b></div><div class="progress"><b id="fill" style="width:'+progress*100+'%"></b></div>'+
  (full?cta('next',isCut?'开始折叠':'开始拼装',isCut?'fold':'join'):isCut?cta('assist','按住帮我剪','cut'):cta('bend',['折起左侧','折起顶面','折起底面','折好背面','合上盒子'][folded],'fold'))+back())
 }else if(phase===3){
  html=sheet('拼装零件','join','<div class="parts">'+partNames().map((n,i)=>button('part-'+i,'<img src="'+shots[i]+'" alt="" draggable="false"><b>'+(i+1)+' '+n+'</b>'+(assembled.includes(i)?checked:''),'chip grab '+(assembled.includes(i)?'done':i===chosen?'on':''),assembled.includes(i))).join('')+'</div>'+(assembled.length===5?cta('next','去装饰','paint'):'<p class="txt">拖到同号位置，或点选零件后再点圆点。</p>')+back())
 }else if(phase===4){
  html=sheet('自由装饰','paint','<div class="deco"><h3>配饰颜色</h3><div class="stamp">'+W.colors.map((n,i)=>button('color-'+i,'<i style="background:#'+n.toString(16).padStart(6,'0')+'"></i>','option '+(cfg.color===i?'on':''))).join('')+'</div></div><div class="deco"><h3>小表情</h3><div class="stamp">'+button('mood-0','圆眼睛','option mode '+(!cfg.smile?'on':''))+button('mood-1','笑眯眯','option mode '+(cfg.smile?'on':''))+'</div></div><div class="deco"><h3>小贴纸</h3><div class="stamp">'+W.decals.map((n,i)=>button('stamp-'+i,'<b style="color:#'+W.colors[cfg.color].toString(16).padStart(6,'0')+'">'+n+'</b>','option '+(stamp===i?'on':''))).join('')+'</div></div><p class="txt">点一下脸部或身体贴上图案</p>'+button('undo',ico('undo')+'撤下贴纸 · '+cfg.stickers.length+'/12','minor',!cfg.stickers.length)+cta('save','完成作品','heart')+back())
 }else{
  html=sheet(viewing?'我的作品':'制作成功！','star','<h3 class="doneHead">'+esc(cfg.name)+'</h3><p class="txt">'+papers[cfg.stock]+'变身成功，点玩具和它打个招呼！</p>'+cta('again','再做一个','arrow')+button('photo',ico('save')+'保存玩具照','minor')+button('shelf',ico('shelf')+'打开作品柜','minor'))
 }
 $('panel').innerHTML=html
 if(phase===5)$('panel').querySelector('.action').insertAdjacentHTML('afterend',button('placeToy',ico('box')+'摆进我的房间','minor'))
 if(phase===4){
  const undo=$('panel').querySelector('[data-op=undo]'),mini=document.createElement('div')
  mini.className='minitools';undo.before(mini)
  mini.innerHTML=button('custom',ico('cut')+(Array.isArray(stamp)?'重剪图案':'自剪贴纸'),'minor')
  undo.innerHTML=ico('undo')+'撤下 '+cfg.stickers.length+'/12'
  mini.append(undo)
 }
 if(phase===4)for(let [i,n] of ['珊瑚红','向日黄','薄荷绿','海蓝','葡萄紫','巧克力'].entries())document.querySelector('[data-op="color-'+i+'"]').setAttribute('aria-label',n)
}
function art(){
 let center=phase===0||phase===5
 $('game').className=(phase===0?'home':'')+' phase'+phase
 $('art').innerHTML=(center?'<span class="spark s1">✦</span><span class="spark s2">✦</span><span class="spark s3">✦</span>':'')+
 (center||phase===4?'<button class="turn l" data-op="rotL" aria-label="向左转">'+ico('back')+'</button><button class="turn r" data-op="rotR" aria-label="向右转">'+ico('arrow')+'</button>':'')+
 (phase===0||phase>=4?'<span class="hint">'+ico('spin')+'拖动旋转 · '+(phase===4?'点击贴纸':'点击互动')+'</span>':'')
 $('stage').style.cursor=phase===1?'crosshair':phase===2||phase===3?'pointer':'grab'
 if(center&&machine())motorUI()
}
function motorUI(){
 const b=$('art').querySelector('.hint')
 if(!b)return
 b.classList.add('engines')
 const turn=cfg.id===9?'炮塔':cfg.id===8?'尾舵':'车轮'
 b.innerHTML=button('power',glyph(motor?'pause':'drive')+(motor?'暂停':'启动'),'ignite')+
 button('reverse',motor<0?'正转':'反转')+button('steer',turn+(steer>0?'向右':steer<0?'向左':'转向'))
}
function panelUpdate(){bar();left();panel();art();place()}
function place(){
 mobile=innerWidth/innerHeight<1.04
 const h=innerHeight,w=innerWidth
 let top=$('bar').querySelector('.steps').getBoundingClientRect().bottom
 let bottom=(phase===0?$('left'):$('panel')).getBoundingClientRect().top
 if(mobile){
  let end=bottom-(phase===0||phase>=4?36:14)
  let avail=Math.max(96,end-top-13)
  cc=W.toWorld(.5*w,top+6+avail*.5)
  viewScale=Math.min(8*avail/h/(cfg.id===1?5.45:4.95),w*6.18/h/4.05)
  unit=Math.min(w*7.1/h/10.15,avail*8/h/6.48)
 }else{
  cc=W.toWorld((phase===0?.482:.413)*w,.523*h)
  viewScale=Math.min(cfg.id===1?1.013:1.12,w/h*(phase===0?.71:.88))
  unit=Math.min(.887,w/h*.494)
 }
 if(phase!==0){
 let ht=$('panel').getBoundingClientRect().height
 if(!mobile&&ht>h*.81)$('panel').style.fontSize='min(var(--f),'+(parseFloat(getComputedStyle($('panel')).fontSize)*.81*h/ht)+'px)'
 else if(mobile)$('panel').style.fontSize=''
 }else $('panel').style.fontSize=''
 if(machine())viewScale=Math.min(viewScale*1.04,mobile?(innerWidth*8/innerHeight)*.92/6.25:(w/h)*.6)
 if(phase===4||phase===5){
   document.querySelector('.turn.l').style.left=mobile?'4.5%':'13%'
   document.querySelector('.turn.r').style.right=mobile?'4.5%':'30%'
   document.querySelector('.hint').style.left=mobile?'50%':'41%'
   if(mobile)document.querySelector('.hint').style.top=bottom-(machine()&&phase===5?54:22)+'px'
   if(mobile)document.querySelector('.hint').style.bottom='auto'
 }
 if(mobile&&phase===0){let hnt=document.querySelector('.hint');hnt.style.bottom='auto';hnt.style.top=bottom-(machine()?54:31)+'px'}
 if(!mobile){const hint=document.querySelector('.hint');if(hint){hint.style.top='';hint.style.bottom=''}}
}
function dispose(){
 if(piece)piece.drop()
 if(cut||fold)(cut||fold).p.traverse(o=>{
  if(o.isMesh){o.geometry.dispose();for(let m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}
 })
 piece=cut=fold=null;pivot.clear();$('targets').replaceChildren()
}
function makePiece(){
 if(piece){piece.drop();pivot.remove(piece.root)}
 piece=W.assemble(cfg);pivot.add(piece.root)
 piece.root.position.y=machine()?-1.27:cfg.id===1?-2.379:-2.102
 if(phase===3)vis()
}
function vis(){
 for(let [i,e] of ents.entries()){
  piece.parts[e].visible=assembled.includes(i)
 }
 piece.parts.eyes.visible=assembled.includes(3);piece.parts.happy.visible=false
}
function images(){
 let o=W.assemble(cfg)
 shots=ents.map(e=>{
  let a=W.G();a.add(o.parts[e])
  if(e==='face')a.add(o.parts.eyes)
  return W.capture(a,167,135,.119,-.206,1.126)
 });o.drop()
}
function go(p){
 motor=0;distance=0;steer=0
 clearDrag();dispose();phase=p;actAt=time();lastSnap=-1;hopAt=-1e4
 angle=spin=p===3||p===4?-.116:-.355;pitch=tilt=p===3||p===4?.114:.214
 if(machine()){angle=spin=p===3?-.29:-.61;pitch=tilt=.32}
 if(p===1){length=0;cut=cutting(cfg.stock);pivot.add(cut.p)}
 else if(p===2){folded=0;fold=folding(cfg.stock);pivot.add(fold.p);foldAt=-1e3}
 else{
  if(p===3){assembled=[];chosen=0;images()}
  makePiece()
 }
 if(p===0){viewing=false;cfg.stickers=[];stamp=0}
 panelUpdate();setPins();update(time(),0)
}
function clearDrag(){drag=null;hover=-1;document.querySelector('.dragging')?.remove()}
function setPins(){
 const area=$('targets')
 if(phase===1){
  area.innerHTML='<svg id="lines" width="100%" height="100%"><path id="outline" fill="none" stroke="#fff4d5" stroke-width="5" opacity=".73"/><path id="dash" fill="none" stroke="#6a3b23" stroke-width="2.8" stroke-dasharray="8 7" stroke-linecap="round"/><path id="traced" fill="none" stroke="#249f86" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path id="lead" fill="none" stroke="#ff7b1d" stroke-linecap="round" stroke-width="6"/></svg>'+button('knife',ico('cut'),'pin')
 }else if(phase===2)area.innerHTML=folded<5?button('bend',folded+1,'pin'):''
 else if(phase===3)area.innerHTML=ents.map((e,i)=>assembled.includes(i)?'':button('spot-'+i,i+1,'pin '+(i!==chosen?'available':''))).join('')
 else area.innerHTML=''
}
const marks=[[-.19,.82,.91],[-.96,3.97,.43],[.96,3.97,.43],[.1,2.61,.98],[.013,1.372,.98]]
function marker(i){
 let pt=machine()?vehiclePins[cfg.id-8][i]:cfg.id>=4?animalPins[cfg.id-4][i]:marks[i]
 if(cfg.id<4&&(i===1||i===2)){
  let a=i===1?-1:1
  pt=cfg.id===3?[1.6*a,2.53,.57]:cfg.id===1?[.685*a,4.32,.33]:pt
 }
 return W.toScreen(piece.root.localToWorld(new T.Vector3(...pt)))
}
function putPin(n,point){
 if(n){n.style.left=point.x+'px';n.style.top=point.y+'px'}
}
function cutXY(x,y){return W.toScreen(cut.p.localToWorld(new T.Vector3(x,y,.055)))}
function currentPoint(){let pt=pathPoint(length);return cutXY(pt.x,pt.y)}
function guide(){
 if(phase===1&&length<total){
  const current=pathPoint(length)
  const d=die.map(([x,y])=>cutXY(x,y))
  const path=pts=>'M'+pts.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join('L')
  let point=currentPoint()
  $('outline').setAttribute('d',path(d));$('dash').setAttribute('d',path(d))
  $('traced').setAttribute('d',path(d.slice(0,current.i+1).concat(point)))
  let e=pathPoint(length+Math.min(current.rest,.58))
  $('lead').setAttribute('d',path([point,cutXY(e.x,e.y)]))
  let n=$('targets').querySelector('button');putPin(n,point)
  if(n)n.firstElementChild.style.transform='rotate('+(-Math.atan2(current.dy,current.dx))+'rad)'
 }else if(phase===2&&folded<5){
  let part=fold.hinges[folded].sheet
  putPin($('targets').querySelector('button'),W.toScreen(part.getWorldPosition(new T.Vector3())))
 }else if(phase===3){
  for(let i=0;i<5;i++)putPin(document.querySelector('[data-op="spot-'+i+'"]'),marker(i))
 }
}
function trim(s){
 length=Math.min(total,length+s)
 if(time()-progressAt>.13){play('cut');progressAt=time()}
 if(length>=total-.035){
  length=total;cutAt=time();$('targets').replaceChildren();clearDrag();play('snap');panel();place()
 }else{
  $('progressNum').textContent=Math.floor(length*100/total)+'%';$('fill').style.width=(100*length/total)+'%'
 }
}
function bend(){
 if(folded>=5||time()-foldAt<.27)return
 foldAt=time();folded++;play('fold');panel();setPins();place()
 if(folded===5)play('snap')
}
function fit(i){
 if(i===chosen&&!assembled.includes(i)){
  assembled.push(i);vis();snapAt=time();lastSnap=i;play('snap');chosen=ents.findIndex((_,j)=>!assembled.includes(j))
  panel();setPins();place()
  if(chosen===-1)celebrate()
 }else{toast('选好零件，再找到相同的数字哦')}
}
function choose(i){
 if(assembled.includes(i))return
 chosen=i
 document.querySelectorAll('.grab').forEach((n,j)=>n.classList.toggle('on',i===j))
 setPins();guide()
}
function celebrate(){
 play('save');hopAt=time()
 $('fx').innerHTML=Array.from({length:54},()=>'<i style="--dx:'+(Math.random()*85-42)+'vw;--dy:'+(Math.random()*103-51)+'vh;--da:'+Math.random()*1100+'deg;background:#'+W.colors[Math.floor(Math.random()*5)].toString(16)+'"></i>').join('')
 setTimeout(()=>$('fx').replaceChildren(),1610)
}

function update(t,dt){
 const q=pivot
 let intro=motion?pop((t-actAt)/.38):1
 q.position.copy(cc);q.scale.setScalar(viewScale*(.92+.08*intro))
 pool.visible=hard.visible=!!piece
 if(piece){
   const elapsed=t-hopAt,u=sat(elapsed/.64)
   const jump=Math.pow(Math.sin(Math.PI*u),1.28)
   spin+=(angle-spin)*(1-Math.exp(-dt*11));tilt+=(pitch-tilt)*(1-Math.exp(-dt*13))
   q.rotation.set(tilt+(phase===0&&motion?Math.sin(t*1.7)*.012:0),spin+jump*.31,jump*Math.sin(2*Math.PI*u)*.155)
   if(machine()&&phase!==3){
    distance+=dt*motor*(cfg.id===8?3.65:1.8)
    actuate(piece.root,cfg.id,distance,steer)
    if(cfg.id===8&&motor&&motion)q.position.y+=.08*Math.sin(t*2.8)
   }
   const ground=-(machine()?1.27:cfg.id===1?2.356:2.08)*viewScale
   q.position.y+=jump*.57*viewScale
   pool.position.set(cc.x+.23*viewScale,cc.y+ground+.10,-3.77)
   pool.scale.set(viewScale*1.21,viewScale*1.24,1)
   hard.position.set(cc.x-.09*viewScale,cc.y+ground-.065,-3.73)
   hard.scale.set(viewScale*1.22,viewScale*1.162,1)
   pool.material.opacity=.65-.31*jump;hard.material.opacity=.58-.54*jump
   if(phase!==3){
     let closed=cfg.smile||elapsed<.62||(motion&&((t-actAt)%4.8>4.64))
     piece.parts.eyes.visible=!closed;piece.parts.happy.visible=closed
   }else if(lastSnap>=0){
     const e=piece.parts[ents[lastSnap]],f=ease((t-snapAt)/.31)
     const side=lastSnap===1?-1:lastSnap===2?1:0
     e.position.set(side*1.05*(1-f),side?.52*(1-f):0,side?0:1.51*(1-f))
     if(lastSnap===3)piece.parts.eyes.position.copy(e.position)
   }
 }else if(cut){
   q.rotation.set(.103,0,.018*(1-intro))
   q.scale.setScalar(unit)
   cut.p.position.x=-1.475
   if(drag?.assist&&length<total)trim(dt*7.41)
   if(drag?.kind==='knife'&&length<total&&t-drag.changed>.31&&drag.near)trim(dt*5.31)
   let pos=pathPoint(length),rot=Math.atan2(-pos.dx,pos.dy)
   let direction=rot-cut.cutter.rotation.z
   cut.cutter.rotation.z+=Math.atan2(Math.sin(direction),Math.cos(direction))*(dt?1-Math.exp(-dt*24):1)
   cut.cutter.position.set(pos.x,pos.y,.18)
   for(let j=0;j<2;j++)cut.blades[j].rotation.y=(j?1:-1)*(.089+.104*Math.cos(length*11))
   cut.cutter.visible=length<total
   if(length>=total){
    let u=ease((t-cutAt)/.59)
    for(let s of cut.waste){
     const [x,y]=s.userData.dir
     s.position.set(x*2.36*u,y*4.71*u,-1.1*u);s.rotation.z=.48*x*u;s.scale.setScalar(1-u*.999);s.visible=u<1
    }
    q.rotation.z=.05*u
   }
 }else if(fold){
   let v=sat((t-foldAt)/.52)
   fold.hinges.forEach(({pivot,a,sgn},j)=>{pivot.rotation[a]=sgn*Math.PI/2*(j<folded-1?1:j===folded-1?ease(v):0)})
   let k=ease((folded-3+(folded>=4?ease(v)-1:0))*.5),u=folded===5?ease((t-foldAt)/.95):0
   q.rotation.set(-.29+.55*u+.05*Math.sin(t),.27-.69*u,.055*(1-u))
   q.scale.setScalar(unit*(1+.355*k+.42*u))
   fold.board.position.set(-1.475+1.475*k,0,u*.88)
 }
 q.updateMatrixWorld(true)
 guide()
}
function loop(ms){
 let t=ms*.001
 requestAnimationFrame(loop)
 if(document.hidden||!stageGood)return
 if(plus.mode){plus.tick(t);return}
 const dt=Math.min(.067,Math.max(0,t-last))
 if(dt<1/61)return
 last=t;update(t,dt);W.draw()
}
function modal(title,inside,flag=''){
 clearDrag()
 $('veil').innerHTML='<section role="dialog" aria-modal="true" class="dialog paper '+flag+'"><button aria-label="关闭" data-op="close" class="close">'+ico('close')+'</button><h2>'+title+'</h2><div class="rule"></div>'+inside+'</section>'
}
function close(){$('veil').replaceChildren()}
function showShelf(){
 if(!album.length){modal('我的作品柜','<p class="txt">这里还没有作品。选一张图纸，亲手做出第一只玩具吧！</p>'+cta('close','回到工作台'));return}
 modal('我的作品柜','<div class="album">'+album.map((c,i)=>button('saved-'+i,'<img src="'+(c.img||W.thumbs[c.id])+'" alt=""><b>'+esc(c.name)+'</b>','chip')).join('')+'</div>'+button('close','回到工作台','minor'))
}
function save(){
 let s=$('nameInput').value.trim()
 cfg.name=s||names[cfg.id]
 const entry=structuredClone(cfg);entry.img=W.portrait(cfg,170,164)
 album.unshift(entry)
 try{localStorage.setItem(key,JSON.stringify(album));saveOk=true}catch{saveOk=false}
 close();viewing=false;go(5);celebrate()
 if(!saveOk)toast('浏览器存储空间不足，作品只保存在本次游戏中')
}
function photo(){
 const photo=W.portrait(cfg,1160,1096)
 let im=new Image()
 im.onload=()=>{
  let c=document.createElement('canvas');c.width=1440;c.height=1440
  let ctx=c.getContext('2d'),grad=ctx.createLinearGradient(0,0,380,1440)
  grad.addColorStop(0,'#fff0c6');grad.addColorStop(1,'#f1b171');ctx.fillStyle=grad;ctx.fillRect(0,0,1440,1440)
  ctx.fillStyle='#fff7de';ctx.beginPath();ctx.arc(720,619,552,0,2*Math.PI);ctx.fill()
  ctx.fillStyle='#64361735';ctx.beginPath();ctx.ellipse(720,1148,370,43,0,0,Math.PI*2);ctx.fill()
  ctx.drawImage(im,140,61)
  ctx.textAlign='center';ctx.font='900 74px Microsoft YaHei';ctx.fillStyle='#59301e';ctx.fillText(cfg.name,720,1289,1260)
  ctx.font='bold 36px Microsoft YaHei';ctx.fillText('纸盒玩具屋   ·   '+papers[cfg.stock]+'手作',720,1362)
  let a=document.createElement('a');a.href=c.toDataURL();a.download=cfg.name+'.png';a.click();play('pop')
 };im.src=photo
}
function cutDesign(){
 modal('剪一张自己的贴纸','<p class="txt">在彩纸上拖动画出轮廓，松手就会自动合拢。</p><svg id="cutpad" class="cutpad" viewBox="0 0 100 100"><path id="contour" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 2"/></svg><div class="row" style="gap:1em">'+button('custom','重画','minor')+cta('useCustom','剪下来','cut')+'</div>')
 const pad=$('cutpad'),c='\u0023'+W.colors[cfg.color].toString(16).padStart(6,'0')
 let points=[],down=false
 pad.style.backgroundColor=c+'94'
 let accept=$('veil').querySelector('[data-op=useCustom]')
 accept.disabled=true
 function add(e){
  if(!down)return
  let r=pad.getBoundingClientRect(),q=[Math.round(100*sat((e.clientX-r.x)/r.width)),Math.round(100*sat((e.clientY-r.y)/r.height))]
  let prev=points[points.length-1]
  if(!prev||Math.hypot(prev[0]-q[0],prev[1]-q[1])>1.65){
    points.push(q);$('contour').setAttribute('d','M'+points.map(a=>a.join(' ')).join('L'))
    if(points.length%6===0)play('cut')
  }
 }
 pad.onpointerdown=e=>{e.preventDefault();pad.setPointerCapture(e.pointerId);points=[];down=true;accept.disabled=true;$('contour').setAttribute('fill','none');add(e)}
 pad.onpointermove=add
 pad.onpointerup=e=>{
  add(e);down=false
  if(points.length<4){toast('再画大一些吧');return}
  let x=points.map(p=>p[0]),y=points.map(p=>p[1]),x0=Math.min(...x),y0=Math.min(...y),w=Math.max(...x)-x0,h=Math.max(...y)-y0
  if(Math.min(w,h)<6){toast('请画一个有宽度的轮廓');return}
  $('contour').setAttribute('d',$('contour').getAttribute('d')+'Z')
  $('contour').setAttribute('fill',c)
  const scale=86/Math.max(w,h)
  pad.design=points.map(([a,b])=>[Math.round(50+(a-x0-w/2)*scale),Math.round(50+(b-y0-h/2)*scale)])
  accept.disabled=false
 }
}
function exec(op){
 let [k,val]=op.split('-'),i=Number(val)
 if(!['knife','part','assist','sound','bend','spot'].includes(k))play('tap')
 switch(k){
  case 'mode':if(plus.mode!==i){clearDrag();plus.enter(i)}break
  case 'placeToy':{let ix=album.findIndex(t=>t.name===cfg.name&&t.id===cfg.id&&t.img===cfg.img);if(ix<0)ix=album.findIndex(t=>t.name===cfg.name&&t.id===cfg.id&&t.stock===cfg.stock&&t.color===cfg.color);plus.enter(2,album.length-1-Math.max(ix,0));break}
  case 'paper': cfg.stock=i;go(0);break
  case 'family':i*=4
  case 'toy': cfg.id=i;cfg.smile=false;cfg.stickers=[];cfg.color=colorsByToy[i];go(0);break
  case 'power': motor=motor?0:1;motorUI();break
  case 'reverse':motor=motor<0?1:-1;motorUI();break
  case 'steer':steer=steer===0?1:steer===1?-1:0;motorUI();break
  case 'phase': go(i);break
  case 'next': if(phase===0||phase===1&&length===total||phase===2&&folded===5||phase===3&&assembled.length===5){play('turn');go(phase+1)}break
  case 'back': go(phase-1);break
  case 'rotL': angle-=Math.PI*.5;break
  case 'rotR': angle+=Math.PI*.5;break
  case 'bend': bend();break
  case 'part':choose(i);break
  case 'spot':fit(i);break
  case 'color': cfg.color=i;makePiece();panel();break
  case 'mood': cfg.smile=!!i;makePiece();panel();break
  case 'stamp':stamp=i;panel();break
  case 'custom':cutDesign();break
  case 'useCustom':stamp=$('cutpad').design;close();play('cut');panel();toast('剪好啦，点玩具贴上你的图案');break
  case 'undo':cfg.stickers.pop();makePiece();panel();break
  case 'sound':silent=!silent;mute(silent);if(!silent)play('pop');try{localStorage.setItem('boxkit.mute',silent?'1':'0')}catch{}bar();break
  case 'close':close();break
  case 'help':if(plus.mode)plus.help();else modal('怎么玩？',steps.map((n,i)=>'<div class="helpRow">'+ico(symbols[i])+'<div><b>'+(i+1)+'　'+n+'</b><p>'+tips[i]+'</p></div></div>').join('')+cta('close','知道啦','check'));break
  case 'shelf':showShelf();break
  case 'saved':{
    if(phase>0&&phase<5){modal('查看其他作品？','<p class="txt">打开作品会离开当前手工进度。</p>'+cta('open-'+i,'查看作品')+button('close','继续制作','minor'));break}
  }
  case 'open':if(album[i].kind==='craft'){plus.openCraft(album[i]);break}if(plus.mode)plus.enter(0);cfg=structuredClone(album[i]);viewing=true;close();go(5);break
  case 'save':modal('给玩具起个名字','<input id="nameInput" aria-label="作品名" maxlength="12" value="'+esc(names[cfg.id])+'">'+cta('confirm','放进作品柜','check'));$('nameInput').select();break
  case 'confirm':if($('nameInput'))save();break
  case 'photo':photo();break
  case 'again':cfg={id:0,stock:0,color:0,stickers:[],smile:false};go(0);break
 }
}
document.addEventListener('click',e=>{
 let op=e.target.closest('button')?.dataset.op
 if(op)exec(op)
 if(e.target===$('veil'))close()
})
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function xy(e){return {x:e.clientX,y:e.clientY}}
function tapToy(pt){
 if(phase===4){
  if(cfg.stickers.length>=12){toast('已经贴满啦，先撤下一张贴纸吧');return}
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(pt.x/innerWidth*2-1,1-pt.y/innerHeight*2),cam)
  if(cfg.id>=4){
   const hit=ray.intersectObjects(Object.values(piece.parts).filter(o=>o.visible),true).find(h=>h.object.isMesh)
   if(!hit){toast('点在纸板上贴图案');return}
   const pos=piece.root.worldToLocal(hit.point.clone())
   const m=piece.root.matrixWorld.clone().invert().multiply(hit.object.matrixWorld)
   const normal=hit.face.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(m))
   pos.addScaledVector(normal,.021+cfg.stickers.length*.002)
   const joint=[]
   for(let o=hit.object;o&&o!==piece.root;o=o.parent)joint.unshift(o.parent.children.indexOf(o))
   cfg.stickers.push({...pos,normal:normal.toArray(),type:stamp,color:cfg.color,joint})
   makePiece();panel();play('snap');return
  }
  let loc=piece.root.worldToLocal(ray.ray.origin.clone())
  let dir=piece.root.worldToLocal(ray.ray.origin.clone().add(ray.ray.direction)).sub(loc)
  let at=z=>loc.clone().addScaledVector(dir,(z-loc.z)/dir.z)
  let p=at(cfg.id===3?1.099:.953)
  if(dir.z>-.54){angle=0;pitch=.1;toast('已转向正面，再点一下贴上图案');return}
  let z=cfg.id===3?1.099:.953
  if(p.y<1.56){
    z=.981;p=at(z)
   if(Math.abs(p.x)>1.112||p.y<.179||p.y>1.61){toast('请点在玩具的正面');return}
    if(Math.abs(p.x)<.449&&p.y<.95)z=.697
  }else{
   if(Math.abs(p.x)>1.356||p.y<1.53||p.y>3.493){toast('请点在玩具的正面');return}
   if(p.y<2.94&&p.y>2.41&&Math.abs(Math.abs(p.x)-.71)<.34)z=1.213
   if(p.y<2.44&&p.y>2.01&&Math.abs(p.x)<.52)z=1.092
  }
  let hit=ray.intersectObjects(Object.values(piece.parts).filter(o=>o.visible),true)[0]
  if(hit)z=piece.root.worldToLocal(hit.point.clone()).z+.019
  p=at(z);cfg.stickers.push({x:p.x,y:p.y,z:z+cfg.stickers.length*.003,type:stamp,color:cfg.color})
  makePiece();panel();play('snap')
 }else if(Math.abs(pt.x-innerWidth/2)<innerHeight*.38){
   if(machine()){motor=motor?0:1;motorUI()}else hopAt=time()
   play('pop')
 }
}
document.addEventListener('pointerdown',e=>{
 if(!stageGood||plus.mode||drag||$('veil').children.length||e.button>0)return
 let n=e.target.closest('button'),s=n?.dataset.op||'',pt=xy(e)
 if(n?.disabled)return
 if(s.startsWith('part-')){
   let i=Number(s.split('-')[1]);choose(i);play('tap');drag={kind:'part',i,start:pt};n.setPointerCapture(e.pointerId)
 }else if(phase===1&&length<total&&(s==='knife'||s==='assist'||e.target===$('stage'))){
   if(s!=='assist'&&dist(pt,currentPoint())>51){toast('从橙色剪刀的位置接着剪');return}
   drag={kind:'knife',assist:s==='assist',near:true,changed:time(),start:pt}
   ;(n||$('stage')).setPointerCapture(e.pointerId);play('cut')
 }else if(e.target===$('stage')&&piece&&phase!==3){
   drag={kind:'spin',start:pt,angle,pitch,moved:false};$('stage').setPointerCapture(e.pointerId)
 }
 if(drag)drag.id=e.pointerId
})
document.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return
 let p=xy(e)
 if(drag.kind==='spin'){
   if(dist(p,drag.start)>5)drag.moved=true
   if(drag.moved){angle=drag.angle+(p.x-drag.start.x)*.012;pitch=Math.min(.89,Math.max(-.48,drag.pitch+(p.y-drag.start.y)*.009))}
 }else if(drag.kind==='knife'&&!drag.assist&&length<total){
   let s=currentPoint(),cutpt=pathPoint(length),u=cutXY(cutpt.x+cutpt.dx,cutpt.y+cutpt.dy)
   let dx=u.x-s.x,dy=u.y-s.y,mag=Math.hypot(dx,dy)
   let inc=((p.x-s.x)*dx+(p.y-s.y)*dy)/mag**2
   let cross=Math.abs((p.y-s.y)*dx-(p.x-s.x)*dy)/mag
   drag.near=dist(p,s)<55
   if(inc>0&&cross<Math.max(32,mag*.52)&&inc<cutpt.rest+.97){
    drag.changed=time();let r=Math.min(inc,cutpt.rest)
    if(cutpt.rest-r<.08)r=cutpt.rest+.001
    trim(r)
   }
 }else if(drag.kind==='part'){
   if(dist(drag.start,p)<5&&!drag.img)return
   let img=drag.img
   if(!img){
    img=drag.img=new Image();img.className='dragging';img.src=shots[drag.i];$('game').append(img)
   }
   img.style.left=p.x+'px';img.style.top=p.y+'px'
   let near=dist(marker(drag.i),p)<Math.max(innerHeight*.115,59)
   document.querySelector('[data-op="spot-'+drag.i+'"]')?.classList.toggle('near',near)
 }
})
document.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 let {kind,moved,i,img,start}=drag;clearDrag()
 if(kind==='spin'&&!moved)tapToy(xy(e))
 if(kind==='part'&&img){
  if(dist(marker(i),xy(e))<Math.max(60,innerHeight*.121)){fit(i)}
  else {setPins();toast('靠近相同数字，零件就会吸上去')}
 }
})
document.addEventListener('pointercancel',clearDrag)
window.addEventListener('blur',clearDrag)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')close()
 if(plus.mode)return
 if($('nameInput')&&e.key==='Enter'&&!e.isComposing)save()
 if($('veil').children.length||e.target.nodeName==='INPUT')return
 if(e.key==='ArrowRight')angle+=.3
 if(e.key==='ArrowLeft')angle-=.3
 if(e.code==='Space'&&phase===1&&length<total){e.preventDefault();drag={assist:true,kind:'key'}}
 if(e.code==='Space'&&phase===2&&!e.repeat){e.preventDefault();bend()}
})
window.addEventListener('keyup',e=>{if(e.code==='Space'&&drag?.kind==='key')clearDrag()})
const plus=new Extensions({bar,close,dialog:modal,album,toast,
 saveAlbum(){try{localStorage.setItem(key,JSON.stringify(album));return true}catch{return false}},
 resume(){panelUpdate();update(time(),0);W.draw()}
})
window.addEventListener('resize',()=>{if(stageGood){if(plus.mode)return plus.resize();clearDrag();W.layout();place();update(time(),0);W.draw()}})
async function boot(){
 await W.assets();W.layout();go(0);W.draw()
 // A shared demo link must never replace the visitor's normal workshop draft.
 const demo=new URLSearchParams(location.search).get('demo')
 if(['car','build','steering','rc'].includes(demo)){
   plus.enter(1)
   const workshop=plus.current
   workshop.demo=true
   workshop.action('tool','8')
   workshop.action('carstart',demo==='build'?'2':'1')
   if(demo==='rc'||demo==='steering'){
     if(demo==='rc'){
       const {equipRemote}=await import('./rcKit.js')
       const msg=equipRemote(workshop.doc,workshop.car.body)
       if(msg)throw Error(msg)
       workshop.rebuild()
     }
     workshop.action('rcopen')
   }
   workshop.history=new workshop.history.constructor()
   workshop.refresh()
   if(demo==='rc')workshop.action('rcroom')
 }
 stageGood=true;$('loader').remove();document.body.dataset.ready='y';requestAnimationFrame(loop)
}
boot().catch(e=>{console.error(e);$('loader').innerHTML='加载失败，请使用开启硬件加速的新版 Chrome 或 Edge 打开。'})
