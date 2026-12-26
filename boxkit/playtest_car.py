"""1440x900. User artwork, scoring an ordinary sheet, opposed bores and the two independent wheels on the first axle."""
exec(Path('playtest_plus.py').read_text(encoding='utf8').split('mode(1)')[0])
def side(name):
    return next(p for p in loc()['parts'] if p.get('van')==name)
def tap(x,y,delay=220):
    page.mouse.click(round(x),round(y))
    page.wait_for_timeout(delay)
def at(x,y,z,back=False,tray=False):
    d=min(1440*.601/7.58,900*.699/5.37)*(1.01 if tray else 1.16)
    ax=.035 if tray else .265
    ay=(math.pi if back else 0)-(.045 if tray else .27)
    cy=(-2.025-.60+1.495)/2 if tray else -1.3125
    cz=(-1.547+.917)/2 if tray else -.6
    y-=cy;z-=cz
    return (639+d*(x*math.cos(ay)+(y*math.sin(ax)+z*math.cos(ax))*math.sin(ay)),450-d*(y*math.cos(ax)-z*math.sin(ax)))
mode(1)
hit('ink:1')
tap(588,560)
hit('tool:8')
hit('carload:0')
hit('score:1.2')
hit('bench:fold',sleep=770)
hit('bench:fold',sleep=1490)
assert all(link['angle']==90 for link in loc()['links'])
assert side('near')['ink'][0]['c']=='#ed5439'
for x in [-1.86,1.86]:tap(*at(x,-1.748,.048))
assert len(side('near')['bores'])==2
hit('bench:shaft')
tap(*at(-1.86,-1.748,.048))
assert not side('near')['bores'][0].get('shaft')
hit('bench:drill')
hit('otherside',sleep=930)
for x in [-1.86,1.86]:tap(*at(x,-1.748,-1.248,True))
assert len(side('far')['bores'])==2
hit('otherside',sleep=930)
for x in [-1.86,1.86]:tap(*at(x,-1.748,.048))
assert all(abs(h['twin']['depth']-1.2)<.001 for h in side('near')['bores'])
hit('bench:disc')
hit('rimcut:4')
hit('stopcut')
assert len(loc()['parts'])==3
hit('bench:disc')
hit('rimcut:4')
page.locator('#cutPct').wait_for(state='detached',timeout=17000)
for i in range(4):tap(*at(-2.1+1.4*i,.25,.965,False,True))
assert len([p for p in loc()['parts'] if p.get('rim') and p.get('bores')])==4
tap(*at(-1.86,-1.748,.745,False,True))
h=side('near')['bores'][0]
assert h.get('wheel') and not h.get('back')
hit('otherside',sleep=950)
tap(*at(-1.86,-1.748,-1.545,True,True))
assert side('near')['bores'][0].get('back')
hit('bench:try')
assert not page.locator('#roadStatus').count()
print('PASS user sheet, folding, four aligned holes and independent wheel ends')
