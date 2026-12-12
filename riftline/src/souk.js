// A market crossroads. All four approaches to the sundial have a separate
// bypass behind the shops. The four lofty gateways are open at player height.
export function soukMap(arena){
  return arena(3,'日晷集市',74,60,[12,-8,-24,33,-33,8],(pair,add)=>{
    pair('riadh',-25,-19,12,7,7.7)
    pair('booth',-16.6,-18,4.8,2.5,1.42)
    pair('house',15.6,-19,10,7,5.9,1)
    pair('wall',-2,-21.5,7.8,1.45,1.52)
    pair('market',28,-20,6,6,4.9,2)
    pair('palm',22,-22,2.1,2.1,1.18)
    pair('house',-32,-6.5,6,9,5.7,2)
    pair('booth',-32,2.3,2.6,4.4,1.37)
    pair('palm',32,-10,2.4,2.4,1.35,1)
    pair('arcade',-23,-7.5,5,8,6.8)
    pair('arcade',-23,7.5,5,8,6.8,2)
    pair('wall',-15,-7.5,5.2,1.6,1.27,2)
    pair('palm',-16,-1,2.4,2.4,1.25)
    pair('tower',-6.5,-12,5,6,8.3)
    pair('tower',6.5,-12,5,6,8.3,2)
    pair('booth',4,-6.9,3.2,2,1.4)
    pair('stall',-10,-1,4.7,5.8,4.8)
    pair('palm',10,-4.8,1.8,1.8,1.15,2)
    add('sundial',0,0,3.8,3.8,1.42)
  })
}

