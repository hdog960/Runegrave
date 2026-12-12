"""Measure live headless-browser frames on the released game, with standard input."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from json import dumps
from pathlib import Path
from statistics import median, quantiles
from threading import Thread

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


INSTALL_PROBE = """() => {
  const schedule=window.requestAnimationFrame.bind(window);
  let marks;
  window.ownerFrames={
    start(){marks={frameTimes:[],workTimes:[]};},
    stop(){const captured=marks;marks=undefined;return captured;}
  };
  window.requestAnimationFrame=callback=>schedule(stamp=>{
    if(!marks){callback(stamp);return;}
    const measuring=marks,begin=performance.now();
    callback(stamp);
    measuring.frameTimes.push(stamp);
    measuring.workTimes.push(performance.now()-begin);
  });
}"""

PREPARE_LOAD = """async ([seed,heavy])=>{
  const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
  const {makeChamberWorld}=await import('./js/run/roomGeometry.js');
  const {placeFloorDoors}=await import('./js/run/floorDoors.js');
  const {MortalHearts}=await import('./js/health/mortalHearts.js');
  const {HostileEncounter}=await import('./js/enemies/encounters.js');
  const {encounterPlan}=await import('./js/run/firstSoul.js');
  const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
  const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
  const hasLoom=FLOOR_GENERATION>=46;
  const chapter=heavy?(hasLoom?'first-thread':'crown'):undefined,floorNumber=heavy?(hasLoom?10:7):1;
  const floor=createFloorGraph(seed,floorNumber,undefined,FLOOR_GENERATION,chapter);
  const room=heavy?floor.rooms[floor.boss]:floor.rooms[floor.rooms[floor.start].doors[floor.rooms[floor.start].forward]];
  const world=makeChamberWorld(room.geometry);
  const direction=Object.keys(room.doors)[0];
  const actor=placeFloorDoors(world,[direction])[0].arrival;
  const health=new MortalHearts(heavy?12:6);
  if(heavy)health.grantProtection('spirit',20);
  const fight=new HostileEncounter(world,heavy?'warden':'crypt',actor,room.encounter?
    encounterPlan(room.encounter,room.rank):undefined,direction,room.boss);
  const relics=heavy?['copper-skein','skald-drum','bright-skein',
    'threads-in-moth-silk','dwarven-ricochet','oath-fan','hunters-cord','gale-brooch','jormungandrs-scale',
    'amber-sleigh','shade-loop','rime-tether','glacial-conductor','hugin-lens','drum-of-collapsing-walls',
    'vow-knife','ash-anchor']:['wyrd-fang'];
  const record=parseRunSnapshot({attempt:seed,seed,branch:chapter,generation:FLOOR_GENERATION,floorNumber,room:room.id,
    boss:room.boss,outcome:'running',actor,world:{x:world.width,y:world.height},health:health.exportSave(),
    inventory:{silver:0,heartsRestored:0,relics},supplies:{keys:0,bombs:0},loadout:{},revealed:[],
    hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0,
    encounter:fight.exportSave()});
  if(!record)throw new Error('Invalid performance checkpoint');
  const db=await openRunDatabase();
  try{await writeRun(db,runSlot(seed),0,record);}finally{db.close();}
  return room.id;
}"""


def summarize(capture):
    frames = sorted(set(capture['frameTimes']))
    spacing = [second-first for first, second in zip(frames,frames[1:])]
    ms = capture['workTimes']
    assert len(spacing)>150, len(spacing)
    return {'frames':len(frames),'median_ms':round(median(spacing),2),
            'frame_p95_ms':round(quantiles(spacing,n=20)[18],2),
            'callback_p95_ms':round(quantiles(ms,n=20)[18],2),
            'frames_over_34ms':sum(sample>34 for sample in spacing)}


def sample_case(context, base, size, heavy, duration, pass_number):
    page=context.new_page()
    page.set_viewport_size({'width':size[0],'height':size[1]})
    errors=[]
    page.on('pageerror', lambda error:errors.append(str(error)))
    def observe(route):
        response=route.fetch()
        route.fulfill(response=response,body=response.text()+'''
          window.ownerCombat=()=>{
            const actor=stage.getActor();
            const fight=stage.getEncounter()?.snapshot;
            return {bolts:actor.boltCount,ticks:actor.physicsTick,actorX:actor.x,
              targets:fight?.enemies??[],projectiles:fight?.projectiles.length??0,dead:stage.getHealth().dead};
          };
        ''')
    page.route('**/js/main.js',observe)
    seed=f'owner-perf-{size[0]}-{int(heavy)}-{pass_number}'
    page.goto(base+'/__performance_fixture')
    room=page.evaluate(PREPARE_LOAD,[seed,heavy])
    page.goto(f'{base}/?seed={seed}')
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    page.wait_for_function("typeof window.ownerCombat==='function'&&window.ownerCombat().ticks>4")
    page.wait_for_timeout(300)
    start=page.evaluate('window.ownerCombat()')
    aim='j' if start['targets'][0]['x']>start['actorX'] else 'l'
    page.keyboard.down(aim)
    page.evaluate('window.ownerFrames.start()')
    peak_friendly=0
    peak_hostile=0
    for _ in range(duration*2):
        page.wait_for_timeout(500)
        state=page.evaluate('window.ownerCombat()')
        peak_friendly=max(peak_friendly,state['bolts'])
        peak_hostile=max(peak_hostile,state['projectiles'])
    capture=page.evaluate('window.ownerFrames.stop()')
    page.keyboard.up(aim)
    assert not errors,errors
    assert not state['dead'] and state['ticks']>start['ticks']+duration*85,(start,state)
    assert 0<peak_friendly<=48,peak_friendly
    if heavy:
        assert peak_friendly>=8 and peak_hostile>=2,(peak_friendly,peak_hostile)
    result=summarize(capture)
    page.locator('#pause-btn').click()
    page.evaluate('window.ownerFrames.start()')
    page.wait_for_timeout(450)
    resting=page.evaluate('window.ownerFrames.stop()')
    assert len(resting['frameTimes'])<=2,resting
    page.locator('#resume-btn').click()
    page.wait_for_function("tick=>window.ownerCombat().ticks>tick",arg=state['ticks'])
    page.close()
    return {'width':size[0],'height':size[1],'heavy':heavy,'peak_player_bolts':peak_friendly,
            'peak_hostile_bolts':peak_hostile,**result}


def main():
    args=ArgumentParser(description=__doc__)
    args.add_argument('--engine',choices=['chromium','webkit'],required=True)
    args.add_argument('--dist',type=Path,default=Path(__file__).resolve().parents[1]/'dist')
    args.add_argument('--dpr',type=float,default=2.5)
    options=args.parse_args()
    engine=options.engine
    dist=options.dist.resolve()
    within_budget=True
    with ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=dist)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as playwright:
            browser=getattr(playwright,engine).launch(headless=True,args=['--no-sandbox'] if engine=='chromium' else [])
            context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,
                reduced_motion='no-preference',service_workers='block',device_scale_factor=options.dpr)
            context.add_init_script(f'({INSTALL_PROBE})();')
            base=f'http://127.0.0.1:{server.server_port}'
            for index,size in enumerate(((844,390),(600,320))):
                for heavy in (False,True):
                    result=sample_case(context,base,size,heavy,8,index)
                    passed=result['frame_p95_ms']<36 and result['callback_p95_ms']<26
                    within_budget&=passed
                    print(dumps({**result,'within_budget':passed}),flush=True)
            browser.close()
    if not within_budget:
        raise SystemExit('One or more runs exceeded the frame budget.')


if __name__=='__main__':
    main()
