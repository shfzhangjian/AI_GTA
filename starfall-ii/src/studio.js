// Project the actual transforms from the glTF skeleton after AnimationMixer evaluation.
import { Vector3 } from 'three'
const FACE=/^(Brow|Iris|Eye|Lid|Lip|Jaw|Mouth|Smile)/
const FLOW=/^(Mantle|Cape|Ends|Hair)/
const poses={Idle:'待机',Run:'疾跑',Attack:'普攻',Cast:'一技能',Skill:'二技能',Ult:'终极技',Portrait:'神态',Die:'倒地'}
const $=s=>document.querySelector(s)
export class Studio{
  constructor(view,zoom){
    this.view=view
    this.zoom=zoom
    this.panel=$('#studio')
    this.layer=$('#rigLayer')
    this.ctx=this.layer.getContext('2d')
    this.panel.innerHTML='<header>动作鉴赏 <small></small></header><div class="poses">'+Object.entries(poses).map(([id,name])=>'<button data-pose="'+id+'">'+name+'</button>').join('')+'</div>'+
      '<div class="transport"><button data-show>显示骨骼</button><button data-rate>慢放</button><button data-hold>暂停</button></div>'+
      '<div class="angles"><button data-angle="0">正面</button><button data-angle="90">侧面</button><button data-angle="180">背面</button></div>'+
      '<input type="range" id="scrub" min="0" max="1000" step="1" aria-label="动作进度">'
    this.slider=$('#scrub')
    this.panel.onclick=e=>{
      const b=e.target.closest('button')
      if(!b)return
      if(b.dataset.pose){
        this.zoom(b.dataset.pose==='Portrait')
        this.choose(b.dataset.pose)
      }else if(b.hasAttribute('data-angle')){
        this.view.rotation=Number(b.dataset.angle)*Math.PI/180
      }else if(b.hasAttribute('data-show')){
        this.layer.hidden=!this.layer.hidden
      }else if(b.hasAttribute('data-rate'))this.slow=!this.slow
      else if(b.hasAttribute('data-hold'))this.hold=!this.hold
      this.ui()
    }
    this.slider.oninput=()=>{
      const a=this.view.active.current
      this.hold=true
      a.paused=false
      a.time=(+this.slider.value/1000)*a.getClip().duration
      this.view.active.mixer.update(0)
      this.ui()
    }
    this.enabled=false
  }
  select(){
    this.bones=[]
    this.view.active.obj.traverse(o=>{if(o.isBone)this.bones.push(o)})
    this.points=new Map(this.bones.map(o=>[o,new Vector3()]))
    $('#studio small').textContent=this.bones.length+' 根骨骼'
    if(this.enabled)this.choose(this.pose)
  }
  toggle(on=!this.enabled){
    this.enabled=on
    this.panel.hidden=this.layer.hidden=!on
    this.hold=this.slow=false
    $('#rigView').setAttribute('aria-pressed',on)
    $('#rigView').textContent=on?'收起动作':'骨骼动作'
    document.body.classList.toggle('studio',on)
    if(on)this.choose(this.view.portrait?'Portrait':'Idle')
    else{
      this.view.preview=0
      this.view.active.play(this.view.portrait?'Portrait':'Idle')
    }
  }
  choose(pose){
    this.pose=pose
    this.hold=false
    this.view.preview=0
    const a=this.view.active
    a.mixer.stopAllAction()
    a.play(pose,null,a.seq+1)
    a.current.stopFading().setEffectiveWeight(1)
    a.mixer.update(0)
    this.ui()
  }
  ui(){
    for(const b of this.panel.querySelectorAll('button[data-pose]'))b.setAttribute('aria-pressed',b.dataset.pose===this.pose)
    $('[data-hold]').textContent=this.hold?'播放':'暂停'
    $('[data-rate]').setAttribute('aria-pressed',!!this.slow)
    $('[data-show]').setAttribute('aria-pressed',!this.layer.hidden)
  }
  step(dt){
    const a=this.view.active
    if(!this.hold){
      if(a.current.paused)a.current.reset().play()
      a.mixer.update(dt*(this.slow ? .35 : 1))
      this.slider.value=Math.round(1000*a.current.time/a.current.getClip().duration)
    }
  }
  draw(){
    if(this.layer.hidden)return
    const {w,h,cam,r}=this.view,c=this.ctx,d=r.getPixelRatio()
    if(this.layer.width!==r.domElement.width||this.layer.height!==r.domElement.height){
      this.layer.width=r.domElement.width
      this.layer.height=r.domElement.height
    }
    c.setTransform(d,0,0,d,0,0)
    c.clearRect(0,0,w,h)
    const size=Math.max(.65,Math.min(1.6,h/850))
    for(const [o,p] of this.points){
      p.setFromMatrixPosition(o.matrixWorld).project(cam)
      p.x=(p.x+1)*w/2;p.y=(1-p.y)*h/2
    }
    c.lineJoin='round'
    for(const [o,p] of this.points){
      const q=this.points.get(o.parent)
      if(!q||FACE.test(o.name))continue
      const dx=p.x-q.x,dy=p.y-q.y,L=Math.hypot(dx,dy)
      if(L<.2)continue
      const flow=FLOW.test(o.name)
      const u=Math.min(size*(flow?2.5:4.5),.08*L)/L
      const x=q.x+.22*dx,y=q.y+.22*dy
      c.beginPath();c.moveTo(q.x,q.y);c.lineTo(x+u*dy,y-u*dx);c.lineTo(p.x,p.y);c.lineTo(x-u*dy,y+u*dx);c.closePath()
      c.strokeStyle='#041832d9';c.lineWidth=size*3.6;c.stroke()
      c.fillStyle=flow?'#a688fcaf':'#41d9feb9';c.fill()
      c.strokeStyle=flow?'#e9d2ff':'#bfffff';c.lineWidth=size*1.2;c.stroke()
    }
    for(const [o,p] of this.points){
      const face=FACE.test(o.name)
      c.beginPath();c.arc(p.x,p.y,size*(face?(this.view.portrait?3:1.6):3.3),0,2*Math.PI)
      c.fillStyle=face?'#ffdf85':'#e0ffff';c.strokeStyle='#0b2543';c.lineWidth=size*1.55
      c.fill();c.stroke()
    }
  }
}
