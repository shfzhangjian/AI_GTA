// Borgo Aurelia. A market on one loop and a grape courtyard on the other.
export function bellaMap(arena) {
  return arena(4,'钟楼镇',64,58,[-12,4,17,-29,30,-1],(pair,add)=>{
    pair('villa',-24,-17.5,9,9,7.6,0)
    pair('villa',-10.5,-18,10,8,9.8,2)
    pair('villa',6,-18,7,9,6.8,4)
    pair('villa',21,-16,13,7,8,1)
    pair('villa',-27,-4,10,9,9.4,5)
    pair('villa',-16,-1.5,5,15,7.2,3)
    pair('villa',-25,7.5,7.5,7,6.5,1)
    pair('villa',-1,-9.5,12,4.5,7.25,0)
    pair('villa',9,-6.5,6,6.5,9.1,4)
    add('campanile',-5.75,-3.35,5.1,5.1,14.8)
    add('basin',1,.45,3.8,3.8,.89)
    add('cascade',1,.45,.76,.76,2.7)
    pair('garden',-.8,-20.5,1.35,5.8,1.26)
    pair('garden',-22,-11.85,4,1.3,1.25)
    pair('garden',-9.8,1.95,3.1,1.2,1.25)
    pair('garden',-29.25,1.95,4.4,1.2,1.38)
    pair('stand',15.05,-9,3.6,2.1,2.13)
    add('stand',8.9,2.8,3.35,2.35,2.05)
    add('stand',-10.3,-3.85,2.32,2.35,2.05)
    pair('stand',-20.9,-6.65,2.15,2.25,1.25)
    pair('stand',-9,-12.6,2.6,1.8,1.42)
    pair('garden',29.6,-14.3,1.6,4.4,1.4)
    pair('garden',19.25,-3.4,1.35,4.3,1.19)
    add('stand',-5.5,1,3.3,1.7,1.33)
    add('garden',3.35,5.85,4,1.25,1.24)
  })
}

