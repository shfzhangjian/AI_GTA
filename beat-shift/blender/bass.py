"""BEATSHIFT · BASS
Retro mini boombox with a twin VU meter, gold record pendant and a
colour-blocked warm-up suit. Build from the project root:
blender -b --factory-startup --python blender/bass.py -- preview
"""
from pathlib import Path
from textwrap import dedent

# Reuse only shared construction functions. Do not import or execute the
# original dancer's geometry, save, or export blocks.
source=Path(__file__).with_name('dancer.py').read_text()
exec(source[:source.index('orange=paint(')])
exec(source[source.index('def axis('):source.index('pivot("Hips"')])
ink=paint('BASS · Rubber', '100a1b',.66)
coal=paint('BASS · Black twill', '201731',.57)
navy=paint('BASS · Acai', '42275e',.41)
slate=paint('BASS · Heather', '68448b',.57)
violet=paint('BASS · Purple shell', '842ced',.32,.12)
pink=paint('BASS · Nylon', 'eb0872',.42)
hot=paint('BASS · Cherry lacquer', 'ff238a',.29,.23)
champ=paint('BASS · Brass', 'f7b43f',.28,.58)
gold=paint('BASS · Shoulder gold', 'ffce56',.36,.22)
glass=paint('BASS · Dark CRT', '100822',.18,.34)
pearl=paint('BASS · Chalk', 'ffecdf',.56)
led=paint('BASS · Magenta LEDs', 'ff2079',.3,.03,2.25)
light=paint('BASS · VU peak', 'ffd543',.25,.13,2.6)
white=paint('BASS · Hot white', 'fff0d8',.3,.06,2.15)
cyan=led
rubber=ink
orange=hot

def stripe(mat,x,z,rx,ry,h=0.018,p=.8):
    loft(mat,x,[(z-h/2,rx-.005,ry-.005),(z-h*.36,rx,ry),(z+h*.36,rx,ry),(z+h/2,rx-.005,ry-.005)],20,p)

pivot("Hips",(0,0,.96))
loft(coal,0,[(.844,.139,.101),(.89,.202,.132),(.972,.239,.145),(1.044,.223,.155),(1.092,.19,.136),(1.115,.165,.113)],24,.73,.017)
stripe(ink,0,1.039,.233,.155,.06)
box(champ,(0,.158,1.035),(.099,.017,.048),.008)
box(glass,(0,.167,1.035),(.079,.006,.034),.003)
badge(0,.172,1.035,.54,gold)

pivot('Chest',(0,0,1.10),'Hips')
# Soft open front, luminous lining on the padded collar and ribbed hem.
loft(ink,0,[(1.011,.19,.139),(1.084,.216,.155),(1.33,.246,.169),(1.51,.19,.14),(1.615,.082,.08),(1.72,.083,.082)],24,.86)
loft(violet,0,[(1.018,.208,.142),(1.043,.244,.166),(1.112,.277,.188),(1.181,.263,.18,0,-.008,.018),(1.224,.264,.175,0,-.014,.014),(1.32,.267,.18,0,-.011,.012),(1.415,.277,.183,0,-.01),(1.49,.284,.17),(1.54,.221,.14),(1.583,.133,.123)],28,.8,.013)
stripe(ink,0,1.048,.264,.183,.056)
stripe(hot,0,1.036,.262,.186,.013)
loft(pink,0,[(1.43,.261,.176),(1.48,.293,.188),(1.525,.267,.175),(1.555,.216,.154),(1.571,.151,.137)],26,.81,.009)
loft(ink,0,[(1.5,.158,.14),(1.59,.193,.178,0,-.018),(1.65,.165,.152,0,-.031),(1.682,.102,.103,0,-.027)],24)
loft(hot,0,[(1.56,.175,.139,0,-.035),(1.59,.209,.161,0,-.031),(1.647,.203,.159,0,-.035),(1.67,.146,.134,0,-.028)],24)
# Inset black tee with piped lapels and a contrast hem.
box(ink,(0,.175,1.298),(.216,.055,.486),.027,steps=4)
box(coal,(0,.181,1.38),(.249,.041,.295),.019)
for s in [-1,1]:
    stripline=[(s*.111,.17,1.052),(s*.114,.185,1.12),(s*.11,.182,1.265),(s*.119,.179,1.36),(s*.15,.17,1.486),(s*.15,.14,1.53),(s*.093,.123,1.578)]
    tube(pink,stripline,.028,8)
    tube(gold,[(x-s*.009,y+.025,z) for x,y,z in stripline],.006,6)
    tube(navy,[(s*.182,.167,1.228),(s*.199,.158,1.17),(s*.224,.149,1.09)],.015)
    tube(hot,[(s*.178,.18,1.228),(s*.196,.171,1.17),(s*.219,.158,1.09)],.007)
    # Stagger the chain links so that the glints read in the game camera.
    line=[(s*.12,.109,1.581),(s*.101,.204,1.493),(s*.062,.216,1.424),(0,.223,1.37)]
    tube(champ,line,.012,8)
    for j in range(7):
        f=j/7
        tip=(s*(.104-.07*f-.029*f*f),.209+.017*f,1.508-.145*f)
        bulb(gold,tip,(.014,.011,.014),.74,8,4)
