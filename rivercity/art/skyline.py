"""River City | courtyard houses, apartments and the central business district.

Coordinates are in metres.  Long facades face the local -Y axis.  The tile
origin is its centre and the pavement is at +0.18.
"""

from kit import *
from math import pi, cos, sin, atan2, hypot

chalk = '#eeeae1'
pearl = '#dadbd6'
sand = '#d1bd9f'
stone = '#a8ada9'
slate = '#555d64'
graphite = '#36444c'
ebony = '#243238'
bronze = '#b78756'
teak = '#855338'
terracotta = '#b9583c'
sky = 'g#628c9d'
marine = 'g#386477'
bay = 'g#41687b'
deep = 'g#27465a'
shallow = 'g#75979e'
sage = '#729050'
hedge = '#4d783e'
deck = '#b88d60'
cars = ['#f4f3ea', '#4b686f', '#a23e31', '#a6b0b5', '#293848']


class Facade:
    """Local x runs along a wall, depth increases toward the viewer."""
    def __init__(self, x, y, angle):
        self.x, self.y, self.a = x, y, angle
        self.c, self.s = cos(angle), sin(angle)

    def p(self, u, v, z):
        return (self.x + self.c*u + self.s*v, self.y + self.s*u - self.c*v, z)

    def b(self, u, z, w, h, color, depth=.15, v=.03):
        box(*self.p(u, v, z), w, depth, h, color, self.a)

    def panel(self, u, z, w, h, color, v=.035):
        l, r, b, t = u - w/2, u + w/2, z - h/2, z + h/2
        face([self.p(l,v,b), self.p(r,v,b), self.p(r,v,t), self.p(l,v,t)], color)


def walls(x, y, w, d):
    return [(Facade(x,y-d/2,0),w), (Facade(x+w/2,y,pi/2),d),
            (Facade(x,y+d/2,pi),w), (Facade(x-w/2,y,3*pi/2),d)]


def bed(x, y, w, d, z=.18, grass=sage):
    box(x,y,z+.13,w,d,.26,'#bbb9a8')
    box(x,y,z+.272,w-.26,d-.26,.04,grass)


def planted(x, y, w, d, count, z=.18, s=.9):
    bed(x,y,w,d,z)
    for i in range(count):
        t = (i+.5)/count-.5
        tx = x + (t*w if w>d else 0)
        ty = y + (t*d if w<=d else 0)
        tree(tx,ty,s*(.94+.12*(i%2)),z+.27)
        if min(w,d)>2.4:
            bush(tx+.85, ty-.6, s*.88, z+.27)


def bench(x,y,z=.18,a=0):
    b = Facade(x,y,a)
    for u in (-.82,.82):
        b.b(u,z+.22,.13,.44,slate,.57,0)
    b.b(0,z+.46,2.3,.12,teak,.6,0)
    b.b(0,z+.74,2.3,.42,teak,.1,-.25)


def parking(x,y,count,skip=(1,),a=0):
    f = Facade(x,y,a)
    box(x,y,.202,count*2.83+.45,5.45,.042,'#727a7d',a)
    for j in range(count+1):
        box(*f.p(2.83*(j-count/2),0,.23),.088,5.32,.013,pearl,a)
        if j<count and j not in skip:
            px,py,_ = f.p(2.83*(j+.5-count/2),.04,.23)
            car(px,py,a+pi*(j%2),cars[(j+int(x))%len(cars)],.23)


def roof(x,y,w,d,z,trim=pearl,deck_color='#939896',height=.57):
    box(x,y,z+.055,w+.1,d+.1,.11,deck_color)
    for wall,width in walls(x,y,w,d):
        wall.b(0,z+height/2,width+.18,height,trim,.21,0)


def hvac(x,y,z,k=1):
    """Twin-fan mechanical unit, base isolation pad and service grilles."""
    def part(u,v,t,w,d,h,col):
        box(x+u*k,y+v*k,z+t*k,w*k,d*k,h*k,col)
    part(0,0,.14,4.02,2.38,.28,slate)
    part(0,0,.77,3.8,2.1,1.12,'#c2c8c6')
    for s in (-1,1):
        part(0,s*1.057,.79,3.44,.032,.71,'#788384')
        cyl(x+.91*s*k,y,z+1.36*k,.73*k,.08*k,graphite,10)
        cyl(x+.91*s*k,y,z+1.412*k,.20*k,.042*k,stone,8)


def plant_room(x,y,z,w=5,d=4,h=2.6,color='#c5c7c2'):
    box(x,y,z+h*.5,w,d,h,color)
    box(x,y,z+h+.06,w+.22,d+.22,.17,stone)
    front=Facade(x,y-d/2,0)
    front.panel(w*.2,z+h*.41,1.2,h*.8,slate)
    for i in range(3):
        front.b(-w*.2,z+h*.57+i*.18,w*.26,.09,graphite)


def solar(x,y,z,cols,rows):
    for i in range(cols):
        for j in range(rows):
            tx=x+(i-(cols-1)/2)*2.3
            ty=y+(j-(rows-1)/2)*1.65
            box(tx,ty,z+.21,2.2,1.5,.2,'#bec4c4')
            box(tx,ty,z+.324,2.08,1.39,.04,'g#284763')
            box(tx,ty,z+.35,.042,1.39,.024,'#92a4b7')


