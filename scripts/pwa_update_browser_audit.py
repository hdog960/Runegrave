"""Exercise a player-approved service-worker update with a live saved descent."""
from argparse import ArgumentParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from re import search
from socket import create_connection
from threading import Thread

from playwright.sync_api import sync_playwright

arguments=ArgumentParser(description=__doc__)
arguments.add_argument('current',type=Path)
arguments.add_argument('candidate',type=Path)
arguments.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
arguments.add_argument('--two-tabs',action='store_true')
arguments.add_argument('--missed-update-notice',action='store_true',
                       help='Make the second tab miss the notification about the waiting worker.')
arguments.add_argument('--delayed-install-notice',action='store_true',
                       help='Deliver a late install event for the worker already controlling the first tab.')
arguments.add_argument('--resume-after-update',choices=['visibilitychange','pageshow'],
                       help='Return the second tab after it missed both worker notifications.')
arguments.add_argument('--frost-crossing',action='store_true',help='Resume a Frost Crossing guardian checkpoint and take the next stair offline.')
arguments.add_argument('--require-precached-modules',action='store_true',
                       help='Check that the waiting worker installed every compiled module before activation.')
arguments.add_argument('--cache-http-assets',action='store_true',
                       help='Serve application assets with the same ten-minute HTTP freshness as GitHub Pages.')
storage_options=arguments.add_mutually_exclusive_group()
storage_options.add_argument('--blocked-save',action='store_true',
                       help='Interrupt saving, export the active checkpoint, and restore it after updating.')
storage_options.add_argument('--closed-save',action='store_true',
                       help='Close the live connection before Update saves a changed checkpoint.')
options=arguments.parse_args()
miss_waiting_notice=options.missed_update_notice or bool(options.resume_after_update)
if miss_waiting_notice and not options.two_tabs:
    arguments.error('The missed-notice cases require --two-tabs.')
if (options.blocked_save or options.closed_save) and not options.frost_crossing:
    arguments.error('Interrupted saves use the cleared guardian fixture from --frost-crossing.')
roots=[options.current.resolve(),options.candidate.resolve()]
for root in roots:
    if not (root/'sw.js').is_file():
        arguments.error(f'Build the static output at {root}.')
candidate_worker=(roots[1]/'sw.js').read_text()
candidate_cache=search(r"const CACHE_NAME = '([^']+)'",candidate_worker)[1]

served=0

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(roots[served]),**kwargs)

    def log_message(self,*_):
        pass

    def end_headers(self):
        cacheable=options.cache_http_assets and self.path.partition('?')[0]!='/sw.js'
        self.send_header('Cache-Control','max-age=600' if cacheable else 'no-store')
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

def stage_frost_checkpoint(page,base,seed):
    page.goto(base+'__frost_update_probe__')
    return page.evaluate('''async seed => {
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {campaignEdges,campaignExitDoors}=await import('./js/run/routeGraph.js');
      const {placeFloorDoors}=await import('./js/run/floorDoors.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {makeChamberWorld,makeRootvaultWorld}=await import('./js/physics/world.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const branch='frost-crossing',character='eira';
      const floor=createFloorGraph(seed,2,undefined,FLOOR_GENERATION,branch);
      const guardian=floor.rooms[floor.boss];
      const [{direction}]=campaignExitDoors(guardian.doors,campaignEdges(floor.chapter,FLOOR_GENERATION,branch));
      const world=guardian.geometry?makeChamberWorld(guardian.geometry):makeRootvaultWorld(420,235);
      const [door]=placeFloorDoors(world,[direction]);
      const health=new MortalHearts(5);
      health.hurt(4,'update-audit');
      for(let tick=0;tick<30;tick++)health.step(1/30);
      const snapshot={
        attempt:'frost-update',seed,character,branch,generation:FLOOR_GENERATION,floorNumber:2,room:guardian.id,boss:guardian.boss,
        outcome:'running',actor:door.arrival,world:{x:world.width,y:world.height},health:health.exportSave(),
        inventory:{silver:7,heartsRestored:0,relics:['eir-thread']},supplies:{keys:2,bombs:1},loadout:{},
        revealed:[],hoardUnlocked:false,cleared:[[guardian.id,[]]],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0,
      };
      const db=await openRunDatabase();
      try{await writeRun(db,runSlot(seed,character),0,snapshot);}
      finally{db.close();}
      return {snapshot,direction};
    }''',arg=seed)

def snapshot(page,seed,character):
    return page.evaluate("""async ([seed,character]) => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed,character));
        return run?.current;
      }finally{db.close();}
    }""",arg=[seed,character])

