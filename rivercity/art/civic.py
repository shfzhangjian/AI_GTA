"""Civic architecture and utility works, in metres, with the street to the south."""
from kit import *
import math as m

pi, tau, sin, cos = m.pi, m.tau, m.sin, m.cos
ivory, white, stone = '#f1ead7', '#f1f4f2', '#c0c4c0'
char, rail, steel = '#374859', '#8596a0', '#bfcbd0'
blue, sky, teal = 'g#355e76', 'g#648fa1', 'g#39838c'
grass, hedge = '#7fac5d', '#4e8a50'
asphalt, yellow = '#69777c', '#ffce56'
red, navy = '#c74332', '#1f5b91'


def b(x, y, z, w, d, h, c, a=0):
    """Box measured from bottom Z."""
    box(x, y, z+h*.5, w, d, h, c, a)


def disk(x, y, z, r, h, c, n=24, top=None):
    cyl(x, y, z+h*.5, r, h, c, n=n, r2=top)


def stripe(x1, y1, x2, y2, z, w, c, thick=.025):
    b((x1+x2)/2, (y1+y2)/2, z, m.hypot(y2-y1, x2-x1), w, thick, c, m.atan2(y2-y1, x2-x1))


def ring(x, y, z, rx, ry, width, c, n=28, start=0, end=tau):
    def p(t, dr):
        return (x + (rx-dr)*cos(t), y+(ry-dr)*sin(t), z)
    last = start
    for i in range(1, n+1):
        ang = start + (end-start)*i/n
        face([p(last, 0), p(ang, 0), p(ang, width), p(last, width)], c)
        last = ang


def lawn(x, y, w, d, c=grass):
    b(x, y, .18, w, d, .16, stone)
    b(x, y, .34, w-.28, d-.28, .025, c)


def bay(x, y, n, colors):
    b(x, y, .18, n*2.75+.75, 5.7, .03, asphalt)
    for i in range(n+1):
        u = x + (i-n*.5)*2.75
        b(u, y, .21, .09, 5.35, .015, white)
        if i == n:
            break
        b(u+1.375, y+1.98, .21, 1.5, .22, .12, yellow)
        if i < len(colors) and colors[i]:
            car(u+1.375, y-.17, color=colors[i], z=.22)


def pole(x, y, h, color=red):
    disk(x,y,.18,.32,.35,rail,8)
    disk(x,y,.53,.07,h,steel,8)
    b(x+1.05,y,h-1.06,2.1,.08,1.35,color)
    b(x+.49,y-.047,h-.23,.3,.02,.3,yellow,pi/4)


def lamp(x, y, h=4.5):
    disk(x,y,.18,.08,h,rail,6)
    disk(x,y,h+.15,.36,.27,ivory,8,.47)
    disk(x,y,h+.41,.52,.22,char,8,.07)


def sign(text,x,y,z,w,h,paint=white,plate=None):
    """Front-facing enamel letters. Convert outlines to mesh for offline play."""
    from pathlib import Path
    import bpy
    fonts = (Path('C:/Windows/Fonts/NotoSansSC-VF.ttf'),
             Path('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'),
             Path('/System/Library/Fonts/PingFang.ttc'))
    font=next((path for path in fonts if path.is_file()),None)
    if font is None:
        return
    curve=bpy.data.curves.new('Sign lettering',type='FONT')
    curve.font=bpy.data.fonts.load(str(font),check_existing=True)
    curve.body=text
    curve.resolution_u=2
    curve.space_character=1.16
    curve.offset=.014
    obj=bpy.data.objects.new('Outline',curve)
    mesh=bpy.data.meshes.new_from_object(obj)
    coords=[(v.co.x,v.co.y) for v in mesh.vertices]
    if coords:
        if plate: b(x,y,z-h*.5,w,.18,h,plate)
        ox,oy=map(min,zip(*coords))
        dx,dy=map(max,zip(*coords))
        sx,sy=.87*w/(dx-ox),.79*h/(dy-oy)
        scale=min(sx,sy*1.26)
        points=[(x+scale*(u-(dx+ox)*.5),y-.117,z+min(sy,sx)*(v-(dy+oy)*.5)) for u,v in coords]
        for poly in mesh.polygons:
            if poly.normal.z>.1:
                face([points[i] for i in poly.vertices],paint)
    bpy.data.meshes.remove(mesh)
    bpy.data.objects.remove(obj)
    bpy.data.curves.remove(curve)


def ac(x, y, z, w=2.15, d=2.15, h=1.16):
    b(x,y,z,w+.16,d+.12,.17,rail)
    b(x,y,z+.17,w,d,h,steel)
    for side in (-1,1):
        b(x,y+side*d*.5,z+.34,w*.83,.05,h*.6,rail)
    for i in range(max(1,round(w/d))):
        r=min(d,w)*.32
        u=x-w*.5 + (i+.5)*w/max(1,round(w/d))
        disk(u,y,z+h+.17,r+.1,.08,white,12)
        disk(u,y,z+h+.25,r,.05,char,12)
        disk(u,y,z+h+.3,r*.24,.05,steel,8)


def parapet(x, y, z, w, d, c=white, roof='#95a4a9', thick=.35):
    b(x,y,z,w+.28,d+.28,.24,c)
    b(x,y,z+.24,w-.16,d-.16,.055,roof)
    for side in (-1,1):
        b(x,y+side*d*.5,z+.24,w+.22,.22,thick,c)
        b(x+side*w*.5,y,z+.24,.22,d-.22,thick,c)


