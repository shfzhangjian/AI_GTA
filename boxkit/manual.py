page.locator('[data-op=next]').click()
page.wait_for_timeout(1050)
path=page.locator('#outline').get_attribute('d').strip('M')
pts=[list(map(float,pt.split(' '))) for pt in path.split('L')]
page.mouse.move(*pts[0]);page.mouse.down()
for x,y in pts[1:]:
    page.mouse.move(x,y,steps=10)
    print('cut',page.locator('#progressNum').inner_text(),flush=True)
page.mouse.up()
page.wait_for_selector('#panel [data-op=next]',timeout=3200)
page.locator('[data-op=next]').click()
for i in range(5):
    page.wait_for_timeout(720)
    page.locator('#targets [data-op=bend]').click(timeout=4000)
print('MANUAL SUCCESS')
