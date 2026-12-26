import {clamp} from './soil.js';

// Sliding resistance of the local material and its response to a water film.
// Coefficients are tuned for millimetre mouse motion, not laboratory data.
const surfaces={
  keyboard:[.32,-.38],rug:[.79,.21],blanket:[.63,.28],wood:[.39,-.17],
  tile:[.22,-.51],leather:[.51,.16],screen:[.58,-.14],glass:[.105,-.66],
  hood:[.43,-.41],stove:[.21,-.56],subway:[.19,-.47],brick:[.84,-.13],
  stucco:[.69,-.16],stone:[.265,-.53]
};

export function friction(s,k,u,v,y){
  const a=s.soil,[grip,film]=surfaces[s.id];
  const wet=a.water[k],foam=a.foam?.[k]||0;
  let f=grip;
  if(s.kind===1||s.kind===2){
    // Fibres lean slightly as woven. A pass lays a new nap for the return.
    const nx=(s.kind===1?.34:-.21)+.87*a.napX[k],nz=.46+.87*a.napZ[k];
    f*=1-.53*clamp((u*nx+v*nz)/Math.sqrt(.28+nx*nx+nz*nz),-1,1);
  }else if(s.kind===3)f*=.76+.53*Math.abs(v);
  else if(s.kind===9)f+=y>22?.42:y>11?.21:0;
  else if(!s.kind&&y<17)f+=.21;
  if(a.greasy)f+=.23*a.baseStain[k]*a.stain[k]+.14*a.oil[k];
  return clamp(f*(1+wet*film)*(1-.58*foam),.026,1.19);
}

// Solve a first-order viscous coupling to the cursor, including the distance
// travelled by the cursor during this frame. The handle always catches up.
export function dragFraction(s,p,dt){
  const brush=p.tool==='brush',cloth=p.tool==='cloth',blade=p.tool==='squeegee';
  if(!p.active||!(brush||cloth||blade)){p.drag=0;return 1}
  const dx=p.tx-p.x,dz=p.tz-p.z,dist=Math.hypot(dx,dz);
  const u=dist>.001?dx/dist:p.dirX,v=dist>.001?dz/dist:p.dirZ;
  const first=p.lastStroke!==p.stroke||p.lastSoil!==s.soil||p.lastTool!==p.tool;
  const prev=first?null:p.brush;
  const mx=first?p.x:p.goalX,mz=first?p.z:p.goalZ;
  p.lastStroke=p.stroke;p.lastTool=p.tool;p.lastSoil=s.soil;
  p.goalX=p.tx;p.goalZ=p.tz;
  let drag=0;
  const r=p.range*(brush?4:cloth?8:10);
  for(let j=-2;j<=2;j++){
    const x=p.x-v*j*r*.71,z=p.z+u*j*r*.71,k=s.cell(x,z);
    let f=friction(s,k,u,v,s.floorAt(x,z));
    if(blade)f=f*.9+.42*(1-s.soil.water[k])**2+.13*(p.bladeLoad||0);
    if(cloth)f=.095+f*1.02+.18*(p.saturation||0)+.08*(p.soiled||0);
    drag+=f*.2;
  }
  const edge=brush&&prev?prev.edge:0;
  if(brush&&prev)drag=drag*(.68+.32*prev.contact)+edge*.36+.09*prev.bend;
  if(brush)drag*=.38+.955*(p.force??.65);
  drag=clamp(drag,.018,1.3);
  p.drag=first?drag:p.drag+(drag-p.drag)*(1-Math.exp(-dt*58));
  const d=p.drag;
  // Static contact has a higher breakaway force. Micro-motion never locks.
  const start=1/(1+dist*dist/(p.range*p.range*5));
  const still=Math.abs(p.tx-mx)+Math.abs(p.tz-mz)<.001;
  const tau=.0025+(.045*d+.027*d*d)*(still?.68:1+.42*start);
  const decay=Math.exp(-dt/tau);
  if(dist<.004)return 1;
  const along=clamp(((p.tx-mx)*u+(p.tz-mz)*v)/dist);
  const remain=decay+along*(tau/dt*(1-decay)-decay);
  return clamp(1-Math.min(remain,(1.16+14*d)*p.range/dist));
}