def save_first_room(page,seed):
    page.wait_for_function("document.querySelector('canvas').dataset.floorRoom==='0,0'")
    guide=page.locator('#guide-start-btn')
    if guide.is_visible():
        guide.click()
    enter_first_room(page)
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    page.wait_for_function("document.querySelector('[data-save-status]').textContent==='Run saved on this device.'")
    saved=snapshot(page,seed,'wayfarer')
    assert saved['room']=='1,0'
    return saved

def approve_update(page,old_version):
    page.locator('#apply-update').click()
    page.wait_for_function("""oldVersion => {
        return document.querySelector('.status-version')?.textContent!==oldVersion
            &&document.querySelector('#gameplay-canvas')?.dataset?.floorRoom;
    }""",arg=old_version)
    page.wait_for_function('navigator.serviceWorker.controller')
    check_release_urls(page)
    return page.locator('.status-version').inner_text()

def check_release_urls(page):
    if 'function releaseShell(' not in candidate_worker:
        return
    builds=page.evaluate("""() => {
      const map=JSON.parse(document.querySelector('script[type="importmap"]').textContent);
      const module=document.querySelector('script[type="module"]').src;
      const css=document.querySelector('link[rel="stylesheet"]').href;
      return [module,css,...Object.values(map.imports)].map(url=>new URL(url).searchParams.get('build'));
    }""")
    assert len(builds)>2 and set(builds)=={candidate_cache},builds

def move_before_update(page):
    page.locator('#resume-btn').click()
    canvas=page.locator('#gameplay-canvas')
    starting_x=float(canvas.get_attribute('data-actor-x'))
    page.keyboard.down('a')
    try:
        page.wait_for_function("x=>+document.querySelector('canvas').dataset.actorX<x-2",arg=starting_x)
    finally:
        page.keyboard.up('a')
    page.locator('#pause-btn').click()
    return starting_x,float(canvas.get_attribute('data-actor-x'))

def back_up_after_interrupted_update(page,old_version):
    page.evaluate("""() => {
      const original=IDBDatabase.prototype.transaction;
      IDBDatabase.prototype.transaction=function(stores,mode,...args) {
        if(mode==='readwrite')throw new DOMException('Test write interruption','QuotaExceededError');
        return original.call(this,stores,mode,...args);
      };
    }""")
    panel=page.locator('#run-save-panel')
    panel.evaluate('panel=>panel.open=false')
    starting_x,_=move_before_update(page)
    page.locator('#apply-update').click()
    page.locator('#run-save-panel[open]').wait_for(state='visible')
    assert 'Export this run' in panel.locator('[data-save-status]').inner_text()
    assert page.locator('.status-version').inner_text()==old_version
    export=page.locator('#export-run-btn')
    assert export.evaluate('button=>button===document.activeElement')
    with page.expect_download() as download:
        export.click()
    backup=download.value.path().read_bytes()
    expected=json.loads(backup)['run']
    assert expected['actor']['x']<starting_x-2
    print('A blocked save opened Save and Backup and exported the advanced checkpoint.',flush=True)
    return backup,expected

def check_restored(page,original):
    character=original.get('character','wayfarer')
    page.wait_for_function('''([checkpoint,character])=>{
      const data=document.querySelector('#gameplay-canvas').dataset;
      const {seed,room,floorNumber,branch,inventory,health}=checkpoint;
      return data.floorSeed===seed&&data.floorRoom===room&&+data.floorNumber===floorNumber&&
        data.character===character&&+data.relicCount===inventory.relics.length&&+data.silver===inventory.silver&&
        +data.heartUnits===health.mortal.units&&+data.heartMax===health.mortal.maxUnits&&(!branch||data.chapter===branch);
    }''',arg=[original,character])
    restored=snapshot(page,original['seed'],character)
    for key in ('attempt','seed','generation','character','floorNumber','room','branch','health','inventory','supplies'):
        assert restored.get(key)==original.get(key),(key,restored.get(key),original.get(key))

def check_delayed_install_notice(page):
    page.wait_for_function("navigator.serviceWorker.controller?.state==='activated'")
    hidden=page.evaluate('''async () => {
      const {controller}=navigator.serviceWorker;
      const registration=await navigator.serviceWorker.getRegistration();
      // Replay the installed notification after the first worker has already claimed the page.
      const overrides=[
        [registration,'installing',controller],
        [registration,'waiting',controller],
        [controller,'state','installed'],
      ];
      const descriptors=overrides.map(([target,key])=>Object.getOwnPropertyDescriptor(target,key));
      try{
        for(const [target,key,value] of overrides)Object.defineProperty(target,key,{value,configurable:true});
        registration.dispatchEvent(new Event('updatefound'));
        controller.dispatchEvent(new Event('statechange'));
      }finally{
        overrides.forEach(([target,key],index)=>{
          if(descriptors[index])Object.defineProperty(target,key,descriptors[index]);
          else delete target[key];
        });
      }
      return document.querySelector('#pwa-update').hidden;
    }''')
    assert hidden,'A delayed install event announced the controlling worker as an update.'

