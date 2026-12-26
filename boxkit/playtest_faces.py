"""Run with python -u preview_game.py 1440 900 playtest_faces.py."""
from math import sin,cos
exec(Path('playtest_plus.py').read_text(encoding='utf8').split('mode(1)')[0])
def panel(i):
    return next(p for p in loc()['parts'] if p['id']==i)
def projected(i):
    p=panel(i);m=p['m'];a,b=zip(*p['r'][0])
    x=(min(a)+max(a))/2;y=(min(b)+max(b))/2
    X,Y,Z=(m[j]*x+m[4+j]*y+m[12+j] for j in range(3))
    ax,ay=.051,-.034
    d=min(1440*.601/7.58,900*.699/5.37)*(6.38/6.02)
    return (round(1440*.4435+d*(X*cos(ay)+(Z*cos(ax)+Y*sin(ax))*sin(ay))),
            round(900*.5005-d*(Y*cos(ax)-Z*sin(ax))))
def drag(a,b):
    page.mouse.move(*a)
    page.mouse.down()
    page.mouse.move(*b,steps=4)
    page.mouse.up()
def paint(i,face):
    x,y=projected(i)
    drag((x-45,y+4),(x+46,y-10))
    ink=panel(i)['ink'][-1]
    assert ink['face']==face and len(ink['clip'])>20
def take(name):
    page.mouse.move(1060,725)
    page.wait_for_function("!document.querySelector('#toast.show')",timeout=5500)
    page.wait_for_timeout(230)
    snap(name)
mode(1)
hit('tool:3')
page.locator('[data-range=deg]').evaluate("""r=>{
    r.value=37
    for(const t of ['input','change'])r.dispatchEvent(new Event(t,{bubbles:true}))
}""")
drag((638,228),(638,688))
page.wait_for_timeout(660)
assert len(loc()['parts'])==2
left,right=loc()['links'][0]['a'],loc()['links'][0]['b']
print('folded at',projected(left),projected(right))
hit('tool:6')
page.locator('.pattern-grid [data-x^="pattern:"]').filter(has_text='小猫').first.click()
hit('paintmask')
hit('width:0.145')
hit('ink:1')
before=loc()
page.mouse.click(*projected(left))
assert loc()==before,'a stroke leaked to the adjacent panel'
paint(right,1)
assert not panel(left)['ink']
hit('tool:6')
take('faces_fold')
page.mouse.click(*projected(left))
hit('paintmask')
hit('ink:4')
paint(left,1)
assert len(panel(right)['ink'])==1
hit('tool:6')
hit('flip',sleep=650)
print('flipped at',projected(left),projected(right))
before=loc()
hit('maskcut')
assert loc()==before and not page.locator('#cutPct').count(),'cut left hidden side'
hit('tool:1')
page.mouse.click(*projected(left))
assert loc()==before,'paint leaked to the back face'
hit('tool:6')
page.mouse.click(*projected(left))
hit('paintmask')
hit('ink:5')
paint(left,-1)
assert [s['face'] for s in panel(left)['ink']]==[1,-1]
hit('tool:6')
take('faces_reverse')
adjacent=panel(right)
hit('maskcut',sleep=0)
page.wait_for_function("parseFloat(document.querySelector('#cutPct')?.style.width)>19",timeout=8000)
page.locator('#cutPct').wait_for(state='detached',timeout=16000)
assert panel(right)['ink']==adjacent['ink'] and panel(right)['r']==adjacent['r']
assert len(loc()['parts'])==3 and len(loc()['links'])==1
assert any(len(p['r'])==2 for p in loc()['parts'])
take('faces_punched')
hit('undo')
assert len(loc()['parts'])==2 and [s['face'] for s in panel(left)['ink']]==[1,-1]
print('passed fold-specific mask, side locking, rebinding, clipping, cut and undo')
