"""Starfall hero generator. Blender 5.2 background script. Args after -- are optional character keys."""
import sys, os, math, random, json, struct
import bpy, bmesh
from mathutils import Vector as V, Euler
from math import sin,cos,pi,tau,sqrt,radians as rad
from functools import lru_cache
HERE=os.path.dirname(os.path.abspath(__file__))
MODELS=os.path.join(HERE,'..','public','models')
os.makedirs(MODELS,exist_ok=True)
characters={
 'sun':('ca2443','ff7144','480e2d','fff1cc','ffb700','fff6a1','261a33','934341','ffb646'),
 'frost':('168cce','39d9ff','122260','e7fbff','23eeff','ebffff','c0e9ff','458ad0','12cbef'),
 'storm':('6332be','b581ff','1a123e','f6e6ff','c268ff','ffeaff','382165','c259ed','ec79ff'),
 'jade':('087c64','3cd997','0e2932','caffea','31ffaa','ebffc0','15363c','48bca6','23e6a8'),
 'moon':('352563','86488f','110f27','ecdafb','ff2086','ffbedc','201533','b73990','ff3785'),
 'ember':('f05a18','ffac39','3e2331','ffefd3','ff8a11','fff582','ae2f24','ffa331','32ffd1')
}
def init():
 global no_occlusion
 no_occlusion=set()
 global points, polys, colours, slots, smooths, bone_ids, rig, B, root, skinny, scale, main,light,shade,white,fx,hot,hair,tuft,iris,gold,pale,bronze,black,steel,skin,blush,mask
 points=[]; polys=[]; colours=[]; slots=[]; smooths=[]; bone_ids={}; rig={}
 bpy.ops.wm.read_factory_settings(use_empty=True)
 main,light,shade,white,fx,hot,hair,tuft,iris=characters[hero]
 gold,pale,bronze,black,steel='edac42','fff293','8f4624','13122a','6275a4'
 if hero=='frost': gold,pale,bronze,steel='a4e3ff','ffffff','4074a9','6b9add'
 if hero=='moon': gold,pale,bronze,steel='ee92be','fff1d9','713767','72548b'
 if hero=='storm': gold,pale,bronze,steel='e9bc6d','fff5c3','72407a','763787'
 if hero=='ember': gold,pale,bronze,steel='eb8644','ffdc72','854226','60657e'
 skin,blush='ffdabd','ff987a'
 skinny=hero in ('moon','storm','frost','ember')
 mask=hero=='jade'
 scale=1.32 if mask else .91 if skinny else 1.0
@lru_cache(maxsize=2048)
def col(c):
 if isinstance(c,tuple): return c
 def lin(v): return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
 return tuple(lin(int(c[i:i+2],16)/255.) for i in (0,2,4))
def mix(a,b,v=.5):return tuple(x*(1-v)+y*v for x,y in zip(col(a),col(b)))
def use(b):
 global B
 B=b
def joint(b,origin,parent=None):
 rig[b]=(V(origin),parent); bone_ids[b]=[]
 use(b)
def vertex(p,c):
 i=len(points); points.append(tuple(p)); colours.append((*col(c),1)); bone_ids[B].append(i);return i
def face(f,m=0,s=False):
 polys.append(f);slots.append(m);smooths.append(s)
def rows(rings,m=0,sm=True,caps=True):
 n=len(rings[0])
 if caps:face(rings[0][::-1],m);face(rings[-1],m)
 for r,t in zip(rings,rings[1:]):
  for j in range(n):
   k=(j+1)%n
   face((r[j],r[k],t[k],t[j]),m,sm)
def loft(data,m=0,n=12,sm=True,ph=0):
 # x, y, z, rx, ry, color
 rr=[]
 for x,y,z,rx,ry,c in data:
  rr.append([vertex((x+rx*sin(j*tau/n+ph),y-ry*cos(j*tau/n+ph),z),c) for j in range(n)])
 rows(rr,m,sm)
def ball(p,r,c,m=0,n=12,h=7,grad=None):
 x,y,z=p
 if isinstance(r,(float,int)):r=(r,r,r)
 rx,ry,rz=r
 loft([(x,y,z-rz*cos((i+.06)*pi/(h+.12)),rx*sin((i+.06)*pi/(h+.12)),ry*sin((i+.06)*pi/(h+.12)),mix(grad or c,c,min(1,2*i/h))) for i in range(h+1)],m,n,True)
def sweep(pts,rs,cs,m=0,n=7,sm=True,depth=1,d=(0,-1,0),ph=0):
 # Elliptical cross-sections normal to the sweep. Width is perpendicular to d.
 if not isinstance(rs,list):rs=[rs]*len(pts)
 if not isinstance(cs,list):cs=[cs]*len(pts)
 pp=list(map(V,pts)); rr=[];D=V(d)
 for i,(p,r,c) in enumerate(zip(pp,rs,cs)):
  a=(pp[min(i+1,len(pp)-1)]-pp[max(0,i-1)]).normalized()
  X=a.cross(D)
  if X.length<.01:X=a.cross(V((0,0,1)))
  X.normalize();Y=a.cross(X)
  rr.append([vertex(p+X*(r*cos(j*tau/n+ph))+Y*(r*depth*sin(j*tau/n+ph)),c) for j in range(n)])
 rows(rr,m,sm)
def line(pts,r,c,m=1,n=6):sweep(pts,r,c,m,n)
def plate(xz,y,c,th=.025,m=1,peak=.012,edge=None):
 # Faceted embossed plate, oriented front; optional alternating vertex depths.
 front=[vertex((x,(y[i] if isinstance(y,list) else y),z),c) for i,(x,z) in enumerate(xz)]
 g=sum((V(points[i]) for i in front),V((0,0,0)))/len(front)
 center=vertex(g+V((0,-peak,0)),edge or c)
 back=[vertex(V(points[j])+V((0,th,0)),c) for j in front]
 for i,a in enumerate(front):
  b=front[i-1];face((a,b,center),m);face((b,a,back[i],back[i-1]),m)
 face(back,m)
def diamond(x,y,z,w,h,c,m=1,border=None):
 if border:plate([(x,z+h*1.34),(x+w*1.4,z),(x,z-h*1.34),(x-w*1.4,z)],y+.007,border,.021,1,.006)
 plate([(x,z+h),(x+w,z),(x,z-h),(x-w,z)],y,c,.016,m,w*.42)
def ring(x,y,z,r,t,c,m=1,axis='z',aspect=1,n=20,k=5):
 rr=[]
 for i in range(n):
  a=i*tau/n; l=[]
  for j in range(k):
   b=tau*j/k; X=sin(a)*(r+t*cos(b)); Y=cos(a)*(r*aspect+t*cos(b)); Z=t*sin(b)
   l.append(vertex((x+X,y+Y,z+Z) if axis=='z' else (x+X,y+Z,z+Y) if axis=='y' else (x+Z,y+X,z+Y),c))
  rr.append(l)
 rows(rr+rr[:1],m,True,False)
def strip(pts,width,cs,m=0):
 sweep(pts,width,cs,m,6,False,.20)
def sp(s,xz):return [(x*s,z) for x,z in xz]
def side(s):return 'L' if s<0 else 'R'
def body():
 joint('Body',(0,0,.99))
 w=scale
 loft([(0,0,z,a*w,b,c)for z,a,b,c in [(.88,.15,.106,shade),(1,.201,.14,main),(1.13,.165,.118,shade),(1.24,.158,.104,black),(1.40,.209,.137,main),(1.53,.257,.143,light),(1.6,.213,.116,shade),(1.665,.100,.091,black)]],0,16)
 loft([(0,0,z,r,r*.88,c)for z,r,c in [(1.59,.086,blush),(1.78,.092,skin)]])
 # breastplate, layered collar and center medallion
 for s in (-1,1):
  def pl(ps,y,c,dep=.04,m=1,accent=None):plate([(s*x*w,z)for x,z in ps],y,c,dep,m,.018,accent)
  pl([(0,1.255),(.18,1.387),(.26,1.54),(.22,1.58),(.08,1.555),(0,1.51)],[-.144,-.121,-.079,-.079,-.16,-.171],white if hero in ('sun','frost') else shade,.052,1,light if hero=='frost' else main)
  pl([(0,1.414),(.10,1.507),(.25,1.57),(.162,1.487),(.217,1.49),(.10,1.409),(0,1.336)],[-.196,-.192,-.12,-.159,-.141,-.178,-.181],gold,.03,1,pale)
  pl([(0,1.410),(.098,1.467),(.144,1.485),(.123,1.446),(.052,1.420),(0,1.38)],[-.207,-.2,-.181,-.189,-.205,-.209],shade,.014)
  line([(s*.17*w,-.12,1.369),(s*.095*w,-.137,1.30),(0,-.145,1.248)],.011,gold)
  pl([(.08,1.10),(.115,1.17),(.156,1.267),(.164,1.145),(.13,1.09)],[-.12,-.106,-.09,-.09,-.109],gold)
  for i in range(2):
   pl([(0,1.228-.060*i),(.121,1.274-.061*i),(.12,1.234-.061*i),(0,1.177-.060*i)],[-.133,-.09,-.100,-.133],main,.026)
  # layered skirt plates
  for j in range(3 if hero in ('sun','jade') else 1):
   x=(.135+.023*j)*w;z=1.073-.081*j
   colr=main if (j==1) else shade
   def tps(mul):return [(s*(x+a*mul*w),z+b*mul)for a,b in [(-.062,0),(.071,.042),(.14,-.08),(.072,-.149),(-.027,-.105)]]
   plate(tps(1.08),[-.133,-.071,-.047,-.108,-.134],gold,.11,1)
   plate(tps(.89),[-.145,-.083,-.062,-.123,-.154],colr,.036,1,.016,main)
   if j==2:diamond(s*(x+.062),-.151,z-.063,.018,.036,fx,2)
 # sash
 for z,r,c,t in [(1.089,.193,gold,.015),(1.045,.205,shade,.039),(1.011,.21,gold,.013)]:ring(0,0,z,r*w,t,c,1,'z',.745/w)
 for s in (-1,1):
  for j in range(3):
   a=.45+j*.27
   ball((s*.223*w*sin(a),-.179*cos(a),1.048),.015,gold,1,7,4)
 # lower tabard
 end=.581 if hero in ('storm','frost','jade') else .706
 for f,c in ([(1,gold),(.89,main),(.71,shade)] if hero in ('sun','jade','frost') else []):
  strip([(0,-.15,1.04),(0,-.17-(1-f)*.053,.905),(0,-.205-(1-f)*.05,end+.10),(0,-.216-(1-f)*.05,end+(1-f)*.24)],[.117*f,.102*f,.092*f,.001],[c,c,c,light if c==shade else c],1 if c==gold else 0)
 if hero in ('sun','jade','frost'):diamond(0,-.235,end+.169,.035,.091,fx,2,gold)
 diamond(0,-.196,1.052,.064,.064,shade,1,gold)
 diamond(0,-.217,1.052,.033,.045,fx,2)
 ring(0,-.19,1.462,.075,.012,bronze,1,'y')
 diamond(0,-.218,1.458,.053,.087,fx,2,gold)
 diamond(0,-.246,1.47,.025,.043,hot,2)
 # tall scarf
 loft([(0,0,1.56,.142,.15,shade),(0,0,1.62,.16,.151,main),(0,0,1.664,.134,.124,light),(0,0,1.705,.117,.096,main)],0,14)
 ring(0,0,1.665,.137,.01,gold,1,'z',.91)
 for s in (-1,1):
  line([(0,-.16,1.565),(s*.109,-.12,1.618),(s*.142,0,1.656),(s*.11,.085,1.673)],.012,light,0)
 regalia()
 trim()
 joint('Cape',(0,.095,1.572),'Body')
 cloak()
 for s in (-1,1):finery(s)
def crescent(x,y,z,r,c=None,s=1):
 for k in [-1,1]:
  sweep([(x+r*dx*s,y,z+r*dz*k)for dx,dz in [(-.95,0),(-.88,.36),(-.64,.656),(-.287,.829),(.012,.855),(.414,.72)]],[r*u for u in [.223,.211,.193,.133,.09,.006]],c or gold,1,7,False,.56)
def cloak():
 if hero=='moon':
  for s in (-1,1):
   p=[(.031,.109,1.661),(.166,.196,1.67),(.28,.334,1.61),(.46,.449,1.533),(.651,.732,1.451+s*.104),(.934,.855,1.237+s*.141),(1.11,1.021,1.224+s*.191)]
   sweep(p,[.073,.089,.068,.08,.072,.064,.001],[shade,main,light,main,shade,main,fx],0,7,False,.32)
   sweep([(x,y-.019,z+.026)for x,y,z in p],[.005,.012,.009,.009,.008,.014,.001],[main,light,fx,light,fx,fx,hot],2,6,False,.52)
   for j in range(3):
    X=.088+j*.043
    sweep([(s*X,.08,1.016),(s*.191,.127,.951),(s*(X+.163),.152,.828),(s*(X+.265),.221,.629),(s*(X+.289),.36,.412+j*.075)],[.068,.087,.071,.045,.001],[shade,main,black,main,fx],0,6,False,.4)
  return
 if hero=='ember':
  # twin steam cylinders
  for s in (-1,1):
   x=s*.129
   loft([(x,.211,z,r,r,c)for z,r,c in [(.928,.054,shade),(1.03,.129,bronze),(1.094,.127,gold),(1.259,.111,shade),(1.462,.116,main),(1.531,.115,gold),(1.574,.093,bronze),(1.602,.061,gold),(1.753,.067,shade),(1.794,.078,black)]],1,10,False)
   for z in (1.073,1.256,1.435,1.704,1.785):ring(x,.211,z,.127 if z<1.55 else .075,.013,gold)
   for j in range(3):ring(x,.211,1.138+.092*j,.112,.014,iris,2)
   for j in [-1,1]:
    line([(x,.317,1.146),(s*.231,.277,1.079),(s*(.283+.052*j),.255,.914),(s*(.281+.039*j),.129,.891),(s*.199,.028,.949)],[.021,.027,.026,.025,.022],shade if j<0 else gold)
  return
 for s in (-1,1):
  r=1.25 if mask else .84 if skinny else 1.10
  L=.29 if hero in ('sun','storm','jade') else .55
  pts=[(s*.077,.107,1.57),(s*.156*r,.213,1.31),(s*.206*r,.318,.981),(s*.262*r,.40,.70),(s*.32*r,.492,L+.106),(s*.417*r,.525,L)]
  if L>.4:pts.pop(3)
  rad=[.115,.164,.196,.211,.196,.001] if L<.4 else [.115,.127,.151,.127,.001]
  sweep(pts,rad,[shade,main,shade,main,main,gold] if L<.4 else [shade,main,shade,main,gold],0,8,False,.22)
  for i in (1,-1):
   line([(x+s*i*w*.9,y+.019,z)for (x,y,z),w in zip(pts,rad)],.011,gold)
  if hero=='sun':
   # A pair of streaming fire pennants
   for j in range(2):
    p=[(s*.105,.15,1.593),(s*.283,.21,1.437),(s*.38,.33,1.176),(s*(.57+j*.067),.486,.938+j*.094),(s*(.638+j*.134),.609,.612+j*.19),(s*(.803+j*.167),.713,.54+j*.281)]
    sweep(p,[.069,.084,.073,.069,.063,.002],[light,main,main,main,fx,hot],0,6,False,.25)
    line([(x,y-.017,z)for x,y,z in p],[.003,.011,.008,.009,.017,.002],gold)
  if hero=='frost':
   # translucent-looking folded ice feathers
   for j in range(4):
    x=.229+j*.056
    p=[(s*.127,.139,1.576),(s*.246,.26,1.46),(s*(x+.118),.378,1.27),(s*(x+.213),.491,1.011+j*.088),(s*(x+.327),.599,.641+j*.145)]
    sweep(p,[.071,.087,.109,.077,.002],[shade,main,light,white,fx],0,7,False,.51)
    line([(a,b-.045,c)for a,b,c in p],[.013,.013,.011,.01,.002],fx,2)
  if hero=='storm':
   # floating silk shawl
   p=[(s*.077,.081,1.608),(s*.266,.213,1.557),(s*.567,.342,1.435),(s*.694,.387,1.238),(s*.73,.333,.997),(s*.716,.226,.799),(s*.789,.089,.618),(s*.927,.049,.623)]
   sweep(p,[.047,.069,.083,.085,.077,.057,.051,.001],[white,light,main,shade,main,light,fx,hot],0,7,True,.38)
   line([(x,y-.026,z)for x,y,z in p],[.005,.009,.009,.01,.01,.011,.007,.002],gold)
  diamond(s*.32*r,.541,L+.258,.076,.134,gold)
  diamond(s*.32*r,.572,L+.258,.051,.104,fx,2)
  diamond(s*.32*r,.597,L+.258,.021,.054,hot,2)
  line([(s*.188*r,.287,1.273),(s*.267*r,.398,.968),(s*.328*r,.459,.817),(s*.335*r,.501,.73)],.015,gold)
  if hero in ('sun','jade'):
   for i in range(2):
    x=.147+i*.031
    line([(s*x*r,.399,.918),(s*(x+.036)*r,.474,.765),(s*(x+.072)*r,.513,.61),(s*(x+.147)*r,.543,.515)],[.011,.014,.016,.005],gold if i==0 else light)
   diamond(s*.229*r,.413,.979,.055,.102,gold)
   diamond(s*.229*r,.437,.979,.036,.077,fx,2)

