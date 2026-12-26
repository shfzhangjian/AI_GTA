// Apply one identical recorded motion on each material. The handle, not
// just the sound or brush animation, must change its travelled distance.
window.resistanceChecks=()=>{
  const round=x=>Number(x.toFixed(3));
  function measure(id,tool='brush',wet=0,foam=0,u=1,v=0,hz=60){
    const kind=ids.indexOf(id),dt=1/hz;
    const panel={id,kind,cell:()=>0,floorAt:()=>8,soil:{water:[wet],foam:[foam],napX:[0],napZ:[0]}};
    const pos={active:true,x:0,z:0,dirX:0,dirZ:0,tool,stroke:1,range:1,speed:0};
    let residual=0;
    for(let j=1;j<=hz;j++){
      const step=Math.min(j/hz,.4)*120;
      pos.tx=u*step;pos.tz=v*step;
      const k=dragFraction(panel,pos,dt);
      pos.x+=(pos.tx-pos.x)*k;pos.z+=(pos.tz-pos.z)*k;
      if(j===Math.round(.4*hz))residual=Math.hypot(pos.tx-pos.x,pos.tz-pos.z);
    }
    return {lag:round(residual),end:round(Math.hypot(pos.tx-pos.x,pos.tz-pos.z))};
  }
  const result={};
  for(const tool of ['brush','cloth','squeegee']){
    result[tool]={glass:measure('glass',tool),wetGlass:measure('glass',tool,1),
      rug:measure('rug',tool),brick:measure('brick',tool),foam:measure('brick',tool,.45,.9),
      withPile:measure('rug',tool,0,0,0,1),against:measure('rug',tool,0,0,0,-1)};
  }
  result.rug30=measure('rug','brush',0,0,1,0,30);
  result.rug120=measure('rug','brush',0,0,1,0,120);
  return result;
};

// Once held still, a bent strand should stop producing sliding noise and
// fresh marks. Reversing the handle must immediately wake the contacts.
window.staticChecks=()=>{
  const result=[];
  for(const i of [0,9,1,7]){
    select(i);choose(2);
    const x=i===9?-54:0,z=i===9?-40:0,dt=1/60;
    Object.assign(p,{x,tx:x,z,tz:z,active:true,stroke:(p.stroke||0)+1,range:.62,zoom:.72});
    const frame=()=>{p.time+=dt;advance(dt);hand.finish(s,p,dt,true)};
    for(let j=0;j<90;j++)frame();
    const dust=s.soil.leftDust;
    let slip=0;
    for(let j=0;j<12;j++){
      frame();slip=Math.max(slip,p.brush.slip);
    }
    const removed=dust-s.soil.leftDust;
    p.tx+=3;frame();
    result.push({id:s.id,slip,removed,wake:p.brush.slip});
    stop();
  }
  return result;
};

window.mistChecks=()=>{
  const result={};
  for(const tool of ['spray','jet']){
    select(7,true);choose(tools.indexOf(tool));
    p.x=p.tx=p.z=p.tz=0;p.active=true;p.stroke=(p.stroke||0)+1;p.range=1;p.zoom=0;
    const mist=hand.streams.mist,water=s.soil.water;
    const frame=dt=>{
      p.time+=dt;hand.update(s,p,view.camera,view.yaw,p.active);
      advance(dt);hand.finish(s,p,dt,p.active);runoff.update(s,p,dt,washTrail);
    };
    frame(1/120);
    const start=mist.alive.length,early=water.some(v=>v>0);
    for(let i=0;i<22;i++)frame(1/60);
    const hits=water.filter(v=>v>.01).length;
    stop();
    for(let i=0;i<64;i++)frame(1/60);
    result[tool]={start,early,hits,remaining:mist.alive.length};
  }
  return result;
};
