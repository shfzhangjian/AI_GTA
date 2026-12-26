import {btn,$,esc,glyph} from './studioUI.js'
import {Workshop,craftThumb} from './workshop.js'
import {Rooms} from './rooms.js'
import {play} from './audio.js'
import {layout} from './world.js'
export function modeTabs(active){
 return '<div class="steps xnav">'+['图纸制作','自由创作','我的房间'].map((s,i)=>'<button class="step '+(i===active?'active':'')+'" data-op="mode-'+i+'">'+glyph(['box','pen','room'][i])+s+'</button>').join('')+'</div>'
}
export class Extensions{
 constructor(opts){
  Object.assign(this,opts)
  this.mode=0
  this.ui=document.createElement('section');this.ui.id='extra'
  this.ui.innerHTML='<div id="xleft"></div><div id="xright"></div><div id="xdock"></div>'
  $('game').appendChild(this.ui)
  const stage=$('stage')
  const act=e=>{
   if(!this.mode)return
   const b=e.target.closest('[data-x]')
   if(!b||b.disabled)return
   const [k,n]=b.dataset.x.split(':')
   if(k==='dismiss'){this.close();return}
   if(k==='keep'){this.finish();return}
   if(k==='place'){this.close();this.enter(2,this.album.length-1);return}
   if(k==='edit'){this.close();this.enter(1,this.pending);return}
   play('tap');this.current.action(k,n)
  }
  document.addEventListener('click',act)
  for(let type of ['input','change'])this.ui.addEventListener(type,e=>{
   if(e.target.dataset.range)this.current?.onRange(e.target.dataset.range,e)
  })
  stage.addEventListener('pointerdown',e=>{
   if(!this.mode||this.pointer!=null||e.button===1)return
   this.pointer=e.pointerId;stage.setPointerCapture(this.pointer);this.current.down(e)
  })
  stage.addEventListener('pointermove',e=>{if(this.mode&&(this.pointer===e.pointerId||this.pointer==null&&this.current?.car?.lead))this.current.move(e)})
  stage.addEventListener('pointerup',e=>{
    if(!this.mode||e.pointerId!==this.pointer)return
    this.pointer=null;this.current.up(e)
  })
  stage.addEventListener('pointercancel',()=>this.cancelDrag())
  window.addEventListener('blur',()=>this.cancelDrag())
  stage.addEventListener('contextmenu',e=>{if(this.mode)e.preventDefault()})
  stage.addEventListener('wheel',e=>{if(this.mode){e.preventDefault();this.current.wheel(e)}},{passive:false})
  window.addEventListener('keydown',e=>{
   if(!this.mode)return
   if($('freeName')&&e.key==='Enter'&&!e.isComposing){this.finish();return}
   if($('veil').children.length)return
   if(e.ctrlKey||e.metaKey){
     if(['z','y'].includes(e.key.toLowerCase())){e.preventDefault();this.current.action(e.shiftKey||e.key==='y'?'redo':'undo')}
     return
   }
   if(e.key==='Escape'){this.current.cancel();this.current.refresh()}
   if(e.key==='Delete'&&e.target.nodeName!=='INPUT'&&(this.mode===2||this.current.part))this.current.action('delete')
  })
 }
 cancelDrag(){if(this.pointer!=null)this.current?.cancel();this.pointer=null}
 get current(){return this.mode===1?this.free:this.mode===2?this.rooms:null}
 enter(mode,data){
   this.cancelDrag();this.close()
   if(this.mode)this.current.leave()
   this.mode=mode;$('game').dataset.mode=mode
   $('toast').classList.remove('show')
   $('stage').style.cursor=mode?'default':'grab'
   this.bar()
   if(!mode){this.resume();return}
   if(mode===1&&!this.free)this.free=new Workshop(this)
   if(mode===2&&!this.rooms)this.rooms=new Rooms(this)
   this.current.enter(data);this.current.tick()
 }
 resize(){layout();this.current.layout();this.current.tick()}
 tick(t){this.current?.tick(t)}
 help(){
  this.dialog(this.mode===1?'自由创作指南':'装扮房间',this.current.help().map(([ic,n,p])=>'<div class="helpRow">'+glyph(ic)+'<div><b>'+n+'</b><p>'+p+'</p></div></div>').join('')+btn('dismiss','check','知道了','action'))
 }
 saveFree(doc){
   if(!doc.parts.length)return
   this.current.settle()
   this.dialog('收藏自由作品','<input id="freeName" aria-label="作品名称" maxlength="14" value="纸艺小作 '+(this.album.length+1)+'"><p class="txt">桌上的 '+doc.parts.length+' 片纸会一起收藏。多余的纸片可以先选中并丢弃。</p>'+btn('keep','heart','收入作品柜','action')+btn('dismiss','','继续制作','minor'))
   $('freeName').select()
 }
 finish(){
   if(!$('freeName'))return
   const doc=structuredClone(this.free.doc)
   const name=$('freeName').value.trim()||'我的纸艺玩具'
   const img=craftThumb(doc)
   this.album.unshift({kind:'craft',doc,name,img})
   const saved=this.saveAlbum()
   this.bar();this.current.render();play('save')
   this.dialog('作品完成！','<img class="newtoy" src="'+img+'" alt=""><h2>'+esc(name)+'</h2><p class="txt">'+(saved?'已收藏到作品柜，随时可以取出再创作。':'当前浏览器存储空间不足，本次打开期间仍可使用。')+'</p>'+btn('place','room','摆进我的房间','action')+btn('dismiss','','继续创作','minor'))
 }
 openCraft(entry){
   this.pending=entry.doc
   if(!this.mode)this.enter(1)
   this.dialog('取出「'+esc(entry.name)+'」？','<p class="txt">这件作品会放到自由工作台上。撤销可回到原来的草稿。</p>'+btn('edit','pen','继续创作','action')+btn('dismiss','','取消','minor'))
 }
}
