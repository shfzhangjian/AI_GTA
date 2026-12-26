import json,math
def hit(name,op='x',sleep=200):
    print('click',name,flush=True)
    page.locator('[data-'+op+'="'+name+'"]').first.click(timeout=14500)
    page.wait_for_timeout(sleep)
def mode(i):
    hit('mode-'+str(i),'op',600)
def loc(key='boxkit.draft.2'):
    return page.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)
mode(1)
snap('blank')
def draw(*pairs,hold=False):
    page.mouse.move(*pairs[0])
    page.mouse.down()
    for pt in pairs[1:]:page.mouse.move(*pt,steps=2)
    if hold:
        page.wait_for_timeout(180)
        snap(hold)
    page.mouse.up()
    page.wait_for_timeout(150)
hit('width:0.27')
draw((456,399))
draw((676,399))
hit('width:0.071')
draw((500,468),(520,490),(545,501),(568,488),(586,501),(614,488),(635,460))
hit('ink:2')
hit('width:0.145')
draw((414,445),(457,451))
draw((679,451),(724,445))
snap('face')
assert len(loc()['parts'][0]['ink'])==5
hit('tool:2')
draw((800,178),(810,254),(817,348),(840,418),(817,526),(802,640),(797,725),hold='scissorFree')
snap('sliced')
print('pieces',len(loc()['parts']))
assert len(loc()['parts'])==2
hit('tool:4')
draw((882,345),(910,361),(883,399),(943,457),(879,499),hold='gluing')
snap('wet')
page.mouse.click(344,453)
page.wait_for_timeout(650)
snap('glued')
assert loc()['links'][0]['kind']=='glue'
hit('detach')
assert len(loc()['links'])==0
hit('undo')
assert len(loc()['links'])==1
hit('tool:3')
draw((380,240),(380,650))
page.wait_for_timeout(570)
snap('bent')
print('links',loc()['links'])
assert len(loc()['links'])==2
page.locator('[data-range=deg]').evaluate("el=>{el.value=42;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}")
assert loc()['links'][1]['angle']==42
hit('undo')
assert loc()['links'][1]['angle']==68
hit('redo')
hit('savefree')
page.locator('#freeName').fill('纸片笑脸')
hit('keep')
snap('savedFree')
hit('place',sleep=700)
snap('room')
assert loc('boxkit.room.2.0')[-1]['kind']=='a'
hit('theme:1',sleep=500)
hit('tab:1')
hit('add:d11')
hit('larger')
hit('left')
snap('night')
assert loc('boxkit.room.2.1')[-1]['s']>1
hit('theme:2',sleep=500)
hit('tab:0')
snap('green')
with page.expect_download(timeout=12000) as d:hit('snapshot')
d.value.save_as('roomphoto.png')
mode(0)
hit('shelf','op')
hit('saved-0','op')
hit('edit')
snap('edit')
page.reload()
page.wait_for_selector('body[data-ready=y]',timeout=30000)
mode(1)
assert len(loc()['parts'])==3
mode(2)
assert page.locator('#game').get_attribute('data-room')=='2'
hit('theme:1')
assert loc('boxkit.room.2.1')[-1]['s']>1
print('passed workshop and rooms')
