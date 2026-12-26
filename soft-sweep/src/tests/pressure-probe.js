// Exercise the loaded brush with identical paths, varying just the input
// pressure or the initial water film. Separation is measured within tufts.
window.pressureChecks=()=>{
  function walk(force,wet){
    select(7,true);choose(2);setForce(force);
    if(wet){s.soil.wet=true;s.soil.water.fill(1)}
    const dt=1/60;
    Object.assign(p,{x:-32,tx:-32,z:0,tz:0,active:true,hover:true,stroke:(p.stroke||0)+1,range:.69,zoom:.56});
    const run=()=>{
      p.time+=dt;hand.update(s,p,view.camera,view.yaw,true);advance(dt);
      hand.finish(s,p,dt,true);runoff.update(s,p,dt,washTrail);
    };
    for(let k=0;k<46;k++){p.tx+=1.1;run()}
    const {drag,bend,moist,contact}=p.brush;
    let variance=0,width=0;
    for(let j=0;j<p.tips.length;j+=10){
      let x=0,y=0,z=0;
      for(let k=j;k<j+10;k++){
        const t=p.tips[k];x+=t.x*.1;y+=t.y*.1;z+=t.z*.1;
        const cross=(t.x-p.brushX)*p.brushXX+(t.z-p.brushZ)*p.brushXZ;
        width+=cross**2;
      }
      for(let k=j;k<j+10;k++){
        const t=p.tips[k];
        variance+=(t.x-x)**2+(t.y-y)**2+(t.z-z)**2;
      }
    }
    const root=hand.brush.nodes[0].getY(525);
    const load=p.brushPressure,beads=hand.brushWater.beads.count;
    const moving=hand.brushWater.shedCount;
    p.active=false;
    let flown=0;
    for(let k=0;k<18;k++){
      p.x+=k<8?-4.8:5.3;run();
      flown=Math.max(flown,hand.streams.mist.alive.filter(a=>a.brush).length);
    }
    const lost=hand.brushWater.shedCount;
    stop();
    return {force,drag,bend,contact,root,load,width:Math.sqrt(width/1050),spread:Math.sqrt(variance/1050),
      moist,beads,moving,lost,flown};
  }
  const light=walk(.09,false),hard=walk(1,false),normal=walk(.68,false),wet=walk(.68,true);
  setForce(.65);
  return {light,hard,normal,wet};
};
