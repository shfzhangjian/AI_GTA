// Browser probe appended to main.js by physics.cjs. The original camera,
// hit tests, tools, collisions, dirt masks and scoring run in this context.
window.physicsReady = (async () => {
  [images, model] = await Promise.all([loadImages(), keyboard()]);
  hand = new Hand(scene);
  hand.impact=(...args)=>waterImpact(grains,...args);
  grains = new Grains(scene, audio);
  hand.runoff=grains.runoff=runoff=new Runoff(scene);
  render = {shadowMap: {}};
  desk = {userData: {shade: new T.Object3D()}};
  return ids;
})();

// A reversible local stroke on the actual centre spill, independent of the
// completion sweep. Compare dry pickup, lather, a rinse and gravitational flow.
window.washChecks = () => {
  const sum=a=>a.reduce((t,v)=>t+v,0);
  stop();if(s)scene.remove(s.root);scenes.length=0;s=null;select(9);
  const stove=s;
  const stroke=(tool,start,end,n)=>{
    const dt=1/120;
    stop();choose(tools.indexOf(tool));
    p.x=stove.width*(start-.5);p.z=p.tz=stove.depth*.06;
    p.range=1;p.zoom=0;p.active=true;p.stroke=(p.stroke||0)+1;
    for(let j=1;j<=n;j++){
      p.tx=stove.width*(start+(end-start)*j/n-.5);p.time+=dt;
      hand.update(s,p,view.camera,view.yaw,true);
      advance(dt);hand.finish(s,p,dt,true);
      runoff.update(s,p,dt,washTrail);
    }
    stop();
  };
  stroke('brush',.46,.58,43);
  const dryOil=sum(stove.soil.oil),dryFoam=sum(stove.soil.foam);
  stroke('spray',.453,.585,72);
  stroke('brush',.58,.46,61);
  const suds=sum(stove.soil.foam),grease=sum(stove.soil.oil);
  stroke('spray',.44,.60,95);
  const residual=sum(stove.soil.foam),afterOil=sum(stove.soil.oil);
  const glass=createSurface(7,model,images,8424),water=new Runoff(new T.Scene());
  const pointer={x:0,z:0,active:false,range:1,tool:'spray',camera:view.camera};
  const trail=(x,z,r,f)=>glass.soil.trail(x,z,r,f);
  water.splash(glass,0,-28,.96);water.splash(glass,.2,-28,.8);water.splash(glass,14,-28,.16);
  for(let i=0;i<42;i++){water.update(glass,pointer,1/60,trail);glass.soil.age(1/60)}
  const drops=water.drops.filter(a=>a.r>0).sort((a,b)=>b.r-a.r);
  const fall=drops.map(a=>+(a.z+28).toFixed(1));
  return {dryOil,dryFoam,suds,grease,residual,afterOil,fall,wetTrace:sum(glass.soil.water)};
};

