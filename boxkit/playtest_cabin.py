"""Play the release build at 1440x900, using only screen clicks and drags."""
exec(Path('playtest_plus.py').read_text(encoding='utf8').split('mode(1)')[0])
errors=[]
page.on('pageerror',lambda e:errors.append(str(e)))
def side(name='near'):
    return next(p for p in loc()['parts'] if p.get('van')==name)
def check(n):
    p=side()['power']
    assert len(p['wires'])==len(p['routes'])==n, p['wires']
def click(x,y,z,scope='in',pause=240):
    inner=scope!='out'
    tilt,turn=(-.29,-.14) if inner else (.218,-.24)
    k=min(1440*.601/7.58,900*.699/5.37)
    if scope=='roof':
        k*=6.36/(4.6+.54+2.1*.16)
        x,y,z=-x,-y,-.72-z
    else:
        k*=6.36/(4.6+.54+1.44*.16)
        z+=.72
        if inner:x,z=-x,-z
    a,b=math.cos(tilt),math.sin(tilt)
    u=round(1440*.4435+k*(x*math.cos(turn)+(b*y+a*z)*math.sin(turn)))
    v=round(900*.5005-k*(a*y-b*z))
    page.mouse.click(u,v)
    page.wait_for_timeout(pause)
    print((u,v),page.locator('.bench .xhint').text_content(),page.locator('#toast.show').all_text_contents(),flush=True)
    assert not errors,errors
mode(1)
hit('tool:8')
hit('carload:1')
hit('carstart:2')
hit('surface:1')
click(-.1,0,-.064,'roof')
assert not side().get('power')
hit('surface:2')
click(-1.43,.02,-.063)
assert side()['devices']['motor']['face']==-1
click(-1.43,-.76,-.401)
assert side()['bores'][0]['gear']
click(-.1,0,-.064,'roof')
assert side('roof')['devices']['battery']['face']==-1
hit('rigside:-1')
click(.64,.13,-.064)
assert 'switch' not in side()['power']
hit('rigside:1')
click(.64,.13,.064,'out')
assert side()['devices']['switch']['face']==1
click(.64,.13,.064,'out')
assert not side().get('ports')
click(.15,-.15,.064,'out',660)
snap('cabinDrill')
click(1.24,.08,.064,'out',660)
assert len(side()['ports'])==2
snap('cabinStart')
click(-.75,.74,-.965)
hit('rigside:1')
assert page.locator('[data-x="rigside:-1"].chosen').count()
click(.15,-.15,-.059)
snap('cabinThread')
click(.277,.396,.236,'out')
check(1)
click(1.003,.396,.236,'out')
click(.15,-.15,.059,'out')
check(1)
click(1.24,.08,.059,'out')
click(-1.987,.357,-.305)
check(2)
click(-1.987,-.317,-.305)
click(-.064,.564,-.535)
check(3)
snap('cabin')
hit('bench:remove')
click(-1.987,-.317,-.305)
check(2)
hit('undo')
check(3)
hit('rigside:1')
snap('cabinOut')
hit('bench:power')
assert side()['power']['on']
hit('bench:try')
hit('rdrive:1',sleep=750)
hit('rback')
hit('rigback')
assert not page.locator('#rigbar').count()
hit('rigopen')
hit('tool:1')
assert not page.locator('#rigbar').count()
assert not errors,errors
print('PASS assembly, drilling, crossing, disconnect/undo, test drive and exit')
