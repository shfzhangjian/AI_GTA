"""Mechanical attachments in the ship's local mounting space."""
from pathlib import Path
root=Path(__file__).resolve().parent
src=(root/'build.py').read_text(encoding='utf8')
exec(src[:src.index("group=collection('01")]+src[src.index('def export(name)'):src.index("export('Falcon07')")])
purple=paint('Arc','cc44ff',.25,.21,3)
for i,name in enumerate(['Overdrive','Aegis','Volt']):
    for ob in list(bpy.data.objects):bpy.data.objects.remove(ob,do_unlink=True)
    group=collection(name+' | Actuators')
    parts.clear()
    lamp=[amber,blue,purple][i]
    coat=[orange,paint('Cobalt'+str(i),'139cbe'),paint('Indigo'+str(i),'7732c8')][i]
    # One right-hand assembly. Left is mirrored from this complete mechanical unit.
    for y in [-1.75,-.82]:
        box('Foot',(1.39,y,.63),(.64,.49,.54),dark,.04)
        box('Clamp',(1.39,y,.935),(.76,.46,.12),chrome,.022)
        box('Piston',(2.16,y,1.07),(1.72,.21,.18),metal,.036,-.17,'Y')
        box('Sleeve',(1.92,y,1.06),(.86,.32,.29),dark,.041,-.17,'Y')
        box('Safety band',(1.98,y,1.12),(.13,.35,.29),lamp,.01,-.17,'Y')
        for x in [1.19,1.55]:
            box('Bolt',(x,y,1.046),(.09,.11,.106),metal,.019)
    # Saddle and locking rails span narrow as well as wide hulls.
    box('Saddle',(.91,-1.66,.53),(.94,.83,.35),dark,.04)
    box('Mounting bracket',(.72,-1.68,.7),(.31,.86,.31),metal,.02)
    for y in [-1.92,-1.46]:
        box('Torque rod',(.93,y,.82),(.93,.13,.14),chrome,.012)
    for j in range(4):
        box('Fastener',(1.1,-1.91+j*.17,.893),(.095,.072,.059),lamp,.009)
    nozzle('Pivot',2.87,-1.98,1.16,.07,.31,1.54,metal,20)
    nozzle('Pivot core',2.87,-2.01,1.16,.008,.145,1.58,lamp,16)
    if i==0:
        x=2.97
        for y,r,R,depth,m in [(-2.9,.44,.606,2.94,dark),(-3.09,.435,.561,.42,chrome),(-3.1,.369,.438,.6,lamp),(-3.06,.01,.37,.53,hot),(-2.56,.5,.672,.22,metal),(-2.24,.45,.689,1.96,coat),(-.62,.48,.718,.16,dark)]:
            nozzle('Ramjet',x,y,1.36,r,R,depth,m)
        for j in range(14):
            a=j*2*pi/14
            box('Nozzle lamella',(x+.59*sin(a),-2.81,1.36+.59*cos(a)),(.19,.54,.099),dark,.01,a,'Y')
        loft('Scoop',[(0,x,1.35,.67,.67),(1.59,x,1.29,.16,.2)],coat)
        for j in range(5):box('Cooling vent',(x,-1.79+j*.19,2.02),(.61,.08,.061),metal,.009)
    elif i==1:
        for j in range(3):
            x=3.08+j*.16
            y=-2.26+j*1.28
            loft('Deflector',[(y-.87,x,1.08,.24,.16),(y,x,1.38,.53,.68),(y+.97,x,1.12,.39,.24)],coat,.058)
            box('Segment ridge',(x,y,2.013),(.46,.37,.105),chrome,.015)
            box('Field coil',(x,y-.01,2.08),(.19,.41,.088),lamp,.011)
        fin('Field blade',3.49,[(-2.14,1.14),(-2.51,2.55),(.65,1.67),(1.88,1.02)],.19,metal,.035,.05)
        fin('Emitter',3.5,[(-2.52,2.48),(-2.66,2.74),(.69,1.74),(.65,1.61)],.208,lamp,.018,.05)
    else:
        x=2.94
        box('Reservoir',(x,-1.68,1.35),(1.07,2.39,.96),coat,.113)
        for j in range(4):
            box('Cell',(x,-2.36+j*.42,1.84),(.86,.27,.135),metal,.027)
            box('Cell core',(x,-2.36+j*.42,1.93),(.46,.145,.041),lamp,.01)
        for j in range(3):
            nozzle('Pulse port',x-.289+j*.289,-3.019,1.36,.063,.133,.32,chrome,16)
            nozzle('Pulse diode',x-.289+j*.289,-3.021,1.36,.002,.069,.13,lamp,16)
        for dx in [-.23,.23]:
            nozzle('Rail',x+dx,-.62,1.36,.046,.194,3.78,metal,16)
            nozzle('Cap',x+dx,2.76,1.36,.108,.237,.46,chrome,16)
            nozzle('Plasma',x+dx,3.2,1.36,.009,.115,.052,lamp,16)
        for j in range(6):
            box('Magnet',(x,-.19+j*.52,1.38),(1,.21,.583),dark,.019)
            box('Arc',(x,-.19+j*.52,1.7),(.91,.093,.112),lamp,.009)
    export(name)
    # Mirror the assembly for the source scene and 2D orthographic render.
    for o in parts:
        m=o.modifiers.new('Port counterpart','MIRROR');m.use_clip=False
    studio(name,(0,0,1),(7.5,-10,7))
    s=scene
    s.camera.data.type='ORTHO';s.camera.data.ortho_scale=10.4
    s.camera.location=(0,-6.3,13);s.camera.rotation_euler=(Vector((0,.6,.3))-s.camera.location).to_track_quat('-Z','Y').to_euler()
    s.render.resolution_x=512;s.render.resolution_y=512;s.render.film_transparent=True
    s.render.use_stamp_note=False;s.render.use_stamp_filename=False;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.render.filepath=str(root.parent/'public'/('kit'+str(i)+'.png'))
    bpy.ops.render.render(write_still=True)
