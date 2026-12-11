"""Exercise a player-approved service-worker update with a live saved descent."""
from argparse import ArgumentParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from socket import create_connection
from threading import Thread

from playwright.sync_api import sync_playwright

arguments=ArgumentParser(description=__doc__)
arguments.add_argument('current',type=Path)
arguments.add_argument('candidate',type=Path)
arguments.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
options=arguments.parse_args()
roots=[options.current.resolve(),options.candidate.resolve()]
for root in roots:
    if not (root/'sw.js').is_file():
        arguments.error(f'Build the static output at {root}.')

served=0

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(roots[served]),**kwargs)

    def log_message(self,*_):
        pass

    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()

def enter_first_room(page):
    page.evaluate("""() => {
      const el=document.querySelector('#move-rune-disc');
      const rect=el.getBoundingClientRect();
      el.dispatchEvent(new PointerEvent('pointerdown',{pointerId:19,isPrimary:true,pointerType:'touch',
        bubbles:true,cancelable:true,clientX:rect.right-5,clientY:rect.top+rect.height/2}));
    }""")
    page.wait_for_function("document.querySelector('canvas').dataset.floorRoom==='1,0'",timeout=7000)
    page.evaluate("""() => document.querySelector('#move-rune-disc').dispatchEvent(new PointerEvent('pointerup',{
      pointerId:19,isPrimary:true,pointerType:'touch',bubbles:true,cancelable:true
    }))""")

def snapshot(page):
    return page.evaluate("""async () => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot('first-descent'));
        return run?.current;
      }finally{db.close();}
    }""")

with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
    worker=Thread(target=server.serve_forever,daemon=True)
    worker.start()
    port=server.server_port
    try:
        with sync_playwright() as playwright:
            browser_type=getattr(playwright,options.engine)
            browser=browser_type.launch(headless=True,args=['--no-sandbox'] if options.engine=='chromium' else [])
            context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.goto(f'http://127.0.0.1:{port}/?seed=first-descent')
            page.locator('#guide-start-btn').click()
            page.wait_for_function('navigator.serviceWorker.controller')
            old_version=page.locator('.status-version').inner_text()
            enter_first_room(page)
            page.locator('#pause-btn').click()
            page.locator('#run-save-panel > summary').click()
            page.locator('#save-run-btn').click()
            page.wait_for_function("document.querySelector('[data-save-status]').textContent==='Run saved on this device.'")
            old_save=snapshot(page)
            assert old_save['room']=='1,0'

            served=1
            page.evaluate('''async () => {
              const registration=await navigator.serviceWorker.getRegistration();
              await registration.update();
            }''')
            page.wait_for_function("document.querySelector('#pwa-update').hidden===false")
            assert page.locator('.status-version').inner_text()==old_version
            assert snapshot(page)['attempt']==old_save['attempt']

            page.locator('#apply-update').click()
            page.wait_for_function("""oldVersion => {
              return document.querySelector('.status-version')?.textContent!==oldVersion
                &&document.querySelector('#gameplay-canvas')?.dataset?.floorRoom==='1,0';
            }""",arg=old_version)
            new_version=page.locator('.status-version').inner_text()
            page.wait_for_function('navigator.serviceWorker.controller')
            restored=snapshot(page)
            assert restored['attempt']==old_save['attempt'] and restored['seed']==old_save['seed']
            assert restored['generation']==old_save['generation']
            assert restored['health']==old_save['health']

            server.shutdown()
            server.server_close()
            worker.join()
            try:
                create_connection(('127.0.0.1',port),timeout=2).close()
            except OSError:
                pass
            else:
                raise AssertionError('The offline test server still accepts connections.')
            if options.engine=='chromium':
                context.set_offline(True)
                page.reload()
            else:
                page.goto(f'http://127.0.0.1:{port}/?seed=first-descent',wait_until='domcontentloaded')
            page.wait_for_function("document.querySelector('#gameplay-canvas')?.dataset?.floorRoom==='1,0'")
            assert page.locator('.status-version').inner_text()==new_version
            assert snapshot(page)['attempt']==old_save['attempt']
            assert not errors,errors
            browser.close()
            print(f'{options.engine}: approved update from {old_version} to {new_version} preserved the run and reloaded offline.',flush=True)
    finally:
        if worker.is_alive():
            server.shutdown()
