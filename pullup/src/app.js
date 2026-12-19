const $=s=>document.querySelector(s),app=$('#app'),pop=$('#popup')
const pad=n=>String(n).padStart(2,'0')
const levels=[
 ['肩胛唤醒','徒手站姿',6,2,'站稳，双臂举到舒适高度，手掌朝前。','呼气，把肘拉向两侧肋骨，像把手臂从 Y 变成 W。','吸气慢慢举回。肋骨别往前顶，肩膀别耸起。','肩颈放松，身体不后仰','拉下手肘','慢慢举回'],
 ['握杠适应','双脚支撑',3,2,'选双脚能稳稳着地的低杠。正握略宽于肩，拇指绕住杠。','屈膝一点，双脚承担大部分体重。手臂伸直，肩膀稳住。','自然呼吸，腿慢慢站直再松手。握不稳就提前站起。','双脚着地，握杠稳定','握稳，轻屈膝','站稳放松'],
 ['肩胛下沉','双脚支撑',4,2,'双脚踩实，屈膝握低杠，手臂伸直，腹部轻轻收紧。','不弯肘，让肩膀稍微远离耳朵。身体只升一点点。','慢慢回到起点，双脚持续用力，别突然松肩。','肘保持直，身体不晃','肩膀下沉','缓慢回位'],
 ['辅助半程','双脚助力',4,2,'屈膝站在低杠下，双脚踩实。正握，拇指绕住杠。','呼气，先稳住肩，再用脚帮忙，肘向下拉到舒适的半程。','吸气慢慢放回，腿持续分担重量。不要起跳或甩腿。','能稳稳拉到半程再回去','脚助力，上拉','慢慢放下'],
 ['辅助全程','双脚助力',3,2,'请教练选好杠高，屈膝起始，双脚全程能踩地。','脚用力帮忙，肘往下拉，下巴自然过杠，不要仰头。','用脚帮忙慢慢放回。熟练后逐次少用一点腿力，保留余力。','只需轻微脚力就能稳稳完成','脚助力，上拉','慢慢放下'],
 ['首个引体','独立挑战',1,1,'只在教练确认准备好后试一次。正握略宽于肩，拇指绕杠，脚离地，手臂伸直。','收紧腹部，肩膀远离耳朵。呼气，肘往下拉，不蹬腿，让下巴自然过杠。','吸气控制下降到手臂伸直，再踩稳落地。拉不动就踩地，下次回到辅助关。','独立直臂起拉，下巴过杠，控制放回','稳住，上拉','慢慢放下']
]
let state={done:0,records:[],voice:true,fx:true,auto:true,vol:55,song:0,best:0,plays:0},stored=true
try{Object.assign(state,JSON.parse(localStorage.getItem('up:1'))||{})}catch{stored=false}
function save(sync=true){
 if(sync)syncNow()
 try{localStorage.setItem('up:1',JSON.stringify(state))}catch{stored=false;notify('浏览器不允许保存，进度只留在本页')}
}
let toastTimer,view='home',sel=Math.min(5,state.done),demo=0
const xp=()=>state.records.length*20+state.done*30+Math.round(state.best/100)
function notify(s){clearTimeout(toastTimer);$('#toast').textContent=s;$('#toast').className='show';toastTimer=setTimeout(()=>$('#toast').className='',2600)}
function button(action,label,inner,cl=''){return `<button class="${cl}" data-do="${action}" aria-label="${label}">${inner}</button>`}
const ib=(a,k,l,cl='icon')=>button(a,l,icon(k),cl)
const mainBtn=(a,l,k='play')=>button(a,l,icon(k,19)+l,'primary')
const tag=(s)=>'<span class="tag">'+s+'</span>'
function modal(title,body){
 pop.innerHTML='<div class="modalhead"><h2>'+title+'</h2>'+ib('close','close','关闭')+'</div>'+body
 if(!pop.open)pop.showModal()
 pop.scrollTop=0;animatePose()
}
function closePop(){if(opening&&!activeSensor)prepareToken++ ;pop.close();pop.innerHTML='';animatePose()}
pop.oncancel=e=>{e.preventDefault();closePop()}
pop.onclick=e=>{if(e.target===pop&&e.clientY<pop.getBoundingClientRect().top)closePop()}
function animatePose(){
 cancelAnimationFrame(demo)
 let svg=$(pop.open?'dialog .athlete':'.mission .athlete')
 if(!svg)return
 let n=Number(svg.closest('[data-level]').dataset.level),start=performance.now(),preview=pop.open
 const real=preview&&coach.attach($('.model'),n)
 if(preview&&!real) $('.tools').innerHTML='当前设备不支持 3D，显示上半身示意'
 let elapsed=0
 function tick(now){
  elapsed+=(now-start)*(real?coach.speed:1)
  start=now
  let t=(elapsed/1000+(preview?0:1.45))%(n===1?8:6)
  let p=t<2?t/2:t<3?1:1-(t-3)/3
  if(n===1)p=t<5?Math.min(1,t/1.5):1-(t-5)/3
  let progress=(1-Math.cos(Math.PI*p))/2
  if(real)coach.show(n,progress)
  else pose(svg,n,progress)
  if(preview&&$('#caption'))$('#caption').textContent=levels[n][t<(n===1?5:3)?8:9]
  if(preview||!matchMedia('(prefers-reduced-motion: reduce)').matches)demo=requestAnimationFrame(tick)
 }
 tick(start)
}
function header(){
 return `<header><div class="brand">${logo}引力少年</div><div class="spacer"></div>${button('modes','体感设置','AR 体感','arbutton')}${button('stats','成就与经验',icon('bolt',17)+xp()+' XP','xp')}${ib('settings','settings','声音与设置')}</header>`
}
const pages=[['home','训练'],['map','关卡'],['game','音游'],['cup','成就']]
function nav(){return '<nav>'+pages.map(([k,t])=>button(k,t,icon(k,24)+t,k===view?'active':'')).join('')+'</nav>'}
function title(t,extra=''){return '<div class="section"><h2>'+t+'</h2>'+extra+'</div>'}
function hero(){return `<div class="hero">
 <div class="slogan"><small><i></i> ZERO TO ONE</small><h1>引体向上<br><em>破零计划</em></h1>
 <svg class="swash" viewBox="0 0 180 16" aria-hidden="true"><path d="M1 12Q80 -1 178 1L163 5L180 6L20 15L37 11Z" fill="#c7ff22"/></svg></div>
 <div class="progress"><div>通关进度 <b>${state.done} / 6</b></div><div class="ticks">${levels.map((_,i)=>'<i class="'+(i<state.done?'passed':i===state.done?'on':'')+'"></i>').join('')}</div></div>
 </div>`}
