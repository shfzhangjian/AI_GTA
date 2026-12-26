"""Chrome regression. Run python -u preview_game.py 1440 900 playtest_motion.py."""
exec(Path('playtest_plus.py').read_text(encoding='utf8').split('mode(1)')[0])
assert page.viewport_size == dict(width=1440,height=900)

def drag(start,end):
    # Only one event between down and up. A destination-only test misses tunnelling.
    page.mouse.move(*start)
    page.mouse.down()
    page.mouse.move(*end,steps=1)
    page.mouse.up()
    page.wait_for_timeout(200)

def spans(doc):
    # The straight test cut is parallel to world Y in front view. Both cut
    # pieces are axis-aligned and their transform translations are in m[12:15].
    def bounds(part):
        xs,ys=zip(*part['r'][0])
        x,y,z=part['m'][12:15]
        return (min(xs)+x,max(xs)+x,min(ys)+y,max(ys)+y,z)
    parts={p['id']:bounds(p) for p in doc['parts']}
    return parts[left],parts[right]

def gap(doc):
    a,b=spans(doc)
    return b[0]-a[1]

mode(1)
hit('tool:5')
hit('front')
hit('tool:2')
drag((638,155),(638,765))
start=loc()
assert len(start['parts'])==2
left,right=[p['id'] for p in sorted(start['parts'],key=lambda p:min(x for x,y in p['r'][0]))]
assert gap(start)>0
hit('tool:0')
drag((850,450),(4,450))
stopped=loc()
print('gap after fast drag',gap(stopped),'initial',gap(start),flush=True)
assert spans(stopped)[0]==spans(start)[0]
assert -.001<=gap(stopped)<gap(start)-.005, 'paper passed through wall or failed to move'
drag((805,450),(690,351))
slid=loc()
print('slide',spans(slid),flush=True)
assert -.001<=gap(slid)<gap(start)
assert spans(slid)[1][2]>spans(stopped)[1][2]+.32,'paper stuck while moving along edge'
hit('undo')
assert loc()==stopped
hit('redo')
assert loc()==slid
hit('raise',sleep=450)
drag((815,355),(611,355))
stacked=loc()
a,rightbounds=spans(stacked)
print('stacked',a,rightbounds,flush=True)
assert gap(stacked)<-.6 and rightbounds[4]-a[4]>=.0619, 'raised paper should clear the obstacle'
hit('lower',sleep=450)
layered=loc()
a,rightbounds=spans(layered)
assert gap(layered)>=-.001 or abs(rightbounds[4]-a[4])>=.0619, 'paper overlap after changing layers'
page.reload()
page.wait_for_selector('body[data-ready=y]',timeout=30000)
mode(1)
assert loc()==layered,'paper transforms changed after reload'
print('passed rapid drag, sliding, undo/redo, layers and reload',flush=True)

def cream():
    state=loc('boxkit.room.2.0')
    assert state, 'drag missed the cream room bear'
    return {(o['kind'],o['idx']):o for o in state}

mode(2)
drag((314,648),(790,645))
items=cream()
bear,cat=items['d',6],items['t',0]
print('bear versus cat',bear,cat,flush=True)
assert -2.76<bear['x']<cat['x'],'bear either did not move or passed the cat'
assert math.hypot(bear['x']-cat['x'],bear['z']-cat['z'])>.75
table,vase=items['d',3],items['d',7]
drag((660,632),(694,659))
items=cream()
new_table,new_vase=items['d',3],items['d',7]
print('table and vase',new_table,new_vase,flush=True)
assert math.hypot(new_table['x']-table['x'],new_table['z']-table['z'])>.08,'table drag missed'
for key in ('x','z'):
    assert abs((new_table[key]-new_vase[key])-(table[key]-vase[key]))<.035,'vase did not follow table'
print('passed room obstruction and table support',flush=True)