def continue_frost_crossing(page,original,direction):
    key=f'Arrow{dict(north="Up",south="Down",west="Left",east="Right")[direction]}'
    page.keyboard.down(key)
    try:
        page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.chapter==='halls-of-hel'")
    finally:
        page.keyboard.up(key)
    assert page.evaluate('''async ([seed,attempt,character,generation])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const slot=runSlot(seed,character),deadline=performance.now()+3_000;
        while(performance.now()<deadline){
          const {run}=await readRun(db,slot);
          if(run?.current?.attempt===attempt&&run.current.floorNumber===3&&run.current.generation===generation&&
            run.current.branch==='frost-crossing')return true;
          await new Promise(resolve=>setTimeout(resolve,50));
        }
        return false;
      }finally{db.close();}
    }''',arg=[original['seed'],original['attempt'],original['character'],original['generation']])
    continued=snapshot(page,original['seed'],original['character'])
    for key in ('inventory','supplies'):
        assert continued[key]==original[key],key
    assert continued['health']['mortal']['units']==original['health']['mortal']['units']+2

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
            if options.closed_save:
                page.add_init_script("""(() => {
                  const open=IDBFactory.prototype.open;
                  IDBFactory.prototype.open=function(name,...args){
                    const request=open.call(this,name,...args);
                    if(name==='runegrave-progress')request.addEventListener('success',()=>{
                      window.auditGameDb??=request.result;
                    });
                    return request;
                  };
                })()""")
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            seed='first-descent'
            url=f'{base}?seed={seed}'
            if options.frost_crossing:
                frost=stage_frost_checkpoint(page,base,seed)
                url+='&character=eira'
                page.goto(url)
                old_save=frost['snapshot']
                check_restored(page,old_save)
                page.locator('#pause-btn').click()
            else:
                page.goto(url)
                old_save=save_first_room(page,seed)
            page.wait_for_function('navigator.serviceWorker.controller')
            old_version=page.locator('.status-version').inner_text()
            assert page.locator('#pwa-update').is_hidden(), 'The initial installation offered an update.'
            if options.delayed_install_notice:
                check_delayed_install_notice(page)
                print('A delayed install event stayed quiet after its worker claimed the page.',flush=True)
            tabs=[(page,url,old_save)]
            if options.two_tabs:
                second_seed='ice-2'
                second=context.new_page()
                second.on('pageerror',lambda error:errors.append(str(error)))
                if options.resume_after_update:
                    second.add_init_script("""(() => {
                      const container=ServiceWorkerContainer.prototype;
                      const listen=container.addEventListener;
                      container.addEventListener=function(type,...args) {
                        if(type==='controllerchange'&&!window.auditObserveController)return;
                        return listen.call(this,type,...args);
                      };
                    })()""")
                if miss_waiting_notice:
                    second.add_init_script("""(() => {
                      const prototype=ServiceWorkerRegistration.prototype;
                      const listen=prototype.addEventListener;
                      prototype.addEventListener=function(type,...args) {
                        if(type!=='updatefound')return listen.call(this,type,...args);
                      };
                    })()""")
                second_url=f'{base}?seed={second_seed}'
                second.goto(second_url)
                second.wait_for_function('navigator.serviceWorker.controller')
                assert second.locator('.status-version').inner_text()==old_version
                second_save=save_first_room(second,second_seed)
                if options.resume_after_update:
                    second.evaluate("""() => {
                      Object.defineProperty(document,'hidden',{configurable:true,value:true});
                      document.dispatchEvent(new Event('visibilitychange'));
                    }""")
                second.evaluate("""window.auditObserveController=true;
                    navigator.serviceWorker.addEventListener('controllerchange',
                    ()=>document.documentElement.dataset.auditControllerChanged='true',{once:true})""")
                tabs.append((second,second_url,second_save))

            served=1
            page.evaluate('''async () => {
              const registration=await navigator.serviceWorker.getRegistration();
              await registration.update();
            }''')
            for tab,_,tab_save in tabs:
                if miss_waiting_notice and tab==second:
                    assert tab.locator('#pwa-update').is_hidden(), 'Second tab received the waiting-worker notice.'
                else:
                    tab.locator('#pwa-update').wait_for(state='visible')
                assert tab.locator('.status-version').inner_text()==old_version
                check_restored(tab,tab_save)
            if options.cache_http_assets:
                for path in ('index.html','styles.css','js/main.js','js/core/version.js'):
                    cached_asset=page.evaluate("""async ([cacheName,path]) => {
                      const response=await caches.match(new URL(path,location.href),{cacheName});
                      return response?.text();
                    }""",arg=[candidate_cache,path])
                    assert cached_asset==(roots[1]/path).read_text(),f'The waiting worker cached stale or missing {path}.'
                print('The waiting worker cached the new release with the prior HTTP assets still fresh.',flush=True)

            if options.require_precached_modules:
                modules=sorted(path.relative_to(roots[1]).as_posix() for path in (roots[1]/'js').rglob('*.js'))
                assert modules,'The candidate has no compiled game modules.'
                missing=page.evaluate("""async ([cacheName,modules])=>{
                  const cache=await caches.open(cacheName);
                  const cached=new Set((await cache.keys()).map(request=>request.url));
                  return modules.filter(file=>!cached.has(new URL(file,location.href).href));
                }""",arg=[candidate_cache,modules])
                assert not missing,f'The waiting worker did not install {missing}.'
                print(f'The waiting worker installed all {len(modules)} compiled game modules before activation.',flush=True)

            interrupted=back_up_after_interrupted_update(page,old_version) if options.blocked_save else None
            expected_x=None
            if options.closed_save:
                page.evaluate('window.auditGameDb.close()')
                _,expected_x=move_before_update(page)
            new_version=approve_update(page,old_version)
            check_restored(page,old_save)
            if expected_x is not None:
                old_save=snapshot(page,old_save['seed'],old_save['character'])
                assert abs(old_save['actor']['x']-expected_x)<.01
                tabs[0]=(page,url,old_save)
                print('Update reconnected and saved the changed checkpoint before reloading.',flush=True)
            if interrupted:
                backup,expected=interrupted
                page.locator('#pause-btn').click()
                page.locator('#run-save-panel > summary').click()
                page.locator('#import-run-file').set_input_files(
                    {'name':'runegrave-save.json','mimeType':'application/json','buffer':backup})
                page.wait_for_function("document.querySelector('#run-save-panel [data-save-status]').textContent.startsWith('Run imported.')")
                old_save=expected
                tabs[0]=(page,url,old_save)
                check_restored(page,old_save)
                assert snapshot(page,old_save['seed'],old_save['character'])['actor']==old_save['actor']
                print('The backup restored the advanced checkpoint after updating with writes still blocked.',flush=True)
            if options.two_tabs:
                second.wait_for_function("document.documentElement.dataset.auditControllerChanged==='true'")
                assert second.locator('.status-version').inner_text()==old_version
                check_restored(second,second_save)
                if options.resume_after_update:
                    assert second.locator('#pwa-update').is_hidden()
                    second.evaluate("""event => {
                      Object.defineProperty(document,'hidden',{configurable:true,value:false});
                      if(event==='pageshow')window.dispatchEvent(new PageTransitionEvent(event,{persisted:true}));
                      else document.dispatchEvent(new Event(event));
                    }""",arg=options.resume_after_update)
                    second.locator('#pwa-update').wait_for(state='visible')
                    print('The returning tab found the update after missing both notifications.',flush=True)
                elif options.missed_update_notice:
                    assert second.locator('#pwa-update').is_visible(), 'Second tab was never offered the activated update.'
                    print('The second tab received the update offer after missing the waiting-worker notice.',flush=True)
                print('The second run stayed open until its player approved the update.',flush=True)
                assert approve_update(second,old_version)==new_version
                check_restored(second,second_save)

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
            for tab,_,_ in tabs:
                tab.close()
            for _,tab_url,tab_save in tabs:
                reopened=context.new_page()
                reopened.on('pageerror',lambda error:errors.append(str(error)))
                reopened.goto(tab_url,wait_until='domcontentloaded')
                check_restored(reopened,tab_save)
                assert reopened.locator('.status-version').inner_text()==new_version
                check_release_urls(reopened)
                if tab_save.get('branch')=='frost-crossing':
                    continue_frost_crossing(reopened,tab_save,frost['direction'])
                    print(f'{options.engine}: Eira kept her Frost Crossing checkpoint and took the stair to Helheim offline.',flush=True)
            assert not errors,errors
            browser.close()
            print(f'{options.engine}: approved update from {old_version} to {new_version} preserved {len(tabs)} saved run(s) and reloaded offline.',flush=True)
    finally:
        if worker.is_alive():
            server.shutdown()