function player(){
 let i=state.song,[name,type,bpm]=tracks[i]
 return `<div class="player ${music?'playing':''}">
 ${button('songs','选择音乐',cover(i)+'<span>'+name+'<small>'+type+' · '+bpm+' BPM</small></span>','song')}
 <div class="bars">${Array.from({length:17},(_,j)=>'<i style="height:'+(5+Math.round(19*Math.sin(j*4.5)**2))+'px;animation-delay:-'+(j*.13)+'s"></i>').join('')}</div>
 ${ib('music',music?'pause':'play',music?'暂停音乐':'播放音乐','music')}${ib('next','next','下一首')}</div>`
}
function updatePlayer(){if($('.player'))$('.player').outerHTML=player();if($('#soundbtn'))$('#soundbtn').innerHTML=icon(music?'pause':'music')}
function home(){
 let a=levels[sel]
 return `<div class="dashboard">${hero()}<div class="stack">
 ${title(recovering()?'今日恢复':'今日训练',button('map','关卡地图','关卡地图 '+icon('right',15),'link'))}
 <div class="mission panel"><div class="art" data-level="${sel}">${athlete(sel,true)}</div>
 <div class="copy">${tag('STAGE '+pad(sel+1))}<h2>${a[0]}</h2>
 <div class="meta">${icon('sets',17)} ${a[3]} 组 × ${a[2]} 次 <span></span>${icon('time',16)} 约 ${sel===5?6:8} 分钟</div>
 ${button('guide','动作教学',icon('guide',17)+'动作教学','tutorial')}</div>
 ${recovering()?mainBtn('recover','查看恢复建议','shield'):mainBtn('guide','开始训练')}</div>
 ${title('训练音乐',button('songs','全部曲目','全部曲目 '+icon('right',15),'link'))}${player()}</div></div>`
}
function mapPage(){
 return title('关卡地图',tag(state.done+' / 6 已通过'))+`<p>点击关卡看示范。一次练一关，练稳再进阶。</p>
 <div class="grid">${levels.map((a,i)=>button('level-'+i,a[0],`<b>${pad(i+1)}</b><span>${a[0]}<small>${a[1]} · ${a[3]} 组 × ${a[2]} 次</small></span>${icon(i<state.done?'check':i===state.done?'right':'lock')}`,'stage panel '+(i<state.done?'clear':i===state.done?'focus':'locked'))).join('')}</div>
 <p>相邻两次力量训练至少隔一整天。恢复日可以看教学、听歌或玩音游。</p>`
}
function stats(){
 let badges=[['bolt','起跑线','记录一次训练',state.records.length],['shield','稳稳握住','通过第 2 关',state.done>=2],['sets','半程突破','通过第 4 关',state.done>=4],['cup','破零少年','独立完成一次',state.done===6],['music','节拍新星','完成一次音游',state.plays],['star','节奏大师','音游达到 1800 分',state.best>=1800]]
 return title('我的成就',tag(badges.filter(b=>b[3]).length+' / 6 枚徽章'))+`<div class="stats panel">${[[xp(),'经验 XP'],[state.records.length,'训练次数'],[state.best,'音游最高分']].map(([n,l])=>'<div><b>'+n+'</b>'+l+'</div>').join('')}</div>
 <div class="cloudrow"><small class="cloud">${cloudStatus}</small>${rankButton()}</div><div class="badges">${badges.map(([k,t,l,won])=>`<div class="panel ${won?'earned':''}"><b>${icon(k,28)}</b>${t}<small>${l}</small></div>`).join('')}</div>
 ${title('训练记录')}${state.records.length?state.records.slice().reverse().map(r=>`<div class="row panel"><span>${levels[r.n][0]}<small>${new Date(r.time).toLocaleDateString('zh-CN')}</small><small>${localFeedback(r.time)}</small></span>${r.ok?'稳定完成':'下次再练'}</div>`).join(''):'<p>还没有记录。先去训练页看看第一关的动作吧。</p>'}<p>${online?'进度与此浏览器的服务器代号关联。':stored?'单机进度保存在此浏览器。':'当前浏览器无法保存进度。'} 每次记录 +20 XP，首次通关额外 +30 XP。音游经验按历史最高分折算。</p>`
}
function render(k=view){
 cancelAnimationFrame(demo);view=k
 app.innerHTML=header()+'<main class="'+k+'">'+({home,map:mapPage,cup:stats,game:lobby}[k])()+'</main>'+nav()
 window.scrollTo(0,0);animatePose()
}
function chooseSong(){
 modal('训练音乐',tracks.map(([name,type,bpm],i)=>button('track-'+i,name,cover(i)+'<span>'+name+'<small>'+type+' · '+bpm+' BPM</small></span>'+icon(i===state.song&&music?'pause':'play',19),'row choices '+(i===state.song?'chosen':''))).join('')+slider())
}
const slider=()=>`<label class="row">${icon('volume')}音乐音量<input type="range" min="0" max="100" value="${state.vol}" oninput="state.vol=+this.value;volume();save(false)"></label>`
function settings(){
 modal('声音与设置',(canPhone()?button('connect','设置服务器','局域网服务器 · '+(online?'已配置':'未连接'),'secondary'):'')+slider()+[['auto','训练时播放音乐'],['voice','中文语音指导'],['fx','节拍与提示音']].map(([k,t])=>'<label class="row">'+t+'<input type="checkbox" '+(state[k]?'checked':'')+' onchange="state.'+k+'=this.checked;save()"></label>').join('')+
 '<p>语音使用手机系统的中文语音包。'+('speechSynthesis' in window?'可先试听，不出声时请检查媒体音量和语音包。':'当前浏览器不支持语音，请让同伴读出口令。')+'</p>'+button('test','试听口令',icon('volume',18)+'试听口令','tutorial')+`<p>引力少年 · 14–16 岁入门版<br>动作由自己和教练确认，可自选相机或体感辅助。${online?"训练记录和音游成绩会同步到局域网服务器，排名自选加入。":"单机进度保存在此浏览器。"}</p>`+button('safe','查看训练须知','训练须知与参考资料 '+icon('right',16),'link'))
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');if(!b||b.disabled)return
 let [a,x]=b.dataset.do.split('-'),i=Number(x)
 if(pages.some(p=>p[0]===a)){closePop();render(a);return}
 switch(a){
 case 'connect':PullUpNative.connect();break
 case 'modes':sensorMenu();break
 case 'sense':modeSet(i);break
 case 'board':board=i;showStatus();break
 case 'rank':ranking();break
 case 'share':if(profile)syncNow(!profile.shared);break
 case 'refresh':syncNow();break
 case 'turn':coach.turn();break
 case 'hold':b.textContent=coach.hold()?'播放':'暂停';break
 case 'slow':b.textContent=coach.slow()===1?'慢放':'恢复原速';break
 case 'close':closePop();break
 case 'settings':settings();break
 case 'safe':safety();break
 case 'test':sound();ding();if(state.voice)say('肩膀放松，慢慢拉下手肘');else notify('请先打开中文语音指导');break
 case 'stats':render('cup');break
 case 'guide':guide(sel);break
 case 'level':guide(i);break
 case 'music':music?stopMusic():playMusic();break
 case 'songs':chooseSong();break
 case 'track':case 'next':state.song=a==='next'?(state.song+1)%3:i;save();closePop();playMusic();if(view==='game')render();break
 default:trainingAction(a,i);gameAction(a,i)
 }
})




