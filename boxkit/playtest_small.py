import math
exec(Path('playtest_plus.py').read_text(encoding='utf8').split('mode(1)')[0])
snap('mobhome')
mode(1)
snap('mobwork')
top=page.locator('#xleft').bounding_box()
y=(top['y']+top['height']+page.locator('#xdock').bounding_box()['y'])/2
page.mouse.move(265,y)
page.mouse.down()
for j in range(1,30):
    t=j*math.pi*2/29
    page.mouse.move(195+70*math.cos(t),y+50*math.sin(t))
page.mouse.up()
hit('cutline')
page.wait_for_function("JSON.parse(localStorage.getItem('boxkit.draft.2')).parts.length===2")
snap('mobcut')
assert len(loc()['parts'])==2
assert len(loc()['parts'][0]['r'])==2
hit('tool:4')
page.mouse.click(194,y)
page.wait_for_timeout(320)
snap('mobglue')
page.mouse.click(305,y)
page.wait_for_timeout(400)
assert len(loc()['links'])==1
hit('tool:3')
page.mouse.move(96,y-68)
page.mouse.down()
page.mouse.move(96,y+68,steps=4)
page.mouse.up()
page.wait_for_timeout(550)
snap('mobfold')
assert len(loc()['links'])==2
mode(2)
snap('mobroom')
hit('theme:1')
hit('tab:1')
snap('mobnight')
print('passed small screen')
