import {bossLevel,world,chapter} from './adventure.js'
import {RESCUE,paw,lockArt,curseArt} from './rescue.js'
// A small moving window gives the stalk a constant rendering cost at any height.
const step=178
const X=n=>[-96,99,41,-113,-20,119,-6,-121][(n-1)%8]
const defs=`<defs>
<linearGradient id="blade" x2=".28" y2="1">
<stop stop-color="#f3ff84"/><stop offset=".26" stop-color="#c4ef44"/><stop offset=".6" stop-color="#78c71f"/><stop offset="1" stop-color="#368929"/></linearGradient>
<linearGradient id="shade" x2="0" y2="1"><stop stop-color="#74cb1b"/><stop offset="1" stop-color="#479927"/></linearGradient>
<g id="leaflet" stroke-linecap="round" stroke-linejoin="round">
<path d="M0 0C-8 -49 32 -99 111 -82Q136 -76 148 -85C128 3 59 31 0 0Z" fill="url(#blade)" stroke="#3d8126" stroke-width="4"/>
<path d="M4 -2Q36 -47 141 -80Q100 21 4 -2Z" fill="url(#shade)"/>
<path d="M3 0Q39 -45 136 -79M41 -32Q67 -38 96 -33M70 -50L89 -71M33 -26L43 -60" fill="none" stroke="#ccf553" stroke-width="4"/>
<path d="M9 -38Q33 -82 99 -77" stroke="#f2ffae" stroke-width="6" fill="none"/>
<ellipse cx="57" cy="-60" rx="11" ry="5" transform="rotate(-25 57 -60)" fill="white" opacity=".5"/>
<circle cx="104" cy="-47" r="6" fill="#d7ff91"/><circle cx="102" cy="-49" r="3" fill="white"/>
</g>
<g id="curl"><path d="M0 0C69 10 91 104 149 51C187 17 128 -16 113 19C105 41 139 48 139 27" stroke="#40812c" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M0 -2C69 8 91 102 148 49C182 18 129 -12 115 18Q109 36 130 34" stroke="#b5ed3f" stroke-width="5" stroke-linecap="round" fill="none"/></g>
<g id="lily"><use href="#flower" x="-50" y="-50"/></g>
</defs>`
const use=(id,x,y,r,s,flip=1)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') rotate('+r+') scale('+(s*flip)+' '+s+')"/>'
const lock='<i class="padlock"><svg viewBox="0 0 38 42" fill="#f9fcff" stroke="#4e7b98" stroke-width="3"><path d="M8 20V13a11 11 0 1 1 22 0v7h-6v-7a5 5 0 0 0-10 0v7z"/><rect x="3" y="17" width="32" height="23" rx="6"/><path d="M19 25v7" stroke-linecap="round" stroke-width="5"/></svg></i>'
const format=n=>n.toLocaleString('en-US')
const $=id=>document.getElementById(id)
export class Vine{
  constructor({pick,enter,stars,record,prefs,sound}){
    Object.assign(this,{pick,enter,stars,record,prefs,sound})
    const zone=$('skyTrack')
    const rem=()=>parseFloat(getComputedStyle(document.documentElement).fontSize)
    let grip=null
    zone.onpointerdown=e=>{
      if(e.button!==0||grip)return
      grip={id:e.pointerId,start:e.clientY,pos:this.pos,n:+e.target.closest('.pinNode')?.dataset.n,moved:false}
      zone.setPointerCapture(e.pointerId)
    }
    zone.onpointermove=e=>{
      if(!grip||grip.id!==e.pointerId)return
      const delta=e.clientY-grip.start
      if(Math.abs(delta)>6)grip.moved=true
      if(grip.moved)this.browse(grip.pos+delta/(step*rem()))
    }
    zone.onpointerup=e=>{
      if(grip?.id!==e.pointerId)return
      const {moved,n}=grip
      grip=null
      if(!moved&&n)this.select(n)
    }
    zone.onpointercancel=zone.onlostpointercapture=()=>{grip=null}
    zone.onclick=e=>{const n=+e.target.closest('.pinNode')?.dataset.n;if(!e.detail&&n)this.select(n)}
    zone.onwheel=e=>{
      e.preventDefault()
      this.browse(this.pos-Math.max(-2,Math.min(2,e.deltaY*(e.deltaMode?18:1)/(step*rem()))))
    }
    $('locate').onclick=()=>this.focus(this.top)
  }
  browse(p){
    this.move(p)
    const n=Math.min(this.ceiling,Math.round(this.pos)+1)
    if(n!==this.selected){
      this.selected=n
      this.pick(n)
      this.mark()
    }
  }
  select(n){
    if(n===this.selected&&n<=this.top)return this.enter()
    this.sound.play(n>this.top?'undo':'select',3)
    this.focus(n)
  }
  focus(n){
    this.selected=Math.max(1,Math.min(this.ceiling,n))
    this.pick(this.selected)
    this.move(Math.max(1,this.selected-1),true)
    this.mark()
  }
  mount(top,selected,climb=false){
    this.top=top;this.selected=selected;this.anchor=null
    this.ceiling=(Math.floor((top-1)/40)+1)*40
    this.pos=Math.max(1,selected-1)
    this.pick(selected)
    this.move(this.pos)
    if(!climb||this.prefs.less||selected===1)return
    const trail=$('trail'),pet=trail.querySelector('.traveler')
    const dx=X(selected-1)-X(selected)
    const timing={duration:980,easing:'cubic-bezier(.2,.65,.26,1)'}
    if(selected>2)trail.animate([{translate:'0 -'+step+'rem'},{translate:'0 0'}],timing)
    if(pet){
      pet.animate([{translate:dx+'rem '+step+'rem',rotate:'-6deg'},{translate:dx*.55+'rem -56rem',rotate:'9deg',offset:.65},{translate:'0 0',rotate:'0deg'}],timing)
    }
    trail.querySelector('.nextNode')?.animate([{scale:'.7'},{scale:'.75',offset:.5},{scale:'1.16',offset:.85},{scale:'1'}],timing)
    this.sound.play('rainbow')
  }
  move(p,smooth=false){
    this.pos=Math.max(1,Math.min(this.ceiling-1,p))
    const trail=$('trail')
    if(this.anchor===null||Math.abs(this.anchor-this.pos)>2){
      this.anchor=Math.round(this.pos);this.paint();smooth=false
    }
    trail.style.transition=!this.prefs.less&&smooth?'transform .42s cubic-bezier(.2,.6,.2,1)':'none'
    trail.style.transform='translateY('+((this.pos-this.anchor)*step)+'rem)'
    $('locate').hidden=this.selected===this.top&&Math.abs(this.top-this.pos)<3.2
  }
  mark(){
    for(const b of $('trail').querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.n===this.selected))
  }
  paint(){
    const lo=Math.max(1,this.anchor-5),hi=this.anchor+11
    const Y=n=>(this.anchor-n)*step
    let line='M'+X(lo)+' '+(Y(lo)+step*2)
    line+=' Q'+(X(lo)-160)+' '+(Y(lo)+80)+' '+X(lo)+' '+Y(lo)
    let leaves='',details='',nodes=''
    for(let n=lo;n<=hi;n++){
      const x=X(n),y=Y(n),dir=x<0?-1:1
      line+=' C'+x+' '+(y-85)+' '+X(n+1)+' '+(y-step+88)+' '+X(n+1)+' '+(y-step)
      leaves+=use('curl',x,y+11,dir*7,.94,dir)
      leaves+=use('leaflet',x,y+12,-dir*(n%3===1?5:16),.9,dir)
      leaves+=use('leaflet',x,y+23,dir*12,.65,-dir)
      if(n%2===0)leaves+=use('leaflet',x+dir*51,y+21,dir*58,.47,dir)
      details+=use('lily',x+dir*61,y+4,n*23%360,n%2?.38:.46)
      if(n%3===1)details+=use('lily',x+dir*86,y+19,-21,.24)
      if(n>this.ceiling)continue
      const future=n>this.top,here=n===this.top,done=this.record(n)
      const state=(future?'lockedNode':here?'nextNode':'wonNode')+(bossLevel(n)?' bossNode':'')
      const label='第 '+n+' 关'+(bossLevel(n)?' BOSS '+world(n).boss:'')+(future?'，未解锁':here?'，可挑战':'，已通关')
      const size=Math.min(here?62:49,156/String(n).length)
      const guardian=bossLevel(n)?'<i class="watcher"><img src="'+ART[world(n).art]+'" alt="">BOSS</i>':''
      nodes+='<button class="pinNode '+state+'" data-n="'+n+'" style="left:'+x+'rem;top:'+y+'rem;--digits:'+size+'rem;--side:'+dir+'" aria-label="'+label+'"><span>'+n+'</span>'+guardian+(future?lock:here?'<i class="traveler"><img src="'+ART.poppy+'" alt=""></i>':'<i class="stars">'+this.stars(done.stars)+'</i>')+'</button>'
    }
    const stroke=(w,c,tx=0,ty=0)=>'<path d="'+line+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" transform="translate('+tx+' '+ty+')" stroke-linecap="round"/>'
    const stalk=stroke(75,'#356d27')+stroke(67,'#509e28')+stroke(57,'#77c329',-3,-2)+stroke(40,'#9adb2a',-7,-4)+stroke(19,'#baec38',-12,-6)+stroke(6,'#d5f871',-17,-7)
    $('trail').innerHTML='<svg class="stalk" viewBox="-500 -2500 1000 5000" aria-hidden="true">'+defs+leaves+stalk+details+'</svg>'+nodes
    this.mark()
  }
}
export function growth(total,top,gems){
  const next=skills.find(s=>s.at>total)
  const unlocked=skills.filter(s=>s.at<=total)
  const prev=unlocked.at(-1)?.at||0
  const fraction=next?(total-prev)/(next.at-prev):1
  $('pointsPill').querySelector('span').textContent=format(total)
  $('height').innerHTML='已攀登 <b>'+format(top-1)+'</b> 节'
  $('openBook').innerHTML='<img src="'+ART[next?.id||'bud']+'" alt="">'+
    '<strong>'+(next?'下个技能 · '+next.name:'全部技能已解锁')+'</strong>'+
    '<span class="xpBar"><i style="width:'+fraction*100+'%"></i></span>'+
    '<small>'+(next?'还差 '+format(next.at-total)+' 积分':'累计 '+format(total)+' 积分')+'</small>'+
    '<span class="bookText">技能图鉴<span>　'+unlocked.length+' / '+skills.length+' ›</span></span>'+
    '<span class="wallet"><i class="gem"></i> '+format(gems)+'</span>'
}
export function setSky(level){
  const sky=world(level).sky
  const light=['day','dawn','twilight','aurora'][Math.floor((level-1)/40)%4]
  if(document.body.dataset.sky!==sky)document.body.dataset.sky=sky
  if(document.body.dataset.light!==light)document.body.dataset.light=light
}
export function preview(g,locked,resume,record,active=[]){
  const scene=world(g.level),end=(chapter(g.level)+1)*10
  setSky(g.level)
  $('atlas').querySelector('span').textContent=scene.name
  $('bossJump').dataset.n=end
  $('bossJump').innerHTML='<img src="'+ART[scene.art]+'" alt=""><span>第 '+end+' 关 · BOSS<b>'+scene.boss+' ›</b></span>'
  $('passport').classList.toggle('bossPass',!!g.boss)
  $('guardPreview').hidden=!g.boss
  if(g.boss)$('guardPreview').innerHTML='<img src="'+ART[scene.art]+'" alt=""><span>BOSS · '+scene.boss+'<small>生命 '+g.boss.hp+' / '+g.boss.max+'</small><b>▶ '+scene.spell+'</b></span>'
  $('pinName').textContent='第 '+g.level+' 关'
  $('region').textContent=g.mapName+' · '+(g.steps===null?Math.ceil(g.seconds)+' 秒':g.steps+' 步')
  const src=t=>ART[t.fx==='rainbow'?'rainbow':petKey(t.k,active[t.k])]
  $('mini').innerHTML=g.cells.map((t,i)=>t.gap?'<i class="voidMini"></i>':
    '<i class="'+(g.frost.includes(i)?'frozenMini':'')+'"><img src="'+src(t)+'" alt="">'+(t.hex?curseArt:lockArt(t.lock,true))+'</i>').join('')
  $('mission').innerHTML=g.boss?'<span>弱点 <img src="'+ART[petKey(g.boss.weak,active[g.boss.weak])]+'" alt=""> × 3</span>':g.mode==='rush'?'目标 '+format(g.threshold)+' 分':
    g.goals.map(t=>'<span>'+(t.k===RESCUE?paw:t.k===6?'<i class="iceCube"></i>':'<img src="'+src(t)+'" alt="">')+(t.left||'✓')+'</span>').join('')
  $('enter').textContent=locked?'尚未解锁':resume?'继续游戏':g.boss?'挑战守卫':record.stars?'再次挑战':'开始闯关'
  $('enter').disabled=locked
  $('enter').title=locked?'先通关下方的关卡':record.best?'本关最高分 '+record.best:''
}
import {petKey} from './form-panel.js'
import {skills} from './progression.js'