def office(x,y,w,d,floors,wall=white,glass=sky,trim=white,base=.18,height=3.6,pitch=3.5):
    """Rainscreen cladding, recessed bands of glazing and slab edges."""
    roof=base+floors*height
    b(x,y,base,w-.23,d-.23,height*floors,wall)
    for i in range(floors):
        z=base+i*height
        b(x,y,z+.22,w+.06,d+.06,.23,trim)
        b(x,y,z+.94,w-.06,d-.06,height-.94-.55,glass)
        b(x,y,z+.88,w+.02,d+.02,.12,rail)
    for s in (-1,1):
        for length,side in [(w,0),(d,1)]:
            n=max(2, round(length/pitch))
            for i in range(n+1):
                delta=(i/n-.5)*(length-.41)
                if side:
                    u,v=x+s*(w-.25)*.5, y+delta
                else:
                    u,v=x+delta, y+s*(d-.25)*.5
                b(u,v,base,.39,.39,roof-base,wall)
                if i<n:
                    u+=0 if side else (length-.41)*.5/n
                    v+=(length-.41)*.5/n if side else 0
                    b(u,v,base,.22,.22,roof-base,trim)
    parapet(x,y,roof,w,d,trim)
    return roof+.295


def portico(x,y,width,shade=char,z=3.65):
    b(x,y-1.7,z,width,3.65,.3,shade)
    b(x,y-1.7,z+.3,width-.34,3.4,.09,steel)
    b(x,y-.13,.18,width-.7,.38,z-.18,blue)
    b(x,y-1.64,.18,width-.1,3.87,.14,stone)
    for s in (-1,1):
        b(x+s*(width*.5-.48),y-3,.31,.25,.25,z-.31,rail)
        b(x+s*.85,y-.36,.31,.08,.13,z-.31,steel)


def fountain(x,y,r):
    disk(x,y,.18,r,.51,'#c5bda6',32)
    disk(x,y,.69,r-.26,.025,'g#4fbdca',32)
    ring(x,y,.727,r*.65,r*.65,.055,'#abe0d8')
    disk(x,y,.71,r*.2,1.17,ivory,16,r*.11)
    disk(x,y,1.88,r*.17,.46,ivory,24,r*.48)
    disk(x,y,2.34,r*.44,.07,'g#6fc9cd')
    disk(x,y,2.41,.12,.75,'#c8edf0',10,.045)
    for i in range(8):
        a = i*pi*.25
        beam((x+r*.45*cos(a),y+r*.45*sin(a),2.34),(x+r*.53*cos(a),y+r*.53*sin(a),.7),.052,'#a8dfea',5)


def hall():
    start('hall')
    lot('#cdc9bd')
    cream, sand, copper = '#f0dfbd', '#d6bc96', '#397876'
    # Limestone city hall, ceremonial stairs, copper lantern and four clock faces.
    for s in (-1,1):
        office(s*12.1,8,12,15,3,cream,blue,sand,height=3.9,pitch=3)
        b(s*12.1,8,12.12,12.2,15.2,.45,cream)
        b(s*12.1,8,12.57,11.8,14.8,.8,'#526875')
        for k in range(4):
            b(s*12.1,8,13.37+k*.43,12.2-k*1.48,15.2-k*1.48,.46,'#465b67')
        ac(s*12.2,10,15.12,3.8)
        for j in range(4):
            x=s*(7.6+3*j)
            b(x,.37,.26,.68,.58,11.56,cream)
            b(x,.26,11.35,.9,.72,.54,sand)
        lawn(s*13.9,-8.9,10.15,11.5)
        for u in (11,16.55):
            for v in (-6.3,-11.7):
                tree(s*u,v,.91,.36)
        b(s*13.9,-14.23,.36,9.52,.52,.68,hedge)
        b(s*13.9,-3.66,.36,9.52,.52,.68,hedge)
        for v in (-6.4,-16.9): lamp(s*7.85,v)
        pole(s*5.75,-8.6,7.6)
        b(s*7.4,-12.8,.18,.19,15.3,.016,'#a39e94')
        b(s*4.85,-16.65,.18,.19,7.5,.016,'#a39e94')
    b(0,6,.18,13.7,19,14.34,cream)
    b(0,-3.62,1.44,11.8,.35,10.99,blue)
    for i in range(7):
        b(0,-5.47+i*.18,.18+i*.19,15.1-i*.14,5.44-i*.36,.19,'#e3d8c6')
    for x in (-5.6,-3.35,-1.12,1.12,3.35,5.6):
        b(x,-5.84,1.51,1.19,1.19,.48,sand)
        disk(x,-5.84,1.99,.49,9.9,ivory,12,.38)
        b(x,-5.84,11.89,1.19,1.19,.63,sand)
    b(0,-4,12.52,14,6,1.32,cream)
    b(0,-7,12.58,13.8,.14,.2,sand)
    b(0,4.23,13.84,14.58,22.59,.7,sand)
    b(0,4.23,14.54,15,23,.35,cream)
    b(0,4.2,14.89,13.74,21.9,.28,'#65737a')
    for v in (3.46,-6.68):
        face([(-6.8,v,14.89),(6.8,v,14.89),(0,v,18.13)],cream)
    for s in (-1,1):
        face([(0,-7,18.38),(s*7,-7,14.9),(s*7,4,14.9),(0,4,18.38)],'#546776')
        beam((0,-6.9,18.29),(s*7,-6.9,14.91),.25,ivory,6)
    b(0,4.5,15,8.2,8.2,7.63,sand)
    for s in (-1,1):
        for t in (-1,1):
            b(s*3.72,4.5+t*3.72,15.02,.98,.98,7.61,cream)
        for j in range(2):
            def cp(u,v,f=4.14):
                return (s*f if j else u,4.5+(u if j else s*f),19.73+v)
            beam(cp(0,0,4.06),cp(0,0,4.22),2.02,'#a37f44',24)
            beam(cp(0,0,4.22),cp(0,0,4.26),1.77,ivory,24)
            for i in range(12):
                a=i*pi/6
                beam(cp(1.33*cos(a),1.33*sin(a),4.29),cp(1.6*cos(a),1.6*sin(a),4.29),.067,char,5)
            for u,v in ((0,1.22),(-.8,-.49)):
                beam(cp(0,0,4.31),cp(u,v,4.31),.102,char,6)
    b(0,4.5,22.63,8.9,8.9,.44,cream)
    disk(0,4.5,23.07,4.19,.87,'#275c5d',24)
    for j in range(6):
        disk(0,4.5,23.94+4.14*sin(j*pi/12),4.18*cos(j*pi/12),
             4.14*(sin((j+1)*pi/12)-sin(j*pi/12)),copper,24,max(.15,4.18*cos((j+1)*pi/12)))
    disk(0,4.5,28,.34,2.12,'#ceaa65',10,.06)
    sign('澜江市政厅',0,-7.055,13.34,7.8,1.16,'#72502d')
    fountain(0,-13.7,3.76)
    finish()


