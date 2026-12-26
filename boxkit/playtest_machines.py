exec(Path('playtest_plus.py').read_text(encoding='utf8').split('mode(1)')[0])
def tap(x,y):
    page.mouse.click(x,y)
    page.wait_for_timeout(150)
mode(1)
# Make and turn a hand-drawn triangular stencil, then remove it.
page.mouse.move(525,351)
page.mouse.down()
for x,y in [(675,326),(708,496),(525,351)]:page.mouse.move(x,y)
page.mouse.up()
hit('tool:6')
hit('usepen')
hit('maskturn')
hit('paintmask')
tap(650,406)
assert len(loc()['parts'][0]['ink'][-1]['clip'])>=3
hit('tool:6')
hit('unmask')
hit('undo')
hit('undo')
hit('tool:7')
tap(390,414);tap(486,412);tap(576,416)
f=loc()['parts'][0]['gears']
print('gears',f)
assert [g['spin'] for g in f]==[1,-1,1]
assert abs(math.dist(f[0]['xy'],f[1]['xy'])-.78)<1e-6
hit('gear:1')
tap(430,575);tap(818,575)
hit('gear:2')
tap(826,365)
assert len(loc()['parts'][0]['gears'])==6
hit('spinparts')
snap('gearplay')
t0=page.locator('#stage').evaluate('o=>o.toDataURL("image/jpeg",.4)')
page.wait_for_timeout(370)
assert t0!=page.locator('#stage').evaluate('o=>o.toDataURL("image/jpeg",.4)')
hit('backparts')
hit('spinparts')
hit('savefree')
page.locator('#freeName').fill('风力小车')
hit('keep')
hit('place')
hit('drive')
page.wait_for_timeout(420)
hit('drive')
assert loc('boxkit.room.2.0')[-1]['travel']>0
hit('delete')
hit('add:t10')
page.wait_for_timeout(2100)
snap('driving')
def vehicle():
    o=loc('boxkit.room.2.0')[-1]
    assert o['kind']=='t' and o['idx']==10
    return o
car=vehicle()
print('car before',car,flush=True)
hit('drive')
page.wait_for_timeout(1400)
if page.locator('[data-x=drive]').inner_text()=='停止':hit('drive')
after=vehicle()
print('car after',after,flush=True)
if not after.get('travel'):
    hit('backdrive')
    page.wait_for_timeout(850)
    if page.locator('[data-x=drive]').inner_text()=='停止':hit('drive')
    after=vehicle()
    print('car reversed',after)
assert abs(after['travel'])>.012
assert math.dist((car['x'],car['z']),(after['x'],after['z']))>.005
# Run all the way to an obstacle. It should turn the motor off automatically.
hit('drive')
page.wait_for_function("""document.querySelector('[data-x="drive"]').textContent.trim()==='前进'""",timeout=23000)
stopped=vehicle()
assert -4.8<stopped['x']<4.8 and -2.05<stopped['z']<3.27
page.wait_for_timeout(450)
assert vehicle()==stopped
print('passed mechanism drive')
