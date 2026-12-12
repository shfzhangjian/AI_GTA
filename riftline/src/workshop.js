import {WEAPONS,statsFor} from './sim.js'
import {preview,thumbs} from './armory.js'

// Each column is a mutually exclusive game perk. Index zero means empty.
const titles=['能量核心','蓄能模块','机动芯片']
const parts=[
  [
    ['超载','#ff893c','M17 3 6 15l7 1-2 9 12-14h-8Z',(a,b)=>'伤害 '+a.damage+' → '+b.damage],
    ['脉冲','#ffcc54','M3 14h5l3-8 5 16 3-8h6',(a,b)=>'攻速 '+round(a.rate)+' → '+round(b.rate)+'/秒'],
    ['虹吸','#ff5478','M14 3c-1 5-8 9-8 14a8 8 0 0 0 16 0c0-5-7-9-8-14ZM11 17h6m-3-3v6',(_,w)=>'击败回复 '+w.heal+' 生命']
  ],[
    ['聚能','#42e4d9','m14 3 10 5.5L14 14 4 8.5ZM4 14l10 5.5L24 14M4 19.5 14 25l10-5.5',(a,b)=>'弹量 '+a.mag+' → '+b.mag],
    ['闪充','#47b4ff','M10 4h8m-4 0v3m7 2 2-2m-9 9 5-5M6 10a9 9 0 1 1-1 10M2 14h6m-5 3h3',(a,b)=>'换弹 '+round(a.reload)+' → '+round(b.reload)+' 秒'],
    ['回流','#91ed79','M5 13a9 9 0 0 1 16-5l2 3m0-6v6h-6m6 4a9 9 0 0 1-16 5l-2-3m0 6v-6h6',(_,w)=>'击败补充 '+w.refund+' 弹量']
  ],[
    ['疾行','#77d9ff','M4 5l9 9-9 9m10-18 9 9-9 9',(_,w)=>'移动速度 +'+Math.round((w.speed-1)*100)+'%'],
    ['跃迁','#b69aff','m4 13 10-9 10 9M14 5v15m-6 4h12',(_,w)=>'跳跃初速 +'+Math.round((w.jump-1)*100)+'%'],
    ['复苏','#49e7a7','M10 4h8v6h6v8h-6v6h-8v-6H4v-8h6Z',(a,b)=>'回血等待 '+a.regenDelay+' → '+b.regenDelay+' 秒']
  ]
]
function round(x){return Number(x.toFixed(3))}
const part=(slot,id)=>parts[slot]?.[id-1]
const glyph=d=>'<svg viewBox="0 0 28 28" aria-hidden="true"><path d="'+d+'"/></svg>'
export function signals(row){
  if(!row?.some(Boolean))return ''
  return '<em class="sockets" aria-label="已装 '+row.filter(Boolean).length+' 件附件">'+
    row.map((id,i)=>'<i style="--gem:'+(part(i,id)?.[1]||'#6c7c89')+'"></i>').join('')+'</em>'
}

export function workshopMarkup(icon){
  return '<div class="benchHead"><h2>武器库</h2><span id="itemName"></span><span id="itemType"></span>'+
    '<small id="saveNote" role="status">配装自动保存</small><button data-act="back" aria-label="关闭">'+icon('x')+'</button></div>'+
    '<div class="benchView"><div id="inspect"><div class="viewHint">'+icon('rotate-3d')+'拖动旋转</div>'+
    '<div class="zoomTools"><button data-zoom="out" aria-label="缩小">−</button><button data-zoom="reset" aria-label="重置视角">'+icon('focus')+'</button><button data-zoom="in" aria-label="放大">+</button></div></div>'+
    '<div id="benchStats" aria-live="polite"></div></div>'+
    '<section class="benchPanel" aria-label="附件强化"><div class="benchLabel"><h3>附件强化</h3><span id="modCount"></span>'+
    '<button data-clear-mods>全部卸下</button></div>'+
    '<div class="modSlots">'+titles.map((title,i)=>'<button data-slot="'+i+'"><b>'+title+'</b><span></span></button>').join('')+'</div>'+
    '<div class="modList">'+parts[0].map((_,i)=>'<button data-mod="'+(i+1)+'"></button>').join('')+'</div>'+
    '<button class="primary" data-act="equip"></button></section>'+
    '<div class="benchRack" aria-label="选择武器">'+thumbs.map((url,i)=>'<button data-gun="'+i+'" aria-label="'+WEAPONS[i].name+' '+WEAPONS[i].title+'">'+
      '<img alt="" src="'+url+'"><span>'+WEAPONS[i].name+'</span><div></div></button>').join('')+'</div>'
}