def school():
    start('school')
    lot('#d3cbba')
    rust='#b96646'
    roof=office(0,12,36,10,4,rust,blue,ivory,pitch=3.15)
    b(-11.75,6.6,.18,5.5,2.1,16.85,ivory)
    for i in range(4):
        b(-11.75,5.48,1.29+i*3.64,3.8,.18,2.32,sky)
    for x in (-7.5,-3,6): ac(x,13,roof,3.55,2)
    portico(0,7,7.8,rust)
    sign('实验中学',.5,6.84,14.77,10.5,2.23,white,rust)
    for x in (-16,16):
        lawn(x,2.7,4.6,6.7)
        tree(x,2.8,1.04,.36)
    pole(-10.2,2.9,8.5)
    # Schoolyard with banked lanes, painted key areas and backboards.
    b(0,-9,.18,35.5,19,.04,grass)
    for s in (-1,1):
        disk(s*8,-9,.224,9.35,.045,rust,40)
    b(0,-9,.22,16.1,18.7,.053,rust)
    for i in range(4):
        r=9.19-i*.75
        for s in (-1,1):
            ring(s*8,-9,.286,r,r,.075,white,22,(-.5 if s>0 else .5)*pi,(.5 if s>0 else 1.5)*pi)
            b(0,-9+s*(r-.0375),.274,16,.075,.012,white)
    for s in (-1,1):
        disk(s*8,-9,.276,6.7,.03,'#459278',28)
    b(0,-9,.276,16.1,13.4,.035,'#459278')
    b(0,-9,.313,21,10.76,.025,'#378480')
    b(0,-9,.338,.119,10.76,.02,white)
    ring(0,-9,.365,1.58,1.58,.1,white)
    for s in (-1,1):
        b(s*10.32,-9,.338,.09,10.52,.02,white)
        b(0,-9+s*5.17,.338,20.6,.09,.02,white)
        b(s*8.35,-9,.338,3.78,3.42,.02,'#de9453')
        ring(s*6.49,-9,.365,1.69,1.69,.1,white)
        b(s*11.31,-9,.306,.14,.15,3.12,steel)
        b(s*10.63,-9,3.32,1.39,.18,.13,steel)
        b(s*10,-9,2.9,.11,1.91,1.32,white)
        ring(s*9.63,-9,3.09,.35,.35,.09,red,14)
        for y in (-17.4,-10,-2.6):
            tree(s*19.01,y,.62)
    finish()


def cross(x,y,z,r,c,axis=0):
    if axis==1:
        b(x,y,z-.15*r,.22,r,.3*r,c)
        b(x,y,z-.5*r,.18,.3*r,r,c)
    else:
        b(x,y,z-.15*r,r,.22,.3*r,c)
        b(x,y,z-.5*r,.3*r,.18,r,c)


def hospital():
    start('hospital')
    lot('#c9ced0')
    accent='#348e96'
    roof=office(0,6.5,33,13,8,white,sky,white,pitch=4.55)
    for z in (4.55,15.44,26.3): b(0,6.5,z,33.3,13.3,.48,accent)
    for s in (-1,1):
        b(s*16.66,6.5,21,.39,7,7,white)
        cross(s*16.91,6.5,24.5,5.04,red,1)
    b(-7,-1.06,.18,7.67,3.36,30.88,white)
    b(-7,-2.83,2.65,4.35,.3,19.47,teal)
    for i in range(5): b(-7,-3,4.8+3.6*i,4.52,.13,.15,steel)
    cross(-7,-2.83,26.64,5.45,red)
    for i in range(3):
        ac(-6,2.7+3.87*i,roof,5.36,2.42,1.7)
    b(-12.32,6.5,roof,4.57,9,3.8,steel)
    disk(7.6,6.51,roof,6.03,.66,char,32)
    disk(7.6,6.51,roof+.66,5.93,.11,'#4b9089',32)
    ring(7.6,6.51,roof+.79,5.39,5.39,.29,yellow,36)
    for s in (-1,1): b(7.6+s*1.25,6.51,roof+.77,.75,5.5,.022,white)
    b(7.6,6.51,roof+.77,2.5,.74,.02,white)
    office(6.55,-3.88,21.5,8.95,2,white,teal,accent,height=4)
    portico(6,-8.35,11.64,accent,4.17)
    sign('市立医院',6.36,-8.53,7.83,10,2.18,white,accent)
    bay(-10.47,-15.45,6,[white,navy,None,'#92959e',white])
    b(6,-16,.18,25.55,5.91,.05,asphalt)
    for x in range(6):
        b(1.4+x*.8,-16,.23,.39,5.55,.018,white)
    # Emergency vehicles.
    for x in (-14.85,-10.85):
        b(x,-7.62,.37,2.33,5.86,2.33,white)
        b(x,-7.62,1.11,2.41,5.9,.39,red)
        b(x,-10.02,1.52,2.36,1.16,.85,blue)
        b(x,-9.6,2.7,2,.6,.21,navy)
        b(x,-6.7,2.7,1.59,.48,.04,red)
        b(x,-6.7,2.7,.48,1.59,.05,red)
        for s in (-1,1):
            for t in (-1,1):
                beam((x+s*.9,-7.62+t*1.7,.6),(x+s*1.21,-7.62+t*1.7,.6),.37,char,10)
    for x in (-18.4,18.4):
        for y in (-3,5,14): tree(x,y,.8)
    lawn(0,17.36,31.68,3.9)
    for x in (-12,-4,4,12): tree(x,17.36,.79,.37)
    finish()


