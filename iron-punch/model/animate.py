"""FK torso + analytic two-link IK. Baked local quaternion channels, no runtime constraints."""
import bpy,math
from math import sin,cos,pi,radians as rad,sqrt
from mathutils import Vector as V, Quaternion as Q
def rot(x=0,y=0,z=0):
    return Q((0,1,0),rad(y))@Q((1,0,0),rad(x))@Q((0,0,1),rad(z))
def ik(a,b,pole,r1,r2):
    axis=(b-a).normalized()
    d=min((b-a).length,r1+r2-.16)
    proj=(r1*r1-r2*r2+d*d)/(2*d)
    perp=(pole-axis*axis.dot(pole)).normalized()
    joint=a+axis*proj+perp*sqrt(max(0,r1*r1-proj*proj))
    return joint,a+axis*d
def smooth(t):return min(1,max(0,t))**2*(3-2*min(1,max(0,t)))
def actions(rig,sc,bones,sides):
    local={k:v.matrix_local.to_quaternion() for k,v in rig.data.bones.items()}
    rig.animation_data_create()
    def pose(name,t):
        # Kinetic chain: rear foot and hip, rib cage, scapula, then fist.
        def pulse(peak=.43,delay=0,finish=1):
            return smooth((t-delay)/(peak-delay))*smooth((finish-t)/(finish-peak))
        if name=='OneTwo':
            frame=t*72
            if frame<10:return pose('Guard',0)
            if frame<26:return pose('Jab',(frame-10)/16)
            if frame<46:return pose('Cross',(frame-26)/20)
            if frame<65:return pose('Cover',(frame-46)/19)
            return pose('Guard',0)
        j=name=='Jab'
        c=name=='Cross'
        a=j or c
        extension=pulse(.41,.085,.90) if a else 0
        turn=pulse(.36,.015,.94) if a else 0
        pivot=pulse(.31,0,1) if a else 0
        block=pulse(.33,0,1) if name=='Cover' else 0
        flinch=pulse(.31,0,.95) if name=='Recoil' else 0
        fall=smooth((t-.04)/.91) if name=='Knockdown' else 0
        breath=sin(2*pi*t) if name=='Guard' else 0
        roll=sin(4*pi*t) if name=='Guard' else 0
        world={}
        def bind(key,q):
            world[key]=q
            return q@(bones[key][1]-bones[key][0])
        def aim(key,d):
            return bind(key,(bones[key][1]-bones[key][0]).rotation_difference(d))
        root=V((-1+breath*1.1+4*c*pivot,-1-4*j*pivot-6*c*pivot+2*flinch+36*fall,86.6+1.1*roll+1.3*turn-3*block-76*fall))
        hip=rot(2-76*fall,0,-29+2*breath+42*c*pivot-6*j*pivot)
        spine=rot(10+turn*3+7*block-15*flinch-103*fall,2*breath,-30+2*breath+56*c*turn-12*j*turn)
        chest=rot(11+4*turn+6*block-20*flinch-101*fall,2*breath+5*c*turn-4*j*turn,-31+2*breath+66*c*turn-18*j*turn+8*flinch)
        neck=rot(29+6*block-24*flinch-117*fall,0,-11+22*c*turn)
        head=rot(10+6*block-23*flinch-84*fall,breath-10*flinch-3*j*turn+4*c*turn,-4+9*c*turn+21*flinch)
        low=root+bind('Pelvis',hip)
        mid=low+bind('Spine',spine)
        center=mid+bind('Chest',chest)
        chin=center+bind('Neck',neck)
        bind('Head',head)
        for s,k in sides:
            left=s==1
            # The lead sole stays planted. Rear ankle pivots about the ball of the foot.
            ankle=V((16 if left else -19,-23 if left else 24,9))
            foot0=rot(z=-10 if left else -49)
            toe=V((0,-15,-9))
            lift=(5+18*c*pivot+4*j*pivot) if not left else 0
            toeRot=rot(0,0,(-10 if left else -49+39*c*pivot))
            foot=toeRot@rot(lift)
            ankle+=foot0@toe-foot@toe
            ankle+=V((s*13*fall,-36*fall,1*fall))
            start=root+hip@V((9*s,0,0))
            knee,ankle=ik(start,ankle,V((.26 if left else -.82,-1,fall*2)),43,42)
            aim('Thigh'+k,knee-start);aim('Shin'+k,ankle-knee);bind('Foot'+k,foot);bind('Toe'+k,toeRot)
            active=(j and left) or (c and not left)
            e=extension if active else 0
            pro=turn if active else 0
            collar=chest@rot(0,-s*(14*pro+4*block),-s*(13*pro+4*block))
            shoulder=center+bind('Clavicle'+k,collar)
            # Keep the opposite hand near the cheek when the torso rotates.
            guard=V((s*(14.6 if left else 12.6),-26 if left else -13.8,-10 if left else -7.4))
            guard+=V((-s*3.6*block,(3 if left else -4)*block,(9 if left else 5)*block+breath*1.1))
            if a and not active:guard=guard.lerp(V((s*12.8,-14,-6)),turn)
            wrist=chin+guard
            wrist+=V((s*7*flinch,3*flinch,-4*flinch))
            if active:
                target=V((0,-119,154))
                wrist=wrist.lerp(shoulder+(target-shoulder).normalized()*59,e)
            wrist=wrist.lerp(shoulder+V((s*41,-10,-6)),fall)
            elbow,wrist=ik(shoulder,wrist,V((s*(.04+.42*e),.10,-1)),32,27)
            aim('UpperArm'+k,elbow-shoulder)
            fwd=(wrist-elbow).normalized()
            up=V((s*.74*(1-e),-1+e,1.2*e))
            z=-fwd
            y=(-up+z*up.dot(z)).normalized()
            x=y.cross(z)
            from mathutils import Matrix
            fist=Matrix((x,y,z)).transposed().to_quaternion()
            bind('Forearm'+k,fist);bind('Hand'+k,fist)
        return world,root
    tracks={}
    for name,n in [('Guard',60),('Jab',17),('Cross',21),('Cover',18),('Recoil',13),('Knockdown',34),('OneTwo',72)]:
        action=bpy.data.actions.new(name);action.use_fake_user=True
        rig.animation_data.action=action
        previous={}
        for f in range(n+1):
            world,root=pose(name,f/n)
            for key,q in world.items():
                b=rig.pose.bones[key]
                qpar=world.get(bones[key][2],Q())
                delta=local[key].inverted()@qpar.inverted()@q@local[key]
                if key in previous and previous[key].dot(delta)<0:delta.negate()
                previous[key]=delta.copy()
                b.rotation_quaternion=delta
                b.keyframe_insert('rotation_quaternion',frame=f+1,group=key)
                if key=='Pelvis':
                    b.location=local[key].inverted()@(root-bones[key][0])*.01
                    b.keyframe_insert('location',frame=f+1,group=key)
        tracks[name]=action
    rig.animation_data.action=tracks['Guard']
    sc.frame_end=61
    sc.frame_set(1)