def regalia():
 if hero=='jade':
  # additional winged breastplate
  for s in (-1,1):
   plate(sp(s,[(0,1.26),(.245,1.35),(.32,1.515),(.218,1.566),(.079,1.475)]),[-.163,-.129,-.089,-.151,-.194],main,.068,1,.081,light)
   for i in range(3):
    z=1.188+i*.083
    line([(s*.213,-.096,z+.073),(s*.148,-.135,z+.038),(s*.054,-.167,z+.006),(0,-.169,z)],[.011,.014,.018,.009],gold)
   for i in range(3):
    x=.183+i*.04
    line([(s*x,.043,1.084),(s*(x+.081),.126,1.324),(s*(x+.163),.172,1.61),(s*(x+.317),.216,1.869)],[.076,.106,.063,.002],main if i==1 else gold)
  for i in range(9):
   a=-pi*.5+i*pi/8
   ball((.24*sin(a),-.213*cos(a),1.572+.081*abs(sin(a))),.046,gold if i%2==0 else shade,1,10,6)
 if hero=='moon':
  for i in range(2):
   line([(-.164,-.118,1.347-.057*i),(-.051,-.183,1.389-.053*i),(.094,-.188,1.444-.051*i),(.21,-.122,1.541-.048*i)],[.023,.031,.029,.017],shade,0)
  crescent(.136,-.226,1.517,.081)
  diamond(.149,-.241,1.519,.021,.035,fx,2)
  crescent(-.161,-.21,.984,.107)
  for j in range(3):
   x=-.126-.031*j
   line([(x,-.157,1.017),(x-.043,-.17,.815),(x-.133,-.129,.582),(x-.19,-.051,.535+j*.068)],[.019,.031,.018,.003],main)
   diamond(x-.132,-.151,.618+j*.046,.017,.041,fx,2,gold)
 if hero=='storm':
  # bell skirt of overlapping silk panels
  for i in range(12):
   a=i*pi/6
   x,y=sin(a),-cos(a)
   verts=[(x*r,y*r*.82,z)for r,z in [(.156,1.074),(.209,.939),(.26,.697),(.342,.439),(.418,.214),(.425,.124+.066*abs(x))]]
   sweep(verts,[.061,.079,.098,.111,.134,.008],[shade,main,shade,main,light,gold],0,7,True,.43,(x,y,0))
   line([(x*r,y*r*.82,z)for r,z in [(.193,1.05),(.245,.935),(.309,.697),(.398,.439),(.489,.214),(.438,.134+.066*abs(x))]],[.009,.012,.009,.007,.009,.003],gold)
   if i%2==0:diamond(x*.428,y*.387,.387,.028,.083,fx,2,gold)
  for s in (-1,1):
   for i in range(6):
    ball((s*(.093+.025*i),-.205+.017*i,.988-.042*sin(i*pi*.19)),.017,gold,1,8,4)
   diamond(s*.188,-.199,.913,.022,.059,fx,2,gold)
   for j in range(3):
    sweep([(s*.046,-.17,1.546),(s*.122,-.145,1.632),(s*(.21+.016*j),-.115+.03*j,1.664+j*.053)],[.034,.047,.002],[white,light,gold],1,7,False,.37)
  crescent(0,-.346,.586,.151)
  diamond(.028,-.348,.581,.047,.092,fx,2,gold)
 if hero=='frost':
  # ermine ruff and swept crystal peplum
  for i in range(15):
   a=(i-7)*pi/13
   ball((.221*sin(a),-.166*cos(a),1.54+.068*abs(sin(a))),(.049,.067,.059),white,0,8,6,light)
  for s in (-1,1):
   for i in range(4):
    r=i*.052
    p=[(s*.127,-.04,1.062),(s*(.116+r*.49),-.137+.034*i,.978),(s*(.148+r),-.165+.034*i,.799),(s*(.214+1.2*r),-.133+.044*i,.638+i*.026)]
    sweep(p,[.038,.059,.067,.002],[shade,main,white,fx],0,7,False,.47)
    line([(x,y-.029,z)for x,y,z in p],[.008,.013,.01,.002],fx,2)
  # quiver
  for i in range(4):
   x=.233+.066*i;z=1.94-.033*i
   line([(.01,.24,1.166),(x,.255,z)],.011,gold)
   sweep([(x-.067,.254,z-.139),(x-.033,.254,z-.067),(x+.021,.254,z+.035)],[.018,.048,.001],[main,white,fx],1,5,False,.3)
  sweep([(-.134,.27,.944),(.062,.254,1.313),(.223,.246,1.62)],[.102,.125,.139],[bronze,shade,gold],1,10,False)
 if hero=='ember':
  # studded harness
  for i in range(2):
   x=.052*i
   line([(-.167,-.058,1.088+x),(-.066,-.138,1.203+x),(.029,-.194,1.322+x),(.118,-.199,1.439+x),(.199,-.111,1.576+x)],[.026,.036,.033,.029,.021],shade,0)
  for i in range(4):
   x=-.067+i*.043;z=1.255+.054*i
   line([(x-.023,-.185-i*.017,z+.023),(x+.026,-.195-i*.017,z-.026)],.016,gold)
  for s in (-1,1):
   for j in range(2):
    x=s*(.106+.083*j)
    y=-.171+j*.053
    loft([(x,y,z,r,r,c)for z,r,c in [(.85,.032,black),(.869,.046,gold),(.907,.046,main),(.968,.047,shade),(.993,.024,gold),(1.019,.005,light)]],1,8,False)
    ring(x,y,.943,.045,.007,iris,2,'z',1,8)
  ring(0,-.214,1.049,.087,.017,bronze,1,'y')
  ring(0,-.232,1.049,.063,.009,iris,2,'y')
  ring(0,-.233,1.449,.084,.021,bronze,1,'y')
  ring(0,-.254,1.449,.065,.007,iris,2,'y')
  for i in range(6):
   a=i*tau/6
   ball((.089*sin(a),-.257,1.449+.089*cos(a)),.013,pale,1,6,4)
def legs():
 w=scale**.64
 for s in (-1,1):
  a=s*.105*w;b=s*.157*w;c=s*.196*w
  joint('Thigh'+side(s),(a,0,.971),'Body')
  loft([(x,y,z,r*w,r*.96*w,cc)for x,y,z,r,cc in [(b,-.029,.485,.081,shade),(b,-.024,.62,.106,black),((b+a)/2,0,.792,.119,steel if mask else shade),(a,0,.91,.116,black),(a,0,.98,.101,shade)]],0,12)
  ring((b+a)*.5,-.01,.69,.116*w,.014,gold if not skinny else main)
  joint('Knee'+side(s),(b,-.029,.522),'Thigh'+side(s))
  loft([(x,y,z,r*w,r*d*w,cc)for x,y,z,r,d,cc in [(c,.009,.092,.076,1,shade),(c,.008,.194,.077,1,black),((b+c)/2,0,.36,.108,1.01,main if not mask else steel),(b,-.024,.484,.092,1,shade),(b,-.029,.54,.081,.97,shade)]],1)
  for z,x,r in [(.167,c,.083),(.217,c,.084),(.446,b,.098)]:ring(x,-.024 if z>.4 else .007,z,r*w,.011,gold)
  P=[(b-s*.088*w,.475),(b+s*.117*w,.52),(c+s*.088*w,.373),(c,.185),(c-s*.077*w,.326)]
  plate(P,[-.103,-.088,-.095,-.085,-.089],gold,.04,1,.036,pale)
  plate([(x*.85+(b+c)*.075,z*.84+.385*.16) for x,z in P],[-.12,-.107,-.112,-.106,-.106],main if not skinny else white,.03,1,.031,light)
  if hero=='storm':diamond(b,-.142,.504,.076*w,.087,shade,1,gold)
  joint('Foot'+side(s),(c,.007,.113),'Knee'+side(s))
  loft([(c+s*d,y,z,r*w,ry*w,cc) for d,y,z,r,ry,cc in [(.017,-.075,.009,.101,.172,black),(.017,-.078,.04,.106,.182,bronze),(.016,-.079,.058,.108,.183,gold),(.015,-.079,.102,.104,.177,shade),(.013,-.062,.141,.091,.147,black),(.002,0,.19,.077,.081,main)]],1,12)
  plate([(c-.082*w,.071),(c,.145),(c+.082*w,.071),(c,.054)],[-.24*w,-.25*w,-.24*w,-.288*w],gold,.049,1)
  use('Knee'+side(s))
  greaves(s,b,c,w)
def locks(pts,radii,colour=None,strand=None,depth=.69):
 """Curved clumps with narrow light ribbons tucked into the hair profile."""
 colour=colour or hair
 strand=strand or tuft
 pp=smoothpath([(*p,r) for p,r in zip(pts,radii)],2 if hero=='ember' or mask else 3)
 r=[max(.001,p.w)for p in pp];pos=[p.xyz for p in pp]
 palehair=hero=='frost'
 palette=[]
 for i in range(len(pp)):
  u=i/(len(pp)-1)
  v=.72*math.exp(-((u-.415)/.157)**2)+.92*u**4
  c=mix(colour,strand,(.68 if palehair else .47)*v)
  c=mix(c,'ffffff' if palehair else strand,math.exp(-((u-.38)/.05)**2)*.16)
  palette.append(c)
 sweep(pos,r,palette,0,7,True,depth)
 if mask:return
 # tapered highlight integrated in the lock surface
 ribbon=[]
 for i,p in enumerate(pos):
  u=i/(len(pp)-1)
  axis=(pos[min(i+1,len(pos)-1)]-pos[max(i-1,0)]).normalized()
  w=axis.cross(V((0,-1,0))).normalized()
  q=axis.cross(w).normalized()
  width=max(.01,.18*math.exp(-((u-.35)/.16)**2)+.048*u)
  center=p+r[i]*(w*.236-q*depth*.966)
  c=mix(colour,'efffff' if palehair else strand,.46+.25*math.exp(-((u-.35)/.136)**2))
  ribbon.append([vertex(center+w*r[i]*d*width,c)for d in [-1,1]])
 for a,b in zip(ribbon,ribbon[1:]):face((a[0],b[0],b[1],a[1]),0,True)
def diadem():
 use('Head')
 for s in (-1,1):
  if mask:
   # Dragon whiskers sweep back toward the jaw.
   flair([(s*.125,-.339,1.841),(s*.248,-.274,1.807),(s*.365,-.181,1.826),(s*.425,-.092,1.885),(s*.421,-.051,1.96)],[.02,.017,.014,.011,.001],[bronze,gold,pale,gold,fx],1)
   diamond(.211*s,-.281,1.871,.021,.029,fx,2,gold)
   line([(s*.03,-.39,2.029),(s*.08,-.372,2.078),(s*.128,-.335,2.06),(s*.189,-.29,2.102)],[.005,.011,.006,.001],pale)
   for i in range(4):
    x=.199+.036*i
    z=1.914+.062*i
    flair([(s*.229,-.062,z),(s*.321,-.036,z+.054),(s*(.406+.017*i),.044,z+.063),(s*(.446+.024*i),.145,z+.146)],[.062,.057,.033,.001],[shade,main,light,gold],1,6,2)
    diamond(s*.296,-.074,z+.054,.014,.036,fx,2)
   continue
  if hero=='ember':
   # graduated dials and temple screws
   x=s*.136
   for i in range(10):
    a=tau*i/10+.12
    line([(x+r*cos(a),-.293,2.169+r*sin(a))for r in [.075,.092]],.004,pale,1,4)
   line([(x-.028*s,-.296,2.134),(x+.006*s,-.298,2.18),(x+.033*s,-.299,2.217)],[.003,.005,.001],iris,2)
   ball((x,-.299,2.171),.012,gold,1,7,4)
   line([(s*.327,0,2.083),(s*.405,.025,2.198),(s*.441,.062,2.371)],[.027,.021,.009],gold)
   ball((s*.441,.062,2.371),.029,iris,2,8,4)
  if hero=='sun':
   # Sunrise crest and paired phoenix feathers
   flair([(0,-.288,2.159),(s*.056,-.297,2.218),(s*.119,-.261,2.235),(s*.221,-.186,2.212),(s*.294,-.165,2.267)],[.014,.016,.012,.014,.001],[gold,pale,gold,bronze,fx],1)
   for j in range(3):
    x=.259+.028*j;z=2.038+.04*j
    pts=[(s*.223,-.123,z),(s*(x+.062),-.126,z+.067),(s*(x+.16),-.068,z+.111),(s*(x+.194),.032,z+.19+.028*j)]
    flair(pts,[.014,.044,.027,.001],[bronze,gold,pale,gold],1,7,3,.46)
    flair([(a,b-.022,c)for a,b,c in pts],[.004,.021,.013,.001],[shade,main,fx,hot],2,5,2,.43)
   for k in range(3):
    pts=[(s*(.128+.046*k),-.11+.032*k,2.252),(s*(.201+.049*k),-.076+.026*k,2.332),(s*(.227+.077*k),.01,2.436),(s*(.203+.081*k),.087,2.541-.043*k)]
    locks(pts,[.052,.067,.032,.001],hair,'b34634',.71)
  elif hero=='frost':
   for j in range(4):
    a=.42*j+.07;x=.264;z=2.11
    p=[(s*x,-.143,z),(s*(x+.081*sin(a)),-.126,z+.126*cos(a)),(s*(x+.216*sin(a)),.044,z+.372*cos(a))]
    sweep(p,[.032,.052,.001],[bronze,white,gold],1,5,False,.39)
    line([(xx,yy-.026,zz)for xx,yy,zz in p],[.011,.014,.001],fx,2)
   flake(s*.26,-.175,2.106,.091)
   for j in range(3):
    u=(j-1)*.91
    locks([(s*.09,-.155,2.293),(s*(.143+.029*u),-.213,2.21),(s*(.203+.043*u),-.192,2.111),(s*(.24+.035*u),-.177,2.031+.021*u)],[.051,.042,.024,.001],hair,'3db4ed',.62)
  elif hero=='storm':
   for i in range(3):
    x=.241+.031*i
    z=2.122+.032*i
    line([(s*x,-.155,z),(s*(x+.022),-.153,z-.091),(s*(x+.037),-.143,z-.191-.029*i)],[.004,.005,.003],gold)
    diamond(s*(x+.037),-.147,z-.199-.029*i,.011,.029,fx,2,gold)
   flair([(0,-.302,2.181),(s*.074,-.283,2.261),(s*.121,-.214,2.325),(s*.095,-.117,2.424)],[.011,.031,.022,.001],[bronze,gold,pale,gold],1)
   flair([(0,-.324,2.173),(s*.074,-.302,2.26),(s*.121,-.232,2.327),(s*.095,-.128,2.424)],[.006,.012,.009,.001],fx,2)
  elif hero=='moon':
   # Black lotus clasp
   x=.231*s;z=2.126
   for i in range(6):
    a=tau*i/6
    pts=[(x,-.189,z),(x+.052*cos(a),-.178,z+.047*sin(a)),(x+.103*cos(a),-.145,z+.111*sin(a))]
    sweep(pts,[.024,.039,.001],[shade,main,light],1,6,True,.56)
    line([(u,v-.026,w)for u,v,w in pts],[.003,.006,.001],gold)
   diamond(x,-.227,z,.026,.046,fx,2,gold)
   for j in range(2):
    flair([(s*(.185+.015*j),-.089,2.078),(s*(.266+.023*j),-.059,1.951),(s*(.272+.043*j),-.013,1.814),(s*(.346+.042*j),.096,1.759)],[.027,.046,.022,.001],[shade,hair,tuft,fx],0,6,3,.41)
   line([(0,-.288,1.793),(s*.072,-.265,1.812),(s*.155,-.216,1.782),(s*.215,-.153,1.836)],[.003,.007,.004,.001],gold)
  if hero!='ember':
   # Slender free tendrils framing the jaw
   for j in range(2):
    L=1.764 if hero=='sun' else 1.6 if hero=='frost' else 1.538
    locks([(s*.174,-.144,2.225),(s*(.222+.03*j),-.164,2.132),(s*(.248+.027*j),-.132,1.993),(s*(.222+.051*j),-.147,1.854),(s*(.227+.061*j),-.166,L+.065+.044*j),(s*(.255+.091*j),-.194,L+.056*j)],[.033,.039,.035,.032,.015,.001],hair,tuft,.55)
 if hero in ('sun','frost','storm'):
  diamond(0,-.328,2.247,.019,.066,fx,2,gold)
  line([(0,-.324,2.194),(0,-.312,2.305),(0,-.254,2.374)],[.013,.019,.001],gold)
  if hero=='storm':diamond(0,-.282,2.374,.029,.082,fx,2,gold)
 elif hero=='moon':
  crescent(.024,-.338,2.207,.094,gold)
  flare(.056,-.343,2.23,.021,.029,fx)
def flake(x,y,z,r):
 for i in range(6):
  d=i*tau/6
  line([(x,y,z),(x+r*.62*sin(d),y-.002,z+r*.62*cos(d)),(x+r*sin(d),y,z+r*cos(d))],[r*.16,r*.1,.001],white,3,5)
  for s in (-1,1):
   line([(x+r*.53*sin(d),y-.002,z+r*.53*cos(d)),(x+r*.89*sin(d+.291*s),y,z+r*.89*cos(d+.291*s))],[r*.083,.001],gold,1,4)
 diamond(x,y-.021,z,r*.244,r*.427,fx,2,gold)
def smoothpath(pts,steps=3):
 """Interpolating Catmull-Rom spline, exact guide endpoints."""
 pp=list(map(V,pts));out=[]
 for i in range(len(pp)-1):
  p,a,b,n=pp[max(0,i-1)],pp[i],pp[i+1],pp[min(i+2,len(pp)-1)]
  for j in range(steps):
   u=j/steps
   out.append(a+(b-p)*(.5*u)+(2*p-5*a+4*b-n)*(.5*u*u)+(3*a-3*b-p+n)*(.5*u*u*u))
 out.append(pp[-1])
 return out
def flair(pts,rads,c,m=0,n=6,steps=3,dp=.55,d=(0,-1,0)):
 if not isinstance(rads,list):rads=[rads]*len(pts)
 rr=smoothpath([(*p,r)for p,r in zip(pts,rads)],steps)
 if isinstance(c,list):
  cs=[]
  for i in range(len(rr)):
   u=min(len(c)-1,i/steps)
   cs.append(mix(c[int(u)],c[min(len(c)-1,int(u)+1)],u-int(u)))
 else:cs=c
 sweep([p.xyz for p in rr],[max(.0002,p.w) for p in rr],cs,m,n,True,dp,d)
def flare(x,y,z,w,h,c,m=2):
 for a in [-1,1]:plate([(x,z+a*h),(x-w*.196,z+a*h*.19),(x-w,z),(x+w,z),(x+w*.196,z+a*h*.19)],y,c,.002,m,.001)
# Individually sculpted parametric facial surfaces.
# Cheek width, jaw width, chin tip elevation, tip projection, nose elevation,
# mouth half-width and vermilion height are independently shaped.
portraits={
 'sun':(1.012,1.029,-.014,.038,1.866,.058,.007),
 'frost':(.983,.926,.000,.029,1.863,.048,.009),
 'storm':(.961,.90,-.012,.031,1.861,.052,.010),
 'jade':(1.086,1.121,-.023,.047,1.859,.068,.009),
 'moon':(.987,.896,-.013,.028,1.872,.05,.009),
 'ember':(1.021,1.012,.012,.027,1.871,.061,.009)
}
@lru_cache(maxsize=1024)
def profile(h,z):
 # Uniform cubic interpolation with horizontal tangents at the cheek and jaw
 cheek,jaw,chin,pr,tip,width,VH=portraits[h]
 planes=[(1.713+chin,-.082,.012,.095),(1.726+chin,-.077,.068*jaw,.116),(1.751+chin*.81,-.061,.116*jaw,.147),(1.787+chin*.47,-.041,.166*jaw,.179),(1.825,-.027,.198*(.6*jaw+.4*cheek),.204),(1.869,-.012,.228*cheek,.228),(1.916,-.005,.244*cheek,.24),(1.955,0,.25*cheek,.245),(2.014,.003,.258*cheek,.247),(2.101,.011,.255,.24),(2.192,.018,.211,.222),(2.259,.023,.137,.136),(2.285,.024,.028,.049)]
 for j in range(len(planes)-1):
  if z<=planes[j+1][0]:break
 t=clamp((z-planes[j][0])/(planes[j+1][0]-planes[j][0]),0,1)
 out=[]
 for c in [1,2,3]:
  p,a,b,n=[planes[k][c] for k in [max(0,j-1),j,j+1,min(j+2,len(planes)-1)]]
  out.append(a+.5*t*(b-p+(2*p-5*a+4*b-n+t*(3*a-3*b-p+n))*t))
 return out