def vehicle(x,y,c=red,bus=False):
    """A single-deck bus, or an engine with roll-up compartment doors."""
    d=10.9 if bus else 7.5
    b(x,y,.59,2.52,d,2.74,c)
    b(x,y,.94,2.55,d+.07,.22,ivory)
    b(x,y,3.34,2.49,d-.13,.15,white)
    b(x,y-d/2+.84,1.37,2.59,1.85,1.55,'g#254455')
    for s in (-1,1):
        b(x+s*.87,y-d/2,.98,.57,.18,.21,ivory)
        for t in (-1,1):
            v=y+t*(d*.5-1.61)
            beam((x+s*.99,v,.66),(x+s*1.32,v,.66),.48,char,12)
            beam((x+s*1.32,v,.66),(x+s*1.36,v,.66),.23,steel,8)
        if bus:
            for j in range(6):
                b(x+s*1.26,y-2.88+j*1.36,1.65,.065,1.26,1.31,blue)
        else:
            for j in range(3): b(x+s*1.26,y-.33+j*1.53,1.44,.1,1.32,1.32,steel)
            b(x+s*.54,y+.22,3.49,.15,d-.99,.3,steel)
    if bus:
        b(x,y+.89,3.49,1.66,3.3,.22,stone)
        for j in range(3): b(x,y+.06+.41*j,3.71,1.34,.16,.03,rail)
        b(x,y-d/2,3,1.55,.14,.21,yellow)
    else:
        for j in range(10): b(x,y-2.44+j*.6,3.57,1.02,.1,.1,steel)
        b(x,y-3.17,3.49,2.15,.51,.31,navy)


def fire():
    start('fire')
    lot('#aaafb0')
    crimson='#c53726'
    b(5,7,.18,25.3,17,7.85,crimson)
    parapet(5,7,8.03,25.3,17,white)
    for i in range(4):
        x=-4.3+i*6.2
        b(x,-1.67,.18,5.31,.4,5.41,white)
        b(x,-1.88,.18,4.84,.06,5.24,char)
        for j in range(6):
            b(x,-1.96,.32+j*.83,4.6,.15,.78,sky if j==3 else '#e44829')
        b(x,-1.53,6.24,5.63,.14,1.02,blue)
        b(x,-2.36,5.7,5.49,1.83,.14,steel)
        b(x-2.97,-11,.18,.112,17.36,.03,white)
        for s in (-1,1): b(x+s*1.8,-9,.18,.11,11.5,.03,yellow)
    b(17.8,-11,.18,.112,17.36,.03,white)
    sign('消防救援',5,-1.64,8.21,13.94,2.07,white,crimson)
    for s in (-1,1):
        for y in (1.45,5.11,8.77,12.43):
            b(5+s*12.67,y,3.85,.1,3.12,2.28,blue)
    vehicle(-4.3,-6.42)
    vehicle(8.1,-9.38)
    for j in range(5):
        b(2+j*3.09,7,8.34,1.99,11,.34,steel)
        b(2+j*3.09,7,8.68,1.68,10.7,.11,sky)
    office(-12.72,6,10.2,22.8,3,ivory,blue,crimson)
    b(-12.74,-5.43,.18,4.44,.44,10.93,crimson)
    b(-12.74,-5.69,.19,3.39,.24,3.2,blue)
    # Distinctive training tower with alternating voids.
    b(-12.71,11,11.2,7.51,8.14,12.25,crimson)
    for j in range(3):
        for s in (-1,1):
            b(-12.71+1.59*s,6.89,12+j*4,1.97,.14,2.71,char)
            b(-12.71+s*3.76,11,12+j*4,.16,4.55,2.71,blue)
        b(-12.71,11,14.5+j*4,7.8,8.41,.24,stone)
    parapet(-12.71,11,23.45,7.7,8.3,white)
    disk(-12.68,11,23.72,.12,4.83,steel,8)
    b(-12.71,11,28.32,.52,.52,.28,red)
    ac(-12.71,1,11.29,4.24)
    lawn(-14,-13.61,8.77,7.75)
    tree(-16,-12,.89,.36)
    tree(-11.85,-15.61,.77,.36)
    pole(-10,-9.6,6)
    for x in (-16,-8,0,8,16): tree(x,18.84,.73)
    finish()


def police():
    start('police')
    lot('#bdc5c9')
    roof=office(-5,7,24,19,5,'#e2e7e9',blue,white,height=3.7)
    b(-5,7,16.88,24.27,19.24,1.35,navy)
    for x in (-13,-9,2): ac(x,9.4,roof,2.54,3.41)
    office(12.47,8.55,10.72,16,3,white,blue,navy)
    b(-4,-3.28,.18,7.34,2.39,20.27,navy)
    for x in (-6.96,-1.04): b(x,-4.48,4.65,.51,.1,15.73,steel)
    b(-4,-4.6,5.28,4,.35,8.09,sky)
    # Enamel shield with a raised star.
    outline=[(-1.93,1.13),(0,1.77),(1.93,1.13),(1.57,-.81),(0,-2.03),(-1.57,-.81)]
    face([(-4+u,-4.57,16.99+v) for u,v in reversed(outline)],white)
    face([(-4+u*.86,-4.59,16.99+v*.86) for u,v in reversed(outline)],sky)
    for j in range(5):
        face([(-4,-4.66,16.91)]+[(-4+sin(i*pi/5)*r,-4.66,16.91+cos(i*pi/5)*r)
            for i,r in [(2*j+1,.54),(2*j,1.21),(2*j-1,.54)]],yellow)
    portico(-4,-4.46,9.14,white,4.51)
    sign('公安',-4,-4.96,10.94,4.61,2.14,white,navy)
    pole(-11,-7,7.8)
    # Communications mast, dish and blue rooftop beacon.
    disk(-4,1.11,roof,.86,1,rail,12)
    disk(-4,1.11,roof+1,.18,8.96,steel,8,.08)
    for s in (-1,1):
        beam((-4,1.11,roof+6),(-4+s*2.12,3.6,roof),.066,rail,5)
        b(-4+s*.42,1.11,roof+5.42,.18,.31,2.18,white)
    disk(-4,1.11,roof+9.94,.23,.33,navy,8)
    beam((.44,6,roof),(.44,6,roof+1.91),.12,rail,8)
    beam((.44,6,roof+1.91),(1.37,5.77,roof+2.64),1.11,white,16)
    bay(11.63,-6,5,[white,None,white,white,char])
    for x in (6.13,11.63,14.38):
        b(x,-6.06,1.72,1.59,.34,.18,red)
        b(x+.39,-6.06,1.72,.78,.37,.2,navy)
    for s in (-1,1):
        lawn(s*11.7,-16.44,14.23,4.26)
        for j in range(3): tree(s*(6.7+j*4.74),-16.25,.82,.37)
    b(-13,-9.2,.18,9.62,2.17,.49,stone)
    b(-13,-9.2,.67,9.41,1.7,.88,hedge)
    finish()