export function setupWorkshop(root,cfg,icon,save){
  const $=s=>root.querySelector(s)
  const area=$('#inspect')
  let index=cfg.weapon,slot=0,spin=.18,tilt=.08,zoom=1,drag=null
  const render=()=>preview(area,index,spin,tilt,zoom,cfg.mods[index])
  function resetView(){spin=.18;tilt=.08;zoom=1;drag=null}
  function scale(k){zoom=Math.max(.62,Math.min(1.86,zoom*k));render()}
  function update(repaint=true){
    const row=cfg.mods[index],w=statsFor(index,row),base=statsFor(index,[])
    const count=row.filter(Boolean).length
    $('#itemName').textContent=w.name+' · '+w.title
    $('#itemType').textContent=w.type
    $('#modCount').textContent=count+' / 3'
    $('[data-clear-mods]').disabled=!count
    $('[data-act="equip"]').innerHTML=(index===cfg.weapon?icon('check')+'完成配装':'装备为初始武器')
    root.querySelectorAll('[data-gun]').forEach((btn,i)=>{
      btn.classList.toggle('selected',i===index)
      btn.setAttribute('aria-pressed',i===index)
      btn.querySelector('div').innerHTML=signals(cfg.mods[i])
    })
    root.querySelectorAll('[data-slot]').forEach((btn,i)=>{
      const item=part(i,row[i])
      btn.setAttribute('aria-pressed',slot===i)
      btn.style.setProperty('--gem',item?.[1]||'#9cacb7')
      btn.querySelector('span').textContent=item?item[0]:'空槽'
    })
    root.querySelectorAll('[data-mod]').forEach((btn,i)=>{
      const [name,color,d,describe]=parts[slot][i]
      const active=i+1===row[slot]
      const candidate=row.slice()
      candidate[slot]=i+1
      const compare=describe(base,statsFor(index,candidate))
      btn.style.setProperty('--gem',color)
      btn.setAttribute('aria-pressed',active)
      btn.setAttribute('aria-label',(active?'卸下':'装配')+name+'，'+compare)
      btn.innerHTML='<div class="modGlyph">'+glyph(d)+'</div><div class="modCopy"><b>'+name+'</b><span>'+compare+'</span></div>'+
        '<div class="modToggle">'+(active?'卸下':icon('plus')+'装配')+'</div>'
    })
    const fields=[['伤害','damage',''],['攻速','rate','/秒'],['弹量','mag',''],['换弹','reload','s']]
    $('#benchStats').innerHTML=fields.map(([name,k,unit])=>{
      const delta=round(w[k]-base[k])
      return '<div><span>'+name+'</span><strong>'+round(w[k])+'<small>'+unit+'</small></strong>'+
        (delta?'<b>'+(delta>0?'+':'')+delta+'</b>':'')+'</div>'
    }).join('')
    if(repaint)render()
  }
  function commit(){
    const row=cfg.mods[index]
    $('#saveNote').textContent=save()?'配装已保存':'仅本次生效'
    preview(null,index,.05,.025,1.07,row)
    $('[data-gun="'+index+'"] img').src=thumbs[index]
    if(cfg.weapon===index)document.getElementById('preview').src=thumbs[index]
    update()
  }
  function handle(d){
    if(d.gun!==undefined){index=+d.gun;resetView();update()}
    else if(d.slot!==undefined){slot=+d.slot;update(false)}
    else if(d.mod!==undefined){
      const row=cfg.mods[index]
      row[slot]=row[slot]===+d.mod?0:+d.mod
      commit()
    }else if(d.clearMods!==undefined){
      cfg.mods[index]=[0,0,0]
      commit()
    }else if(d.zoom==='reset'){resetView();render()}
    else if(d.zoom)scale(d.zoom==='in'?1.18:1/1.18)
  }
  area.onpointerdown=e=>{
    if(e.target.closest('button')||drag)return
    drag={x:e.clientX,y:e.clientY,id:e.pointerId}
    area.setPointerCapture?.(e.pointerId)
  }
  area.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    spin+=(e.clientX-drag.x)*.012
    tilt=Math.max(-1.45,Math.min(1.45,tilt+(e.clientY-drag.y)*.012))
    drag.x=e.clientX;drag.y=e.clientY;render()
  }
  area.onpointerup=area.onpointercancel=area.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
  area.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))}
  const resize=new ResizeObserver(()=>{if(area.isConnected)render()})
  resize.observe(area)
  update()
  return {handle,get index(){return index},dispose(){resize.disconnect()}}
}