for y,r,h,m in [(.225,.068,.024,champ),(.24,.057,.012,gold),(.25,.048,.012,glass),(.258,.026,.008,champ),(.263,.011,.004,ink)]:
    disk(m,(0,y,1.314),r,h,(0,1,0),.004,22)
box(white,(-.042,.259,1.351),(.015,.006,.021),.001,(0,-27,0),1)
# Back print: an oversized cassette case with two visible spools.
def cassette(y,z,w):
    box(ink,(0,y,z),(.382*w,.04*w,.243*w),.018*w)
    box(hot,(0,y-.021*w,z),(.348*w,.023*w,.206*w),.011*w)
    box(gold,(0,y-.035*w,z+.018*w),(.315*w,.01*w,.125*w),.005*w)
    box(glass,(0,y-.045*w,z+.018*w),(.25*w,.019*w,.083*w),.009*w)
    for s in [-1,1]:
        disk(pearl,(s*.083*w,y-.059*w,z+.018*w),.035*w,.011*w,(0,-1,0),.003*w,16)
        disk(ink,(s*.083*w,y-.066*w,z+.018*w),.021*w,.007*w,(0,-1,0),.003*w,12)
    box(violet,(0,y-.055*w,z+.018*w),(.076*w,.008*w,.03*w),.003*w)
    box(ink,(0,y-.04*w,z-.071*w),(.212*w,.014*w,.046*w),.007*w)
    badge(0,y-.051*w,z-.071*w,.64,pearl)
cassette(-.187,1.345,.95)

pivot('Head',(0,0,1.63),'Chest')
# Rounded travel television, with contrasting front and back bezels.
box(violet,(0,-.021,1.86),(.565,.376,.402),.081,steps=6)
box(ink,(0,.092,1.86),(.587,.202,.412),.07,steps=6)
box(hot,(0,.143,1.86),(.58,.148,.398),.064,steps=6)
box(champ,(0,.196,1.887),(.519,.076,.296),.036,steps=5)
box(ink,(0,.209,1.887),(.507,.074,.281),.035,steps=5)
bulb(glass,(0,.221,1.89),(.229,.05,.121),.45,30,14)
# CRT frequency bands, two independent eyes and two small cheek bars.
for s in [-1,1]:
    for j,count in enumerate([2,4,5,4,2]):
        x=s*(.046+j*.024)
        for k in range(count):
            z=1.85+.023*k+(.009 if j in (0,4) else 0)
            box(white if k==4 else light if k>1 else led,(x,.274,z),(.019,.01,.018),.002,steps=1)
    box(led,(s*.173,.268,1.834),(.048,.009,.012),.003,steps=1)
    box(led,(s*.171,.268,1.857),(.009,.009,.009),.002,steps=1)
    # Rotating volume wheels, twin side speakers and an inset carry handle.
    for off,r,h,m in [(.276,.128,.045,ink),(.304,.112,.021,champ),(.315,.099,.023,navy),(.328,.079,.016,ink),(.338,.046,.015,violet),(.349,.031,.009,led)]:
        disk(m,(s*off,-.025,1.858),r,h,(s,0,0),.005,24)
    for off,r,h,m in [(.214,.034,.022,ink),(.227,.025,.017,champ),(.238,.011,.009,gold)]:
        disk(m,(s*.197,off,1.709),r,h,(0,1,0),.003,16)
    box(ink,(s*.169,-.021,2.054),(.045,.058,.068),.013)
    disk(champ,(s*.169,.014,2.055),.012,.012,(0,1,0),.003,12)
box(ink,(0,-.021,2.082),(.381,.067,.036),.017,steps=3)
box(champ,(0,-.021,2.086),(.25,.065,.027),.011)
box(ink,(0,.217,1.71),(.262,.019,.055),.009)
for j in range(6):
    box(gold if j==0 else navy,((j-2.5)*.039,.232,1.71),(.032,.02,.032),.004)
# The rear panel reads as a short row of pulsing faders while skating.
box(navy,(0,-.198,1.87),(.445,.063,.277),.029,steps=4)
box(ink,(0,-.233,1.891),(.386,.016,.159),.007)
for i,h in enumerate([2,4,3,6,4,5,2,4,3,5,4,2,3]):
    height=.02*h
    box(hot if i%3!=1 else led,((i-6)*.027,-.244,1.828+height/2),(.016,.008,height),.003,steps=1)
    box(light,((i-6)*.027,-.244,1.84+height),(.016,.008,.009),.002,steps=1)
