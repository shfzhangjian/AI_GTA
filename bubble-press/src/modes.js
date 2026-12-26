// State transitions for all games. Only a playable, valid hit can
// release air. Changing the sheet cancels both the preview and the clock.
const instruction=$('#instruction'), target=$('#target'), challenge=$('#challenge');
const go=$('#go'), progress=$('#progress'), line=$('#progress i');
const names=['圆形','爱心','星星','三角形','方形'];
const signs=['●','♥','★','▲','■'];
// [common outline, unique outline, short/long axis ratio for the last rounds].
// 5 and 6 are oval and oblong versions of the circular and square molds.
const oddLevels=[
  [0,2],[4,3],[2,1],[3,1],[1,0],[0,4],
  [4,6,.71],[5,0,.76],[6,4,.81],[0,5,.85]
];
const colorGaps=[1,.83,.68,.55,.44,.34,.26,.19,.135,.095];
let cleanLevels=0, missed=false, oddType='shape';
const colorHunt=()=>mode==='odd'&&oddType==='color';
const audit=new URLSearchParams(location.search).has('qa');
let mode='free', phase='play', shape=1, level=1, points=0, best=0;
let timer=0, deadline=0, timeSpan=0, paused=0, lastMiss=-1000, goAction;
try{best=Number(localStorage.getItem('bubblepress:record'))||0}catch{}
main.dataset.mode=mode;
function exportState(){
  if(audit)wrap.dataset.pockets=JSON.stringify(cells.map(b=>({
    x:b.x/width,y:b.y/height,kind:b.kind,goal:b.goal,broken:b.broken,tint:b.tint
  })));
}
function updateScore(){
  let current=points,max=0;
  if(mode==='odd'){
    current=level;max=oddLevels.length;
  }else if(mode==='shape'){
    const matching=cells.filter(b=>b.kind===shape);
    current=matching.filter(b=>b.broken).length;
    max=matching.length;
  }else if(mode==='timed'){
    max=Math.ceil(remaining()/1000)+'s';
  }else{
    current=pops;
    max=mode==='memory'?memorySize():cells.length;
  }
  count.textContent=current;total.textContent=max;
  exportState();
}
function shuffled(list){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){
    const k=Math.floor(Math.random()*(i+1));
    [a[i],a[k]]=[a[k],a[i]];
  }
  return a;
}
function configurePockets(){
  const [common,unique,ratio]=mode==='odd'?oddLevels[level-1]:[];
  shuffled(cells).forEach((b,i)=>{
    b.kind=mode==='odd'?(i===0?unique:common):mode==='shape'?(i+1)%5:0;
    b.tint=0;
    if(colorHunt()){
      // A single mold and light direction keep the visual clue purely chromatic.
      b.kind=0;b.scale=1;b.rot=0;b.seed=3;b.tone=0;
      b.cell=i===0?1:0;
      if(i===0)b.tint=colorGaps[level-1];
    }
    b.mold=b.kind===5?0:b.kind===6?4:b.kind;
    b.aspect=b.kind>=5?ratio:1;
    if(b.mold)b.rot*=.33;
    b.goal=mode==='odd'?i===0:mode==='free'||(mode==='shape'&&b.kind===shape);
    b.lit=false;
  });
}
function oddGrid(w,h){
  // Use the available play area and keep late levels tappable on phones.
  const t=(level-1)/(oddLevels.length-1);
  const firstPitch=Math.min(Math.max(w,h)/5.45,Math.min(w,h)/3.1);
  const lastPitch=Math.max(41,Math.max(w,h)/18.4);
  const density=(1-t)/firstPitch+t/Math.min(firstPitch,lastPitch);
  return [Math.max(3,Math.round(w*density-.33)),Math.max(3,Math.round((h*density-1.29)/.9)+1)];
}
function startOddLevel(animate){
  const usingKeys=document.activeElement===wrap&&!focus.hidden;
  missed=false;lastMiss=-1000;phase='play';
  instruction.textContent=colorHunt()?'只捏颜色不同的那一颗':'只捏形状不同的那一颗';
  newBoard(animate);
  if(usingKeys)focus.hidden=false;
  updateScore();
}
function solveOddLevel(){
  if(!missed)cleanLevels++;
  cancelLoads();
  if(level===oddLevels.length){
    announce('十关全过啦！');
    instruction.textContent=cleanLevels===level?'每关都一次找对！':'一次找对了 '+cleanLevels+' 关';
    $('#refreshLabel').textContent='再玩一次';
    return;
  }
  phase='between';
  instruction.textContent='找对了！下一关';
  clock(720,()=>{level++;startOddLevel(true)});
}
function stopTimer(){
  clearInterval(timer);timer=0;paused=0;
  progress.hidden=true;
}
function remaining(){
  return Math.max(0,deadline-(paused||performance.now()));
}
function clock(ms,done){
  stopTimer();
  timeSpan=ms;
  deadline=performance.now()+ms;
  progress.hidden=false;
  line.style.transform='scaleX(1)';
  function advance(){
    if(paused)return;
    const left=remaining();
    line.style.transform='scaleX('+left/timeSpan+')';
    if(mode==='timed'){
      const s=Math.ceil(left/1000)+'s';
      if(total.textContent!==s)total.textContent=s;
    }
    if(!left){stopTimer();done()}
  }
  timer=setInterval(advance,35);
  advance();
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(timer)paused=performance.now();
  }else if(paused){
    deadline+=performance.now()-paused;
    paused=0;
  }
});
function promptGame(title,detail,label,action) {
  const viaKeys=document.activeElement===wrap&&!focus.hidden;
  phase='ready';
  stopTimer();releaseAll();
  challenge.hidden=false;wrap.inert=true;focus.hidden=true;
  $('#challenge strong').textContent=title;
  $('#challenge p').textContent=detail;
  go.textContent=label;goAction=action;
  if(viaKeys)go.focus({preventScroll:true});
}
go.onclick=ev=>{
  audio.unlock();
  challenge.hidden=true;wrap.inert=false;
  goAction();
  if(ev.detail===0){wrap.focus({preventScroll:true});focus.hidden=false}
};
function announce(message,party=true){
  phase='complete';
  $('#complete span').textContent=message;
  complete.hidden=false;
  play($('.buddy'),[{transform:'rotate(-12deg)'},{transform:'rotate(-30deg) scale(1.2)'},{transform:'rotate(5deg)'},{transform:'rotate(-12deg)'}],510);
  if(party&&!reduced.matches){effects.push({win:true,t:performance.now()});wake()}
}
function setShape(index){
  shape=index;
  phase='play';complete.hidden=true;
  $('#target b').textContent=signs[shape];
  $('#target span').textContent=names[shape];
  target.disabled=!cells.some(b=>!b.broken&&b.kind!==shape);
  target.title=target.disabled?'最后一种形状':'切换目标形状';
  target.setAttribute('aria-label','只捏'+names[shape]+'，'+target.title);
  for(const b of cells)b.goal=b.kind===shape;
  updateScore();
  play(target,[{transform:'scale(1.2)'},{transform:'none'}],270);
}
function nextShape(){
  for(let n=1;n<5;n++){
    const next=(shape+n)%5;
    if(cells.some(b=>!b.broken&&b.kind===next)){setShape(next);return}
  }
}
target.onclick=()=>{
  if(mode==='shape'&&phase==='play'){
    cancelLoads();nextShape();
  }
};
function memorySize(){
  return Math.min(cells.length-1,level+2);
}
function reveal(retry=false){
  phase='preview';cancelLoads();
  if(!retry){
    const goals=shuffled(cells).slice(0,memorySize());
    for(const b of goals)b.goal=true;
  }
  const pending=cells.filter(b=>b.goal&&!b.broken);
  for(const b of pending)b.lit=true;
  instruction.textContent='第 '+level+' 关 · '+(retry?'再看一次':'记住这 '+pending.length+' 颗');
  updateScore();renderer.draw(pending);
  clock(retry?1500:1750+level*210,()=>{
    for(const b of pending)b.lit=false;
    renderer.draw(pending);
    phase='play';instruction.textContent='第 '+level+' 关 · 捏出刚才亮过的泡泡';
  });
}
function memoryReady(){
  instruction.textContent='记住亮起的位置，熄灭后再捏';
  promptGame('记忆捏','共 5 关，从 '+memorySize()+' 颗开始，捏错可以再看一次','开始记忆',()=>reveal());
}
function lightMore(){
  const intact=cells.filter(b=>!b.broken);
  const add=shuffled(intact.filter(b=>!b.goal&&!b.contact&&!b.impulse)).slice(0,Math.max(0,3-intact.filter(b=>b.goal).length));
  for(const b of add)b.lit=b.goal=true;
  if(add.length){renderer.draw(add);exportState()}
}
function endTimed(){
  cancelLoads();
  const record=points>best;
  if(record){
    best=points;
    try{localStorage.setItem('bubblepress:record',String(best))}catch{}
  }
  total.textContent='0s';
  promptGame('捏爆了 '+points+' 颗！',record?'刷新纪录啦！':'最高纪录 '+best+' 颗','再玩一次',()=>{
    newBoard();startTimed();
  });
}
function startTimed(){
  phase='play';points=0;lastMiss=-1000;
  clock(30000,endTimed);
  lightMore();
  updateScore();
}
function timedReady(){
  instruction.textContent='捏金色泡泡，捏错扣 1 秒';
  deadline=0;
  promptGame('限时捏','30 秒内只捏金色泡泡'+(best?' · 最高 '+best+' 颗':''),'开始挑战',startTimed);
}
function prepare(animate){
  stopTimer();phase='play';points=0;level=1;shape=1;
  challenge.hidden=true;wrap.inert=false;
  target.hidden=mode!=='shape';
  $('.sizes').hidden=mode==='odd';
  $('#oddChoice').hidden=mode!=='odd';
  $('.score .label').textContent=mode==='odd'?'关卡':'已捏';
  $('#refreshLabel').textContent=mode==='odd'?'重新玩':'换一张';
  lastMiss=-1000;
  if(mode==='odd'){
    cleanLevels=0;
    startOddLevel(animate);return;
  }
  newBoard(animate);
  if(mode==='shape'){
    instruction.textContent='只捏';
    setShape(1);
  }else if(mode==='memory')memoryReady();
  else if(mode==='timed')timedReady();
  else instruction.textContent='按住加压，滑动连捏';
  updateScore();
  if(mode==='timed')total.textContent='30s';
}
for(const button of $$('[data-odd]'))button.onclick=()=>{
  if(mode!=='odd'||oddType===button.dataset.odd)return;
  oddType=button.dataset.odd;
  $$('[data-odd]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.odd===oddType));
  prepare(true);
};
for(const button of $$('[data-mode]'))button.onclick=()=>{
  const next=button.dataset.mode;
  if(next===mode)return;
  mode=next;main.dataset.mode=mode;
  $$('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.mode===mode));
  prepare(true);
};
function cancelLoads(){
  touches.clear();
  for(const b of cells){
    if(!b.contact&&!b.impulse)continue;
    b.contact=b.impulse=null;wake(b);
  }
}
function invalid(b,now){
  b.contact=b.impulse=null;
  b.velocity=7;
  if(now-lastMiss<230)return;
  lastMiss=now;
  audio.release(positionPan(b));
  effects.push({miss:true,t:now,b});
  if(mode==='odd'){
    missed=true;
    instruction.textContent='这颗和大家一样，再找找';
  }
  if(mode==='timed')deadline-=1000;
  if(mode==='memory')reveal(true);
  if(mode==='shape')play(target,[{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],230);
}
function onCorrect(){
  if(mode==='free'){
    if(pops===cells.length)announce('全捏完啦！');
  }else if(mode==='odd'){
    solveOddLevel();
  }else if(mode==='shape'){
    if(pops===cells.length){
      announce('五种形状都捏完啦！');target.hidden=true;instruction.textContent='挑战完成';
    }else if(!cells.some(b=>!b.broken&&b.goal)){
      announce(names[shape]+'找齐啦！',false);
      cancelLoads();
      clock(950,nextShape);
    }
  }else if(mode==='memory'&&pops===memorySize()){
    if(level<5){
      promptGame('第 '+level+' 关完成！','下一关记住 '+Math.min(cells.length-1,level+3)+' 颗泡泡','下一关',()=>{
        level++;newBoard();reveal();
      });
    }else{
      instruction.textContent='记忆挑战完成';
      announce('五关全过啦！');
    }
  }else if(mode==='timed'){
    points++;
    if(pops===cells.length){
      phase='refill';
      // Continue the same clock on a new sheet, including small screens.
      requestAnimationFrame(()=>{
        if(mode==='timed'&&phase==='refill'){newBoard(false);phase='play';lightMore();updateScore()}
      });
    }else lightMore();
  }
  updateScore();
}