export function soukArt(ctx){
  const {T,W,D,box,panel,add,spar,metal,solid,far,emit,rand,range,tube,color}=ctx
  const pi=Math.PI, half=pi/2, cream=0xffe6b2, tan=0xc38655, dark=0x493026
  const blue=0x115c79, turquoise=0x158580, gold=0xf6b846, coral=0xb93627
  const tones=[0xe9b876,0xffdf9b,0xde8e66,0xeec18c],dyes=[blue,coral,turquoise,0xc77428]
  const q=new T.Quaternion(),axis=new T.Vector3(0,1,0)
  // Material sheets used by all the shops and the arched door recesses.
  function paint(w,h,draw,alpha=false){
    const c=document.createElement('canvas');c.width=w;c.height=h
    const g=c.getContext('2d')
    draw(g,w,h)
    const t=new T.CanvasTexture(c)
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
    t.wrapS=t.wrapT=T.RepeatWrapping
    return new T.MeshLambertMaterial({map:t,vertexColors:true,alphaTest:alpha ? .4 : 0})
  }
  const plaster=paint(512,512,(g,w,h)=>{
    g.fillStyle='#efede6';g.fillRect(0,0,w,h)
    for(let i=0;i<570;i++){
      const x=rand()*w,y=rand()*h,r=range(3,41)
      const a=g.createRadialGradient(x,y,0,x,y,r)
      a.addColorStop(0,rand()<.46?'#7c49152f':'#ffffff99');a.addColorStop(1,'#ffffff00')
      g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
    }
    for(let i=0;i<23500;i++){
      g.fillStyle=rand()<.4?'#6a482831':'#ffffff77'
      g.fillRect(rand()*w,rand()*h,range(.2,2.5),range(.5,3))
    }
    g.strokeStyle='#633c164b';g.lineWidth=.8
    for(let i=0;i<11;i++){
      let x=rand()*w,y=rand()*h
      g.beginPath();g.moveTo(x,y)
      for(let j=0;j<11;j++){x+=range(-6,7);y+=range(1,9);g.lineTo(x,y)}
      g.stroke()
    }
  })
  const mosaic=paint(256,256,(g)=>{
    g.fillStyle='#10526c';g.fillRect(0,0,256,256)
    function star(x,y,r,c){
      g.fillStyle=c;g.beginPath()
      for(let j=0;j<16;j++){
        const a=j*pi/8,R=j%2?r*.64:r
        g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R)
      }
      g.closePath();g.fill()
    }
    for(let x=0;x<3;x++)for(let y=0;y<3;y++){
      star(x*128,y*128,81,'#fae4b5')
      star(x*128,y*128,66,'#178381')
      star(x*128,y*128,41,'#f6b34b')
      star(x*128,y*128,26,'#a64a2d')
      star(x*128+64,y*128+64,38,'#ffdb8d')
      star(x*128+64,y*128+64,25,'#416a9a')
    }
  })
  const door=paint(384,512,(g)=>{
    g.beginPath();g.moveTo(10,512);g.lineTo(10,198)
    g.quadraticCurveTo(10,65,192,6);g.quadraticCurveTo(374,65,374,198);g.lineTo(374,512)
    g.closePath();g.clip()
    g.fillStyle='#49312b';g.fillRect(0,0,384,512)
    for(let x=0;x<14;x++){
      g.fillStyle=['#93583b','#a3603d','#a96744'][x%3];g.fillRect(x*26+10,0,24,512)
    }
    g.fillStyle='#372821'
    for(const y of [155,250,421]){
      g.fillRect(10,y,364,16)
      g.fillStyle='#e9b05b'
      for(let i=0;i<13;i++){g.beginPath();g.arc(34+i*26,y+8,3.3,0,2*pi);g.fill()}
      g.fillStyle='#372821'
    }
    g.fillRect(182,0,17,512)
    for(const x of [151,233]){
      g.beginPath();g.arc(x,319,17,0,2*pi);g.lineWidth=7;g.strokeStyle='#efb550';g.stroke()
    }
    g.strokeStyle='#563629';g.lineWidth=32;g.beginPath();g.moveTo(10,512);g.lineTo(10,198)
    g.quadraticCurveTo(10,65,192,6);g.quadraticCurveTo(374,65,374,198);g.lineTo(374,512);g.stroke()
  },true)
  const lattice=paint(256,256,(g)=>{
    g.fillStyle='#242630';g.fillRect(0,0,256,256)
    g.strokeStyle='#d59863';g.lineWidth=5
    for(let j=-256;j<512;j+=39){
      g.beginPath();g.moveTo(0,j);g.lineTo(256,j+256);g.moveTo(0,j);g.lineTo(256,j-256);g.stroke()
    }
  })
  const local=(x,z,angle)=>{
    const c=Math.cos(angle),s=Math.sin(angle)
    const p=(u,y,f)=>[x+u*c+f*s,y,z+f*c-u*s]
    const b=(u,y,f,w,h,d,col,mat=plaster,tile=.24)=>box(...p(u,y,f),w,h,d,col,mat,angle,tile)
    const line=(u,y,f,a,v,l,w,col,mat=solid,h=w)=>spar(p(u,y,f),p(a,v,l),w,col,mat,h)
    const card=(u,y,f,w,h,mat,col=0xffffff)=>panel(...p(u,y,f),w,h,angle,col,mat)
    return {p,b,line,card,angle}
  }
  const dome=new T.LatheGeometry([[0,0],[.91,0],[.99,.19],[1,.35],[.91,.62],[.72,.87],[.44,1.07],[.14,1.2],[0,1.31]].map(p=>new T.Vector2(...p)),26)
  const ball=new T.SphereGeometry(1,7,5)
  const trunk=new T.CylinderGeometry(.49,.52,1,8,1,true)
  function cupola(x,y,z,r,col){
    add(tube,x,y+r*.11,z,r*2.07,r*.26,r*2.07,cream,metal)
    add(tube,x,y+r*.24,z,r*2.1,r*.07,r*2.1,gold,solid)
    add(dome,x,y+r*.19,z,r,r,r,col,metal,null,2)
    add(tube,x,y+r*1.63,z,.061,r*.74,.061,gold,solid)
    for(const j of [0,1]){
      const a=(.096-j*.032)*r
      add(ball,x,y+r*(1.51+j*.21),z,a,a,a,gold,solid)
    }
  }
  // The portals have actual openings through the masonry. Curved voussoirs
  // follow the opening on both faces, leaving the route below unobstructed.
  function arch(x,z,angle,span,depth,h){
    const r=span/2,top=h-.92,foot=top-r*.88
    const curve=t=>[Math.cos(t)*r,foot+Math.sin(t)*r*.88]
    const shape=new T.Shape()
    shape.moveTo(-r,h);shape.lineTo(-r,foot)
    for(let j=1;j<=28;j++)shape.lineTo(...curve(pi*(1-j/28)))
    shape.lineTo(r,h);shape.closePath()
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
    g.translate(0,0,-depth*.5)
    add(g,x,0,z,1,1,1,cream,plaster,q.setFromAxisAngle(axis,angle),.22)
    for(let face=0;face<2;face++){
      const {b,line}=local(x,z,angle+face*pi),f=depth/2
      for(let i=0;i<23;i++){
        const a=curve(i*pi/23),c=curve((i+1)*pi/23)
        line(a[0],a[1],f,c[0],c[1],f,.37,i%2?tan:cream,solid)
      }
      b(0,h-.34,f+.025,span,.39,.11,0xffffff,mosaic,1.6)
      b(0,h-.05,f+.07,span,.17,.18,tan)
      b(0,h+.15,f+.03,span,.18,.28,cream)
      for(let u=-r+.3;u<r;u+=.68)b(u,h+.39,f,.36,.46,.39,cream)
    }
    const {b}=local(x,z,angle)
    b(0,top-.6,0,.035,1.3,.035,dark,solid)
    b(0,top-1.24,0,.29,.61,.29,0xffbe4d,emit)
    for(const t of [1.52,.94])b(0,top-t,0,.37,.1,.37,dark,solid)
  }
  const frond=new T.BufferGeometry(),verts=[]
  for(let j=0;j<16;j++){
    const t=j/16,f=t+.065
    const h=u=>u*1.08-u*u*1.33
    for(const s of [-1,1]){
      const w=(.12*Math.sin(pi*(t+.065))+.017)*s
      verts.push(t,h(t),0, f,h(f),0, f+.064,h(f)-.077,w)
    }
  }
  frond.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  frond.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(verts.length*2/3),2))
  frond.computeVertexNormals()
  const leaf=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  function palm(x,z,base,height){
    for(let i=0;i<8;i++){
      const d=.35-.012*i
      add(trunk,x,base+(i+.5)*height/8,z,d,height/8+.01,d,0x775134,metal)
      add(trunk,x,base+(i+1)*height/8,z,d+.035,.075,d+.035,0xa67b49,metal)
    }
    const axisZ=new T.Vector3(0,0,1)
    for(let j=0;j<17;j++){
      const a=j*2.4,angle=(j%4)*.32-.19,r=range(2.1,3.6)
      q.setFromAxisAngle(axis,a).multiply(new T.Quaternion().setFromAxisAngle(axisZ,angle))
      add(frond,x,base+height,z,r,r,r,[0x406737,0x779a54,0x518059,0x8caa53][j%4],leaf,q)
    }
  }
  function awning(frame,y,f,len,c){
    const {b,line}=frame,span=len-.76,n=Math.round(span/.39),pitch=span/n
    const cloth=new T.BoxGeometry(pitch+.009,.058,1.77).rotateX(.30)
    for(let i=0;i<n;i++){
      const p=(i+.5)*pitch-span*.5,tint=i%3===0?cream:c
      add(cloth,...frame.p(p,y-.26,f+.84),1,1,1,tint,metal,q.setFromAxisAngle(axis,frame.angle))
      b(p,y-.65,f+1.68,pitch-.008,.28,.053,tint,metal)
    }
    for(let s of [-1,1])line(s*span*.48,y-.86,f,s*span*.48,y-.52,f+1.6,.073,dark)
    b(0,y-.51,f+1.61,span+.32,.088,.094,dark)
  }
  function facade(o,j){
    const {x,z,w,d,h,kind,style}=o,c=tones[style%4],shade=dyes[style%4]
    box(x,h/2,z,w-.07,h,d-.07,c,plaster)
    box(x,.43,z,w,.84,d,tan,plaster)
    box(x,.79,z,w+.036,.19,d+.036,0xffffff,mosaic,0,1.53)
    box(x,h-.32,z,w+.18,.31,d+.18,tan,plaster)
    box(x,h-.04,z,w+.4,.19,d+.4,cream,plaster)
    const tower=kind==='tower',shop=kind==='stall'||kind==='market'
    for(let i=0;i<4;i++){
      const frame=local(x,z,i*half),{b,card,line}=frame
      const span=i%2?d:w,f=(i%2?w:d)*.5
      const n=Math.max(2,Math.floor(span/2.11))
      for(let k=0;k<n;k++){
        const u=((k+.5)/n-.5)*(span-.5)
        if(h>5.4){
          const t=h-1.77
          b(u,t,f,.98,1.54,.15,cream)
          card(u,t,f+.083,.84,1.36,lattice)
          b(u,t-.79,f+.12,1.2,.16,.43,tan)
          if(!tower)for(const s of [-1,1])b(u+s*.592,t,f+.099,.32,1.37,.12,shade,metal)
        }
      }
      if(!shop&&(j+i)%3===1){
        const count=Math.floor(span/2.2)
        for(let k=0;k<count;k++){
          const u=(k-(count-1)*.5)*1.97
          b(u,2.08,f,1.36,1.94,.16,cream)
          card(u,2.08,f+.091,1.19,1.78,lattice)
          b(u,1.11,f+.15,1.61,.158,.36,shade)
          for(const s of [-1,1])b(u+s*.725,2.08,f+.112,.21,1.89,.151,shade,metal)
        }
      }else if(kind!=='arcade'||i%2===0){
        const u=span>7?-span*.22:0
        b(u,1.13,f-.028,2.28,2.2,.084,dark)
        card(u,1.7,f+.027,2.39,3.4,door)
        for(const s of [-1,1]){
          b(u+s*1.25,1.11,f+.05,.21,2.22,.22,cream)
          b(u+s*1.25,2.16,f+.067,.29,.2,.32,tan)
        }
        for(let k=0;k<12;k++){
          const t=k*pi/12,a=t+pi/12
          line(u+1.25*Math.cos(t),2.12+1.32*Math.sin(t),f+.045,
            u+1.25*Math.cos(a),2.12+1.32*Math.sin(a),f+.045,.212,k%2?tan:cream)
        }
        if(span>7){
          b(span*.217,1.98,f,2.52,1.65,.13,cream)
          card(span*.217,1.97,f+.082,2.29,1.47,lattice)
          b(span*.217,1.17,f+.16,2.73,.17,.39,shade)
        }
        if(shop||(!tower&&kind!=='arcade'&&(j+i)%3===0))awning(frame,3.78,f,span,shade)
      }
      b(0,h-.61,f+.026,span,.35,.075,0xffffff,mosaic,1.52)
      if(tower||kind==='riadh'){
        for(let k=-span/2+.36;k<span/2;k+=.77)b(k,h+.32,f-.12,.39,.59,.43,cream)
      }else{
        b(0,h+.28,f-.15,span,.51,.28,c)
        b(0,h+.57,f-.15,span,.12,.34,cream)
      }
    }
    if(tower||kind==='riadh')cupola(x,h+.04,z,tower?1.8:2.78,style%2?blue:turquoise)
    if(kind==='market'||kind==='house'){
      box(x,h+1,z,w*.54,2,d*.62,cream,plaster)
      box(x,h+2,z,w*.54+.21,.17,d*.62+.21,tan,plaster)
      for(let i=0;i<4;i++){
        const {card}=local(x,z,i*half)
        card(0,h+1,(i%2?w*.27:d*.31)+.02,1.42,1,lattice)
      }
    }
  }
  function obstacle(o,index){
    const {kind,x,z,w,d,h,style}=o
    if(kind==='palm'||kind==='wall'){
      box(x,h*.5,z,w-.05,h-.1,d-.05,kind==='wall'?cream:tan,plaster)
      box(x,.13,z,w,.26,d,tan,plaster)
      box(x,h-.28,z,w,.32,d,0xffffff,mosaic,0,1.61)
      box(x,h-.067,z,w+.08,.15,d+.08,cream,plaster)
      if(kind==='palm'){
        box(x,h,z,w-.29,.07,d-.29,dark,metal)
        palm(x,z,h,4.6+style*.73)
      }
    }else if(kind==='booth'){
      const L=Math.max(w,d),B=Math.min(w,d),yaw=w>d?0:half
      box(x,h*.5,z,w-.07,h,d-.07,0x965e34,metal)
      for(let s of [-1,1]){
        const {b}=local(x,z,yaw+(s===1?0:pi))
        for(let j=0;j<7;j++)b(0,.083+j*(h-.19)/6,B*.5-.01,L-.09,.15,.08,0xb78353,metal)
        for(const a of [-1,1])b(a*(L/2-.13),h/2,B/2,.21,h,.098,dark,metal)
        b(0,.91,B/2+.067,L*.57,.89,.031,0xffffff,mosaic,1.63)
        b(0,.43,B/2+.065,L*.57,.095,.04,coral)
      }
      for(let k=0;k<3;k++){
        const u=(k-1)*L/3,a=local(x,z,yaw)
        a.b(u,h+.026,0,L/3-.083,.096,B-.21,dark)
        for(let j=0;j<8;j++){
          const [px,py,pz]=a.p(u+range(-.31,.31),h+.14,range(-.66,.66))
          add(ball,px,py,pz,.13,.12,.13,[0xdb7426,0x8aa32e,0xba3821][k],solid)
        }
      }
    }else if(kind==='sundial'){
      add(tube,x,.21,z,4.1,.42,4.1,tan,plaster)
      add(tube,x,.87,z,3.62,.97,3.62,0xffffff,mosaic,null,1.71)
      add(tube,x,1.33,z,3.86,.17,3.86,cream,plaster)
      add(tube,x,1.42,z,3.47,.026,3.47,blue,solid)
      for(let j=0;j<24;j++){
        const a=pi*j/12
        box(x+Math.sin(a)*1.41,1.44,z+Math.cos(a)*1.41,.069,.04,j%3 ? .29 : .5,gold,solid,a)
      }
      const needle=new T.ConeGeometry(.18,.78,6)
      add(needle,x,1.79,z,1,1,1,gold,solid)
    }else facade(o,index)
  }
  function scenery(){
    for(const side of [-1,1]){
      arch(0,side*12,0,8,5.2,8.3)
      arch(side*23,0,half,7,4.2,6.8)
    }
    const pennant=new T.ConeGeometry(.16,.41,4).rotateZ(pi)
    for(let j=0;j<4;j++){
      const yaw=j*half,span=j%2?D:W,f=(j%2?W:D)/2
      const {p,b,line,card}=local(0,0,yaw)
      b(0,1.55,f+.29,span+.98,3.19,.62,tones[j],plaster)
      b(0,.57,f+.053,span,1.15,.14,tan)
      b(0,1.09,f-.025,span,.23,.051,0xffffff,mosaic,1.45)
      b(0,3.17,f+.21,span+.75,.21,.93,cream)
      for(let u=-span/2;u<span/2;u+=2){
        b(u,3.46,f+.28,.85,.59,.55,tones[j])
        if(u%10===0||Math.abs(u)%10===5){
          b(u,1.89,f+.05,.68,3.85,.61,tan)
          b(u,3.83,f+.05,.88,.22,.71,cream)
        }
      }
      for(let u=-span*.5+2;u<span*.5;u+=8.4){
        const h=range(4.8,11.3),t=tones[Math.floor(rand()*4)]
        b(u,h*.5,f+7,8.24,h,7,t,far)
        b(u,h-.08,f+7,8.51,.21,7.25,cream,far)
        for(let v=-2.7;v<=2.7;v+=1.8){
          panel(...p(u+v,h-1.58,f+3.48),.81,1.31,yaw+pi,cream,lattice)
          b(u+v,h-2.3,f+3.45,1.02,.14,.27,cream,far)
        }
        if(rand()>.5)b(u,h+1,f+8,4,2,4,tan,far)
      }
      for(let i=-1;i<=1;i++){
        const px=i*span*.33
        const [a,,l]=p(px,0,f+2.43)
        palm(a,l,0,range(7.2,11.2))
      }
      const center=j%2?10:-13
      const [x,,z]=p(center,0,f+18)
      b(center,6.75,f+18,16,13.5,14,cream,far)
      cupola(x,13.4,z,6,j%2?blue:turquoise)
      for(const side of [-1,1]){
        const u=center+side*10
        const [mx,,mz]=p(u,0,f+14)
        b(u,9,f+14,3.5,18,3.5,tan,far)
        b(u,16.7,f+14,4.31,.48,4.31,cream,far)
        b(u,17.96,f+14,3.6,.56,3.6,0xffffff,mosaic,1.4)
        b(u,19.4,f+14,2.3,2.5,2.3,cream,far)
        cupola(mx,20.65,mz,1.35,turquoise)
      }
      // Sagging lines of coloured flags between the arcade and side stalls.
      const a=j%2?12:23
      for(const s of [-1,1])b(a*s,6.82,6.8+s*1.8,.085,2,.085,dark,solid)
      let last=p(-a,7.7,5)
      for(let k=1;k<=40;k++){
        const t=k/40,point=p((2*t-1)*a,7.7-Math.sin(t*pi)*2.46,5+t*3.6)
        spar(last,point,.025,dark,solid)
        add(pennant,point[0],point[1]-.2,point[2],1,1,1,[gold,coral,blue,cream,turquoise][k%5],solid,q.setFromAxisAngle(axis,rand()*pi))
        last=point
      }
    }
  }
  return {obstacle,scenery}
}