for j in range(6):
    box(ink,((j-2.5)*.046,-.234,1.779),(.032,.013,.018),.003,steps=1)

for s,label in [(-1,'R'),(1,'L')]:
    x=.278*s
    pivot('Arm'+label,(x,0,1.48),'Chest')
    loft(pink,x,[(1.105,.081,.079),(1.133,.121,.126),(1.17,.14,.146),(1.196,.13,.132,0,0,.014),(1.225,.143,.143),(1.267,.129,.137,0,0,.014),(1.321,.137,.147),(1.385,.144,.159),(1.465,.149,.16),(1.529,.143,.148),(1.554,.131,.139),(1.59,.098,.098,-.015*s),(1.608,.037,.044,-.025*s)],22,.83,.025)
    stripe(ink,x,1.354,.152,.164,.093)
    stripe(gold,x,1.338,.154,.166,.022)
    stripe(hot,x,1.377,.154,.166,.019)
    tube(gold,[(x+s*.027,.147,1.403),(x+s*.027,.163,1.474),(x+s*.02,.151,1.533),(x+s*.017,.092,1.591),(x-s*.017,0,1.61)],.008)
    disk(ink,(x+s*.14,0,1.492),.067,.026,(s,0,0),.004,16)
    disk(champ,(x+s*.155,0,1.492),.048,.021,(s,0,0),.004,16)
    disk(glass,(x+s*.17,0,1.492),.021,.015,(s,0,0),.004,16)
    pivot('Forearm'+label,(x,0,1.177),'Arm'+label)
    loft(violet,x,[(.911,.08,.09),(.93,.113,.124),(.966,.117,.128,0,0,.012),(.99,.114,.128,0,0,.012),(1.024,.129,.131,0,0,.024),(1.091,.132,.144),(1.136,.142,.137),(1.183,.132,.139),(1.205,.115,.117),(1.234,.075,.08)],22,.88,.025)
    stripe(ink,x,.91,.095,.103,.081)
    stripe(champ,x,.917,.106,.11,.033)
    for j in range(2):
        stripe(hot if j==0 else pink,x,1.05+j*.055,.143,.15,.023)
    # Borrow the articulated mitt and high-top outsole pattern.
    exec(dedent(source[source.index("    pivot('Hand'+label"):source.index("    x=.124*s")]))
    box(champ,(x+s*.073,.003,.834),(.014,.074,.025),.004)
    x=.124*s
    pivot('Thigh'+label,(x,0,.96),'Hips')
    loft(coal,x,[(.44,.105,.116),(.459,.144,.144),(.53,.152,.156),(.588,.151,.16,0,0,.012),(.677,.156,.17,0,0,.016),(.757,.153,.175),(.818,.146,.172),(.919,.141,.155),(.975,.13,.13),(1.015,.098,.119)],22,.74,.019)
    stripe(navy,x,.497,.16,.166,.085)
    stripe(hot,x,.484,.161,.168,.024)
    stripe(gold,x,.523,.16,.166,.012)
    for y,m in [(-.04,pink),(.009,gold)]:
        box(m,(x+s*.15,y,.743),(.018,.032,.402),.008,(0,-s*2,0))
    box(navy,(x+s*.038,.152,.706),(.183,.064,.201),.033,(0,0,-s*15),3)
    box(ink,(x+s*.036,.181,.76),(.175,.028,.066),.013,(0,0,-s*15))
    box(hot,(x+s*.081,.182,.755),(.051,.012,.027),.005,(0,0,-s*15))
    badge(x+s*.023,.189,.664,1.17,pearl,s*.0055)
    pivot('Shin'+label,(x,0,.54),'Thigh'+label)
    loft(ink,x,[(.15,.075,.084),(.23,.087,.091),(.275,.103,.108),(.345,.119,.119,0,0,.008),(.38,.115,.116),(.453,.127,.133),(.498,.13,.132),(.558,.112,.118),(.575,.09,.11)],22,.85,.018)
    stripe(slate,x,.36,.124,.125,.109)
    stripe(pink,x,.35,.128,.13,.053)
    stripe(gold,x,.389,.126,.128,.015)
    exec(dedent(source[source.index("    pivot('Foot'+label"):source.index("# All disconnected")]))
assert len(rig)==15
exec(source[source.index('# All disconnected'):source.index("bpy.ops.wm.save_as_mainfile")])
bpy.ops.wm.save_as_mainfile(filepath=str(BASE/'Bass.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(BASE.parent/'public'/'bass.glb'),export_format='GLB',export_yup=True,export_animations=False,export_texcoords=False,export_shared_accessors=True)
if 'preview' in sys.argv:
    preview=source[source.index("if 'preview' in sys.argv:"):]
    exec(preview.replace('/tmp/bs-fit.png','/tmp/bs-bass-fit.png'))