def bus():
    start('bus')
    lot(asphalt)
    b(0,12.8,.18,38.61,13.37,.27,stone)
    office(0,14.7,35,7.42,1,white,teal,rail,base=.45,height=4.56,pitch=4)
    # Barrel vault over the station hall and concourse.
    for j in range(12):
        a,bx=j*pi/12,(j+1)*pi/12
        for y1,y2,material in ((4.8,8.23,steel),(8.23,11.75,sky),(11.75,19.11,steel)):
            def pt(t,v): return (19.19*cos(t),v,5.54+3*sin(t))
            face([pt(a,y1),pt(a,y2),pt(bx,y2),pt(bx,y1)],material)
        for y in (4.8,19.11): beam(pt(a,y),pt(bx,y),.14,white,6)
        beam(pt(a,4.8),pt(a,19.11),.082,white,5)
    for k in range(6):
        x=-16.11+k*6.46
        b(x,6.81,.45,.32,.32,4.58,white)
        for s in (-1,1):
            beam((x,6.81,4.1),(x+s*2.25,6.81,5.54+3*m.sqrt(1-((x+s*2.25)/19.19)**2)),.13,white,6)
            b(x+s*2.14,-1.58,.18,.102,14.86,.02,yellow)
        if k<5:
            b(x+3.23,-.83,.18,1.79,14.5,.27,stone)
            b(x+3.23,-5.71,.45,.11,.13,2.83,rail)
            b(x+3.23,-5.71,2.27,.89,.21,.97,'#2b8097')
            b(x+3.23,-5.82,2.68,.59,.07,.12,white)
        if k in (0,2,3,5): vehicle(x,-1.58,('#318895' if k!=3 else '#efac2a'),True)
        else:
            stripe(x,-6,x,-2,.18,.2,white)
            for s in (-1,1): stripe(x,-2,x+s*.7,-2.9,.18,.19,white)
    for j in range(15): b(-18+j*2.53,-13.56,.18,1.3,.16,.017,white)
    sign('澜江公交',0,4.51,7.51,13.21,2.32,white,'#236375')
    for s in (-1,1):
        lawn(0+s*5.51,-18.96,10.66,2.31)
        for i in (2.33,8.41): tree(i*s,-18.74,.7,.37)
    finish()


def park():
    start('park')
    lot('#7ea75c')
    # Curved promenade, sunken pond, pergola, benches and perennial beds.
    for i in range(4):
        a=i*pi/2
        stripe(0,0,20.94*cos(a),20.94*sin(a),.192,2.48,'#ecd6ae')
    disk(0,0,.18,7.24,.064,'#d7be94',44)
    ring(0,0,.263,6.88,6.88,.28,'#ede1c5',44)
    ring(0,0,.239,15.23,15.23,1.87,'#dac5a3',56)
    fountain(0,0,4.21)
    for j in range(8):
        a=pi/4*j
        lamp(6.41*cos(a+.32),6.41*sin(a+.32),3.38)
        a+=.103
        x,y=11.73*cos(a),11.73*sin(a)
        b(x,y,.18,.63,2.97,.45,'#80593a',a)
        b(x-.3*cos(a),y-.3*sin(a),.61,.13,2.97,.56,'#a1724a',a)
    for j in range(4):
        a=pi*.5*j
        for i in range(5):
            t=a+.34+i*.22
            x,y=8.91*cos(t),8.91*sin(t)
            disk(x,y,.18,1.066,.46,hedge,9,.83)
            disk(x,y,.64,.68,.2,('#cc5b50','#faf0bb','#e89986')[i%3],9)
        for i in range(4):
            t=a+.36+i*.301
            x,y=17.86*cos(t),17.86*sin(t)
            tree(x,y,.86+.36*sin(i*pi*.25))
        for i in range(3):
            t=a+.41+i*.37
            bush(16.19*cos(t),16.19*sin(t),1.23)
    for s in (-1,1):
        stripe(-20.7,20.7*s,20.7,20.7*s,.181,.46,stone,.23)
        stripe(20.7*s,-20.7,20.7*s,20.7,.181,.46,stone,.23)
    for x,y in ((-17,-17),(17,17)):
        disk(x,y,.18,3.2,.41,'#af9577',8)
        for i in range(8):
            a=i*pi*.25
            disk(x+2.52*cos(a),y+2.52*sin(a),.59,.15,3.14,'#874633',8)
        disk(x,y,3.71,3.67,.29,'#2e454a',8,3.61)
        disk(x,y,4,3.65,1.23,'#486470',8,1.23)
        disk(x,y,5.23,1.23,.88,'#486470',8,.08)
        disk(x,y,6.11,.14,.32,yellow,8)
    for x,y in ((-16.9,16.9),(16.9,-16.9)):
        disk(x,y,.18,3.73,.23,'#939182',18)
        disk(x,y,.41,3.33,.015,'g#3596ab',18)
        for i in range(4):
            disk(x+1.81*cos(i),y+1.55*sin(i),.426,.46,.025,'#6bac5b',10)
    finish()


