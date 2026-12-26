# Run with python -u preview_game.py 1440 900 playtest_carroom.py.
exec(Path('playtest_plus.py').read_text(encoding='utf8').split('mode(1)')[0])
errors=[]
page.on('pageerror',lambda err:errors.append(str(err)))
room_key='boxkit.room.2.0'
def car():
    return next(o for o in loc(room_key) if o['kind']=='a')
def powered_panel(doc):
    # The roof comes first on a folded van. Locate the actual motor side.
    p=next(q for q in doc['parts'] if q.get('power',{}).get('motor'))
    axles=[b for b in p.get('bores',[]) if b.get('shaft')]
    assert len(axles)==2 and all(b.get('wheel') and b.get('back') for b in axles)
    assert all(b['twin']['depth']>0 and any(q['id']==b['twin']['pid'] for q in doc['parts']) for b in axles)
    return p
def control(name):
    return page.locator('#rudder [data-x="'+name+'"]')
def wait_park():
    page.wait_for_function("""() => document.querySelector('#rudder [data-x="drive"]')?.textContent.includes('前进')""",timeout=75000)
    assert '障碍' in page.locator('#toast').text_content()
def off():
    assert control('power').text_content()=='通电'
    assert control('drive').is_disabled() and control('backdrive').is_disabled()
def park_facing(a):
    assert abs(car()['r']-a)<.0001
def show(label):
    print(label,car(),flush=True)

mode(1)
hit('tool:8')
hit('carload:1')
hit('carstart:1')
assert powered_panel(loc())['power']['on'] is False
hit('savefree')
page.locator('#freeName').fill('小熊电动车')
hit('keep')
hit('place',sleep=2200)
show('car in room')
snap('driveOff')
assert page.locator('#game').get_attribute('data-mode')=='2'
off()
start=car()
hit('power')
assert car()['power'] and control('drive').is_enabled()
assert control('power').text_content()=='断电'
# Aim slightly toward the rear of the room, into the round coffee table.
for i in range(2):control('left').click()
page.wait_for_timeout(350)
show('turned')
park_facing(start['r']-math.pi/4)
hit('drive',sleep=600)
snap('carDriving')
wait_park()
show('stopped at table')
stop=car()
table=next(o for o in loc(room_key) if o['kind']=='d' and o['idx']==3)
gap=math.hypot(stop['x']-table['x'],stop['z']-table['z'])
assert .75*table['s']+.32<gap<1.65, gap
assert stop['x']<start['x'] and stop['z']<start['z']
assert stop['travel']>0
snap('carAtTable')
hit('backdrive',sleep=200)
wait_park()
show('stopped at room border')
edge=car()
assert edge['travel']<stop['travel']
assert edge['x']<4.78-.3 and edge['z']<3.26-.3
assert edge['x']>stop['x']+.5 and edge['z']>stop['z']+.5
hit('drive',sleep=750)
hit('power')
show('power off during drive')
off()
end=car()
assert edge['travel']<end['travel'] and end['power'] is False
page.wait_for_timeout(360)
assert car()==end
hit('power')
hit('drive',sleep=350)
assert '停止' in control('drive').text_content()
hit('drive',sleep=250)
assert control('drive').text_content()=='前进'
parked=car()
show('manually parked')
assert parked['power'] and parked['travel']>end['travel']
hit('theme:1')
hit('theme:0')
assert car()==parked
page.reload()
page.wait_for_selector('body[data-ready=y]',timeout=35000)
mode(2)
assert car()==parked
assert powered_panel(loc('boxkit.works.v1')[0]['doc'])['power']['on'] is False
mode(1)
hit('tool:8')
hit('bench:power')
assert powered_panel(loc())['power']['on'] is True
hit('savefree')
page.locator('#freeName').fill('通电小车')
hit('keep')
hit('place',sleep=550)
assert control('drive').is_enabled()
assert control('power').text_content()=='断电'
hit('power')
off()
assert not errors,errors
print('passed powered and unpowered cars, obstacle stops, reverse, manual stop, room and shelf persistence',flush=True)