def gaussian(x,z,xx,zz,w,h):
 return math.exp(-((x-xx)/w)**2-((z-zz)/h)**2)
def planesculpt(x,z):
 # Bridge, alae, philtrum, cheekbones, brow and eye sockets
 cheek,jaw,chin,pr,tip,width,VH=portraits[hero]
 u=abs(x)
 dy=pr*(
   .53*gaussian(x,z,0,tip+.048,.024,.063)
   +.74*gaussian(x,z,0,tip,.022,.019)
   +.208*gaussian(u,z,.023,tip-.006,.011,.011)
   -.071*gaussian(u,z,.016,tip-.013,.008,.005))
 dy+=.007*gaussian(u,z,.119,1.877,.066,.046)
 dy+=.006*gaussian(u,z,.102,2.017,.061,.027)
 dy-=.005*gaussian(u,z,.101,1.945,.062,.038)
 dy+=.004*gaussian(u,z,.008,tip-.029,.009,.014)
 dy+=.005*gaussian(u,z,0,1.811,.061,.024)
 if mask:dy+=.047*gaussian(u,z,0,1.836,.22,.172)
 return dy
def facialY(x,z):
 y,xr,yr=profile(hero,z)
 return y-yr*sqrt(max(0,1-(x/xr)**2))-planesculpt(x,z)
def face_v3():
 global face_range
 st=len(points)
 cheek,jaw,chin,pr,tip,width,VH=portraits[hero]
 c1={'sun':'ffd9b3','jade':'dc9163','storm':'ffdfd5','frost':'ffe2c9','ember':'ffcc97','moon':'ffdbc5'}[hero]
 contour={'jade':'a44924','sun':'db6446','frost':'ef786d','ember':'f46439','storm':'df6677','moon':'e87764'}[hero]
 # Concentrate vertices around nose tip, eyelids and lips, leaving temples light.
 heights=sorted(set([1.714+chin,1.721+chin,1.73+chin,1.741+chin,1.754+chin*.72,1.769+chin*.21]+[1.777+i*.009 for i in range(8)]+[tip+i*.004 for i in range(-4,6)]+[1.896+i*.011 for i in range(11)]+[2.017,2.043,2.084,2.13,2.18,2.22,2.261,2.283]))
 hemi=[.0,.032,.062,.093,.121,.163,.214,.277,.347,.411,.488,.56,.643,.734,.819,.91,1.03,1.15,1.28,1.42,1.56,1.76,1.967,2.163,2.361,2.567,2.763,2.967,pi]
 angles=[-v for v in hemi[-2:0:-1]]+hemi
 out=[]
 for z in heights:
  cy,rx,ry=profile(hero,z)
  row=[]
  for angle in angles:
   x=rx*sin(angle);y=cy-ry*cos(angle)
   color=c1
   if abs(angle)<pi/2:
    y-=planesculpt(x,z)
    u=abs(x)
    rouge=gaussian(u,z,.142,1.869,.061,.038)
    eye=gaussian(u,z,.109,1.956,.069,.037)
    nose=gaussian(u,z,0,tip,.026,.017)
    lip=gaussian(u,z,0,1.814,.057,.012)
    color=mix(color,contour,clamp(rouge*(.58 if skinny else .34)+eye*.27+nose*.25+lip*.25+clamp((1.78-z)*2.7,0,.22),0,.71))
    color=mix(color,'a34b42',.48*gaussian(u,z,.016,tip-.012,.012,.005))
    color=mix(color,'fff9eb',.27*gaussian(u,z,0,tip+.004,.012,.009))
    color=mix(color,'fff5e6',.2*gaussian(u,z,.118,1.89,.036,.008))
   row.append(vertex((x,y,z),color))
  out.append(row)
 rows(out,4,True)
 face_range=range(st,len(points))
 no_occlusion.update(face_range)
 ball((0,.072,2.056),(.286,.256,.297),hair,0,20,13,shade)
 for s in [-1,1]:
  use('Head')
  # Outer helix, concha and antihelix
  x=s*.234;z0=1.896
  ball((x,-.002,z0),(.042,.036,.068),c1,4,14,8,contour)
  ball((s*.245,-.034,z0+.006),(.021,.007,.039),mix(c1,contour,.78),4,11,6,contour)
  pts=[(s*a,y,z0+c)for a,y,c in [(.229,-.038,-.012),(.229,-.042,.031),(.245,-.041,.052),(.261,-.035,.034),(.265,-.036,.006),(.256,-.033,-.022),(.246,-.032,-.036)]]
  flair(pts,[.005,.008,.01,.009,.007,.006,.002],c1,4,6,3,.84)
  flair([(s*.252,-.043,z0+.021),(s*.241,-.044,z0+.017),(s*.24,-.043,z0-.017)],[.001,.004,.006],c1,4,5,2)
  if skinny:
   ring(.257*s,-.052,1.828,.026,.005,gold,1,'y',1.33,n=14)
   diamond(.258*s,-.057,1.769,.014,.038,fx,2,gold)
   line([(.26*s,-.058,1.76),(.26*s,-.059,1.72)],.003,gold)
   ball((.26*s,-.059,1.72),.009,pale,1,7,4)
  # nostril shadow and reflected highlight
  q=1.12 if hero in ('sun','jade') else .94
  pts=[(s*x*q,facialY(x*q,tip+z)-.0014,tip+z)for x,z in [(.009,-.012),(.014,-.011),(.019,-.01),(.023,-.012)]]
  flair(pts,[.0003,.0013,.0014,.0002],'a45948',0,4,2)
  if hero=='ember':
   for k in range(5):
    x=.102+.014*k;z=1.861+.012*abs(sin(5*k+s))
    ball((x*s,facialY(x,z)-.001,z),(.0026,.0016,.0021),'c2754c',4,6,4)
  if not mask:eye_v3(s)
 use('Head')
 ball((-.003,facialY(-.003,tip+.004)-.0004,tip+.004),(.005,.0014,.0028),'fff8e4',4,8,4)
 if hero!='moon':lips()
def lips():
 _,__,chin,pr,tip,w,r=portraits[hero]
 z0=1.812+chin*.37
 joint('Jaw',(0,-.038,1.83),'Head')
 joint('Mouth',(0,-.228,z0),'Head')
 for s in (-1,1):joint('Smile'+side(s),(s*w,-.222,z0),'Mouth')
 joint('LipLow',(0,-.232,z0),'Mouth')
 use('Mouth')
 bottom=[];top=[];inside=[];teeth=[]
 for j in range(25):
  u=(j-12)/12
  v=abs(u)
  x=w*u
  tip={'jade':-.004,'sun':.0065,'frost':.0038,'ember':.014,'storm':-.0005}[hero]
  center=z0+(tip*v**2)+(.005*u if hero in ('sun','ember') else .001*u)-.0018*math.exp(-(u/.31)**2)
  ht=r*(1-v**1.54)
  hi=center+ht*(.76+.31*math.exp(-((v-.28)/.19)**2))
  lo=center-ht*(.96+.13*math.exp(-(v/.31)**2))
  pk=.002+.008*(1-v**1.13)
  delta=.002*(1-v)
  up='b45551' if hero in ('sun','jade') else 'b34351'
  low='f09a82' if hero in ('sun','jade') else 'fc8e89'
  def ptv(d,z,c,lower=False):
   use('LipLow' if lower else 'Mouth')
   return vertex((x,facialY(x,z)-d,z),c)
  top.append([ptv(pk*.84,center+delta,'78252a'),ptv(pk,center+ht*.39,up),ptv(pk*.19,hi,mix(up,skin,.33))])
  bottom.append([ptv(pk*.17,lo,mix(low,skin,.31),True),ptv(pk*.94,center-ht*.54,low,True),ptv(pk*.87,center-delta,'a13c3f',True)])
  inside.append([ptv(pk*.42,center-ht*.61,'872730',True),ptv(pk*.47,center,'4a1627'),ptv(pk*.43,center+ht*.65,'441428')])
  if hero=='ember' and 4<=j<=20:
   teeth.append([ptv(pk*.533,center-ht*.57,'fff3e1'),ptv(pk*.537,center+ht*.62,'fffaf1')])
 for rr in [top,bottom,inside,teeth]:
  for i in range(len(rr)-1):
   for j in range(len(rr[0])-1):
    face((rr[i][j],rr[i+1][j],rr[i+1][j+1],rr[i][j+1]),0,True)
 use('LipLow')
 y=facialY(0,z0)-.01
 flair([(-.015,y+.001,z0-.006),(-.006,y-.0001,z0-.007),(.008,y,z0-.006)],[.0002,.0012,.0001],'ffd0b5',4,5,2)
 use('Head')
def eye_v3(s):
 # Eyeball shape, outer canthus inclination and iris radius vary by hero.
 params={
  'sun':(.035,.176,.033,.027,.018,.034,1.935),
  'frost':(.033,.173,.047,.039,.007,.04,1.936),
  'storm':(.036,.182,.037,.031,.014,.035,1.941),
  'moon':(.03,.178,.035,.023,.021,.031,1.942),
  'ember':(.04,.169,.051,.046,-.003,.044,1.933)}
 L,R,top,below,tilt,ir,anchor=params[hero]
 shadow='2f1022' if hero in ('sun','ember') else '20112d'
 def pt(x,z,d):return (s*x,facialY(x,z)-d,z)
 def lids(u):
  dome=sin(pi*u)**(.72 if hero=='ember' else .88 if hero=='sun' else .81)
  x=L+(R-L)*u
  center=anchor+tilt*(u-.5)*1.432+.003
  if hero=='storm':center+=.003*cos(u*pi)
  h=center+top*dome*(1+.24*(u-.5))
  b=center-below*dome
  return x,h,b
 first=len(points)
 joint('Eye'+side(s),(s*.104,-.237,anchor),'Head')
 rr=[]
 for i in range(25):
  u=.001+.998*i/24
  x,h,l=lids(u)
  rr.append([vertex(pt(x,l+(h-l)*a,.0026),mix('fff8ee','a995bf',.52*a**4))for a in [0,.43,.79,1]])
 for i in range(len(rr)-1):
  for j in range(3):face((rr[i][j],rr[i+1][j],rr[i+1][j+1],rr[i][j+1]),0,True)
 # Limbal ring, iris spokes, pupil and reflections
 cx=(L+R)/2-.003
 cz=anchor+(top-below)*.32+.006
 ry=(top+below)*.523;rx=ir
 joint('Iris'+side(s),(s*cx,-.241,cz),'Eye'+side(s))
 def disc(x,z,a,b,c,d,m=0,n=20):
  center=vertex(pt(x,z,d),c)
  seq=[vertex(pt(x+a*cos(tau*i/n),z+b*sin(tau*i/n),d),c)for i in range(n)]
  for i in range(n):face((center,seq[i-1],seq[i]),m,True)
 disc(cx,cz,rx,ry,shadow,.0053)
 irisC={'ember':'11bab6','frost':'0097fc','storm':'c268ff','moon':'f82376','sun':'f68011'}[hero]
 irisH={'ember':'ccffe8','frost':'b5ffff','storm':'f6bfff','moon':'ffc2d2','sun':'fff248'}[hero]
 rings=[]
 for j,r in enumerate([.21,.51,.62,.81,.912]):
  row=[]
  for i in range(36):
   a=tau*i/36
   c=mix(irisC,shadow,clamp(.49+.77*sin(a),0,.962))
   if j in (1,2,3):
    hl=clamp(-.93*sin(a),0,1)
    c=mix(c,irisH,(.83 if j==1 else .56 if j==2 else .51)*hl*(.36+.64*(i%2)))
   if j==4:c=mix(c,shadow,.36)
   row.append(vertex(pt(cx+rx*r*cos(a),cz+ry*r*sin(a),.0078),c))
  rings.append(row)
 rows(rings,0,True,False)
 disc(cx,cz+.005,rx*(.42 if hero!='moon' else .31),ry*.62,shadow,.009)
 disc(cx,cz+.004,rx*(.323 if hero!='moon' else .24),ry*.51,'120f23',.01)
 disc(cx-s*rx*.36,cz+.34*ry,.008,.0088,'fffcfe',.012,3,12)
 disc(cx-s*rx*.12,cz+.51*ry,.0031,.0031,'ffffff',.012,3,8)
 disc(cx+s*rx*.56,cz-.36*ry,.004,.004,'ffffea',.012,3,10)
 for i in range(3):
  x,z=cx+(i-1)*.009,cz-(.731 if i==1 else .664)*ry
  disc(x,z,.003,.0016,irisH,.012,3,8)
 if hero in ('storm','ember','frost'):
  x,z=cx+s*.008,cz-.011
  flare(s*x,facialY(x,z)-.015,z,.004,.006,irisH,3)
 use('Eye'+side(s))
 lower=[lids(i/20)for i in range(21)]
 line([pt(x,l,.006)for x,h,l in lower],[.00056+.0029*(i/20)**1.62 for i in range(21)],'542238',0,5)
 # Eye makeup folds follow the canthus
 if skinny:
  line([pt(x,l-.003,.0036)for x,h,l in lower[3:15]],[.0004+.00065*sin(i*pi/12)for i in range(12)],'ffbda2',0,5)
  for j in range(3):
   x,h,l=lower[16+j]
   line([pt(x,l,.005),pt(x+.009+j*.003,l-.007,.005)],[.0015,.0002],'6f3040',0,4)
 joint('Brow'+side(s),(s*.105,-.236,anchor+.084),'Head')
 arcs={
  'sun':[(.036,.063),(.081,.078),(.125,.099),(.163,.106),(.193,.095)],
  'moon':[(.032,.076),(.066,.083),(.119,.101),(.155,.107),(.198,.104)],
  'frost':[(.028,.096),(.076,.109),(.111,.108),(.154,.098),(.18,.087)],
  'storm':[(.036,.083),(.069,.089),(.124,.111),(.159,.113),(.182,.101)],
  'ember':[(.04,.104),(.069,.116),(.113,.119),(.149,.111),(.169,.087)]}
 widths=[.003,.01,.008,.005,.0005] if hero=='sun' else [.0016,.0065,.006,.004,.0006]
 flair([pt(x,anchor+z,.006)for x,z in arcs[hero]],widths,mix(shadow,hair,.22),0,5)
 joint('Lid'+side(s),(s*.104,-.237,anchor),'Head')
 up=[pt(x,h,.0135)for x,h,l in lower]+[pt(R+.011,anchor+tilt+.016,.011),pt(R+.021,anchor+tilt+.026,.009)]
 width=[.0005+(.008 if hero=='sun' else .0095)*sin(pi*.71*i/20)**.88 for i in range(21)]+[.004,.0003]
 sweep(up,width,shadow,0,6,True,.52)
 if skinny:
  for j in range(3):
   x,h,l=lower[15+j]
   flair([pt(x,h,.014),pt(x+.019,h-.003-.004*j,.014),pt(x+.038,h+.018-.01*j,.011)],[.005,.004,.0002],shadow,0,5,2,.43)
  flair([pt(x,h+.017,.005)for x,h,l in lower[3:19:3]],[.0003,.0015,.002,.002,.001,.0003],'c7685e',0,5,2)
 no_occlusion.update(range(first,len(points)))
 use('Head')
def beard():
 # Layered imperial goatee and jawline on the dragon captain
 jaw='16373c';edge='468681'
 use('Jaw')
 for s in [-1,1]:
  for j in range(4):
   x=.019+.017*j
   pts=[(x*s,-.238+j*.007,1.794+j*.003),(s*(x+.028),-.241+j*.003,1.773-j*.003),(s*(x+.057),-.219+j*.003,1.713+j*.004),(s*(x+.059),-.209+j*.009,1.638+j*.035)]
   flair(pts,[.011,.027,.031,.001],[jaw,jaw,edge,main],0,7)
   line([(u,v-.021,z)for u,v,z in pts],[.001,.003,.004,.001],edge,0,4)
  for j in range(4):
   x=.116+.023*j
   pts=[(s*x,-.212+.01*j,1.799+j*.021),(s*(x+.018),-.194+j*.011,1.752+j*.013),(s*(x+.046),-.172+j*.005,1.69+j*.011),(s*(x+.076),-.134+j*.003,1.659+.018*j)]
   flair(pts,[.023,.044,.039,.001],[hair,jaw,main,edge],0,7)
  use('Head')
  flair([(s*.012,-.292,1.838),(s*.039,-.285,1.835),(s*.083,-.263,1.82),(s*.122,-.241,1.821),(s*.15,-.224,1.845)],[.003,.012,.015,.012,.001],[jaw,hair,hair,jaw,edge],0,7)
  use('Jaw')
 flair([(0,-.259,1.782),(0,-.258,1.754),(0,-.242,1.688),(0,-.213,1.607)],[.023,.041,.046,.003],[hair,jaw,edge,jaw],0,7)
 ring(0,-.24,1.694,.048,.006,gold,1,'z',.59,12)
 use('Head')
