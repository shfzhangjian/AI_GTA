// Shared, deterministic geography. One world unit is one Canvas pixel.
globalThis.Raid = (() => {
  const W=2720,H=1760, TAU=Math.PI*2, clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
  const rand=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), bearing=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)
  const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
  const ships=[
    {name:'海燕',type:'固定翼攻击机',id:'A-12',ability:'集束炸弹',note:'连续轰炸一片区域，适合摧毁工事',speed:198,hp:145,rate:.105,damage:13,cd:4.8,inertia:5,color:'#ff6633'},
    {name:'灰隼',type:'武装直升机',id:'H-06',ability:'火箭齐射',note:'可原地悬停，密集火箭压制车队',speed:153,hp:184,rate:.085,damage:11,cd:3.6,inertia:10,color:'#65e6ad'},
    {name:'闪电',type:'喷气式战机',id:'F-29',ability:'追踪导弹',note:'高速突进，导弹自动追击附近目标',speed:265,hp:112,rate:.12,damage:16,cd:4.3,inertia:3.8,color:'#55c8ff'}
  ]
  const maps=[
    {name:'碧海港湾',code:'01',desc:'跨海大桥 · 沿岸炮艇',seed:132,water:['#15648a','#1a80a1','#23a6b5','#67c9be'],soil:['#e4cb86','#aec068','#85b75e','#79a858','#6b9f59'],leaf:['#254f42','#32774b','#58a450','#94c95e'],road:'#65757a',path:[920,920,710,710,1020,1020,790,790]},
    {name:'赤岩油田',code:'02',desc:'峡谷油库 · 重装坦克',seed:633,water:['#34556b','#427484','#61a595','#86b79d'],soil:['#ebce85','#e0b06c','#d39a5b','#cc8852','#bf784b'],leaf:['#67433d','#996038','#bc833e','#e2b952'],road:'#786f69',path:[780,780,1080,1080,680,680,930,930]},
    {name:'极昼前线',code:'03',desc:'雪原要塞 · 敌机编队',seed:997,water:['#245284','#396e98','#5995ab','#8dc6cc'],soil:['#d4e8e8','#edf4ec','#d5e4e6','#c6d9df','#b1cbd7'],leaf:['#2a4a60','#406d79','#80b4bd','#f5feff'],road:'#687987',path:[985,985,680,680,1050,1050,665,665]}
  ]
  const fields=[0,420,650,1110,1370,1820,2100,W]
  function road(x,m){
    const i=fields.findIndex(n=>n>x)
    if(i<=0)return m.path[i===0?0:7]
    return m.path[i-1]+(m.path[i]-m.path[i-1])*(x-fields[i-1])/(fields[i]-fields[i-1])
  }
  function river(y,m){return 1160+120*Math.sin(y/254+m.seed)+55*Math.sin(y/120)}
  function level(x,y,m){
    const coast= Math.min(y-300-80*Math.sin(x/153+m.seed)-95*Math.sin(x/318),H-y-300-100*Math.cos(x/203)-85*Math.cos(x/120+m.seed),Math.abs(x-river(y,m))-63)
    return coast+Math.sin(x/26+y/46)*13+Math.sin(y/17-x/33)*9+Math.sin(y/7+x/6)*5
  }
  const sites={hangar:[76,53,135],block:[47,44,100],house:[40,31,65],oil:[29,29,32],crate:[29,15,30],wall:[16,60,75],tower:[22,22,45],tree:[16,16,12],radar:[55,47,235],crane:[50,37,90],refinery:[56,44,115],relay:[44,40,95]}
  function world(index){
    const m=maps[index],r=rand(m.seed),build=[],stops=[760,1540,2260],pads=[]
    function add(kind,x,y,force=false){
      x=Math.round(x);y=Math.round(y)
      let [w,h,hp]=sites[kind]
      if(!force&&(x<64||x>W-64||y<70||y>H-55||level(x,y,m)<Math.max(w,h)*.53||Math.abs(y-road(x,m))<h/2+38||build.some(b=>Math.abs(x-b.x)<(w+b.w)/2+6&&Math.abs(y-b.y)<(h+b.h)/2+5)))return
      build.push({x,y,w,h,hp,max:hp,kind,id:build.length,tint:Math.floor(r()*4)})
    }
    const radars=stops.map((x,i)=>{let y=road(x,m)+(i===1?110:-110);add('radar',x,y,true);return {x,y}})
    // A marked starting airstrip, three defended crossings and satellite towns.
    const zones=[[318,road(318,m)-180],[330,road(330,m)+213],[729,road(729,m)+190],[786,road(786,m)-133],[1500,road(1500,m)-213],[1572,road(1572,m)+133],[1920,road(1920,m)+240],[2260,road(2260,m)-125],[2290,road(2290,m)+200],[2540,road(2540,m)-240]]
    const special=['crane','refinery','relay'][index]
    for(let [x,y] of zones)add(special,x+84,y)
    for(let i=0;i<zones.length;i++){
      let [x,y]=zones[i];pads.push({x,y})
      for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++){
        let s=r(),k= i%3===1?(s<.7?'house':'block'):s<.21?'oil':s<.4?'crate':s<.52?'tower':s<.68?'house':'hangar'
        if(i===0&&a===0)continue
        add(k,x+a*84,y+b*69)
      }
    }
    for(const [i,s] of radars.entries()){
      for(const sign of [-1,1]){
        add('wall',s.x+sign*54,s.y)
        add('oil',s.x+sign*79,s.y+24)
      }
    }
    for(let i=0;i<230;i++){
      let x=r()*W,y=r()*H
      if(Math.abs(x-318)<55&&Math.abs(y-zones[0][1])<155)continue
      if(i%6===0)add(['house','crate','oil','block'][(i/6)%4],x,y)
      else for(let k=0;k<6;k++)add('tree',x+90*r(),y+80*r())
    }
    return {m,index,build,stops,pads,radars}
  }
  return {W,H,TAU,clamp,rand,dist,bearing,delta,ships,maps,road,river,level,world}
})()
