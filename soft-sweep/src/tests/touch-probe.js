// Inject after tests/probe.js. Use the normal selection, aiming, sweep and
// release code. The only synthetic input is a repeatable path at 60 Hz.
window.touchChecks=()=>{
  const dt=1/60,round=(x,n=3)=>Number(x.toFixed(n));
  function inspect(id){
    stop();
    if(s)scene.remove(s.root);
    scenes.length=0;s=null;
    select(ids.indexOf(id));
    choose(tools.indexOf('brush'));
    const keyboard=id==='keyboard',floor=s.collision.height,brush=hand.brush;
    const minHigh=keyboard?19.65:25,minLow=keyboard?12.5:11.6;
    const deep=s.parts.filter(a=>s.floorAt(a.ox,a.oz)<(keyboard?13:minLow));
    const touched=new Set(),lifted=new Set();
    const knots=brush.nodes,hairs=brush.hairs,rowSize=hairs.length/5;
    const rowHi=new Uint16Array(5),rowLo=new Uint16Array(5);
    const fullHi=new Uint16Array(5),fullLo=new Uint16Array(5);
    let shaftHigh=0,shaftLow=0,shaftRowHigh=0,shaftRowLow=0;
    let high=0,low=0,rowHigh=0,rowLow=0,minTip=Infinity,pens=0,worst=0,stretch2=0;
    let mixed=0,frames=0,elapsed=0,peakEdge=0,peakBend=0;
    function inspectTips(){
      const tips=p.tips;
      if(!tips||tips.length!==hairs.length)throw Error('Missing filament data on '+id);
      let upper=0,lower=0,wholeUpper=0,wholeLower=0;
      rowHi.fill(0);rowLo.fill(0);
      fullHi.fill(0);fullLo.fill(0);
      peakEdge=Math.max(peakEdge,p.brush.edge);peakBend=Math.max(peakBend,p.brush.bend);
      for(let i=0;i<tips.length;i++){
        const t=tips[i],row=i/rowSize|0,links=hairs[i].links;
        if(!Number.isFinite(t.x+t.y+t.z+t.pressure))throw Error('Invalid brush tip '+i);
        if(t.pressure>.02){
          const surface=floor(t.x,t.z);
          if(surface>0&&Math.abs(t.y-surface)<.42){
            minTip=Math.min(minTip,t.y);
            if(surface>=minHigh){upper++;rowHi[row]++}
            if(surface<=minLow){lower++;rowLo[row]++}
          }
        }
        let onHigh=false,onLow=false;
        for(let j=1;j<knots.length;j++){
          const node=knots[j],y=node.getY(i);
          if(y<s.height+.5){
            const top=floor(node.getX(i),node.getZ(i)),depth=top-y;
            if(depth>.15)pens++;
            worst=Math.max(worst,depth);
            const u=(j-.5)/(knots.length-1);
            const radius=hairs[i].shade*hand.group.scale.x*(1-.59*u*u);
            if(depth<=.15&&depth>=-radius-.024){
              if(top>=minHigh)onHigh=true;
              if(top>0&&top<=minLow)onLow=true;
            }
          }
          // The solver stores the projected displacement divided by this
          // filament's own segment rest length, followed by its velocity.
          const k=(j-1)*6;
          stretch2=Math.max(stretch2,links[k]**2+links[k+1]**2+links[k+2]**2);
        }
        // A long filament may touch the pan support along its side and hang
        // down past the lip. Count each filament only once, never as a pair.
        if(onHigh){wholeUpper++;fullHi[row]++}
        else if(onLow){wholeLower++;fullLo[row]++}
      }
      if(upper&&lower)mixed++;
      // Both counts must come from the SAME frame and, for row*, the same
      // physical row on the ferrule. Never combine independent maxima.
      if(Math.min(upper,lower)>Math.min(high,low)){high=upper;low=lower}
      if(Math.min(wholeUpper,wholeLower)>Math.min(shaftHigh,shaftLow)){
        shaftHigh=wholeUpper;shaftLow=wholeLower;
      }
      for(let j=0;j<5;j++)if(Math.min(rowHi[j],rowLo[j])>Math.min(rowHigh,rowLow)){
        rowHigh=rowHi[j];rowLow=rowLo[j];
      }
      for(let j=0;j<5;j++)if(Math.min(fullHi[j],fullLo[j])>Math.min(shaftRowHigh,shaftRowLow)){
        shaftRowHigh=fullHi[j];shaftRowLow=fullLo[j];
      }
    }
    function frame(){
      p.time+=dt;
      const start=performance.now();
      hand.update(s,p,view.camera,view.yaw,p.active);
      if(p.active||s.awake||s.soil.wet||grains.fx.length)advance(dt);
      hand.finish(s,p,dt,p.active);
      s.traces.update(s,p,dt);runoff.update(s,p,dt,washTrail);
      // Exclude diagnostics, release frames, model loading and GPU draws.
      if(p.active){
        elapsed+=performance.now()-start;frames++;
        inspectTips();
      }
      for(const a of deep)if(a.filamentHits>0){
        touched.add(a);
        if(a.y>=(keyboard?22:28.77))lifted.add(a);
      }
    }
    function point(x,z,first){
      const [sx,sy]=view.screen(x,floor(x,z),z);
      if(!aim(sx,sy,first)&&first)throw Error('Brush missed '+id+' at '+x+','+z);
    }
    function sweep(x0,z,x1,n){
      point(x0,z,true);
      p.active=true;p.stroke=(p.stroke||0)+1;
      advance(.012);
      for(let j=1;j<=n;j++){
        point(x0+(x1-x0)*j/n,z,false);frame();
      }
      stop();
      for(let j=0;j<18;j++)frame();
    }
    p.range=1;p.zoom=0;
    if(keyboard){
      sweep(-122,-9.5,122,94);
      sweep(122,9.5,-122,94);
    }else{
      // These lines cross the diagonal pan supports and exposed glass.
      sweep(-147,-41,-20,59);
      sweep(147,23,20,59);
    }
    if(!Number.isFinite(minTip+stretch2+peakEdge+peakBend))throw Error('Invalid contacts on '+id);
    return {frames,meanMs:round(elapsed/frames,2),high,low,rowHigh,rowLow,
      shaftHigh,shaftLow,shaftRowHigh,shaftRowLow,
      mixedFrames:mixed,minTip:round(minTip),penetrations:pens,
      worstPenetration:round(worst),maxStretch:round(Math.sqrt(stretch2),5),
      deep:deep.length,touched:touched.size,lifted:lifted.size,
      peakEdge:round(peakEdge),peakBend:round(peakBend)};
  }
  return {keyboard:inspect('keyboard'),stove:inspect('stove')};
};