def clamp(x,a,b):return min(b,max(a,x))
def head():
 joint('Head',(0,0,1.695),'Body')
 face_v3()
 # bangs and side locks
 for s in (-1,1):
  for j in range(6):
   a=j*pi/5
   x,y=sin(a),-cos(a)
   sweep([(s*x*.02,.024+y*.03,2.347),(s*x*.168,.026+y*.165,2.286),(s*x*.248,.024+y*.237,2.179),(s*x*.259,.014+y*.244,2.071),(s*x*.27,.021+y*.24,1.999 if not j else 1.92)],[.029,.082,.101,.082,.002],[hair,mix(hair,tuft,.19),hair,hair,tuft],0,8,True,.47,(s*x,y,0))
  for j in range(3):
   z=2.15-.074*j
   x=.15+.007*j
   locks([(s*x,.036,z+.012),(s*.255,.105,z-.008),(s*.319,.151,z-.063),(s*(.318+.018*(j%2)),.229,z-.123),(s*(.31+.033*(j%2)),.315,z-.146 if skinny else z-.082)],[.069,.073,.062,.038,.003])
  locks([(s*.101,-.119,2.279),(s*.2,-.165,2.171),(s*.23,-.149,2.015),(s*.215,-.14,1.917),(s*(.238 if skinny else .198),-.149,1.673 if skinny and hero!='ember' else 1.833)],[.068,.075,.056,.042,.001])
  locks([(s*.173,-.022,2.302),(s*.265,-.074,2.207),(s*.282,-.055,2.036),(s*.278,-.076,1.919),(s*.284,-.089,1.852)],[.043,.078,.052,.031,.003])
  locks([(-s*.014,-.157,2.29),(s*.091,-.214,2.231),(s*.135,-.235,2.156),(s*.182,-.224,2.072),(s*.222,-.219,1.974)],[.071,.079,.066,.042,.002])
  locks([(s*.068,-.123,2.249),(s*.072,-.208,2.2),(s*.089,-.252,2.118),(s*.135,-.244,2.063),(s*.165,-.233,2.04)],[.062,.055,.056,.021,.002])
 if not mask:
  locks([(.031,-.122,2.308),(.001,-.225,2.23),(-.039,-.259,2.163),(-.068 if hero=='moon' else -.027,-.267,2.062),(-.14 if hero=='moon' else -.055,-.266,1.978 if hero=='storm' else 1.998)],[.053,.071,.048,.034,.001])
  if hero!='ember':
   diamond(0,-.308,2.183,.038,.064,fx,2,gold)
   for s in (-1,1):
    line([(0,-.292,2.166),(.092*s,-.26,2.219),(.178*s,-.202,2.255),(.241*s,-.136,2.251)],[.012,.015,.012,.006],gold)
    diamond(.156*s,-.24,2.239,.016,.025,hot,2)
 if hero=='jade':
  beard()
  # Gold spine and scaled crown close the helmet under the horns.
  crest=[(0,-.198,2.156),(0,-.172,2.292),(0,-.065,2.361),(0,.095,2.373),(0,.231,2.3),(0,.313,2.179)]
  sweep(crest,[.081,.079,.066,.071,.084,.042],[gold,gold,main,main,gold,bronze],1,7,False,.93,(1,0,0))
  for i in range(4):
   line([(0,-.111+i*.079,2.31),(0,-.089+i*.079,2.37),(0,.023+i*.079,2.475-i*.021)],[.069,.044,.001],gold if i==0 else main)
  # A metallic guardian mask with a beast brow, luminous eyes and fangs
  loft([(0,y,z,rx+.031,ry+.025,c)for z,y,rx,ry,c in [(1.89,-.014,.237,.247,main),(1.98,-.015,.248,.258,shade),(2.126,0,.256,.26,black),(2.253,.015,.237,.225,main),(2.334,.028,.128,.145,light)]],1,14,False)
  for s in (-1,1):
   def facepiece(p,y,c,m=1):plate(sp(s,p),y,c,.047,m,.021)
   facepiece([(.022,1.966),(.233,2.019),(.216,1.932),(.108,1.889)],[-.325,-.221,-.248,-.322],black)
   facepiece([(.036,1.966),(.208,1.989),(.145,1.94),(.084,1.944)],[-.344,-.264,-.305,-.346],fx,2)
   facepiece([(0,1.953),(.004,2.155),(.116,2.286),(.158,2.106),(.346,2.223),(.218,2.014)],[-.337,-.339,-.263,-.304,-.191,-.271],gold)
   facepiece([(.015,1.99),(.029,2.114),(.09,2.201),(.143,2.069),(.278,2.152),(.199,2.039)],[-.362,-.366,-.32,-.327,-.248,-.295],main)
   facepiece([(.073,1.923),(.129,1.893),(.271,1.946),(.248,1.824),(.171,1.764)],[-.329,-.309,-.165,-.215,-.281],gold)
   facepiece([(.085,1.907),(.134,1.879),(.25,1.921),(.224,1.832),(.181,1.788)],[-.347,-.335,-.206,-.258,-.315],shade)
   line([(s*.191,-.275,1.832),(s*.155,-.351,1.806),(s*.125,-.373,1.764)],[.041,.022,.002],white)
   sweep([(s*.177,-.16,2.09),(s*.294,-.097,2.183),(s*.38,-.038,2.305),(s*.405,.079,2.409),(s*.381,.14,2.583)],[.09,.092,.062,.042,.001],[bronze,gold,main,gold,pale],1,8,False)
   sweep([(s*.366,-.044,2.276),(s*.472,-.016,2.328),(s*.509,.024,2.428)],[.052,.039,.003],[bronze,gold,pale],1,7,False)
  diamond(0,-.364,1.967,.052,.085,gold)
  diamond(0,-.378,2.136,.061,.127,fx,2,gold)
 if hero=='moon':
  loft([(0,y,z,rx,ry,c)for z,y,rx,ry,c in [(1.674,-.012,.093,.139,black),(1.753,-.025,.174,.214,shade),(1.824,-.018,.226,.241,main),(1.868,-.01,.252,.252,shade)]],0,16,False)
  for s in (-1,1):
   line([(0,-.265,1.82),(s*.09,-.237,1.846),(s*.151,-.211,1.824),(s*.224,-.139,1.856)],[.011,.009,.005,.001],fx,2)
   sweep([(s*.179,-.035,2.221),(s*.267,-.036,2.302),(s*.296,-.041,2.384),(s*.333,-.024,2.493)],[.074,.059,.041,.002],[bronze,main,light,fx],1,6,False)
 if hero=='ember':
  for s in (-1,1):
   x=s*.136
   ring(x,-.246,2.169,.091,.026,bronze,1,'y')
   ring(x,-.267,2.169,.089,.015,gold,1,'y')
   ball((x,-.261,2.17),(.083,.028,.083),'205060',1)
   ring(x,-.29,2.169,.054,.006,iris,2,'y')
   line([(x-.041,-.294,2.16),(x+.008,-.294,2.216)],[.012,.007],'cfffff',2)
   line([(s*.216,-.219,2.169),(s*.282,-.112,2.151),(s*.305,.016,2.122)],.023,bronze)
   ring(s*.298,.016,2.079,.079,.019,gold,1,'x')
   ball((s*.292,.016,2.079),(.041,.081,.081),shade,1)
   ring(s*.336,.016,2.079,.052,.007,iris,2,'x')
  line([(-.044,-.258,2.188),(0,-.277,2.208),(.044,-.258,2.188)],.014,gold)
 if hero in ('frost','storm','sun'):
  for s in (-1,1):
   for i in range(1 if hero=='storm' else 3):
    z=2.093+.048*i
    x=.261+.024*i if hero=='frost' else .276+.055*i
    pts=[(s*.209,-.115,z-.031),(s*x,-.111,z+.033),(s*(x+.036),-.067,z+.104+.042*i),(s*(x+.056),.038,z+.181+.087*i if hero=='frost' else z+.154+.065*i)]
    sweep(pts,[.048,.056,.033,.002],[bronze,gold,gold,pale],1,5,False,.48)
    sweep([(a,b-.024,v)for a,b,v in pts],[.026,.031,.015,.001],[shade,main,fx,hot],2,5,False,.48)
   diamond(s*.248,-.165,2.153,.039,.061,fx,2,gold)
 if hero=='storm':
  ring(0,.233,2.124,.401,.012,gold,1,'y')
  ring(0,.235,2.124,.361,.005,fx,2,'y')
  for i in range(9):
   a=(i-4)*pi/8
   diamond(.409*sin(a),.212,2.124+.409*cos(a),.023,.056 if i!=4 else .105,fx,2,gold)
 diadem()
 # ponytail and headdress
 if hero in ('sun','moon','frost','ember'):
  two=hero=='ember'
  for s in ([-1,1] if two else [1]):
   x=s*.23 if two else 0
   z=2.245 if two else 2.312 if hero!='frost' else 2.145
   ball((x,.168,z),(.094,.112,.111),hair)
   ring(x,.195,z+.065,.09,.014,gold)
   ring(x,.201,z+.029,.104,.019,main)
   joint('Hair'+side(s),(x,.19,z),'Head')
   for i in (-1,0,1):
    e=s*(.56+i*.084)if two else .188+i*.132
    h=(.236 if two else 0)+.093*i
    locks([(x,.197,z),(x+s*.077+i*.028,.318,z+.175),(x+s*.129+i*.057,.484,z+.097),(e,.575,z-.204+h*.36),(e+s*(.083+.013*i),.608,z-.58+h),(e+s*.059,.714,z-.938+h),(e+s*(.214+.047*i),.795,z-1.09+h)],[.065,.094,.104,.117,.084,.061,.002],hair,tuft,.84)
   if not two:
    for j in [-1,0,1]:
     e=.191+j*.157
     pts=[(x,.197,z),(x+.079+j*.041,.374,z+.146),(e,.598,z-.094),(e+.103,.695,z-.357),(e+.156,.752,z-.641),(e+.249+.053*j,.809,z-.91+j*.073)]
     locks(pts,[.062,.053,.044,.057,.037,.001],hair,fx,.82)
     line([(p[0]-.047,p[1]+.041,p[2]-.054)for p in pts],[.01,.018,.014,.022,.013,.001],gold)
   use('Head')
 elif hero=='storm':
  joint('HairR',(0,.123,2.056),'Head')
  for i in range(-3,4):
   x=i*.069
   locks([(x,.121,2.099),(x,.211,1.89),(x*1.38,.277,1.606),(x*1.64,.322,1.32),(x*1.71,.462,1.056),(x*2.14,.575,.906-.043*abs(i))],[.099,.106,.095,.091,.062,.001])
def arms():
 w=scale
 for s in (-1,1):
  t=side(s)
  x=.266*w*s
  q=.33*w*s
  r=.363*w*s
  joint('Arm'+t,(x,0,1.526),'Body')
  sweep([(x,0,1.557),(x,0,1.471),(q,0,1.324),(q,0,1.253)],[.089*w,.099*w,.081*w,.069*w],[main,black,shade,black],0,12)
  for z in (1.395,1.347):ring(q*.95,0,z,.083*w,.008,gold)
  # Paired swept shoulder guards
  mass=1.45 if mask else .83 if skinny else 1
  for i in range(2 if not skinny else 1):
   a=x+s*(.035+i*.026);b=1.471-i*.082
   loft([(a+s*u*mass,v,b+z*mass,rx*mass,ry*mass,c)for u,v,z,rx,ry,c in [(.036,.003,-.036,.118,.123,bronze),(.041,.003,-.018,.142,.15,gold),(.036,0,.009,.143,.153,main),(.013,-.001,.088,.122,.121,shade),(-.012,.001,.126,.077,.089,light),(-.023,0,.151,.025,.044,gold)]],1,10,False)
   if not i:
    p=[(-.098,.083),(.024,.156),(.201,.232),(.156,.118),(.211,.134),(.112,-.022),(.022,-.101),(-.033,-.018)]
    if hero=='ember':
     p=[(-.105,.101),(-.039,.164),(.11,.162),(.207,.098),(.173,-.033),(.047,-.064),(-.08,-.028)]
    if hero=='moon' and s<0:p=[(-.103,.093),(.024,.135),(.131,.093),(.162,-.029),(.026,-.071)]
    if hero=='storm':p=[(-.106,.082),(.063,.123),(.149,.168),(.111,.048),(.04,-.086),(-.046,-.025)]
    for factor,y,c in [(1,-.12,gold),(.79,-.143,white if hero in ('sun','frost') else main)]:
     plate([(a+s*u*mass*factor,b+(v*factor+.05*(1-factor))*mass)for u,v in p],[(y+u*.26)*mass for u,v in p],c,.067*mass,1,.056*mass,pale if c==gold else light)
    diamond(a+s*.045*mass,-.191*mass,b+.035*mass,.034*mass,.061*mass,fx,2,gold)
    if hero=='ember':
     ring(a+s*.042,-.164,b+.044,.056,.012,bronze,1,'y',1,12)
     ring(a+s*.042,-.174,b+.044,.034,.008,iris,2,'y',1,12)
    if mask:
     for i in range(3):
      sweep([(a+s*.074,.081-i*.045,b+.034),(a+s*.17,.096-i*.046,b+.09),(a+s*(.28+i*.053),.112-i*.048,b+.192-i*.052)],[.073,.052,.005],[shade,main,gold],1,6,False)
  joint('Forearm'+t,(q,0,1.253),'Arm'+t)
  loft([(u,y,z,R*w,R*w,c)for u,y,z,R,c in [(r,-.085,1.014,.064,bronze),(r,-.083,1.041,.072,gold),(r,-.077,1.067,.074,main),(r,-.064,1.179,.094,shade),(q,-.031,1.218,.101,gold),(q,-.014,1.239,.099,bronze),(q,0,1.273,.075,black)]],1,10,False)
  diamond(r,-.143*w,1.159,.054*w,.109,main,1,gold)
  diamond(r,-.165*w,1.159,.023*w,.051,fx,2)
  if hero=='storm':
   # Wide wrist sleeves
   sweep([(q,0,1.24),(r,-.039,1.171),(r,.077,1.04),(r+s*.032,.139,.872),(r+s*.041,.248,.681)],[.095,.106,.134,.112,.004],[shade,light,main,shade,gold],0,8,False,.51)
   line([(r+s*.066,-.025,1.121),(r+s*.117,.063,.982),(r+s*.117,.16,.803),(r+s*.041,.248,.681)],[.019,.013,.012,.005],gold)
  if hero=='ember':
   ring(r,-.057,1.131,.102,.017,bronze,1,'z',1,12)
   ring(r,-.053,1.179,.104,.015,gold,1,'z',1,12)
  ball((r,-.095,.986),(.081*w,.079*w,.093*w),black,0,10,7)
  for i in range(4):
   ball((r+s*.022*w,-.158,.938+i*.031),(.051*w,.034*w,.017*w),bronze if i==0 else shade,1,8,5)
  ball((r-s*.049*w,-.151,1.018),(.029*w,.031*w,.047*w),gold,1,8,5)
  joint('Weapon'+t,(r,-.138,.982),'Forearm'+t)
  start=len(points)
  if s==-1:
   if hero in ('sun','moon'):sword(s)
   elif hero=='jade':hammer()
   elif hero=='frost':bow()
   elif hero=='storm':staff()
   elif hero=='ember':gun()
  elif hero=='jade':shield()
  elif hero=='moon':sword(s)
  elif hero in ('storm','frost'):
   # Orb conjured in the free hand
   if hero=='storm':
    ball((.075,-.14,.164),.081,fx,2)
    ring(.075,-.14,.164,.112,.008,gold,1,'y')
    ring(.075,-.14,.164,.14,.006,fx,2,'z')
    for s1 in [-1,1]:diamond(.075+.145*s1,-.108,.164,.019,.052,hot,2)
   else:
    line([(0,0,-.314),(0,0,.474)],.01,gold)
    diamond(0,0,.472,.054,.141,fx,2,white)
  armament(s)
  for i in range(start,len(points)):points[i]=tuple(V(points[i])+rig[B][0])
def emblem(x,y,z,r,a=0,c=None,style=0):
 # Engraved seal, in the local plane of the weapon
 paths=[
  [[(-.73,-.4),(-.12,.1),(-.61,.51),(.0,1),(.64,.46),(.18,.11),(.67,-.43)],[(0,.31),(0,-.88)]],
  [[(-.72,.64),(.01,.31),(.69,.62)],[(-.65,.11),(0,-.36),(.66,.12)],[(0,.98),(0,-.91)]],
  [[(-.65,.34),(0,.93),(.65,.34),(0,-.26),(-.65,.34)],[(0,-.25),(.46,-.71),(.1,-.91)]],
  [[(-.72,.78),(.32,.58),(-.32,-.17),(.67,-.14),(-.03,-.92)],[(0,.87),(-.43,.21),(-.11,.17)]]
 ]
 for path in paths[style%4]:
  line([(x+r*(dx*cos(a)+dz*sin(a)),y,z+r*(dz*cos(a)-dx*sin(a)))for dx,dz in path],r*.092,c or hot,3 if c is None else 2,4)
