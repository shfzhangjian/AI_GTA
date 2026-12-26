from playwright.sync_api import sync_playwright
from pathlib import Path
import os
import sys
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or ('C:/Program Files/Google/Chrome/Application/chrome.exe' if os.name=='nt' else None),headless=True,args=['--enable-unsafe-swiftshader'])
page=b.new_page(viewport=dict(width=int(sys.argv[1]) if len(sys.argv)>1 else 1366,height=int(sys.argv[2]) if len(sys.argv)>2 else 820),device_scale_factor=1)
page.on('console',lambda m:print(m.type,m.text[:255].encode('ascii','replace').decode(),flush=True) if m.type in ('warning','error','log') else None)
page.on('pageerror',lambda e:print('ERROR',repr(str(e)).encode('ascii','replace').decode(),e.stack.encode('ascii','replace').decode()[:680],flush=True))
page.goto(Path('index.html').resolve().as_uri())
try:page.wait_for_selector('body[data-ready=y]',timeout=25000)
except Exception as e:print(str(e)[:55])
page.wait_for_timeout(650)
def snap(n):page.screenshot(path=n+'.jpg',quality=92,timeout=20000)
snap('preview')
if len(sys.argv)>3:exec(Path(sys.argv[3]).read_text(encoding='utf8'))
b.close()
p.stop()
