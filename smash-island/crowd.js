import * as T from 'three'

// One dynamic instance batch for the two stands, separate from the static arena.
export function makeCrowd(root,geometry,court){
 const count=160,parts=13
 const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.75}),count*parts)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false
 root.add(mesh)
 const fans=[],white='#fff9ee',ink='#172040'
 let seed=802+court
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(const side of [-1,1])for(let row=0;row<4;row++)for(let i=0;i<20;i++){
  const x=(10+row*1.22)*side,y=row*.65+1.6+random()*.28,z=i*1.24-12
  const fur=[white,'#ff994b','#ffc76b','#ffcec1','#b399e9'][Math.floor(random()*5)]
  const shirt=['#ff5055','#25bcdb','#5165f8','#ffe32e'][(i+row)%4]
  const band=['#ffcd22','#ff5494','#24e2ee'][(i+court)%3]
  const colors=[shirt,fur,fur,fur,ink,ink,'#73233c',shirt,white,shirt,white,band,band]
  colors.forEach((c,j)=>mesh.setColorAt(fans.length*parts+j,new T.Color(c)))
  fans.push({x,y,z,row,side,ear:i%3?.17:.32,phase:random()*Math.PI*2,pace:random()*.25+.9,
    jump:.76+random()*.43,clapper:random()<.52,baton:(row+i)%5===1,turn:0})
 }
 const mat=new T.Matrix4(),axis=new T.Vector3(0,1,0),dir=new T.Vector3()
 const quat=new T.Quaternion(),scale=new T.Vector3(),pos=new T.Vector3()
 const {sin,cos,abs,max,min}=Math
 let index=0
 function ellipsoid(x,y,z,w,h=w,d=w){
  mat.makeScale(w,h,d);mat.setPosition(x,y,z)
  mesh.setMatrixAt(index++,mat)
 }
 function segment(x,y,z,u,v,w,r){
  dir.set(u-x,v-y,w-z)
  const len=dir.length()
  quat.setFromUnitVectors(axis,dir.normalize())
  mat.compose(pos.set((x+u)/2,(y+v)/2,(z+w)/2),quat,scale.set(r,len*.55,r))
  mesh.setMatrixAt(index++,mat)
 }
 return function animate(m,t,dt){
  const b=m.ball,event=m.cheer
  index=0
  for(const f of fans){
   const {side,x,y,z,phase,pace,row}=f
   const delay=.045+.014*row+.012*abs(z-(event?.z||0))+.016*phase
   const age=event?t-event.at-delay:-1
   const u=event?age/event.duration:-1
   const reaction=u>0&&u<1?event.level*min(1,u*7,(1-u)*3):0
   const beat=age*pace
   const wave=reaction*f.jump
   const bounce=max(0,sin(beat*17+phase*.53))
   const rise=wave*(.17+.48*bounce)
   const clap=f.clapper||event?.type==='nice'
   const excitement=min(1,reaction*1.23)
   const sway=.034*sin(t*2.4+phase)+.12*wave*sin(beat*11+phase)
   const lift=y+rise+.032*sin(t*3.5*pace+phase)
   const target=Math.atan2(b.z-z,max(3,abs(b.x-x)))
   f.turn+=(target-f.turn)*(1-Math.exp(-dt*9))
   const vx=-side*cos(f.turn),vz=sin(f.turn),dx=side*vz,dz=cos(f.turn)
   const hx=x+vx*.074,hz=z+sway+vz*.074
   ellipsoid(x,lift-.61,z+sway*.5,.41,.645+.064*wave,.4)
   ellipsoid(hx,lift,hz,.47,.47,.47)
   for(const n of [-1,1])ellipsoid(hx+n*dx*.28,lift+.39+rise*.06,hz+n*dz*.28,.16,f.ear,.16)
   const blink=(phase+t*pace)%4.73<.115
   for(const n of [-1,1])ellipsoid(hx+vx*.426+n*dx*.17,lift+.048,hz+vz*.426+n*dz*.17,.055,blink?.017:.089,.055)
   ellipsoid(hx+vx*.456,lift-.11,hz+vz*.456,.073,.026+.062*excitement,.073)
   const rhythm=.5+.5*cos(beat*28+phase)
   let bx,by,bz
   for(const n of [-1,1]){
    const wide=clap?.112+.27*rhythm:.505+.121*rhythm
    const spread=n*(.334+(wide-.334)*excitement)
    const forward=.36+(clap?.29:-.23)*excitement
    const ux=x+vx*forward+dx*spread,uz=z+sway+vz*forward+dz*spread
    const uy=lift-.55+excitement*(clap?.36:.94+.105*rhythm)
    segment(x+dx*n*.265,lift-.62,z+sway+dz*n*.265,ux,uy,uz,.108)
    ellipsoid(ux,uy,uz,.14)
    bx=ux;by=uy;bz=uz
   }
   if(f.baton&&!clap&&excitement>.22){
    const a=.6*sin(beat*12+phase),length=.53*excitement
    const ex=bx+dx*sin(a)*length,ey=by+cos(a)*length,ez=bz+dz*sin(a)*length
    segment(bx,by,bz,ex,ey,ez,.073);ellipsoid(ex,ey,ez,.105)
   }else{
    // Hide unused light sticks inside the jersey.
    ellipsoid(x,lift-.6,z,.01);ellipsoid(x,lift-.6,z,.01)
   }
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