def armament(side_sign):
 if side_sign>0 and hero not in ('moon','jade'):return
 if hero in ('sun','moon'):
  T=hero=='sun';s=side_sign
  # dark enamel, stellar calligraphy and flames along the fuller
  A=.044 if T else .029
  for d in (-1,1):
   base=.024*s if T else .018*s
   pts=[(0,d*.077,.302),(base,d*.078,.474),(base,d*.072,.96 if T else .583),(s*.046,d*.053,1.297 if T else .891)]
   sweep(pts,[A*.38,A*1.33,A*.95,.001],[bronze,shade,black,main],1,6,False,.15)
   for j in range(6 if T else 3):
    z=.453+(.122 if T else .088)*j
    y=d*(.094-.0029*j)
    emblem(base,y,z,A*.935,0,None,j)
   for a in [-1,1]:
    pts=[(x+a*r,y+d*.008,z)for (x,y,z),r in zip(pts,[A*.56,A*1.26,A*.92,.001])]
    line(pts,[.011,.009,.006,.001],fx,2)
    flair([(a*.036,d*.062,.151),(a*.134,d*.067,.157),(a*.231,d*.047,.243),(a*.297,d*.026,.381)],[.012,.017,.008,.0004],gold,1,5,2)
   for i in range(8):
    a=i*tau/8
    line([(.119*cos(a),d*.078,.211+.119*sin(a)),(.142*cos(a),d*.059,.211+.142*sin(a))],[.007,.002],hot,2,5)
  if T:
   for a in [-1,1]:
    for k in range(2):
     z=.213+.126*k
     p=[(a*.096,0,z),(a*.191,.001,z+.126),(a*.246,.019,z+.197),(a*(.244-.032*k),.044,z+.406-.036*k)]
     flair(p,[.016,.044,.026,.001],[bronze,main,gold,pale],1,6,3,.72)
     flair([(x,y-.026,w)for x,y,w in p],[.006,.014,.009,.001],[gold,fx,hot,fx],2,5,2)
   ring(0,0,-.288,.078,.012,gold,1,'y')
   for a in [-1,1]:
    flair([(0,0,-.341),(a*.063,.013,-.413),(a*.073,.093,-.517),(a*.064,.141,-.626)],[.017,.03,.022,.001],[bronze,main,light,gold],0,5)
  else:
   crescent(0,-.084,.211,.131,gold,side_sign)
   for a in [-1,1]:
    j=side_sign==a
    p=[(a*.053,-.013,.207),(a*.165,-.019,.357),(a*.172,-.02,.495),(a*(.09 if j else .144),0,.732 if j else .578)]
    flair(p,[.019,.05,.028,.001],[shade,main,light,gold],1,5)
    flair([(x,y-.017,z)for x,y,z in p],[.014,.013,.009,.001],fx,2,5)
   flare(0,-.137,.196,.044,.073,hot,3)
 elif hero=='frost':
  for s in [-1,1]:
   flake(-.126,-.116,s*.296,.097)
   for i in range(2):
    x=-.111+.129*i
    z=(.476+.154*i)*s
    p=[(x,-.008,z),(x-.043,-.008,z+.136*s),(x-.03,-.02,z+.237*s),(x+.018,-.02,z+.358*s)]
    flair(p,[.004,.041,.029,.001],[bronze,white,light,pale],1,6)
    line([(a,b-.028,c)for a,b,c in p],[.006,.013,.009,.001],fx,2)
   for i in range(3):
    u=i/3
    x=-.096+u*.209;z=s*(.525+.21*u)
    emblem(x,-.071,z,.027,-s*.625,None,i)
   flake(.118,-.071,.793*s,.071)
   for i in range(2):
    line([(.086,.014,.819*s),(.137+.056*i,.021,.891*s),(.163+.081*i,.031,(.91+.04*i)*s)],[.008,.006,.002],light)
    diamond(.163+.081*i,.031,(.933+.04*i)*s,.013,.037,fx,2,gold)
 elif hero=='storm':
  for i in range(10):
   a=tau*i/10
   x=.211*sin(a);z=1.13+.211*cos(a)
   emblem(x,-.076,z,.028,a,None,i)
   ball((.153*sin(a),-.029,1.13+.153*cos(a)),.011,hot,3,6,4)
  for d in [-1,1]:
   pts=[(.181*sin(a*.214),d*.127*cos(a*.214),1.124+.07*sin(a*.214))for a in range(31)]
   line(pts,.005,fx if d==1 else gold,2 if d==1 else 1,5)
   diamond(.167*d,.0,1.124+.064*d,.021,.039,hot,3,gold)
  for s in [-1,1]:
   pts=[(s*.119,0,.877),(s*.259,.064,.815),(s*.383,.079,.793),(s*.397,.059,.606),(s*.361,.034,.348),(s*.409,.041,.243)]
   flair(pts,[.009,.032,.039,.026,.018,.001],[gold,main,light,main,fx,hot],0,7)
   line([(x,y-.021,z)for x,y,z in pts],[.006,.009,.009,.005,.004,.001],gold)
   for j in range(4):
    a=j*pi/4
    line([(s*.024,-.029,.348+j*.08),(s*.055,-.026,.389+j*.08),(s*.059,.003,.463+j*.08)],[.001,.016,.001],fx,2)
  flare(0,-.126,1.13,.049,.088,white,3)
 elif hero=='jade':
  if side_sign<0:
   for i in range(10):
    a=tau*i/10
    emblem(.139*sin(a),-.305,.791+.139*cos(a),.022,a,None,i)
   for a in [-1,1]:
    for j in range(8):
     w=j*pi/4
     line([(a*.261,-.184*cos(w),.794+.184*sin(w)),(a*.367,-.231*cos(w),.794+.231*sin(w)),(a*.436,-.18*cos(w),.794+.18*sin(w))],[.019,.024,.009],gold)
     ball((a*.361,-.247*cos(w),.794+.247*sin(w)),.014,fx,2,7,4)
    line([(a*.099,-.104,.633),(a*.191,-.149,.513),(a*.201,-.119,.406)],[.049,.036,.001],gold)
  else:
   x=.096;z=.244
   for a in [-1,1]:
    pts=[(x+a*.081,-.383,z+.153),(x+a*.164,-.31,z+.246),(x+a*.237,-.219,z+.362),(x+a*.211,-.166,z+.519)]
    flair(pts,[.034,.065,.033,.001],[bronze,gold,main,hot],1,7)
    line([(x+a*.269,-.184,z+.169),(x+a*.27,-.184,z+.074),(x+a*.31,-.153,z-.093),(x+a*.206,-.18,z-.258)],[.007,.011,.012,.003],fx,2)
    for j in range(5):emblem(x+a*(.203-.027*j),-.328,z-.029-.081*j,.026,0,None,j)
    for j in range(3):
     p=[(x+a*.065,-.402,z+.029-j*.027),(x+a*.183,-.346,z+.069-j*.045),(x+a*.233,-.294,z+.107-j*.061)]
     line(p,[.022,.036,.001],gold if j!=1 else fx,1 if j!=1 else 2)
    line([(x+a*.097,-.394,z-.105),(x+a*.185,-.349,z-.125),(x+a*.264,-.293,z-.078),(x+a*.274,-.258,z-.031)],[.012,.009,.007,.001],gold)
   flare(x,-.49,z,.048,.091,hot,3)
 elif hero=='ember':
  for j in range(12):
   a=tau*j/12
   x,y=sin(a),cos(a)
   line([(x*.198,y*.198,1.047),(x*.217,y*.217,1.162),(x*.171,y*.171,1.207)],[.017,.022,.006],shade)
   ball((x*.185,y*.185,1.206),.011,iris,3,6,4)
  for d in (-1,1):
   for j in range(7):
    z=.574+j*.054
    line([(d*.116,-.113,z),(d*.175,-.041,z+.018),(d*.176,.009,z+.027)],[.007,.012,.006],gold)
   for j in range(4):emblem(.063*d,-.186,.597+.102*j,.028,0,iris,j)
   line([(d*.118,-.129,.136),(d*.216,-.172,.286),(d*.294,-.146,.488),(d*.334,-.114,.611)],[.038,.04,.034,.004],bronze)
   line([(d*.107,-.134,.144),(d*.212,-.188,.298),(d*.301,-.176,.491),(d*.343,-.141,.612)],[.017,.021,.009,.001],iris,3)
   ring(d*.221,-.141,.323,.065,.013,gold,1,'y',1,12)
   diamond(d*.221,-.16,.323,.031,.052,iris,3)
def trim():
 # ceremonial metal closures, woven piping and inset enamel
 w=scale
 for s in [-1,1]:
  if hero!='ember':
   flair([(0,-.154,1.542),(s*.062,-.153,1.57),(s*.131,-.118,1.623),(s*.143,-.027,1.661)],[.011,.013,.011,.002],gold,1)
   for i in range(5):
    x=.047+.028*i
    ball((s*x*w,-.184+.009*i,1.376+.026*i),.009,pale,1,7,4)
   for i in range(3):
    x=.044+.031*i
    line([(s*x*w,-.127,1.253+.023*i),(s*(x+.018)*w,-.125,1.274+.026*i),(s*(x+.044)*w,-.125,1.249+.029*i)],[.003,.006,.002],gold)
  for j in range(3):
   a=.143+j*.038
   ball((s*a*w,-.131+.047*j,1.053),.009,pale,1,6,4)
  if hero in ('sun','jade'):
   # Winged knee-length panels
   for j in range(3):
    x=(.132+.067*j)*w
    p=[(s*.137*w,-.083,1.012),(s*x,-.147+.041*j,.917),(s*(x+.049),-.158+.045*j,.792),(s*(x+.092),-.091+.036*j,.616+j*.031),(s*(x+.13),-.029+.051*j,.532+.028*j)]
    flair(p,[.058,.081,.073,.052,.002],[shade,main,shade,main,gold],0,6,2,.27)
    line([(u,v-.024,z)for u,v,z in p],[.009,.013,.011,.016,.001],gold)
    line([(u+s*.029,v-.018,z+.051)for u,v,z in p],[.003,.005,.003,.004,.001],light)
   for i in range(3):emblem(0,-.218,.937-i*.059,.021,0,None,i)
  if hero=='moon':
   # Chain loop at the waist
   for i in range(9):
    u=i/8; x=s*(.038+.211*u)
    ring(x,-.164+.062*u,.985-.142*sin(pi*u),.016,.004,gold,1,'y',1.26,8,4)
   diamond(s*.165,-.144,.804,.016,.041,fx,2,gold)
  if hero=='storm':
   for j in range(4):
    x=.099+.041*j
    line([(s*.066,-.177,.948),(s*x*.94,-.236,.629),(s*x,-.331,.311),(s*(x+.039),-.361,.193)],[.007,.009,.008,.003],gold)
    flare(s*x,-.337,.316,.014,.027,hot,3)
  if hero=='frost':
   flake(s*.164,-.194,.844,.049)
   line([(s*.038,-.184,1.114),(s*.118,-.159,1.027),(s*.151,-.173,.885)],[.007,.011,.005],white)
   for j in range(3):
    x=.081+.031*j
    diamond(s*x,-.206+.017*j,.692+.014*j,.009,.039,fx,2,gold)
  if hero=='ember':
   # Hip satchels and ammo pouches
   x=s*.235
   loft([(x,y,z,r,r*.82,c)for y,z,r,c in [(-.036,.723,.059,bronze),(-.04,.762,.073,shade),(-.038,.845,.079,shade),(-.04,.863,.08,gold),(-.046,.911,.078,main),(-.043,.928,.059,bronze)]],1,8,False)
   for z in [.768,.838,.878]:
    ring(x,-.041,z,.072,.009,gold,1,'z',.87,8,4)
   diamond(x,-.115,.817,.016,.029,iris,3,gold)
def finery(s):
 if hero=='ember':return
 a=s*.194*scale
 if hero=='moon':
  for i in range(2):
   z=1.19-.065*i
   p=[(a,.056,z),(s*.258,.069,z-.144),(s*.423,.085,z-.281),(s*.459,.127,z-.43),(s*.584,.228,z-.498)]
   flair(p,[.031,.053,.031,.028,.001],[shade,main,light,tuft,fx],0,6,3,.33)
   line([(x,y-.019,z)for x,y,z in p],[.008,.009,.006,.003,.001],gold)
  return
 if hero in ('sun','jade'):
  # outer pennants sweep around the mantle edge
  x=.681 if hero=='sun' else .722
  pts=[(s*.155,.129,1.533),(s*.262,.214,1.41),(s*.392,.299,1.116),(s*.512,.474,.88),(s*x,.544,.594),(s*(x+.136),.481,.424),(s*(x+.161),.45,.277)]
  flair(pts,[.073,.116,.142,.109,.095,.069,.001],[shade,main,shade,shade,main,light,gold],0,8,3,.28)
  for k in (-1,1):
   q=[(a+k*r*s,y-.023,z)for (a,y,z),r in zip(pts,[.064,.091,.117,.09,.074,.053,.001])]
   flair(q,[.008,.012,.009,.014,.009,.011,.001],gold,1,5,2)
   line([(x,y+.046,z)for x,y,z in q],.008,gold)
  for j in range(3):
   x=.344+.07*j
   y=.352+.086*j
   z=1.14-.171*j
   flare(s*x,y-.064,z,.026,.067,light)
   diamond(s*x,y+.04,z,.036,.083,fx,2,gold)
  p=[(s*.258,.22,1.441),(s*.431,.262,1.214),(s*.62,.368,1.03),(s*.764,.532,.985),(s*.906,.611,.966)]
  if hero=='sun':
   for i in range(2):
    q=[(a+i*s*(.045*j),y+i*.052,z+i*.035*j)for j,(a,y,z)in enumerate(p)]
    flair(q,[.05,.068,.053,.035,.001],[main,light,gold,fx,hot],0,7,3,.26)
    line([(x,y-.024,z)for x,y,z in q],[.008,.008,.007,.009,.001],hot,2)
 elif hero=='frost':
  for j in range(3):
   a=(.247+.067*j)
   p=[(s*.078,.191,1.601),(s*a,.262,1.456),(s*(a+.186),.322,1.358+j*.062),(s*(a+.338),.388,1.348+j*.131),(s*(a+.451),.427,1.445+j*.165)]
   flair(p,[.074,.061,.093,.052,.001],[shade,main,light,white,hot],0,7,3,.33)
   line([(x,y-.036,z)for x,y,z in p],[.008,.014,.012,.009,.001],fx,2)
 elif hero=='storm':
  # Constellation silk brocade
  for i in range(3):
   x=.19+i*.051
   p=[(s*x,.372,1.368),(s*(x+.123),.421,1.066),(s*(x+.183),.478,.793),(s*(x+.245),.48,.58)]
   flair(p,[.043,.11,.091,.001],[shade,main,light,gold],0,7,3,.45)
   line([(x,y+.037,z)for x,y,z in p],[.007,.009,.007,.001],gold)
def grip(z1,z2,r=.033):
 sweep([(0,0,z1),(0,0,z1+.025),(0,0,z2-.034),(0,0,z2)],[r*1.2,r,r,r*1.2],[gold,shade,shade,gold],1,9)
 for z in (z1+.018,z2-.018):ring(0,0,z,r*1.22,.009,gold)
 for j in range(6):ring(0,0,z1+.048+j*(z2-z1-.096)/5,r,.004,bronze,1,'z',1,9,4)
def sword(s):
 T=hero=='sun'
 grip(-.269 if T else -.18,.152)
 diamond(0,0,-.277 if T else -.18,.052,.079,fx,2,gold)
 # bevelled fuller and flickering blade
 L=1.62 if T else 1.051
 r=.151 if T else .091
 z0=.19
 loft([(s*dx*r,0,z0+(L-z0)*z,r*w,t,c)for z,dx,w,t,c in [(0,0,.52,.033,bronze),(.077,0,.965,.051,gold),(.183,.09,1,.053,white),(.73,.12,.63,.031,white),(.93,.48,.29,.02,hot),(1,.73,.005,.001,hot)]],1,4,False)
 for a in (-1,1):
  line([((a*u+s*dx)*r,0,z0+(L-z0)*z)for z,dx,u in [(0,0,.52),(.077,0,.965),(.183,.09,1),(.73,.12,.63),(.93,.48,.29),(1,.73,0)]],[.019,.016,.014,.009,.005,.001],fx,2)
  sweep([(a*.024,0,.156),(a*.129,-.004,.174),(a*.223,-.006,.219),(a*.33,-.009,.393)],[.071,.059,.046,.003],[bronze,gold,gold,pale],1,6,False,.56)
  sweep([(a*.061,-.02,.177),(a*.197,-.017,.205),(a*.309,-.018,.19)],[.051,.034,.002],[gold,main,fx],1,5,False,.72)
  sweep([(a*.066,-.021,.203),(a*.137,-.031,.341),(a*.17,-.006,.562)],[.05,.047,.001],[bronze,main,gold],1,6,False,.44)
  for d in [-1,1]:
   line([(a*.078,.051*d,.458),(a*.039,.047*d,.587),(a*.066,.039*d,.692 if T else .612)],[.016,.012,.001],gold)
 for d in [-1,1]:
  sweep([(0,.044*d,.252),(.02*s,.058*d,.451),(.018*s,.05*d,L*.626),(r*s*.63,.018*d,L*.938)],[.055,.066,.039,.001],[bronze,main,main,fx],1,4,False,.27)
  sweep([(0,.067*d,.252),(.023*s,.071*d,.451),(.018*s,.068*d,L*.626),(r*s*.49,.027*d,L*.866)],[.021,.023,.018,.001],[hot,fx,fx,hot],2,4,False,.33)
  ring(0,.054*d,.211,.102,.021,gold,1,'y')
  diamond(0,.079*d,.21,.071,.102,fx,2,gold)
  diamond(0,.112*d,.21,.043,.061,hot,2)
def bow():
 grip(-.177,.177,.035)
 for s in (-1,1):
  # nested recurved limbs with ice glass inlays
  arc=[(0,0,.141*s),(-.097,0,.251*s),(-.144,0,.377*s),(-.087,0,.51*s),(.073,0,.689*s),(.116,0,.791*s),(.053,0,.923*s)]
  sweep(arc,[.046,.084,.069,.064,.047,.031,.002],[bronze,gold,bronze,white,gold,light,pale],1,8,False,.86)
  for d in (-1,1):
   sweep([(x,y+d*v,z)for (x,y,z),v in zip(arc,[.036,.067,.051,.046,.036,.029,.002])],[.023,.054,.047,.034,.023,.017,.002],[shade,main,main,white,main,fx,hot],0,5,False,.31)
   sweep([(x,y+d*v,z)for (x,y,z),v in zip(arc,[.042,.082,.063,.055,.040,.033,.002])],[.014,.018,.018,.012,.011,.005,.001],[hot,fx,hot,fx,hot,hot,hot],2,5,False,.38)
  for i in range(3):
   x=-.071-.036*i;z=(.182+.055*i)*s
   pts=[(x,0,z),(x-.108,.003,z+s*.062),(x-.176,.008,z+s*(.14+.061*i)),(x-.193+.027*i,.009,z+s*(.231+.099*i))]
   sweep(pts,[.042,.068,.044,.001],[bronze,gold,gold,pale],1,5,False,.58)
   sweep([(a,b-.027,v)for a,b,v in pts],[.017,.05,.025,.001],[main,light,white,fx],0,6,False,.49)
   sweep([(a,b-.043,v)for a,b,v in pts],[.012,.024,.011,.001],[fx,fx,hot,hot],2,6,False,.24)
  ring(-.126,-.063,.296*s,.075,.012,gold,1,'y')
  diamond(-.126,-.086,.296*s,.047,.082,fx,2,gold)
  # String built separately below for draw and release.
  diamond(.111,-.043,.791*s,.028,.051,fx,2,gold)
 hand=rig['WeaponL'][0]
 joint('String',hand+V((.115,0,0)),'WeaponL')
 for s in (-1,1):line([(.115,0,.791*s),(.268,.004,0)],.005,hot,2,5)
 for i in range(3):diamond(.264,-.007,(i-1)*.115,.028,.041,hot,2)
 use('WeaponL')
def staff():
 sweep([(0,0,z)for z in (-.761,-.664,-.39,.177,.671,.905)],[.001,.043,.032,.039,.048,.079],[fx,gold,shade,main,shade,gold],1,10)
 for z in (-.628,-.519,-.248,-.111,.123,.252,.626,.802):
  ring(0,0,z,.045 if z<.6 else .062,.009,gold)
 diamond(0,0,-.543,.065,.135,fx,2,gold)
 for i in range(2):
  line([(.041*cos(j*.64+pi*i),.041*sin(j*.64+pi*i),.141+j*.023) for j in range(26)],.007,gold)
 for s in (-1,1):
  pts=[(0,0,.686),(.098*s,0,.829),(.228*s,0,.976),(.263*s,0,1.127),(.231*s,0,1.285),(.126*s,0,1.446 if s==-1 else 1.382)]
  sweep(pts,[.011,.069,.057,.043,.029,.001],[pale,gold,main,light,gold,pale],1,7,False)
  sweep([(x,y-.04,z)for x,y,z in pts],[.002,.036,.032,.022,.018,.001],[hot,fx,fx,hot,fx,hot],2,6,False,.42)
  for j in range(3):
   pts=[(s*(.058+j*.037),.007,.756+j*.05),(s*(.174+j*.056),.008,.791+j*.063),(s*(.24+j*.064),.027,.909+j*.112)]
   sweep(pts,[.042,.047,.002],[bronze,gold,pale],1,5,False,.72)
   sweep([(x,y-.022,z)for x,y,z in pts],[.032,.021,.001],[main,light,white],0,5,False,.41)
  x=s*.295
  diamond(x,-.034,1.205,.034,.072,fx,2,gold)
  ring(x,0,1.104,.034,.009,gold,1,'y')
  for j in range(4):ball((x,0,1.03-j*.046),.014,gold,1,6,4)
  diamond(x,0,.829,.031,.067,fx,2,gold)
 ring(0,0,1.13,.186,.011,gold,1,'y')
 ring(0,0,1.13,.156,.008,fx,2,'y')
 diamond(0,0,1.13,.097,.176,fx,2,gold)
 diamond(0,-.075,1.13,.043,.104,hot,2)
 diamond(0,0,.852,.06,.087,fx,2,gold)
 diamond(0,0,1.445,.057,.117,fx,2,gold)
 for i in range(6):
  a=i*tau/6
  ball((.186*sin(a),-.021,1.13+.186*cos(a)),.022,gold,1,7,4)
