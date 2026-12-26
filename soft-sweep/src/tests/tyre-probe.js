// Drive the actual view, inputs, chamber and tool solvers. No score writes.
window.repairChecks=()=>{
  const results=[];
  for(const variant of [0,1,2]){
    select(ids.length+variant,true);
    const progress=[],events={},pulls=[],loads=[];
    const fx=audio.tyre;
    audio.tyre=name=>{events[name]=(events[name]||0)+1};
    const step=(n=1)=>{for(let j=0;j<n;j++){p.time+=1/60;workshop(1/60)}};
    const check=(v,msg)=>{if(!v)throw Error(s.id+' '+msg)};
    function press(q,tool){
      choose(tool);step();
      const [x,y]=view.screen(q.x,q.y,q.z);
      check(x>0&&x<innerWidth&&y>0&&y<innerHeight&&aim(x,y,true),'Missed site '+[x,y]);
      p.active=true;p.stroke=(p.stroke||0)+1;step();
      return (dx,dy)=>{aim(x+dx,y+dy,false);step()};
    }
    const release=(n=18)=>{stop();step(n)};
    step();
    const first=s.sites[0],initial=s.pressure;
    check(first.visibleToUser&&s.sites.some(q=>!q.visibleToUser),'Punctures not around the whole tyre');
    press(first,1);step(65);release();check(!s.percent,'Intact nail accepted a patch');
    s.grabbed=true;p.rollDelta=.17;step();s.grabbed=false;
    const angle=s.roll;step(5);check(s.roll>angle,'No angular momentum');
    s.rollTarget=-first.theta;step(100);
    for(let i=0;i<s.sites.length;i++){
      if(i){findSpot(1);step(130)}
      const q=s.sites.find(q=>Math.abs(q.x)<.6&&q.y>s.radius);
      check(q&&!q.verified,'Failed to turn to a fresh nail');
      check(!q.bubbles,'Dry nail already bubbling');
      press(q,3);step(44);release(19);
      check(q.soap>0&&q.bubbles>0,'No leak bubbles '+[q.soap,q.bubbles,q.flow]);
      const rate=q.flow;
      const rock=press(q,0);let ticks=0;
      step(28);
      check(q.pull<.15&&!q.pulled,'Nail removed without pulling');
      let left=0,right=0,peak=0;
      for(let j=0;j<180&&!q.pulled;j++){
        ticks++;rock(40*Math.sin(j/5),-Math.min(45,j*.61));
        left=Math.min(left,q.shear);right=Math.max(right,q.shear);peak=Math.max(peak,q.lift);
      }
      pulls.push([q.spec.kind,ticks]);
      check(left<-.3&&right>.3&&peak>1.6&&q.pulled,'No independent shear '+[left,right,peak,q.pull]);
      let min=0;stop();
      for(let j=0;j<35;j++){step();min=Math.min(min,q.lift)}
      check(min<0&&Math.abs(q.lift)<.03,'No rebound '+[min,q.lift]);
      check(q.flow>rate*2&&s.pressure<initial,'Pressure/flow did not respond');
      if(i===0){
        const previous=s.axle,originalLength=s.patchLength;
        for(let frame=0;frame<4800&&s.pressure>4;frame+=30)step(30);
        step(38);
        check(s.pressure<40&&s.axle<previous-16&&s.patchLength>originalLength*1.5,'Pressure loss not linked to shape '+[s.pressure,s.axle,previous]);
        const flat=s.axle;
        const point=(a,z)=>s.surfacePoint(a-s.roll,z,s.crown(z)).applyMatrix4(s.rubber.matrix);
        for(let j=-80;j<=80;j++){
          const v=point(Math.PI+j/100,0);
          check(v.y>=-.001,'Tread penetrated floor');
          if(Math.abs(j)<20)check(v.y<.03,'Patch not flat');
        }
        check(point(Math.PI,63).z>64,'Sidewall did not spread');
        pump();step(72);const half=s.axle;
        check(half>flat&&half<previous,'No intermediate inflation');
        step(330);check(s.axle>flat+17,'No recovery');
        loads.push([flat,half,s.axle].map(v=>+v.toFixed(2)));
      }
      const before=s.pressure;
      press(q,1);step(77);release();
      check(q.patched&&!q.trimmed&&!q.verified&&!q.flow&&!q.bubbles,'Plug did not seal');
      if(s.pressure<110){pump();step(210);check(s.pressure>before,'Pump failed')}
      const slice=press(q,2);step(15);check(!q.trimmed,'Trim completed before cutting');
      for(let j=0;j<48&&!q.trimmed;j++)slice(j*2.5,0);
      release(75);
      check(q.trimmed&&!q.verified&&!s.done,'Trim or fresh retest gate failed');
      press(q,3);step(32);release(70);
      check(q.verified,'No fresh wet check '+[q.soap,q.check,q.flow,q.fresh]);
      progress.push(s.percent);
    }
    step(380);
    check(s.done&&s.percent===100&&!s.opened&&s.pressure===s.nominal,'Incomplete repair');
    check(new Set(pulls.map(a=>a[0])).size===5,'Missing nail classes');
    check(Math.max(...pulls.map(a=>a[1]))>1.4*Math.min(...pulls.map(a=>a[1])),'Pull drag did not vary');
    compare(true);step();compare(false);step();
    const count=s.sites.length;
    check(['pop','sealed','cut','check'].every(k=>events[k]===count)&&events.bubble,'Incorrect event counts '+JSON.stringify(events));
    results.push({name:s.id,count,progress,pulls,loads,events});
    select(s.kind,true);
    check(!s.percent&&!s.sites.some(q=>q.pulled||q.verified||q.soap)&&s.pressure===s.nominal,'Bad reset');
    audio.tyre=fx;
  }
  return results;
};
