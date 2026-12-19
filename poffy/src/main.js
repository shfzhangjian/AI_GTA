import {evolve,EVOLVE_LEVEL} from './evolution.js'
import {petKey,petName,evolutionPanel,crystal} from './form-panel.js'
import {initPets,readyPet,ability,train,need,trialBoss,forecast} from './pets.js'
import {faces,roster,updateSelection,petMeter} from './pet-panel.js'
import {petAttack} from './pet-effects.js'
import {N,LEN,Game,near,around,valid,x,y,names,kinds,MODES} from './game.js'
import {barriers,lockArt,RESCUE,RESCUE_BONUS,paw,helps,curseArt} from './rescue.js'
import {skills,frontier,migrate} from './progression.js'
import {Vine,growth,preview,setSky} from './vine.js'
import {world,worlds,initAdventure,rank,price,describe,upgrade,treasure,claim,prizes,counter,spellStats} from './adventure.js'
import {bossAttack,returnStars} from './boss-effects.js'
import {Effects,finishers} from './effects.js'
import {Sound} from './sound.js'
const $=id=>document.getElementById(id), q=s=>document.querySelector(s)
const grid=$('grid'),modal=$('modal'),root=$('game')
const make=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 100 100"><use href="#'+id+'"/></svg>'
const paint=(el,html)=>{if(el.dataset.content!==html){el.innerHTML=html;el.dataset.content=html}}
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('poffy2:'+key))??def}catch{return def}}
const write=(key,value)=>{try{localStorage.setItem('poffy2:'+key,JSON.stringify(value))}catch{}}
const prefs={mute:false,sound:true,music:true,less:matchMedia('(prefers-reduced-motion:reduce)').matches,tilt:false,angle:32,spin:-6,show:'rainbow',...read('settings',{})}
const runs=read('runs',{}),progress=read('progress',{})
const sound=new Sound(prefs)
const garden=initAdventure(read('garden',null)??migrate(progress,runs))
const pets=initPets(garden)
const currentName=k=>petName(k,pets.active[k])
write('garden',garden)
let exploring=false,candidate,aim='',learned=[],demo=null
let g,busy=false,selected=-1,hammer=false,drag=null,cursor=0,keyPath=[],pulseTimer,toastTimer,started=false
const colors=['#c32f5a','#cd7c14','#1072c3','#448619','#c24e0d','#7521ad']
const pause=ms=>new Promise(r=>setTimeout(r,prefs.less?Math.min(ms,80):ms))
const haptic=ms=>{if(!prefs.less&&navigator.vibrate)navigator.vibrate(ms)}
const setPressed=(el,value)=>el.setAttribute('aria-pressed',String(value))
const stars=(n)=>make(3,i=>'<svg class="'+(i<n?'on':'')+'" viewBox="0 0 100 100"><use href="#star"/></svg>')
for(const v of document.querySelectorAll('.vine'))v.innerHTML=icon('sprig')+icon('flower')
$('breeze').innerHTML=make(16,i=>'<i style="left:'+Math.random()*106+'%;animation-delay:-'+(Math.random()*18)+'s;animation-duration:'+(12+Math.random()*12)+'s;scale:'+(i%4+2)/5+'"></i>')
$('modes').innerHTML=Object.entries(MODES).map(([k,m])=>'<button data-mode="'+k+'" title="'+m.hint+'">'+m.name+'</button>').join('')
grid.innerHTML=make(LEN,i=>'<div class="cell'+((x(i)+y(i))%2?' dark':'')+'" data-i="'+i+'" role="button"></div>')
const cells=[...grid.children]
const effects=new Effects(cells,prefs)
const buttons=[...$('modes').children]
const view=new Vine({stars,prefs,sound,enter:enterLevel,record:n=>record(g.mode,n),pick:n=>{
  candidate=n===g.level&&!g.over?g:new Game(g.mode,n,null,garden.seed,garden.total,garden.ranks)
  preview(candidate,n>view.top,candidate===g&&g.started,record(g.mode,n),pets.active)
}})
const animate=(el,keys,duration,delay=0)=>{
  if(!prefs.less&&el)el.animate(keys,{duration,delay,easing:'cubic-bezier(.2,.65,.3,1)',fill:'backwards'})
}
function toast(text,time=1850){
  clearTimeout(toastTimer)
  $('toast').textContent=text
  $('toast').classList.toggle('show',!!text)
  if(text)toastTimer=setTimeout(()=>$('toast').classList.remove('show'),time)
}
function save(){
  if(!busy&&g&&!g.over){
    runs[g.mode]=JSON.parse(JSON.stringify(g))
    write('runs',runs)
  }
}
function record(mode=g.mode,level=g.level){return progress[mode]?.[level]||{stars:0,best:0}}
function unlocked(mode){return frontier(progress[mode])}
function toggleMap(state){
  exploring=state
  $('journey').hidden=!state
  document.body.classList.toggle('explore',state)
  write('screen',state?'map':'play')
  cancel();effects.reset();toast('')
}
function levels(climb=false,number=g.level){
  if(busy)return
  if(modal.open){afterResult=false;close()}
  save()
  toggleMap(true)
  const top=unlocked(g.mode)
  mapStats(top)
  view.mount(top,Math.min(top,number),climb)
}
function mapStats(top){
  growth(garden.total,top,garden.gems)
  const count=garden.chests.length
  q('#loot b').textContent=count
  $('loot').classList.toggle('full',count>0)
  $('loot').title=count?'待开宝箱 × '+count:'通关后获得宝箱'
}
function refreshGarden(){
  write('garden',garden)
  g.equip(garden.total,garden.ranks)
  if(!g.over){render();hud();save()}
  else petMeter(pets,null)
  if(exploring){
    mapStats(view.top)
    candidate.equip(garden.total,garden.ranks)
    preview(candidate,candidate.level>view.top,candidate===g&&g.started,record(g.mode,candidate.level),pets.active)
  }
}
function enterLevel(){
  if(!exploring||modal.open||!candidate||candidate.level>unlocked(g.mode))return
  if(candidate!==g&&g.started&&!g.over){
    return show('confirm','切换关卡？','<p>本关的进度会重置，已获得的积分和星星会保留。</p>'+htmlButton('confirm','进入第 '+candidate.level+' 关','positive')+htmlButton('back','留在地图'))
  }
  enterCandidate()
}
function enterCandidate(){
  toggleMap(false)
  load(candidate.mode,candidate.level,false,candidate)
}
$('enter').onclick=enterLevel
function updateTime(model=g){
  const left=$('left')
  left.textContent=model.mode==='rush'?Math.ceil(model.seconds):model.steps
  left.classList.toggle('urgent',model.mode==='rush'?model.seconds<=10:model.steps<=5)
}
function hud(model=g){
  const g=model
  const rush=g.mode==='rush'
  const scene=world(g.level),boss=g.boss
  if(!exploring||demo)setSky(g.level)
  const collection=model.previewPets||pets
  petMeter(collection,boss)
  const portrait=boss?scene.art:'poppy'
  const mascot=q('.bunny img')
  if(mascot.dataset.art!==portrait){mascot.src=ART[portrait];mascot.dataset.art=portrait}
  $('status').classList.toggle('duel',!!boss)
  $('goals').hidden=q('.targets .label').hidden=!!boss
  $('enemy').hidden=!boss
  if(boss){
    const stats=spellStats(g)
    $('enemy').dataset.guardian=scene.art
    $('enemy').classList.toggle('rage',stats.rage)
    $('enemy').title=stats.spell+' · '+stats.details
    $('enemy').classList.toggle('protected',!!boss.ward)
    $('spellName').textContent=(boss.ward?(boss.ward===2?'守护×2 · ':'守护 · '):stats.rage?'狂暴 · ':'')+stats.spell
    paint($('enemyName'),'<img alt="" src="'+ART[scene.art]+'">BOSS · '+scene.boss+' <i>?</i>')
    q('#hp i').style.width=boss.hp/boss.max*100+'%'
    q('#hp b').textContent=boss.hp+' / '+boss.max+(boss.shield?'　盾 '+boss.shield:'')
    paint($('warning'),'<img alt="'+petName(boss.weak,collection.active[boss.weak])+'" src="'+ART[petKey(boss.weak,collection.active[boss.weak])]+'">×3 <b class="'+(boss.count===1?'danger':'')+'">'+(boss.count===1?'下次施法':boss.count+' 次后施法')+'</b>')
  }
  q('#level span').textContent='第 '+g.level+' 关'
  $('level').classList.toggle('long',g.level>=100)
  q('.steps .label').textContent=rush?'剩余秒数':'剩余步数'
  q('.targets .label').textContent=rush?'目标得分':g.goals.some(t=>t.k===RESCUE)?'收集与救援':'收集目标'
  updateTime(g)
  paint($('goals'),rush?'<b>'+g.threshold.toLocaleString('en-US')+'</b>':g.goals.map(t=>t.k===RESCUE?
    '<button class="goal rescueGoal '+(!t.left?'done':'')+'" data-goal="'+RESCUE+'" title="救援规则" aria-label="还需解救 '+t.left+' 只动物，查看救援规则">'+paw+'<b>'+(t.left||'✓')+'</b></button>':
    '<div class="goal '+(!t.left?'done':'')+'" data-goal="'+t.k+'" aria-label="'+(t.k===6?names[6]:petName(t.k,collection.active[t.k]))+'还差'+t.left+'个">'+(t.k===6?'<i class="iceCube"></i>':'<img src="'+ART[petKey(t.k,collection.active[t.k])]+'" alt="">')+'<b>'+(t.left||'✓')+'</b></div>').join(''))
  $('score').textContent=g.score.toLocaleString('en-US')
  q('.meter div').style.width=Math.min(100,g.score/g.threshold*100)+'%'
  paint(q('.meter .stars'),stars(g.stars))
  for(const key of ['hammer','shuffle']){
    const count=g[key]+garden.stock[key]
    q('#'+key+' b').textContent=count
    $(key).disabled=!count
  }
  const ready=g.power>=g.capacity
  $('power').className=ready?'ready':'charging'
  $('power').style.setProperty('--charge',g.power/g.capacity*100+'%')
  q('#power span').textContent=ready?'一键消除':'充能 '+g.power+' / '+g.capacity
  $('power').title='一键清屏，每消除 '+g.capacity+' 个团子充满一次'
  $('power').setAttribute('aria-disabled',String(!ready))
  const readySkills=skills.filter(s=>g.ready(s.id))
  q('#powers b').textContent=readySkills.length
  q('#powers b').hidden=!readySkills.length
  q('#powers img').src=ART[aim||readySkills[0]?.id||'bud']
  $('powers').title=$('pointsPill').title='累计积分 '+garden.total.toLocaleString('en-US')+' · 查看技能'
}
function render(phase='',model=g){
  const g=model
  grid.dataset.region=g.region
  const old=new Map(cells.map((c,i)=>[c.dataset.id,i]))
  cells.forEach((cell,i)=>{
    const {id,k,fx,lock,hex}=g.cells[i]
    const form=(model.previewPets||pets).active[k]||0
    cell.classList.toggle('gap',!!g.cells[i].gap)
    cell.setAttribute('aria-disabled',String(!!g.cells[i].gap))
    const ice=g.frost.filter(a=>a===i).length
    cell.classList.toggle('ice',ice>0)
    cell.classList.toggle('double',ice===2)
    const state=lock?lock.kind+lock.left:hex?'cursed':ice?'frost'+ice:''
    if(+cell.dataset.form===form&&cell.dataset.id===String(id)&&cell.dataset.fx===fx&&cell.dataset.state===state&&phase!=='deal')return
    cell.dataset.form=form
    cell.dataset.state=state
    cell.classList.toggle('trapped',!!lock)
    cell.dataset.id=id;cell.dataset.fx=fx
    cell.classList.toggle('bonus',!!fx)
    if(g.cells[i].gap){
      cell.innerHTML=icon('sprig')
      cell.setAttribute('aria-label','草丛，不可交换')
      return
    }
    const label=fx==='rainbow'?kinds.rainbow:petName(k,form)+(kinds[fx]||'')
    cell.setAttribute('aria-label',(y(i)+1)+' 行 '+(x(i)+1)+' 列 '+label+(lock?' '+barriers[lock.kind]+'，还剩 '+lock.left+' 层':hex?' 星咒，消除额外回充 4 点':ice?' '+ice+' 层薄冰':''))
    const badge=fx&&fx!=='rainbow'?'<span class="special '+fx+'">'+({h:'<i>◀</i><i>▶</i>',v:'<i>▲</i><i>▼</i>',burst:'✹'})[fx]+'</span>':''
    cell.innerHTML='<div class="piece"><div class="pet" style="--rim:'+colors[k]+'"><img alt="" src="'+ART[fx==='rainbow'?fx:petKey(k,form)]+'">'+badge+(hex?curseArt:'')+'</div></div>'+lockArt(lock)
    const from=old.get(String(id))
    const el=cell.firstChild
    if(phase==='deal')animate(el,[{opacity:0,transform:'scale(.25)'},{opacity:1,transform:'scale(1.07)',offset:.76},{transform:'scale(1)'}],300,(x(i)+y(i))*19)
    else if(phase==='cast'){
      if(lock||hex)animate(cell.querySelector('.shell,.starHex'),[{scale:.3,opacity:.1},{scale:1.21,filter:'brightness(1.45)',offset:.55},{scale:1,opacity:1}],390)
    }
    else if(lock)return
    else if(phase==='drop'){
      const dist=from===undefined?Math.min(3,y(i)+1):y(i)-y(from)
      animate(el,[{transform:'translateY(-'+dist*100+'%) scale(.89)',opacity:from===undefined?0:1},{opacity:1,offset:.4},{transform:'translateY(4%) scale(1.03,.94)',offset:.82},{transform:'none'}],265,x(i)*6)
    }else if(phase==='remix'){
      animate(el,[{transform:'translate('+((3.5-x(i))*80)+'%,'+((3.5-y(i))*80)+'%) rotate(-90deg) scale(.38)'},{transform:'none'}],360)
    }else if(from!==undefined){
      animate(el,[{transform:'translate('+((x(from)-x(i))*100)+'%,'+((y(from)-y(i))*100)+'%)'},{transform:'none'}],168)
    }
  })
}
function clearGuide(){
  clearTimeout(pulseTimer)
  cells.forEach(c=>c.classList.remove('lit','chosen','nearLock','helpLock'))
  effects.link([])
}
function selectPath(path){
  clearGuide()
  path.forEach(i=>cells[i].classList.add('chosen'))
  if(path.length>1)effects.link([...path])
}
function cancel(){
  selected=-1;drag=null;keyPath=[]
  clearGuide()
  hammer=false;aim=''
  $('powers').classList.remove('armed')
  $('hammer').classList.remove('armed')
  root.classList.remove('armed')
  setPressed($('hammer'),false)
}
function load(mode,level,restore=false,preset=null){
  cancel();effects.reset();toast('')
  const slot=restore?runs[mode]:null
  g=preset||new Game(mode,level,slot,garden.seed,garden.total,garden.ranks)
  g.equip(garden.total,garden.ranks)
  learned=[]
  started=g.started
  buttons.forEach(b=>setPressed(b,b.dataset.mode===mode))
  render('deal');hud()
  write('mode',mode)
  save()
  if(!exploring&&g.boss)toast('消除'+currentName(g.boss.weak)+'造成三倍伤害！'+(pets.charge.some((_,k)=>readyPet(pets,k))?'萌宠已就绪，点大招出击':'点血条查看反击规则'),3000)
  else if(!exploring&&g.cells.some(t=>t.lock))toast('消除相邻团子来救援，点被困的小动物查看范围',3200)
  else if(!exploring&&(g.mode!=='swap'||g.frost.length))toast(g.frost.length?(g.level>=9?'带有 ×2 标记的薄冰需要消除两次':'消除薄冰上的团子，就能敲碎薄冰'):MODES[mode].hint,2700)
}
const available=()=>!demo&&!exploring&&!busy&&!modal.open&&!g.over
function explainLock(i){
  const lock=g.cells[i].lock
  cancel()
  cells[i].classList.add('helpLock')
  for(const j of g.open)if(helps(i,j,lock.kind,around)&&!g.cells[j].lock)cells[j].classList.add('nearLock')
  sound.play('hint')
  toast(barriers[lock.kind]+'还剩 '+lock.left+' 层 · 消除亮框内的团子，每波减一层',2800)
  pulseTimer=setTimeout(clearGuide,2800)
}
async function play(action,path=[]){
  if(!available())return
  if(action==='swap'){
    const stuck=path.find(i=>g.cells[i].lock)
    if(stuck!==undefined)return explainLock(stuck)
  }
  busy=true;grid.setAttribute('aria-busy','true');cancel();toast('')
  let validAction=false
  const useStock=(action==='hammer'||action==='shuffle')&&!g[action]&&garden.stock[action]>0
  if(useStock)g[action]=1
  const before=g.score,priorCount=g.boss?.count,calm=g.boss&&g.boss.hp*2>g.boss.max
  if(g.mode==='rush')started=true
  const charged=[]
  for(const phase of g.act(action,path,pets)){
    if(useStock&&!validAction)garden.stock[action]--
    validAction=true
    if(phase.type==='ultimate'){
      await castPets(g,phase)
    }else if(phase.type==='counter'){
      await castGuardian(g,phase)
    }else if(phase.type==='time'){
      const lv=g.lv('clock')
      hud();sound.play('meteor');toast('时光沙漏 · 增加 '+(g.steps===null?(10+5*lv)+' 秒':(3+2*lv)+' 步'))
      animate($('left'),[{scale:1.4},{scale:1}],510)
    }else if(phase.type==='swap'||phase.type==='undo'){
      render(phase.type);sound.play(phase.type)
      await pause(175)
    }else if(phase.type==='remix'){
      if(phase.auto)toast('没有可消的组合，已自动洗牌')
      sound.play('shuffle')
      cells.forEach((c,i)=>!g.cells[i].gap&&!g.cells[i].lock&&animate(c.firstChild,[{transform:'none'},{transform:'translate('+((3.5-x(i))*85)+'%,'+((3.5-y(i))*85)+'%) rotate(80deg) scale(.3)'}],205))
      await pause(195);render('remix');hud();await pause(370)
    }else if(phase.type==='clear'){
      charged.push(...phase.charged)
      const full=phase.action==='power'
      if(phase.action==='cross')phase.triggers.push({i:phase.at,fx:'h'},{i:phase.at,fx:'v'})
      if(phase.action==='potion')phase.triggers.push({i:phase.at,fx:'rainbow'})
      sound.play(full?prefs.show:phase.triggers.length||phase.action==='hammer'?'boom':'pop',phase.combo)
      if(full||phase.triggers.length||phase.action==='hammer')haptic(full?45:18)
      effects.wave(phase,g)
      if(phase.starsReleased.length)returnStars(effects,phase.starsReleased,full)
      if(phase.damage){
        const r=$('hp').getBoundingClientRect()
        effects.word('−'+phase.damage,{x:r.right-r.width*.17,y:r.top,w:r.width*.27},'#ff5681')
        animate(q('.bunny img'),[{rotate:'-10deg',scale:1.13},{rotate:'8deg'},{rotate:'0deg',scale:1}],360)
      }
      if(phase.changes.length){
        sound.rescue(phase.changes,full&&!prefs.less?i=>effects.delay(i)/1000:()=>0)
        for(const {i,left} of phase.changes){
          const delay=full?effects.delay(i):0
          const cover=cells[i].querySelector('.shell')
          if(left){
            animate(cover,[{scale:1.09,rotate:'-7deg',filter:'brightness(1.75)'},{rotate:'6deg'},{rotate:'0deg',scale:1}],230,delay)
          }else if(!prefs.less){
            cover.animate([{opacity:1,scale:1},{opacity:0,scale:1.32,filter:'brightness(2)'}],{duration:160,delay,fill:'forwards'})
            cells[i].firstChild.animate([{opacity:1},{opacity:0}],{duration:70,delay,fill:'forwards'})
          }
        }
        if(phase.freed.length)haptic(24)
      }
      phase.cleared.forEach(i=>{
        if(phase.freed.includes(i))return
        const el=cells[i].firstChild
        if(!prefs.less)el.animate([{transform:'scale(1)'},{transform:'scale(1.18) rotate(6deg)',offset:.36},{transform:'scale(.1) rotate(-10deg)',opacity:0}],
          {duration:200,delay:full?effects.delay(i):0,fill:'forwards'})
        else el.style.opacity='.35'
      })
      if(phase.action==='hammer'||full||phase.triggers.length)animate(q('.field'),[{translate:'0 0'},{translate:'-4px 4px'},{translate:'5px -2px'},{translate:'-3px 2px'},{translate:'0 0'}],255,full?240:0)
      hud();animate($('score'),[{scale:1.16},{scale:1}],290)
      await pause((full?(prefs.show==='snow'?760:690):205)+(phase.freed.length?130:0))
    }else if(phase.type==='drop'){
      render('drop');await pause(310)
    }
  }
  if(useStock){
    if(!validAction)g[action]=0
    else write('garden',garden)
  }
  if(action==='ultimate'&&validAction&&g.score===before)write('garden',garden)
  if(g.score>before){
    const prev=garden.total
    garden.total+=g.score-before
    g.equip(garden.total)
    write('garden',garden)
    const fresh=skills.filter(s=>s.at>prev&&s.at<=garden.total)
    if(fresh.length){
      learned.push(...fresh)
      toast('解锁技能 · '+fresh.map(s=>s.name).join('、')+'！',2700)
      sound.play('win')
      animate($('powers'),[{scale:1.25},{scale:1}],600)
    }
  }
  busy=false;grid.setAttribute('aria-busy','false');hud()
  if(charged.length&&!g.over){
    for(const id of ['companions','petMobile'])animate($(id),[{scale:1},{scale:1.18},{scale:1}],480)
    if(!learned.length)toast(charged.map(currentName).join('、')+'蓄满啦！'+(g.boss?'点大招出击':'能量保留至 BOSS 战'),2200)
  }
  const enraged=calm&&!g.over&&g.boss.hp*2<=g.boss.max
  if(enraged)animate($('spellName'),[{scale:1.3},{scale:1}],490)
  if(g.boss?.count===1&&!g.boss.ward&&priorCount!==1&&!g.over){
    toast((enraged?'狂暴！':'')+'下一次消除命中'+currentName(g.boss.weak)+'，打断'+world(g.level).spell+'！',2700)
    sound.play('warning')
  }else if(enraged&&priorCount!==1)toast(world(g.level).boss+'进入狂暴 · 技能增强！',2300)
  if(!validAction){
    sound.play('undo')
    if(g.mode==='group')toast('至少点击 2 个相连的同色团子')
    else if(g.mode==='link')toast('至少连起 3 个同色团子，可斜连')
  }
  if(g.over)finish()
  else save()
}
function tap(i){
  if(!valid(i)||g.cells[i].gap)return
  if(aim)return play(aim,[i])
  if(hammer)return play('hammer',[i])
  if(g.cells[i].lock)return explainLock(i)
  if(g.classic&&near(selected,i))return play('swap',[selected,i])
  if(g.cells[i].fx)return play('bonus',[i])
  if(g.mode==='group')return play('group',[i])
  if(g.mode==='link')return play('link',[i])
  selected=selected===i?-1:i
  selectPath(selected<0?[]:[selected]);sound.play('select')
}
function extend(path,i){
  if(path.length===0||i===path.at(-1)||g.cells[i].lock||g.cells[i].gap)return
  if(path.length>1&&path.at(-2)===i)path.pop()
  else if(near(i,path.at(-1),true)&&g.cells[i].k===g.cells[path[0]].k&&
    (!path.includes(i)||(path.length>=4&&i===path[0]))&&(path.length<2||path[0]!==path.at(-1)))path.push(i)
  else return
  selectPath(path);sound.play('select',path.length)
}
function hit(e){
  const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell')
  return el&&!el.classList.contains('gap')?Number(el.dataset.i):-1
}
grid.onpointerdown=e=>{
  if(!available()||drag||e.button!==0)return
  const i=hit(e)
  if(!valid(i))return
  e.preventDefault()
  cells[cursor].classList.remove('cursor')
  clearGuide();keyPath=[]
  if(g.cells[i].lock&&!hammer&&!aim)return explainLock(i)
  grid.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,i,path:[i],px:e.clientX,py:e.clientY}
  selectPath([i])
  if(g.mode==='link'&&!hammer&&!aim)sound.play('select')
}
grid.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id||hammer||aim||!available())return
  const j=hit(e),{i,path}=drag
  if(!valid(j)||j===path.at(-1))return
  if(g.mode==='link')extend(path,j)
  else if(g.classic&&j!==i){
    const dx=x(j)-x(i),dy=y(j)-y(i)
    const horizontal=Math.abs(dx)===Math.abs(dy)?Math.abs(e.clientX-drag.px)>Math.abs(e.clientY-drag.py):Math.abs(dx)>Math.abs(dy)
    const b=i+(horizontal?Math.sign(dx):Math.sign(dy)*N)
    if(near(i,b))play('swap',[i,b])
  }
}
grid.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id||!available())return
  const {path,i}=drag
  drag=null
  const j=hit(e)
  if(hammer||aim)return valid(j)?tap(j):cancel()
  if(g.mode==='link'){
    if(valid(j))extend(path,j)
    if(path.length===1&&g.cells[i].fx)return tap(i)
    return play('link',path)
  }
  if(g.classic&&near(i,j))return play('swap',[i,j])
  if(!valid(j))return cancel()
  tap(i)
}
grid.onpointercancel=()=>{if(drag)cancel()}
grid.oncontextmenu=e=>e.preventDefault()
function hint(){
  if(!available())return
  cancel()
  const path=g.hint()
  if(!path)return
  sound.play('hint')
  path.forEach(i=>cells[i].classList.add('lit'))
  if(g.mode==='link')effects.link(path)
  toast(path.length===1?'点一下闪亮团子，发动特效！':g.classic?'交换这两个团子':g.mode==='group'?'点击这一组团子':'沿亮线滑动，连起同色团子')
  pulseTimer=setTimeout(clearGuide,3700)
}
$('hint').onclick=hint
$('hammer').onclick=()=>{
  if(!available()||!(g.hammer+garden.stock.hammer))return
  const toggle=!hammer
  cancel()
  if(toggle){
    hammer=true;root.classList.add('armed');$('hammer').classList.add('armed');setPressed($('hammer'),true)
    toast('点一个团子，敲掉周围 3 × 3 的区域')
  }else toast('')
}
$('shuffle').onclick=()=>play('shuffle')
$('power').onclick=()=>{
  if(!available())return
  if(g.power===g.capacity)play('power')
  else toast('再消除 '+(g.capacity-g.power)+' 个团子就可以清屏啦！')
}
function syncPrefs(){
  root.classList.toggle('tilt',prefs.tilt)
  $('angle').hidden=!prefs.tilt
  $('angle').querySelector('input').value=prefs.angle
  root.style.setProperty('--tilt',prefs.angle+'deg')
  root.style.setProperty('--spin',prefs.spin+'deg')
  $('ccw').disabled=prefs.spin<=-12
  $('cw').disabled=prefs.spin>=12
  for(const b of $('camera').children)setPressed(b,(b.dataset.view==='tilt')===prefs.tilt)
  document.body.classList.toggle('reduced',prefs.less)
  q('#volume use').setAttribute('href',prefs.mute?'#mute':'#sound')
  $('volume').title=prefs.mute?'开启声音':'静音'
  $('volume').setAttribute('aria-label',$('volume').title)
  sound.sync();write('settings',prefs)
}
$('camera').onclick=e=>{
  const b=e.target.closest('button')
  if(!b||drag)return
  prefs.tilt=b.dataset.view==='tilt';syncPrefs()
}
$('ccw').onclick=()=>{prefs.spin=Math.max(-12,prefs.spin-6);syncPrefs()}
$('cw').onclick=()=>{prefs.spin=Math.min(12,prefs.spin+6);syncPrefs()}
q('#angle input').oninput=e=>{prefs.angle=Number(e.target.value);syncPrefs()}
$('volume').onclick=()=>{
  prefs.mute=!prefs.mute
  if(!prefs.mute&&!prefs.sound&&!prefs.music)prefs.sound=true
  syncPrefs();sound.play('tap')
}
window.addEventListener('pointerdown',e=>{
  sound.enable()
  if(e.target.closest('button')&&e.target.id!=='volume')sound.play('tap')
},{capture:true})
buttons.forEach(btn=>btn.onclick=()=>{
  if(busy||drag)return toast('消除完成后即可切换玩法')
  const mode=btn.dataset.mode
  if(mode===g.mode)return help()
  save();load(mode,unlocked(mode),true)
  if(exploring)levels()
})
let panel='',returnTo='',afterResult=false
const htmlButton=(id,text,style='plain')=>'<button class="'+style+'" data-do="'+id+'">'+text+'</button>'
function show(type,title,content,closable=true){
  cancel();toast('')
  panel=type
  modal.className='biscuit '+type
  modal.innerHTML=(closable?'<button class="close" data-do="back" aria-label="关闭">×</button>':'')+'<h2 id="modal-title">'+title+'</h2>'+content
  if(!modal.open)modal.showModal()
  sound.paused=true;sound.sync()
}
function close(){
  panel='';returnTo='';modal.close();sound.paused=false;sound.sync()
  if(afterResult){afterResult=false;result()}
}
function back(){
  if(panel==='result')return
  if(panel==='evolution')return showRoster()
  if(returnTo==='pause'&&panel!=='pause')pauseMenu()
  else if(returnTo==='settings'&&panel==='help')settings()
  else if(!exploring&&g.over&&!afterResult)result(false)
  else close()
}
function pauseMenu(){
  returnTo=''
  show('pause','休息一下','<img class="mascot" src="'+ART.poppy+'" alt="">'+
    '<p>'+MODES[g.mode].name+' · 第 '+g.level+' 关</p>'+
    htmlButton('resume','继续游戏','positive')+htmlButton('retry','重新开始')+
    '<div class="dialog-row">'+htmlButton('levels','藤蔓地图')+htmlButton('help','玩法说明')+'</div>')
}
function settings(){
  const rows=[['sound','消除音效'],['music','背景音乐'],['less','减少动效']]
  show('settings','游戏设置',rows.map(([id,label])=>'<button class="setting" aria-pressed="'+prefs[id]+'" data-do="'+id+'">'+label+'<i></i></button>').join('')+
    '<div class="effect-label">一键消除特效</div><div class="segmented" id="finishers">'+Object.entries(finishers).map(([id,name])=>'<button data-do="show" data-id="'+id+'" aria-pressed="'+(prefs.show===id)+'">'+name+'</button>').join('')+'</div>'+
    htmlButton('help','玩法说明')+htmlButton('resume','完成','positive'))
}
const rescueTips='<p><strong>动物救援</strong>冰封和藤锁会固定小动物。点它查看可帮忙的邻格。冰封要消除上下左右的团子，藤锁还可以从斜角解开。数字表示剩余层数。</p>'+
  '<p>魔法锤、清屏和特殊团子可以直接命中障碍。每波消除最多破一层，连锁能继续破层。每救出一只额外获得 '+RESCUE_BONUS+' 分。</p>'