def stadium():
    start('stadium')
    lot('#b8bdb9')
    # Five-a-side community pitch inside an elliptical bowl.
    b(0,0,.18,26,14,.14,'#488958')
    for i in range(12):
        b(-11+i*2,0,.32,2,13.6,.023,'#579c5b' if i%2 else '#61a462')
    for s in (-1,1):
        b(0,6.21*s,.343,23.74,.1,.015,white)
        b(s*11.8,0,.343,.1,12.4,.015,white)
        b(s*8.93,0,.343,.1,7.14,.015,white)
        for t in (-1,1): b(s*10.34,3.51*t,.343,2.82,.1,.015,white)
        for t in (-1,1):
            b(s*11.83,t*1.45,.35,.11,.11,1.74,white)
            beam((s*11.83,t*1.45,2.09),(s*12.67,t*1.45,.35),.045,steel,5)
        b(s*11.83,0,2.09,.11,3.03,.1,white)
    b(0,0,.343,.13,12.46,.015,white)
    ring(0,0,.368,2.14,2.14,.11,white)
    count=48
    for i in range(count):
        a=i*tau/count
        a2=(i+1)*tau/count
        def p(t,dr,z):
            return ((14.45+dr)*cos(t),(9.76+dr)*sin(t),z)
        def surface(r1,z1,r2,z2,c):
            face([p(a,r1,z1),p(a2,r1,z1),p(a2,r2,z2),p(a,r2,z2)],c)
        surface(0,.68,0,.18,stone)
        for k in range(6):
            color = (('#ecab47' if i%12 in (3,4,5,6) else '#3683a5') if k%3 else '#eae4ca') if i%6 else stone
            surface(.76*k,.64+.53*k,.76*k,-.03+.53*k,rail)
            surface(.76*(k+1),.64+.53*k,.76*k,.64+.53*k,color)
        surface(4.56,.18,4.56,3.47,blue)
        surface(4.66,3.27,4.66,4.17,white)
        zo=6.49+2.8*sin(a)**2
        z2=6.49+2.8*sin(a2)**2
        for inner,outer,dh,dh2,material in ((-.67,1.48,.65,.8,sky),(1.48,5.68,.8,0,white)):
            face([p(a,outer,zo+dh2),p(a2,outer,z2+dh2),p(a2,inner,z2+dh),p(a,inner,zo+dh)],material)
        face([p(a,5.68,zo-.52),p(a2,5.68,z2-.52),p(a2,5.68,z2),p(a,5.68,zo)],steel)
        beam(p(a,5.68,zo),p(a,1.48,zo+.8),.087,'#c8d3d2',5)
        if not i%2:
            beam(p(a,4.5,.18),p(a,5.36,zo+1.56),.16,white,6)
            beam(p(a,5.36,zo+1.56),p(a,-.67,zo+.65),.072,rail,5)
            beam(p(a,4.71,3.73),p(a,2.21,zo+.59),.12,steel,6)
    for x in (-15.2,15.2):
        for y in (-14,14):
            disk(x,y,.18,.19,13.87,steel,8)
            b(x,y,13.71,3.85,.7,1.94,rail)
            for j in range(5):
                for k in (0,1): b(x+(j-2)*.7,y,13.94+k*.83,.54,.88,.65,ivory)
    for s in (-1,1):
        b(0,s*15.74,.18,8.25,2.67,3.65,blue)
        b(0,s*16.55,3.83,10.1,4.55,.36,white)
        for i in range(5): b(-4+i*2,s*17.82,.18,.3,.3,3.66,white)
        for j in (-1,1): tree(j*10,s*17.87,.91)
    finish()


def silo(x,y,r,h,body=steel,band=navy,base=.18):
    disk(x,y,base,r,h,body,24)
    for z in (base+.08,base+h*.71,base+h-.42):
        disk(x,y,z,r+.08,.35,band,24)
    disk(x,y,base+h,r+.085,r*.35,white,24,r*.16)
    disk(x,y,base+h+r*.35,r*.14,.51,rail,10)


def pipe(points,r=.21,c=steel):
    for a,bb in zip(points,points[1:]):
        beam(a,bb,r,c,10)
    for x,y,z in points[1:-1]:
        disk(x,y,z-r*1.08,r*1.13,r*2.16,c,10)


def stack(x,y,r,h):
    disk(x,y,.18,r*1.44,3.7,stone,18,r*1.3)
    for j in range(9):
        disk(x,y,3.88+j*h/9,r*(1.21-.064*j),h/9,ivory if j%2 else red,18,r*(1.146-.064*j))
        if j in (2,5,8): disk(x,y,3.78+(j+1)*h/9,r*(1.27-.064*j),.18,rail,18)
    disk(x,y,3.96+h,r*.56,.025,char,18)


def shed(x,y,w,d,h,body,trim,doors=2,roof=True):
    b(x,y,.18,w,d,h,body)
    b(x,y,.18,w+.22,d+.22,.79,stone)
    b(x,y,h-1.17,w+.22,d+.22,1.35,trim)
    for s in (-1,1):
        b(x+s*w/2,y,h-3.2,.08,d-.73,1.51,sky)
        for i in range(6):
            b(x+s*w/2,y+(i/5-.5)*(d-.33),.18,.28,.34,h,steel)
    if roof:
        parapet(x,y,h+.18,w,d,steel)
        for j in range(6):
            b(x+(j-2.5)*w/6,y,h+.48,.16,d-.28,.16,steel)
    for j in range(doors):
        u=x+((j+.5)/doors-.5)*w
        v=y-d*.5
        width=min(5,w/doors*.73)
        b(u,v-.11,.18,width+.38,.32,4.54,char)
        for k in range(7):
            b(u,v-.31,.25+k*.61,width,.15,.58,steel if k!=4 else blue)
        b(u,v-.61,4.72,width+.54,1.52,.19,rail)
        for s in (-1,1):
            disk(u+s*(width*.5+.32),v-.68,.18,.13,1.17,yellow,8)


