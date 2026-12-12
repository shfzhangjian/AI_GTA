// Compact 72 × 44 colour, coverage and height samples shared by the host and both players.
const W=72,H=44,N=W*H;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(x,y,p)=>Math.hypot(x-p.x,y-p.y);
const index=(x,y)=>clamp(Math.floor(x),0,W-1)+W*clamp(Math.floor(y),0,H-1);
export function interpolate(values,x,y){
  x=clamp(x-.5,0,W-1);y=clamp(y-.5,0,H-1);
  const fx=x%1,fy=y%1;
  return (1-fy)*(values[index(x,y)]*(1-fx)+values[index(x+1,y)]*fx)+
    fy*(values[index(x,y+1)]*(1-fx)+values[index(x+1,y+1)]*fx);
}
function connections(start,goal,water,sea,z){
  const a=index(start.x,start.y),b=index(goal.x,goal.y),cost=new Float32Array(N).fill(Infinity);
  const from=new Int16Array(N).fill(-1),closed=new Uint8Array(N);
  const open=[a];cost[a]=0;
  while(open.length){
    let k=0;
    for(let j=1;j<open.length;j++)if(cost[open[j]]<cost[open[k]])k=j;
    const at=open[k];open[k]=open.at(-1);open.pop();
    if(closed[at])continue;
    if(at===b)break;
    closed[at]=1;
    for(const d of [-1,1,-W,W,-W-1,-W+1,W-1,W+1]){
      const id=at+d;
      if(id<0||id>=N||closed[id]||Math.abs(id%W-at%W)>1)continue;
      const g=cost[at]+(Math.abs(d)===1||Math.abs(d)===W?1:1.414)+(water[id]!==sea?9:0)+Math.abs(z[id]-z[at])*.035;
      if(g>=cost[id])continue;
      cost[id]=g;from[id]=at;open.push(id);
    }
  }
  const line=[];
  for(let id=b;id>=0;id=from[id])line.push([id%W+.5,Math.floor(id/W)+.5]);
  return line;
}
export function region(site,seed,rand,homes,flags){
  const raw=atob(site.layout),sea=site.naval;
  const colors=[],z=[],water=[],urban=[],terrain=[],camps=[],routes=[],parks=[];
  for(let i=0;i<N;i++){
    const a=raw.charCodeAt(i*3),rgb=(a<<8)|raw.charCodeAt(i*3+1),h=raw.charCodeAt(i*3+2);
    const r=(rgb>>10&31)*8+4,g=(rgb>>5&31)*8+4,b=(rgb&31)*8+4;
    colors.push([r,g,b]);water.push(!!(a&128));
    const flat=Math.abs(r-b)<23&&Math.abs(g-r)<14;
    urban.push(flat&&r>74&&r<183&&h<65);
    z.push(site.source==='s2dem'?h:clamp(Math.round(34+(120-g)*.12+(g-b)*.28),0,100));
  }
  const wet=water.filter(Boolean).length/N;
  const adjusted=sea?wet<.16:wet>.8;
  if(adjusted){
    // An inland fleet or a land match at sea uses a fictional waterline.
    const rank=z.map((h,i)=>h*(water[i]?-1:1)+Math.sin(i%W*.35)*5+Math.sin(Math.floor(i/W)*.42)*4);
    const limit=[...rank].sort((a,b)=>a-b)[Math.floor(N*(sea?.78:.19))];
    for(let i=0;i<N;i++)water[i]=rank[i]<limit;
  }
  const dry=z.filter((h,i)=>!water[i]).sort((a,b)=>a-b);
  const zero=dry[Math.floor(dry.length*.05)]||0;
  const range=(dry[Math.floor(dry.length*.98)]||0)-zero;
  const amp=site.source==='s2dem'?Math.min(1,range/58):.36;
  const heights=new Float32Array(N);
  const lanes=new Float32Array(N).fill(99);
  const flatZones=[...homes.map(p=>({...p,r:sea?7:5})),...flags.map(p=>({...p,r:sea?3.7:2.65}))];
  if(sea)for(const [t,p] of homes.entries())flatZones.push({x:p.x+(t?-8:8),y:p.y,r:6.6});
  for(let i=0;i<N;i++){
    const x=i%W+.5,y=Math.floor(i/W)+.5;
    if(flatZones.some(p=>dist(x,y,p)<=p.r))water[i]=sea;
  }
  for(const [p,q] of [[homes[0],flags[0]],[homes[0],flags[1]],[homes[1],flags[1]],[homes[1],flags[2]],[flags[0],flags[1]],[flags[1],flags[2]]]){
    const line=connections(p,q,water,sea,z);
    routes.push(line);
    for(const [x,y] of line)for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++){
      const j=index(x+u,y+v);lanes[j]=Math.min(lanes[j],Math.hypot(u,v));
      if(sea&&lanes[j]<=1.85)water[j]=true;
    }
  }
  let gray=0,arid=0,green=0;
  for(let i=0;i<N;i++){
    const x=i%W+.5,y=Math.floor(i/W)+.5,[r,g,b]=colors[i];
    const flat=Math.min(...flatZones.map(p=>dist(x,y,p)-p.r));
    const raised=clamp((z[i]-zero)/Math.max(1,range),0,1.27);
    const ground=amp*raised**1.42*(sea?4.5:3.1);
    heights[i]=water[i]?-.23:.105+ground*clamp(flat*.52,0,1);
    if(sea){terrain.push(water[i]?3:2);continue;}
    if(water[i]){
      const bridge=lanes[i]<=1;
      terrain.push(bridge?4:3);
      if(bridge)heights[i]=.125;
      continue;
    }
    if(urban[i])gray++;
    if(r>g+12&&r>b+30)arid++;
    if(g>b+11&&g>r-6)green++;
    const free=flat>1&&lanes[i]>1.55;
    let t=free&&g>b+9&&g>=r-6?1:0;
    if(free&&raised>.64&&rand()<.39)t=2;
    if(free&&urban[i]&&rand()<.26){
      t=5;camps.push({x,y,stories:1+Math.floor(rand()**1.9*6),color:i%5});
    }else if(free&&rand()<(t===1?.45:.028))parks.push({x,y});
    terrain.push(t);
  }
  if(sea){
    const before=heights.slice();
    for(let i=0;i<N;i++)if(!water[i]){
      const x=i%W,y=Math.floor(i/W);
      let sum=0;
      for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)sum+=Math.max(0,before[index(x+k,y+j)]);
      heights[i]=Math.min(3.8,Math.max(.105,before[i]*.28+sum/9*.58));
    }
  }
  const biome=sea?(wet>.97?'远洋':'滨海'):(Math.abs(site.lat)>59?'寒带':range>53?'山地':arid>N*.26?'荒漠':gray>N*.11?'城郊':green>N*.3?'林地':'平原');
  const climate=sea?'ocean':biome==='荒漠'?'desert':biome==='寒带'?'tundra':'temperate';
  return {site,seed,climate,terrain,routes:sea?[]:routes,camps,parks,colors,water,heights,lanes,biome,adjusted,
    ground:(x,y)=>Math.max(0,interpolate(heights,x,y))};
}
