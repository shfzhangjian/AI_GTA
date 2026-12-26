"""Run with python -u preview_game.py 1440 900 playtest_guides.py."""
exec(Path('playtest_plus.py').read_text(encoding='utf8').split('mode(1)')[0])
def drag(*points):
    page.mouse.move(*points[0])
    page.mouse.down()
    for x,y in points[1:]:
        page.mouse.move(x,y)
    page.mouse.up()
def finish_cut():
    page.locator('#cutPct').wait_for(state='detached', timeout=20000)
    page.wait_for_function("JSON.parse(localStorage.getItem('boxkit.draft.2'))?.parts.length===2",timeout=8000)
    assert page.locator('[data-x="tool:0"].active').count() == 1
mode(1)
hit('tool:2')
hit('plan')
assert page.locator('[data-x=autocut]').is_disabled()
drag((574,172),(574,249),(594,293),(640,323),(680,350),(702,384),(707,416),(691,451))
drag((691,451),(656,482),(605,507),(575,532),(563,574),(579,616),(616,651),(635,727))
before=loc()
assert len((before or {'parts':[{}]})['parts'])==1
hit('autocut',sleep=0)
page.wait_for_function("parseFloat(document.querySelector('#cutPct')?.style.width)>6",timeout=9000)
page.locator('[data-x=stopcut]').evaluate('button=>button.click()')
assert loc()==before, 'cancelled cut altered the workpiece'
assert page.locator('[data-x=autocut]').is_enabled()
hit('autocut',sleep=0)
finish_cut()
assert all(len(p['r'])==1 for p in loc()['parts'])
hit('undo')
assert len(loc()['parts'])==1
hit('tool:6')
page.locator('.pattern-grid [data-x^="pattern:"]').filter(has_text='小猫').first.click()
hit('maskplus')
drag((638,450),(648,448),(657,449),(672,450))
hit('paintmask')
# Convert points on the 96-unit cat drawing to the projected workpiece.
cx,cy=672.6,450.5
k=min(1440*.601/7.58,900*.699/5.37)*(6.38/6.02)
def stroke(*pts):
    drag(*[(round(cx+(x-49.5)*k*4.05*.39*1.15/47.6),round(cy+(y-48.8)*k*4.05*.39*1.15/47.6)) for x,y in pts])
hit('ink:7',sleep=0)
hit('width:0.27',sleep=0)
stroke((33,46),(37,44),(42,43),(47,44),(50,46),(46,49),(37,49),(34,45))
stroke((32,95),(33,86),(35,81),(41,78),(46,80),(49,88),(50,96),(36,91),(41,85))
hit('ink:0',sleep=0)
stroke((24,35),(24,37))
stroke((58,35),(58,37))
hit('width:0.071',sleep=0)
stroke((39,42),(43,42),(41,44),(39,42))
stroke((41,43),(41,46),(38,49),(35,49),(33,46))
stroke((41,46),(44,49),(47,49),(49,46))
for x,s in [(13,-1),(69,1)]:
    stroke((x,40),(x+11*s,38))
    stroke((x,45),(x+11*s,47))
hit('ink:7',sleep=0)
stroke((23,34))
stroke((57,34))
hit('ink:2',sleep=0)
hit('width:0.145',sleep=0)
stroke((17,43),(22,43))
stroke((60,43),(65,43))
stroke((14,21),(15,10),(24,17),(15,20),(16,14),(18,17))
stroke((58,17),(67,10),(68,21),(58,17),(66,15),(66,17))
hit('ink:1',sleep=0)
stroke((16,64),(30,66),(43,67),(53,66),(67,63))
stroke((50,67),(60,77),(54,77),(51,73),(48,77),(48,67))
hit('ink:3',sleep=0)
hit('width:0.27',sleep=0)
stroke((41,70))
stroke((32,12),(34,19))
stroke((42,11),(42,20))
stroke((52,11),(50,18))
stroke((79,64),(97,67))
stroke((78,75),(93,81))
painted=loc()['parts'][0]['ink']
assert len(painted)>=24 and all(l.get('clip') for l in painted)
mask=painted[0]['clip']
xmin,xmax=min(pt[0] for pt in mask),max(pt[0] for pt in mask)
ymin,ymax=min(pt[1] for pt in mask),max(pt[1] for pt in mask)
assert abs(max(xmax-xmin,ymax-ymin)-4.05*.39*1.15*2)<.01 and abs((xmax+xmin)/2-34/k)<.015
hit('tool:6')
page.mouse.move(1076,755)
snap('catmask')
hit('maskcut',sleep=0)
page.wait_for_function("parseFloat(document.querySelector('#cutPct')?.style.width)>39",timeout=10000)
snap('autocut')
finish_cut()
frame,cat=loc()['parts']
assert len(frame['r'])==2 and len(cat['r'])==1
assert cat['ink']==painted
# Lay out the punched card and loose cut-out side by side.
drag((663,408),(801,408),(960,408),(1059,408))
drag((380,405),(272,405),(163,405),(100,405))
hit('fit')
page.mouse.move(1076,755)
page.wait_for_function("!document.querySelector('#toast.show')",timeout=6000)
page.wait_for_timeout(320)
snap('maskresult')
print('passed guides: plan, cancellation, replay, undo, mask transform, clipped drawing and punch')