def container(x,y,z,c):
    b(x,y,z,2.51,6.13,2.55,c)
    b(x,y-3.07,z+.18,2.21,.1,2.19,rail)
    for s in (-1,1): b(x+.47*s,y-3.14,z+.25,.09,.09,2.13,white)
    for k in range(11): b(x,y-2.61+k*.52,z+.04,2.6,.14,2.56,c)


def factory():
    start('factory')
    lot('#919b9c')
    # Sawtooth northlights over a brick machine shop.
    shed(-6.61,4.96,23.64,25.22,8.85,'#b16c53','#884d42',4,False)
    for i in range(4):
        y0=-7.65+i*6.305
        y1=y0+6.305
        lo,hi=9.03,11.64
        x0,x1=-18.58,5.36
        face([(x0,y0,lo),(x1,y0,lo),(x1,y1,hi),(x0,y1,hi)],'#a8b6bc')
        b(-6.61,y1-.04,lo,23.86,.08,hi-lo,sky)
        b(-6.61,y1,hi,24.1,.34,.22,white)
        for s in (-1,1):
            x=-6.61+s*11.87
            face([(x,y0,lo),(x,y1,lo),(x,y1,hi)],'#b16c53')
        for j in range(11):
            x=-18.44+j*2.37
            beam((x,y0,lo),(x,y1,hi),.077,steel,5)
            b(x,y1,lo,.13,.21,hi-lo,steel)
    for y in (5.44,11.21):
        silo(9.28,y,2.42,11.88,steel,'#bb7939')
        pipe([(5.18,y,5.6),(6.61,y,5.6),(6.61,y,9.84),(9.28,y,9.84)])
        stack(16.48,y,1.17,20)
    office(13.32,-3.25,10.51,8.73,2,ivory,blue,rail)
    ac(13.2,-2.42,7.68,3.8,2.3)
    for j,c in enumerate(('#ae5b34','#bf7d3e','#537490','#c55f38')):
        container(-17+j*2.87,-15.33,.18,c)
    container(-17,-15.33,2.78,'#397676')
    for x in (-3.8,2.27,8.31): b(x,-15.3,.18,.12,8.24,.022,yellow)
    bay(14.72,-15.88,3,[white,navy])
    finish()


def power():
    start('power')
    lot('#abaea7')
    # Reinforced-concrete hyperboloid on inclined legs.
    x,y=-10.66,-1.16
    for i in range(22):
        a=i*tau/22
        for s in (-1,1):
            beam((x+9.1*cos(a),y+9.1*sin(a),.18),(x+8.21*cos(a+s*.12),y+8.21*sin(a+s*.12),3.18),.23,stone,6)
    disk(x,y,.18,9.47,.58,rail,36)
    disk(x,y,.76,8.88,.06,'g#3f706f',36)
    for j in range(14):
        def radius(k):
            return 4.66+3.78*((k-9.53)/9.53)**2
        disk(x,y,3.18+j*1.98,radius(j),1.98,'#cbccc6' if j%3 else '#c0c3bd',36,radius(j+1))
    disk(x,y,30.9,5.82,.6,stone,36)
    disk(x,y,31.5,5.29,.03,'#4b5357',36)
    ring(x,y,31.551,5.09,5.09,.34,'#687074',36)
    # Turbine hall, boiler and switchyard.
    shed(9.12,3.96,16.47,18.53,14.17,'#859da7','#3c657a',2)
    for i in range(4): ac(8.43,-2.56+4.17*i,14.67,7.44,2.77,1.58)
    for i in (0,1):
        stack(5.45+8.24*i,17,1.91,38.6)
        pipe([(2,7+i*2,8),(-3.9,7+i*2,8),(-3.9,7+i*2,2),(-7,7+i*2,2),(-7,4,2)],.57)
    for i in range(3):
        u=-16+5.6*i
        b(u,-15.6,.18,4.49,5.45,.45,stone)
        b(u,-15.6,.63,3.84,3.69,2.53,'#627b87')
        for k in range(6): b(u,-17.25+k*.65,.71,4.13,.19,2.33,steel)
        for k in (-1,0,1):
            disk(u+k*1.22,-15.6,3.16,.28,1.36,char,8,.18)
            disk(u+k*1.22,-15.6,4.5,.12,.43,'#c99848',6)
    for x in (5.45,11.27,17.1):
        for y in (-17.4,-12):
            disk(x,y,.18,.21,5.13,steel,8)
            for k in range(3): disk(x,y,5.31+k*.5,.28,.33,char,8)
        b(x,-14.7,5.11,.37,7.12,.31,rail)
    for i in (0,1):
        for j in (-17.4,-12):
            pipe([(5.45+5.82*i,j,6.61),(8.36+5.82*i,j,6.15),(11.27+5.82*i,j,6.61)],.056,char)
    for i in range(3): tree(-17+5.14*i,16.44,.86)
    finish()


