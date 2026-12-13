from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import hashlib,struct,os,json
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
os.chdir(Path(__file__).resolve().parents[1]); h=ThreadingHTTPServer(('127.0.0.1',0),Quiet); Thread(target=h.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{h.server_port}/?tab=subjects&nosplash&today=2026-12-12'; out=Path('/tmp/sa-qa');out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/usr/bin/google-chrome'),args=['--no-sandbox']); cx=b.new_context(viewport={'width':390,'height':844},accept_downloads=True);p=cx.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 p.goto(URL);p.wait_for_selector('[data-act=shareOpen]');p.click('[data-act=shareOpen]');p.locator('[data-command=save]:enabled').wait_for();p.screenshot(path=str(out/'editor-390-empty.png'));print('Initial empty editor OK', flush=True)
 p.click('[data-command=close]');p.evaluate("async () => { const {fixture}=await import('/tests/share-fixture.mjs');localStorage.setItem('smartattend.v1',JSON.stringify(fixture())); }");p.reload();p.click('[data-act=shareOpen]');p.locator('[data-command=save]:enabled').wait_for();
 for w in [320,360,375,390,430,768,1280]:
  p.set_viewport_size({'width':w,'height':780 if w<500 else 900});p.wait_for_timeout(160)
  dim=p.evaluate("""()=>{const d=document.querySelector('.aj-editor'),s=d.querySelector('.aj-scroll'), cs=[...d.querySelectorAll('.aj-pills button')].map(x=>x.getBoundingClientRect());return [d.clientWidth,d.scrollWidth,s.clientHeight,cs.every((x,i)=>x.width>75&&x.left>=0&&(!i||x.left>=cs[i-1].right))]}""")
  assert dim[0]==dim[1] and dim[2]>110 and dim[3],(w,dim)
  if w in (320,390,1280):p.screenshot(path=str(out/f'editor-{w}.png'))
 p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(180);p.click('[data-card=milestone]');p.wait_for_function("document.querySelector('.aj-current').textContent==='Milestone'");p.locator('[data-command=save]:enabled').wait_for();assert p.locator('[data-field=lead] option').count()==6
 p.locator('.aj-carousel').evaluate('(e)=>{e.scrollLeft+=e.clientWidth*.75}');p.wait_for_function("document.querySelector('.aj-current').textContent==='Daily Practice'");assert p.locator('[data-field=lead] option').count()==2
 car=p.locator('.aj-carousel');car.focus();car.press('ArrowRight');p.wait_for_function("document.querySelector('.aj-current').textContent==='Words'");old=p.locator('.aj-slide[aria-current=true] canvas').evaluate('e=>e.toDataURL()');p.click('[data-command=next]');p.locator('[data-command=save]:enabled').wait_for();assert p.locator('.aj-slide[aria-current=true] canvas').evaluate('e=>e.toDataURL()')!=old
 p.locator('[data-field=customOn]').check();p.fill('[data-field=custom]','Original test message');p.locator('[data-command=save]:enabled').wait_for();car.focus();car.press('ArrowRight');p.wait_for_function("document.querySelector('.aj-current').textContent==='Student Identity'");
 p.fill('[data-field=name]','QA Private Name');p.locator('[data-command=save]:enabled').wait_for();before=p.locator('.aj-slide[aria-current=true] canvas').evaluate('e=>e.toDataURL()');p.locator('[data-show=identity]').check();p.locator('[data-command=save]:enabled').wait_for();assert p.locator('.aj-slide[aria-current=true] canvas').evaluate('e=>e.toDataURL()')!=before
 p.fill('[data-field=college]','QA College');p.locator('[data-show=gpa]').check();p.locator('[data-show=subjects]').check();p.locator('[data-command=save]:enabled').wait_for();
 car.focus();car.press('ArrowRight');p.wait_for_function("document.querySelector('.aj-current').textContent==='Chart'");assert not p.locator('[data-show=gpa]').is_checked();assert not p.locator('[data-show=identity]').is_checked();p.locator('[data-field=range]').select_option('custom');p.fill('[data-field=start]','2026-11-08');p.fill('[data-field=until]','2026-12-08');p.locator('[data-trend=total]').click();p.locator('[data-show=date]').uncheck();p.locator('[data-command=save]:enabled').wait_for();
 p.locator('[data-style=duo]').click();p.locator('[data-theme=champagne]').click();p.locator('[data-size=square]').click();p.locator('[data-command=save]:enabled').wait_for();p.screenshot(path=str(out/'chart-config.png'))
 for action,wh in [('save',(1080,1080)),('share',(1080,1080)),('story',(1080,1920))]:
  with p.expect_download() as di:p.click(f'[data-command={action}]')
  path=Path(di.value.path());raw=path.read_bytes();assert struct.unpack('>II',raw[16:24])==wh
  if action=='save':
   import base64
   cv=p.locator('.aj-slide[aria-current=true] canvas').evaluate('e=>e.toDataURL()');assert hashlib.sha256(base64.b64decode(cv.split(',')[1])).digest()==hashlib.sha256(raw).digest()
 assert p.locator('[data-size=square]').get_attribute('aria-pressed')=='true'
 p.evaluate("""()=>{window.fileShareCalled=false;Object.defineProperty(navigator,'canShare',{configurable:true,value:d=>d.files[0].type==='image/png'});Object.defineProperty(navigator,'share',{configurable:true,value:async(d)=>{window.fileShareCalled=d.files[0].name==='smartattend-chart.png';}});} """);p.click('[data-command=share]');assert p.evaluate('window.fileShareCalled')
 p.click('[data-command=close]');assert p.locator('[data-act=shareOpen]').evaluate('(e)=>document.activeElement===e');
 p.evaluate('navigator.serviceWorker.ready');p.wait_for_function('navigator.serviceWorker.controller != null');cx.set_offline(True);p.reload();p.click('[data-act=shareOpen]');p.locator('[data-command=save]:enabled').wait_for(); assert not errs,errs;cx.set_offline(False)
 p.click('[data-command=close]');assert p.locator('[data-act=tab]').count()>4
 for tab in ['today','calendar','timetable','tools','subjects']:p.locator(f'nav [data-act=tab][data-v={tab}]').click()
 p.locator('header [data-act=tab][data-v=settings]').click()
 p.locator('summary[data-v=backup]').click()
 with p.expect_download() as di:p.locator('[data-act=exportJson]').click()
 backup=json.loads(Path(di.value.path()).read_text()); assert backup['records'] and backup['target']==81
 with p.expect_download() as di:p.locator('[data-act=exportCsv]').click()
 assert len(Path(di.value.path()).read_text().splitlines())>2
 backup['target']=84;p.locator('#restore-file').set_input_files({'name':'synthetic-restore.json','mimeType':'application/json','buffer':json.dumps(backup).encode()});p.wait_for_function("JSON.parse(localStorage.getItem('smartattend.v1')).target===84")
 assert not errs,errs
 print('7 widths, close/focus, click/swipe-scroll/keyboard, template leads, Words, switch scope/privacy, date/range, style/palette/size, save/compare bytes, share file branch & fallback, dedicated Story, offline, unchanged app views, CSV and backup/restore passed',flush=True)
 h.shutdown()