def hammer():
 sweep([(0,0,z)for z in [-.363,-.321,-.234,.171,.486,.611,.921]],[.024,.079,.059,.06,.086,.087,.089],[gold,bronze,main,shade,gold,black,main],1,10,False)
 diamond(0,0,-.313,.078,.112,fx,2,gold)
 for j in range(9):ring(0,0,-.212+.073*j,.071,.009,gold)
 # Octagonal horizontal warhammer
 st=len(points)
 loft([(0,0,z,r,r*.94,c)for z,r,c in [(-.435,.181,black),(-.41,.223,gold),(-.344,.236,bronze),(-.293,.213,main),(-.236,.193,light),(-.165,.208,shade),(0,.23,main),(.165,.208,shade),(.236,.193,light),(.293,.213,main),(.344,.236,bronze),(.41,.223,gold),(.435,.181,black)]],1,8,False,pi/8)
 for s in (-1,1):
  ring(0,0,.335*s,.214,.021,gold,1,'z',.94,8)
  ring(0,0,.44*s,.153,.017,fx,2,'z',.94,8)
  ring(0,0,.443*s,.089,.023,gold,1,'z',.94,8)
  ball((0,0,.446*s),(.07,.07,.021),fx,2,8,4)
  ring(0,0,.253*s,.19,.014,fx,2,'z',.94,8)
 for i in range(st,len(points)):
  x,y,z=points[i];points[i]=(z,y,.794-x)
 ring(0,-.213,.791,.168,.023,gold,1,'y')
 diamond(0,-.244,.791,.141,.181,main,1,gold)
 diamond(0,-.302,.791,.082,.116,fx,2,gold)
 diamond(0,-.331,.791,.038,.057,hot,2)
 for s in (-1,1):
  sweep([(s*.124,-.126,.786),(s*.199,-.121,.933),(s*.248,-.1,1.019),(s*.229,-.073,1.147)],[.046,.067,.048,.002],[bronze,gold,main,gold],1,6,False)
 diamond(0,0,1.055,.071,.141,fx,2,gold)
def shield():
 # convex kite shield with layered inlaid scales
 x0=.096;z0=.184
 ps=[(0,.514),(.291,.325),(.404,.369),(.373,.031),(.227,-.267),(0,-.528),(-.227,-.267),(-.373,.031),(-.404,.369),(-.291,.325)]
 for f,c in [(1,bronze),(.967,gold),(.889,main),(.811,shade),(.758,main)]:
  plate([(x+x0 if f==1 else x*f+x0,z*f+z0)for x,z in ps],[-.119+abs(x)*.17-(1-f)*.37 for x,z in ps],c,.087,1,.114)
 for s in (-1,1):
  for i in range(3):
   X=x0+s*(.076+.05*i);Z=z0-.121+.095*i
   sweep([(x0,-.324,Z-.084),(X,-.284,Z),(X+.119*s,-.241,Z+.076),(X+.164*s,-.175,Z+.232)],[.037,.036,.039,.001],[bronze,gold,gold,pale],1,6,False)
   sweep([(x0,-.335,Z-.084),(X,-.312,Z),(X+.119*s,-.27,Z+.076),(X+.164*s,-.196,Z+.232)],[.009,.009,.011,.001],[hot,fx,fx,hot],2,6,False)
 ring(x0,-.331,z0+.042,.177,.018,gold,1,'y')
 diamond(x0,-.351,z0+.056,.151,.241,main,1,gold)
 diamond(x0,-.415,z0+.056,.083,.141,fx,2,gold)
 diamond(x0,-.446,z0+.056,.041,.074,hot,2)
 diamond(x0,-.219,z0-.361,.036,.064,fx,2,gold)
 # rear reinforcing bars visible in the isometric view
 for s in [-1,1]:
  line([(x0+s*.24,.044,z0+.212),(x0,.009,z0+.036),(x0-s*.161,.016,z0-.199)],.027,shade)
  for j in range(3):
   ball((x0+s*(.28-j*.043),.061,z0+.199-j*.177),.026,gold,1,8,4)
 ring(x0,.044,z0+.019,.119,.022,bronze,1,'y')
 diamond(x0,.051,z0+.019,.061,.083,fx,2)
def gun():
 # Brassed cannon, segmented cooling rails and glass overcharge core
 loft([(0,0,z,r,r,c)for z,r,c in [(-.317,.111,black),(-.293,.149,bronze),(-.26,.154,gold),(-.211,.132,main),(-.131,.132,light),(-.073,.085,shade),(.105,.092,black),(.154,.194,bronze),(.215,.215,gold),(.378,.213,main),(.46,.202,light),(.493,.195,gold),(.511,.143,black),(.585,.148,steel),(.949,.145,black),(1.022,.165,bronze),(1.059,.211,main),(1.151,.209,gold),(1.183,.161,shade)]],1,14,False)
 for z,r,c in [(-.24,.144,gold),(.212,.214,bronze),(.243,.213,gold),(.374,.215,shade),(.442,.200,bronze),(.522,.16,gold),(.702,.162,bronze),(.971,.169,gold),(1.106,.21,shade),(1.153,.211,gold)]:
  ring(0,0,z,r,.019,c,1,'z',1,16)
 for i in range(10):
  a=i*tau/10
  x,y=.147*sin(a),-.147*cos(a)
  r=.026 if i%2 else .018
  sweep([(x,y,.533),(x,y,.609),(x,y,.93),(x,y,1.02)],[r,r,r,r],[bronze,main,light,gold]if i%2 else [fx,hot,fx,hot],1 if i%2 else 2,5,False)
  ball((x*1.41,y*1.41,.31),.025,pale,1,8,4)
  ball((x*1.46,y*1.46,1.064),.019,gold,1,8,4)
 for z,r,c,m in [(1.187,.145,bronze,1),(1.195,.106,fx,2),(1.20,.073,gold,1),(1.213,.048,hot,2)]:
  ring(0,0,z,r,.012,c,m)
 for s in (-1,1):
  # Vent fins and pressure gauges
  x=s*.141
  sweep([(x,0,.235),(s*.225,0,.44),(s*.239,0,.586),(s*.178,0,.961)],[.046,.056,.044,.001],[bronze,gold,main,light],1,6,False)
  sweep([(s*.174,0,.827),(s*.261,0,.946),(s*.246,0,1.146)],[.031,.048,.001],[bronze,gold,gold],1,6,False)
  ring(0,.217*s,.318,.109,.018,gold,1,'y')
  ball((0,.217*s,.318),(.09,.036,.09),black,1)
  ring(0,.251*s,.318,.066,.007,iris,2,'y')
  diamond(0,.259*s,.318,.021,.048,hot,2)
 ring(0,.174,.773,.065,.013,bronze)
 line([(-.097,.124,.774),(-.093,.249,.774),(.076,.249,.774),(.098,.124,.774)],.014,gold)

def pose(anim,t):
 f=sin(t*tau)
 g=cos(t*tau)
 a=sin(t*pi)
 p=sin(max(0,min(1,t*2))*pi)
 h=sin(min(1,max(0,(t-.25)/.75))*pi)
 v=sin(min(1,max(0,(t-.16)/.35))*pi)
 k=sin(min(1,max(0,(t-.44)/.56))*pi)
 P={}; z=0
 bodyYaw={'sun':-10,'moon':-7,'frost':-11,'storm':-5,'jade':-6,'ember':-9}[hero]
 P['Body']=(1,0,bodyYaw)
 P['Head']=(-2,0,-bodyYaw*.73)
 P['Cape']=(3,0,0)
 for s in (-1,1):
  tside=side(s)
  P['Hair'+tside]=(1,0,0)
  P['Thigh'+tside]=(s*9,0,s*5)
  P['Knee'+tside]=(2,0,0)
  P['Foot'+tside]=(-s*9-2,0,s*2)
  P['Arm'+tside]=(-4,-s*(17 if hero in ('moon','frost','ember','storm') else 14),0)
  P['Forearm'+tside]=(-16,0,0)
  P['Weapon'+tside]=(20,s*38,0)
 if hero=='sun':P['WeaponL']=(3,-51,0)
 elif hero=='storm':
  P['WeaponL']=(23,-41,0)
  P['ArmR']=(-12,-32,0)
  P['ForearmR']=(-61,0,0)
  P['WeaponR']=(67,18,0)
 elif hero=='jade':
  P['WeaponL']=(11,-49,0)
  P['ArmR']=(-20,-22,0)
  P['ForearmR']=(-24,0,0)
  P['WeaponR']=(37,19,20)
 elif hero=='frost':
  P['WeaponL']=(15,-52,0)
  P['WeaponR']=(54,76,-11)
 elif hero=='moon':
  P['WeaponL']=(-9,-143,-3)
  P['WeaponR']=(21,74,8)
 elif hero=='ember':
  P['WeaponL']=(46,-65,-10)
 def turn(b,x=0,y=0,z=0):
  prev=P.get(b,(0,0,0))
  P[b]=(prev[0]+x,prev[1]+y,prev[2]+z)
 if anim=='Idle':
  z=.009*f-.012
  if hero=='moon':
   turn('Body',9,-5,-11)
   turn('Head',-7,6,8)
   turn('ThighL',-25,5)
   turn('ThighR',-8,5)
   turn('KneeL',21)
   turn('ForearmL',21)
   turn('ArmR',-6,-11)
   turn('WeaponR',-18,15,0)
   z-=.054
  elif hero=='jade':
   turn('Body',4,-3,-4)
   turn('Head',-4,3,4)
   for s in (-1,1):
    turn('Thigh'+side(s),-12,3-8*s)
    turn('Knee'+side(s),18)
    turn('Foot'+side(s),-9,6*s)
   z-=.051
  elif hero=='ember':
   turn('Body',1,5,9)
   turn('Head',-2,-9-2*g,-9)
   turn('ThighL',-5,-5)
   turn('ThighR',-4,-5)
   turn('KneeR',8)
   turn('ArmR',28,-2)
   turn('ForearmR',-24,29,-28)
  elif hero=='storm':
   z=.094+.045*f
   turn('Body',-1,-2,2)
   turn('Head',1,2,-2)
   turn('ArmL',-3,4)
   turn('WeaponL',3,-5)
   turn('FootR',16)
   turn('FootL',21)
  elif hero=='frost':
   turn('Head',-2,4,4)
   turn('ArmL',-5,5)
   turn('WeaponL',4,-7)
   turn('ArmR',12,-8)
   turn('ForearmR',-17,-9)
   turn('WeaponR',22,19,-8)
  elif hero=='sun':
   turn('Body',2,2,-5)
   turn('Head',-1,-3,3)
   turn('ArmR',8,-8)
   turn('ForearmR',-16,4)
   turn('ThighL',-5,-1)
   turn('KneeL',4)
   turn('ThighR',-2,-3)
  turn('Body',g*.52,f*.59,1.5*f)
  turn('Head',-1.8*g,1.8*f,-4*f)
  turn('Cape',2+3*g,4*f,-2*g)
  for s in [-1,1]:
   d=side(s)
   turn('Arm'+d,1.4*f,1.7*g*s)
   turn('Forearm'+d,-3*g)
   turn('Weapon'+d,f,-2*g)
   turn('Hair'+d,4+3*g,3*f*s,2*g)
 elif anim=='Run':
  z=-.039+.053*abs(g)
  P['Body']=(9,-2*f,7*f)
  P['Head']=(-7,3*f,-6*f)
  P['Cape']=(27+5*g,7*f,-4*f)
  for s in (-1,1):
   d=side(s)
   lift=max(0,s*g)
   P['Hair'+d]=(17+5*g,6*f,7*g)
   P['Thigh'+d]=(s*37*f-22-18*lift,0,s*2)
   P['Knee'+d]=(15+56*lift+8*s*f,0,0)
   P['Foot'+d]=(-6-12*s*f+8*lift,0,0)
   P['Arm'+d]=(-19*s*f+7,-17*s,0)
   P['Forearm'+d]=(-34+6*s*f,0,0)
   turn('Weapon'+d,-4+3*g*s,8*s,-7*s)
   if hero=='moon':turn('Arm'+d,25,-9*s)
   if hero=='storm':
    z=.093+.031*g
    P['Body']=(6,-1*f,4*f)
    P['Thigh'+d]=(2+6*s*f,0,s*2)
    P['Knee'+d]=(8+6*s*g,0,0)
    P['Foot'+d]=(6,0,0)
    P['Arm'+d]=(-8*s*f+7,-22*s,0)
 elif anim in ('Attack','Cast','Skill','Ult'):
  def q(rot):return Euler(tuple(rad(a) for a in rot)).to_quaternion()
  def world(blade,rot,alpha):
   nm='Weapon'+blade
   chain=q(P['Body']) @ q(P['Arm'+blade]) @ q(P['Forearm'+blade])
   local=chain.inverted() @ q(rot)
   goal=q(P[nm]).slerp(local,min(1,max(0,alpha)))
   P[nm]=tuple(math.degrees(a)for a in goal.to_euler('XYZ'))
  def gate(st,en):
   d=min(1,max(0,(t-st)/(en-st)))
   return d*d*(3-2*d)
  def span(st,peak,hold,end):return gate(st,peak)-gate(hold,end)
  basic=anim=='Attack'; skill=anim=='Skill'; ult=anim=='Ult'; cast=anim=='Cast'
  b=1 if ult else .63 if cast or skill else 0
  z=0
  load=span(0,.13,.14,.31)
  impact=span(.08,.29,.42,.93)
  recoil=span(.25,.51,.59,.98)
  swipe=span(.08,.26,.37,.89)
  flow=span(0,.21,.56,1)
  jump=span(.02,.22,.23,.47)
  z=-.044*impact
  bodylean=1-8*load+11*impact
  P['Body']=(bodylean,-3*load+4*impact,bodyYaw-18*load+30*impact)
  turn('Head',5*load-8*impact,4*load-6*impact,15*load-24*impact)
  turn('Cape',11*load+19*recoil,15*impact-11*load,11*g*a)
  for s in (-1,1):
   d=side(s)
   turn('Thigh'+d,-19*impact-14*a*b+s*11*a)
   turn('Knee'+d,17*impact+20*a*b)
   turn('Foot'+d,-8*impact-6*a*b-s*11*a)
   turn('Hair'+d,12*load+8*recoil,11*impact-15*load,-7*recoil)
  if hero=='sun' or (hero=='jade' and not skill):
   high=ult or (hero=='jade' and cast)
   if high:
    # Full overhead lift followed by a downward cleave.
    r=span(0,.16,.22,.42)
    u=span(.14,.41,.57,.99)
    z=.49*jump-.067*u if ult else .12*jump-.061*u
    turn('Body',-11*r+19*u,-8*r,7*u)
    turn('Head',8*r-14*u)
    turn('ArmL',-109*r-57*u,3*r-11*u,24*u)
    turn('ForearmL',-28*r+17*u)
    turn('ArmR',-72*r+25*u,22*r-12*u,-18*r)
    world('L',(-28*r+(117 if hero=='jade' else 109)*u,-15*r+6*u,0),span(0,.131,.57,.98))
   elif skill:
    # Two complete sweeps around the body.
    turn('Body',3*a,0,720*gate(0,.93))
    turn('ArmL',-6*a,48*flow)
    turn('ArmR',-24*flow,-25*a)
    turn('WeaponL',7*a,-97*flow)
   else:
    factor=1.24 if cast else 1
    turn('ArmL',-58*load-48*swipe,32*load-6*swipe,8*load+20*swipe)
    turn('ForearmL',-9*load+11*swipe)
    turn('ArmR',33*swipe,-19*load,9*swipe)
    if cast:turn('Body',14*swipe,0,-12*load+13*swipe)
    # Angle of the edge in world coordinates, independent of elbow flexion.
    sweepAngle=-18*load+87*gate(.121,.258)+52*factor*gate(.258,.49)
    world('L',(sweepAngle,-54 if hero=='sun' else -41,0),span(0,.114,.49,.93))
  elif hero=='jade':
   # Tower-shield brace with hammer raised.
   u=span(0,.22,.59,1)
   turn('Body',-5*u,3*u,-51*u)
   turn('Head',0,0,39*u)
   turn('ArmR',-23*u,23*u,-16*u)
   turn('ForearmR',-16*u,21*u)
   turn('ArmL',-64*u,15*u,9*u)
   world('R',(-11,0,-9),u)
   world('L',(-12,-24,0),u)
  elif hero=='moon':
   if skill or ult:
    n=2 if ult else 1
    turn('Body',5*flow,8*flow,360*n*gate(0,.91))
    z=(.29 if ult else .132)*a
    for s in [-1,1]:
     d=side(s)
     turn('Arm'+d,-16*f*flow,-s*41*flow)
     turn('Weapon'+d,12*g*flow,(-9 if s<0 else 92)*flow)
   else:
    turn('ArmL',-42*load-48*swipe,31*load,6*load+28*swipe)
    turn('ForearmL',12*swipe)
    turn('ArmR',-56*recoil,-26*load,23*load-39*recoil)
    turn('ForearmR',11*recoil)
    world('L',(13+138*gate(.115,.413),-75,0),span(0,.13,.48,.94))
    world('R',(24+138*gate(.19 if cast else .313,.499 if cast else .635),68,0),span(0,.17,.62,.94))
  elif hero=='frost':
   if skill:
    # Reverse vault. Arms rise and knees tuck at the apex.
    z=.78*sin(t*pi)
    P['Body']=(1-360*gate(.04,.96),0,bodyYaw)
    turn('ArmL',-52*flow,21*flow)
    turn('ArmR',-69*flow,-17*flow)
    turn('WeaponL',39*flow,24*flow)
    for s in (-1,1):
     d=side(s)
     turn('Thigh'+d,-76*flow)
     turn('Knee'+d,86*flow)
   else:
    u=span(0,.16,.434,.899)
    pull=span(.05,.209,.225,.43)
    release=span(.208,.368,.57,.869)
    P['Body']=(1-6*u,3*u,bodyYaw+58*u)
    P['Head']=(-2+3*u,0,-bodyYaw*.73-51*u)
    turn('ArmL',-64*u-38*b*u,-11*u,-31*u)
    turn('ForearmL',5*u)
    turn('ArmR',-46*u+43*release,11*pull,-66*u)
    turn('ForearmR',-23*pull+12*release,19*u)
    world('L',(-23*b,-19-32*b,86),u)
    world('R',(90-38*b,-5,-14),u)
    if ult:z=.237*flow
  elif hero=='ember':
   if skill:
    z=.23*a
    turn('Body',16*flow)
    turn('ArmL',36*flow)
    turn('ArmR',55*flow)
    turn('WeaponL',-156*flow,-23*flow)
    for s in (-1,1):
     turn('Thigh'+side(s),29*flow)
   else:
    u=span(0,.158,.47,.924)
    blast=span(.18,.292,.306,.608)
    if ult:blast=abs(sin(t*pi*4))*flow
    turn('Body',-8*u-6*blast,0,5*u)
    turn('ArmL',-36*u-51*b*u+14*blast,-12*u,5*u)
    turn('ForearmL',-11*u+8*blast)
    turn('ArmR',-36*u,24*u,-18*u)
    world('L',(89-57*b*b-14*blast,-3,4),u)
  elif hero=='storm':
   if skill or ult:
    z=(.41 if ult else .132)*flow
    turn('Body',-13*flow,0,-16*flow)
    turn('Head',-8*flow,0,18*flow)
    turn('ArmL',(-81 if ult else -44)*flow,14*flow)
    turn('ArmR',-54*flow,-21*flow)
    turn('ForearmR',18*flow)
    world('L',(-4,-21,0),flow)
    world('R',(13,12,5),flow)
   else:
    u=span(.055,.243,.39,.899)
    turn('ArmL',-83*load-47*u,19*load-9*u,21*u)
    turn('ArmR',-49*u,-15*load)
    turn('ForearmR',29*u)
    world('L',(-9+95*gate(.07,.245),-11*load,0),span(0,.104,.39,.89))
    world('R',(32,15,5),u)
 elif anim=='Die':
  u=.5-.5*cos(min(1,t*1.32)*pi)
  z=-.969*u
  P['Body']=(-87*u+9*a,4*u,bodyYaw+13*u)
  P['Head']=(7*u,6*u,-28*u)
  P['Cape']=(-3*u,11*u,0)
  for s in (-1,1):
   d=side(s)
   P['Thigh'+d]=(7*s*(1-u)-20*a,0,0)
   turn('Knee'+d,32*a)
   P['Arm'+d]=(-8-13*a,-s*(17+37*u),0)
   P['Forearm'+d]=(-19+23*u,0,0)
   turn('Weapon'+d,-27*u,29*s*u)
 return P,z
