from kit import *

asphalt='#555f69'
pave='#c2c2b7'
paint='#f4f2da'
yellow='#ffce55'
pole='#414c59'
lawn='#85a960'
def lamp(x,y,side):
    cyl(x,y,3.9,.085,7.5,pole,6,.064)
    cyl(x,y,.84,.17,1.4,pole,6)
    beam((x,y,7.45),(x+side*1.42,y,8),.075,pole,6)
    box(x+side*1.61,y,8,.93,.34,.16,'#c4ced1')
    box(x+side*1.61,y,7.885,.8,.26,.07,'#fffaca')

def street(mask):
    start('rd'+str(mask))
    box(0,0,-.033,42,42,.19,asphalt)
    hit=[mask&(1<<i)>0 for i in range(4)]
    thru=mask in [5,10]
    for a in range(4):
        dx,dy=[(0,1),(1,0),(0,-1),(-1,0)][a]
        def pos(x,y):
            return (x*dy+dx*y,-x*dx+dy*y)
        def B(x,y,z,w,d,h,c):
            box(*pos(x,y),z,w,d,h,c,-a*pi*.5)
        if hit[a]:
            for s in [-1,1]:
                B(.18*s,10.5 if thru else 17.5,.082,.118,21 if thru else 7,.02,yellow)
                B(8.05*s,10.5 if thru else 15,.082,.19,21 if thru else 12,.02,paint)
                for f in ([2,9,16] if thru else [17.5]):
                    B(4.1*s,f,.082,.17,3.5,.02,paint)
            if not thru:
                for i in range(23):
                    B(-7.7+.7*i,10.6,.083,.37,2.9,.025,paint)
                B(-4,12.8,.087,7.9,.38,.024,paint)
            B(9.11,15,.16,.29,11.95,.24,'#d4d5cc')
            B(-9.11,15,.16,.29,11.95,.24,'#d4d5cc')
        else:
            B(0,15,.102,18,12,.18,pave)
            B(0,9.1,.155,18,.26,.22,'#deded8')
            B(0,13.9,.214,17.6,5.9,.073,lawn)
            for x in [-5.6,2.3]:
                tree(*pos(x,14),rng.uniform(1,1.47))
            for x in [-7,-1,5]:
                bush(*pos(x,11.94),.86)
            B(0,18.55,.211,18,.27,.027,'#d6b77e')
        B(15,15,.104,12,12,.18,pave)
        B(14.1,14.1,.22,6.1,6.1,.11,lawn)
        tree(*pos(14,14),rng.uniform(.96,1.46))
        bush(*pos(16,15),1.1)
        if a%2==0 or not thru:
            x,y=pos(9.91,16.8)
            lamp(x,y,-1 if x>0 else 1)
        if not thru and hit[a]:
            B(9.71,9.71,2.01,.19,.19,3.67,pole)
            B(9.71,9.71,4.17,.57,.48,1.28,'#25343f')
            for j,c in enumerate(['#458d68','#e1b958','#f85949']):
                B(9.71,9.97,3.76+j*.42,.32,.1,.26,c)
    finish()

def bridge():
    start('span')
    box(0,0,-.59,24,42,1.29,'#a4b1be')
    box(0,0,.041,18.2,42,.05,asphalt)
    for s in (-1,1):
        box(10.55*s,0,.127,2.88,42,.17,pave)
        for z in (.51,1.28):
            box(11.91*s,0,z,.16,42,.14,'#eae9df')
        for j in range(14):
            box(11.91*s,-20+j*3,.91,.15,.13,.98,pole)
        box(8.05*s,0,.086,.19,42,.02,paint)
        box(.18*s,0,.086,.13,42,.02,yellow)
        for i in range(6):
            box(4.1*s,i*7-17.5,.086,.16,3.45,.02,paint)
        lamp(9.72*s,9*s,-s)
        box(11.88*s,0,-.34,.39,41.98,.48,'#fcf2d6')
        box(7*s,-19,-3.78,3.5,2.4,6.1,'#a0a49f')
    finish()
    start('stays')
    for side in [-1,1]:
        for sign in [-1,1]:
            y=20*sign
            x=side*10.42
            base='#e8e6dc'
            beam((x,y,-1),(x*.45,y,29),1.16,base,8)
            beam((x*.45,y,29),(x*.35,y,36),.83,base,8)
            for a in range(1,9):
                beam((x*(.63-.022*a),y,20+a*1.39),(x,y+sign*(5*a),.28),.108,base,6)
                if a%2==1:
                    beam((x*(.63-.022*a),y,20+a*1.39),(x,y-sign*(2.5*a),.28),.115,base,6)
            cyl(x*.35,y,36.2,.27,.42,'#f67544',8)
        box(0,20*side,26,10.9,1.38,1.43,base)
    finish()

def extras():
    for i in range(9):
        start('oak'+str(i))
        tree(0,0,1,0)
        finish()
    for i,c in enumerate(['#f7f4ee','#ab3428','#ffb326','#28416a','#e8f3f6','#44665c','#26323a','#adbfc8']):
        start('car'+str(i));car(0,0,0,c,.07);finish()
    start('buscar')
    box(0,0,1.65,2.5,10.4,2.66,'#e0eced')
    box(0,0,2.08,2.54,10.44,1.44,'g#364a58')
    box(0,0,.89,2.57,10.48,.56,'#38a68b')
    for y in (-3.5,3.5):
        beam((-1.31,y,.49),(1.31,y,.49),.47,'#283544',10)
    box(0,-1.6,3.1,1.74,3.1,.34,'#b1b8ba')
    for i in range(-4,5):box(0,i,2,2.56,.09,1.4,'#364551')
    finish()
    start('ferry')
    hull([(-2,-8,-1),(2,-8,-1),(0,10,-1),(-2.9,-9,1),(2.9,-9,1),(3,4,1),(0,10,1),(-3,4,1)],[(0,1,4,3),(1,2,6,5,4),(0,3,7,6,2),(3,4,5,6,7)],'#f1efe5')
    box(0,-1,1.38,5.45,13,.8,'#30a9b2')
    box(0,-1,2.26,5.34,12.95,1.12,'g#2b526b')
    box(0,-1,2.97,5.61,13.6,.34,'#f5f5ec')
    for y in range(-7,6,2):box(0,y,2.28,5.4,.11,1.06,paint)
    for y in (-4,1):box(0,y,3.31,2,2,.46,'#ccccbf')
    finish()

def generate():
    for mask in range(16):street(mask)
    bridge()
    extras()
