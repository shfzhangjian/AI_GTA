let game=null
function lobby(){
 return title('节奏特训',tag('最高 '+state.best+' 分'))+`<div class="arcade panel">${rankButton()}
 <div class="record">${cover(state.song)}</div>
 <h2>踩准每一拍</h2><p>坐稳，双手离开单杠。音符落到判定线时，点击对应的左键或右键。电脑可按 F / J。</p>
 <p>每局 24 个音符。精准 +100，接近 +60。<br>音游不计入力量训练，不会解锁动作关卡。</p>
 ${mainBtn('startGame','开始挑战')}</div>`+title('选择曲目',button('songs','全部曲目','全部曲目'+icon('right',15),'link'))+player()
}
function startGame(){
 if(!sound())return
 quiet();playMusic();view='playing'
 const dt=60/tracks[state.song][2]
 const seq=['010011010110100101100101','001011011010011010101101','011010010110010110101001'][state.song]
 game={dt,notes:[...seq].map((v,i)=>({side:+v,t:(i+4)*dt,hit:false})),score:0,combo:0,best:0,perfect:0}
 app.innerHTML=`<main class="arena"><div class="section">${ib('quit','close','退出音游')}<b>${tracks[state.song][0]}</b><strong id="score">0000</strong></div>
 <div id="lane"><div id="combo"></div><div id="judge">准备</div><div class="line"></div>
 ${game.notes.map(n=>'<div class="note side'+n.side+'"></div>').join('')}</div>
 <div class="pads"><button data-pad="0">左 · F</button><button data-pad="1">右 · J</button></div></main>`
 window.scrollTo(0,0)
 game.nodes=[...document.querySelectorAll('.note')];game.start=epoch
 gameFrame()
}
function judge(n,value){
 const g=game
 n.hit=true;g.score+=value
 if(value===100)g.perfect++
 g.combo=value?g.combo+1:0;g.best=Math.max(g.best,g.combo)
 $('#judge').textContent=value===100?'PERFECT':value?'GOOD':'MISS'
 $('#judge').style.color=value===100?'#cfff2b':value?'white':'#ff99a8'
 $('#judge').animate?.([{transform:'scale(1.3)'},{transform:'scale(1)'}],180)
 $('#combo').textContent=g.combo>1?g.combo+' 连击':''
 $('#score').textContent=String(g.score).padStart(4,'0')
}
function gameFrame(){
 let g=game
 if(!g)return
 let t=ac.currentTime-g.start
 g.notes.forEach((n,i)=>{
   let gap=n.t-t
   if(!n.hit&&gap<-.19)judge(n,0)
   let el=g.nodes[i]
   el.hidden=n.hit||gap>g.dt*4
   if(!el.hidden)el.style.top=(87-87*gap/(g.dt*4))+'%'
 })
 if(t>g.notes.at(-1).t+.75)endGame(true)
 else raf=requestAnimationFrame(gameFrame)
}
function hit(side){
 if(!game)return
 const t=ac.currentTime-game.start,pad=$('[data-pad="'+side+'"]')
 pad.animate?.([{filter:'brightness(1.6)',transform:'translateY(4px)'},{filter:'none',transform:'none'}],110)
 let n=game.notes.find(n=>!n.hit&&Math.abs(n.t-t)<=.19)
 if(!n)return
 const correct=n.side===side
 judge(n,correct?(Math.abs(n.t-t)<=.104?100:60):0)
 if(correct&&state.fx)tone(ac.currentTime,side?880:660,.095,.08,'sine',null,master)
}
function endGame(completed){
 let g=game;game=null;cancelAnimationFrame(raf);stopMusic()
 if(completed){state.best=Math.max(state.best,g.score);state.plays++;save();ding(true)}
 render('game')
 if(completed)modal('节奏挑战完成','<div class="result">'+g.score+' 分</div><p>精准命中 '+g.perfect+' / 24 · 最高连击 '+g.best+'</p>'+mainBtn('startGame','再来一局')+button('cup','查看成就','查看成就','secondary'))
}
function gameAction(a){if(a==='startGame'){closePop();startGame()}if(a==='quit')endGame(false)}
document.addEventListener('pointerdown',e=>{let k=e.target.dataset.pad;if(k!=null){e.preventDefault();hit(+k)}})
document.addEventListener('keydown',e=>{
 if(game&&!e.repeat){
  if(e.code==='KeyF'||e.code==='ArrowLeft')hit(0)
  if(e.code==='KeyJ'||e.code==='ArrowRight')hit(1)
  if(e.code==='Escape')endGame(false)
 }
})
render()
syncNow()

