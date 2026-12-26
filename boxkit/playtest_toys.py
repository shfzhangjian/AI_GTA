"""Run via python -u preview_game.py 1440 900 playtest_toys.py."""
def control(key):
    return page.locator('[data-op="'+key+'"]').first
def hit(key,wait=140):
    print('click',key,flush=True)
    control(key).click(timeout=11000)
    if wait: page.wait_for_timeout(wait)
def action_text(key):return control(key).inner_text().strip()
def capture(name):
    page.mouse.move(1050,136)
    page.wait_for_timeout(230)
    snap(name)
def draft(name):return page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',name)
def family(n):
    hit('family-'+str(n),300)
def choose(i):
    name='toy-'+str(i)
    hit(name,440)
    assert 'on' in control(name).get_attribute('class').split()
    assert control(name).locator('img').evaluate('img=>img.complete&&img.naturalWidth>100')
def check_engine():
    assert action_text('power')=='启动'
    page.evaluate("window.firstFrame=document.querySelector('#stage').toDataURL()")
    hit('power',420)
    assert action_text('power')=='暂停'
    assert page.evaluate("window.firstFrame!==document.querySelector('#stage').toDataURL()")
    hit('reverse',260)
    assert action_text('reverse')=='正转'
    hit('steer',180)
    assert '向右' in action_text('steer')
    hit('steer',180)
    assert '向左' in action_text('steer')
    hit('steer',160)
    assert '转向' in action_text('steer')
    hit('power',150)
    assert action_text('power')=='启动'
family(1)
for i,label in enumerate(('sheep','dog','chick','pig'),4):
    choose(i)
    capture('toys_'+label)
family(2)
for i,label in enumerate(('plane','tank','car'),8):
    choose(i)
    capture('toys_'+label)
    check_engine()
hit('next',360)
page.keyboard.down('Space')
try:
    page.wait_for_selector('#panel [data-op=next]',timeout=45000)
finally:
    page.keyboard.up('Space')
page.wait_for_timeout(610)
hit('next',560)
for _ in range(5):hit('bend',530)
hit('next',500)
assert page.locator('#panel .grab').count()==5
for i in [0,1,2,3,4]:
    hit('part-'+str(i),80)
    hit('spot-'+str(i),360)
    assert control('part-'+str(i)).is_disabled()
    if i==2:capture('toys_parts')
capture('toys_built')
hit('next',580)
hit('mood-1')
hit('color-2')
hit('stamp-0')
for x,y in [(572,462),(591,508),(643,440)]:
    page.mouse.click(x,y)
    page.wait_for_timeout(100)
    if control('undo').is_enabled(): break
assert control('undo').is_enabled()
capture('toys_decor')
hit('save')
page.locator('#nameInput').fill('薄荷小汽车')
hit('confirm',1920)
created=draft('boxkit.works.v1')[0]
assert created['id']==10 and created['name']=='薄荷小汽车'
assert created['color']==2 and len(created['stickers'])==1
capture('toys_done')
with page.expect_download(timeout=12000) as get_photo: hit('photo')
get_photo.value.save_as('toys_photo.png')
assert Path('toys_photo.png').stat().st_size>50000
hit('placeToy',2400)
capture('toys_room')
assert page.locator('#game').get_attribute('data-mode')=='2'
assert any(obj['kind']=='a' and obj['idx']==0 for obj in draft('boxkit.room.2.0'))
print('passed seven toy cards, motors, steering, vehicle assembly, sticker, save, download and room')
