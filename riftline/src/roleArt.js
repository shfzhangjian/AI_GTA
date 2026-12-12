import * as T from 'three'
import {ROLES,roleId} from './roles.js'

// A suit is baked once into the six existing rigid body sections. Decals, shells
// and luminous details reuse their original two materials and all animation pivots.
const cache=new WeakMap(), sources=new WeakMap(), signals=new Map()
const cube=new T.BoxGeometry(), disc=new T.CylinderGeometry(.5,.5,1,12)
const bright=-1, dark=0x101823, graphite=0x293444, silver=0xc8d4df, frost=0xeef8ff
const tones=[
  [0xe69437,0x71452d,0x9a907d],
  [0x29b8e6,0x1b4d6d,0x7a9dbc],
  [0x40b990,0x246856,0xd7ebe1],
  [0x9671d4,0x45326e,0x9281bc]
]

function suitBuilder(src,role,signal,origin,name){
  const position=[],indices=[],normal=[],uv=[],color=[]
  const base=src.attributes, tone=new T.Color(tones[role][2])
  const v=new T.Vector3(), n=new T.Vector3(), e=new T.Euler(), c=new T.Color()
  const replacePanel=signal&&name.startsWith('Arm')
  for(let i=0;!replacePanel&&i<base.position.count;i++){
    position.push(base.position.getX(i),base.position.getY(i),base.position.getZ(i))
    normal.push(base.normal.getX(i),base.normal.getY(i),base.normal.getZ(i))
    uv.push(base.uv.getX(i),base.uv.getY(i))
    const a=base.color
    const r=a.getX(i),g=a.getY(i),b=a.getZ(i),l=(r+g+b)/3
    const mix=role===2?2.6:1.45
    if(signal)color.push(1,1,1)
    else color.push(r*.48+l*tone.r*mix,g*.48+l*tone.g*mix,b*.48+l*tone.b*mix)
  }
  for(let i=0;!replacePanel&&i<src.index.count;i++)indices.push(src.index.getX(i))
  function ink(t){
    if(signal!==(t===bright))return false
    c.setHex(signal?0xffffff:t)
    return true
  }
  function put(x,y,z,N){
    position.push(x*.001-origin.x,y*.001-origin.y,z*.001-origin.z)
    normal.push(N.x,N.y,N.z)
    uv.push((x+z)*.0065,(y+z)*.0065)
    color.push(c.r,c.g,c.b)
  }
  function stamp(geo,x,y,z,w,h,d,t,ax=0,ay=0,az=0){
    if(!ink(t))return
    const a=geo.attributes, offset=position.length/3
    e.set(ax,ay,az)
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i)
      v.set(v.x*w,v.y*h,v.z*d).applyEuler(e)
      n.fromBufferAttribute(a.normal,i).applyEuler(e)
      put(x+v.x,y+v.y,z+v.z,n)
    }
    for(let i=0;i<geo.index.count;i++)indices.push(offset+geo.index.getX(i))
  }
  const box=(...args)=>stamp(cube,...args)
  const circle=(x,y,z,r,d,t)=>stamp(disc,x,y,z,r*2,d,r*2,t,Math.PI/2)
  const drum=(x,y,z,r,d,t)=>stamp(disc,x,y,z,r*2,d,r*2,t,0,0,Math.PI/2)
  // Bevelled convex plaques. Optional depth values at the corners give each
  // profile a different sweep without scaling or deforming the underlying GLB.
  const h1=new T.Vector3(),h2=new T.Vector3()
  function face(A,B,C,D){
    const start=position.length/3
    n.crossVectors(h1.subVectors(B,A),h2.subVectors(C,A)).normalize()
    for(const p of D?[A,B,C,D]:[A,B,C])put(p.x,p.y,p.z,n)
    indices.push(start,start+1,start+2)
    if(D)indices.push(start,start+2,start+3)
  }
  function plate(shape,z,d,t,lip=5){
    if(!ink(t))return
    let x=0,y=0,area=0
    const count=shape.length
    for(let i=0;i<count;i++){
      const p=shape[i],q=shape[(i+1)%count]
      x+=p[0]/count;y+=p[1]/count;area+=p[0]*q[1]-q[0]*p[1]
    }
    if(area>0)shape=shape.slice().reverse()
    const a=shape.map(([u,v,w=0])=>new T.Vector3(u,v,z+w+d))
    const b=shape.map(([u,v,w=0])=>new T.Vector3(u,v,z+w+lip))
    const f=shape.map(([u,v,w=0])=>new T.Vector3(u+(x-u)*lip*.016,v+(y-v)*lip*.016,z+w))
    for(let i=0;i<count;i++){
      const j=(i+1)%count
      if(i>0&&j>0){
        face(f[0],f[i],f[j])
        face(a[0],a[j],a[i])
      }
      face(a[i],a[j],b[j],b[i])
      if(lip)face(b[i],b[j],f[j],f[i])
    }
  }
  const mark=(x,y,z,size,t)=>{
    box(x,y,z,size,size*.33,8,t)
    box(x,y,z-1,size*.33,size,9,t)
  }
  function output(){
    const g=new T.BufferGeometry()
    for(const [key,array,stride] of [['position',position,3],['normal',normal,3],['color',color,3],['uv',uv,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(array,stride))
    g.setIndex(indices)
    return g
  }
  return {plate,box,circle,drum,mark,output}
}

function decorate(name,role,b){
  const {plate,box,circle,drum,mark}=b
  const [crest,shade]=tones[role]
  const side=name.endsWith('L')?-1:1
  const mirrored=(s,points)=>points.map(([x,y,z])=>[s*x,y,z])
  if(name==='Head'){
    if(role===0){
      plate([[-157,1767],[-142,1853],[-80,1893],[80,1893],[142,1853],[157,1767]],-233,286,crest,12)
      plate([[-157,1752],[-134,1780],[134,1780],[157,1752],[105,1733],[-105,1733]],-261,76,dark,6)
      box(0,1825,-95,43,143,305,shade)
      box(0,1834,-251,24,58,12,bright)
      plate([[-101,1669],[101,1669],[63,1574],[-63,1574]],-234,97,graphite,8)
      for(let j=0;j<3;j++)box(0,1604+j*19,-237,72+j*10,8,10,dark)
      for(let s of [-1,1]){
        box(s*128,1703,-162,42,130,130,shade,0,0,s*.13)
        drum(164*s,1729,-65,83,51,dark)
        drum(191*s,1729,-65,57,10,crest)
        box(s*97,1644,-219,33,79,38,crest,0,0,-.32*s)
        box(s*115,1704,-221,19,44,17,bright)
      }
    }else if(role===1){
      for(let s of [-1,1]){
        const m=q=>mirrored(s,q)
        plate(m([[65,1831],[161,1992,83],[183,1838,55],[149,1751],[87,1765]]),-138,93,graphite,6)
        plate(m([[89,1822],[154,1951,62],[160,1831,33],[138,1791]]),-148,24,crest,4)
        plate(m([[117,1841],[153,1925,39],[144,1840,20]]),-151,19,bright,0)
        plate(m([[1,1750],[92,1825,67],[145,1770,55],[118,1727,18]]),-244,85,shade,6)
        plate(m([[98,1681],[164,1734,38],[131,1610,56],[44,1586,20]]),-216,62,crest,7)
        box(s*95,1680,-218,17,93,15,dark,0,0,-s*.72)
        box(s*115,1632,-183,47,10,26,bright,0,0,s*.44)
        drum(s*153,1726,-78,39,38,crest)
        drum(s*176,1726,-78,23,13,bright)
      }
      plate([[-77,1782],[-42,1826],[42,1826],[77,1782],[0,1737]],-265,60,dark,5)
      plate([[-66,1671],[0,1698],[66,1671],[34,1593],[-34,1593]],-237,57,graphite,5)
      plate([[-31,1657],[31,1657],[0,1620]],-240,6,bright,0)
    }else if(role===2){
      plate([[-157,1711],[-144,1817],[-84,1879],[84,1879],[144,1817],[157,1711],[122,1696],[-122,1696]],-177,263,frost,12)
      plate([[-147,1737],[-132,1797],[-70,1857],[70,1857],[132,1797],[147,1737]],-270,123,frost,12)
      box(0,1797,-273,72,71,12,shade)
      mark(0,1797,-282,50,0x8bffd7)
      plate([[-99,1649],[0,1675],[99,1649],[59,1583],[-59,1583]],-235,81,silver,8)
      for(let s of [-1,1]){
        drum(s*143,1713,-87,88,55,shade)
        drum(s*173,1713,-87,66,26,frost)
        drum(s*188,1713,-87,35,11,bright)
        box(s*128,1695,-186,32,108,75,frost,0,0,-s*.19)
        box(s*93,1617,-210,48,97,51,crest,0,0,-s*.51)
        box(s*40,1630,-237,33,11,12,shade)
      }
    }else{
      for(let s of [-1,1]){
        const m=q=>mirrored(s,q)
        for(let j=0;j<3;j++){
          const y=1815-j*41
          plate(m([[76,y], [193+j*14,y+95,202],[163+j*10,y-12,166],[118,y-56]]),-140+j*13,65,j===1?crest:shade,5)
        }
        plate(m([[0,1712],[62,1836,95],[162,1790,112],[113,1732,40]]),-264,92,graphite,6)
        plate(m([[0,1721],[104,1773,48],[117,1765,53],[17,1711]]),-268,17,bright,0)
        plate(m([[127,1697],[167,1751,66],[162,1627,69],[70,1582,42]]),-221,51,shade,6)
        box(s*128,1664,-209,22,63,17,crest,0,0,-s*.26)
      }
      plate([[-68,1667],[0,1717],[68,1667],[0,1548]],-251,73,shade,5)
      plate([[-25,1675],[0,1691],[25,1675],[0,1596]],-256,9,crest,1)
    }
  }else if(name.startsWith('Arm')){
    const s=side,m=q=>mirrored(s,q)
    if(role===0){
      plate(m([[172,1450],[206,1557],[321,1567],[425,1492],[449,1330],[330,1291],[200,1349]]),-138,246,shade,12)
      plate(m([[184,1474],[213,1562],[321,1573],[423,1495],[436,1399],[305,1368],[222,1395]]),-158,241,crest,10)
      box(316*s,1432,-177,146,32,18,dark,0,0,s*.07)
      box(316*s,1432,-187,102,16,10,bright,0,0,s*.07)
      for(let i=0;i<3;i++)box((320+31*i)*s,1343,-146,19,43,20,silver,0,0,s*.24)
      box(s*417,1416,-37,25,95,116,graphite,0,0,s*.12)
    }else if(role===1){
      plate(m([[208,1480],[332,1549,31],[385,1586,137],[340,1375],[261,1398]]),-151,147,shade,7)
      plate(m([[207,1480],[314,1529,12],[363,1556,84],[332,1451],[263,1411]]),-167,61,crest,5)
      for(let i=0;i<2;i++){
        box((303+i*17)*s,1451,-172,10,54,10,bright,0,0,-s*.45)
        box(336*s,1414-i*22,-60,25,10,115,crest,.36,0,0)
      }
    }else if(role===2){
      plate(m([[188,1396],[194,1476],[256,1543],[331,1516],[382,1434],[341,1347],[259,1350]]),-154,180,frost,12)
      circle(s*287,1443,-161,59,14,shade)
      mark(s*287,1443,-174,73,0x8bffd7)
      box(361*s,1406,-50,33,115,128,crest,0,0,s*.18)
      box(290*s,1504,-156,47,12,17,bright)
    }else{
      for(let i=0;i<3;i++){
        const y=1461-i*48
        plate(m([[179,y+10],[274,y+76],[405-i*11,y+117,75],[360-i*14,y+17],[257,y-33]]),-168+i*9,147,i===0?crest:i===2?shade:graphite,7)
        box((318-i*11)*s,y+18,-171+i*9,67,11,12,bright,0,0,.37*s)
      }
    }
  }else if(name==='Body'){
    for(let s of [-1,1]){
      const m=q=>mirrored(s,q)
      plate(m([[6,1408],[143,1486,20],[183,1432,13],[119,1342],[6,1321]]),-217,71,role===2?frost:shade,7)
      box(s*86,1405,-231,118,17,12,crest,0,0,s*.38)
      box(s*112,1087,-142,48,62,41,role===2?frost:shade)
      if(role===0){
        box(s*177,1399,128,118,314,173,dark)
        box(s*184,1437,177,123,225,96,crest)
        box(s*183,1490,223,79,23,12,bright)
        box(s*123,1507,-28,91,83,220,graphite,0,0,s*.23)
      }else if(role===1){
        plate(m([[71,1292],[123,1502],[265,1641,122],[183,1356,94]]),101,79,shade,7)
        box(s*95,1299,244,36,213,43,crest,0,0,-s*.16)
        box(s*95,1309,266,13,129,8,bright,0,0,-s*.16)
      }else if(role===2){
        box(s*143,1348,144,91,281,143,frost)
        box(s*132,1351,226,74,223,64,crest)
        box(s*131,1342,258,37,138,11,bright)
        box(s*149,1261,-173,35,219,48,crest)
      }else{
        for(let i=0;i<2;i++){
          plate(m([[74,1300],[145,1516],[252+i*82,1755-i*102,143],[215+i*51,1437,77]]),89+i*24,87,i===0?shade:crest,7)
          box(s*(149+i*43),1486,252,25,132,14,bright,0,0,-s*.37)
        }
      }
    }
    if(role===2){
      box(0,1380,249,171,178,30,shade)
      mark(0,1380,268,117,0x8bffd7)
    }
    box(0,1402,-231,77,66,15,graphite)
    if(role===2)mark(0,1402,-239,46,0x8bffd7)
    else for(let i=-1;i<=1;i++)box(i*18,1402,-242,11,32-6*i,9,bright,0,0,-.34)
    box(0,1009,-137,57,26,10,crest)
  }else if(name.startsWith('Leg')){
    const s=side,z=s<0?-309:-190
    box(146*s,498,z,113,62,15,role===2?frost:shade)
    box(146*s,504,z-10,74,17,10,crest)
    box(262*s,742,s<0?-153:-31,18,66,89,role===2?frost:shade,.21)
    box(272*s,732,s<0?-153:-31,6,28,46,crest,.21)
  }
}

export function dress(figure,role,ally=true){
  const id=roleId(role)
  for(const name of ['Head','ArmL','ArmR','Body','LegL','LegR']){
    const node=figure.getObjectByName(name)
    if(!node)continue
    node.traverse(mesh=>{
      if(!mesh.isMesh||!['Signal','Carbon'].includes(mesh.material.name))return
      const signal=mesh.material.name==='Signal'
      const src=sources.get(mesh.geometry)??mesh.geometry
      let variants=cache.get(src)
      if(!variants){variants=[];cache.set(src,variants)}
      if(!variants[id]){
        const b=suitBuilder(src,id,signal,node.position,name)
        decorate(name,id,b)
        variants[id]=b.output()
        sources.set(variants[id],src)
      }
      mesh.geometry=variants[id]
      if(signal){
        const key=ally?id:-1
        if(!signals.has(key)){
          const material=mesh.material.clone()
          material.name='Signal'
          material.color.setHex(0x151d27)
          material.emissive.set(ally?ROLES[id].color:0xff1b0d)
          material.emissiveIntensity=ally?1.38:2.36
          signals.set(key,material)
        }
        mesh.material=signals.get(key)
      }
    })
  }
  return figure
}