def shopfront(f, center, width, base, height, mullion, glass=bay, spacing=2.2, v=.05):
    f.panel(center,base+height/2,width,height,glass,v)
    n=max(1,round(width/spacing))
    for i in range(n+1):
        f.b(center+width*(i/n-.5),base+height/2,.105,height,mullion,.15,v+.024)
    f.b(center,base+height*.74,width,.1,mullion,.14,v+.02)
    f.b(center,base+.11,width,.22,mullion,.14,v+.02)


def door(f,x,z,w=3.2,h=3.1,v=.13):
    f.panel(x,z+h/2,w,h,deep,v)
    for u in (-.5,0,.5):
        f.b(x+w*u,z+h/2,.11,h,pearl,.085,v+.03)
    f.b(x,z+h,w+.18,.13,pearl,.085,v+.03)
    for u in (-.22,.22):
        f.b(x+u,z+1.3,.055,.73,sand,.12,v+.123)


def hip_roof(x,y,z,w,d,rise,col):
    """Hipped clay tile roof with a mortar cap and rolled edges."""
    box(x,y,z,w,d,.17,graphite)
    corners=[(x+u*w/2,y+v*d/2,z+.08) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    length=max(.7,(w-d*.65)/2)
    l=(x-length,y,z+rise)
    r=(x+length,y,z+rise)
    a,b,c,e=corners
    face([a,b,r,l],col)
    face([b,c,r],col)
    face([c,e,l,r],col)
    face([e,a,l],col)
    for p,q in [(a,l),(b,r),(c,r),(e,l),(l,r)]:
        beam(p,q,.125,col,6)
    # Parallel courses of tiles, laid beneath the rolled ridge caps.
    seam=tint(col,.813)
    count=round(d/.82)
    for j in range(1,count):
        t=j/count
        k=t+.13/count
        def course(t):
            dx=w*.5*(1-t)+length*t
            dy=d*.5*(1-t)
            zz=z+.1+(rise-.08)*t
            return [(x-dx,y-dy,zz),(x+dx,y-dy,zz),(x+dx,y+dy,zz),(x-dx,y+dy,zz)]
        lo,hi=course(t),course(k)
        for i in range(4):
            face([lo[i-1],lo[i],hi[i],hi[i-1]],seam)


def houses(alternate):
    start('villa2' if alternate else 'villa')
    lot('#c6c4b6')
    # Shared paved mews and four private gardens.
    box(0,0,.201,39.3,4.32,.042,'#898d8b')
    box(-18,0,.204,4.1,40,.053,'#898d8b')
    for j in (-1,1):
        for i in (-1,1):
            x, y = 8.74*i+.86, j*9.9+.58
            tile = ('#485962' if i==j else '#53636c') if alternate else ('#bf6747' if i==j else '#ab503a')
            wall = ('#e8e7db' if i==j else '#e8dfc9') if alternate else ('#f1dfc0' if i==j else '#e5c7aa')
            wood= '#654a3a' if alternate else '#8c5d47'
            box(x,y,.213,16.9,15.57,.065,'#8bab64')
            for s in (-1,1):
                box(x+s*8.03,y,.56,.38,14.9,.66,hedge)
            box(x,y+7.52,.67,16.16,.4,.86,hedge)
            box(x-1.91,y-5.68,.26,1.84,4.22,.06,'#d9cdae')
            box(x+4.86,y-4.73,.263,3.72,6.36,.068,'#afada4')
            box(x-.67,y,.47,11.12,8.4,.55,'#8c8d86')
            box(x-.67,y,3.56,10.86,8.1,6.05,wall)
            box(x-.67,y,3.46,11.05,8.28,.24,wood)
            hip_roof(x-.67,y,6.56,12.08,9.27,2.59,tile)
            box(x+2.18,y+1.31,7.9,1.04,1.14,2.7,wood)
            box(x+2.18,y+1.31,9.3,1.33,1.4,.2,slate)
            for k,(f,w) in enumerate(walls(x-.67,y,10.86,8.1)):
                for b in range(2):
                    for u in ([-3.15,-.88,2.32] if k%2==0 else [-1.81,1.8]):
                        if k==0 and b==0 and u==-.88:
                            f.b(-1.24,1.75,1.67,2.43,wood,.16,.08)
                            f.panel(-1.24,2.03,1.16,1.29,deep,.18)
                            continue
                        width = 1.62 if u<0 else 2.03
                        z=2.08+2.97*b
                        f.panel(u,z,width+.22,1.94,wood)
                        f.panel(u,z,width,1.72,bay if i*j==1 else marine,.06)
                        f.b(u,z-.94,width+.39,.13,pearl,.26,.065)
                        f.panel(u,z,.085,1.76,sand,.079)
            # Garage, veranda and entrance steps.
            box(x+4.86,y-.33,1.83,4.32,4.7,3.13,wall)
            box(x+4.86,y-2.71,1.62,3.56,.09,2.62,wood)
            for a in range(4):
                box(x+4.86,y-2.77,.84+.53*a,3.46,.04,.07,teak)
            hip_roof(x+4.86,y-.33,3.43,5.14,5.38,1.38,tile)
            box(x-1.91,y-4.83,.332,3.14,1.94,.15,stone)
            box(x-1.91,y-4.58,.489,2.89,1.38,.17,pearl)
            hip_roof(x-1.91,y-4.56,3.24,4.2,2.64,1.1,tile)
            for s in (-1,1):
                box(x-1.91+s*1.48,y-5.35,1.87,.19,.19,2.84,wood)
            if j==i:
                car(x+4.86,y-5.35,0,cars[1+j],.3)
            tree(x-6.13,y-5.64,.75,.25)
            tree(x+5.35,y+5.66,.92,.25)
            for s in (-1,1):
                bush(x+.58+s*.65,y-5.18,.85,.25)
            if alternate:
                box(x-1.52,y+5.67,.295,6.3,2.67,.145,pearl)
                box(x-1.52,y+5.67,.385,5.94,2.34,.063,'g#45a3b6')
                for p in (-1,1):
                    box(x-1.52+1.97*p,y+5.68,.423,.084,2.28,.031,'#90ccd0')
    finish()


def apartment(x,y,w,d,floors,style=0,base=.21):
    """Through flats with glazed balconies, inset windows and stair cores."""
    walls_color,accent,rail,band = [
        ('#e5d5bb','#ac633f','g#83a7aa',chalk),
        ('#e4e7e5','#677984','g#688799','#c4c6c1'),
        ('#e3d9c9','#85674f','g#7597a2','#f4f0e9'),
        ('#f0eee5','#ad7456','g#7b9d9a','#e9e6dd')
    ][style]
    floor_h=3.12
    top=base+floor_h*floors
    box(x,y,(top+base)/2,w,d,top-base,walls_color)
    box(x,y,base+.42,w+.16,d+.16,.89,slate)
    fs=walls(x,y,w,d)
    f=fs[0][0]
    rear=fs[2][0]
    for k in (-1,1):
        # Projecting balcony stacks framed with masonry piers.
        bw=w*(.24 if w>=24 else .32)
        c=k*(w/2-bw/2-.35)
        for s in (-1,1):
            f.b(c+s*bw/2,(top+base)/2,.33,top-base+.4,band,1.74,.81)
        f.b(c,top+.27,bw+.68,.35,band,2.36,1)
        # Narrow accent strips and sill-depth glazing.
        f.b(k*(w/2-bw-.98),(top+base)/2,.81,top-base,accent,.47,.15)
        if w>=24:
            f.b(k*2.9,(top+base)/2,.68,top-base,accent,.5,.19)
        for i in range(floors):
            z=base+i*floor_h
            f.panel(c,z+1.53,bw-.19,2.75,[deep,bay,marine,deep,marine][(i+(k+1))%5],.11)
            f.panel(c,z+1.54,.12,2.74,stone,.13)
            f.b(c,z+.12,bw,.26,band,2.05,.92)
            f.b(c,z+.73,bw-.12,.97,rail,.13,1.79)
            f.b(c,z+1.246,bw-.06,.095,band,.17,1.8)
            if (i+2*k)%5==1:
                f.b(c+k*bw*.22,z+1.23,bw*.38,.45,hedge,.45,1.44)
            if w>=24:
                u=k*(w/2-bw-1.7+3.24)/2
                f.panel(u,z+1.64,2.52,1.97,deep)
                f.b(u,z+.63,2.8,.13,band,.42,.15)
                f.panel(u+.34,z+1.62,.1,1.93,slate,.06)
    for i in range(floors):
        z=base+i*floor_h
        f.panel(0,z+1.64,3.05 if w>=24 else 2.3,1.97,marine)
        f.b(0,z+.63,3.25 if w>=24 else 2.45,.14,band,.42,.15)
        f.panel(0,z+1.63,.11,1.91,pearl,.065)
    for idx in (1,3):
        side=fs[idx][0]
        side.b(0,(base+top)/2,d*.23,top-base,accent,.21,.065)
        for i in range(floors):
            z=base+i*floor_h
            for k in (-1,1):
                u=k*d*.286
                side.panel(u,z+1.66,d*.223,1.91,marine if (i+k)%4 else sky)
                side.b(u,z+.66,d*.255,.16,pearl,.34,.09)
                side.panel(u+.22,z+1.65,.087,1.91,stone,.07)
            side.panel(0,z+1.59,.87,1.72,deep,.206)
    rear.b(0,(top+base)/2,3.71,top-base+.06,accent,1.23,.57)
    cols=3 if w>=24 else 2
    for i in range(floors):
        z=base+i*floor_h
        rear.panel(0,z+1.76,2.67,1.57,deep,1.21)
        rear.b(0,z+.17,3.93,.24,band,1.42,.64)
        for s in (-1,1):
            for j in range(cols):
                u=s*(2.07+(w/2-2.12)*(j+.5)/cols)
                rear.panel(u,z+1.67,(w/2-2.12)*.66/cols,1.86,bay if (i+j+s)%4 else sky)
                rear.panel(u+.2,z+1.67,.09,1.86,pearl,.06)
            # Shared condenser stacks screened with horizontal louvers.
            if i%2==0:
                u=s*(w/2-.56)
                rear.b(u,z+2.3,.88,1.64,stone,.61,.25)
                rear.panel(u,z+2.3,.69,1.36,slate,.57)
    door(f,0,base,3.05,2.76,.43)
    f.b(0,base+2.94,4.18,.24,accent,2.61,1.16)
    roof(x,y,w,d,top,band)
    plant_room(x,y+d*.336,top+.11,4.8,4.08,2.66,walls_color)
    hvac(x-w*.269,y+d*.17,top+.11,.93)
    if style in (1,3):
        solar(x+w*.262,y,top+.11,2,3)
    else:
        hvac(x+w*.26,y+d*.16,top+.11,.84)
        box(x,y+d*.16,top+.275,w*.44,.31,.31,pearl)
    for k in (-1,1):
        cyl(x+1.22*k,y+d*.33,top+3.28,.42,1.27,slate,10)


def apartments(alternate):
    start('flat2' if alternate else 'flat')
    lot('#c4c1b4')
    shift=-1 if alternate else 1
    apartment(-2.5*shift,-7.65,27.46,10.55,5 if alternate else 6,int(alternate))
    apartment(2.5*shift,10.45,27.46,10.55,7 if alternate else 6,int(alternate))
    planted(15.72*shift,-6.59,5.76,16.45,3,s=1.04)
    planted(-15.72*shift,10,5.72,16.2,3,s=.94)
    for k in (-1,1):
        planted(9.05*k,.69,8.35,3.66,2,s=.91)
        bench(8.58*k,-1.44)
    parking(9.04*shift,-17.48,5,(0,3))
    planted(-11.52*shift,-17.72,11.36,3.53,2,s=.83)
    finish()


def tower(alternate):
    start('high2' if alternate else 'high')
    lot('#c4c5bf')
    if alternate:
        apartment(-8.54,3.5,16.12,16.8,16,3)
        apartment(8.54,.18,16.11,16.8,12,3)
    else:
        apartment(0,2.67,28.82,17.66,15,2)
        planted(17.34,2.03,4.33,20.33,4,s=.86)
        planted(-17.34,2.03,4.33,20.33,4,s=.97)
    parking(-7.8,16.93,7,(0,3,6))
    planted(11,16.79,13.94,3.94,3,s=.99)
    # Small public forecourt with banded pavers.
    for s in (-1,1):
        planted(s*14.56,-15.48,7.28,6.24,2,s=1.12)
        bench(s*14.33,-18.98)
    for j in range(5):
        box(0,-10.96-1.84*j,.196,15.48,.27,.032,'#a1a396')
    if alternate:
        planted(0,-13.17,9.2,3.81,2,s=.83)
    else:
        for k in (-1,1):
            planted(k*6.44,-12.55,6.21,3.18,1,s=.89)
    finish()


def cafe(x,y,z,col):
    cyl(x,y,z+1.54,.059,3.08,slate,7)
    cyl(x,y,z+.87,.79,.12,deck,12)
    cyl(x,y,z+2.92,1.88,.64,col,10,.13)
    cyl(x,y,z+2.53,1.88,.14,col,10)
    for s in (-1,1):
        cyl(x+s*1.15,y,z+.25,.21,.5,slate,7)
        cyl(x+s*1.15,y,z+.51,.41,.09,deck,8)


def shops():
    start('shop')
    lot('#d4cebb')
    # A converted shophouse row with independent canopy and parapet lines.
    for k in range(5):
        x=(k-2)*6.85
        d=[16.12,16.46,15.32,16.08,15.68][k]
        y=1.62
        front=y-d/2
        f=Facade(x,front,0)
        trim=['#f1e8d5','#b87254','#e7d6bb','#dbdecc','#b95a41'][k]
        brand=['#1d685d','#f5c44f','#a34332','#326286','#f4e4ba'][k]
        stories=[2,2,3,2,3][k]
        top=4.49+(stories-1)*3.24
        box(x,y,(top+.19)/2,6.82,d,top-.19,trim)
        for wall,w in walls(x,y,6.82,d):
            wall.b(0,top-.29,w+.09,.24,pearl,.32,.06)
        for side in (-1,1):
            f.b(3.18*side,top/2,.44,top,chalk,.51,.16)
        shopfront(f,0,6.14,.23,3.57,slate,marine,1.52)
        door(f,1.28,.22,1.63,2.86,.24)
        f.b(0,3.93,6.09,1.04,brand,.32,.28)
        for j in range(k%3+2):
            # Die-cut storefront plaques and a projecting sign.
            f.b((j-(k%3+1)/2)*.86,3.97,.52,.46,ebony if k in (1,4) else chalk,.108,.467)
        f.b(-2.75,4.16,.25,1.36,brand,1.49,1.14)
        for j in range(9):
            c=brand if (j%2==0 or k in (0,3)) else chalk
            f.b((j-4)*.67,3.34,.665,.15,c,2,1.01)
            f.b((j-4)*.67,3.14,.665,.29,c,.1,1.96)
        for j in range(1,stories):
            z=2.81+j*3.24
            for u in (-1.39,1.39):
                f.panel(u,z,2.33,2.18,slate)
                f.panel(u,z,2.09,1.96,bay,.058)
                f.panel(u,z,.11,2,pearl,.079)
                f.b(u,z-1.12,2.54,.14,chalk,.48,.16)
                r=Facade(x,y+d/2,pi)
                r.panel(u,z,2.11,1.71,deep)
            if k in (0,4):
                s=Facade(x+(3.41 if k==4 else -3.41),y,pi/2 if k==4 else -pi/2)
                for u in range(-6,7,3):
                    s.panel(u,z,2.16,1.88,bay)
                    s.b(u,z-.97,2.4,.16,chalk,.35,.14)
        roof(x,y,6.62,d,top,chalk,height=.62)
        hvac(x,y+4.47,top+.11,.73)
        if k%2==0:
            plant_room(x,y,top+.11,4,3,1.8,trim)
        else:
            solar(x,y-1.8,top+.11,2,3)
        if k in (0,2,4):
            cafe(x-.23,-11.43,.18,brand)
    for k in range(4):
        planted((k-1.5)*8.95,-16.74,5.45,2.84,1,s=.85)
        bench((k-1.5)*8.95,-18.42)
    parking(.3,14.37,10,(1,3,6,8))
    planted(-17.83,14.87,3.22,7.15,2,s=.76)
    planted(17.83,14.87,3.22,7.15,2,s=.76)
    finish()


def mall():
    start('mall')
    lot('#c9c7be')
    # Three retail levels, bronze lattice and a round glazed atrium.
    x,y,w,d=0,2.63,34.68,26.66
    box(x,y,7.72,w,d,15.06,'#e8d8c0')
    front=walls(x,y,w,d)[0][0]
    for idx,(f,l) in enumerate(walls(x,y,w,d)):
        shopfront(f,0,l,.26,4.53,slate,deep,2.25)
        f.b(0,4.86,l+.98,.5,graphite,.91,.35)
        f.b(0,5.16,l+1.1,.19,bronze,1,.39)
        f.b(0,14.92,l+.86,.62,chalk,.92,.28)
        if idx==2:
            for k in range(4):
                f.b((k-1.5)*7.56,2.23,5.66,4.06,stone,.54,.07)
            continue
        f.panel(0,9.8,l-.25,8.57,'#765138')
        count=round(l/.77)
        for j in range(count):
            u=(j+.5-count*.5)*l/count
            c=[bronze,'#dfb77e','#c18c54','#e7c698'][j%4]
            f.b(u,9.84,.52,8.93,c,.44,.22+.14*sin(j*.47))
        if idx!=0:
            f.b(1.2,10.38,12.84,6.88,pearl,.34,.68)
            f.panel(1.2,10.38,12.38,6.41,'#317874' if idx==1 else '#a43934',.87)
            for j in range(5):
                f.b(-3.23+j*2.15,10.48,1.55,3.63 if j%2 else 2.42,chalk,.17,.94)
    for k in (-1,1):
        front.b(k*11.43,9.84,7.35,6.55,'#efe6d9',.47,.61)
        front.panel(k*11.43,9.84,6.74,5.96,'#184354' if k<0 else '#be4d37',.86)
        for j in (-1,0,1):
            front.b(k*11.43+j*1.53,9.94,.93,3.34-abs(j)*1.02,'#fbe0a6',.127,.91)
    roof(x,y,w,d,15.25,pearl)
    cyl(0,-8.71,8.65,6.98,16.84,'g#3c6776',28)
    for j in range(15):
        a=j*pi/14
        cyl(7.05*cos(a),-8.71-7.05*sin(a),8.71,.108,16.94,pearl,6)
    for j in range(8):
        cyl(0,-8.71,2.14+j*2.06,7.15,.125,graphite,28)
    cyl(0,-8.71,4.26,8.79,.38,chalk,28)
    cyl(0,-8.71,17.25,7.32,.48,chalk,28)
    cyl(0,-8.71,17.59,6.53,.31,marine,28)
    for j in range(6):
        beam((0,-8.71,17.92),(6.51*cos(pi*j/3),-8.71+6.51*sin(pi*j/3),17.77),.103,stone,6)
    door(Facade(0,-15.69,0),0,.21,4.32,3.56,.23)
    for s in (-1,1):
        plant_room(10.86*s,9.22,15.36,8.83,7.7,2.88)
        for j in (-1,1):
            hvac(s*10.86+j*2.03,9.22,18.36,.91)
        solar(11.87*s,-2.57,15.36,3,5)
        planted(s*13.21,-15.7,7.84,3.67,2,s=.83)
        bench(s*13.21,-18.01)
        planted(s*1.45+14.14*s,18.23,7.11,2.45,2,s=.69)
    box(0,5.19,16.1,8.67,13.17,1.51,pearl)
    for j in range(6):
        box(0,.06+2.06*j,16.89,8.22,1.83,.17,sky)
    finish()


blueglass=['g#22526b','g#2c5d74','g#376c84','g#427b94','g#508ba3','g#689caf','g#79adbd']
seaglass=['g#254753','g#284e57','g#325f68','g#407179','g#54838a','g#699095','g#779fa1']
iceglass=['g#345577','g#406584','g#48718e','g#5582a2','g#6595b5','g#7ea9c7','g#95bdd1']


def chamfered(x,y,w,d,c):
    l,r,b,t=x-w/2,x+w/2,y-d/2,y+d/2
    if not c:
        return [(l,b),(r,b),(r,t),(l,t)]
    return [(l+c,b),(r-c,b),(r,b+c),(r,t-c),(r-c,t),(l+c,t),(l,t-c),(l,b+c)]


def curtain(x,y,w,d,c,z,h,levels,glass=blueglass,rib=pearl,rhythm=3,
            datum=0,scale=82,frame=slate,crown=True):
    """Mullions, shadow boxes and local reflections across a unitized wall."""
    corners=chamfered(x,y,w,d,c)
    face([(i,j,z+h) for i,j in corners],stone)
    face([(i,j,z) for i,j in reversed(corners)],slate)
    for idx,(p,q) in enumerate(zip(corners,corners[1:]+corners[:1])):
        midx,midy=(p[0]+q[0])/2,(p[1]+q[1])/2
        length=hypot(q[0]-p[0],q[1]-p[1])
        f=Facade(midx,midy,atan2(q[1]-p[1],q[0]-p[0]))
        n=max(1,round(length/1.69))
        for k in range(levels):
            height=h/levels
            a=z+height*k
            gi=min(len(glass)-1,max(0,int((a-datum)*(len(glass)-.2)/scale)))
            f.panel(0,a+height/2,length,height,glass[gi],0)
            # A few panes show a lowered blind or a reflected cloud edge.
            for j in range(n):
                if (j*131+k*173+idx*89+int(a))%11<3:
                    alt = gi-1 if (k+idx+j)%2 and gi else min(len(glass)-1,gi+1)
                    f.panel(length*((j+.5)/n-.5),a+height/2,length/n,height-.28,glass[alt],.023)
            f.panel(0,a+.41,length,.78,frame,.044)
            f.panel(0,a+.85,length,.11,'#8fa3a8',.05)
            if k%4==0 and rhythm>1:
                f.b(0,a+.186,length+.09,.34,rib,.22,.038)
        for j in range(n+1):
            u=length*(j/n-.5)
            if j==0 or j==n or j%rhythm==0:
                f.b(u,z+h*.5,.21 if j in (0,n) else .16,h,rib,.414,.137)
            else:
                f.panel(u,z+h*.5,.089,h,frame,.064)
        if crown:
            f.b(0,z+h-.18,length+.22,.38,rib,.53,.083)
            f.b(0,z+h+.23,length+.17,.51,rib,.33,.03)


def lobby(x,y,w,d,h,trim,glass=bay):
    box(x,y,(.18+h)/2,w,d,h-.18,glass)
    fs=walls(x,y,w,d)
    for i,(f,l) in enumerate(fs):
        shopfront(f,0,l,.23,h-.37,stone,glass,1.74)
        f.b(0,h-.43,l+.8,.72,trim,.79,.12)
        for k in range(5):
            f.b((k-2)*(l-.74)*.25,h/2,.52,h,trim,.69,.13)
    f=fs[0][0]
    door(f,0,.23,4.74,3.48,.53)
    f.b(0,4.07,9.61,.33,trim,4.37,1.91)
    f.b(0,3.896,9.54,.11,bronze,4.3,1.93)
    for s in (-1,1):
        f.b(s*4.16,2.1,.25,3.87,slate,.25,3.33)


def office(alternate):
    start('office2' if alternate else 'office')
    lot('#bfc6c6')
    lobby(0,1.6,30.7,24.8,7.61,chalk if not alternate else sand)
    roof(0,1.6,30.7,24.8,7.61,stone)
    if alternate:
        # Heavy perimeter diagrid, chamfered corners and a glazed roof lantern.
        curtain(0,1.91,24.43,21.37,3.16,7.72,66.6,18,seaglass,sand,4,0,78,graphite)
        for i,(f,l) in enumerate(walls(0,1.91,24.43,21.37)):
            for j in range(3):
                q=7.72+j*22.2
                a=l/2-3.16
                for s in (-1,1):
                    beam(f.p(s*a,.53,q),f.p(-s*a,.53,q+22.2),.259,'#d4c5a9',6)
                f.b(0,q+.12,a*2+.28,.55,sand,.41,.44)
        curtain(0,1.91,15.49,13.51,2.4,74.32,6.73,2,seaglass,sand,2)
        plant_room(0,1.91,81.05,7,6,2.11)
        for i in (-1,1):
            hvac(5*i,1.91,81.05,.77)
    else:
        # Three receding glass volumes, stepped towards the river.
        curtain(0,1.83,26.88,21.76,1.53,7.72,44.4,12,blueglass,pearl,3,0,93)
        curtain(-1.78,2.59,22.09,19.02,1.42,52.12,25.9,7,blueglass,pearl,3,0,93)
        curtain(-3.81,3.61,17.09,16.22,1.35,78.02,14.8,4,blueglass,pearl,3,0,93)
        for i in (-1,1):
            hvac(11.33,1.78+i*4,52.12,.78)
            hvac(6.98,1.96+i*3.2,78.02,.76)
        plant_room(-3.81,5.41,92.82,8.72,5.18,3.47,pearl)
        for i in (-1,1):
            hvac(-3.81+i*2.44,.21,92.82,1)
        cyl(-5.45,4.69,100.17,.113,7.85,stone,8,.065)
        cyl(-5.45,4.69,104.08,.17,.26,'#d4603c',7)
    for s in (-1,1):
        planted(s*17.81,2.61,3.14,25.03,5,s=.96)
        planted(s*11.64,-15.52,10.54,3.94,2,s=.93)
        bench(s*11.64,-17.89)
        for j in range(4):
            box(s*(1.05+1.41*j),-15.66,.199,.37,8.15,.038,'#939b99')
    parking(0,17.39,9,(1,3,6,7))
    finish()


def landmark():
    start('landmark')
    lot('#b9b9b0')
    lobby(0,1.71,31.56,26.61,8.45,pearl,marine)
    roof(0,1.71,31.56,26.61,8.45,pearl)
    # The eight-sided lantern steps inwards in five telescoping stages.
    z=8.56
    for tier,(w,cut,levels) in enumerate([(26.2,5.61,15),(23.5,5.45,8),(19.14,4.52,5),(13.55,3.55,3),(8.89,2.51,2)]):
        height=levels*3.86
        curtain(0,1.71,w,w*.92,cut,z,height,levels,iceglass,chalk,2,0,129,'#3a5668')
        outline=chamfered(0,1.71,w,w*.92,cut)
        for i,(p,q) in enumerate(zip(outline,outline[1:]+outline[:1])):
            a=atan2(q[1]-p[1],q[0]-p[0])
            f=Facade((p[0]+q[0])/2,(p[1]+q[1])/2,a)
            half=hypot(q[0]-p[0],q[1]-p[1])/2
            # White corner blades extend above each setback.
            f.b(-half+.27,z+height/2+.97,.51,height+1.94,chalk,.63,.25)
            if not i%2:
                f.b(0,z+height/2+.25,.89,height+.5,'#c79758',.81,.31)
                f.b(0,z+height/2+.61,.29,height+1.22,'#f0d9ad',.27,.78)
            f.b(0,z+height-1.09,half*2,.33,'#dcbe8d',.51,.19)
        z+=height
    cyl(0,1.71,z+3.28,4.21,6.56,'g#60879f',12,1.59)
    for j in range(12):
        a=pi*j/6
        beam((4.25*cos(a),1.71+4.25*sin(a),z),(1.57*cos(a),1.71+1.57*sin(a),z+6.59),.118,chalk,6)
    cyl(0,1.71,z+6.84,1.74,.72,pearl,12)
    cyl(0,1.71,z+10.44,.93,6.75,pearl,12,.39)
    cyl(0,1.71,z+17.61,.29,8.15,bronze,8,.093)
    cyl(0,1.71,z+21.74,.18,.38,'#f34c35',8)
    for s in (-1,1):
        planted(s*18.17,2.32,3.27,25.65,5,s=.91)
        planted(s*12.47,17.61,12.72,3.94,2,s=.84)
        cyl(s*12.03,-16.21,.439,3.19,.51,pearl,22)
        cyl(s*12.03,-16.21,.71,2.93,.06,'g#479ba4',22)
        cyl(s*12.03,-16.21,1.17,.72,1.32,bronze,10,.21)
        cyl(s*12.03,-16.21,2.13,.11,1.18,'#d0eff3',7,.05)
        for k in (0,1):
            bench(s*(7.25+9.38*k),-16.23,.18,pi/2)
    finish()


def hotel():
    start('hotel')
    lot('#d0c6b3')
    lobby(0,1.88,33.56,23.51,6.24,'#e0d2b7',marine)
    roof(0,1.88,33.56,23.51,6.24,chalk,deck,.87)
    # Two-storey podium, west-facing sun terrace and a lap pool.
    curtain(.01,4.48,30.07,15.33,1.89,6.35,4.05,1,seaglass,chalk,2,0,17)
    roof(.01,4.48,29.94,15.27,10.4,chalk)
    box(6.42,-6.64,6.56,15.8,4.12,.42,chalk)
    box(6.42,-6.64,6.79,15.35,3.73,.08,'g#30b3bf')
    for i in range(7):
        box(.53+i*2.02,-6.64,6.84,.054,3.68,.031,'#88dee0')
    for k in (-1,1):
        cafe(-7.31+k*3.32,-6.59,6.35,'#f9e9bd')
        bush(k*15.18,-5.26,1.01,6.35)
    x,y,w,d=0,4.51,26.83,13.32
    z0=10.51
    height=3.48
    levels=11
    top=z0+height*levels
    box(x,y,(z0+top)/2,w,d,top-z0,'#d8cbb8')
    for idx,(f,length) in enumerate(walls(x,y,w,d)):
        if idx%2:
            f.b(0,(top+z0)/2,6.62,top-z0+3.41,bronze,.98,.37)
            for j in range(8):
                f.b((j-3.5)*.84,(top+z0)/2,.24,top-z0+3.61,'#ffe5b3',1.12,.5)
            for k in (-1,1):
                f.panel(k*4.85,(top+z0)/2,2.37,top-z0,marine)
            for j in range(levels+1):
                f.b(0,z0+j*height,length+.06,.29,chalk,.69,.13)
        else:
            for j in range(levels):
                z=z0+j*height
                f.panel(0,z+height/2,length-.21,height,marine if j%3 else bay)
                f.b(0,z+.1,length+1.05,.29,chalk,2.11,.76)
                f.b(0,z+1.21,length+.27,.12,chalk,.18,1.71)
                f.panel(0,z+.73,length,.89,'g#7396aa',1.66)
                for i in range(8):
                    f.panel((i-3.5)*w/8,z+height/2,.13,height,stone,.072)
            for i in range(9):
                f.b((i-4)*w/8,(z0+top)/2,.23,top-z0,pearl,1.81,.79)
            f.b(0,top+.02,length+1.17,.52,chalk,2.39,.76)
            f.b(0,top+1.09,13.85,2.16,'#98673b',.54,.09)
            for k in range(5):
                f.b((k-2)*2.09,top+1.11,.93,1.29,'#ffe0a5',.23,.41)
    roof(x,y,w,d,top,chalk)
    plant_room(0,5.16,top+.11,11.24,7.41,3.19,'#d4bf9c')
    for k in (-1,1):
        for j in (-1,1):
            hvac(k*9.42,4.63+j*2.1,top+.11,1.16)
        planted(k*16.81,-14.34,4.13,8.53,2,s=.98)
        planted(k*17.93,7.72,2.11,9,2,s=.76)
        car(k*9.41,-14.19,pi/2,cars[1+k],.18)
        for j in range(3):
            px=k*(5.64+j*2.09)
            cyl(px,-11.21,3.68,.061,7,slate,8)
            box(px+.63,-11.21,6.52,1.36,.066,1.16,['#c7573f',chalk,'#2e6481'][j])
    parking(0,17.24,10,(1,3,4,9))
    finish()


def campus():
    start('tech')
    lot('#bac2bb')
    # Offset R&D blocks joined by a glazed two-level pedestrian bridge.
    for k in (-1,1):
        x,y=10.76*k,1.34+1.58*k
        w,d=12.48,24.63
        levels=5 if k<0 else 7
        h=levels*3.88
        curtain(x,y,w,d,1.22,.21,h,levels,seaglass,pearl,3,0,27,'#394f5b')
        for idx,(f,l) in enumerate(walls(x,y,w,d)):
            if idx==0:
                door(f,0,.24,3.68,3.45,.55)
                f.b(0,3.85,6.36,.28,pearl,2.74,1.04)
            if idx%2==0:
                for j in range(4):
                    f.b(k*(2.42+j*.78),h*.5+2.29,.28,h-3.78,bronze,1.19,.52)
            for j in range(1,levels,2):
                f.b(0,.32+j*3.88,l-1.98,.43,chalk,1.32,.48)
        plant_room(x,y+7.63,h+.21,7.23,4.56,2.24,pearl)
        hvac(x,y+7.51,h+2.57,1.08)
        solar(x,y-4.81,h+.21,4,5)
        for j in range(3):
            cyl(x+3.46,y+4.16+j*1.66,h+1.78,.44,3.14,stone,9)
            cyl(x+3.46,y+4.16+j*1.66,h+3.45,.55,.23,graphite,9)
        planted(k*18.83,2.7,2.04,24.23,5,s=.66)
    curtain(0,1.65,9.19,6.82,0,8.21,7.61,2,blueglass,chalk,2,0,21)
    for j in (-1,1):
        for k in (-1,1):
            beam((-4.5,1.65+j*3.85,12.01-k*3.65),(4.5,1.65+j*3.85,12.01+k*3.65),.143,pearl,7)
    planted(0,11.31,6.12,9.61,3,s=.91)
    planted(0,-6.44,5.54,7.12,2,s=.83)
    parking(-10.05,16.31,5,(1,3))
    parking(10.36,-16.61,5,(2,))
    planted(-11.25,-17.27,13.15,3.21,3,s=.84)
    cyl(0,-15.34,.52,2.36,.68,pearl,20)
    for j in range(12):
        angle=pi*j/6
        beam((1.62*cos(angle),-15.34+1.62*sin(angle),.86),
             (1.81*cos(angle+2.49),-15.34+1.81*sin(angle+2.49),5.82),.092,bronze,6)
    finish()


def generate():
    for alternate in (False,True):
        houses(alternate)
        apartments(alternate)
        tower(alternate)
        office(alternate)
    shops()
    mall()
    hotel()
    campus()
    landmark()