// All of the patterned plaster details, glass and shutters share a local atlas.
function fresco(T,rand) {
  const page=document.createElement('canvas'),r=page.getContext('2d')
  page.width=page.height=1536
  function rect(x,y,w,h,c){r.fillStyle=c;r.fillRect(x,y,w,h)}
  function disk(x,y,s,c){r.fillStyle=c;r.beginPath();r.arc(x,y,s,0,Math.PI*2);r.fill()}
  function stroke(x,y,a,b,w,c){r.beginPath();r.moveTo(x,y);r.lineTo(a,b);r.lineWidth=w;r.strokeStyle=c;r.stroke()}
  const chalk='#f9e0ae',brown='#482f28',black='#1c2931'
  function arch(x,y,w,h,c){
    const a=w/2
    r.beginPath();r.arc(x+a,y+a,a,Math.PI,2*Math.PI);r.lineTo(x+w,y+h);r.lineTo(x,y+h);r.fillStyle=c;r.fill()
  }
  const pick=a=>a[Math.floor(rand()*a.length)]
  for(let i=0;i<16;i++){
    r.save();r.translate((i%4)*384,Math.floor(i/4)*384);r.scale(1.5,1.5)
    r.beginPath();r.rect(0,0,256,256);r.clip()
    if(i<4){
      const c=['#346d60','#835541','#496580','#667450'][i]
      rect(56,5,144,248,chalk);rect(66,16,124,229,black)
      for(let x of [71,133])for(let y of [22,94,166]){
        rect(x,y,52,67,y===22?'#58747c':'#36434b');rect(x,y,47,61,y===22?'#3b535c':'#24303b')
        stroke(x+6,y+8,x+7,y+54,3,'#ffffff28')
      }
      for(let x of [1,195]){
        rect(x,12,60,232,black);rect(x+3,15,55,225,c)
        for(let j=0;j<17;j++){
          const y=25+j*12;rect(x+9,y,43,4,'#11182689');rect(x+9,y+5,43,2,'#ffffff40')
        }
        for(let y of [35,211])rect(x+(x>100?0:43),y,17,5,black)
      }
    }else if(i===4||i===5){
      arch(5,4,246,256,chalk);arch(20,14,216,260,black);arch(29,22,198,260,i===4?brown:'#23433b')
      for(let x=39;x<222;x+=18)rect(x,83,2,174,black)
      for(let x of [38,133]){
        for(let y of [102,177]){
          rect(x,y,84,63,'#100d1155');rect(x+6,y+5,73,52,'#ffeaa11c')
          rect(x+12,y+10,60,41,'#25140966')
        }
        disk(x+42,145,8,'#bb9459');disk(x+42,143,4,chalk)
      }
      rect(126,88,4,169,'#150d0b');rect(44,78,168,7,'#251c19')
      for(let j=-2;j<=2;j++)stroke(128,79,128+j*25,34+5*j*j,4,black)
      rect(110,1,36,24,'#e7c8a0')
    }else if(i===6){
      arch(5,2,246,270,chalk);arch(22,16,212,260,brown);arch(32,22,192,260,black)
      rect(121,49,14,68,'#93694e');rect(94,88,68,32,'#b09b62')
      r.fillStyle='#cfb87e';r.beginPath();r.moveTo(99,110);r.lineTo(81,176);r.lineTo(175,176);r.lineTo(157,110);r.fill()
      disk(128,181,13,'#87633f');rect(71,172,114,10,'#efcf8f')
      rect(13,229,229,27,'#4e3c2e')
    }else if(i===7){
      for(const [s,c] of [[126,brown],[119,chalk],[109,'#a68255'],[105,'#ffefd2']])disk(128,128,s,c)
      for(let j=0;j<60;j++){
        r.save();r.translate(128,128);r.rotate(j*Math.PI/30)
        rect(-2,-101,j%5?2:5,j%5?5:15,brown)
        if(j%5===0){
          r.fillStyle=black;r.font='bold 22px Georgia';r.textAlign='center'
          r.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j/5],0,-62)
        }
        r.restore()
      }
      stroke(128,128,78,96,10,black);stroke(128,128,183,62,6,black);disk(128,128,8,'#a0392a')
    }else if(i===8){
      for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=8){
        rect(x,y,8,32,pick(['#b4502e','#c36038','#ac4f27','#cd724f']))
        rect(x,y,2,32,'#4e2b1d65');rect(x+2,y,2,32,'#ffc48b6c')
        rect(x,y,8,4,'#4b221963')
      }
    }else if(i===9){
      for(let j=0;j<16;j++){
        const x=21+j*14, h=40+rand()*190
        stroke(x,0,x+6,h,3,'#614f28')
        for(let k=0;k<h/5;k++){
          let y=k*5
          disk(x+rand()*16-8,y,4+rand()*8,pick(['#426126','#598030','#819942','#344d25','#a3b33f']))
        }
        if(j%3===0)for(let n=0;n<10;n++)disk(x+rand()*12,h-16+rand()*21,4,pick(['#553f66','#35273b','#86628c']))
      }
    }else if(i<14){
      rect(0,0,256,256,i%2?'#643a2e':'#224940');rect(5,12,246,232,chalk);rect(8,20,240,215,i%2?'#813828':'#1e443b')
      r.fillStyle=chalk;r.font='bold 90px Georgia';r.textAlign='center'
      r.fillText(['GELATO','FORNO','VINO','CAFFÈ'][i-10],128,157,210)
      for(let x of [18,238])disk(x,128,4,chalk)
    }else if(i===14){
      for(let y=0;y<256;y+=32)for(let x=-(y%64?0:30);x<256;x+=64){
        rect(x,y,64,32,'#7e6656');rect(x+2,y+1,60,29,pick(['#b89774','#947d68','#ac9073','#b2987e']))
        rect(x+2,y+1,59,3,'#ecd4af7a')
      }
    }else{
      for(let j=0;j<120;j++)disk(rand()*256,201-rand()*137,9+rand()*26,pick(['#587c39','#39542c','#597432']))
      for(let j=0;j<61;j++)disk(8+rand()*240,23+rand()*123,7+rand()*13,pick(['#d22a4c','#f37e83','#f0d8bc','#db4954']))
    }
    for(let j=0;j<1350;j++){
      r.globalCompositeOperation='source-atop';rect(rand()*256,rand()*256,1+rand()*1.5,1+rand()*3,rand()>.5?'#2719092a':'#ffffff1b')
    }
    r.restore()
  }
  const atlas=new T.CanvasTexture(page)
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
  return new T.MeshLambertMaterial({vertexColors:true,alphaTest:.43,map:atlas})
}