// Use the same contact / liquid / drawing order as the interactive game.
window.toolChecks=()=>{
  select(7,true);
  const sum=arr=>arr.reduce((a,b)=>a+b,0);
  const dt=1/60;
  function stroke(name,x0,z0,x1,z1,n){
    stop();choose(tools.indexOf(name));p.x=x0;p.z=z0;p.active=true;p.stroke=(p.stroke||0)+1;
    p.range=1;p.zoom=0;
    for(let i=1;i<=n;i++){
      p.time+=dt;p.tx=x0+(x1-x0)*i/n;p.tz=z0+(z1-z0)*i/n;
      hand.update(s,p,view.camera,view.yaw,true);
      advance(dt);hand.finish(s,p,dt,true);
      s.traces.update(s,p,dt);runoff.update(s,p,dt,washTrail);
    }
  }
  const release=()=>{
    stop();hand.update(s,p,view.camera,view.yaw,false);
    hand.finish(s,p,dt,false);runoff.update(s,p,dt,washTrail);
  };
  stroke('foam',-25,0,25,0,46);
  const froth=sum(s.soil.foam);
  stroke('jet',-25,0,25,0,56);
  const afterJet=sum(s.soil.foam);
  stroke('spray',-18,-10,18,-10,30);
  stroke('squeegee',0,-38,0,15,34);
  const onBlade=sum(hand.squeegee.mass),wetBehind=s.soil.water[s.cell(0,0)];
  release();
  const released=sum(hand.squeegee.mass);
  stroke('brush',-32,0,32,0,29);
  const right=p.brushX-p.x,contact=p.tips.filter(t=>t.pressure>.01).length;
  const traces=s.traces.data.some(v=>v>15);
  stroke('brush',32,0,-32,0,29);
  const left=p.brushX-p.x;
  release();select(9,true);
  stroke('spray',-30,6,30,6,42);
  stroke('cloth',-45,6,45,6,40);
  const wet=p.saturation,soiled=p.soiled;
  release();hand.cloth.rinse();
  return {froth,afterJet,onBlade,wetBehind,released,right,left,contact,traces,wet,soiled,dry:p.saturation,clean:p.soiled};
};
window.runPhysics = id => {
  stop();
  if (s) scene.remove(s.root);
  scenes.length = 0;
  s = null;
  select(ids.indexOf(id));
  const startTime = p.time;
  const dt = 1 / 60;
  const deep = s.parts.filter(a => id === 'keyboard' && s.floorAt(a.x, a.z) < 13);
  const lifted = new Set(), entered = new Set(), inside = new Set();
  let worstReleaseJump = 0, invalid = 0, regressions = 0, prompts = 0;
  let lastScore = s.percent;
  const path = [];
  const originalCapture = grains.capture;
  grains.capture = function(surface, particle, pointer, mode, tool) {
    if (mode === 1) entered.add(particle);
    return originalCapture.call(this, surface, particle, pointer, mode, tool);
  };

  function frame() {
    if (s.done) return;
    p.time += dt;
    p.zoom = clamp(Math.log2(view.zoom) / 3);
    p.range = 1 - .55 * p.zoom;
    const released = !p.active && hand.group.visible
      ? s.parts.filter(a => a.mode === 1).map(a => [a, a.x, a.y, a.z]) : [];
    hand.update(s, p, view.camera, view.yaw, p.active);
    if (p.active || s.awake || s.soil.wet || grains.fx.length) advance(dt);
    hand.finish(s,p,dt,p.active);
    s.traces.update(s,p,dt);
    runoff.update(s,p,dt,washTrail);
    updateStatus();
    if (s.percent < lastScore) regressions++;
    lastScore = s.percent;
    if (!Number.isFinite(s.left + s.mass + s.percent) || !s.mass) invalid++;
    for (const [a, x, y, z] of released) {
      if (a.mode === 1) worstReleaseJump = Math.max(worstReleaseJump, Math.hypot(a.x-x, a.y-y, a.z-z));
    }
    if (p.tool === 'air') for (const a of deep) if (a.y >= 22) lifted.add(a);
    for (const a of s.parts) {
      if (a.mode !== 1 || a.t < .2 || a.t > .84 || inside.has(a)) continue;
      const following = p.tool === 'vacuum' && hand.group.visible;
      const tip = following ? hand.tip : a.anchor;
      const axis = following ? hand.axis : a.path;
      const offset = new T.Vector3(a.x, a.y, a.z).sub(tip);
      const along = offset.dot(axis);
      if (along > 4 * a.saved && along < 38 * a.saved &&
          offset.addScaledVector(axis, -along).length() < 5.4 * a.saved) inside.add(a);
    }
  }
  function run(n, move) {
    for (let j = 1; j <= n && !s.done; j++) {
      if (move) move(j / n);
      frame();
    }
  }
  function point(x, z, first = false) {
    const y = s.floorAt(x, z);
    const [sx, sy] = view.screen(x, y, z);
    if (sx < 0 || sy < 0 || sx >= innerWidth || sy >= innerHeight) return false;
    return aim(sx, sy, first);
  }
  function press(x, z) {
    if (!point(x, z, true)) throw new Error('No pointer hit on ' + id + ' at ' + [x, z]);
    p.active = true;
    p.stroke=(p.stroke||0)+1;
    advance(.012);
  }
  function sweep(name) {
    choose(tools.indexOf(name));
    const rows = Math.ceil(s.depth / (name==='jet'?10:name==='brush'?17:34)), gap = s.depth / rows;
    const z0 = (gap - s.depth) / 2, w = s.width / 2 - 5;
    press(-w, z0);
    for (let row = 0; row < rows && !s.done; row++) {
      const edge = row % 2 ? -w : w, z = z0 + gap * row;
      run(87, t => point(edge * (2*t-1), z));
      if (row + 1 < rows) run(9, t => point(edge, z + gap*t));
    }
    stop();
    run(31);
    path.push({tool: name, percent: s.percent});
  }

  try {
    for (const name of ['air', 'vacuum', 'spray', 'brush', 'jet', 'cloth']) if (!s.done) sweep(name);
    if (!s.done) run(180);
    // Follow the real end-of-level hints. Never change the residue or score.
    while (!s.done && guide && prompts < 24) {
      const {x, z, hint: text} = guide;
      const tool = guide.rinse?'spray':text.includes('吸') ? 'vacuum' : text.includes('水枪')?'jet':text.includes('刷') ? 'brush' : 'air';
      choose(tools.indexOf(tool));
      press(x,z);
      const amplitude = tool === 'brush' ? 9 : 1;
      run(35, t => point(clamp(x + amplitude*Math.sin(t * Math.PI*2), -s.width/2+1, s.width/2-1), z));
      stop();
      run(9);
      prompts++;
    }
    for (const a of s.parts) if (!Number.isFinite(a.x+a.y+a.z+a.vx+a.vy+a.vz)) invalid++;
    return {
      id, path, prompts, percent: s.percent, done: s.done,
      seconds: +(p.time-startTime).toFixed(2), particles: s.parts.length,
      deepCount: deep.length, lifted: lifted.size, entered: entered.size, insideTube: inside.size,
      worstReleaseJump: +worstReleaseJump.toFixed(2), invalid, regressions
    };
  } finally {
    grains.capture = originalCapture;
    stop();
  }
};
