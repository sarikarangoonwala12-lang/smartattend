from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import os
os.chdir(Path(__file__).resolve().parents[1]); server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler); Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/usr/bin/google-chrome'),args=['--no-sandbox'])
 ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2)
 p=ctx.new_page(); p.goto(f'http://127.0.0.1:{server.server_port}/?tab=subjects&nosplash')
 p.tap('[data-act=shareOpen]');p.locator('[data-command=save]:enabled').wait_for(); cdp=ctx.new_cdp_session(p)
 def point(x,y):return {'x':x,'y':y,'id':1}
 car=p.locator('.aj-carousel').bounding_box(); y=int(car['y']+car['height']/2)
 cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[point(334,y)]})
 for x in range(312,30,-18):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[point(x,y)]});p.wait_for_timeout(24)
 cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});p.wait_for_function("document.querySelector('.aj-current').textContent==='Milestone'")
 p.tap('[data-theme=rose]');p.tap('[data-style=mono]'); p.locator('[data-command=save]:enabled').wait_for();assert p.locator('[data-theme=rose]').get_attribute('aria-pressed')=='true'
 p.tap('[data-card=practice]');p.wait_for_function("document.querySelector('.aj-current').textContent==='Daily Practice'");assert p.locator('[data-theme=lavender]').get_attribute('aria-pressed')=='true'
 p.tap('[data-card=milestone]');p.wait_for_function("document.querySelector('.aj-current').textContent==='Milestone'");assert p.locator('[data-theme=rose]').get_attribute('aria-pressed')=='true'
 print('Physical touch gesture, neighbour tap, per-template palette isolation passed')
