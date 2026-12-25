from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import shutil
http=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=http.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1280,'height':720})
 p.on('pageerror',lambda e: errors.append(e.stack))
 p.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
 p.goto('http://127.0.0.1:%s/?smoke'%http.server_port)
 p.wait_for_timeout(1400)
 assert not errors,errors
 state=lambda:p.evaluate('window.harborState()')
 assert state()['mode']=='menu' and state()['assets']==4 and p.title()=='Popeye Burger'
 p.mouse.click(900,435);p.wait_for_timeout(250)
 assert state()['mode']=='intro',state()
 p.mouse.click(640,350);p.wait_for_timeout(200)
 assert state()['mode']=='play' and state()['stage']==1
 positions=set()
 for i in range(20):
  if i==0:
   p.keyboard.press('Space');p.wait_for_timeout(100)
   assert state()['cans']==2 and state()['power']>0,state()
  k=['ArrowLeft','ArrowRight'][i%2]
  p.keyboard.down(k);p.wait_for_timeout(1000);p.keyboard.up(k)
  positions.add(round(state()['x']))
  assert not errors,errors
 assert len(positions)>2 and state()['time']>16 and state()['mode']=='play' and state()['cans']==2,state()
 print('PASS',state())
 b.close()