$('goals').onclick=e=>{
  if(!available()||!e.target.closest('.rescueGoal'))return
  const sample=(kind,pet,label)=>'<div><div class="demoPet"><img src="'+ART[pet]+'" alt="">'+lockArt({kind,left:2,max:2})+'</div>'+label+'</div>'
  show('rescuePanel','动物救援','<div class="examples">'+sample('ice','bunny','冰封 · 四邻')+sample('vine','chick','藤锁 · 八邻')+'</div>'+rescueTips+
    '<p>爱心爪印显示还需解救的动物数量。</p>'+htmlButton('resume','继续救援','positive'))
}
function help(){
  show('help','玩法说明','<div class="guide"><p><strong>魔法藤蔓</strong>上下拖动浏览关卡。点亮一节，就能爬到下一节。四种玩法各有一条藤，共享累计积分。绿色草丛不可交换，团子会从草丛上方穿过并落下。</p><p><strong>技能</strong>得分会自动计入累计积分。被动技能自动生效，主动技能在对局的技能按钮里使用，每种每局一次。</p>'+Object.values(MODES).map(m=>'<p><strong>'+m.name+'</strong>'+m.hint+'</p>').join('')+
    rescueTips+'<p><strong>守卫挑战</strong>每 10 关迎战一次守卫。消除弱点团子造成三倍伤害。倒计时只剩一次时，常规消除或其连锁命中弱点就能打断施法。半血后进入狂暴，后续施法会更频繁。点血条查看技能详情。</p>'+
    '<p><strong>萌宠大招</strong>消除同类动物为它充能，解救时只算一次。每只可存一次大招，跨关和跨玩法保留。点萌宠大招选择一只出击，或选两只合击。仅限 BOSS 战使用。普通关和地图上可自由试放。</p>'+
    '<p><strong>萌宠进化</strong>升至 Lv.3 后，每消耗 1 枚进化晶可解锁一个形态。击败守卫后开宝箱可得 1～2 枚。日耀与月辉各有新技能，已解锁的形态可免费切换。进化保留能量与合击等级，不改变消除配色。未解锁也能试放。</p>'+
    '<p><strong>搭档升级</strong>星钻可将每只萌宠升至 3 级，每级增加 3 点伤害，蓄满所需数量减少 3 只。同一对搭档实战合击 3 次、8 次分别升至 2、3 级，合击加成依次为 20%、35%、50%。</p>'+
    '<p><strong>宝箱与升级</strong>每次通关都有宝箱，守卫宝箱更丰厚。星钻可在技能图鉴中升级已解锁的技能。魔法锤和洗牌会先用掉本局免费次数，再消耗宝箱里的库存。</p>'+
    '<p><strong>特殊团子</strong>三消时，四连生成直线火箭，五连生成彩虹球，T 形或 L 形生成范围爆炸。点按或连线消除大组也能合成特效。</p>'+
    '<p>点一下就能发动特效。彩虹球可与邻居交换，消除该颜色。两颗特殊团子互换，还能组合出更大的爆炸！</p>'+
    '<p><strong>薄冰地板</strong>薄冰上的团子可以移动。在冰面上消除团子就能破冰。带 ×2 标记的薄冰需要消除两次。目标中显示的是剩余冰层数。</p>'+
    '<p><strong>一键消除</strong>开局可免费清屏一次。通常消除 80 个团子可充满一次，闪电花可降至 60、50 或 40 个。魔法锤、洗牌和清屏都不扣步数。</p></div>'+
    htmlButton('resume','知道啦','positive'))
}
function book(){
  if(busy)return
  const total=garden.total
  const scroll=q('.skills-list')?.scrollTop||0
  const rows=skills.map(s=>{
    const own=total>=s.at,lv=rank(garden.ranks,s.id),cost=price(lv)
    const status=!own?s.at.toLocaleString('en-US')+' 分解锁':!s.active?'自动生效':exploring||g.over?'主动技能':g.ready(s.id)?'本局可用':'本局已用'
    const label=own?'Lv.'+lv+' · '+status:status
    const next=own&&cost?'<small>下级 · '+describe(s.id,lv+1)+'</small>':''
    const up=own&&cost?'<button class="upgrade" data-do="upgrade" data-id="'+s.id+'" '+(garden.gems<cost?'disabled':'')+'><i class="gem"></i>'+cost+' 升级</button>':own?'<b>已满级</b>':''
    const cast=!exploring&&g.ready(s.id)?'<button class="positive" data-do="cast" data-id="'+s.id+'">使用</button>':''
    return '<section class="'+(own?'learned':'')+'"><img src="'+ART[s.id]+'" alt=""><div><strong>'+s.name+'</strong><small>'+label+'</small></div><em>'+describe(s.id,lv)+next+'</em><footer>'+up+cast+'</footer></section>'
  }).join('')
  show('skills','技能图鉴','<p>累计积分 '+total.toLocaleString('en-US')+'　<i class="gem"></i> 星钻 '+garden.gems+'</p><div class="skills-list">'+rows+'</div><p class="desc">通关开宝箱获得星钻 · 主动技能每局各用一次</p>'+htmlButton('resume',exploring?'回到藤蔓':g.over?'回到结算':'继续游戏','positive'))
  q('.skills-list').scrollTop=scroll
}
$('mapHelp').onclick=help
let partners=[],trial=null,trialForm=null,evolutionPet=0
function showForms(k,changed=''){
  evolutionPet=k
  show('evolution','萌宠进化',evolutionPanel(garden,k,g,changed))
}
function changeForm(f){
  const result=evolve(garden,evolutionPet,f)
  if(!result)return
  refreshGarden()
  showForms(evolutionPet,result)
  if(result==='unlock'){
    sound.evolve(f)
    haptic(38)
  }else sound.play('meteor')
}
function previewForm(f){
  const level=Math.ceil((exploring?view.selected:g.level)/10)*10
  close()
  showDemo(level,[evolutionPet],{k:evolutionPet,f})
}
function petBook(){
  if(busy||demo||drag)return
  partners=[]
  showRoster()
}
function showRoster(){
  show('petsPanel','萌宠大招',roster(garden,g,exploring))
  updateSelection(pets,g,exploring,partners)
}
$('companions').onclick=$('petMobile').onclick=$('petMap').onclick=petBook
function choosePet(k){
  if(partners.includes(k))partners=partners.filter(id=>id!==k)
  else partners=[...partners.slice(-1),k]
  updateSelection(pets,g,exploring,partners)
  sound.ping([523,659,392,587,440,784][k],0,.22,.13)
}
function activatePets(){
  if(!partners.length)return
  if(!exploring&&g.boss&&!g.over){
    if(!partners.every(k=>readyPet(pets,k)))return
    close()
    play('ultimate',partners)
  }else{
    const level=Math.ceil((exploring?view.selected:g.level)/10)*10
    close()
    showDemo(level,[...partners])
  }
}
const enemyPortrait=()=>q('.bunny img').getBoundingClientRect().width?q('.bunny img'):q('#enemyName img')
async function castPets(model,phase){
  const outdated=()=>model!==g&&model!==demo
  const banner=$('spellBanner'),portrait=enemyPortrait()
  const {ks,title,lv,damage,broken,duo}=phase
  const result='伤害 '+damage+(broken?' · 破盾 '+broken:'')
  banner.dataset.guardian='hero'
  banner.innerHTML=faces(ks,phase.stages)+'<span><strong>'+(duo?'合击 · ':'')+title+'</strong><small>Lv.'+lv+'　'+result+'</small></span>'
  banner.hidden=false
  animate(banner,[{scale:.7,opacity:.2},{scale:1.08,offset:.68},{scale:1}],320)
  sound.pet(ks,phase.stages)
  petAttack(effects,phase,portrait,[...banner.querySelectorAll('img')])
  await pause(930)
  if(outdated())return
  hud(model)
  animate(portrait,[{scale:1,rotate:'0deg'},{scale:.72,rotate:'-13deg',filter:'brightness(2.5)'},{scale:1.08,rotate:'10deg'},{scale:1}],490)
  animate($('hp'),[{translate:'-8px'},{translate:'6px'},{translate:'-4px'},{translate:'0px'}],300)
  if(model===g)haptic(duo?40:22)
  await pause(600)
  if(outdated())return
  banner.hidden=true
  if(model===g){
    if(phase.levelUp)toast(title+' 升到 Lv.'+(lv+1)+'！',2400)
    else if(!model.over)toast(phase.supports.join(' · '),2000)
  }
}
// Play the same cast on the real board and on an isolated demonstration board.
async function castGuardian(model,phase){
  const previewing=model!==g
  const outdated=()=>previewing&&model!==demo
  const banner=$('spellBanner')
  const {art,blocked,spell,targets}=phase
  banner.dataset.guardian=blocked?'blocked':art
  banner.innerHTML='<img src="'+ART[art]+'" alt=""><span><strong>'+(phase.ward?phase.wardName:blocked?'成功打断':(phase.rage?'狂暴 · ':'')+spell)+'</strong><small>'+(blocked?spell+' 已失效':phase.message)+'</small></span>'
  banner.hidden=false
  animate(banner,[{scale:.65,opacity:.1},{scale:1.08,offset:.65},{scale:1}],310)
  const portrait=enemyPortrait()
  animate(portrait,[{scale:1},{scale:1.22,rotate:'-10deg',offset:.3},{scale:.95,rotate:'9deg',offset:.5},{scale:1}],610)
  sound.play(blocked?'deflect':art)
  bossAttack(effects,phase,portrait)
  if(!blocked&&phase.remix){
    cells.forEach((cell,i)=>{
      if(cell.classList.contains('gap')||cell.classList.contains('trapped'))return
      animate(cell.firstChild,[{transform:'none'},{transform:'translate('+((3.5-x(i))*80)+'%,'+((3.5-y(i))*80)+'%) rotate(210deg) scale(.16)',opacity:.2}],410,140)
    })
  }
  await pause(blocked?250:560)
  if(outdated())return
  hud(model)
  if(!blocked){
    render(phase.remix?'remix':'cast',model)
    if(phase.remix)for(const i of targets)animate(cells[i].querySelector('.shell'),[{scale:.12},{scale:1.15},{scale:1}],360,90)
    haptic(26)
    const target=art==='wizard'?$('power'):art==='yeti'?$('left'):$('enemy')
    animate(target,[{scale:1.14},{scale:1}],440)
  }
  await pause(blocked?400:540)
  if(outdated())return
  banner.hidden=true
  if(!previewing)toast((phase.ward?'守护生效 · ':blocked?'已打断 · ':phase.message+' · ')+'新弱点是'+currentName(model.boss.weak),2250)
}
function endDemo(){
  const returnToForm=trialForm
  demo=trial=trialForm=null
  effects.reset()
  $('theater').hidden=$('demoInfo').hidden=$('spellBanner').hidden=true
  q('.play').inert=false
  document.body.classList.remove('demonstrating')
  document.body.classList.toggle('explore',exploring)
  $('journey').hidden=!exploring
  render('deal');hud()
  if(exploring)setSky(view.selected)
  $(exploring?'atlas':'level').focus({preventScroll:true})
  if(returnToForm)showForms(returnToForm.k)
  else if(!exploring&&g.over)result(false)
}
async function showDemo(level,team=null,variant=null){
  if((!exploring&&!team)||busy)return
  cancel();effects.reset();toast('')
  const model=demo=new Game(g.mode,level,null,garden.seed,garden.total,garden.ranks)
  trial=team
  trialForm=variant
  const scene=world(level),stats=spellStats(model)
  const first=(stats.round-1)*40+10
  document.body.classList.remove('explore')
  document.body.classList.add('demonstrating')
  $('journey').hidden=$('spellBanner').hidden=true
  $('theater').hidden=$('demoInfo').hidden=false
  q('.play').inert=true
  $('theater').classList.toggle('petTrial',!!team)
  $('theater').innerHTML='<span>'+(team?'大招试放':'技能演示')+'</span>'+worlds.map((s,i)=>
    '<button data-demo="'+(first+i*10)+'" aria-label="'+s.boss+' · '+s.spell+'" aria-pressed="'+(scene===s)+'"><img src="'+ART[s.art]+'" alt=""></button>').join('')+
    '<button data-demo="'+level+'">重播</button>'+(team&&!variant?'<button data-demo="pets">换搭档</button>':'')+
    '<button data-demo="exit">'+(variant?'返回进化':exploring?'返回地图':'返回游戏')+'</button>'
  if(team){
    // Apply live rules to copies so even repeated previews cannot grant XP or damage a real boss.
    const copy=model.previewPets=structuredClone(pets)
    if(variant){
      copy.active[variant.k]=variant.f
      copy.levels[variant.k]=EVOLVE_LEVEL
    }
    for(const k of team)copy.charge[k]=need(copy.levels[k])
    Object.assign(model.boss,trialBoss(team,model.boss.max,copy))
    if(team.includes(3)||copy.active.some(Boolean))model.power=20
    const skill=ability(copy,team,model)
    const {damage,blocked}=forecast(skill,model.boss)
    $('demoInfo').dataset.guardian='hero'
    $('demoInfo').innerHTML=faces(skill.ks,skill.stages)+'<strong>'+skill.title+'</strong><p>'+damage+' 伤害'+(blocked?' · 盾挡 '+blocked:'')+'<br>'+skill.supports.join('<br>')+'</p>'
    render('deal',model);hud(model)
    await pause(480)
    if(demo===model)await castPets(model,model.act('ultimate',team,copy).next().value)
  }else{
    $('demoInfo').dataset.guardian=scene.art
    $('demoInfo').innerHTML='<img src="'+ART[scene.art]+'" alt=""><strong>'+scene.spell+'</strong><p>'+stats.details+'</p>'
    model.boss.count=1
    render('deal',model);hud(model)
    await pause(760)
    if(demo===model)await castGuardian(model,counter(model,false))
  }
}
$('guardPreview').onclick=()=>showDemo(candidate.level)
$('theater').onclick=e=>{
  const id=e.target.closest('button')?.dataset.demo
  if(id==='exit')endDemo()
  else if(id==='pets'){endDemo();petBook()}
  else if(id)showDemo(+id,trial,trialForm)
}
$('bossJump').onclick=()=>view.focus(+$('bossJump').dataset.n)
$('atlas').onclick=()=>{
  const first=view.ceiling-39
  const cards=worlds.map((scene,i)=>{
    const n=first+i*10
    const target=n<=view.top&&view.top<n+10?view.top:n
    return '<button class="zone" data-do="zone" data-n="'+target+'" style="background-image:var(--sky-'+scene.sky+')">'+
      '<img src="'+ART[scene.art]+'" alt=""><span>'+scene.name+'<small>第 '+n+' – '+(n+9)+' 关</small></span>'+
      '<b>'+(n>view.top?'预览':target===view.top?'当前':'已通关')+'</b></button>'
  }).join('')
  show('atlasPanel','藤蔓旅行图','<div class="zones">'+cards+'</div><p>每 10 关挑战一位守卫</p><div class="dialog-row">'+htmlButton('demo','▶ 技能演示')+htmlButton('locate','回到第 '+view.top+' 关','positive')+'</div>')
}
$('enemy').onclick=()=>{
  if(!available()||!g.boss)return
  const scene=world(g.level),stats=spellStats(g)
  show('enemyPanel',scene.boss,'<img class="enemyArt" src="'+ART[scene.art]+'" alt=""><p>第 '+stats.round+' 轮 · '+(stats.rage?'狂暴 · ':'')+scene.spell+'</p>'+
    (g.boss.ward?'<p>'+(g.boss.wardName||'星月守护')+'生效中，可抵挡 '+Number(g.boss.ward)+' 次未被打断的施法。</p>':'')+
    '<p>'+stats.details+'</p><p>再消除 '+g.boss.count+' 次就会施法。最后一次常规消除或连锁命中'+currentName(g.boss.weak)+'，即可打断。之后更换弱点。</p>'+
    '<p>弱点伤害 ×3，连击有加成。'+(stats.rage?'已狂暴，每 '+stats.interval+' 次施法。':'半血后狂暴，之后每 '+(stats.round>=3?2:3)+' 次施法。')+'技能和道具不计次，清屏首波最多打掉四分之一生命。</p>'+htmlButton('resume','继续挑战','positive'))
}
$('loot').onclick=()=>{
  const box=garden.chests[0]
  const text=box?'第 '+box.level+' 关 · '+MODES[box.mode].name+'<br>还有 '+garden.chests.length+' 个宝箱待开启':'通关可得宝箱，击败守卫可得大宝箱。每个宝箱都有星钻和一份随机奖励。'
  show('treasury',box?.big?'守卫宝箱':'通关宝箱','<div class="shine"><img src="'+ART.chest+'" alt=""></div><p>'+text+'</p>'+
    (box?.big||!box?'<p class="crystalTip">'+crystal+' 守卫宝箱额外获得 1～2 枚进化晶</p>':'')+
    '<p>库存　魔法锤 × '+garden.stock.hammer+'　洗牌 × '+garden.stock.shuffle+'</p>'+
    (box?'<button class="positive" data-do="chest" data-id="'+box.id+'">开启宝箱</button>':htmlButton('resume','继续攀登','positive')))
}
function openChest(id){
  const reward=claim(garden,id)
  if(!reward)return
  refreshGarden()
  sound.play('win');haptic(35)
  const extra=reward.key==='gems'?'':'<b>'+prizes[reward.key]+' +'+reward.amount+'</b>'
  const amount=reward.gems+(extra?0:reward.amount)
  const next=exploring&&garden.chests[0]
  show('treasury','获得奖励！','<div class="shine open"><img src="'+ART.opened+'" alt=""></div>'+
    '<div class="drops"><b><i class="gem"></i> 星钻 +'+amount+'</b>'+extra+'</div>'+
    (reward.big?'<button class="crystalDrop" data-do="collection">'+crystal+' 进化晶 +'+reward.crystals+'　去进化 ›</button>':'')+
    reward.newSkills.map(s=>'<p class="unlock">新技能 · '+s.name+'</p>').join('')+
    '<p>现有星钻 '+garden.gems+'</p>'+
    (next?'<button class="plain" data-do="chest" data-id="'+next.id+'">再开一个（剩余 '+garden.chests.length+'）</button>':'')+
    '<div class="dialog-row">'+htmlButton('book','技能升级')+htmlButton(exploring?'back':'next',exploring?'回到藤蔓':'继续攀登','positive')+'</div>')
}
$('pointsPill').onclick=$('openBook').onclick=book
$('powers').onclick=()=>{
  if(aim){cancel();toast('');hud();return}
  book()
}
function cast(id){
  if(!g.ready(id)||exploring)return
  close()
  if(id==='clock')return play(id)
  cancel()
  aim=id
  $('powers').classList.add('armed')
  root.classList.add('armed')
  hud()
  toast('选一个团子 · '+describe(id,g.lv(id)),3600)
}
function finish(){
  const old=record()
  progress[g.mode]??={}
  progress[g.mode][g.level]={stars:Math.max(old.stars,g.won?g.stars:0),best:Math.max(old.best,g.score)}
  delete runs[g.mode]
  if(treasure(garden,g))write('garden',garden)
  write('progress',progress);write('runs',runs)
  if(modal.open)afterResult=true
  else result()
}
function result(celebrate=true){
  returnTo=''
  const won=g.won
  const box=garden.chests.find(c=>c.id===g.chestId)
  show('result',won?(g.boss?'击败'+world(g.level).boss+'！':'闯关成功！'):(g.mode==='rush'?'时间到啦':'步数用完啦'),
    '<div class="stars">'+stars(won?g.stars:0)+'</div><p>'+MODES[g.mode].name+' · 第 '+g.level+' 关</p>'+
    '<div class="total">'+g.score.toLocaleString('en-US')+'</div><p>最高分 '+record().best+'　最高连击 ×'+g.bestCombo+'</p>'+
    (g.rescued||g.reward?'<p class="small">'+[g.rescued?'救出 '+g.rescued+' 只 +'+g.rescued*RESCUE_BONUS:'',g.reward?'剩余步数 +'+g.reward:''].filter(Boolean).join('　')+'</p>':'')+
    '<p class="small">累计积分 '+garden.total.toLocaleString('en-US')+'</p>'+
    learned.map(s=>'<div class="unlock"><img src="'+ART[s.id]+'" alt="">解锁 · '+s.name+'</div>').join('')+
    (box?'<button class="take" data-do="chest" data-id="'+box.id+'"><img src="'+ART.chest+'" alt="">打开'+(box.big?'守卫':'通关')+'宝箱 ›</button>':won?'<p class="received">✓ 已领取宝箱奖励</p>':'')+
    (won?htmlButton('next','攀上第 '+(g.level+1)+' 关','positive'):'')+
    '<div class="dialog-row">'+htmlButton('levels','藤蔓地图')+htmlButton('retry','再玩一次',won?'plain':'positive')+'</div>',false)
  if(celebrate){
    sound.play(won?'win':'lose')
    if(won)effects.confetti()
  }
}
function restart(level){
  afterResult=false
  close()
  load(g.mode,level)
}
modal.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const k=b.dataset.do
  if(k==='resume'||k==='back')back()
  else if(k==='help'){returnTo=panel;help()}
  else if(k==='levels')levels()
  else if(k==='demo'){close();showDemo(+$('bossJump').dataset.n)}
  else if(k==='zone'||k==='locate'){close();view.focus(k==='zone'?+b.dataset.n:view.top)}
  else if(k==='chest')openChest(+b.dataset.id)
  else if(k==='book')book()
  else if(panel==='treasury'&&k==='collection')petBook()
  else if(panel==='petsPanel'&&k==='forms')showForms(+b.dataset.k)
  else if(panel==='evolution'&&k==='evolve')changeForm(+b.dataset.f)
  else if(panel==='evolution'&&k==='tryForm')previewForm(+b.dataset.f)
  else if(panel==='evolution'&&k==='trainForm'&&train(garden,evolutionPet)){
    refreshGarden();showForms(evolutionPet);sound.play('meteor')
  }
  else if(panel==='petsPanel'&&k==='pickPet')choosePet(+b.dataset.k)
  else if(panel==='petsPanel'&&k==='petAction')activatePets()
  else if(panel==='petsPanel'&&k==='train'&&train(garden,+b.dataset.k)){
    refreshGarden()
    showRoster()
    sound.play('meteor')
    animate(q('[data-do=pickPet][data-k="'+b.dataset.k+'"] img'),[{scale:.85},{scale:1.25},{scale:1}],490)
  }
  else if(k==='upgrade'&&upgrade(garden,b.dataset.id)){
    refreshGarden();book();sound.play('meteor')
    animate(q('.skills-list [data-id="'+b.dataset.id+'"]')?.closest('section'),[{scale:.91},{scale:1.02},{scale:1}],400)
  }
  else if(k==='next'&&g.won)levels(true,g.level+1)
  else if(k==='retry'&&!busy)restart(g.level)
  else if(k==='confirm'){close();enterCandidate()}
  else if(k==='cast')cast(b.dataset.id)
  else if(k==='show'){
    prefs.show=b.dataset.id
    for(const el of $('finishers').children)setPressed(el,el===b)
    syncPrefs()
    sound.play(prefs.show)
  }
  else if(['music','less','sound'].includes(k)){
    prefs[k]=!prefs[k]
    if(k!=='less'&&prefs[k])prefs.mute=false
    if(!prefs.music&&!prefs.sound)prefs.mute=true
    setPressed(b,prefs[k]);syncPrefs()
    if(k==='sound')sound.play('pop')
  }
}
modal.oncancel=e=>{e.preventDefault();back()}
$('settings').onclick=settings
$('pause').onclick=pauseMenu
$('level').onclick=()=>{if(!busy)levels()}
document.addEventListener('keydown',e=>{
  sound.enable()
  if(demo){
    if(e.key==='Escape')endDemo()
    return
  }
  if(modal.open||e.metaKey||e.altKey||e.ctrlKey||e.target.tagName==='INPUT')return
  if(exploring){
    if(['ArrowUp','ArrowDown','Home','End'].includes(e.key)){
      e.preventDefault()
      view.focus(e.key==='End'?1:e.key==='Home'?view.top:view.selected+(e.key==='ArrowUp'?1:-1))
    }else if(e.key==='Enter'&&!e.target.closest('button'))enterLevel()
    else if(e.key==='Escape')view.focus(view.top)
    return
  }
  if(e.key==='Escape'){if(hammer||aim||selected>=0||keyPath.length)cancel();else pauseMenu();return}
  if(!available())return
  if(e.key.toLowerCase()==='p'){petBook();return}
  if(e.key.toLowerCase()==='h'){hint();return}
  if(e.key.toLowerCase()==='v'){prefs.tilt=!prefs.tilt;syncPrefs();return}
  if(e.key.toLowerCase()==='b'){if(!e.repeat)$('power').click();return}
  const d={ArrowRight:1,ArrowLeft:-1,ArrowUp:-N,ArrowDown:N}[e.key]
  if(!d&&![' ','Enter'].includes(e.key))return
  if(!d&&e.target.closest('button'))return
  e.preventDefault();grid.focus({preventScroll:true})
  cells[cursor].classList.remove('cursor')
  if(d){
    if(near(cursor,cursor+d))cursor+=d
    if(keyPath.length)extend(keyPath,cursor)
  }else if(g.mode==='link'&&!hammer&&!aim){
    if(!keyPath.length&&g.cells[cursor].lock)return explainLock(cursor)
    if(e.key==='Enter'&&keyPath.length)play('link',keyPath)
    else if(!keyPath.length&&g.cells[cursor].fx&&e.key==='Enter')tap(cursor)
    else{keyPath=[cursor];selectPath(keyPath)}
  }else tap(cursor)
  cells[cursor].classList.add('cursor')
})
grid.onblur=()=>cells[cursor].classList.remove('cursor')
document.addEventListener('visibilitychange',()=>{
  sound.sync()
  if(document.hidden&&!demo){save();if(!exploring&&!modal.open&&!g.over&&g.mode==='rush'&&started)pauseMenu()}
})
window.addEventListener('pagehide',save)
let last=performance.now()
setInterval(()=>{
  const now=performance.now(),delta=(now-last)/1000;last=now
  if(demo||exploring||!started||busy||document.hidden||g.mode!=='rush'||modal.open||g.over)return
  const prev=Math.ceil(g.seconds)
  g.seconds=Math.max(0,g.seconds-delta)
  if(Math.ceil(g.seconds)!==prev){
    updateTime()
    if(g.seconds<=5)sound.play('select',3)
    save()
  }
  if(g.over&&!busy){cancel();finish()}
},100)
syncPrefs()
const mode=read('mode','swap')
const startOnMap=read('screen','map')!=='play'||!runs[mode]
load(mode,unlocked(mode),true)
if(startOnMap)levels()