def greaves(s,b,c,w):
 # Sculpted kneeguards and overlapping instep plates
 base={'sun':'ce3531','frost':'bdeafe','jade':'137656','moon':'32204d','storm':'4f2687','ember':'ce4c18'}[hero]
 if hero=='ember':
  for k in range(2):
   z=.263+.087*k
   loft([(c,0,z+d,.119*w,.118*w,m)for d,m in [(-.043,bronze),(-.022,gold),(.036,shade),(.044,bronze)]],1,10,False)
   ring(c,0,z,.116*w,.009,iris,3,'z',1,10,4)
  ring(c+s*.113,0,.323,.084,.011,gold,1,'x')
  ball((c+s*.112,0,.323),(.022,.061,.061),shade,1,8,4)
 if hero!='storm':
  for j in range(2):
   z=.463-.117*j
   poly=[(b-.096*w,z+.038),(b-.07*w,z+.092),(b,z+.043),(b+.116*w,z+.089),(b+.084*w,z-.029),(c,z-.097)]
   plate(poly,[-.108,-.127,-.149,-.099,-.124,-.135],gold,.06,1,.017,pale)
   plate([(x*.79+c*.21,(h-z)*.79+z)for x,h in poly],[-.129,-.136,-.161,-.113,-.144,-.149],base,.031,1,.024,light)
  diamond(b,-.186,.485,.062*w,.071,shade,1,gold)
  diamond(b,-.209,.49,.025,.042,fx,2)
  if hero in ('frost','moon','sun','jade'):
   for j in range(2):
    p=[(b+s*.066,-.066,.336+j*.044),(b+s*.123,-.036,.401+j*.053),(b+s*.154,.01,.458+j*.076),(b+s*.175,.034,.538+j*.091)]
    flair(p,[.017,.039,.023,.001],[shade,main,light,gold],1,6,2)
    line([(x,y-.02,z)for x,y,z in p],[.003,.009,.005,.001],gold)
 use('Foot'+side(s))
 for d in [-1,1]:
  x=c+s*.014
  p=[(x,-.269,.063),(x+d*.049*w,-.217,.126),(x+d*.084*w,-.109,.154),(x+d*.095*w,-.036,.175)]
  flair(p,[.017,.018,.021,.009],[gold,base,base,gold],1,6,2)
  line([(u,v-.007,z+.012)for u,v,z in p],[.003,.007,.006,.001],gold)
 diamond(c+s*.017,-.26,.097,.021,.027,shade,1,gold)
def final_shape():
 """Individual measurements and continuous per-region sculpt for the adult rigs.
 Blender units are the same for all six actors. Proportions use the actual chin
 and crown of the cranium, excluding helmets, topknots and raised weapons.
 """
 top=2.45
 heads={'sun':7.19,'frost':7.13,'storm':7.25,'jade':6.91,'moon':7.23,'ember':6.98}[hero]
 h=top/heads
 chin=1.714+portraits[hero][2]
 f=h/(2.283-chin)
 shoulder=1.985 if not skinny else 1.981
 elbow=1.548 if not skinny else 1.558
 palm=1.127 if not skinny else 1.151
 collar=top-h
 wide={'jade':.926,'sun':1.014,'frost':.938,'storm':.927,'moon':.922,'ember':.923}[hero]
 ax=.266*scale*wide
 ex=ax+.053
 wx=ex+.031
 grip=V((wx,-.138,palm))
 hip=1.243 if skinny else 1.221
 knee=.645
 # Vertical landmarks match the new pelvis, ribs, clavicle, chin and shoulders.
 def mapping(z,keys):
  for i in range(len(keys)-1):
   a,x=keys[i];b,y=keys[i+1]
   if z<=b:break
  return x+(y-x)*(z-a)/(b-a)
 trunk=[(0,0),(.54,.677),(.987,hip),(1.071,hip+.102),(1.291,1.633),(1.526,shoulder),(1.606,2.033),(1.658,2.07),(1.7,collar-.012),(1.78,collar+.062)]
 def warp(p,group):
  x,y,z=p
  if group.startswith(('Head','Eye','Lid','Hair','Mouth','Smile','Jaw','LipLow','Brow','Iris','Ends')):
   oldz=z
   x*=f*(.937 if mask else .916);y*=f*.947;z=top+(z-2.283)*f
   if group.startswith(('Hair','Ends')):
    follow=clamp((2.241-oldz)/.886,0,1)
    x*=1+.283*follow
    y*=1+.218*follow
    z-=follow*(.21 if hero=='ember' else .323)
  elif group.startswith(('Thigh','Knee','Foot')):
   # Long femur and tibia with the original ankle and heel volume.
   z=mapping(z,[(0,0),(.116,.127),(.293,.346),(.522,knee),(.971,hip-.02)])
   x*=.963 if skinny else 1.012
   y*=.956 if skinny else 1.023
  elif group=='Body':
   m=mapping(z,[(.137,1),(.927,.978),(1.055,.947),(1.225,.89),(1.404,.97),(1.526,wide),(1.604,.88),(1.676,.797),(1.78,.75)])
   x*=m
   y*=m if z<1.41 else m*.987
   z=mapping(z,trunk)
  elif group.startswith(('Cape','Mantle')):
   y*=1.083
   x*=1.084 if hero in ('sun','frost','moon')else 1
   z=mapping(z,[(0,.039),(.6,.758),(1.16,1.477),(1.572,2.01),(1.87,2.27)])
  elif group.startswith(('Arm','Forearm')):
   sx=-1 if group.endswith('L')else 1
   # Scale deltoid, elbow, gauntlet and palm independently from the weapon.
   oldx=mapping(z,[(.92,.363),(.989,.363),(1.253,.33),(1.526,.266),(1.82,.266)])*scale
   newx=mapping(z,[(.92,wx),(.989,wx),(1.253,ex),(1.526,ax),(1.82,ax)])
   size=(1.015 if skinny else 1.041) if z<=1.04 else (.939 if skinny else 1.014)
   x=(x-sx*oldx)*size+sx*newx
   y=-.138+(y+.138)*size if z<1.09 else y*size
   z=mapping(z,[(.91,palm-.077),(.982,palm),(1.045,palm+.063),(1.18,elbow-.109),(1.253,elbow),(1.426,shoulder-.124),(1.526,shoulder),(1.86,shoulder+.285)])
  elif group.startswith(('Weapon','String','Barrel')):
   sx=1 if group=='WeaponR' else -1
   w={'sun':1.016,'jade':1.04,'moon':.993,'frost':1.075,'storm':1.014,'ember':.97}[hero]
   x=(x-sx*.363*scale)*w+sx*wx
   y=(y+.138)*w-.138
   z=(z-.982)*w+palm
  return V((x,y,z))
 for group,ids in bone_ids.items():
  for i in ids:points[i]=tuple(warp(points[i],group))
 for group,(o,p) in rig.items():rig[group]=(warp(o,group),p)
 print('ANATOMY:',hero,'heads',heads,'cranium',top,'chin',round(collar,4),'eye',round(top-(2.283-1.935)*f,4),'shoulder',shoulder,'elbow',elbow,'grip',palm,'hip',hip,'knee',knee)
def extra_joints():
 global overlaps
 overlaps={}
 def segment(b,name,o,weight):
  joint(name,o,b)
  for i in bone_ids[b]:
   f=clamp(weight(*points[i]),0,1)
   if f<.001:continue
   f=f*f*(3-2*f)
   overlaps[i]=(b,name,f)
 if hero!='ember':
  for sign in [-1,1]:
   f=lambda x,y,z:((1.49-z)/.58 if hero!='moon' else (1.24-z)*1.99 if z<1.11 else (y-.12)*1.82)*(1 if x*sign>0 else 0)
   segment('Cape','Mantle'+side(sign),(sign*.232,.304,1.16),f)
 for d in ('L','R'):
  if 'Hair'+d in rig:
   o=rig['Hair'+d][0]
   segment('Hair'+d,'Ends'+d,(o.x,.303 if hero=='storm' else .589,o.z-.341),lambda x,y,z:(o.z-z-.081)*1.83)
 if hero=='ember':segment('WeaponL','Barrel',rig['WeaponL'][0]+V((0,0,.504)),lambda x,y,z:(z-1.487)*14.1)
def additional(P,anim,t,z):
 f=sin(tau*t);g=cos(tau*t);a=sin(t*pi)
 def pulse(c,w):return max(0,1-abs((t-c)/w))**2
 def turn(b,x=0,y=0,h=0):
  r=P.get(b,(0,0,0));P[b]=(x+r[0],y+r[1],h+r[2])
 step=0;cross=0
 # Hair, pendants and brocade lag behind each change of direction.
 for s in [-1,1]:
  d=side(s)
  if anim=='Idle':
   turn('Mantle'+d,6+4*sin(t*tau+s*.718),-s*5-6*f,3*g)
   turn('Ends'+d,4+6*sin(t*tau+s*.511),8.1*f,5.2*g)
   turn('Hair'+d,1+2.4*g,2.2*f*s)
   turn('Arm'+d,1.25*f,-.71*g*s)
  elif anim=='Run':
   turn('Mantle'+d,8+6*sin(t*tau*2+s*.718),-s*9-6*f,6*g)
   turn('Ends'+d,6+7*sin(t*tau*2+s*.511),12*f,7*g)
   turn('Arm'+d,-7*s*f,-s*4)
  elif anim=='Die':
   turn('Mantle'+d,9*a,-8*s*a)
  else:
   lag=sin((t-.18)*tau)*a
   turn('Mantle'+d,14*a+9*lag,-13*s*a-9*lag,27*lag)
   turn('Ends'+d,17*a+6*g*a,-16*lag,13*lag)
   turn('Hair'+d,3*a,7*s*lag)
 if anim=='Idle':
  if hero=='moon':z+=.045
  elif hero=='jade':z+=.019
  elif hero=='ember':z+=.013
  elif hero=='storm':z+=.036
  turn('Head',.94*f,1.2*g,-1.76*f)
  turn('WeaponL',1.31*g,1.7*f)
  if hero=='sun':
   turn('ArmL',-11-4*g,-4)
   turn('ForearmL',-5+3*f)
   turn('WeaponL',18+2*f,2*f)
   turn('ArmR',17+f,-4)
   turn('Body',1.3*g,1,-4)
   turn('Head',-2*g,-.8,4)
  if hero=='moon':
   turn('ArmR',-5-6*g)
   turn('WeaponR',18,8*f)
   turn('ArmL',8,-3)
  if hero=='jade':turn('ForearmL',-5+3*f,-6)
  if hero=='frost':
   turn('ArmL',-12+4*g,2)
   turn('WeaponL',12+3*f,6*g)
  if hero=='ember':
   turn('WeaponL',-7+3*g,6*f)
   turn('Head',-3*f,3*g,4*g)
  if hero=='storm':
   turn('ArmR',-12+6*g,-5)
   turn('WeaponR',3*g,9*f)
  turn('Barrel',0,0,4*g)
 elif anim=='Run':
  z-=.018 if hero!='storm' else 0
  cross=.026*f
 elif anim not in ('Idle','Run','Die'):
  # Delayed recoil, advancing and recovery steps
  melee=hero in ('moon','jade','sun')
  impact=.412 if anim=='Ult' and hero in ('sun','jade') else .271
  strike=pulse(impact,.137)
  unload=sin(pi*clamp((t-.12)/.69,0,1))**2
  if melee and anim!='Skill':
   step=-.187*unload-.093*strike+.023*f
   cross=.028*a
   turn('Body',-4*pulse(.113,.14)+3.2*strike,0,4.1*strike)
   turn('Head',-3*strike,-2*a,-4*strike)
   turn('ArmL',-7.6*strike,0,2.4*strike)
   if anim=='Ult':
    if hero!='moon':step*=1.35
    z+=.147*pulse(.211,.193)
  if hero=='ember':
   shot=abs(sin(t*pi*4))*a if anim=='Ult' else pulse(.286,.137)
   turn('Barrel',0,0,64*a+67*shot)
   turn('ArmL',13*shot,0,-3*shot)
   turn('WeaponL',-16*shot)
   turn('Body',-5*shot)
   step=.095*shot
  elif hero=='frost':
   turn('ArmR',6.2*pulse(.371,.18),-4*a)
   if anim=='Ult':z+=.124*unload
  elif hero=='storm':
   turn('Head',-6*strike,4*a)
   turn('ArmR',-9*strike,-14*strike)
   z+=.129*unload
  elif hero=='moon':
   turn('ArmR',-9*pulse(.467,.108))
 if hero=='storm' and anim not in ('Die','Run','Idle'):
  for s in [-1,1]:
   P['Thigh'+side(s)]=(3+s*3*f,0,0)
   P['Knee'+side(s)]=(3+2*s*g,0,0)
   P['Foot'+side(s)]=(7+3*s*g,0,0)
 return (cross,step,z)
def bake_occlusion(mesh):
 """Bake short-range soft contact shading directly into the painted vertex colors."""
 from mathutils.bvhtree import BVHTree
 tree=BVHTree.FromPolygons([v.co for v in mesh.vertices],[tuple(p.vertices)for p in mesh.polygons])
 rays=[]
 samples=22
 for i in range(samples):
  z=(i+.5)/samples
  a=2.399963*i;r=sqrt(1-z*z)
  rays.append((r*cos(a),r*sin(a),z))
 cols=mesh.color_attributes['Color'].data
 skip=no_occlusion.copy()
 for i,p in enumerate(mesh.polygons):
  if p.material_index>=2:skip.update(p.vertices)
 for v in mesh.vertices:
  if v.index in skip:continue
  N=v.normal
  if N.length<.5:continue
  X=N.orthogonal().normalized();Y=N.cross(X)
  start=v.co+N*.004
  ambient=0
  for x,y,z in rays:
   d=tree.ray_cast(start,X*x+Y*y+N*z,.112)[3]
   if d is not None:ambient+=(1-d/.112)**1.21
  c=tuple(cols[v.index].color)
  ao=clamp(.63*ambient/samples,0,.431)
  cols[v.index].color=(c[0]*(1-ao*.89),c[1]*(1-ao),c[2]*(1-ao*.92),1)
def expression_weights():
 # Lower jaw deforms the skin. Bilateral smile controls taper at the Cupid's bow.
 if 'Jaw' in rig:
  for i in face_range:
   x,y,z=points[i]
   f=clamp((1.834-z)/.089,0,1)*clamp((-y+.04)/.112,0,1)
   if f>.001:overlaps[i]=('Head','Jaw',f*f*(3-2*f))
  w=portraits[hero][5]
  for b in ['Mouth','LipLow']:
   for i in bone_ids[b]:
    x,y,z=points[i]
    f=clamp((abs(x)/w-.18)/.711,0,1)
    f=f*f*(3-2*f)
    if f>.001:overlaps[i]=(b,'Smile'+side(x),f)
def easing(t,a,b):
 x=clamp((t-a)/(b-a),0,1)
 return x*x*(3-2*x)
