// Mouse, touch and labels share a gesture. A drag may start on an HP bar and
// finish off the board without accidentally issuing a tactical command.
export function bindNavigation(field,{blocked,clearHover,onHover,onTap}) {
  const canvas=field.el,active=new Map();
  let dragged=false,pair=false,panMode=false;
  const surface=target=>target===canvas||target?.closest?.('#labels .tag');
  const cursor=()=>{canvas.style.cursor=active.size&&dragged?'grabbing':panMode?'move':'grab'};
  const stale=()=>blocked()||[...active.values()].some(p=>p.preview!==field.preview);
  const finish=()=>{
    if(field.preview)field.preview.drag=false;
    for(const id of active.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    active.clear();dragged=false;pair=false;cursor();
  };
  addEventListener('blur',finish);
  addEventListener('resize',()=>{finish();clearHover();field.resize()});
  addEventListener('contextmenu',e=>{if(surface(e.target))e.preventDefault()});
  addEventListener('wheel',e=>{
    if(!surface(e.target))return;
    e.preventDefault();
    if(blocked()||active.size)return;
    clearHover();
    const line=e.deltaMode===1?16:e.deltaMode===2?field.h:1;
    const dx=e.deltaX*line,dy=e.deltaY*line;
    if(!field.preview&&!e.ctrlKey&&(e.shiftKey||Math.abs(dx)>Math.abs(dy)*1.55)){
      field.pan(-dx-(e.shiftKey?dy:0),e.shiftKey?0:-dy);return;
    }
    const amount=Math.max(-.26,Math.min(.26,-dy*(e.ctrlKey?.008:.00155)));
    if(amount)field.zoomAt(Math.exp(amount),e.clientX,e.clientY);
  },{passive:false});

  addEventListener('pointerdown',e=>{
    if(!surface(e.target)||blocked()||active.size>=2||active.has(e.pointerId))return;
    e.preventDefault();
    const tag=e.target.closest?.('.tag');
    const pan=!field.preview&&(panMode||e.button!==0||e.shiftKey||e.ctrlKey);
    const x=e.clientX,y=e.clientY;
    canvas.setPointerCapture(e.pointerId);
    active.set(e.pointerId,{x,y,x0:x,y0:y,tag:tag?.id,pan,preview:field.preview,
      noTap:e.button!==0||e.shiftKey||e.ctrlKey,threshold:e.pointerType==='touch'?7:4});
    if(active.size===2)pair=dragged=true;
    if(field.preview)field.preview.drag=true;
    clearHover();cursor();
  });
  addEventListener('pointermove',e=>{
    const p=active.get(e.pointerId);
    if(!p){
      if(!active.size&&e.target===canvas&&e.pointerType==='mouse'&&!blocked())onHover(e);
      return;
    }
    if(stale()){finish();return}
    const x=e.clientX,y=e.clientY;
    if(!dragged&&Math.hypot(x-p.x0,y-p.y0)<p.threshold)return;
    dragged=true;cursor();
    if(active.size===2){
      const q=[...active.values()].find(v=>v!==p);
      const before=Math.hypot(p.x-q.x,p.y-q.y),after=Math.hypot(x-q.x,y-q.y);
      if(before>6&&after>6)field.zoomAt(after/before,(p.x+q.x)/2,(p.y+q.y)/2,(x+q.x)/2,(y+q.y)/2,true);
    }else if(!pair){
      if(p.pan)field.pan(x-p.x,y-p.y);
      else field.orbit(x-p.x,y-p.y);
    }
    p.x=x;p.y=y;
  });
  addEventListener('pointerup',e=>{
    const p=active.get(e.pointerId);
    if(!p)return;
    const tap=!stale()&&!dragged&&!p.noTap&&!p.preview&&
      Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<p.threshold;
    active.delete(e.pointerId);
    if(!active.size)finish();
    if(tap)onTap(e.clientX,e.clientY,p.tag);
  });
  for(const name of ['lostpointercapture','pointercancel']){
    canvas.addEventListener(name,e=>{if(active.has(e.pointerId))finish()});
  }
  canvas.onpointerleave=()=>{if(!active.size)clearHover()};
  function setPan(on){
    panMode=on;
    const button=document.getElementById('pan');
    button.setAttribute('aria-pressed',String(on));button.title=on?'切换为拖动旋转 (P)':'切换为拖动平移 (P)';
    cursor();
  }
  setPan(false);
  return {cancel:finish,toggle:()=>setPan(!panMode),reset:()=>{finish();setPan(false);clearHover();field.resetCamera()}};
}