export function bellaArt(ctx){
  const {T,W,D,box,panel,add,spar,metal,solid,far,emit,rand,range,tube}=ctx
  const pi=Math.PI,stone=0xf1d0a0,iron=0x3d3b32,wood=0x845435,brick=0xa94c2e
  const walls=[0xebbf84,0xd58165,0xf2deac,0xe0a75d,0xbfced0,0xdb8c5d,0xf6d29c]
  const cloth=[0xac4036,0x427065,0xe1a34a,0x507789]
  const atlas=fresco(T,rand)
  const tex=i=>[i%4*.25+.001,.75-Math.floor(i/4)*.25+.001,.248,.248]
  const cone=new T.CylinderGeometry(.05,.5,1,9),pot=new T.CylinderGeometry(.5,.36,1,8)
  const leaves=new T.IcosahedronGeometry(.58,0)
  const roof=new T.BufferGeometry()
  roof.setAttribute('position',new T.Float32BufferAttribute([
    -.5,0,.5, .5,0,.5, .5,1,0, -.5,1,0,
    -.5,0,-.5, .5,0,-.5, .5,1,0, -.5,1,0],3))
  roof.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2))
  roof.setIndex([0,1,2,0,2,3,4,6,5,4,7,6]);roof.computeVertexNormals()
  const gable=new T.BufferGeometry()
  gable.setAttribute('position',new T.Float32BufferAttribute([0,0,.5,0,0,-.5,0,1,0,0,0,.5,0,0,-.5,0,1,0],3))
  gable.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1,0,0,1,0,.5,1],2))
  gable.setIndex([0,1,2,3,5,4]);gable.computeVertexNormals()
  function facade(o,side){
    const u=side*pi/2,a=Math.cos(u),b=Math.sin(u),f=(side%2?o.w:o.d)*.5
    function pos(i,y,v){return [o.x+i*a+(f+v)*b,y,o.z-i*b+(f+v)*a]}
    return {L:side%2?o.d:o.w,pos,
      block:(i,y,v,w,h,d,c,m=metal)=>box(...pos(i,y,v),w,h,d,c,m,u),
      art:(i,y,v,w,h,id)=>panel(...pos(i,y,v),w,h,u,0xffffff,atlas,tex(id))}
  }
  function house(o,k){
    const {x,z,w,d,h,style:s}=o, tint=walls[s%walls.length], rise=Math.min(d*.22,1.7)
    box(x,h*.5,z,w,h,d,tint,metal)
    box(x,.35,z,w+.09,.69,d+.09,0xb59a7a,metal)
    box(x,h-.21,z,w+.28,.22,d+.28,stone,solid)
    box(x,h-.035,z,w+.53,.16,d+.5,brick,metal)
    add(roof,x,h,z,w+.44,rise,d+.44,0xffffff,atlas,null,0,tex(8))
    for(let a of [-1,1])add(gable,x+a*(w/2+.015),h,z,1,rise,d,tint,metal)
    box(x,h+rise,z,w+.51,.2,.21,brick,metal)
    box(x+w*.31,h+rise*.75,z-d*.23,.65,rise*1.3,.62,0xc57955,metal)
    box(x+w*.31,h+rise*1.4,z-d*.23,.83,.24,.82,brick,metal)
    for(let a=0;a<4;a++){
      const {L,block,art,pos}=facade(o,a)
      const n=Math.max(2,Math.floor(L/2.55)),slot=Math.floor(n/2)
      art(0,.36,.052,L,.7,14)
      block(0,3.21,.035,L,.12,.14,stone)
      for(let j=0;j<n;j++){
        const at=(j+.5)*L/n-L/2
        if(j===slot)art(at,1.42,.085,1.75,2.85,4+(s%2))
        else{
          art(at,1.81,.064,Math.min(L/n-.18,2.12),1.88,s%4)
          block(at,.91,.1,1.3,.13,.21,stone)
        }
        const count=h>8.6?2:1
        for(let t=0;t<count;t++){
          let y=3.26+(h-3.26)*(t+.5)/count
          art(at,y,.04,Math.min(L/n-.13,2.24),1.96,(s+1)%4)
          block(at,y-.94,.12,1.42,.13,.29,stone)
          if((k+j+a+t)%3===0){
            block(at,y-.81,.27,1.21,.28,.28,brick)
            art(at,y-.47,.37,1.32,.59,15)
          }
        }
      }
      const mid=(slot+.5)*L/n-L/2
      if((a+s)%2===0){
        const width=Math.min(3.6,L*.58),stripe=width/9
        for(let j=-4;j<=4;j++){
          const col=j%2?0xffe6b7:cloth[(k+a)%4]
          spar(pos(mid+j*stripe,3.15,0),pos(mid+j*stripe,2.74,1.04),stripe+.01,col,metal,.096)
          block(mid+j*stripe,2.66,1.02,stripe+.01,.2,.055,col)
        }
        block(mid,3.48,.09,2.32,.52,.16,wood)
        art(mid,3.48,.18,2.32,.52,10+k%4)
      }else{
        block(mid,2.89,.14,.12,.23,.35,iron)
        block(mid,2.69,.3,.19,.37,.21,0xffc979,emit)
      }
      if((a+k)%3===0)art(-L*.25,h-1.26,.16,L*.42,2.38,9)
    }
  }
  function tower(o){
    const {x,z,w,d,h}=o
    box(x,h/2,z,w,h,d,0xdca75f,metal)
    for(const y of [.45,3.72,6.75,10.34,13.91,14.61]){
      box(x,y,z,w+.33,y===.45?.86:.22,d+.33,stone,metal)
      box(x,y+.16,z,w+.17,.13,d+.17,0x9b6445,solid)
    }
    for(const i of [-1,1])for(const j of [-1,1]){
      box(x+i*2.39,7.35,z+j*2.39,.47,14.63,.47,0xe7cb94,metal)
      for(let y=0;y<6;y++)box(x+i*2.39,.5+y*.57,z+j*2.39,.58,.53,.58,stone,metal)
    }
    for(let a=0;a<4;a++){
      const {art,block}=facade(o,a)
      art(0,1.75,.21,2.68,3.51,4)
      art(0,8.54,.035,3.16,3.16,7)
      for(const dir of [-1,1]){
        art(dir*.94,12.19,.04,1.84,2.97,6)
        block(dir*.73,5.2,.03,.39,1.64,.07,iron)
        block(dir*.73,4.41,.07,.63,.16,.21,stone)
      }
    }
    box(x,14.78,z,5.73,.32,5.73,brick,metal)
    const cap=new T.ConeGeometry(4.1,4.2,4)
    add(cap,x,16.96,z,1,1,1,0xcc5f35,metal,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),pi/4))
    for(const i of [-1,1])for(const j of [-1,1])
      spar([x+i*2.85,14.94,z+j*2.85],[x,19.1,z],.15,brick,solid)
    box(x,19.42,z,.08,1.1,.08,iron,solid)
    add(leaves,x,19.77,z,.45,.45,.45,0xffcd57,metal)
  }
  function obstacle(o,k){
    const {kind,x,z,w,d,h}=o
    if(kind==='villa')return house(o,k)
    if(kind==='campanile')return tower(o)
    if(kind==='basin'){
      box(x,.2,z,w,.4,d,0xc0a185,metal)
      box(x,.62,z,w-.45,.45,d-.45,0x3799b0,solid)
      for(let s of [-1,1]){
        box(x,.595,z+s*1.76,w,.59,.29,stone,metal)
        box(x+s*1.76,.595,z,.29,.59,d-.57,stone,metal)
      }
      for(let a=0;a<2*pi;a+=pi/4){
        const p=t=>[x+Math.cos(a)*t,.84+(1-t/1.37)*(1.21+t),z+Math.sin(a)*t]
        for(let j=1;j<=6;j++)spar(p(j*.195),p((j+1)*.195),.045,0x9edfe5,emit)
      }
    }else if(kind==='cascade'){
      add(tube,x,1.36,z,.57,2.65,.57,stone,metal)
      for(const y of [.98,1.79,2.37])add(pot,x,y,z,y===1.79?1.83:.93,.23,y===1.79?1.83:.93,0xcba574,metal)
      add(leaves,x,2.68,z,.45,.45,.45,0x599b92,solid)
    }else if(kind==='garden'){
      box(x,h*.43,z,w-.06,h*.86,d-.06,0xc39975,metal)
      box(x,h*.81,z,w,.13,d,stone,metal)
      const n=Math.ceil(Math.max(w,d)/.63)
      for(let i=0;i<n;i++){
        const a=(i+.5)/n-.5,b=x+(w>d?w*a:0),c=z+(d>w?d*a:0)
        add(leaves,b,h*.92,c,.95,.51,.89,i%2?0x68853a:0x577933,solid)
        add(leaves,b+.08,h*1.09,c,.36,.22,.31,i%2?0xff6864:0xf9cd48,solid)
      }
      for(let a=0;a<4;a++){
        const {art,L}=facade(o,a)
        const n=Math.ceil(L/1.3)
        for(let j=0;j<n;j++)art(-L*.5+L*(j+.5)/n,h*.953,.022,L/n,.55,15)
      }
    }else{
      box(x,h/2,z,w,h,d,0x966344,metal)
      for(const y of [.095,h*.47,h-.095])box(x,y,z,w+.03,.13,d+.03,0xcd955e,metal)
      for(let a=0;a<4;a++){
        const {L,block,pos}=facade(o,a)
        const n=Math.ceil(L/1.4)
        for(let j=0;j<n;j++){
          const t=-L/2+L*j/n
          block(t+.05,h/2,.035,.12,h,.09,wood)
          spar(pos(t+.11,.13,.033),pos(t+L/n-.05,h-.14,.033),.12,0xd39d6a,metal,.06)
        }
      }
      if(h>2)for(let j=0;j<9;j++)
        box(x+w*(j-4)/9,h+.02,z,w/9,.12,d+.12,j%2?0xffefc7:cloth[k%4],metal)
    }
  }
  function scenery(){
    // Radial market paving and summer festival garlands clear the walkable lanes.
    for(const [r,hue] of [[6.2,0xbe9774],[5.8,0xe7c195],[2.95,0xc9ab87]]){
      for(let i=0;i<36;i++){
        let a=i*pi/18
        box(1+r*Math.sin(a),.011,.45+r*Math.cos(a),r*.174,.015,.14,hue,solid,a)
      }
    }
    function garland(x,z,u,v,y){
      const dx=u-x,dz=v-z,L=Math.hypot(dx,dz),n=Math.round(L/.69)
      const p=t=>[x+dx*t,y-Math.sin(pi*t)*.7,z+dz*t]
      for(let i=0;i<n;i++){
        spar(p(i/n),p((i+1)/n),.027,iron,solid)
        let [cx,cy,cz]=p((i+.5)/n)
        box(cx,cy-.23,cz,.42,.5,.023,[0xe85838,0xffe7a2,0x36847e,0xf3b236][i%4],solid,-Math.atan2(dz,dx))
      }
    }
    garland(-13.6,-5,-8,-4,5.7)
    garland(-3.38,-3.2,6.3,-6,5.24)
    garland(-6.2,5.2,13.65,3.8,5.5)
    garland(-19.8,-14.2,-15.35,-17.3,5)
    garland(19.6,15.8,14.4,18.8,4.63)
    garland(-17,-8.85,-13.3,-14.2,4.56)
    garland(17,8.85,13.3,14.2,4.56)
    for(let i=0;i<4;i++){
      const a=i*pi/2,L=i%2?D:W,F=(i%2?W:D)/2
      const at=(u,v)=>[u*Math.cos(a)+v*Math.sin(a),v*Math.cos(a)-u*Math.sin(a)]
      const [x,z]=at(0,F+.27)
      box(x,.86,z,L+.48,1.72,.54,0xe2b88c,metal,a)
      box(x,1.73,z,L+.58,.17,.65,brick,metal,a)
      for(let u=-L/2+2;u<L/2;u+=5.3){
        const [px,pz]=at(u,F+.21)
        box(px,1,pz,.69,2.08,.66,stone,metal,a)
        add(pot,px,2.26,pz,.56,.51,.56,brick,metal)
        add(leaves,px,2.57,pz,.76,.52,.71,0x7d933e,solid)
        add(leaves,px,2.79,pz,.48,.32,.42,0xd84357,solid)
      }
      for(let u=-L/2;u<L/2;u+=6.1){
        const [bx,bz]=at(u,range(F+7,F+15)),h=range(3.9,9.7)
        box(bx,h/2,bz,7,h,7,walls[Math.floor(rand()*6)],far)
        add(roof,bx,h,bz,7.5,1.61,7.5,0xffffff,atlas,null,0,tex(8))
        for(let j=-1;j<=1;j++)panel(bx+j*2.14*Math.cos(a)-3.54*Math.sin(a),h-1.58,bz-j*2.14*Math.sin(a)-3.54*Math.cos(a),1.52,1.85,a+pi,0xffffff,atlas,tex(i))
      }
      for(let j=0;j<18;j++){
        const [cx,cz]=at(range(-L/2,L/2),range(F+1.35,F+4)),h=range(4.4,11)
        box(cx,1.3,cz,.24,2.6,.24,wood,far)
        add(cone,cx,h*.58+1.2,cz,1.75,h,1.75,[0x3e5937,0x506134,0x32503a][j%3],far)
      }
    }
    const hill=new T.SphereGeometry(.5,10,6)
    for(let i=0;i<19;i++){
      const a=i*pi*2/19,r=range(87,104)
      add(hill,r*Math.sin(a),-7,r*Math.cos(a),58,range(40,71),59,i%2?0x829980:0x81a497,far)
    }
  }
  return {obstacle,scenery}
}
