(async function init() {
  'use strict';
  const $=s=>document.querySelector(s);
  const $$=s=>Array.from(document.querySelectorAll(s));
  const main=$('main'), sheet=$('#sheet'), wrap=$('#wrap'), film=$('#film');
  const count=$('#count'), total=$('#total'), focus=$('#focus'), complete=$('#complete');
  const sizeButton=$('#size'), menu=$('#menu'), sound=$('#sound'), expand=$('#expand');
  const fx=$('#fx'), g=fx.getContext('2d');
  const audio=window.BubbleAudio;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
  const rand=(a,b)=>a+Math.random()*(b-a);
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const art={};
  await Promise.all(Object.keys(images).map(async key=>{
    const im=new Image();
    im.src=images[key];
    await im.decode();art[key]=im;
  }));
  const renderer=PocketRenderer(wrap,film,art,()=>renderer.draw());
  const touches=new Map();
  let cells=[], pops=0, color=0, size=1, cursor=0, enabled=true;
  let columns,rows,width,height,dpr,landscape,step,stepY;
  let effects=[], active=new Set(), frameId=0, previous=0, hovering=null;
  const positionPan=b=>clamp(b.x/width*2-1,-1,1);
  /*@@modes@@*/
  const feelSize=()=>mode==='odd'?(step<75?0:step<114?1:2):size;
  const vibrate=ms=>{
    if(navigator.vibrate && document.visibilityState==='visible') navigator.vibrate(ms);
  };
  function play(el,keyframes,ms){
    if(reduced.matches || !el.animate)return;
    el.getAnimations().forEach(a=>a.cancel());
    el.animate(keyframes,{duration:ms,easing:'cubic-bezier(.2,.6,.4,1)'});
  }
  function makeCell(row,col){
    return {
      row,col, rot:rand(-.135,.135), seed:rand(0,60),
      cell:Math.floor(rand(0,6)), fold:Math.floor(rand(0,3)), scale:rand(.978,1.014),
      tone:rand(-.021,.021), strength:rand(.88,1.13),
      force:0, flat:0, kick:0, velocity:0, px:0, py:0, hover:0,
      contact:null, impulse:null, broken:false, rupture:0
    };
  }
  function layout(fresh=false){
    const m=getComputedStyle(main), body=getComputedStyle(document.body);
    const availW=document.body.clientWidth-parseFloat(body.paddingLeft)-parseFloat(body.paddingRight);
    const availH=document.body.clientHeight-parseFloat(body.paddingTop)-parseFloat(body.paddingBottom);
    const compact=matchMedia('(max-height:480px)').matches;
    const targetW=availW*(availW<=690?.92:availW<=1000?.895:.804);
    const rowWidth=Math.max(Math.min(availW*.92,400),Math.min(targetW,1280));
    main.style.setProperty('--w',rowWidth+'px');
    main.style.paddingBottom=(!compact && rowWidth<=760)?'46px':'0';
    const freeH=availH-$('header').clientHeight-$('footer').clientHeight-
      parseFloat(m.paddingBottom)-parseFloat(m.gap)*2;
    const maxH=Math.max(100,freeH-(compact?18:Math.min(90,availH*.085)));
    const maxW=Math.min(1280,targetW,Math.max(Math.min(availW*.95,315),maxH*(compact?2.26:1.94)));
    const turned=!fresh && landscape!==(maxW>=maxH);
    const roomX=turned?maxH:maxW, roomY=turned?maxW:maxH;
    if (fresh) {
      landscape=maxW>=maxH;
      if(mode==='odd'){
        [columns,rows]=oddGrid(roomX,roomY);
      }else{
        const n=clamp(Math.round(roomX/(roomX<530?73:roomX<850?85:99)),4,12);
        columns=Math.max(3,Math.round(n*[1.44,1,.66][size]));
        rows=Math.max(3,Math.round((roomY/roomX*(columns+.33)-1.29)/.90)+1);
      }
      cells=[];
      for(let j=0;j<rows;j++) for(let i=0;i<columns-j%2;i++) cells.push(makeCell(j,i));
      configurePockets();
      total.textContent=cells.length;
      wrap.dataset.cols=columns;
      wrap.dataset.rows=rows;
      cursor=0;
    }
    step=Math.min(roomX/(columns+.33),roomY/((rows-1)*.86+1.29));
    stepY=clamp((roomY-step*1.29)/(rows-1),.86*step,.97*step);
    const w=step*(columns+.33), h=stepY*(rows-1)+step*1.29;
    width=Math.round(turned?h:w); height=Math.round(turned?w:h);
    main.style.setProperty('--w',Math.max(width,Math.min(rowWidth,compact?540:rowWidth<=760?400:770))+'px');
    $('#board').style.width=width+'px';
    main.style.setProperty('--h',height+'px');
    for(const b of cells) {
      const x=step*(.665+b.col+.5*(b.row%2)),y=.645*step+b.row*stepY;
      b.x=turned?h-y:x;
      b.y=turned?x:y;
      b.r=step*(mode==='shape'||mode==='odd'?.47:.498)*b.scale;
      b.shade=colorHunt()?0:b.tone+.055*(1-b.x/width-b.y/height);
    }
    dpr=Math.min(2,Math.max(1,devicePixelRatio),Math.sqrt(3100000/(width*height)));
    fx.width=Math.round((width+60)*dpr); fx.height=Math.round((height+60)*dpr);
    g.setTransform(dpr,0,0,dpr,dpr*30,dpr*30);
    renderer.set(cells,width,height,dpr,color);
    moveFocus();
    exportState();
  }
  function newBoard(animate=true) {
    touches.clear(); active.clear(); effects=[]; hovering=null; focus.hidden=true;
    complete.hidden=true; pops=0; count.textContent=0;wrap.style.cursor='pointer';
    layout(true);
    if(animate){
      audio.unlock();audio.refresh();
      play(sheet,[
        {transform:'translateY(-10px) scale(.968) rotate(-1deg)',opacity:.58},
        {transform:'translateY(2px) scale(1.004) rotate(.08deg)',opacity:1,offset:.72},
        {transform:'none'}
      ],310);
      play($('#refresh svg'),[{transform:'rotate(-165deg)'},{transform:'rotate(0deg)'}],380);
    }
  }

  // Pointer contact, pressure build-up and the membrane's spring
  // are separate, so release, pressure-sensitive input and ruptures can overlap.
  function wake(b) {
    if (b)active.add(b);
    if(!frameId)frameId=requestAnimationFrame(tick);
  }
  function point(event) {
    const box=wrap.getBoundingClientRect();
    return {x:(event.clientX-box.left)*width/box.width,y:(event.clientY-box.top)*height/box.height};
  }
  function nearest(pt,hit=1.055) {
    let best=null, d=hit;
    for(const b of cells) {
      const r=Math.hypot(b.x-pt.x,(b.y-pt.y)/b.aspect)/b.r;
      if(r<d){d=r;best=b}
    }
    return best;
  }
  function dent(b,pt){
    const scale=.58/Math.max(b.r,distance(b,pt));
    b.px=(pt.x-b.x)*scale;b.py=(pt.y-b.y)*scale;
  }
  function hover(b){
    if (hovering===b)return;
    if (hovering)wake(hovering);
    hovering=b;
    if (b)wake(b);
    wrap.style.cursor=b&&!b.broken?'pointer':'default';
  }
  function start(id,pt,kind,pressure) {
    if(phase!=='play'||touches.has(id))return;
    audio.unlock();
    const b=nearest(pt);
    // A second finger can pinch the same pocket, never scan a second answer.
    if(mode==='odd'&&touches.size&&!b?.contact)return;
    const t={b:null,pt,start:pt,startAt:performance.now(),kind,pressure,rolling:false};
    touches.set(id,t);
    if(!b || b.impulse)return;
    if(b.contact){
      const first=b.contact;
      if(kind==='touch' && first.kind==='touch' && !first.partner){
        first.partner=t;t.partner=first;t.b=b;
        first.gap=distance(first.pt,pt);
        dent(b,{x:(first.pt.x+pt.x)/2,y:(first.pt.y+pt.y)/2});
      }
      return;
    }
    if(b.broken){
      b.velocity-=4;audio.release(positionPan(b));wake(b);return;
    }
    t.b=b;b.contact=t;
    dent(b,pt);
    b.force=Math.max(b.force,.11);
    b.velocity-=1.6;
    audio.press(positionPan(b));
    wake(b);
  }
  function impulse(b,time,length,energy) {
    if(b.broken || b.impulse)return;
    b.impulse={start:time,from:b.force,length,energy};
    b.contact=null;wake(b);
  }
  function move(id,pt,pressure) {
    const t=touches.get(id);
    if(!t)return;
    const last=t.pt,b=t.b;
    t.pt=pt;t.pressure=pressure;
    if(t.partner){
      const p=t.partner.pt;
      if(b.contact)dent(b,{x:(p.x+pt.x)/2,y:(p.y+pt.y)/2});
      return;
    }
    if(mode==='odd'){
      if(b&&b.contact===t){
        if(distance(b,pt)>b.r*1.1)end(id,true);
        else dent(b,pt);
      }
      return;
    }
    if(!t.rolling && distance(t.start,pt)<step*.235){
      if(b && b.contact===t)dent(b,pt);
      return;
    }
    const now=performance.now();
    if(!t.rolling) {
      t.rolling=true;
      if(b && b.contact===t)impulse(b,now,46,rand(.64,.95));
    }
    // Sweep a fingertip along each event segment. Even if two events are an
    // entire row apart, every intersected dome receives its own impulse.
    const ux=pt.x-last.x,uy=pt.y-last.y, len=ux*ux+uy*uy;
    if(len<.01)return;
    const hits=[];
    for(const c of cells){
      if(c.broken || c.contact || c.impulse)continue;
      const along=clamp(((c.x-last.x)*ux+(c.y-last.y)*uy)/len);
      const p={x:last.x+along*ux,y:last.y+along*uy};
      if(distance(p,c)<c.r*.92)hits.push({c,p,along});
    }
    hits.sort((a,b)=>a.along-b.along);
    for(const [i,{c,p}] of hits.entries()){
      dent(c,p);
      impulse(c,now+Math.min(i*12,108),rand(39,61),rand(.56,.89));
    }
  }
  function end(id,cancel=false) {
    const t=touches.get(id);
    touches.delete(id);
    if(!t)return;
    const b=t.b;
    if(t.partner){
      const other=t.partner;
      t.partner=other.partner=null;
      if(b.contact&&!cancel)impulse(b,performance.now(),40,.98);
      else if(b.contact===t)b.contact=other;
      return;
    }
    if(!b || b.contact!==t)return;
    b.contact=null;
    const now=performance.now(), ms=now-t.startAt;
    if(!cancel && (t.kind!=='pen'||t.pressure>.46) && (ms<165 || b.force>.87)){
      impulse(b,now,Math.max(32,85-ms*.56),rand(.73,.98));
    } else {
      b.velocity=4.5*b.force;
      audio.release(positionPan(b));wake(b);
    }
  }
  function burst(b,t,energy) {
    if(b.broken)return;
    if(phase!=='play' || (mode==='timed'&&!remaining())){b.contact=b.impulse=null;return}
    if(!b.goal){invalid(b,t);return}
    b.lit=false;
    b.rupture=t;b.broken=true;b.contact=null;b.impulse=null;
    b.flat=.36;b.kick=-.32;b.velocity=12;
    const weight=feelSize();
    audio.pop(positionPan(b),energy,weight);
    if(t-lastBuzz>50){vibrate([8,14,19][weight]);lastBuzz=t}
    if(!reduced.matches){
      for(const other of cells){
        const dist=distance(other,b)/step;
        if(other===b || dist>1.23)continue;
        other.velocity+=rand(3,5)*energy*(other.broken?.55:1);
        wake(other);
      }
      effects.push({b,t,energy});
    }
    pops++;
    if(hovering===b)wrap.style.cursor='default';
    onCorrect();
    play(count,[{transform:'translateY(2px) scale(1.22,.8)'},{transform:'translateY(-2px) scale(.96,1.14)'},{transform:'none'}],195);
  }
  let lastBuzz=-1000;
  function update(b,now,dt){
    const t=b.contact, imp=b.impulse;
    const aim=hovering===b&&!b.broken&&!reduced.matches&&!colorHunt()?1:0;
    b.hover=aim+(b.hover-aim)*Math.exp(-dt*27);
    if(Math.abs(b.hover-aim)<.005)b.hover=aim;
    if(imp){
      const p=clamp((now-imp.start)/imp.length);
      b.force=imp.from+(.99-imp.from)*Math.sin(p*Math.PI/2);
      if(p>=1)burst(b,now,imp.energy);
    }else if(t){
      const duration=[250,305,361][feelSize()]*b.strength;
      const timed=clamp((now-t.startAt)/duration);
      const measured=t.kind==='pen' || (t.kind==='touch' && t.pressure>0 && t.pressure!==.5 && t.pressure!==1);
      const load=measured?clamp(t.pressure/(.7*b.strength)):0;
      const pinch=t.partner?clamp(.38+timed*1.45+(t.gap-distance(t.pt,t.partner.pt))/(b.r*.67)):0;
      const target=t.kind==='pen'?load:Math.max(timed,load,pinch);
      const depth=.125+.875*(1-Math.pow(1-target,1.56));
      b.force=depth+(b.force-depth)*Math.exp(-dt*55);
      audio.squeeze(positionPan(b),b.force);
      if(target>=1)burst(b,now,clamp(.8+.7*(b.strength-1)+Math.max(load,pinch)*.16));
    }else if(b.broken){
      b.flat=clamp(.36+(now-b.rupture)/62);
      b.force=1-b.flat;
    }else{
      b.force*=Math.exp(-dt*25);
      if(b.force<.003)b.force=0;
    }
    // Analytic damped oscillator with a consistent response at 30–144 Hz.
    const damp=b.broken?17:14, omega=b.broken?32:38;
    const s=Math.sin(omega*dt), c=Math.cos(omega*dt), decay=Math.exp(-damp*dt);
    const u=(b.velocity+damp*b.kick)/omega;
    b.velocity=decay*((u*omega-b.kick*damp)*c-(b.kick*omega+u*damp)*s);
    b.kick=clamp(decay*(b.kick*c+u*s),-.50,.54);
    if(Math.abs(b.kick)<.002 && Math.abs(b.velocity)<.09)b.kick=b.velocity=0;
    if(!b.contact&&!b.impulse&&!b.force&&!b.kick&&!b.velocity&&b.hover===aim&&(!b.broken||b.flat===1))active.delete(b);
  }
  function particles(now){
    g.clearRect(-30,-30,width+60,height+60);
    effects=effects.filter(e=>{
      if(e.miss){
        const t=clamp((now-e.t)/520);
        if(t>=1)return false;
        const b=e.b;
        g.save();g.translate(b.x,b.y);
        g.globalAlpha=clamp(2.4*(1-t));
        const r=clamp(b.r*.44,14,24);
        g.fillStyle='#dc5043';g.strokeStyle='#fff';g.lineWidth=2;
        g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();g.stroke();
        if(mode==='timed'){
          g.fillStyle='#fff';g.font='bold '+r+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('−1',0,1);
        }else{
          g.lineWidth=3;g.lineCap='round';g.beginPath();const a=.35*r;
          g.moveTo(-a,-a);g.lineTo(a,a);g.moveTo(-a,a);g.lineTo(a,-a);g.stroke();
        }
        g.restore();return true;
      }
      if(e.win){
        const t=(now-e.t)/1100;
        if(t>=1)return false;
        for(let i=1;i<=62;i++){
          const vx=Math.sin(i*48.43)*.55, vy=.5+.42*Math.abs(Math.cos(i*17.1));
          const x=width*(.5+vx*t*1.22),y=height*(.5-vy*t*2.4+2.55*t*t);
          g.save();g.translate(x,y);g.rotate(i+t*i*.34);
          g.fillStyle=['#ffdc45','#fffef8','#fc8588','#6cc6a2','#2b2b27'][i%5];
          g.globalAlpha=clamp((1-t)*4);
          g.fillRect(-3,-6,6,12*Math.sin(i+12*t));g.restore();
        }
        return true;
      }
      const p=(now-e.t)/237;
      if(p>=1)return false;
      const b=e.b,r=b.r,k=1-(1-p)**3;
      g.save();g.translate(b.x,b.y);
      g.globalAlpha=(1-p)**1.55;g.lineWidth=1.7;g.strokeStyle='#fff';
      g.beginPath();g.arc(0,0,r*(.51+.77*k),0,Math.PI*2);g.stroke();
      g.lineCap='round';g.lineWidth=clamp(r*.087,2,4);
      for(let i=0;i<7;i++){
        g.rotate(.898+.06*Math.cos(b.seed+i));
        const start=r*(.78+.51*k);
        g.globalAlpha=clamp((1-p)*1.5);
        g.strokeStyle=i%3===1?'#fff583':'white';
        g.beginPath();g.moveTo(start,0);g.lineTo(start+r*(.13+.08*Math.sin(i+2))*(1-p),0);g.stroke();
      }
      g.restore();
      return true;
    });
  }
  function tick(now){
    frameId=0;
    const dt=clamp((now-previous)/1000,1/240,.046);
    previous=now;
    const dirty=Array.from(active);
    for(const b of dirty)update(b,now,dt);
    if(dirty.length)renderer.draw(dirty);
    if(mode==='timed'&&phase==='play'&&cells.filter(b=>b.lit).length<3)lightMore();
    if(effects.length)particles(now);
    if(active.size||effects.length)wake();
  }
  function moveFocus(){
    const b=cells[cursor];
    focus.style.left=b.x+'px';focus.style.top=b.y+'px';
    focus.style.width=focus.style.height=(b.r*1.82)+'px';
  }
  function releaseAll(){
    for(const key of touches.keys())end(key,true);
    hover(null);
  }
  wrap.addEventListener('pointerdown',e=>{
    if (e.button!==0)return;
    e.preventDefault();
    wrap.setPointerCapture(e.pointerId);
    wrap.focus({preventScroll:true});focus.hidden=true;
    start(e.pointerId,point(e),e.pointerType,e.pressure);
  });
  wrap.addEventListener('pointermove',e=>{
    if(!touches.has(e.pointerId)){
      if(e.pointerType!=='touch')hover(nearest(point(e)));
    } else {
      const events=e.getCoalescedEvents?.();
      if(events && events.length){
        for(const ev of events)move(e.pointerId,point(ev),ev.pressure);
      }else move(e.pointerId,point(e),e.pressure);
    }
  });
  wrap.addEventListener('pointerup',e=>{
    const t=touches.get(e.pointerId);
    if(t && distance(t.pt,point(e))>1)move(e.pointerId,point(e),t.pressure);
    end(e.pointerId);
    if(e.pointerType!=='touch')hover(nearest(point(e)));
  });
  wrap.addEventListener('pointerleave',()=>hover(null));
  for(const type of ['pointercancel','lostpointercapture'])wrap.addEventListener(type,e=>end(e.pointerId,true));
  wrap.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('blur',releaseAll);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)releaseAll();
  });
  const keyPress=e=>e.code==='Space'||e.key==='Enter';
  wrap.addEventListener('focus',()=>{if(wrap.matches(':focus-visible'))focus.hidden=false});
  wrap.addEventListener('blur',()=>{focus.hidden=true;end('key',true)});
  wrap.addEventListener('keydown',e=>{
    if(keyPress(e)){
      e.preventDefault();focus.hidden=false;
      if(e.repeat)return;
      const busy=b=>b.broken||b.impulse||b.contact;
      if(busy(cells[cursor]) && pops<cells.length){
        for(let i=1;i<cells.length;i++){
          const next=(cursor+i)%cells.length;
          if(!busy(cells[next])){cursor=next;break}
        }
        moveFocus();
      }
      start('key',cells[cursor],'keyboard',0);
    }else if(/^Arrow/.test(e.key)){
      e.preventDefault();focus.hidden=false;end('key',true);
      const b=cells[cursor], axis=e.key==='ArrowLeft'||e.key==='ArrowRight'?'x':'y';
      const dir=e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1;
      const other=axis==='x'?'y':'x';
      let best=Infinity;
      cells.forEach((c,i)=>{
        const along=dir*(c[axis]-b[axis]),across=Math.abs(c[other]-b[other]);
        const score=along+1.25*across;
        if(along>.55*step && score<best){best=score;cursor=i}
      });
      moveFocus();
    }
  });
  wrap.addEventListener('keyup',e=>{if(keyPress(e)){e.preventDefault();end('key')}});

  function setMenu(open){
    menu.hidden=!open;
    sizeButton.setAttribute('aria-expanded',String(open));
    if(open)$('#menu [aria-pressed=true]').focus({preventScroll:true});
  }
  sizeButton.onclick=()=>setMenu(menu.hidden);
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.sizes') && !menu.hidden)setMenu(false);
  });
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('.sizes') && !menu.hidden)setMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!menu.hidden){setMenu(false);sizeButton.focus()}
  });
  menu.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      const delta=e.key==='ArrowDown'?1:-1;
      const i=(Number(document.activeElement.dataset.size)+delta+3)%3;
      $$('[data-size]')[i].focus();
    }
  });
  for(const button of $$('[data-size]'))button.onclick=()=>{
    setMenu(false);sizeButton.focus({preventScroll:true});
    const index=Number(button.dataset.size);
    if(size===index)return;
    size=index;
    $$('[data-size]').forEach((btn,i)=>btn.setAttribute('aria-pressed',i===size));
    const name=['小泡','中泡','大泡'][size];
    $('#size-name').textContent=name;
    sizeButton.setAttribute('aria-label','选择泡泡大小，'+name);
    prepare(true);
  };
  for(const button of $$('[data-color]'))button.onclick=()=>{
    const next=Number(button.dataset.color);
    if(next===color)return;
    color=next;
    $$('[data-color]').forEach((btn,i)=>btn.setAttribute('aria-pressed',i===color));
    renderer.set(cells,width,height,dpr,color);
  };
  $('#refresh').onclick=()=>prepare(true);
  function setAudio(on) {
    enabled=on;
    audio.setEnabled(enabled);
    sound.setAttribute('aria-pressed',String(enabled));
    sound.title=enabled?'关闭音效':'打开音效';
  }
  try {setAudio(localStorage.getItem('bubblepress:audio')!=='off')}catch{setAudio(true)}
  sound.onclick=()=>{
    setAudio(!enabled);
    if(enabled){audio.unlock();audio.press(0)}
    try{localStorage.setItem('bubblepress:audio',enabled?'on':'off')}catch{}
  };
  function displayMode(){
    const expanded=!!(document.fullscreenElement||document.webkitFullscreenElement);
    expand.setAttribute('aria-pressed',String(expanded));
    expand.title=expanded?'退出全屏':'全屏';
    expand.setAttribute('aria-label',expand.title);
  }
  const root=document.documentElement;
  expand.hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
  expand.onclick=async()=>{
    try{
      if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
    }catch{expand.hidden=true}
    displayMode();
  };
  for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,displayMode);
  // Browsers may suppress the synthetic click following a fast touch swipe.
  // Activate on a deliberate touch release, keeping normal keyboard clicks.
  const pressedButtons=new Map();
  document.addEventListener('pointerdown',e=>{
    const btn=e.target.closest('button');
    if(e.pointerType==='touch'&&btn)pressedButtons.set(e.pointerId,{btn,x:e.clientX,y:e.clientY});
  });
  document.addEventListener('pointercancel',e=>pressedButtons.delete(e.pointerId));
  document.addEventListener('pointerup',e=>{
    const p=pressedButtons.get(e.pointerId);
    pressedButtons.delete(e.pointerId);
    if(!p||Math.hypot(e.clientX-p.x,e.clientY-p.y)>16)return;
    if(document.elementFromPoint(e.clientX,e.clientY)?.closest('button')!==p.btn)return;
    p.btn.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));
  });
  document.addEventListener('click',e=>{
    if(e.isTrusted && e.target.closest('button') &&
      (e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)) {
      e.preventDefault();e.stopImmediatePropagation();
    }
  },true);
  let resizeId;
  window.addEventListener('resize',()=>{
    cancelAnimationFrame(resizeId);
    resizeId=requestAnimationFrame(()=>{
      releaseAll();effects=[];
      if(!pops && !active.size && mode==='free')prepare(false);
      else layout(false);
    });
  });
  // Direct links from the library open an unplayed challenge without audio.
  const challengeLink=new URLSearchParams(location.search).get('challenge');
  if(challengeLink==='color'||challengeLink==='shape'){
    mode='odd';oddType=challengeLink;main.dataset.mode=mode;
    $$('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.mode===mode));
    $$('[data-odd]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.odd===oddType));
  }
  prepare(false);
  main.classList.add('loaded');
  window.__ready=true;
})();
