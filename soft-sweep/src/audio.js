// SoftSweep 3D — offline foley, moving sources and surface-dependent contacts.
(() => {
  const unit = x => Math.max(0, Math.min(1, x || 0));
  const rand = (min, max) => min + Math.random() * (max - min);
  const tau = 2 * Math.PI;
  const side = p => Math.max(-.97, Math.min(.97, p || 0));
  // Brightness, impact transfer and resonance scale of the exposed material.
  const surfaces = {
    screen: {tone:.73,strike:.51,pitch:1.23,tap:'lint'},
    glass: {tone:1,strike:.89,pitch:1.3,tap:'stone'},
    hood: {tone:.95,strike:.8,pitch:1.17,tap:'grain'},
    stove: {tone:.9,strike:1.02,pitch:.91,tap:'stone'},
    subway: {tone:.97,strike:.93,pitch:1.18,tap:'stone'},
    brick: {tone:.67,strike:.69,pitch:.7,tap:'grain'},
    stucco: {tone:.7,strike:.63,pitch:.89,tap:'grain'},
    stone: {tone:.91,strike:1,pitch:.9,tap:'stone'},
    keyboard: {tone:.96, strike:1,    pitch:1.00, tap:'grain'},
    tile:     {tone:1,   strike:1.08, pitch:1.15, tap:'stone'},
    wood:     {tone:.76, strike:.88,  pitch:.82,  tap:'wood'},
    leather:  {tone:.61, strike:.61,  pitch:.69,  tap:'wood'},
    rug:      {tone:.63, strike:.48,  pitch:.81,  tap:'lint'},
    blanket:  {tone:.51, strike:.39,  pitch:.62,  tap:'lint'}
  };
  const limits = {bounce:[28,3], suck:[42,4], splash:[21,3]};

  // A few reflected paths from a small furnished room. Their amplitudes remain
  // independent from the direct signal so approaching the object feels drier.
  function reflections(ctx, bus, output) {
    const length = Math.ceil(ctx.sampleRate * .152);
    const ir = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const x = ir.getChannelData(ch);
      let noise = 0;
      for (let i = 0; i < length; i++) {
        const t = i / ctx.sampleRate;
        noise += .31 * (rand(-1, 1) - noise);
        x[i] = t < .011 ? 0 : noise * Math.exp(-29*t) * .045;
      }
      for (const [t, gain] of [[.007,.54],[.012,-.30],[.019,.18],[.027,.13]]) {
        x[Math.round((t + rand(-.0017,.0017)) * ctx.sampleRate)] += gain;
      }
    }
    const conv = ctx.createConvolver(), send = ctx.createGain(), dark = ctx.createBiquadFilter();
    conv.normalize = false;
    conv.buffer = ir;
    send.gain.value = .11;
    dark.frequency.value = 4600;
    dark.Q.value = .2;
    bus.connect(send).connect(dark).connect(conv).connect(output);
    return send.gain;
  }

  // Preserve the recorded stereo field. A source off to one side reaches the
  // other ear fractionally later and loses a little high-frequency detail.
  function earPaths(ctx, source, output) {
    const split = ctx.createChannelSplitter(2), pair = ctx.createChannelMerger(2);
    source.connect(split);
    pair.connect(output);
    return [1, -1].map((sign, index) => {
      const path = ctx.createDelay(.003), shadow = ctx.createBiquadFilter();
      shadow.type = 'highshelf';
      shadow.frequency.value = 2850;
      shadow.gain.value = 0;
      split.connect(path,index);
      path.connect(shadow).connect(pair,0,index);
      return {sign, delay:path.delayTime, shade:shadow.gain};
    });
  }

  // The join runs through the middle of the recording, away from encoder padding.
  function makeLoop(ctx, source) {
    const trim = Math.round(source.sampleRate * .045);
    const cross = Math.round(source.sampleRate * .26);
    const length = source.length - cross - 2 * trim;
    if (length < cross) return source;
    const loop = ctx.createBuffer(source.numberOfChannels, length, source.sampleRate);
    for (let ch = 0; ch < loop.numberOfChannels; ++ch) {
      const input = source.getChannelData(ch).subarray(trim);
      const out = loop.getChannelData(ch);
      out.set(input.subarray(0, length));
      for (let i = 0; i < cross; ++i) {
        const angle = Math.PI * .5 * i / cross;
        out[i] = input[i] * Math.sin(angle) + input[length + i] * Math.cos(angle);
      }
    }
    return loop;
  }

  // Damp individual particles at different rates. Each strike has a soft body
  // resonance and a short, rough edge. Water rises in pitch as bubbles shrink.
  function impact(ctx, type) {
    const [tone, duration, chirp, grit] = {
      key:    [405,  .021, -.31, .55],
      grain:  [1760, .009, -.17, .67],
      lint:   [490,  .025, -.12, .88],
      tube:   [955,  .014, -.29, .46],
      stone:  [2130, .016, -.11, .54],
      wood:   [668,  .029, -.06, .71],
      hollow: [186,  .041, -.36, .22],
      fizz:   [1760, .014,  .55, .80],
      drop:   [1150, .021,  .76, .32],
      bubble: [590,  .062, 1.22, .08]
    }[type] || [1410,.012,-.21,.62];
    const frequency = tone * rand(.91,1.08), decay = duration * rand(.81,1.21);
    const count = Math.ceil(decay * 7 * ctx.sampleRate);
    const b = ctx.createBuffer(1, count, ctx.sampleRate);
    const a = b.getChannelData(0);
    let phase = 0, noise = 0;
    for (let i = 0; i < count; i++) {
      const t = i / ctx.sampleRate, u = t / decay;
      phase += tau * frequency * (1 + chirp * (1 - Math.exp(-u))) / ctx.sampleRate;
      noise += (Math.random() * 2 - 1 - noise) * (type === 'lint' ? .20 : .43);
      const body = Math.sin(phase) + .24 * Math.sin(phase * 2.37) * Math.exp(-u * 2);
      a[i] = Math.min(1, t * 1250) * Math.exp(-u) *
        (body * (1 - grit) + 2.3 * noise * grit * Math.exp(-u * .65));
    }
    return b;
  }

  // A bristle stroke has two paths: continuously sliding tips through the
  // tools fader, and actual landings, catches and releases through details.
  // Frequencies describe the substrate's broad body, friction and tip bands.
  // The last two numbers govern the contact density and resonance decay.
  const finish = (take, level, body, rub, tip, density, decay, feel) =>
    ({take,level,body,rub,tip,density,decay,feel});
  const brushSurfaces = {
    keyboard:finish('keys',   .66,280,1210,4060,1510,.023,'cap'),
    rug:     finish('textile',.45,260, 780,2240,1160,.009,'pile'),
    blanket: finish('textile',.438,163, 480,1490,3290,.007,'fleece'),
    wood:    finish('cloth',  .535,211, 614,1950, 930,.039,'wood'),
    tile:    finish('brush',  .47,606,1480,3220,3680,.030,'ceramic'),
    leather: finish('cloth',  .45,182, 864,1850,1830,.014,'hide'),
    screen:  finish('keys',   .36,344,1770,3280, 670,.020,'mesh'),
    glass:   finish('brush',  .35,405,1920,3480,6290,.044,'pane'),
    hood:    finish('keys',   .46,414,1360,2730,1070,.042,'metal'),
    stove:   finish('cloth',  .38,172, 967,2680, 742,.048,'metal'),
    subway:  finish('brush',  .46,510,1320,2860,2810,.034,'ceramic'),
    brick:   finish('textile',.41,329,1020,3250, 418,.016,'grit'),
    stucco:  finish('brush',  .53,466,1210,2570, 824,.011,'grit'),
    stone:   finish('cloth',  .43,375,1160,2890,4150,.026,'stone')
  };

  // A strip of randomly spaced surface asperities. Sparse granular contacts
  // excite masonry, closely spaced ones blend into a smooth glass glide.
  // Audio-rate sampling avoids frame-rate chatter on slow or very fast drags.
  function frictionStrip(ctx,m) {
    const sr=ctx.sampleRate,n=Math.ceil(sr*3.079);
    const buffer=ctx.createBuffer(1,n,sr),data=buffer.getChannelData(0);
    const rate=m.density/sr;
    let amplitude=.85,group=.8,pending=0,pulse=0;
    const corrugated=m.feel==='mesh'||m.feel==='metal';
    const snag=m.feel==='pile'||m.feel==='grit';
    for(let i=0;i<n;i++){
      if(i>=pending){
        pending=i+sr*(corrugated?rand(.009,.015):rand(.005,.043));
        group=rand(snag?.08:.34,1.28);
        if(corrugated)pulse=1;
      }
      amplitude+=.021*(group-amplitude);
      const grain=Math.random()<rate?rand(-1,1):0;
      const x=(grain/Math.sqrt(rate+.011)+rand(-.61,.61))*amplitude;
      data[i]=.367*Math.tanh(x*.37)*(corrugated?.67+.89*pulse:1);
      pulse*=.991;
    }
    return buffer;
  }

  // A soft initial contact followed by differently damped, inharmonic modes.
  // The three short bursts of a snag are staggered as the bundle lets go.
  function brushStrike(ctx,m,kind) {
    const sr=ctx.sampleRate,body=kind==='body',pluck=kind==='pluck';
    const cloth=m.feel==='fleece'||m.feel==='pile'||m.feel==='hide';
    const metal=m.feel==='metal'||m.feel==='mesh';
    const decay=m.decay*(body?1.22:pluck?.67:.91);
    const count=Math.ceil((.033+decay*6)*sr);
    const b=ctx.createBuffer(1,count,sr),wave=b.getChannelData(0);
    const jitter=rand(.92,1.08);
    const modes=[
      [m.body*jitter,body?.74:pluck?.16:.42,1],
      [m.rub*rand(.94,1.04),body?.24:pluck?.47:.39,metal?.68:.45],
      [m.tip*rand(.94,1.06),body?.056:.14,.24]
    ];
    const ring=cloth?.21:metal?.76:pluck?.54:.62;
    let fuzz=0,low=0;
    for(let j=0;j<(pluck?3:1);j++){
      const offset=j?Math.floor(j*rand(.004,.009)*sr):0;
      const strength=j?rand(.21,.53):1;
      const ms=body?.0028:.0013;
      for(let i=0;i<count-offset;i++){
        const t=i/sr,energy=t/decay;
        const contact=Math.min(1,t/ms)*strength;
        const noise=rand(-1,1);
        fuzz+=(cloth?.17:body?.27:.49)*(noise-fuzz);
        low+=.071*(noise-low);
        let sample=(cloth?2.22:1.35)*(fuzz+.62*low)*Math.exp(-energy*1.47);
        for(const [frequency,gain,damping] of modes){
          sample+=ring*gain*Math.exp(-energy/damping)*Math.sin(tau*t*frequency);
        }
        wave[offset+i]+=sample*contact;
      }
    }
    return b;
  }

  // Finite repair sounds. A damped tyre cavity, short steel resonances and
  // bands of air/rubber noise share the same, gently rounded attack.
  const tyreDurations = {grip:.164,strain:.152,pop:.293,leak:.322,plug:.188,press:.183,sealed:.221,
    spray:.189,bubble:.097,rock:.156,slice:.153,cut:.207,check:.216,pump:.261};
  const tyres = [
    {body:172, grit: .71, damping:.87, air:4320}, // road
    {body:127, grit:1.27, damping:1.2, air:3590}, // all terrain
    {body:206, grit: .92, damping:.68, air:5180}  // winter
  ];
  // The head excites the steel pliers, the shaft excites the rubber. Keep
  // these separate: even a loose steel pin can click sharply in the jaws.
  const fasteners={
    smooth:{steel:1040,decay:.013,body:1,   tap:.43},
    screw: {steel:1270,decay:.018,body:1.09,tap:.49},
    bolt:  {steel: 628,decay:.023,body:1.37,tap:.71},
    pin:   {steel:1890,decay:.011,body:.73, tap:.28},
    rust:  {steel: 760,decay:.008,body:1.13,tap:.48}
  };

  // Input geometry is in mm. Remember the previous contact, rather than
  // integrating speed: a pause or a second grip must not invent thread hits.
  function nailState(audio,e,type,index,t,strength) {
    const {kind}=e,model=fasteners[kind];
    const length=Math.max(1,+e.length||25),diameter=Math.max(.5,+e.diameter||3);
    const depth=Math.max(.01,+e.depth||length);
    const progress=unit(e.progress??(1-e.embed/depth));
    const embed=Number.isFinite(e.embed)?Math.max(0,e.embed):depth*(1-progress);
    const force=unit(e.force??strength),angle=+e.angle||0;
    const old=audio.nail;
    const prev=type!=='grip'&&old?.kind===kind&&old.index===index&&t-old.t<.24?old:null;
    const dt=prev?Math.min(.084,Math.max(.008,t-prev.t)):.053;
    const dx=prev?prev.embed-embed:0;
    const speed=Number.isFinite(e.speed)?Math.abs(e.speed):Math.abs(dx)/dt;
    const slip=unit(Math.sqrt((speed+.38*Math.abs(dx)/dt)/(speed+23)));
    const tilt=unit(Math.abs(Math.sin(angle))*1.7);
    const swing=prev?unit(Math.abs(angle-prev.angle)*5):0;
    const rock=type==='rock'?unit(.38+.45*tilt+.55*swing):.68*swing;
    const drop=prev?unit((prev.force-force)*2.4):0;
    const reach=unit(1-embed/length),hold=unit(embed/depth);
    const width=unit((diameter-1)/6);
    const rate=model.steel*(1.08-.21*width)*(.95+.21*hold-.08*reach)*rand(.97,1.03);
    const drag=(.61+.47*force+.23*tilt)*(.62+.38*hold);
    const moving=type==='rock'||type==='strain';
    const traction=kind==='bolt'?.86:kind==='rust'?.83:kind==='pin'?1.28:1.06;
    let gain=moving?(.93*slip+.46*rock)*drag*traction:.95+.11*force;
    if(moving&&speed<.07&&Math.abs(dx)<.003&&rock<.01)gain=0;
    if(type==='pop')gain*=.89+.23*slip;
    const pitch=Math.max(.45,+e.pitch||diameter*(kind==='bolt'?.28:.5));
    audio.nail=type==='pop'?null:{t,index,kind,embed,force,angle};
    return {kind,model,rate,width,pitch,progress,hold,tilt,reach,rock,length,
      embed,dx,dt,drop,force,slip,gain:Math.min(1.32,gain)};
  }

  // Locate ridges in shaft coordinates, measured from the buried tip.
  // Interpolate crossings between reports to preserve pitch at any frame rate.
  function ridgePass(n,start,end,step,play) {
    if(!n.dx)return;
    const a=(n.embed+n.dx-start)/step,b=(n.embed-start)/step;
    const count=Math.abs(Math.floor(a)-Math.floor(b));
    const weight=1/Math.sqrt(Math.max(1,count*.34));
    for(let i=0;i<Math.min(9,count);i++){
      const mark=a>b?Math.floor(a)-i:Math.floor(a)+1+i;
      if(mark>=0&&start+mark*step<=end)
        play(.002+n.dt*unit((mark-a)/(b-a)),weight*rand(.79,1.05));
    }
  }

  function nailContact(type,n,cavity,grit,damping,air,ring,burst,take) {
    const {kind,model,rate,hold,progress,rock,tilt,force,slip,width}=n;
    const bolt=kind==='bolt',screw=kind==='screw',pin=kind==='pin',rust=kind==='rust';
    const rubber=cavity*(1.11-.22*width-.11*force);
    const steel=(at,amp,detune=1)=>{
      const f=rate*detune;
      ring(at,f,amp,model.decay);
      ring(at+.0007,Math.min(3700,f*2.31),amp*.31,model.decay*.44);
    };
    if(type==='grip'){
      const jaw=.013+.023*width+rand(.001,.007);
      take('caps',0,.058,bolt?.61:pin?1.21:.90,model.tap,.006);
      burst(0,.018,530,4270,.39,.085,.77);
      steel(.001,pin?.17:.24);
      ring(.002,rubber*1.76,.25*model.body,.021*damping,.17);
      burst(jaw,.026,240,2860,.34+.21*width,.08);
      steel(jaw,.14+width*.08,.81);
      ring(jaw,rubber,.31*model.body,.021*damping,.14);
      if(screw||bolt)take('keys',jaw,.069,bolt?.38:.71,.51);
      if(bolt){
        ring(jaw+.027,cavity*.91,.32,.032*damping,.21);
        steel(jaw+.026,.19,.69);
        take('caps',jaw+.023,.077,.55,.59,.185);
      }
      if(screw)steel(jaw+.009,.097,1.22);
      if(pin)steel(.037,.114,.69);
      if(rust){
        take('tube',.008,.105,.42,.82);
        for(let j=0;j<4;j++)burst(rand(.012,.074),.017,400,2660,.43,.11);
      }
      return;
    }
    if(type==='pop'){
      // Unloading the tread, a short breath at the orifice, then the
      // exposed shaft settling against the pliers, in that order.
      const landing=.016+width*.027+rand(0,.008);
      burst(0,.032,130,3140,.37+.19*force,.08);
      ring(.001,rubber,.49*model.body,.033*damping,pin?.29:.44);
      ring(.003,rubber*2.22,.21*model.body,.014,.29);
      take('caps',.005,.084,bolt?.42:pin?.97:.61,model.tap*1.33,.184);
      burst(.006,.154+.08*width,535,air,.18+.18*width+.08*slip,.067,.88);
      steel(landing,pin?.137:.12+.09*width);
      if(pin){
        burst(.013,.063,1130,3540,.24);
        steel(landing+.022,.105,.71);
      }
      if(kind==='smooth'){
        ring(.002,rubber*2.12,.28,.019,-.33);
        burst(.029,.074,390,2070,.36,.18);
      }
      if(screw||bolt){
        take('keys',.013,.066,bolt?.38:.68,.48);
        steel(landing+.023,.129,bolt?.63:1.18);
      }
      if(bolt){
        ring(landing+.013,cavity*1.19,.41,.032*damping,.17);
        take('caps',landing,.068,.66,.49,.008);
      }
      if(rust){
        take('tube',.012,.147,.43,.63);
        for(let i=0;i<6;i++)burst(rand(.009,.118),.014,440,3210,rand(.22,.49));
      }
      return;
    }

    // A short overlapping strip, rebuilt from the actual change in travel.
    // The grain is finite, including when the pointer goes away mid-pull.
    const span=Math.min(.142,.069+n.dt*.89);
    const drag=.73+.33*hold+.23*tilt;
    const squeeze=.84+.34*force;
    burst(0,span,94,bolt?810:pin?1850:1180,.39*grit*drag,.25,.58);
    if(rock>.03){
      ring(.003,rubber,.26*rock*model.body,.024*damping,.21);
      take('squeegee',.003,span,.31+.13*slip,.57*rock);
      burst(.019,.048,170,1430,.34*rock,.23);
    }
    if(screw||bolt){
      take('cloth',0,span,(bolt?.22:.31)+.18*slip,.54*squeeze);
      if(bolt){
        ring(.006,rubber*1.26,.18*squeeze,.024*damping,.23);
        take('textile',.008,span,.30,.45);
      }
      // These are the threaded section and tip lengths in fasteners.js.
      const start=(bolt?.45:4.6)*.58+n.pitch*.45;
      ridgePass(n,start,n.length-(bolt?.73:3.42),n.pitch,(t,k)=>{
        const weight=squeeze*k;
        burst(t,bolt?.027:.015,bolt?190:660,bolt?1790:3380,.61*weight,.084,.83);
        ring(t,rubber*(bolt?1.71:3.47),.28*weight,.011*damping,-.22);
        steel(t+.002,(bolt?.22:.16)*weight,rand(.93,1.06));
        take('keys',t,.026,bolt?.33:.57,.52*weight);
      });
    }else if(rust){
      // Oxide flakes release in irregular groups, especially when the
      // pliers suddenly unload. The dry crackle sits over a dull scrape.
      take('tube',0,span,.29+.19*slip,.69*drag);
      take('textile',.002,span,.32+.14*slip,.57*squeeze);
      const count=Math.min(11,1+Math.floor(Math.abs(n.dx)*2.4+n.drop*5+rock*3));
      for(let i=0;i<count;i++){
        const t=rand(.002,.011+n.dt);
        const k=rand(.36,.95)*(.89+n.drop*.26);
        burst(t,rand(.009,.024),380,rand(1600,3920),k,.11,.81);
        ring(t,rubber*rand(2.1,4.7),.27*k,.008,-.19);
      }
    }else if(pin){
      take('keys',.002,span,.42+.16*slip,.41);
      burst(.002,span,760,2820,.23+.10*tilt,.37,.53);
      // A short band of fine knurling immediately below the head.
      const step=5.6/12,first=n.length-6.48+.14;
      ridgePass(n,first,first+step*11.1,step,(t,k)=>{
        burst(t,.012,680,3180,.46*k,.08,.78);
        ring(t,rate*.65,.21*k,.006,-.19);
        steel(t,.122*k,1.06);
      });
      if(tilt+rock>.22){
        ring(rand(.004,.028),rate*.64,.105*squeeze,.013,-.26);
        burst(.018,.027,670,2930,.42,.24);
      }
    }else{
      // Polished smooth shafts slide with very little metallic rattle.
      take('squeegee',0,span,.22+.16*slip,.47*drag);
      take('cloth',.002,span,.21+.12*slip,.82);
      burst(.001,span,210,710+slip*375,.36,.27,.48);
      ring(rand(.003,.032),rubber*(1.96+.51*progress),.17*squeeze,.018,-.22);
      if(progress>.7)ring(.015,rubber*(2.1+n.reach),.16*slip,.015,-.28);
    }
  }

  function tyreSound(c,type,variant,clips,nail) {
    const sr=c.sampleRate,duration=tyreDurations[type],n=Math.ceil(sr*duration);
    const out=c.createBuffer(1,n,sr),data=out.getChannelData(0);
    const {body,grit,damping,air}=tyres[variant];
    const cavity=body*rand(.94,1.04);
    function ring(at,hz,amp,decay,bend=0) {
      let phase=0,env=1;
      const loss=Math.exp(-1/(sr*decay)),omega=tau*hz/sr;
      const rise=1/(sr*(hz<400?.0029:.0011));
      for(let j=Math.round(at*sr),i=0;j<n&&env>.002;j++,i++){
        phase+=omega*(1+bend*env);
        data[j]+=Math.sin(phase)*env*amp*Math.min(1,rise*i);
        env*=loss;
      }
    }
    // The difference of two low-pass filters removes DC and limits the
    // top end of each burst. The air jet overlaps at equal power.
    function burst(at,len,lo,hi,amp,attack=.16,release=.67) {
      const lp=1-Math.exp(-tau*hi/sr),hp=1-Math.exp(-tau*lo/sr);
      const count=Math.ceil(len*sr);
      let upper=0,lower=0;
      for(let j=Math.round(at*sr),i=0;i<count&&j<n;j++,i++){
        const noise=rand(-1,1),u=i/count;
        upper+=lp*(noise-upper);
        lower+=hp*(noise-lower);
        const env=Math.min(1,u/attack,(1-u)/release);
        data[j]+=amp*(upper-lower)*(type==='leak'?Math.sin(env*tau*.25):env);
      }
    }
    // Fold short, slowed fragments of local foley into each cached grain.
    // A change of playback speed alters the contact texture independently
    // from the tyre cavity and the much brighter steel overtones.
    function take(id,at,len,rate,gain,offset) {
      const clip=clips[id];
      if(!clip)return;
      const x=clip.getChannelData(0),start=Math.round(at*sr),count=Math.round(len*sr);
      const source=(offset??rand(0,Math.max(0,clip.duration-len*rate-.003)))*sr;
      for(let i=0;i<count&&i+start<n;i++){
        const p=source+i*rate,j=Math.floor(p),f=p-j;
        if(j+1>=x.length)break;
        const u=i/count,window=Math.min(1,u*(type==='strain'||type==='press'||(nail&&type==='rock')?3.4:13),(1-u)*2.7);
        data[start+i]+=window*gain*(x[j]*(1-f)+x[j+1]*f);
      }
    }
    if(nail){
      nailContact(type,nail,cavity,grit,damping,air,ring,burst,take);
    }else if(type==='grip'){
      take('caps',0,.058,.93,.53,.006);
      take('keys',.015,.076,.73,.34);
      burst(0,.029,520,5080,.44,.07);
      ring(.001,908,.26,.014);
      ring(.001,2390,.11,.009);
      ring(.004,cavity*1.78,.37,.021*damping,.19);
      const jaw=rand(.023,.036);
      burst(jaw,.027,350,3320,.48,.093);
      ring(jaw,1320,.17,.021);
      ring(jaw,cavity,.31,.022*damping,.11);
    }else if(type==='leak'){
      burst(0,duration,870,air,.19,.476,.476);
      burst(0,duration,271,1470,.13,.476,.476);
    }else if(type==='spray'){
      take('spray',0,.186,rand(.78,.97),.74);
      take('scrub',.015,.161,.76,.48);
      burst(0,.144,580,4520,.28,.21,.62);
      burst(.019,.126,225,1650,.26,.32,.56);
      for(let j=0;j<4;j++){
        const t=rand(.027,.142);
        burst(t,.008,760,3170,.21);
        ring(t,rand(1110,2130),.062,.004,-.39);
      }
    }else if(type==='bubble'){
      // A collapsing film lets go in two or three tiny, rising pulses.
      const pitch=rand(780,1560);
      const after=rand(.011,.035);
      ring(.001,pitch,.22,.011,-.41);
      burst(0,.026,740,2860,.29,.12,.85);
      ring(after,pitch*1.34,.103,.006,-.49);
      burst(after,.017,370,3110,.17);
      take('scrub',0,.061,.73,.29);
    }else if(type==='rock'){
      // Loading one edge of the jaws gives a dull flex followed by a slip.
      take('squeegee',0,.137,rand(.28,.42),.56);
      take('cloth',.012,.114,.39,.48);
      ring(.002,cavity,.29,.021*damping,.19);
      burst(.009,.076,160,1130,.53*grit,.35,.48);
      const turn=rand(.026,.068);
      ring(turn,cavity*2.06,.17,.013,-.23);
      burst(turn,.033,240,2980,.32);
      ring(turn+.011,1280,.042,.006);
    }else if(type==='slice'){
      take('keys',.009,.116,.41,.57);
      take('textile',0,.131,rand(.45,.68),.52);
      burst(0,.143,660,3610,.27,.38,.53);
      for(let t=.008;t<.113;t+=rand(.009,.023)){
        // Individual fibres peel away just behind the blade.
        burst(t,.011,740,4220,rand(.09,.36));
        ring(t,cavity*rand(2.9,4.6),rand(.033,.103),.005,-.16);
      }
    }else if(type==='cut'){
      take('keys',0,.071,.82,.62);
      burst(.003,.039,370,4750,.59,.115,.75);
      ring(.006,1700,.11,.013);
      ring(.007,cavity*2.34,.24,.022,.26);
      take('caps',.022,.049,.87,.57,.007);
      ring(.024,938,.18,.014,.06);
      burst(.021,.023,420,3330,.46);
      const land=rand(.076,.126);
      ring(land,cavity,.22,.021*damping,.21);
      take('textile',land,.062,.5,.37);
    }else if(type==='check'){
      // A padded pressure gauge catch returning to its seat.
      burst(.002,.076,490,2350,.19,.18,.74);
      take('caps',.012,.051,.78,.45,.187);
      ring(.009,cavity*1.48,.19,.029,.11);
      ring(.013,716,.135,.017);
      ring(.059,1160,.133,.026,-.018);
      ring(.058,1805,.047,.011);
      burst(.056,.032,450,2680,.32);
      ring(.062,cavity,.23,.025,.11);
    }else if(type==='pump'){
      // One compression stroke, a quick expulsion and a soft return valve.
      ring(.003,cavity*.89,.27,.037,.32);
      take('air',.006,.225,.72,.47);
      burst(.008,.213,140,1420,.54,.33,.57);
      burst(.014,.171,670,3320,.21,.23,.77);
      take('squeegee',.027,.183,.39,.39);
      const valve=rand(.156,.187);
      ring(valve,cavity*1.32,.19,.021,.19);
      ring(valve,880,.061,.009);
      burst(valve,.026,150,2290,.33);
    }else if(type==='strain'||type==='press'||type==='plug'){
      // Rubber alternately grips and slips on the nail or the repair cord.
      const pull=type==='strain',insert=type==='plug';
      take(pull?'cloth':'squeegee',.002,duration*.97,rand(.32,.53),pull?.79:.53);
      if(pull)take('keys',.018,.082,.34,.25);
      burst(0,duration,92,pull?1070:710,.39*grit,.27,.58);
      burst(.008,duration*.89,480,pull?2650:1820,pull?.10:.065,.23,.48);
      for(let t=rand(.004,.023);t<duration*.77;t+=rand(.007,.029)/grit){
        const k=rand(.28,.81)*(1-t/duration);
        const hz=cavity*rand(1.18,1.67)*(pull?1.76:1);
        ring(t,hz,k*.46,.009*damping,pull?-.23:.16);
        burst(t,.021,220,2010,k*.43);
      }
      if(insert){
        take('textile',.034,.122,.31,.71);
        ring(.008,cavity*1.13,.35,.029*damping,.35);
        burst(.062,.086,180,1280,.71,.46);
        ring(.105,cavity*1.55,.27,.021*damping,-.18);
      }else if(!pull)ring(rand(.012,.042),cavity,rand(.073,.153),.019*damping,.28);
    }else{
      const pop=type==='pop';
      burst(0,.039,110,3390,pop?.57:.43,.10);
      take('caps',.003,.093,pop?.55:.41,pop?.87:.68,.184);
      ring(0,cavity,pop?.47:.33,.032*damping,pop?.37:.19);
      ring(.003,cavity*2.19,.29,.017*damping,.33);
      if(pop){
        burst(.007,.224,590,air,.32,.068,.86);
        take('keys',.028,.072,.68,.35);
        ring(.031,1270,.13,.019);
        burst(.029,.031,820,4960,.25);
      }else{
        // A final muted seat against the tread as the air dies away.
        burst(.003,.084,490,air*.66,.19,.07,.91);
        burst(.046,.072,148,920,.58,.31);
        take('textile',.031,.128,.31,.58);
        ring(.059,cavity*.82,.19,.021*damping,.17);
      }
    }
    const fade=sr*.009;
    for(let i=0;i<n;i++)data[i]=Math.tanh(data[i])*Math.min(1,(n-1-i)/fade);
    return out;
  }

  // A full revolution of tread loading. This low-rate control signal goes
  // to a gain parameter, so slowing the wheel spaces out the blocks without
  // stretching the rubber noise into the subsonic range.
  function treadEnvelope(c,index) {
    const n=16384,buffer=c.createBuffer(2,n,c.sampleRate);
    const x=buffer.getChannelData(0),wall=buffer.getChannelData(1);
    const count=[52,34,44][index]; // tyre-model.js
    const weight=Array.from({length:count},()=>rand(.62,1.21));
    const shoulder=Array.from({length:count},()=>rand(.39,.61));
    const lug=u=>u*u*Math.exp(2-2*u);
    for(let i=0;i<n;i++){
      const pos=count*i/n,k=Math.floor(pos),u=pos-k;
      const first=lug(u*(index===1?10:7)),next=lug(((u+shoulder[k])%1)*8);
      const contact=index===2?.22*lug((3*u%1)*6):0;
      x[i]=.49+weight[k]*((index===1?1.17:.59)*first+.32*next+contact);
      // A soft sidewall folds and recovers over a much broader contact
      // patch than one tread block. Both contours share the wheel angle.
      const turn=i/n;
      wall[i]=.52+1.23*lug(turn*19)+.74*lug(((turn+.61)%1)*14);
    }
    return buffer;
  }

  // Bursts of turbulence are faster and finer than the control frame rate.
  // The raw jet is filtered independently of the lower pressure noise.
  function airJet(c) {
    const sr=c.sampleRate,n=Math.round(sr*3.897);
    const buffer=c.createBuffer(1,n,sr),x=buffer.getChannelData(0);
    let air=1,target=1,next=0,fleck=0;
    for(let i=0;i<n;i++){
      if(i>=next){target=rand(.58,1.31);next=i+sr*rand(.005,.032)}
      if(Math.random()<151/sr)fleck=rand(.05,.43);
      air+=(target-air)*190/sr;
      fleck*=1-425/sr;
      x[i]=rand(-1,1)*(air+fleck);
    }
    return buffer;
  }

  class TyreBed {
    constructor(audio,index) {
      const c=audio.ctx;
      this.index=index;
      this.audio=audio;
      this.sources=[];
      this.layers={};
      this.params=new Map();
      const loop=buffer=>{
        const src=c.createBufferSource();
        src.buffer=buffer;
        src.loop=true;
        this.sources.push(src);
        return src;
      };
      const band=(source,frequency,Q,destination)=>{
        const bp=c.createBiquadFilter(),gain=c.createGain();
        bp.type='bandpass';
        bp.frequency.value=frequency;
        bp.Q.value=Q;
        gain.gain.value=0;
        source.connect(bp).connect(gain).connect(destination);
        return {freq:bp.frequency,gain:gain.gain};
      };
      this.filter=c.createBiquadFilter();
      this.filter.Q.value=.13;
      // Downmix the local stereo takes before positioning the valve. A
      // stereo panner otherwise boosts the far edge by up to 6 dB.
      this.filter.channelCountMode='explicit';
      this.filter.channelCount=1;
      this.air=c.createGain();
      this.air.gain.value=0;
      this.pan=c.createStereoPanner();
      this.filter.connect(this.air).connect(this.pan);
      this.output=c.createGain();
      this.output.connect(audio.buses.tools);
      this.ears=earPaths(c,this.pan,this.output);
      this.jet=loop(audio.contacts.jet ||= airJet(c));
      this.hiss=band(this.jet,2700,1.06,this.filter);
      this.vent=band(loop(audio.noise),870,.83,this.filter);
      this.film=band(this.jet,1420,2.2,this.filter);

      this.roll=c.createGain();
      this.roll.gain.value=0;
      this.centre=c.createStereoPanner();
      this.muffle=c.createBiquadFilter();
      this.muffle.Q.value=.15;
      this.roll.connect(this.muffle).connect(this.centre).connect(this.output);
      const tread=c.createGain(),rubber=loop(audio.noise);
      tread.channelCountMode='explicit';
      tread.channelCount=1;
      tread.gain.value=0;
      this.wheel=loop(audio.contacts['tread:'+index] ||= treadEnvelope(c,index));
      const footprint=c.createChannelSplitter(2),sidewall=c.createGain();
      sidewall.gain.value=0;
      this.wheel.connect(footprint);
      footprint.connect(tread.gain,0);
      footprint.connect(sidewall.gain,1);
      sidewall.connect(this.roll);
      this.flex=band(rubber,138,.91,sidewall);
      tread.connect(this.roll);
      this.patch={filter:tread,layers:this.layers};
      this.hub=band(rubber,164,1.52,tread);
      this.grip=band(rubber,640,.83,tread);
      for(const s of this.sources)s.start(0,Math.random()*s.buffer.duration);
    }

    drive(pressure,flow,pan,omega,wet) {
      const a=this.audio,t=a.ctx.currentTime;
      const tyre=tyres[this.index],p=Math.sqrt(pressure),open=1-Math.exp(-flow*1.54);
      const speed=Math.sqrt(omega/(omega+2.2));
      const jet=p*Math.sqrt(.78*open+.062*flow)*(1-.40*wet);
      const brightness=tyre.air/4320*(.57+.48*p)*(1.15-.21*open);
      const set=(param,value,lag=.04)=>{
        if(this.params.get(param)===value)return;
        if(!this.ready&&param!==this.air.gain&&param!==this.roll.gain)param.value=value;
        else param.setTargetAtTime(value,t,lag);
        this.params.set(param,value);
      };
      set(this.air.gain,jet,jet>.01?.029:.017);
      set(this.pan.pan,pan*.78,.036);
      for(const ear of this.ears){
        const off=Math.max(0,ear.sign*pan);
        set(ear.delay,.00043*off);
        set(ear.shade,-off*5.6);
      }
      set(this.filter.frequency,(4270+2190*p)*(1-.50*wet),.052);
      set(this.jet.playbackRate,.63+.41*p+.13*open-.21*wet,.078);
      set(this.hiss.freq,2960*brightness*(1-.33*wet));
      set(this.hiss.gain,(.106+.032*p)*(1-.65*wet));
      set(this.vent.freq,565+480*p-178*open-140*wet);
      set(this.vent.gain,.092+.08*open+.011*wet);
      set(this.film.freq,1240*brightness+330*wet);
      set(this.film.gain,wet*(.085+.092*open));
      if(jet>0){
        a.texture(this,'scrub',wet*.17,.53+.28*p+.035*open);
        a.texture(this,'spray',.067*(1-.69*wet),.64+.27*p);
      }

      // Angular speed controls the block cadence. Tyre pressure changes
      // the sidewall thrum. A damp tread loses its sharper leading edge.
      set(this.wheel.playbackRate,this.wheel.buffer.duration*omega/tau,.019);
      set(this.centre.pan,pan*.2);
      const flat=unit((.60-pressure)/.46);
      const sag=flat*flat*(3-2*flat);
      set(this.muffle.frequency,(930+1050*speed+(this.index===2?320:0))*(1-.61*sag));
      set(this.flex.freq,tyre.body*(.65+.24*speed-.14*sag));
      set(this.flex.gain,.69*sag);
      set(this.hub.freq,tyre.body*(.59+.31*p+.23*speed));
      set(this.hub.gain,.46+.16*(1-p)+.09*tyre.grit);
      set(this.grip.freq,tyre.body*2.5+speed*(this.index===2?820:425));
      set(this.grip.gain,(.108+.083*tyre.grit)*(1-.39*wet)*(1-.59*sag));
      if(speed>0)a.texture(this.patch,'textile',(.17+.08*tyre.grit)*(1-.47*sag),.38+.39*speed-.11*sag);
      set(this.roll.gain,speed*(.92+.31*speed),speed>.01?.023:.032);
      this.ready=true;
      // If the page stops sending frames, fade before retiring the sources.
      const tracks=Object.keys(this.layers).length;
      if(!this.until||this.until<t+.65||this.tracks!==tracks){
        this.tracks=tracks;
        this.until=t+1;
        this.output.gain.cancelScheduledValues(t);
        this.output.gain.setTargetAtTime(1,t,.025);
        this.output.gain.setTargetAtTime(0,t+.61,.045);
        this.retire(this.until);
      }
    }

    retire(time) {
      for(const src of this.sources)src.stop(time);
      for(const {src} of Object.values(this.layers))src.stop(time);
    }

    stop() {
      const t=this.audio.ctx.currentTime;
      if(t>=this.until)return;
      this.output.gain.cancelScheduledValues(t);
      this.output.gain.setTargetAtTime(0,t,.009);
      this.retire(t+.058);
    }
  }

  class BrushVoice {
    constructor(audio,surface,pan) {
      const c=audio.ctx;
      this.audio=audio;this.surface=surface;this.tool='brush';
      const m=this.material=brushSurfaces[surface]||brushSurfaces.keyboard;
      this.soft=['pile','fleece','hide'].includes(m.feel);
      this.hard=['pane','ceramic','stone'].includes(m.feel);
      this.layers={};
      this.pan=c.createStereoPanner();this.pan.pan.value=pan;
      this.filter=c.createBiquadFilter();this.filter.Q.value=.23;
      this.level=c.createGain();this.level.gain.value=0;
      this.filter.connect(this.level).connect(this.pan);
      this.ears=earPaths(c,this.pan,audio.buses.tools);
      this.track=c.createBufferSource();
      this.track.buffer=audio.contacts['strip:'+surface] ||= frictionStrip(c,m);
      this.track.loop=true;
      this.bands=[m.body,m.rub,m.tip].map((f,i)=>{
        const node=c.createBiquadFilter(),mix=c.createGain();
        node.type='bandpass';node.frequency.value=f;
        node.Q.value=i===0?(this.soft?.72:1.64):i===1?.89:.64;
        mix.gain.value=0;
        this.track.connect(node).connect(mix).connect(this.filter);
        return {filter:node,level:mix.gain};
      });
      this.track.start(0,rand(0,2.96));
      this.prev=null;this.latched=false;
      this.lastBody=this.lastEdge=this.lastSnap=this.lastFoam=-1;
      this.lastTurn=-1;
      this.springs=0;this.overlap=0;
    }

    strike(kind,amplitude,pan,wet,delay=0) {
      const audio=this.audio;
      if(!audio.volume||!audio.balance.details||amplitude<.008)return;
      const key='strike:'+this.surface+':'+kind+':'+Math.floor(Math.random()*3);
      const buffer=audio.contacts[key] ||= brushStrike(audio.ctx,this.material,kind);
      audio.detail(buffer,amplitude*(1-.47*wet),pan,rand(.92,1.05)*(1-.15*wet),delay);
    }

    snap(force,pan,wet,delay=0) {
      const m=this.material,a=this.audio;
      this.strike('pluck',force*(this.soft?.081:.133),pan,wet,delay);
      if(m.feel==='cap'){
        // The rebound from a switch is distinct from the lower case impact.
        a.grain('caps',.197*force*(1-.33*wet),pan,.97,.049,delay+.008);
      }else if(this.soft){
        a.grain('textile',.23*force,pan,.79,.094,delay+.005);
      }else if(m.feel==='mesh'||m.feel==='metal'){
        this.strike('pluck',.047*force,pan*.83,wet,delay+.014);
      }
    }

    drive({x,y,t,pan,speed,load,proximity,wet,brush}) {
      const m=this.material,a=this.audio,last=this.prev;
      const dt=last?Math.min(.1,Math.max(0,t-last.t)):1/60;
      const b=brush||{};
      const contact=unit(b.contact??load);
      const bend=unit(b.bend??load),release=unit(b.release);
      const edge=unit(b.edge),body=unit(b.body);
      const slip=unit(b.slip??speed),drag=unit(b.drag??bend);
      // Normal pressure changes the contact patch. Light strokes mostly
      // move the tips, heavy strokes couple the ferrule to the surface.
      const pressure=unit(b.force??.5);
      const feather=unit(1-2*pressure),heavy=unit(2*pressure-1);
      const weight=1-.52*feather+.12*heavy,collision=1-.71*feather+.25*heavy;
      const clump=unit(b.moist)*(.65+.21*pressure+.14*bend);
      const foam=unit(b.foam),damp=unit(wet+.58*foam+.84*clump*(1-wet));
      const touch=Math.pow(contact,.4),motion=Math.sqrt(slip);
      const force=unit(.53*contact+.24*bend+.32*unit(load));
      const close=.68+.51*proximity;
      const change=last?Math.max(0,bend-last.bend):bend;
      const unbend=last?Math.max(0,last.bend-bend):0;
      const dx=last?x-last.x:0,dy=last?y-last.y:0,d=Math.hypot(dx,dy);
      const ux=d>.00032?dx/d:last?.ux||0,uy=d>.00032?dy/d:last?.uy||0;
      const turn=last&&d>.00032?unit(-ux*last.ux-uy*last.uy):0;
      const recoil=unit(release+unbend*.72+turn*drag*.39);
      this.springs=Math.max(this.springs*Math.exp(-dt*26),recoil);
      const snag=unit(drag*(.53+.54*bend)+.39*this.springs);
      const movement=touch*motion;
      const target=(param,value,lag=.027)=>param.setTargetAtTime(value,t,lag);
      const energy=movement*(.73+.26*force+.17*drag)+touch*change*.24;
      target(this.level.gain,weight*energy*close*(.93+.08*y),energy>.085?.019:.031);
      target(this.pan.pan,pan,.028);
      for(const ear of this.ears){
        const off=Math.max(0,ear.sign*pan);
        target(ear.delay,.00043*off,.034);
        target(ear.shade,-off*(3.8+1.8*proximity),.038);
      }
      target(a.room,.201-.142*proximity,.11);
      // Moist clumps roll and stick together. They carry less high-frequency
      // hiss but excite the supporting surface and foamy film more strongly.
      const wool=this.soft,polished=this.hard;
      const metal=m.feel==='metal',rough=m.feel==='grit',cap=m.feel==='cap';
      const cutoff=(wool?m.tip*1.56:m.feel==='pane'?5570:polished?6510:metal?5820:6390)
        *(.68+.35*motion+.11*proximity)*(1-.39*damp-.118*snag)*(1+.09*feather-.096*heavy-.13*clump);
      target(this.filter.frequency,cutoff,.026);
      const rate=.58+.56*slip+.13*speed-.11*drag-.07*heavy-.055*clump;
      target(this.track.playbackRate,rate,.031);
      const [bass,rub,tips]=this.bands;
      const catchGain=snag*(wool?1.11:.72);
      const transfer=1-.69*feather+.79*heavy+.19*clump;
      target(bass.level,transfer*((wool?1.82:cap||metal?1.53:polished?.82:1.22)+catchGain+.33*damp));
      target(bass.filter.frequency,m.body*(1-.13*bend-.07*damp-.19*heavy+.11*feather),.034);
      target(rub.level,((rough?1.63:wool?1.16:.92)+.48*force+.28*snag)*(1-.41*feather+.14*heavy));
      target(rub.filter.frequency,m.rub*(.83+.26*motion-.128*drag+.095*this.springs-.14*heavy-.12*clump));
      target(rub.filter.Q,polished?1.56+1.7*damp+snag:metal?1.95:wool?.66:1.24);
      target(tips.level,(wool?.29:polished?.78:.65)*(.89+.32*this.springs)*(1-.61*damp)*(1-.36*clump-.25*heavy+.14*feather));
      target(tips.filter.frequency,m.tip*(.82+.22*motion+.12*this.springs));
      // Keep one continuous take per layer. Changing direction only moves
      // the fibres' resistance and speed, never restarts a sample.
      a.texture(this,m.take,m.level*(1-.61*damp)*(1+.19*snag),
        (wool?.63:cap?.78:.72)+.35*slip-.095*drag-.09*heavy+.09*feather);
      if(m.take!=='brush')a.texture(this,'brush',(wool?.11:.24)*(1-.67*damp),.76+.29*slip);
      a.texture(this,'scrub',(.72+.19*clump)*Math.sqrt(damp),.59+.36*motion+.08*foam-.10*clump);
      if(polished)a.texture(this,'squeegee',.34*damp,.68+.34*slip);
      if(m.feel==='wood')a.texture(this,'textile',.27,.65+.29*slip);
      if(wool&&m.take!=='cloth')a.texture(this,'cloth',.24*snag,.52+.32*motion);

      // Transients are driven by contact edges and stored elastic energy,
      // never by a repeating timer. Gates only suppress chatter.
      if(!this.latched&&contact>.052){
        this.latched=true;
        this.strike('body',close*collision*(.091+.076*force+.082*body),pan,damp);
        this.lastBody=t;
      }
      if(contact<.017)this.latched=false;
      const pressIn=last&&last.pressure<.74&&pressure>=.74&&contact>.10;
      if(t-this.lastBody>.058&&(pressIn||(body>.035&&body>(last?.body||0)*1.17))){
        this.strike('body',(.051+.185*Math.sqrt(pressIn?Math.max(.28,body):body))*close*collision,pan,damp);
        this.lastBody=t;
      }
      this.overlap+=dt*edge*movement;
      const rising=edge>(last?.edge||0)*1.28;
      if(edge>.024&&t-this.lastEdge>.044&&movement>.018&&(rising||this.overlap>.051)){
        this.overlap=0;
        this.lastEdge=t;
        const power=close*collision*Math.sqrt(edge)*(.57+.47*force)*(rising?1:.76);
        this.strike('edge',.177*power,pan,damp);
        if(cap)a.grain('caps',.41*power,pan,.79+.16*slip,.069,.004);
        if(m.feel==='wood'||metal)this.strike('body',(metal?.131:.169)*power,pan*.84,damp,.005);
        if(rough)a.grain('textile',.17*power,pan,.89,.046,.003);
      }
      if(recoil>.058&&t-this.lastSnap>.046&&recoil>(last?.recoil||0)*1.11&&(contact>.012||last?.contact>.018)){
        const flick=Math.sqrt(recoil)*close*collision*(.64+.45*bend);
        this.snap(flick,pan,damp,.002);
        if(clump>.13){
          a.grain('scrub',.31*clump*flick,pan,.69+.19*slip,.084,.006);
          a.tap('fizz',.084*clump*flick,pan,.79,.013);
        }
        this.lastSnap=t;
      }
      if(turn>.35&&movement>.028&&t-this.lastTurn>.094){
        const grip=close*collision*movement*(.34+.81*drag);
        if(wool||m.feel==='wood')this.strike('body',.155*grip,pan,damp,.012);
        if(wool)a.grain('textile',.31*grip,pan,.68,.118,.011);
        if(polished&&damp>.17)a.grain('scrub',.26*grip,pan,.71,.096,.007);
        this.lastTurn=t;
      }
      if(damp>.12&&movement>.05&&t>this.lastFoam){
        this.lastFoam=t+rand(.035,.114)/(.47+movement);
        const fizz=close*weight*movement*damp;
        a.tap('fizz',.047*fizz,pan,rand(.84,1.31));
        if(foam>.08)a.tap('bubble',.047*foam*movement*weight,pan,rand(.79,1.59),.011);
      }
      this.prev={t,x,y,ux,uy,bend,body,contact,pan,damp,edge,recoil,pressure,collision};
    }

    release() {
      const a=this.audio,v=this.prev,t=a.ctx.currentTime;
      if(v&&v.contact>.04&&t-this.lastSnap>.062&&!document.hidden&&a.volume)
        this.snap(v.collision*(.20+.39*v.bend)*Math.sqrt(v.contact),v.pan,v.damp);
      this.level.gain.setTargetAtTime(0,t,.022);
      this.track.stop(t+.18);
      for(const layer of Object.values(this.layers))layer.src.stop(t+.18);
    }
  }

  window.CleanAudio = class CleanAudio {
    constructor() {
      this.volume = .76;
      this.balance = {tools: .8, details: .8};
      this.clips = {};
      this.contacts = {};
      this.voice = null;
      this.nextDrop = this.nextGrain = 0;
      this.load = 0;
      this.prev = null;
      this.depth = .45;
      this.zoom = .35;
      this.wet = 0;
      this.lastParticle = -1;
      this.limits = {};
      this.nextPulse = 0;
      this.queued = 0;
    }

    unlock() {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      if (!this.ctx) {
        try { this.ctx = new Context({latencyHint: 'interactive'}); }
        catch { return; }
        const c = this.ctx;
        this.master = c.createGain();
        this.master.gain.value = this.volume;
        this.buses = {};
        for (const key of Object.keys(this.balance)) {
          const node = this.buses[key] = c.createGain();
          node.gain.value = this.balance[key] / .8;
          node.connect(this.master);
        }
        const guard = c.createDynamicsCompressor();
        guard.threshold.value = -14;
        guard.knee.value = 8;
        guard.ratio.value = 5;
        guard.attack.value = .002;
        guard.release.value = .11;
        // Leave room for overlapping impacts, including the compressor's makeup gain.
        const output = c.createGain();
        output.gain.value = .75;
        const clean = c.createBiquadFilter();
        clean.type = 'highpass';
        clean.frequency.value = 44;
        clean.Q.value = .2;
        this.master.connect(clean).connect(guard).connect(output).connect(c.destination);
        this.room = reflections(c, this.master, clean);
        this.noise = c.createBuffer(1, Math.floor(c.sampleRate * 2.87), c.sampleRate);
        const samples = this.noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        for (const [id, encoded] of Object.entries(window.SweepFoley || {})) {
          try {
            const bytes = Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0));
            c.decodeAudioData(bytes.buffer).then(b => {
              this.clips[id] = id === 'caps' ? b : makeLoop(c, b);
              if (this.voice?.tool === id && id !== 'brush') this.attachRecording(this.voice);
            }).catch(() => {}); // Turbulence and contact layers work independently.
          } catch { /* A missing or damaged take should never break input. */ }
        }
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) {this.tyreLoop();this.release();}
        });
        window.addEventListener('blur', () => {this.away=true;this.tyreLoop();this.release();});
        window.addEventListener('focus', () => {this.away=false;});
      }
      this.away=false;
      if (this.ctx.state !== 'running') return this.ctx.resume().catch(() => {});
    }

    setVolume(value) {
      this.volume = unit(value);
      if(!this.volume)this.tyreLoop();
      if (this.master) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, .013);
    }

    setMix(key, value) {
      if (key !== 'tools' && key !== 'details') return;
      this.balance[key] = unit(value);
      if(key==='tools'&&!this.balance.tools){this.tyreBed?.stop();this.tyreBed=null;}
      if (this.buses) this.buses[key].gain.setTargetAtTime(this.balance[key] / .8, this.ctx.currentTime, .018);
    }

    // Both individual resonances and short, windowed fragments of foley share
    // the details fader. No permanent audio nodes are kept for finished grains.
    detail(buffer, strength, pan, pitch, delay, offset = 0, length = 0) {
      if (!this.ctx || !this.volume || !this.balance.details || strength < .0001 ||
          this.queued >= 48 || !buffer || document.hidden) return;
      const c = this.ctx, src = c.createBufferSource(), g = c.createGain();
      const start = c.currentTime + delay;
      src.buffer = buffer;
      src.playbackRate.value = Math.max(.28,Math.min(2.6,pitch));
      const gain = Math.min(.35, strength * rand(.8,1.02));
      g.gain.value = gain;
      if (length) {
        g.gain.setValueAtTime(0, start);
        g.gain.linearRampToValueAtTime(gain, start + Math.min(length * .15,.004));
        g.gain.setValueAtTime(gain * .79, start + length * .43);
        g.gain.linearRampToValueAtTime(0, start + length);
      }
      const pos = c.createStereoPanner();
      pos.pan.value = side(pan + rand(-.044, .044));
      src.connect(g).connect(pos).connect(this.buses.details);
      this.queued++;
      src.onended = () => { this.queued--; };
      src.start(start, offset);
      if (length) src.stop(start + length + .002);
    }

    tap(type, strength, pan, pitch = 1, delay = 0) {
      if (!this.ctx || !this.volume || !this.balance.details) return;
      const key = type + (Math.random() * 4 | 0);
      const buffer = this.contacts[key] ||= impact(this.ctx, type);
      this.detail(buffer, strength, pan, pitch * rand(.94,1.08), delay);
    }

    grain(id, amplitude, pan, rate, seconds, delay = 0) {
      const b = this.clips[id];
      if (!b) return;
      const offset = id === 'caps' ? (Math.random() < .52 ? .007 : .187)
        : rand(0, Math.max(0, b.duration - rate * seconds - .004));
      this.detail(b, amplitude, pan, rate, delay, offset, seconds);
    }

    // Token buckets let several real collisions be heard in a single physics
    // frame without making the sound level depend on particle count or FPS.
    particle({type, surface, pan=0, power=.55, size=.4, zoom=this.zoom}) {
      if (!this.ctx || !this.volume || !this.balance.details || !limits[type] ||
          document.hidden || power < .025) return;
      const t = this.ctx.currentTime;
      this.lastParticle = t;
      const [rate, capacity] = limits[type];
      const gate = this.limits[type] ||= {t, available:capacity};
      gate.available = Math.min(capacity,gate.available + (t - gate.t) * rate);
      gate.t = t;
      if (gate.available < 1 || this.queued >= 40) return;
      gate.available--;
      zoom = unit(zoom); size = unit(size); pan = side(pan);
      const s = surfaces[surface] || surfaces.keyboard;
      const close = .83 + .36 * zoom - .16 * this.depth;
      const volume = (.34 + .66 * Math.sqrt(unit(power))) * close * (.66 + .46 * size);
      const pitch = rand(.91,1.09) * (1.38 - .66 * size);
      const delay = (.001 + rand(0,.004)) * (capacity - gate.available);
      if (type === 'suck') {
        // A hollow intake tick, an irregular scattering along the elbow,
        // then the smaller, slightly more distant hit inside the collector.
        this.tap('tube', .107 * volume, pan, pitch, delay);
        this.grain('tube', .19 * volume, pan * .88, pitch * .84, rand(.029,.084), delay+.008);
        if (size > .22 || Math.random() < .4) {
          this.tap('grain', .077 * volume, pan * .74, pitch * .82, delay+rand(.023,.058));
        }
        if (t >= this.nextPulse && (power > .47 || size > .57)) {
          this.nextPulse = t + rand(.082,.169);
          this.tap('hollow', .084 * volume, pan * .55, pitch, delay+.018);
        }
      } else if (type === 'splash') {
        this.tap('fizz', .072 * volume, pan, pitch * s.pitch, delay);
        if (size > .28) this.tap('drop', .062 * volume * s.strike, pan, pitch, delay+.013);
        this.grain('scrub', .067 * volume, pan, pitch * 1.12, .042, delay);
      } else {
        this.tap(s.tap, .139 * volume * s.strike, pan, pitch * s.pitch, delay);
        if (size > .51 && s.strike > .8) {
          this.tap(s.tap === 'stone' ? 'grain' : 'key', .048 * volume, pan, pitch, delay+.006);
        }
      }
    }

    attachRecording(v) {
      if (!this.clips[v.tool] || v.take) return;
      const c = this.ctx;
      v.take = c.createBufferSource();
      v.take.buffer = this.clips[v.tool];
      v.take.loop = true;
      v.take.playbackRate.value = v.startRate;
      const fade = c.createGain();
      fade.gain.value = 0;
      v.take.connect(fade).connect(v.filter);
      v.take.start(0, Math.random() * v.take.buffer.duration);
      fade.gain.setTargetAtTime(1, c.currentTime, .035);
    }

    texture(v, id, level, rate) {
      const c = this.ctx;
      if (!id || !this.clips[id]) return;
      if (!v.layers[id]) {
        if (level < .01) return;
        const src = c.createBufferSource(), mix = c.createGain();
        src.loop = true;
        src.buffer = this.clips[id];
        src.playbackRate.value = rate;
        mix.gain.value = 0;
        src.connect(mix).connect(v.filter);
        src.start(0,Math.random() * src.buffer.duration);
        v.layers[id] = {src,mix};
      }
      const {src,mix} = v.layers[id];
      mix.gain.setTargetAtTime(level,c.currentTime,.064);
      src.playbackRate.setTargetAtTime(rate,c.currentTime,.074);
    }

    start(tool, pan) {
      const c = this.ctx;
      const motor = tool === 'vacuum' || tool === 'air';
      const v = this.voice = {
        tool, motor, startRate: motor ? .66 : 1, pan: c.createStereoPanner(), layers:{},
        filter: c.createBiquadFilter(), level: c.createGain(),
        hiss: c.createBufferSource(), air: c.createBiquadFilter(), mix: c.createGain()
      };
      v.level.gain.value = v.mix.gain.value = 0;
      v.pan.pan.value = pan;
      v.filter.Q.value = .4;
      v.filter.connect(v.level).connect(v.pan);
      v.ears = earPaths(c, v.pan, this.buses.tools);
      v.air.type = 'bandpass';
      v.air.Q.value = tool === 'vacuum' ? 1 : .59;
      v.hiss.buffer = this.noise;
      v.hiss.loop = true;
      v.hiss.connect(v.air).connect(v.mix).connect(v.filter);
      v.hiss.start(0, rand(0, 2.8));
      this.attachRecording(v);
      if (motor) {
        v.rotor = c.createOscillator();
        v.rotor.frequency.value = 74;
        // Low fan fundamental with uneven harmonics and an independently
        // resonating air column whose tuning shifts as the nozzle is covered.
        const curve = Float32Array.of(0,1,.29,.105,.011,.04,.008,.022);
        v.rotor.setPeriodicWave(c.createPeriodicWave(new Float32Array(curve.length),curve));
        const g = c.createGain();
        g.gain.value = tool === 'vacuum' ? .059 : .028;
        v.rotor.connect(g).connect(v.filter);
        v.rotor.start();
        v.column = c.createBiquadFilter();
        v.column.type = 'bandpass';
        v.column.frequency.value = 190;
        v.column.Q.value = 3.9;
        v.columnMix = c.createGain();
        v.columnMix.gain.value = 0;
        v.hiss.connect(v.column).connect(v.columnMix).connect(v.filter);
      }
      this.tap('key', .125, pan, rand(.7, 1.15));
      this.load = 0;
      return v;
    }

    release() {
      const v = this.voice;
      if (!v) return;
      if (v.tool==='brush') {v.release();this.voice=this.prev=null;return;}
      const t = this.ctx.currentTime;
      const tail = v.motor ? .53 : .19;
      v.level.gain.setTargetAtTime(0, t, tail / 7);
      if (v.motor) {
        v.rotor.frequency.setTargetAtTime(48, t, .10);
        v.take?.playbackRate.setTargetAtTime(.50, t, .092);
        v.rotor.stop(t + tail);
      }
      if (v.tool === 'spray') this.tap('drop', .075, v.pan.pan.value, .81, .08);
      v.hiss.stop(t + tail);
      v.take?.stop(t + tail);
      for (const layer of Object.values(v.layers)) layer.src.stop(t + tail);
      this.voice = this.prev = null;
    }

    // Leave the bed running when a pointer is released. Only an explicit
    // zero tuple, pause or exit should also end one-shot repair details.
    fadeRepair(types) {
      if(!this.repairVoices?.size)return;
      const t=this.ctx.currentTime;
      for(const v of this.repairVoices){
        if(types&&!types.includes(v.type))continue;
        v.level.setTargetAtTime(0,t,.009);
        v.src.stop(t+.055);
        this.repairVoices.delete(v);
      }
    }

    tyreLoop(pressure=0,flow=0,pan=0,index=0,omega=0,wet=0) {
      if(!this.ctx)return;
      const t=this.ctx.currentTime;
      const pause=!(pressure||flow||pan||index||omega||wet)||document.hidden||this.away;
      if(pause||!this.volume){
        this.fadeRepair();
        this.nail=null;
        this.tyreBed?.stop();
        this.tyreBed=null;
        this.lastLoop=undefined;
        return;
      }
      // Avoid layering a legacy 156 ms leak event over the continuous jet.
      if(this.lastLoop===undefined||t-this.lastLoop>.35)this.fadeRepair(['leak']);
      this.lastLoop=t;
      index=index===1||index===2?index:0;
      pressure=unit(pressure/260);
      omega=Math.min(24,Math.abs(omega)||0);
      flow=Math.min(5,Math.max(0,flow||0));
      const silent=!(pressure*flow)&&omega<.004;
      if(!silent)this.lastActive=t;
      const rest=!this.balance.tools||(silent&&!(t-this.lastActive<.21));
      if(this.tyreBed&&(rest||this.tyreBed.index!==index||t>=this.tyreBed.until)){
        this.tyreBed.stop();
        this.tyreBed=null;
      }
      if(rest||(!this.tyreBed&&silent))return;
      this.tyreBed ||= new TyreBed(this,index);
      this.tyreBed.drive(pressure,flow,side(pan),omega,unit(wet));
    }

    tyre(type,strength=.5,pan=0,variant=0,extra) {
      const c=this.ctx;
      if(!c||this.away||!Object.hasOwn(tyreDurations,type)||document.hidden)return;
      const time=c.currentTime,voices=this.repairVoices ||= new Set();
      if(type==='leak'&&time-this.lastLoop<.35)return;
      if(type==='sealed')this.fadeRepair(['leak','press','plug']);
      if(type==='pop'||(type==='grip'&&extra))this.fadeRepair(['strain','rock']);
      if(type==='cut')this.fadeRepair(['slice']);
      const continuous=['leak','strain','press','spray','slice','rock','pump'].includes(type);
      const bus=continuous?'tools':'details';
      const power=Math.sqrt(unit(strength));
      if(!this.volume||!this.balance[bus]||power<.012||voices.size>=12)return;
      variant=variant===1||variant===2?variant:0;
      const nail=extra&&Object.hasOwn(fasteners,extra.kind)&&['grip','strain','rock','pop'].includes(type)
        ?nailState(this,extra,type,variant,time,strength):null;
      if(nail&&nail.gain<.01)return;
      const src=c.createBufferSource(),amp=c.createGain(),pos=c.createStereoPanner();
      if(nail){
        src.buffer=tyreSound(c,type,variant,this.clips,nail);
      }else{
        const key='tyre:'+variant+':'+type+':'+Math.floor(Math.random()*4);
        src.buffer=this.contacts[key] ||= tyreSound(c,type,variant,this.clips);
      }
      src.playbackRate.value=nail?1:type==='leak'?rand(.972,1.03):
        type==='bubble'?rand(.71,1.39)*(1.22-.39*power):rand(.94,1.06)*(1.08-.14*power);
      const gain={grip:.48,strain:.57,pop:.70,leak:.55,plug:.55,press:.53,sealed:.67,
        spray:.43,bubble:.43,rock:.48,slice:.48,cut:.57,check:.64,pump:.44};
      amp.gain.value=gain[type]*power*(nail?.gain??1);
      pos.pan.value=.84*side(pan);
      src.connect(amp).connect(pos).connect(this.buses[bus]);
      const voice={src,type,level:amp.gain};
      voices.add(voice);
      src.onended=()=>voices.delete(voice);
      src.start(time);
    }

    shed(strength,pan=0,moist=0) {
      const c=this.ctx;
      if(!c||!this.volume||!this.balance.details||document.hidden||!strength||
         strength<.018||c.currentTime<(this.nextShed||0))return;
      this.nextShed=c.currentTime+.072;
      const power=Math.sqrt(unit(strength))*(.76+.24*unit(moist));
      this.grain('scrub',.33*power,pan,.97,.097);
      this.grain('spray',.17*power,pan,.72,.083,.011);
      this.tap('fizz',.093*power,pan,rand(.85,1.23));
      const count=1+Math.round(3*power);
      for(let i=0;i<count;i++){
        const offset=(i+1)*.019;
        this.tap('drop',power*rand(.036,.068),pan+rand(-.25,.25),rand(.64,1.33),offset+rand(0,.015));
      }
    }

    rinse(wet){
      if(!this.ctx)return;
      this.grain('scrub',.46,0,.84,.36);
      this.grain('spray',.28,-.04,1.27,.28,.094);
      for(let i=0;i<6;i++)this.tap(i%2?'bubble':'drop',.041+.024*wet,.1*Math.sin(i*7),rand(.66,1.41),.16+i*.06);
    }

    update({tool, surface, active, x=.5, y=.5, speed, intensity, hits = 0,load=0,grime=0,
            zoom=.35, depth=.45, wet=0, brush}) {
      if (!this.ctx) return;
      if (this.tyreBed||this.lastLoop!==undefined) this.tyreLoop();
      this.depth = depth = unit(depth);
      this.zoom = zoom = unit(zoom);
      this.wet = wet = unit(wet);
      if (this.voice && this.voice.tool !== tool) this.release();
      if (active&&tool==='brush'&&brush?.shed) this.shed(brush.shed,(unit(x)-.5)*1.6,brush.moist);
      if (!active || !this.volume || document.hidden) return this.release();
      x = unit(x); y = unit(y); speed = unit(speed); intensity = unit(intensity);
      const proximity = .54 * zoom + .46 * (1 - depth);
      const t = this.ctx.currentTime, pan = (x - .5) * (1.18 + .62 * proximity);
      if(tool==='brush'){
        if(this.voice&&this.voice.surface!==surface)this.release();
        const brushVoice=this.voice ||= new BrushVoice(this,surface,pan);
        brushVoice.drive({x,y,t,pan,speed,load,proximity,wet,brush});
        return;
      }
      const v = this.voice || this.start(tool, pan);
      const dt = this.prev ? Math.min(.1, t - this.prev.t) : 0;
      this.prev = { x, y, t };
      this.load = unit(this.load * Math.exp(-dt * 13) + hits * .18);
      const force = unit(intensity * .57 + this.load * .41 + speed * .28);
      const s = surfaces[surface] || surfaces.keyboard;
      const damp = s.tone * (1 - .09 * wet);
      const water = tool === 'spray', vac = tool === 'vacuum';
      const target = (param, value, time = .037) => param.setTargetAtTime(value, t, time);
      const pressure = Math.sin(t * 4.72 + y * 8) * .018 + Math.sin(t * 7.31) * .009;
      const jet=tool==='jet',foam=tool==='foam',blade=tool==='squeegee',cloth=tool==='cloth';
      const film=unit(.54*wet+.73*load);
      const rate = cloth?.61+.73*speed-.11*film:blade?.61+.56*speed+.13*film:jet?.92+.18*force:foam?.76+.15*speed:vac ? .91 + force * .055 : .89 + force * .06;
      const level = cloth||blade?.63*Math.sqrt(speed)+.046*force:jet?.55+.17*force:foam?.48+.14*speed: water ? .43 + .15 * force : .40 + .17 * force;
      target(v.level.gain, level * (.73 + .51 * proximity) * (.96 + .08*y), v.motor ? .074 : .024);
      target(v.pan.pan, pan);
      for (const ear of v.ears) {
        const amount = Math.max(0, ear.sign * pan);
        target(ear.delay, amount * .00043, .032);
        target(ear.shade, amount * (-3.8 - 1.8 * proximity), .038);
      }
      target(this.room, .201 - .142 * proximity,.11);
      target(v.filter.frequency, (cloth?5540-2140*film-480*grime:blade?3940+2820*film:jet?7520:foam?6240:water ? 8850 : vac ? 4600 : 5500) *
        damp * (.68 + .58 * proximity) * (.87 + force * .27 + pressure));
      if (v.take) target(v.take.playbackRate, (rate + pressure) * (.88 + damp * .12), .078);
      if (v.motor) {
        target(v.rotor.frequency, (vac ? 123 : 97) * (rate + pressure - .03*this.load), .082);
        target(v.column.frequency, (vac ? 174 : 239) * (1 + .29*force + pressure), .074);
        target(v.columnMix.gain, (vac ? .51 : .23) * (.81 + .41*force + .22*proximity), .047);
      }
      if (water) this.texture(v,'scrub', .12 + .29*wet, .71 + .31*force + pressure);
      if(jet)this.texture(v,'spray',.27+.39*force,.77+.36*force);
      if(foam)this.texture(v,'spray',.46,.68+.17*wet);
      if(cloth||blade)this.texture(v,'scrub',film*(cloth?.79:.51),.58+.55*speed);
      if(cloth)this.texture(v,'textile',.45*(1-.67*film),.69+speed*.38);
      const center = cloth?920-421*film:blade?925+1310*speed:jet?2010:foam?3260:water ? 2530 : vac ? 430 : 660;
      target(v.air.frequency, center * damp * (.72 + .6 * force + pressure * 3));
      target(v.air.Q,blade?(3+10*(1-film)):.68);
      target(v.mix.gain, (v.take ? .125 : .57) * (v.motor ? 1.45 : jet?1.24:blade?.59:cloth?.31:.83), .04);
      if(t>=this.nextDrop&&(jet||foam||((blade||cloth)&&speed>.08&&film>.09))){
        this.tap(foam?'fizz':jet?'drop':blade?'bubble':'lint',rand(.022,.065)*(jet||foam?1:film),pan,rand(.68,1.6));
        this.nextDrop=t+rand(.042,.121);
      }

      const individual = t - this.lastParticle < .085;
      if (water && !individual && t >= this.nextDrop) {
        this.tap('drop', rand(.018, .065) * damp, pan, rand(.84, 1.71));
        this.nextDrop = t + rand(.051, .138);
      }
      if (hits > 0 && !individual && t >= this.nextGrain) {
        const type = water ? 'splash' : vac ? 'suck' : 'bounce';
        const count = Math.min(3, Math.ceil(Math.sqrt(hits)));
        for (let i = 0; i < count; i++) {
          this.particle({type,surface,pan,power:rand(.44,.97),size:rand(.07,.83)});
        }
        this.nextGrain = t + .022 * count;
      }
    }

    complete() {
      if (!this.ctx) return;
      this.release();
      this.tyreBed?.stop();
      this.tyreBed=null;
      this.lastLoop=undefined;
      this.tap('bubble', .18, -.12, 1);
      this.tap('drop', .13, .10, 1.12, .105);
      this.tap('bubble', .12, .18, 1.85, .195);
    }
  };
})();