def solar():
    start('solar')
    lot('#aabd85')
    # Rows of south-facing modules with exposed frames and backing rails.
    b(0,0,.18,2.92,41.82,.03,'#babaa7')
    for x in (-10.25,10.25):
        for j in range(6):
            y=-15.73+5.54*j
            if j==5 and x>0:
                continue
            for s in (-1,1):
                for t in (-1,1):
                    b(x+s*6,y+t*1.07,.18,.16,.21,1.54+t*.63,rail)
                b(x,y+s*1.07,1.49+s*.63,15,.21,.23,rail)
            def point(u,v,offset=0):
                return (x+u,y+v,1.78+.55*v+offset)
            def panel(u,v,w,d,offset,c):
                face([point(u,v,offset),point(u+w,v,offset),point(u+w,v+d,offset),point(u,v+d,offset)],c)
            panel(-8.65,-1.88,17.3,3.76,0,steel)
            for k in range(10):
                for t in range(2):
                    u=-8.57+k*1.72
                    v=-1.81+t*1.85
                    panel(u,v,1.62,1.76,.029,('g#1f4a70','g#315c84','g#23496b')[(j*k+t)%3])
                    panel(u+.78,v,.031,1.76,.044,'#7193b2')
            for s in (-1,1):
                beam(point(s*8.66,-1.9),point(s*8.66,1.9),.097,steel,5)
                beam(point(-8.66,s*1.9),point(8.66,s*1.9),.097,steel,5)
    b(11,13,.18,17,7.91,.21,stone)
    b(8,13,.39,8.3,5.76,3.7,white)
    parapet(8,13,4.09,8.3,5.76,rail)
    b(8,10.1,.39,3.8,.13,2.86,navy)
    ac(8,13,4.39,3.88)
    for j in range(3):
        b(15.84,10.94+2*j,.39,4.35,1.56,2.79,steel)
        b(15.84,10.94+2*j,3.18,3.96,1.19,.06,rail)
    for x in (-16,-9,-3,5,12,18):
        tree(x,18.85,.71)
    for y in (-16,-8,0,8,16):
        for s in (-1,1): b(s*20.19,y,.18,.11,8,.76,hedge)
    finish()


def water():
    start('water')
    lot('#bbc4bb')
    # Rotating scrapers on twin clarifiers.
    for x in (-9.63,9.63):
        y=9.71
        disk(x,y,.18,8.61,2.72,'#c1c5bd',36)
        disk(x,y,2.9,8.14,.08,'g#4296a4',36)
        ring(x,y,3.011,7.42,7.42,.14,'#89bec3',36)
        disk(x,y,2.97,1.91,.65,steel,20)
        disk(x,y,3.62,1.17,1.2,navy,16)
        stripe(x-8.42,y,x+8.42,y,3.08,1.45,rail,.27)
        for s in (-1,1):
            b(x,y+s*.62,4.25,16.9,.086,.09,yellow)
            for k in range(9):
                b(x-8.4+k*2.1,y+s*.62,3.35,.083,.083,.91,yellow)
        for i in range(24):
            a=i*pi/12
            p=(x+8.42*cos(a),y+8.42*sin(a),3.9)
            q=(x+8.42*cos(a+pi/12),y+8.42*sin(a+pi/12),3.9)
            beam(p,q,.065,rail,5)
            beam((p[0],p[1],2.89),p,.063,rail,5)
    # Filtration tanks, pump house and exposed pipe manifolds.
    b(-8.38,-10.07,.18,20.93,16.23,2.24,stone)
    for j in range(4):
        x=-16.08+5.14*j
        b(x,-10.07,2.42,4.67,15.11,.05,'g#509fad' if j<2 else 'g#3993a4')
        for i in range(6):
            b(x,-16.67+i*2.6,2.47,4.52,.21,.21,steel)
        pipe([(x,-3.77,2.48),(x,-3.77,3.3),(x,-1.18,3.3),(x,-1.18,.27)],.21,navy)
    for s in (-1,1):
        b(-8.38,-10.07+1.71*s,3.61,20.8,.084,.09,yellow)
        for i in range(6): b(-18.66+i*4.12,-10.07+1.71*s,2.62,.09,.09,1.02,yellow)
    b(-8.38,-10.07,2.49,20.97,3.6,.21,rail)
    office(11.45,-12.61,13.21,10.42,2,white,blue,'#458ea1')
    ac(11.3,-12.5,7.68,4.42,2.57)
    for x in (6,9,12,15): pipe([(x,-7.53,2.8),(x,-5,2.8),(x,-5,1.42),(x,2.89,1.42)],.38)
    finish()


def recycle():
    start('recycle')
    lot('#a8aeaa')
    green='#428467'
    shed(-7.92,7.21,21.72,21.94,9.22,'#e1e3db',green,3)
    # Separate roof ventilators and a visible sorting conveyor.
    for i in range(3):
        x=-15.31+i*7.12
        b(x,7.39,9.72,3.64,16.8,.48,rail)
        b(x,7.39,10.2,3.19,16.31,.13,sky)
        for k in range(7):
            b(x,.41+k*2.3,10.33,3.51,.13,.08,white)
    for y in (2.79,13.08):
        silo(13.12,y,4.94,10.49,'#cad1c3',green)
        disk(13.12,y,10.66,4.98,1.97,green,24,3.37)
        disk(13.12,y,12.63,3.37,.77,'#639477',24,.1)
        pipe([(2.6,y,4.51),(5.5,y,4.51),(5.5,y,8.24),(9.4,y,8.24)],.41,steel)
    for k in range(4):
        x=-17.1+3.42*k
        c=('#3b8359','#45899d','#d79c49','#5075a5')[k]
        b(x,-15.61,.18,3.11,5.84,2.91,c)
        b(x,-15.61,3.09,3.31,6.04,.23,c)
        b(x,-15.61,3.32,2.79,5.58,.08,char)
        for j in range(5):
            b(x+sin(k+j)*.41,-17.53+j,3.4,1.31,.85,.49+.2*sin(j),('#b9aba0','#a79173','#8d8a77')[j%3],j)
    for s in (-1,1):
        beam((2.47+1.42*s,-17,.94),(2.47+s*1.42,-2.7,6.95),.18,steel,6)
        for j in range(4):
            b(2.47+1.42*s,-16.61+3.81*j,.18,.2,.2,.98+1.58*j,rail)
    face([(1,-17,.96),(3.94,-17,.96),(3.94,-2.7,6.97),(1,-2.7,6.97)],char)
    for i in range(15):
        b(2.47,-17+i,.96+.42*i,2.99,.13,.18,stone)
    office(12.62,-12.55,11.13,10.05,1,ivory,blue,green,height=4.42)
    ac(12.6,-12.6,4.9,3.85)
    for y in (-16.61,-10.59,-4.31):
        tree(19.35,y,.59)
    finish()


def generate():
    for build in (hall,school,hospital,fire,police,bus,park,stadium,factory,power,solar,water,recycle):
        build()