def hold(t,a,b,c,d):return easing(t,a,b)-easing(t,c,d)
def expression(pb,action,t,frame):
 # Controls are keyed on their own tracks so gaze, brow, jaw and lips
 # can be edited independently in the Blender action editor.
 b=pb.name
 if not b.startswith(('Eye','Lid','Brow','Smile','Iris','Mouth','Jaw','LipLow')):return
 s=1 if b.endswith('R')else -1
 wave=sin(tau*t);cycle=cos(tau*t)
 blink=0;gaze=0;pitch=0;raiseB=0;tilt=0;smile=0;speak=0;focus=0
 if action=='Portrait':
  glance=hold(t,.041,.168,.239,.382)
  proud=hold(t,.265,.439,.677,.922)
  sigh=hold(t,.633,.701,.747,.842)
  blink=hold(t,.188,.217,.233,.266)+hold(t,.745,.782,.8,.841)
  gaze=-.005*glance+.0034*proud
  pitch=-.0025*glance+.0007*proud
  raiseB=.004*glance+.006*proud+.004*s*proud
  tilt=2*glance-1.6*proud
  smile=.77*proud-.13*glance
  speak=.29*hold(t,.341,.408,.429,.515)+.11*hold(t,.524,.568,.593,.647)
  focus=.035*proud
  if hero=='sun':
   tilt+=3.2*proud
   raiseB+=s*.004*proud
   smile+=.148*proud*s
   focus=.095*proud
  elif hero=='ember':
   if s<0:blink+=hold(t,.383,.423,.521,.571)
   smile+=.35*proud
   pitch+=.002*sigh
   raiseB+=.003*proud
   speak=.98*hold(t,.304,.389,.592,.704)
  elif hero=='frost':
   smile+=.24*proud
   speak=.105*proud
   raiseB-=.003*proud
   focus=.082*proud
  elif hero=='moon':
   blink+=.127*proud
   tilt-=2.2*proud
   raiseB+=.002*glance-.004*proud
  elif hero=='storm':
   smile=.66*proud
   pitch+=.0021*glance
   tilt+=1.5*glance
   focus=.039*proud
  elif hero=='jade':
   speak=.774*hold(t,.317,.407,.452,.536)+.56*hold(t,.567,.633,.677,.751)
   smile=.4*proud
 elif action=='Idle':
  blink=hold(t,.49,.535,.545,.582)
  gaze=.0022*wave-.0017*hold(t,.62,.69,.771,.857)
  pitch=.0008*wave
  raiseB=.00154*wave+s*.00115*(cycle-1)
  tilt=.75*wave
  smile=.17+.21*wave
  speak=.042+.047*wave if hero=='ember' else 0
 elif action=='Die':
  blink=easing(t,.097,.286)
  raiseB=-.004*blink
  smile=-.56*blink
  speak=.24*blink
 elif action=='Run':
  focus=.065
  raiseB=-.001+.001*wave
  tilt=-1.8
 elif action in ('Attack','Cast','Skill','Ult'):
  emphasis=hold(t,0,.183,.463,.921)
  focus=(.11 if hero!='ember' else .04)*emphasis
  raiseB=-.006*emphasis
  tilt=-3.9*emphasis
  smile=-.427*emphasis
  if action in ('Cast','Ult'):speak=.528*hold(t,.066,.244,.32,.594)
  if action=='Ult':
   raiseB+=.009*hold(t,.264,.352,.427,.592)
   speak+=.255*hold(t,.112,.233,.413,.611)
 blink=clamp(blink,0,1)
 scale=(1,1,1);delta=(0,0,0);r=0
 if b.startswith('Eye'):
  scale=(1,1,max(.016,1-.984*blink-focus))
  delta=(0,.035*blink**6,-.004*blink)
 elif b.startswith('Lid'):
  scale=(1,1,max(.165,1-.835*blink-focus))
  delta=(0,0,-.008*blink)
 elif b.startswith('Brow'):
  delta=(0,-.00035,raiseB-.002*blink)
  r=s*tilt
 elif b.startswith('Iris'):
  delta=(gaze,gaze*.371*s,pitch)
  scale=(1+.046*smile,1,1+.023*smile)
 elif b.startswith('Jaw'):
  delta=(0,.0011*speak,-.0065*speak)
 elif b=='Mouth':
  scale=(1+.046*smile,1,1)
  delta=(0,-.0005,.0003*smile)
 elif b=='LipLow':delta=(0,.00047*speak,-.0125*speak)
 elif b.startswith('Smile'):
  delta=(s*.001*smile,.00027*smile,.0059*smile-.0015*speak)
 pb.scale=scale;pb.location=tuple(u*.577 for u in delta)
 pb.rotation_euler=(0,rad(r),0)
 pb.keyframe_insert('rotation_euler',frame=frame,group=b)
 pb.keyframe_insert('location',frame=frame,group=b)
 pb.keyframe_insert('scale',frame=frame,group=b)
def portrait(P,t,z):
 # Restrained close-up gestures and distinctive weapon rests.
 glance=hold(t,.036,.177,.231,.414)
 proud=hold(t,.215,.451,.642,.913)
 release=hold(t,.56,.702,.719,.878)
 def turn(b,x=0,y=0,h=0):
  p=P.get(b,(0,0,0));P[b]=(p[0]+x,p[1]+y,p[2]+h)
 turn('Head',2.3*glance-3.4*proud,1.4*glance-1.74*proud,-7.3*glance+3.97*proud)
 turn('Body',-1.4*proud,0,2.32*proud)
 turn('HairR',6.4*glance+5*release,7*proud)
 turn('MantleL',4*proud,4*glance,-7*proud)
 turn('MantleR',5*proud,-4*glance,6*proud)
 if hero=='sun':
  turn('ArmL',-28*proud,7*proud,-8*proud)
  turn('ForearmL',-8*proud,-6*proud)
  turn('WeaponL',39*proud,-9*proud,8*proud)
  turn('ArmR',12*proud)
  turn('Head',-.9*proud,-2.5*proud,5*proud)
 elif hero=='jade':
  turn('ArmR',-14*proud,-6*proud)
  turn('WeaponR',8*proud,4*proud)
  turn('ArmL',-12*proud,-6*proud)
  turn('WeaponL',28*proud,4*proud)
  turn('Head',8*glance+4*release,-1.7*proud)
 elif hero=='frost':
  turn('ArmL',-15*proud,13*proud)
  turn('WeaponL',9*proud,-23*proud,-14*proud)
  turn('ArmR',-11*proud,-17*proud)
  turn('Head',2.2*proud,6*proud,-2.91*proud)
 elif hero=='storm':
  turn('ArmL',-4*proud,12*proud)
  turn('WeaponL',4*proud,-14*proud)
  turn('ArmR',-14*proud,-19*proud)
  turn('WeaponR',32*proud,11*proud)
  turn('Head',3*glance,-4*proud,1*proud)
 elif hero=='moon':
  turn('ArmL',10*proud,23*proud)
  turn('WeaponL',-11*proud,-28*proud)
  turn('ArmR',-5*proud,-13*proud)
  turn('WeaponR',-17*proud,9*proud)
  turn('Head',6*proud,1*proud,-13*glance)
 elif hero=='ember':
  turn('ArmL',27*proud)
  turn('WeaponL',-43*proud,-12*proud)
  turn('ArmR',-59*proud,-19*proud)
  turn('ForearmR',-34*proud,-34*proud,21*proud)
  turn('Head',3.8*proud,-5.3*proud,-8*proud)
  turn('HairR',6*proud,-9*proud)
  turn('HairL',4*proud,10*proud)
 return z
def plant(P,t,loc,mode):
 """Analytic two-link leg solve. Both soles stay planted as weight shifts."""
 if hero=='storm':return loc # caster levitates
 s0={'sun':1,'frost':-1,'moon':1,'jade':1,'ember':-1}[hero]
 stagger={'sun':.208,'frost':.189,'moon':.286,'jade':.216,'ember':.167}[hero]
 stance={'sun':.286,'frost':.221,'moon':.294,'jade':.317,'ember':.214}[hero]
 phase=tau*t
 amp=.78 if mode=='Portrait'else 1
 shift=s0*(.047+.034*amp*sin(phase-.47))
 fore=.018*cos(phase)
 def turn(b,x=0,y=0,h=0):
  p=P.get(b,(0,0,0));P[b]=(p[0]+x,p[1]+y,p[2]+h)
 turn('Body',1.33*cos(phase),-s0*2.12+1.27*sin(phase),2.11*sin(phase+.18))
 turn('Head',-.78*cos(phase),1.24*s0-1.18*sin(phase),-1.57*sin(phase+.18))
 for s in (-1,1):
  d=side(s)
  turn('Arm'+d,-3-3.2*sin(phase+s*.74),-s*(2.2+1.72*sin(phase+.61)),s*1.67*cos(phase+.84))
  turn('Forearm'+d,-5.7-3.21*sin(phase+s*.693),2.03*cos(phase+s*.526),2.53*sin(phase+s*.21))
  turn('Weapon'+d,6+1.93*sin(phase+s*.34),-2*cos(phase+s*.58),4*sin(phase+s*1.252))
 if hero=='sun':
  turn('Body',.74,-1,-6)
  turn('Head',.5,1,4)
  turn('ArmR',14,-7)
  turn('ForearmR',16,12,0)
  turn('ArmL',-7,3)
  turn('ForearmL',-7)
  turn('WeaponL',12,-3)
 if hero=='frost':
  turn('Body',-1.5,-4,5)
  turn('Head',1,4,-4)
  turn('ArmR',-7,-2)
  turn('ForearmR',-14)
  turn('WeaponR',21,7)
 if hero=='jade':
  turn('Body',3,1,-5)
  turn('Head',-1,-1,4)
  turn('ArmR',2,-6)
  turn('WeaponR',4,-4)
 if hero=='moon':
  turn('Body',2,-3,-5)
  turn('Head',-2,2,4)
 if hero=='ember':
  turn('Body',-1,3,5)
  turn('Head',1,-3,-5)
  turn('ArmR',11,1)
 # Find highest permitted pelvis height, then bend each knee toward a pole.
 root=rig['Body'][0]
 Q=Euler(tuple(rad(a) for a in P['Body'])).to_quaternion()
 cap=.24
 anchors=[]
 for s in (-1,1):
  d=side(s);plant=s0==s
  A,B,C=[rig[n+d][0] for n in ('Thigh','Knee','Foot')]
  L1=(B-A).length;L2=(C-B).length
  hip=root+V((shift,fore,0))+Q@(A-root)
  ankle=V((s*stance*(.876 if plant else 1.087),.069 if plant else -stagger,.118))
  v=ankle-hip
  cap=min(cap,v.z+sqrt(max(.001,(L1+L2)**2-v.x*v.x-v.y*v.y)))
  anchors.append((s,d,hip,ankle,A,B,C,L1,L2))
 z=cap-(.024 if hero=='moon' else .014 if hero=='jade' else .008)-.005*sin(phase+.21)
 def setEuler(name,q):
  P[name]=tuple(math.degrees(x)for x in q.to_euler('XYZ'))
 for s,d,hip,ankle,A,B,C,l1,l2 in anchors:
  hip.z+=z
  direction=ankle-hip
  length=direction.length;direction.normalize()
  pole=V((s*(.29 if s==s0 else .55),-1,0))
  kneeAxis=(pole-direction*pole.dot(direction)).normalized()
  d1=(length*length+l1*l1-l2*l2)/(2*length)
  knee=hip+d1*direction+sqrt(max(0,l1*l1-d1*d1))*kneeAxis
  upper=(B-A).rotation_difference(knee-hip)
  lower=(C-B).rotation_difference(ankle-knee)
  sole=Euler((0,0,rad(s*(14 if s==s0 else 21)))).to_quaternion()
  setEuler('Thigh'+d,Q.inverted()@upper)
  setEuler('Knee'+d,upper.inverted()@lower)
  setEuler('Foot'+d,lower.inverted()@sole)
 return (shift,fore,z)
def make_blend():
 extra_joints()
 expression_weights()
 final_shape()
 # One articulated rig with weighted cloth, plumes and facial controls.
 arm=bpy.data.armatures.new('Constellation')
 ob=bpy.data.objects.new(hero.title(),arm)
 bpy.context.collection.objects.link(ob)
 bpy.context.view_layer.objects.active=ob
 ob.select_set(True)
 bpy.ops.object.mode_set(mode='EDIT')
 # Align rest bones with the anatomical segments. Keyframes are converted
 # into each bone's local rest basis after the world-space solve.
 for b,(o,pr) in rig.items():
  bn=arm.edit_bones.new(b);bn.head=o
  delta=V((0,.037,0))
  d=b[-1]
  if b=='Body':delta=rig['Head'][0]-o
  elif b=='Head':delta=V((0,0,.337))
  elif b.startswith('Thigh'):delta=rig['Knee'+d][0]-o
  elif b.startswith('Knee'):delta=rig['Foot'+d][0]-o
  elif b.startswith('Foot'):delta=V((0,-.205,-.058))
  elif b.startswith('Arm'):delta=rig['Forearm'+d][0]-o
  elif b.startswith('Forearm'):delta=rig['Weapon'+d][0]-o
  elif b.startswith('Weapon'):delta=V((0,0,.291 if d=='L' else .147))
  elif b.startswith('Hair'):delta=rig['Ends'+d][0]-o
  elif b.startswith('Ends'):delta=V((0,.12,-.317))
  elif b=='Cape':delta=V((0,.243,-.435))
  elif b.startswith('Mantle'):delta=V((0,.171,-.591))
  elif b=='Barrel':delta=V((0,0,.41))
  bn.tail=o+delta
  if pr:
   bn.parent=arm.edit_bones[pr]
   if (bn.head-bn.parent.tail).length<.0001:bn.use_connect=True
 bpy.ops.object.mode_set(mode='OBJECT')
 arm.display_type='STICK'
 basis={b.name:b.matrix_local.to_quaternion() for b in arm.bones}
 mesh=bpy.data.meshes.new(hero+' mesh')
 mesh.from_pydata(points,[],polys);mesh.update()
 obj=bpy.data.objects.new(hero.title()+' armor',mesh)
 bpy.context.collection.objects.link(obj)
 for title,metal,rough,emit in [('Silk',.045,.69,0),('Orichalcum',.41,.36,0),('Spirit fire',.01,.32,1.45),('Starlight',0,.36,1),('Porcelain',0,.58,.11)]:
  mat=bpy.data.materials.new(title)
  mat.use_nodes=True
  tree=mat.node_tree
  p=tree.nodes.get('Principled BSDF')
  p.inputs['Metallic'].default_value=metal
  p.inputs['Roughness'].default_value=rough
  paint=tree.nodes.new('ShaderNodeVertexColor')
  paint.layer_name='Color'; paint.location=(-540,230)
  tree.links.new(paint.outputs[0],p.inputs['Base Color'])
  if emit:
   p.inputs['Emission Color'].default_value=(*col('fff7e8' if title=='Starlight' else 'ffac8a' if title=='Porcelain' else fx),1)
   p.inputs['Emission Strength'].default_value=.65 if title!='Porcelain' else .128
  mesh.materials.append(mat)
 for i,p in enumerate(mesh.polygons):p.material_index=slots[i];p.use_smooth=smooths[i]
 cc=mesh.color_attributes.new('Color','BYTE_COLOR','POINT')
 cc.data.foreach_set('color',[v for c in colours for v in c])
 mesh.color_attributes.active_color=cc
 bm=bmesh.new();bm.from_mesh(mesh)
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
 bm.to_mesh(mesh);bm.free();mesh.update()
 if not os.environ.get('STUDIO_FAST'):bake_occlusion(mesh)
 obj.parent=ob
 for b,ids in bone_ids.items():
  group=obj.vertex_groups.new(name=b)
  if ids:group.add(ids,1,'REPLACE')
 for i,(a,b,f) in overlaps.items():
  obj.vertex_groups[a].add([i],1-f,'REPLACE')
  obj.vertex_groups[b].add([i],f,'REPLACE')
 mod=obj.modifiers.new('Constellation','ARMATURE');mod.object=ob
 scene=bpy.context.scene
 scene.render.fps=30;scene.frame_start=0;scene.frame_end=120
 ob.animation_data_create()
 for action,dur,step in [('Idle',96,6),('Run',20,2),('Attack',22,2),('Cast',30,2),('Skill',30,2),('Ult',48,2),('Die',36,3),('Portrait',120,4)]:
  ac=bpy.data.actions.new(action)
  ac.use_fake_user=True
  ob.animation_data.action=ac
  previous={}
  for frame in range(0,dur+1,step):
   act='Idle' if action=='Portrait'else action
   P,z=pose(act,frame/dur)
   pos=additional(P,act,frame/dur,z)
   if action=='Portrait':portrait(P,frame/dur,z)
   if act=='Idle':pos=plant(P,frame/dur,pos,action)
   for pb in ob.pose.bones:
    pb.rotation_mode='XYZ'
    if pb.name.startswith(('Eye','Lid','Brow','Smile','Iris','Mouth','Jaw','LipLow')):
     if frame==0:
      for k in range(0,dur+1,2):expression(pb,action,k/dur,k)
     continue
    rest=basis[pb.name]
    q=rest.inverted() @ Euler(tuple(rad(a) for a in P.get(pb.name,(0,0,0)))).to_quaternion() @ rest
    pb.rotation_euler=q.to_euler('XYZ',previous.get(pb.name,Euler()))
    previous[pb.name]=pb.rotation_euler.copy()
    pb.keyframe_insert('rotation_euler',frame=frame,group=pb.name)
    if hero=='frost' and pb.name in ('String','WeaponR'):
     t=frame/dur
     draw=action in ('Attack','Cast','Ult')
     if pb.name=='String':pb.scale=(1+1.68*max(0,1-abs(t-.17)/.133) if draw else 1,1,1)
     else:pb.scale=(max(.012,min(1,1-min((t-.235)*19,(.867-t)*7.5))) if draw else 1,)*3
     pb.keyframe_insert('scale',frame=frame,group=pb.name)
    if pb.name=='Body':
     pb.location=rest.inverted()@V(pos);pb.keyframe_insert('location',frame=frame,group=pb.name)
 ob.animation_data.action=bpy.data.actions.get('Idle')
 scene.frame_set(0)
 for screen in bpy.data.screens:
  for area in screen.areas:
   if area.type=='VIEW_3D':
    sp=area.spaces.active
    sp.shading.color_type='VERTEX'
    sp.overlay.show_overlays=False
    sp.region_3d.view_distance=4.43
    sp.region_3d.view_location=(0,0,1.271)
    sp.region_3d.view_rotation=Euler((rad(85),0,rad(9))).to_quaternion()
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,hero+'.blend'),compress=True)
 path=os.path.join(MODELS,hero+'.glb')
 bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_animations=True,export_animation_mode='ACTIONS',export_force_sampling=True,export_frame_step=2,export_frame_range=True,export_vertex_color='ACTIVE',export_skins=True,export_influence_nb=4)
 with open(path,'rb') as fp:
  fp.seek(12)
  size=struct.unpack('<I',fp.read(4))[0];fp.seek(20)
  gltf=json.loads(fp.read(size))
 print('RESULT:',hero,len(arm.bones),len(mesh.vertices),len(mesh.polygons),len(mesh.loop_triangles),[(ac['name'],len(ac['channels'])) for ac in gltf['animations']],gltf['meshes'][0]['primitives'][0]['attributes'],os.path.getsize(path))
if __name__=='__main__':
 args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
 for hero in (args or characters.keys()):
  init()
  body();legs();head();arms()
  make_blend()
