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
arguments.add_argument('--two-tabs',action='store_true')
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

def snapshot(page,seed):
    return page.evaluate("""async seed => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed));
        return run?.current;
      }finally{db.close();}
    }""",arg=seed)

def save_first_room(page,seed):
    enter_first_room(page)
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    page.wait_for_function("document.querySelector('[data-save-status]').textContent==='Run saved on this device.'")
    saved=snapshot(page,seed)
    assert saved['room']=='1,0'
    return saved

def approve_update(page,old_version):
    page.locator('#apply-update').click()
    page.wait_for_function("""oldVersion => {
        return document.querySelector('.status-version')?.textContent!==oldVersion
            &&document.querySelector('#gameplay-canvas')?.dataset?.floorRoom==='1,0';
    }""",arg=old_version)
    page.wait_for_function('navigator.serviceWorker.controller')
    return page.locator('.status-version').inner_text()

def check_restored(page,seed,original):
    restored=snapshot(page,seed)
    for key in ('attempt','seed','generation','health','room'):
        assert restored[key]==original[key],key

with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
    worker=Thread(target=server.serve_forever,daemon=True)
    worker.start()
    port=server.server_port
    base=f'http://127.0.0.1:{port}/'
    try:
        with sync_playwright() as playwright:
            browser_type=getattr(playwright,options.engine)
            browser=browser_type.launch(headless=True,args=['--no-sandbox'] if options.engine=='chromium' else [])
            context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            seed='first-descent'
            page.goto(f'{base}?seed={seed}')
            page.locator('#guide-start-btn').click()
            page.wait_for_function('navigator.serviceWorker.controller')
            old_version=page.locator('.status-version').inner_text()
            old_save=save_first_room(page,seed)
            tabs=[(page,seed,old_save)]
            if options.two_tabs:
                second_seed='ice-2'
                second=context.new_page()
                second.on('pageerror',lambda error:errors.append(str(error)))
                second.goto(f'{base}?seed={second_seed}')
                second.wait_for_function('navigator.serviceWorker.controller')
                assert second.locator('.status-version').inner_text()==old_version
                second_save=save_first_room(second,second_seed)
                second.evaluate("""navigator.serviceWorker.addEventListener('controllerchange',
                    ()=>document.documentElement.dataset.auditControllerChanged='true',{once:true})""")
                tabs.append((second,second_seed,second_save))

            served=1
            page.evaluate('''async () => {
              const registration=await navigator.serviceWorker.getRegistration();
              await registration.update();
            }''')
            for tab,tab_seed,tab_save in tabs:
                tab.wait_for_function("document.querySelector('#pwa-update').hidden===false")
                assert tab.locator('.status-version').inner_text()==old_version
                check_restored(tab,tab_seed,tab_save)

            new_version=approve_update(page,old_version)
            check_restored(page,seed,old_save)
            if options.two_tabs:
                second.wait_for_function("document.documentElement.dataset.auditControllerChanged==='true'")
                assert second.locator('.status-version').inner_text()==old_version
                check_restored(second,second_seed,second_save)
                print('The second run stayed open until its player approved the update.',flush=True)
                assert approve_update(second,old_version)==new_version
                check_restored(second,second_seed,second_save)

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
            for tab,tab_seed,tab_save in tabs:
                if options.engine=='chromium':
                    tab.reload()
                else:
                    tab.goto(f'{base}?seed={tab_seed}',wait_until='domcontentloaded')
                tab.wait_for_function("document.querySelector('#gameplay-canvas')?.dataset?.floorRoom==='1,0'")
                assert tab.locator('.status-version').inner_text()==new_version
                check_restored(tab,tab_seed,tab_save)
            assert not errors,errors
            browser.close()
            print(f'{options.engine}: approved update from {old_version} to {new_version} preserved {len(tabs)} saved run(s) and reloaded offline.',flush=True)
    finally:
        if worker.is_alive():
            server.shutdown()
