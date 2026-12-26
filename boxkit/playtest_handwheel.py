"""1440x900. Replace one wheel on the van with a single circle cut by hand."""
exec(Path('playtest_plus.py').read_text(encoding='utf8').split('mode(1)')[0])
def panel():
    return next(p for p in loc()['parts'] if p.get('van')=='near')
def click(x,y):
    page.mouse.click(round(x),round(y))
    page.wait_for_timeout(270)
mode(1)
hit('tool:8')
hit('carload:1')
hit('carstart:1')
hit('rigback')
hit('bench:remove')
click(810,551)
h=panel()['bores'][1]
assert not h.get('wheel') and h.get('back')
hit('tool:0')
click(638,288)
hit('delete')
assert len(loc()['parts'])==5 and panel()['bores'][1].get('back')
hit('tool:1')
hit('material:2')
hit('tool:8')
hit('bench:disc')
hit('rimcut:free')
# A hand-traced closed line on the new piece of packaging.
cx,cy=631,314
k=1440*.601/7.58*1.01
page.mouse.move(cx+.56*k,cy)
page.mouse.down()
for i in range(1,46):
    t=math.tau*i/45
    page.mouse.move(cx+.56*k*math.cos(t),cy+.56*k*math.sin(t))
page.mouse.up()
hit('autocut')
page.locator('#cutPct').wait_for(state='detached',timeout=15000)
assert len(loc()['parts'])==7
disc=next(q for q in loc()['parts'] if q.get('rim') and len(q['r'][0])>10)
xs=[v[0] for v in disc['r'][0]];ys=[v[1] for v in disc['r'][0]]
x=disc['m'][12]+(min(xs)+max(xs))*.5
y=disc['m'][13]+(min(ys)+max(ys))*.5
cx=639+k*(x-.045*(disc['m'][14]+.38));cy=450-k*(y-.603-.035*(disc['m'][14]+.38))
hit('tool:1')
hit('ink:6')
hit('width:0.145')
click(cx,cy-31)
hit('tool:8')
hit('bench:drill')
click(cx,cy)
hit('bench:wheel')
click(797,610)
new=panel()['bores'][1]
assert new['wheel']['stock']==2 and new['back']['stock']==0
assert new['wheel']['ink'][-1]['c']=='#854ca6'
hit('bench:power')
hit('bench:try')
assert page.locator('#roadStatus').count()==1
hit('rback')
print('PASS a single hand-cut drawn wheel, center hole and remount')
