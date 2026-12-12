"""Play a seeded floor with normal stick and keyboard input.

The test-only observer reads the production stage state without changing it.
"""
from argparse import ArgumentParser
from datetime import datetime, timedelta, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from time import monotonic
from urllib.parse import urlencode

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
arguments = ArgumentParser(description=__doc__)
arguments.add_argument('--fractured-combat',choices=['skadi','brynja','hrafn','sigrun','ulf','nott','brokkr','mimir','lokk','asta','fen','ivar','dagr','runa','hroth'],help='Exercise a Fractured hero’s kit through combat controls.')
arguments.add_argument('--fractured-reward',action='store_true',help='Exercise the two earned Fractured starter rewards with prepared completed checkpoints.')
arguments.add_argument('--fractured-hero',choices=['wayfarer','eira'],help='Earn and exercise a Fractured hero through ordinary controls.')
arguments.add_argument('--require-forsaken-hoard',action='store_true',help='Earn the harder Hoard, exercise both Wyrd donations, and save both modes.')
arguments.add_argument('--require-hoard-trials',action='store_true',help='Fight the Hoard Trials, shop, and clear the High Toll.')
arguments.add_argument('--engine', choices=['chromium', 'webkit'], default='chromium')
arguments.add_argument('--seed', default='first-descent')
arguments.add_argument('--challenge')
arguments.add_argument('--realm')
arguments.add_argument('--require-elemental',action='store_true')
arguments.add_argument('--require-projectile',action='store_true')
arguments.add_argument('--require-forms',action='store_true')
arguments.add_argument('--require-treasure',action='store_true')
arguments.add_argument('--require-special',action='store_true')
arguments.add_argument('--require-route',action='store_true')
arguments.add_argument('--require-hel-surety',choices=['silver-surety','mortal-surety'],help='Earn a Helheim revival pact and exercise it through lethal combat.')
arguments.add_argument('--require-jotun-gate',action='store_true',help='Survive rockfall and open the Cairn Gate across a reload.')
arguments.add_argument('--require-muspel-heat',action='store_true',help='Stand in a Muspelheim vent, reload while hot and verify a scald.')
arguments.add_argument('--require-advanced-health',action='store_true',help='Exercise Golden and Rot loss, Eternal conversion, and the Feather’s one-use revival through real controls.')
arguments.add_argument('--require-last-forms',action='store_true',help='Use new forms together and exercise a new rune and chest reward.')
arguments.add_argument('--require-final-trial',choices=['anvil-quittance','weirkeeper','sealed-kindling'],help='Exercise a locked curated trial through its trophy.')
arguments.add_argument('--require-final-enemies',action='store_true',help='Exercise the watchful counter, sweeping volley, warning cue and bounty.')
arguments.add_argument('--require-last-relics',action='store_true',help='Verify bursting Soulbolts and the recorded difference between unwounded and wounded clears.')
arguments.add_argument('--require-forged-relics',action='store_true',help='Fight alongside the Rime Moth and find, use, and save Boreal Pack.')
arguments.add_argument('--require-talisman',action='store_true',help='Find and exercise Ash Signet, save it and view its Codex record.')
arguments.add_argument('--require-unwritten-forms',action='store_true',help='Exercise Thorncrown, Ironchorus and Dawnward through game input.')
arguments.add_argument('--require-broken-fates-forms',action='store_true',help='Exercise the Ferryman, Oathkeeper and Stormstride through game input.')
arguments.add_argument('--require-deep-forms',action='store_true',help='Exercise three new forms from a prepared campaign checkpoint.')
arguments.add_argument('--optional-guardian',help='Find, clear, and leave the specified optional Rootvault guardian.')
arguments.add_argument('--require-elite-hunt',action='store_true',help='Restore a two-charge warning and clear the new optional guardian.')
arguments.add_argument('--deep-guardian',help='Clear the specified Rootvault or side-realm guardian and save progress.')
arguments.add_argument('--require-reality',action='store_true',help='Recast, reflect, and rewrite a battle in a real seeded descent.')
arguments.add_argument('--require-oath-heart',action='store_true',help='Trade for Oath Hearts, set off retaliation, and restore the spent protection.')
arguments.add_argument('--require-hero-trial',choices=['hearth-shift','counterwatch','still-winter','last-breath','bell-and-thunder','sunfall-gambit'],help='Earn entry to a character trial and win it with its assigned hero.')
arguments.add_argument('--require-standard-hero',choices=['lokk','asta','fen','ivar','dagr','runa','hroth'],help='Earn a newly added standard hero and exercise the starting ability.')
arguments.add_argument('--require-serpent',choices=['wayfarer','eira'],help='Earn and finish the Serpent’s Coil as the chosen hero.')
arguments.add_argument('--require-celestial',action='store_true',help='Complete the two Asgard sanctuary quests before their story ending.')
arguments.add_argument('--require-fatebound',action='store_true',help='Unlock Fatebound, restore its own checkpoint, and clear Hel Unveiled.')
arguments.add_argument('--require-loom-backup',action='store_true',help='Export a phase-four Loom checkpoint and import it on a separate profile.')
arguments.add_argument('--require-loom',action='store_true',help='Traverse the Loom and unlock the seventh ending.')
arguments.add_argument('--require-first-thread',action='store_true',help='Find the three hidden objects and clear their route.')
arguments.add_argument('--require-crown',action='store_true',help='Take the Crown gate and complete all three reversed chapters.')
arguments.add_argument('--require-asgard',action='store_true',help='Earn the Helheim ending, then clear both Asgard chapters.')
arguments.add_argument('--require-lower-ferry',action='store_true',help='Earn the Helheim ending, then take the Lower Ferry.')
arguments.add_argument('--require-patron',choices=['divine','jotunn'],help='Swear and fulfill a patron promise in a fresh campaign.')
arguments.add_argument('--require-altar',choices=['portal','silver'],help='Pay all three sacrifice costs in a fresh campaign.')
arguments.add_argument('--require-artifacts',action='store_true',help='Assemble the artifacts and open the Gjöll Archive from a fresh profile.')
arguments.add_argument('--require-gauntlet',action='store_true',help='Earn entry to the Einherjar Gauntlet and clear it from a fresh profile.')
arguments.add_argument('--require-rare',choices=['wyrd','reversal','crawlspace','veiled-trader','cistern','taxed-cache'],help='Discover and complete a seeded rare chamber.')
arguments.add_argument('--require-new-hero',choices=['nott','brokkr','mimir'],help='Earn the hero and prove the starting power or tempering service.')
arguments.add_argument('--require-runic-form',action='store_true',help='Assemble and reload Brokkr’s Runic Construct after earning his unlock.')
arguments.add_argument('--require-roster',action='store_true')
arguments.add_argument('--campaign-hero',choices=['wayfarer','eira','skadi','brynja','hrafn','sigrun','ulf','nott','brokkr','mimir','lokk','asta','fen','ivar','dagr','runa','hroth'],
                       help='Complete a new three-floor campaign with this earned hero in a prepared profile.')
arguments.add_argument('--capture-dir',type=Path)
options=arguments.parse_args()
if options.challenge and options.realm:
    arguments.error('Choose a challenge or a realm.')
if options.require_route and options.realm!='niflheim':
    arguments.error('--require-route needs --realm niflheim.')
if options.require_hel_surety and (options.realm or options.challenge):
    arguments.error('--require-hel-surety needs a fresh campaign.')
if options.require_jotun_gate and options.realm!='jotunheim':
    arguments.error('--require-jotun-gate needs --realm jotunheim.')
if options.require_muspel_heat and options.realm!='muspelheim':
    arguments.error('--require-muspel-heat needs --realm muspelheim.')
if options.require_reality and (options.realm or options.challenge):
    arguments.error('--require-reality needs a seeded campaign.')
if options.require_oath_heart and (options.realm or options.challenge):
    arguments.error('--require-oath-heart needs a seeded campaign.')
if options.require_hero_trial and (options.realm or options.challenge):
    arguments.error('--require-hero-trial uses its own course and character.')
if options.require_standard_hero and (options.realm or options.challenge):
    arguments.error('--require-standard-hero runs its own unlock course.')
if options.require_serpent and (options.realm or options.challenge):
    arguments.error('--require-serpent needs a fresh campaign and side descent.')
if options.require_celestial and (options.realm or options.challenge):
    arguments.error('--require-celestial needs a fresh campaign.')
if options.require_asgard and (options.realm or options.challenge):
    arguments.error('--require-asgard needs the main campaign.')
if options.require_lower_ferry and (options.realm or options.challenge or options.require_asgard):
    arguments.error('--require-lower-ferry needs the main campaign.')
if options.require_patron and (options.realm or options.challenge or options.require_asgard or options.require_lower_ferry):
    arguments.error('--require-patron needs the main campaign.')
if options.require_altar and (options.realm or options.challenge or options.require_asgard or options.require_lower_ferry or options.require_patron):
    arguments.error('--require-altar needs a fresh main campaign.')
if options.require_artifacts and (options.realm or options.challenge or options.require_asgard or options.require_lower_ferry or options.require_patron or options.require_altar):
    arguments.error('--require-artifacts needs a fresh main campaign.')
if options.require_gauntlet and (options.realm or options.challenge or options.require_asgard or options.require_lower_ferry or options.require_patron or options.require_altar or options.require_artifacts):
    arguments.error('--require-gauntlet runs the Ember Watch and Einherjar sequence.')
if options.require_rare and (options.realm or options.challenge or options.require_asgard or options.require_lower_ferry or options.require_patron or options.require_altar or options.require_artifacts or options.require_gauntlet):
    arguments.error('--require-rare needs the main campaign.')
if options.require_new_hero and (options.realm or options.challenge or options.require_asgard or options.require_lower_ferry or options.require_patron or options.require_altar or options.require_artifacts or options.require_gauntlet or options.require_rare):
    arguments.error('--require-new-hero runs the prerequisite for that hero.')
if options.require_runic_form and options.require_new_hero!='brokkr':
    arguments.error('--require-runic-form needs --require-new-hero brokkr.')
SEED=options.seed
elemental_seen=set()
projectile_seen=set()
wake_seen=False
frost_seen=False
machine_seen=False
root_snare_seen=False


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def wait_for_saved_state(page, description, read_and_check, arg):
    # Await each IndexedDB read. Playwright treats an async predicate's Promise as truthy when polling.
    deadline=monotonic()+6
    while monotonic()<deadline:
        if page.evaluate(read_and_check,arg):
            return
        page.wait_for_timeout(50)
    raise AssertionError(f'Timed out waiting for {description} in IndexedDB.')


def state(page):
    return page.evaluate('''() => {
      const result = window.__floorAudit();
      const d = document.querySelector('#gameplay-canvas').dataset;
      return {...result, id:d.floorRoom, mode:d.room, floorNumber:+d.floorNumber, character:d.character, gridHeight:result.roomHeight, gridWidth:+d.roomWidth, geometry:d.geometry,
              phase:d.roomPhase, chapter:d.chapter, realm:d.realm, midgardSite:d.midgardSite, alternateGates:d.alternateGates.split(',').filter(Boolean),
              bombState:d.bombState, hoardUnlocked:d.hoardUnlocked, secretRevealed:+d.secretRevealed,
              hazardHits:+d.hazardHits,heat:Number(d.heat??0),revivalPact:d.revivalPact,spectralSeconds:+d.spectralSeconds,serpentCurrent:+d.serpentCurrent,ready:document.documentElement.dataset.doorReady==='true'};
    }''')


def step(page, move=None, aim=None, ms=120):
    page.evaluate('''([move, aim]) => {
      for (const [index, [selector, vector]] of [['#move-rune-disc',move],['#aim-rune-disc',aim]].entries()) {
        const pad = document.querySelector(selector), rect=pad.getBoundingClientRect();
        const held = pad.dataset.held==='true';
        if (!vector&&!held) continue;
        const [x,y] = vector||[0,0], mag=Math.hypot(x,y)||1;
        const span=Math.min(rect.width,rect.height)*.56;
        const type=vector?(held?'pointermove':'pointerdown'):'pointerup';
        pad.dispatchEvent(new PointerEvent(type, {bubbles:true,cancelable:true,pointerId:61+index,
           pointerType:'touch',isPrimary:index===0,clientX:rect.left+rect.width/2+x/mag*span,
           clientY:rect.top+rect.height/2+y/mag*span}));
      }
    }''', [move, aim])
    page.clock.run_for(ms)


def navigate(page, target, purpose, direction=None):
    before = state(page)
    for _ in range(100):
        current = state(page)
        if current['id'] != before['id'] or current['mode']=='complete':
            assert purpose=='door', (before, current)
            break
        if direction:
            target=page.evaluate('''([state,direction])=>
              window.floorTools.roomDoors(state).find(door=>door.direction===direction).point''',[current,direction])
        if page.locator('#relic-reveal-continue').is_visible():
            page.locator('#relic-reveal-continue').click()
        if purpose in ('near','prop','offer','cross') and ((current['x']-target['x'])**2+(current['y']-target['y'])**2)**.5 < (30 if purpose=='prop' else 12 if purpose=='offer' else 3 if purpose=='cross' else 20):
            break
        if purpose=='drop' and not any(drop['id']==target['id'] and not drop['collected'] for drop in current['drops']):
            break
        vector = page.evaluate('''([actor,target]) => {
          const {walkableRoute,isPositionFree,physicalWorld,roomDoors} = window.floorTools;
          const base=physicalWorld(actor);
          const avoid=actor.ready?roomDoors(actor).flatMap(({point,direction})=>
            Math.hypot(point.x-target.x,point.y-target.y)>4&&Math.hypot(point.x-actor.x,point.y-actor.y)>15?
              [{kind:'circle',id:direction,x:point.x,y:point.y,radius:5}]:[]):[];
          const world=avoid.length?{...base,solids:[...base.solids,...avoid]}:base;
          const roomy=walkableRoute(world,actor,target,11);
          const route=roomy.length?roomy:walkableRoute(world,actor,target);
          const candidates = [target,...route.slice(0,9).reverse()];
          for (const candidate of candidates) {
            const dx = candidate.x-actor.x, dy=candidate.y-actor.y, length=Math.hypot(dx,dy);
            if(length<.12)continue;
            const slices=Math.ceil(length/2.4);
            let clear=true;
            for(let i=1;i<=slices&&clear;i++)
              clear=isPositionFree(world,{x:actor.x+dx*i/slices,y:actor.y+dy*i/slices});
            if(clear)return [dx,dy,Math.min(length,12)];
          }
          const wider = [[6,0],[-6,0],[0,6],[0,-6]].find(([dx,dy])=>
            [1,2,3].every(step=>isPositionFree(world,{x:actor.x+dx*step/3,y:actor.y+dy*step/3})) &&
            isPositionFree(world,{x:actor.x+dx,y:actor.y+dy},11));
          return wider?[...wider,5]:null;
        }''',[current,target])
        assert vector, (purpose, target, current)
        step(page,vector[:2],ms=max(17,int(vector[2]/104*1000)))
    else:
        raise AssertionError((purpose,target,state(page)))
    step(page,ms=17)


def fight(page,stop_wave=None,stop_when=None):
    global wake_seen,frost_seen,machine_seen,root_snare_seen
    thunder_used = False
    entered = state(page)
    for _ in range(180):
        current = state(page)
        assert entered['id']==current['id'], ('Left a combat chamber during the fight', entered['id'], current['id'])
        assert not current['health']['dead'], current
        for enemy in current['encounter']['enemies']:
            elemental_seen.update((enemy.get('elements') or {}).get('effects',{}).keys())
        projectile_seen.update(current.get('projectileBehaviors',[]))
        wake_seen=wake_seen or current.get('wakeSpots',0)>0
        frost_seen=frost_seen or current.get('frost',0)>0
        machine_seen=machine_seen or (current['realm']=='svartalfheim' and current['hazardHits']>0)
        root_snare_seen=root_snare_seen or current.get('rooted',0)>0
        if (current['phase']=='gate' or stop_wave and current['encounter']['wave']>=stop_wave
                or stop_when and stop_when(current)):
            step(page,ms=17)
            return thunder_used
        active=current['loadout'].get('active')
        if active and active['id']=='thunder-stone' and active['charge']==3:
            can_pulse=page.evaluate('''current => {
              const {baseWorld,withinRuneBlast}=window.floorTools;
              const world=baseWorld(current);
              return current.encounter.enemies.some(e=>e.alive && e.state!=='hidden' && withinRuneBlast(world,current,e,110));
            }''',current)
            if can_pulse:
                page.keyboard.press('q')
                assert state(page)['loadout']['active']['charge']==0
                thunder_used=True
                continue
        vector = page.evaluate('''(current) => {
          const {baseWorld, physicalWorld, isPositionFree, walkableRoute, roomDoors} = window.floorTools;
          const {x,y,gridHeight,encounter}=current;
          const world=physicalWorld(current);
          // Flight changes movement clearance. Soulbolts still collide with cover.
          const shotWorld=baseWorld(current);
          const exits=roomDoors(current);
          const enemies=encounter.enemies.filter(e=>e.alive).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
          const clear=(dx,dy,span,radius,collision=world)=>{
            const slices=Math.max(1,Math.ceil(span/3));
            for(let i=1;i<=slices;i++){
              const q=i/slices;
              if(!isPositionFree(collision,{x:x+dx*span*q,y:y+dy*span*q},radius))return false;
            }
            return true;
          };
          const visible=enemies.find(e=>{
            const len=Math.hypot(e.x-x,e.y-y);
            return len<270&&clear((e.x-x)/len,(e.y-y)/len,len*.97,3,shotWorld);
          });
          const e=visible||enemies[0];
          if(!e)return [null,null];
          const dx=e.x-x,dy=e.y-y,len=Math.hypot(dx,dy);
          const direction=[dx/len,dy/len];
          if(!visible){
            const route=walkableRoute(shotWorld,current,e);
            const next=route.slice(1,8).reverse().find(p=>{
              const dx=p.x-x,dy=p.y-y,span=Math.hypot(dx,dy);
              return span>3&&clear(dx/span,dy/span,Math.min(span,12),10);
            });
            if(next)return [[next.x-x,next.y-y],direction];
          }
          const choices=[[0,0],[1,0],[-1,0],[0,-1],[0,1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]];
          const score=([a,b])=>{
            if(!clear(a,b,16,10))return -Infinity;
            const px=x+a*18,py=y+b*18;
            const spacing=Math.min(...enemies.map(e=>Math.hypot(e.x-px,e.y-py)));
            const dodge=Math.min(100,...encounter.projectiles.map(bolt=>{
              const bx=bolt.x+bolt.dx*bolt.speed*.16,by=bolt.y+bolt.dy*bolt.speed*.16;
              return Math.hypot(bx-px,by-py);
            }));
            const targetDistance=Math.hypot(e.x-px,e.y-py);
            const exitDistance=Math.min(...exits.map(({point})=>Math.hypot(point.x-px,point.y-py)));
            return Math.min(75,spacing)*1.45+Math.min(45,dodge)*2-Math.abs(targetDistance-88)*.45
              -Math.max(0,26-exitDistance)*7
              +(!visible&&targetDistance<len?10:0)-Math.abs(py-gridHeight*.63)*.18;
          };
          choices.sort((a,b)=>score(b)-score(a));
          const [mx,my]=choices[0];
          return [mx||my?[mx,my]:null,direction];
        }''',current)
        step(page,*vector,ms=120)
    raise AssertionError(('Combat did not finish',state(page)))


def loot(page, kind):
    current = state(page)
    useful=page.evaluate('''([kind,state]) => {
      const {MortalHearts}=window.floorTools;
      if(!['heart','balm','spirit','cursed','bone'].includes(kind))return true;
      const health=new MortalHearts();
      health.restore({mortal:state.health,protection:state.protection});
      if(kind==='heart')return health.canHeal;
      if(kind==='balm')return health.canHeal||health.grantProtection('spirit',1)>0;
      return health.grantProtection(kind,1)>0;
    }''',[kind,current])
    if not useful:
        return
    for drop in current['drops']:
        if not drop['collected'] and drop['kind']==kind and not drop.get('offer'):
            navigate(page,drop,'drop')
    if page.locator('#relic-reveal-continue').is_visible():
        page.locator('#relic-reveal-continue').click()


def door(page, direction, purpose='door'):
    current=state(page)
    destination = page.evaluate('''([state,direction]) => ({
      point:window.floorTools.roomDoors(state).find(door=>door.direction===direction)?.point,
      room:window.floorTools.rooms(state)[state.id].doors[direction]
    })
    ''',[current,direction])
    assert destination.get('point'), ('Could not find a door', direction, current)
    navigate(page,destination['point'],purpose,direction=direction)
    if purpose=='door' and destination.get('room'):
        assert state(page)['id']==destination['room'], ('Entered the wrong doorway',destination,state(page))


def claim_offer(page, expected):
    before=state(page)
    offer=next((drop for drop in before['drops'] if not drop['collected'] and drop.get('offer',{}).get('source')==expected),None)
    assert offer, ('Missing venue stock',expected,before)
    price=page.evaluate('''([state,offer]) => {
      const {rooms,shopPrice}=window.floorTools;
      return offer.source==='shop'?shopPrice(offer.price,rooms(state)[state.id].shopAdjustment,state.donated):offer.price;
    }''',[before,offer['offer']])
    navigate(page,offer,'offer')
    before=state(page)
    assert offer['relic']['id'] not in before['inventory']['relics']
    assert before['inventory']['silver']>=price
    page.locator('#use-supply-btn').click()
    after=state(page)
    assert offer['relic']['id'] in after['inventory']['relics']
    bonus=sum(hook['amount'] for hook in offer['relic']['hooks'] if hook['event']=='acquire' and hook['effect']=='bonus-silver')
    assert after['inventory']['silver']==before['inventory']['silver']-price+bonus
    assert next(drop for drop in after['drops'] if drop['id']==offer['id'])['collected']
    page.locator('#relic-reveal-continue').click()
    return offer['relic']['id']


def use_station(page, action):
    before=state(page)
    station=next(drop for drop in before['drops'] if not drop['collected'] and drop.get('station',{}).get('action')==action)
    navigate(page,station,'offer')
    before=state(page)
    page.locator('#use-supply-btn').click()
    return before,state(page)


def use_drop(page, drop):
    navigate(page,drop,'offer')
    page.keyboard.press('e')
    return state(page)


def named_drop(page, field, value):
    return next(drop for drop in state(page)['drops'] if not drop['collected'] and drop.get(field)==value)


def equip_consumable(page, identity):
    gear=next(drop for drop in state(page)['drops'] if not drop['collected'] and drop.get('equipment',{}).get('id')==identity)
    after=use_drop(page,gear)
    assert after['loadout']['consumable']['id']==identity


def install_floor_tools(page, seed, scenario, branch=None, difficulty=None, generation=None):
    page.evaluate('''async ([seed,scenario,branch,difficulty,savedGeneration]) => {
          const [graph,doors,world,encounters,wayfinding,geometry,bombs,props,health,economy,forms,routes,campaign,lava,rockfall,hel]=await Promise.all([
            './js/run/floorGraph.js','./js/run/floorDoors.js','./js/physics/world.js',
            './js/enemies/encounters.js','./js/run/wayfinding.js','./js/run/roomGeometry.js','./js/combat/runeBomb.js',
            './js/run/chamberProps.js','./js/health/mortalHearts.js','./js/run/economy.js','./js/run/transformations.js',
            './js/run/routeGraph.js','./js/run/campaign.js','./js/health/muspelHeat.js','./js/health/jotunHazards.js','./js/health/helHazards.js'
          ].map(path=>import(path)));
          const generation=savedGeneration??graph.FLOOR_GENERATION;
          const steps=scenario?[]:routes.campaignPath(generation,branch||undefined);
          const floors=scenario?[undefined,graph.createFloorGraph(seed,1,scenario,generation)]:
            [undefined,...steps.map((step,index)=>graph.createFloorGraph(seed,index+1,undefined,generation,step.branch,difficulty||undefined))];
          const placedDoors=new Map();
          window.floorTools={...graph,...doors,...world,...encounters,...wayfinding,...geometry,...bombs,...health,...economy,...forms,...lava,...rockfall,...hel,
            rooms(state){return floors[state.floorNumber].rooms;},
            campaignExits(state){
              const floor=floors[state.floorNumber],room=floor.rooms[state.id];
              const branch=steps[state.floorNumber-1]?.branch;
              return routes.campaignExitDoors(room.doors,routes.campaignEdges(floor.chapter,generation,branch),
                Boolean(campaign.campaignEndingIn(floor.chapter,generation,branch)));
            },
            roomDoors(state){
              const key=[state.floorNumber,state.id,state.gridWidth,state.gridHeight,...state.alternateGates].join('|');
              if(placedDoors.has(key))return placedDoors.get(key);
              const floor=floors[state.floorNumber], room=floor.rooms[state.id];
              const currentBranch=steps[state.floorNumber-1]?.branch;
              const edges=floor.chapter?routes.campaignEdges(floor.chapter,generation,currentBranch):[];
              const ending=campaign.campaignEndingIn(floor.chapter,generation,currentBranch);
              const exits=room.kind==='boss'?routes.campaignExitDoors(room.doors,edges,Boolean(ending)):[];
              const directions=wayfinding.EXIT_DIRECTIONS.filter(d=>room.doors[d]||exits.some(door=>door.direction===d));
              const base=room.geometry?geometry.makeChamberWorld(room.geometry):world.makeRootvaultWorld(state.gridWidth,state.gridHeight);
              const placed=doors.placeFloorDoors(base,directions)
                .filter(({direction})=>room.doors[direction]||exits.some(door=>door.direction===direction&&
                  (!door.edge?.branch||state.alternateGates.includes(direction))));
              placedDoors.set(key,placed);
              return placed;
            },
            baseWorld(state){
              const base=state.geometry?geometry.makeChamberWorld(state.geometry):world.makeRootvaultWorld(state.gridWidth,state.gridHeight);
              return state.prop?props.worldWithProp(base,state.prop):base;
            },
            physicalWorld(state){
              const base=window.floorTools.baseWorld(state);
              return state.transformations?.includes('valkyrie')?forms.airborneWorld(base):base;
            }};
        }''',[seed,scenario,branch,difficulty,generation])

def clear_campaign_chapter(page,chapter,realm,rewards=None,on_clear=None):
    landing=state(page)
    assert landing['chapter']==chapter and landing['realm']==realm
    assert bool(landing['midgardSite'])==(realm=='midgard')
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',landing)
    door(page,rooms[landing['id']]['forward'])
    for depth in range(1,9):
        room=rooms[state(page)['id']]
        assert room['depth']==depth
        fight(page)
        for kind in ('relic','silver','heart','key','bomb','spirit','cursed','bone','balm'):
            loot(page,kind)
        if on_clear:
            on_clear(room,rooms)
        if rewards is not None:
            for direction,target in room['doors'].items():
                venue=rooms[target]
                if venue['kind']=='shrine' and 'shrine' not in rewards:
                    assert venue['offerPool'] in ('asgard-shrine','nastrond-covenant')
                    door(page,direction)
                    rewards['shrine']=claim_offer(page,venue['relicSource'])
                elif venue['kind']=='treasure' and 'hoard' not in rewards:
                    assert set(venue['relic']['pools'])&{'asgard-hoard','asgard-throne-hoard','nastrond-hoard'}
                    door(page,direction,'near')
                    assert state(page)['supplies']['keys']>0
                    page.keyboard.press('e')
                    door(page,direction)
                    loot(page,'relic')
                    rewards['hoard']=venue['relic']['id']
                    assert rewards['hoard'] in state(page)['inventory']['relics']
                else:
                    continue
                door(page,next(iter(venue['doors'])))
        door(page,room['forward'])
    guardian=rooms[state(page)['id']]
    assert guardian['kind']=='boss'
    fight(page)
    return guardian


def check_muspel_heat(page,seed):
    current=state(page)
    vent=page.evaluate('''state=>{
      const tools=window.floorTools;
      const doors=tools.roomDoors(state);
      const world=tools.makeChamberWorld(state.geometry);
      return tools.placeLavaVents(world,[doors.find(door=>door.direction==='west').arrival,
        ...doors.flatMap(door=>[door.arrival,door.point])],false)[0];
    }''',current)
    assert page.locator('[data-muspel-heat]').is_visible()
    navigate(page,vent,'cross')
    for _ in range(92):
        if 10<state(page)['heat']<68:
            break
        step(page,ms=49)
    else:
        raise AssertionError(('The vent did not heat the hero',state(page)))
    page.locator('#pause-btn').click()
    heat=state(page)['heat']
    step(page,ms=350)
    assert state(page)['heat']==heat
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    page.wait_for_function("document.querySelector('[data-save-status]').textContent==='Run saved on this device.'",polling=100)
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=current['id'])
    install_floor_tools(page,seed,'muspelheim')
    assert abs(state(page)['heat']-heat)<=1
    before=state(page)['hazardHits']
    for _ in range(153):
        step(page,ms=49)
        if state(page)['hazardHits']>before:
            break
    else:
        raise AssertionError(('Continued exposure did not scald',state(page)))
    assert state(page)['health']['source'].startswith('lava-vent:')
    print('Lava raised the HUD heat, paused and restored its value, and scalded the hero on continued exposure.',flush=True)


def check_jotun_rockfall(page):
    current=state(page)
    circle=page.evaluate('''state=>{
      const tools=window.floorTools,doors=tools.roomDoors(state);
      const world=tools.makeChamberWorld(state.geometry);
      return tools.placeRockfalls(world,[doors.find(door=>door.direction==='west').arrival,
        ...doors.flatMap(door=>[door.arrival,door.point])],false)[0];
    }''',current)
    navigate(page,circle,'cross')
    for _ in range(76):
        current=state(page)
        if current['hazardHits'] and current['health']['source'].startswith('jotun-rockfall:'):
            print('Took a live rockfall strike from a marked circle.',flush=True)
            return
        step(page,ms=49)
    raise AssertionError(('No rockfall strike landed',state(page)))


def check_cairn_gate(page,venue,seed):
    order=venue['cairnLevers']
    def used(current):
        return {drop['station']['action'] for drop in current['drops'] if drop.get('station') and drop['collected']}
    assert 'MASON’S MARK' in page.locator('html').get_attribute('data-room-phase')
    _,out_of_order=use_station(page,order[1])
    assert not used(out_of_order)
    _,after=use_station(page,order[0])
    assert used(after)=={order[0]}
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    page.wait_for_function("document.querySelector('[data-save-status]').textContent==='Run saved on this device.'",polling=100)
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=venue['id'])
    install_floor_tools(page,seed,'jotunheim')
    assert used(state(page))=={order[0]}
    for lever in order[1:]:
        _,after=use_station(page,lever)
    assert used(after)==set(order)
    assert after['inventory']['relics'].count('cairn-counterweight')==1
    if page.locator('#relic-reveal-continue').is_visible():
        page.locator('#relic-reveal-continue').click()
    print('Lifted the Cairn Gate by its marked chains and kept the first pull across reload.',flush=True)


def play_hel_surety(page,seed,choice):
    def wait_pact(pact):
        wait_for_saved_state(page,f'the {pact} pact','''async ([seed,pact])=>{
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const {run}=await readRun(db,runSlot(seed));
            return run?.current?.outcome==='running'&&run.current.revivalPact===pact;
          }finally{db.close();}
        }''',[seed,pact])
    install_floor_tools(page,seed,None)
    for chapter in ('rootvault','ashen-vault'):
        guardian=clear_campaign_chapter(page,chapter,'midgard')
        door(page,'south' if 'north' in guardian['doors'] else 'north')
    assert state(page)['chapter']=='halls-of-hel'
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    crypt=next(room for room in rooms.values() if room['kind']=='surety-crypt')
    host=next(iter(crypt['doors'].values()))
    door(page,rooms[state(page)['id']]['forward'])
    revived=False
    for _ in range(8):
        room=rooms[state(page)['id']]
        if state(page)['revivalPact']==choice:
            contact=page.evaluate('''([state,entry])=>{
              const tools=window.floorTools,doors=tools.roomDoors(state);
              return tools.placeDeadLights(tools.makeChamberWorld(state.geometry),
                [doors.find(door=>door.direction===entry).arrival,...doors.flatMap(door=>[door.arrival,door.point])])[0];
            }''',[state(page),entry])
            navigate(page,contact,'cross')
            for _ in range(420):
                current=state(page)
                if current['revivalPact']=='spent' or current['phase']=='gate':
                    break
                step(page,ms=190)
            else:
                raise AssertionError(('Helheim damage did not spend the pact',state(page)))
            revival=state(page)
            if revival['revivalPact']=='spent':
                assert revival['health']['units']==(2 if choice=='silver-surety' else 4)
                assert revival['spectralSeconds']>0 and page.locator('[data-hel-pact]').is_visible()
                assert not page.locator('#death-overlay').is_visible()
                wait_pact('spent')
                page.reload()
                page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room['id'])
                install_floor_tools(page,seed,None)
                assert state(page)['revivalPact']=='spent' and state(page)['spectralSeconds']>0
                print(f'{choice} prevented a lethal defeat and restored its temporary spectral state after reload.',flush=True)
                revived=True
        fight(page)
        for item in ('relic','silver','heart','key','bomb','spirit','cursed','bone','balm'):
            loot(page,item)
        if room['id']==host:
            [exit_to_crypt]=[direction for direction,target in room['doors'].items() if target==crypt['id']]
            door(page,exit_to_crypt,'near')
            before=state(page)
            assert before['supplies']['bombs']>0
            page.keyboard.press('b')
            away={'west':[1,0],'east':[-1,0],'north':[0,1],'south':[0,-1]}
            step(page,move=away[exit_to_crypt],ms=280)
            step(page,ms=750)
            assert state(page)['supplies']['bombs']==before['supplies']['bombs']-1
            door(page,exit_to_crypt)
            before,after=use_station(page,choice)
            assert after['revivalPact']==choice
            if choice=='silver-surety':
                assert after['inventory']['silver']==before['inventory']['silver']-8
            else:
                assert after['health']['containers']==before['health']['containers']-1
            alternative='mortal-surety' if choice=='silver-surety' else 'silver-surety'
            before,unchanged=use_station(page,alternative)
            assert unchanged['revivalPact']==choice and unchanged['inventory']==before['inventory']
            assert unchanged['health']['containers']==before['health']['containers']
            wait_pact(choice)
            door(page,next(iter(crypt['doors'])))
        entry={'north':'south','east':'west','south':'north','west':'east'}[room['forward']]
        door(page,room['forward'])
    assert revived
    guardian=rooms[state(page)['id']]
    fight(page)
    door(page,'south' if 'north' in guardian['doors'] else 'north')
    assert page.locator('#clear-heading').inner_text()=='Hel’s Dominion'
    print('Finished Hel’s Dominion with the used pact and its victory saved.',flush=True)


def earn_hel_ending(page,seed,unlocks):
    install_floor_tools(page,seed,None)
    for chapter,realm in (('rootvault','midgard'),('ashen-vault','midgard'),('halls-of-hel','helheim')):
        guardian=clear_campaign_chapter(page,chapter,realm)
        assert not state(page)['alternateGates']
        door(page,'south' if 'north' in guardian['doors'] else 'north')
    assert page.locator('#clear-heading').inner_text()=='Hel’s Dominion'
    page.wait_for_function("gate=>document.querySelector('#clear-route-unlocks').textContent.includes(gate)",arg=unlocks,polling=100)
    print(f'Earned Hel’s Dominion and its {unlocks} unlock in a fresh profile.',flush=True)


def verify_campaign_hero(page,base,seed,hero):
    if hero not in ('wayfarer','eira'):
        await_profile='''async () => {
          const {openRunDatabase}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            await new Promise((resolve,reject)=>{
              const tx=db.transaction('profiles','readwrite');
              tx.oncomplete=resolve;
              tx.onabort=()=>reject(tx.error);
              tx.objectStore('profiles').put({victories:{},ashenClears:{wayfarer:'roster-ashen'},
                realmVictories:{niflheim:'roster-rime',svartalfheim:'roster-forge',alfheim:'roster-light',
                  muspelheim:'roster-fire',vanaheim:'roster-growth',jotunheim:'roster-mountain'},
                challengeVictories:{'ember-watch':'roster-ember','einherjar-gauntlet':'roster-gauntlet','iron-draft':'roster-iron'},
                endingVictories:{'hels-dominion':'roster-hel','debt-of-gjoll':'roster-gjoll',
                  'throne-of-asgard':'roster-throne','serpents-coil':'roster-coil'}},'local');
            });
          }finally{db.close();}
        }'''
        page.evaluate(await_profile)
        page.goto(f'{base}/?{urlencode({"seed":seed,"character":hero})}')
        page.wait_for_function("id=>document.querySelector('canvas').dataset.character===id",arg=hero)
        if page.locator('#guide-start-btn').is_visible():
            page.locator('#guide-start-btn').click()
    install_floor_tools(page,seed,None)
    fresh=state(page)
    assert fresh['character']==hero and fresh['floorNumber']==1 and fresh['id']=='0,0'
    assert fresh['inventory']['silver']==0
    for chapter,realm in (('rootvault','midgard'),('ashen-vault','midgard'),('halls-of-hel','helheim')):
        guardian=clear_campaign_chapter(page,chapter,realm)
        door(page,'south' if 'north' in guardian['doors'] else 'north')
        print(f'{hero} completed {chapter}.',flush=True)
    assert page.locator('#clear-heading').inner_text()=='Hel’s Dominion'
    wait_for_saved_state(page,f'{hero} campaign completion','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const {FLOOR_GENERATION:currentGeneration}=await import('./js/run/floorGraph.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(seed,hero));
        return run?.current?.outcome==='complete'&&run.current.character===hero&&run.current.generation===currentGeneration&&
          progress.victoryCharacters?.[run.current.attempt]===hero&&
          progress.codex?.marks?.[hero]?.includes('ending:hels-dominion')&&
          progress.codex?.history?.[0]?.rooms===24;
      }finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("document.querySelector('#trial-clear-overlay').hidden===false")
    assert state(page)['character']==hero
    print(f'{hero} finished all 24 chambers, recorded Hel’s Dominion and restored the victory.',flush=True)


def play_fractured_hero(page,base,seed,standard):
    variant='fractured-eira' if standard=='eira' else 'fractured-vargr'
    verify_campaign_hero(page,base,seed,standard)
    page.locator('#trial-new-run-btn').click()
    page.locator('#pause-btn').click()
    page.locator('#character-choices > summary').click()
    link=page.locator(f'[data-choose-character="{variant}"]')
    link.wait_for(state='visible')
    link.click()
    page.wait_for_function("hero=>document.querySelector('canvas').dataset.character===hero",arg=variant)
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    install_floor_tools(page,seed,None)
    def fight_next():
        graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
        door(page,graph[state(page)['id']]['forward'])
        fight(page)
        return state(page)
    use=page.locator('#use-supply-btn')
    if standard=='wayfarer':
        for _ in range(5):
            fight_next()
            loot(page,'relic')
        assert len(state(page)['inventory']['relics'])==5
        six=fight_next()
        excess=next(drop for drop in six['drops'] if drop['kind']=='relic' and not drop['collected'])
        navigate(page,excess,'cross')
        assert len(state(page)['inventory']['relics'])==5
        assert excess['relic']['id'] not in state(page)['inventory']['relics']
        assert 'FUSE' in use.inner_text()
        use.click()
        woven=state(page)['inventory']['relics']
        assert 'wyrd-skein' in woven and not set(woven)&{'eir-thread','hugin-lens'}
        assert len(woven)==4
        loot(page,'relic')
        earned=state(page)['inventory']['relics']
        assert excess['relic']['id'] in earned and len(earned)==5
    else:
        first=fight_next()
        loot(page,'bomb')
        graph=page.evaluate('state=>window.floorTools.rooms(state)',first)
        door(page,graph[first['id']]['forward'])
        initial_units=state(page)['health']['units']
        page.keyboard.press('b')
        for _ in range(32):
            step(page,ms=60)
        for _ in range(20):
            current=state(page)
            if current['health']['units']<=initial_units-3:
                break
            nearest=min((enemy for enemy in current['encounter']['enemies'] if enemy['alive']),
                        key=lambda enemy:(enemy['x']-current['x'])**2+(enemy['y']-current['y'])**2)
            step(page,move=(nearest['x']-current['x'],nearest['y']-current['y']),ms=145)
        fight(page)
        wounded=state(page)
        assert wounded['health']['units']<=initial_units-3,wounded['health']
        heart=next(drop for drop in wounded['drops'] if drop['kind']=='heart' and not drop['collected'])
        navigate(page,heart,'near')
        assert state(page)['health']['units']==wounded['health']['units']
        # Interact away from the gear stand and chest.
        for _ in range(8):
            if 'OFFER' in use.inner_text():
                break
            step(page,move=(-1,0),ms=130)
        assert 'OFFER' in use.inner_text()
        before=state(page)['health']
        use.click()
        paid=state(page)['health']
        assert paid['containers']==before['containers']-1 and paid['healed']>before['healed'],(before,paid)
        assert 'banked-hearth' in state(page)['inventory']['relics']
        use.click()
        assert state(page)['health']['containers']==before['containers']-2
        assert 'hearth-debt' in state(page)['inventory']['relics']
        assert 'OFFER' not in use.inner_text()
    room=state(page)['id']
    bound=state(page)['inventory']['relics']
    health=state(page)['health']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'the Fractured inventory','''async ([seed,hero,relics])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return JSON.stringify((await readRun(db,runSlot(seed,hero))).run?.current?.inventory.relics)===JSON.stringify(relics);}
      finally{db.close();}
    }''',[seed,variant,bound])
    page.reload()
    page.wait_for_function("room=>document.querySelector('canvas').dataset.floorRoom===room",arg=room)
    assert state(page)['inventory']['relics']==bound
    assert state(page)['health']['containers']==health['containers']
    print(f'{variant} earned its unlock, exercised its new rule, and restored its separate run.',flush=True)


def play_fractured_combat(page,base,kind):
    hero=f'fractured-{kind}'
    seed='ash-rite-38' if kind in ('runa','hroth') else 'shield-audit-28'
    if kind=='lokk':
        seed=page.evaluate('''async ()=>{
          const {createFloorGraph}=await import('./js/run/floorGraph.js');
          const {lokkMask}=await import('./js/run/fracturedRunes.js');
          for(let i=0;i<80;i++){
            const seed='mask-audit-'+i,floor=createFloorGraph(seed);
            let id=floor.start;
            const names=new Set();
            for(let j=0;j<3;j++){
              id=floor.rooms[id].doors[floor.rooms[id].forward];
              names.add(lokkMask(seed,1,id).name);
            }
            if(names.size===3)return seed;
          }
          throw new Error('No three-mask sample found');
        }''')
    page.evaluate('''async kind=>{
      const {openRunDatabase}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        await new Promise((resolve,reject)=>{
          const tx=db.transaction('profiles','readwrite');
          tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
          tx.objectStore('profiles').put({victories:{'ashen-fixture':'ash-vowguard'},ashenClears:{wayfarer:'ashen-fixture'},
            codex:{items:[],seen:[],defeated:[],history:[],marks:{[kind]:['ending:hels-dominion']}}},'local');
        });
      }finally{db.close();}
    }''',kind)
    page.reload()
    page.wait_for_function("document.querySelector('canvas').dataset.floorRoom==='0,0'")
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    page.locator('#pause-btn').click()
    page.locator('#character-choices > summary').click()
    entry=page.locator(f'[data-choose-character="{hero}"]')
    assert entry.is_visible()
    href=entry.get_attribute('href')
    assert f'character={hero}' in href
    page.goto(f'{base}/?{urlencode({"character":hero,"seed":seed})}')
    page.wait_for_function("hero=>document.querySelector('canvas').dataset.character===hero",arg=hero)
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    install_floor_tools(page,seed,None)
    if kind=='hrafn':
        forecast_hrafn(page,seed,hero)
        return
    if kind=='sigrun':
        spectral_sigrun(page,seed,hero)
        return
    if kind=='ulf':
        frenzy_ulf(page,seed,hero)
        return
    if kind=='nott':
        twin_nott(page,seed,hero)
        return
    if kind=='brokkr':
        salvage_brokkr(page,base,seed,hero)
        return
    if kind=='mimir':
        project_mimir(page,seed,hero)
        return
    if kind=='lokk':
        mask_lokk(page,seed,hero)
        return
    if kind=='asta':
        cast_asta(page,seed,hero)
        return
    if kind=='fen':
        command_fen(page,seed,hero)
        return
    if kind=='ivar':
        fulfill_ivar(page,seed,hero)
        return
    if kind=='dagr':
        switch_dagr(page,seed,hero)
        return
    if kind=='runa':
        revive_runa(page,seed,hero)
        return
    if kind=='hroth':
        swing_hroth(page,seed,hero)
        return
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,graph[state(page)['id']]['forward'])
    readout=page.locator('[data-character-ability]')
    if kind=='skadi':
        step(page,aim=(1,0),ms=120)
        assert readout.inner_text()=='HOLD' and state(page)['boltCount']==0
        step(page,ms=30)
        assert state(page)['boltCount']==0
        step(page,aim=(1,0),ms=435)
        assert readout.inner_text()=='RELEASE NOW'
        step(page,ms=34)
        assert state(page)['boltCount']==1
        step(page,aim=(1,0),ms=800)
        assert 'MISSED' in readout.inner_text()
        step(page,ms=32)
        assert state(page)['boltCount']==0
        print('Skadi missed early and late releases and fired once inside the visible precision window.',flush=True)
        return
    use=page.locator('#use-supply-btn')
    use.click()
    assert readout.inner_text()=='SHIELD RAISED'
    initial=state(page)
    saw_reflection=False
    for _ in range(175):
        current=state(page)
        if current['boltCount']>0 and current['health']['blocked']>initial['health']['blocked']:
            saw_reflection=True
            break
        enemies=[enemy for enemy in current['encounter']['enemies'] if enemy['alive']]
        assert enemies,current['encounter']
        foe=enemies[0]
        shots=current['encounter']['projectiles']
        source=min(shots,key=lambda shot:(shot['x']-current['x'])**2+(shot['y']-current['y'])**2) if shots else foe
        aim=(source['x']-current['x'],source['y']-current['y'])
        move=None if shots else page.evaluate('''([current,foe])=>{
          const {physicalWorld,walkableRoute}=window.floorTools;
          const path=walkableRoute(physicalWorld(current),current,foe);
          const p=path[Math.min(4,path.length-1)];
          return p&&Math.hypot(current.x-foe.x,current.y-foe.y)>82?[p.x-current.x,p.y-current.y]:null;
        }''',[current,foe])
        step(page,move=move,aim=aim,ms=65)
    assert saw_reflection,(state(page)['health'],state(page)['encounter']['shots'])
    assert state(page)['health']['units']==initial['health']['units']
    room=state(page)['id']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'a raised manual shield','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return (await readRun(db,runSlot(seed,hero))).run?.current?.tactics.shieldRaised===true;}
      finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    assert readout.inner_text()=='SHIELD RAISED'
    use.click()
    assert readout.inner_text()=='SHIELD LOWERED'
    print('Brynja aimed and reflected a hostile shot, kept the raised shield after reload, and lowered it with Use.',flush=True)


def mask_lokk(page,seed,hero):
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    readout=page.locator('[data-character-ability]')
    assert readout.inner_text()=='MASK ON ENTRY'
    masks=set()
    for i in range(3):
        door(page,graph[state(page)['id']]['forward'])
        mask=readout.inner_text()
        current=state(page)
        masks.add(mask)
        if i==0:
            page.locator('#pause-btn').click()
            page.locator('#run-save-panel > summary').click()
            page.locator('#save-run-btn').click()
            wait_for_saved_state(page,'the current mask chamber','''async ([seed,hero,room])=>{
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{return (await readRun(db,runSlot(seed,hero))).run?.current?.room===room;}
              finally{db.close();}
            }''',[seed,hero,current['id']])
            page.reload()
            page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=current['id'])
            install_floor_tools(page,seed,None)
            assert readout.inner_text()==mask
        fight(page)
        for item in ('silver','relic','heart','spirit','bone'):
            loot(page,item)
    assert masks=={'ASH WOLF','GLASS HARE','PALE CROW'}
    assert {'fire','ice','spectral'}<=elemental_seen,elemental_seen
    print('Lokk fought in all three masks, applied their distinct elements, and drew the same mask when a battle was restored.',flush=True)


def cast_asta(page,seed,hero):
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    readout=page.locator('[data-character-ability]')
    use=page.locator('#use-supply-btn')
    assert readout.inner_text()=='EMBER · 2/2'
    door(page,graph[state(page)['id']]['forward'])
    room=state(page)['id']
    assert 'CAST' in use.inner_text()
    use.click()
    assert readout.inner_text()=='EMBER CASTING'
    use.click()
    assert readout.inner_text()=='EMBER CASTING'
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'Asta’s first rune cast','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed,hero));
        const rune=run?.current?.runeSpells;
        return rune?.slot===1&&rune?.charges===1&&rune?.remaining>0;
      }finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("room=>document.querySelector('canvas').dataset.floorRoom===room",arg=room)
    install_floor_tools(page,seed,None)
    assert readout.inner_text()=='EMBER CASTING'
    step(page,ms=3250)
    assert readout.inner_text()=='RIME · 1/2'
    use.click()
    assert readout.inner_text()=='RIME CASTING'
    step(page,ms=3250)
    assert readout.inner_text()=='THUNDER · 0/2'
    use.click()
    assert readout.inner_text()=='THUNDER · 0/2'
    fight(page)
    assert readout.inner_text()=='THUNDER · 1/2'
    for item in ('silver','relic','heart','spirit','bone'):
        loot(page,item)
    door(page,graph[room]['forward'])
    use.click()
    assert readout.inner_text()=='THUNDER CASTING'
    fight(page)
    assert readout.inner_text()=='EMBER · 1/2'
    print('Asta restored a timed cast, spent both charges, earned a new charge in combat, and rotated from Thunder back to Ember.',flush=True)


def command_fen(page,seed,hero):
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,graph[state(page)['id']]['forward'])
    readout=page.locator('[data-character-ability]')
    use=page.locator('#use-supply-btn')
    aim=None
    for _ in range(28):
        current=state(page)
        aim=page.evaluate('''async state=>{
          const {withinRuneBlast}=await import('./js/combat/runeBomb.js');
          const world=window.floorTools.physicalWorld(state);
          const foe=state.encounter.enemies.find(foe=>foe.alive&&withinRuneBlast(world,state,foe,152));
          return foe?[foe.x-state.x,foe.y-state.y]:null;
        }''',current)
        if aim:
            break
        enemy=next(foe for foe in current['encounter']['enemies'] if foe['alive'])
        step(page,move=(enemy['x']-current['x'],enemy['y']-current['y']),ms=65)
    assert aim,current
    step(page,aim=aim,ms=25)
    step(page,ms=10)
    assert 'HUNT' in use.inner_text()
    use.click()
    assert readout.inner_text()=='PACK HUNTING'
    step(page,ms=305)
    wounded=next(foe for foe in state(page)['encounter']['enemies']
                 if (foe.get('elements') or {}).get('effects',{}).get('bleed'))
    room=state(page)['id']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'Fen’s active wolf command','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed,hero));
        return run?.current?.wolfPack?.target&&run.current.wolfPack.elapsed>=.25;
      }finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    assert readout.inner_text()=='PACK HUNTING'
    restored=next(foe for foe in state(page)['encounter']['enemies'] if foe['id']==wounded['id'])
    assert restored['hp']==wounded['hp']
    step(page,ms=295)
    target=next(foe for foe in state(page)['encounter']['enemies'] if foe['id']==wounded['id'])
    assert target['hp']<=max(0,restored['hp']-2.5),(restored,target)
    if readout.inner_text()=='PACK HUNTING':
        assert 'RECALL' in use.inner_text()
        use.click()
    assert readout.inner_text()=='PACK RETURNING'
    print('Fen aimed the wolves, landed a Bleed strike, restored the active command, and landed the second strike on the same foe.',flush=True)


def fulfill_ivar(page,seed,hero):
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    use=page.locator('#use-supply-btn')
    readout=page.locator('[data-character-ability]')
    before=state(page)
    assert 'SWEAR' in use.inner_text()
    assert '24s' in page.locator('[data-relic-effect]').inner_text()
    use.click()
    assert state(page)['health']['units']==before['health']['units']-1
    assert readout.inner_text()=='OATH AWAITS BATTLE'
    door(page,graph[before['id']]['forward'])
    room=state(page)['id']
    assert readout.inner_text().startswith('OATH · ')
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'Ivar’s first active oath','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed,hero));
        const oath=run?.current?.ironCovenant;
        return oath?.pledges===1&&oath?.kept===0&&oath?.debt?.hits===0;
      }finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    install_floor_tools(page,seed,None)
    assert readout.inner_text().startswith('OATH · ')
    fight(page)
    assert state(page)['protection']['bone']==[1,1],state(page)
    assert readout.inner_text()=='OATH 2 READY'
    for kind in ('relic','silver','heart','spirit','bone'):
        loot(page,kind)
    navigate(page,{'x':110,'y':90},'near')
    before=state(page)
    assert '19s' in page.locator('[data-relic-effect]').inner_text()
    use.click()
    assert state(page)['health']['units']==before['health']['units']-2
    assert readout.inner_text()=='OATH AWAITS BATTLE'
    print('Ivar paid half a Heart for his first vow, restored the countdown, completed the fight unwounded, and paid the higher second pledge.',flush=True)


def switch_dagr(page,seed,hero):
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,graph[state(page)['id']]['forward'])
    ability=page.locator('[data-character-ability]')
    use=page.locator('#use-supply-btn')
    assert ability.inner_text()=='DUSK EXPOSED'
    for _ in range(60):
        vector=approach_archer(page,110)
        if not vector:
            break
        step(page,move=vector,ms=70)
    dagr=state(page)
    use.click()
    dusk=state(page)
    assert ability.inner_text()=='DAGR EXPOSED'
    assert ((dusk['x']-dagr['x'])**2+(dusk['y']-dagr['y'])**2)**.5>25
    for _ in range(170):
        if state(page)['health']['hits']>dagr['health']['hits']:
            break
        step(page,ms=70)
    exposed=state(page)
    assert exposed['health']['hits']>dagr['health']['hits']
    assert abs(exposed['x']-dusk['x'])<2 and not exposed['health']['dead']
    assert exposed['protection']['spirit']<dagr['protection']['spirit']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'both twin positions','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return (await readRun(db,runSlot(seed,hero))).run?.current?.bodies.active==='echo';}
      finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=dagr['id'])
    install_floor_tools(page,seed,None)
    assert ability.inner_text()=='DAGR EXPOSED'
    assert abs(state(page)['x']-dusk['x'])<2
    fight(page)
    assert 'spectral' in elemental_seen,elemental_seen
    for kind in ('relic','heart','silver','spirit','bone'):
        loot(page,kind)
    door(page,graph[dagr['id']]['forward'])
    assert ability.inner_text()=='DAGR EXPOSED'
    use.click()
    assert ability.inner_text()=='DUSK EXPOSED'
    print('Dusk moved and cast while Dagr took a real hit on their shared Spirit protection. Both positions and the active twin survived reload.',flush=True)


def revive_runa(page,seed,hero):
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    ability=page.locator('[data-character-ability]')
    use=page.locator('#use-supply-btn')
    before=state(page)
    assert 'BIND' in use.inner_text()
    use.click()
    assert state(page)['health']['units']==before['health']['units']-2
    assert ability.inner_text()=='ASH RITE BOUND'
    door(page,graph[before['id']]['forward'])
    room=state(page)['id']
    for _ in range(420):
        if ability.inner_text()=='ASH RITE SPENT':
            break
        direction=approach_archer(page,82)
        step(page,move=direction,ms=70)
    revived=state(page)
    assert ability.inner_text()=='ASH RITE SPENT',(ability.inner_text(),revived)
    assert revived['health']['units']==3 and revived['spectralSeconds']>0
    assert revived['protection']['cursed']==0
    assert not page.locator('#death-overlay').is_visible()
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'Runa’s spent ash rite','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed,hero));
        return run?.current?.ashRite==='spent'&&run.current.health.mortal.units===3&&run.current.spectralSeconds>0;
      }finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    install_floor_tools(page,seed,None)
    assert ability.inner_text()=='ASH RITE SPENT' and state(page)['spectralSeconds']>0
    for _ in range(240):
        if page.locator('#death-overlay').is_visible():
            break
        step(page,move=approach_archer(page,78),ms=70)
    assert page.locator('#death-overlay').is_visible()
    print('Runa paid Mortal health, revived once after losing Cursed protection, restored the resulting Spectral state, then fell on the next lethal blow.',flush=True)


def swing_hroth(page,seed,hero):
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,graph[state(page)['id']]['forward'])
    ability=page.locator('[data-character-ability]')
    use=page.locator('#use-supply-btn')
    for _ in range(95):
        direction=approach_archer(page,62)
        if not direction:
            break
        step(page,move=direction,ms=65)
    before=state(page)
    foe=next(foe for foe in before['encounter']['enemies'] if foe['alive'])
    direction=(foe['x']-before['x'],foe['y']-before['y'])
    step(page,aim=(-direction[0],-direction[1]),ms=25)
    step(page,ms=10)
    assert 'SWING' in use.inner_text()
    use.click()
    step(page,ms=300)
    assert page.locator('[data-pickup-info]').inner_text()=='HAMMER MISSED'
    assert ability.inner_text()=='HAMMER RECOVERING'
    step(page,ms=785)
    for _ in range(70):
        direction=approach_archer(page,58)
        if not direction:
            break
        step(page,move=direction,ms=65)
    before=state(page)
    foe=next(foe for foe in before['encounter']['enemies'] if foe['alive'])
    step(page,aim=(foe['x']-before['x'],foe['y']-before['y']),ms=25)
    step(page,ms=10)
    use.click()
    assert ability.inner_text()=='HAMMER BRACED'
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'Hroth’s hammer windup','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return (await readRun(db,runSlot(seed,hero))).run?.current?.giantHammer?.windup>0;}
      finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("room=>document.querySelector('canvas').dataset.floorRoom===room",arg=before['id'])
    assert ability.inner_text()=='HAMMER BRACED'
    step(page,ms=300)
    after=state(page)
    assert page.locator('[data-pickup-info]').inner_text()=='GIANT HAMMER STRUCK',(before['encounter'],after['encounter'])
    assert after['encounter']['kills']>0
    print('Hroth missed when facing away, restored the braced hammer from a save, and landed a real directional strike.',flush=True)


def forecast_hrafn(page,seed,hero):
    use=page.locator('#use-supply-btn')
    assert 'ALTER' in use.inner_text()
    assert 'TRADE FORESIGHT' in page.locator('[data-relic-effect]').inner_text()
    original=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    page.locator('#pause-btn').click()
    page.locator('#floor-chart-panel > summary').click()
    before=page.locator('[data-chart-room="unexplored"]').count()
    assert before>0
    page.locator('#resume-btn').click()
    use.click()
    assert 'FORESIGHT SPENT' in page.locator('[data-pickup-info]').inner_text()
    assert 'ALTER' not in use.inner_text()
    predicate='''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return (await readRun(db,runSlot(seed,hero))).run?.current?.foretelling??null;}
      finally{db.close();}
    }'''
    wait_for_saved_state(page,'Hrafn’s foretold reward',predicate,[seed,hero])
    choice=page.evaluate(predicate,[seed,hero])
    assert choice['reward']!=original[choice['room']]['relic']['id']
    page.reload()
    page.wait_for_function("document.querySelector('canvas').dataset.floorRoom==='0,0'")
    assert page.evaluate(predicate,[seed,hero])==choice
    assert page.locator('[data-character-ability]').inner_text()=='FORESIGHT SPENT'
    assert page.locator('[data-chart-room="unexplored"]').count()<before
    install_floor_tools(page,seed,None)
    door(page,original['0,0']['forward'])
    for _ in range(8):
        current=state(page)
        if current['id']==choice['room']:
            break
        fight(page)
        door(page,original[current['id']]['forward'])
    assert state(page)['id']==choice['room']
    fight(page)
    loot(page,'relic')
    assert choice['reward'] in state(page)['inventory']['relics']
    print('Hrafn gave up foresight, restored the same prophecy, and earned the foretold reward in battle.',flush=True)


def spectral_sigrun(page,seed,hero):
    ability=page.locator('[data-character-ability]')
    assert ability.inner_text()=='SPECTRAL STEP READY'
    before=state(page)
    step(page,move=(1,0),ms=130)
    active=state(page)
    assert active['x']>before['x']+20 and ability.inner_text()=='SPECTRAL DASH'
    step(page,move=(1,0),ms=90)
    rest=state(page)
    assert ability.inner_text()=='STEP RECOVERING'
    step(page,move=(1,0),ms=100)
    assert abs(state(page)['x']-rest['x'])<.5
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'Sigrun’s spectral recovery','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return (await readRun(db,runSlot(seed,hero))).run?.current?.spectralStep>0;}
      finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("document.querySelector('canvas').dataset.floorRoom==='0,0'")
    assert ability.inner_text()=='STEP RECOVERING'
    assert abs(state(page)['x']-rest['x'])<2
    step(page,move=(1,0),ms=300)
    assert state(page)['x']>rest['x']+24
    print('Sigrun dashed, stopped during recovery, and resumed the cycle from a restored checkpoint.',flush=True)


def approach_archer(page,keep_distance=100):
    current=state(page)
    enemy=next(enemy for enemy in current['encounter']['enemies'] if enemy['alive'])
    return page.evaluate('''([current,foe,distance])=>{
      const {walkableRoute,physicalWorld}=window.floorTools;
      if(Math.hypot(current.x-foe.x,current.y-foe.y)<=distance)return null;
      const route=walkableRoute(physicalWorld(current),current,foe);
      const point=route[Math.min(4,route.length-1)];
      return point?[point.x-current.x,point.y-current.y]:null;
    }''',[current,enemy,keep_distance])


def frenzy_ulf(page,seed,hero):
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,graph[state(page)['id']]['forward'])
    ability=page.locator('[data-character-ability]')
    assert ability.inner_text()=='FRENZY 0/4'
    for _ in range(440):
        if ability.inner_text()=='FRENZY SURGE':
            break
        assert not state(page)['health']['dead']
        step(page,move=approach_archer(page),ms=70)
    assert ability.inner_text()=='FRENZY SURGE',(state(page)['health'],state(page)['encounter']['shots'])
    assert state(page)['health']['hits']>=4
    before=state(page)
    step(page,aim=(1,0),ms=90)
    after=state(page)
    assert ((after['x']-before['x'])**2+(after['y']-before['y'])**2)**.5>5
    room=after['id']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'Ulf’s active surge','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return (await readRun(db,runSlot(seed,hero))).run?.current?.tactics.surge>0;}
      finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    assert ability.inner_text()=='FRENZY SURGE'
    step(page,ms=680)
    assert ability.inner_text().startswith('FRENZY ') and ability.inner_text()!='FRENZY SURGE'
    print('Ulf took four real wounds, surged without movement input, and recovered from the saved surge.',flush=True)


def twin_nott(page,seed,hero):
    use=page.locator('#use-supply-btn')
    ability=page.locator('[data-character-ability]')
    body=state(page)
    assert 'SHIFT' in use.inner_text()
    use.click()
    shadow=state(page)
    assert ability.inner_text()=='SHADOW · 2/2'
    assert abs(shadow['x']-body['x'])>20
    step(page,move=(0,1),ms=220)
    step(page,ms=220)
    use.click()
    assert ability.inner_text()=='SHADOW READY'
    assert abs(state(page)['x']-body['x'])<2 and abs(state(page)['y']-body['y'])<2
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,graph[body['id']]['forward'])
    physical=state(page)
    use.click()
    assert ability.inner_text()=='SHADOW · 2/2'
    for _ in range(340):
        if ability.inner_text()=='SHADOW DISPERSED':
            break
        step(page,move=approach_archer(page),ms=65)
    assert ability.inner_text()=='SHADOW DISPERSED',(state(page)['health'],state(page)['encounter']['shots'])
    assert abs(state(page)['x']-physical['x'])<3 and abs(state(page)['y']-physical['y'])<3
    assert state(page)['health']['units']==physical['health']['units']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'Nótt’s dispersed shadow','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const current=(await readRun(db,runSlot(seed,hero))).run?.current;
        return current?.shadowIntegrity===0&&current.bodies.active==='body';
      }finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=physical['id'])
    assert ability.inner_text()=='SHADOW DISPERSED'
    print('Nótt moved her shadow independently, returned to her body after two hostile shots, and reopened that save.',flush=True)


def salvage_brokkr(page,base,seed,hero):
    use=page.locator('#use-supply-btn')
    status=page.locator('[data-character-ability]')
    assert status.inner_text()=='RUNE SCRAP 0'
    assert 'FORGE' in use.inner_text()
    use.click()
    assert 'REQUIRES 4 SCRAP' in page.locator('[data-pickup-info]').inner_text()
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    for _ in range(5):
        if int(status.inner_text().split()[-1])>=4:
            break
        door(page,graph[state(page)['id']]['forward'])
        fight(page)
        loot(page,'relic')
        loot(page,'heart')
    before=int(status.inner_text().split()[-1])
    assert before>=4 and state(page)['inventory']['relics']==[]
    if 'FORGE' not in use.inner_text():
        door(page,next(direction for direction,target in graph[state(page)['id']]['doors'].items()
                       if graph[target]['depth']==graph[state(page)['id']]['depth']-1))
    assert 'FORGE' in use.inner_text()
    use.click()
    assert status.inner_text()==f'RUNE SCRAP {before-4}'
    assert state(page)['inventory']['relics']==['rune-rivet']
    room=state(page)['id']
    wait_for_saved_state(page,'Brokkr’s forged rivet','''async ([seed,hero,scrap])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed,hero));
        return run?.current?.inventory.relics.includes('rune-rivet')&&(run.current.salvageScrap??0)===scrap;
      }finally{db.close();}
    }''',[seed,hero,before-4])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    assert state(page)['inventory']['relics']==['rune-rivet']
    assert status.inner_text()==f'RUNE SCRAP {before-4}'
    page.goto(f'{base}/?challenge=ember-watch&character={hero}')
    page.wait_for_function("document.querySelector('canvas').dataset.challenge==='ember-watch'")
    assert state(page)['inventory']['relics']==[]
    starter_scrap=status.inner_text()
    assert int(starter_scrap.split()[-1])>0
    page.reload()
    page.wait_for_function("document.querySelector('canvas').dataset.challenge==='ember-watch'")
    assert state(page)['character']==hero and state(page)['inventory']['relics']==[]
    assert status.inner_text()==starter_scrap
    print('Brokkr dismantled an ordinary relic, forged the Rune Rivet, and restored the upgrade and remaining scrap.',flush=True)


def project_mimir(page,seed,hero):
    use=page.locator('#use-supply-btn')
    ability=page.locator('[data-character-ability]')
    chart=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,chart[state(page)['id']]['forward'])
    for _ in range(80):
        direction=approach_archer(page,110)
        if not direction:
            break
        step(page,move=direction,ms=70)
    body=state(page)
    assert 'PROJECT' in use.inner_text()
    use.click()
    assert ability.inner_text()=='BODY EXPOSED'
    moved=state(page)
    assert ((moved['x']-body['x'])**2+(moved['y']-body['y'])**2)**.5>25
    for _ in range(250):
        if state(page)['health']['hits']>body['health']['hits']:
            break
        step(page,ms=70)
    exposed=state(page)
    assert exposed['health']['hits']>body['health']['hits'],exposed['encounter']['shots']
    assert abs(exposed['x']-moved['x'])<2 and not exposed['health']['dead']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'Mimir’s attached body','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return (await readRun(db,runSlot(seed,hero))).run?.current?.bodies.active==='echo';}
      finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=body['id'])
    assert ability.inner_text()=='BODY EXPOSED'
    assert abs(state(page)['x']-moved['x'])<2
    use.click()
    assert ability.inner_text()=='PROJECTION READY'
    assert abs(state(page)['x']-body['x'])<2 and abs(state(page)['y']-body['y'])<2
    print('Mimir projected while his body took a real hostile hit, restored both positions, and returned to his body.',flush=True)


def verify_fractured_rewards(page,base):
    await_code='''async ()=>{
      const {openRunDatabase,runSlot,writeRun,readRun}=await import('./js/platform/runSaves.js');
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const heroes=['wayfarer','eira','fractured-vargr','fractured-eira'];
      const db=await openRunDatabase();
      try{
        for(const character of heroes){
          const seed=`reward-${character}`,floor=createFloorGraph(seed,3),room=floor.boss;
          const snapshot=parseRunSnapshot({attempt:seed,seed,character,generation:FLOOR_GENERATION,floorNumber:3,
            room,boss:floor.rooms[room].boss,outcome:'complete',actor:{x:175,y:115},world:{x:420,y:235},
            health:new MortalHearts(3).exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},
            supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[[room,[]]],currentDrops:[],
            propHp:[],chamberSeconds:0,chamberContacts:0});
          if(!snapshot)throw new Error(`Invalid starting checkpoint for ${character}`);
          await writeRun(db,runSlot(seed,character),0,snapshot);
        }
        const {progress}=await readRun(db,runSlot('verify-codex'));
        return heroes.every(hero=>progress.victoryCharacters[`reward-${hero}`]===hero&&
          progress.codex.marks[hero].includes('ending:hels-dominion'));
      }finally{db.close();}
    }'''
    assert page.evaluate(await_code)
    for hero,expected in (('fractured-vargr','vargrs-knot'),('fractured-eira','eiras-ember'),('eira','hel-thread')):
        page.goto(f'{base}/?{urlencode({"seed":"earned-fractured-kit","character":hero})}')
        page.wait_for_function("id=>document.querySelector('canvas').dataset.character===id",arg=hero)
        assert state(page)['inventory']['relics']==[expected]
    print('Both Fractured Codex clears awarded their own starter relic in a new seeded run.',flush=True)


def verify_hoard_trials(page,harder=False,donate=False):
    mode='forsaken-hoard' if harder else 'hoard-trials'
    boss='forsaken-fafnir' if harder else 'fafnir'
    reward='forsaken-claw' if harder else 'fafnirs-scale'
    original=page.url
    page.locator('#pause-btn').click()
    page.locator('[data-forsaken-hoard]' if harder else '[data-hoard-trials]').click()
    page.wait_for_function("mode=>document.querySelector('canvas').dataset.challenge===mode",arg=mode)
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    seed=page.locator('canvas').get_attribute('data-floor-seed')
    install_floor_tools(page,seed,mode)
    start=state(page)
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',start)
    door(page,rooms[start['id']]['forward'])
    timer=page.locator('#run-mode-label')
    assert timer.inner_text().startswith('WAVE IN ')
    step(page,aim=(1,0),ms=120)
    assert state(page)['boltCount']==0
    room=state(page)['id']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'the interrupted Hoard warmup','''async ([seed,mode])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return (await readRun(db,runSlot(seed,'wayfarer',mode))).run?.current?.hoardDelay>0;}
      finally{db.close();}
    }''',[seed,mode])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    install_floor_tools(page,seed,mode)
    assert timer.inner_text().startswith('WAVE IN ')
    for wave in range(1,4):
        arena=rooms[state(page)['id']]
        assert arena['hoardWave']==wave
        fight(page)
        assert state(page)['encounter']['wave']==3
        for kind in ('silver','relic','heart','spirit','bone','bomb'):
            loot(page,kind)
        door(page,arena['forward'])
        market=rooms[state(page)['id']]
        assert market['kind']=='shop'
        offer=next(drop for drop in state(page)['drops'] if not drop['collected'] and drop.get('offer'))
        navigate(page,offer,'offer')
        before=state(page)['inventory']
        price=int(page.locator('[data-relic-effect]').inner_text().split()[0])
        assert price>0
        page.locator('#use-supply-btn').click()
        after=state(page)['inventory']
        if before['silver']>=price:
            assert after['silver']==before['silver']-price and offer['relic']['id'] in after['relics']
            page.locator('#relic-reveal-continue').click()
        else:
            assert harder and after==before
        if donate and wave==3:
            before,after=use_station(page,'wyrd-well')
            assert after['inventory']['silver']==before['inventory']['silver']-5
            wait_for_saved_state(page,'the Wyrd Well deposit','''async ([seed,mode,total])=>{
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{
                const {run,progress}=await readRun(db,runSlot(seed,'wayfarer',mode));
                return run?.current?.wyrdWellPaid===true&&progress.wyrdWell?.total===total;
              }finally{db.close();}
            }''',[seed,mode,10 if harder else 5])
            page.reload()
            page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=market['id'])
            install_floor_tools(page,seed,mode)
            assert all(drop['collected'] for drop in state(page)['drops'] if drop.get('station',{}).get('action')=='wyrd-well')
        if wave==2 and not harder:
            door(page,'north')
            fight(page)
            loot(page,'relic')
            loot(page,'silver')
            assert 'high-toll-link' in state(page)['inventory']['relics']
            door(page,'south')
        door(page,market['forward'])
    assert state(page)['encounter']['bossId']==boss
    fight(page)
    assert state(page)['encounter']['bossDefeated']
    door(page,'north')
    assert page.locator('#clear-heading').inner_text()==('Dragon’s Reckoning' if harder else 'HOARD TRIALS CLEARED')
    if harder:
        assert 'lost clapper' in page.locator('#ending-epilogue').inner_text()
        assert 'DRAGON’S HEIRLOOM' in page.locator('#ending-reward').inner_text()
    wait_for_saved_state(page,'the Hoard victory and earned relic','''async ([seed,mode,reward,donated])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const {eligibleRelics}=await import('./js/run/relicPools.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(seed,'wayfarer',mode));
        const unlocked=Object.keys(progress.challengeVictories??{});
        const attempt=run?.current?.attempt;
        if(mode==='forsaken-hoard'&&(!attempt||progress.endingVictories?.['dragons-reckoning']!==attempt||
          !progress.codex?.marks?.wayfarer?.includes('ending:dragons-reckoning')||
          !progress.codex?.history?.some(result=>result.attempt===attempt&&result.ending==='dragons-reckoning')||
          Object.hasOwn(progress.victories,attempt)))return false;
        return run?.current?.outcome==='complete'&&unlocked.includes(mode)&&
          eligibleRelics('specialty',{floor:3,character:'wayfarer',generation:28,owned:[],veteran:false,challenges:unlocked,wyrdDonated:progress.wyrdWell?.total})
            .some(item=>item.id===reward)&&(!donated||
            eligibleRelics('specialty',{floor:3,character:'wayfarer',generation:28,owned:[],veteran:false,wyrdDonated:progress.wyrdWell?.total})
              .some(item=>item.id==='well-obol'));
      }finally{db.close();}
    }''',[seed,mode,reward,harder and donate])
    page.locator('#return-to-campaign').click()
    page.wait_for_function("document.querySelector('canvas').dataset.challenge==='' && document.querySelector('canvas').dataset.floorRoom==='0,0'")
    assert page.url==original
    if harder:
        origin=page.evaluate('location.origin')
        page.goto(origin+'/?seed=dragon-heirloom-fresh')
        page.wait_for_function("document.querySelector('canvas').dataset.floorSeed==='dragon-heirloom-fresh'"
                               " && document.querySelector('canvas').dataset.floorRoom==='0,0'")
        assert 'dragons-heirloom' in state(page)['inventory']['relics']
    print(f'{mode} restored its separate warmup checkpoint, defeated {boss}, earned {reward}, and returned to the original campaign.',flush=True)


def verify_elite_hunt(page,seed):
    install_floor_tools(page,seed,None)
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,rooms[state(page)['id']]['forward'])
    room=state(page)['id']
    def rider():
        return next(enemy for enemy in state(page)['encounter']['enemies'] if enemy.get('variant')=='barrow-rider')
    for _ in range(120):
        enemy=rider()
        if enemy['state']=='warning':
            break
        current=state(page)
        step(page,move=(enemy['x']-current['x'],enemy['y']-current['y']),ms=70)
    assert rider()['state']=='warning'
    heading=(rider()['dx'],rider()['dy'])
    for _ in range(55):
        enemy=rider()
        if enemy['state']=='warning' and enemy.get('variantUses')==1:
            break
        step(page,move=(-heading[1],heading[0]),ms=65)
    second=rider()
    assert second['state']=='warning' and second['variantUses']==1
    assert (second['dx']-heading[0])**2+(second['dy']-heading[1])**2>.06
    assert state(page)['encounter']['shots']==0
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'the retargeted second warning','''async seed=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed));
        return run?.current?.encounter?.enemies.some(foe=>foe.variant==='barrow-rider'&&foe.state==='warning'&&foe.variantUses===1);
      }finally{db.close();}
    }''',seed)
    page.reload()
    page.wait_for_function("room=>document.querySelector('canvas').dataset.floorRoom===room",arg=room)
    install_floor_tools(page,seed,None)
    assert rider()['state']=='warning' and rider()['variantUses']==1
    clear_optional_guardian(page,rooms,'flint-marshal')
    print('The Barrow Rider telegraphed a new charge direction, restored it, and the Flint Marshal fell in the optional arena.',flush=True)


def clear_optional_guardian(page,rooms,boss):
    champion=next(room for room in rooms.values() if room.get('boss')==boss)
    host=next(iter(champion['doors'].values()))
    for _ in range(8):
        room=rooms[state(page)['id']]
        fight(page)
        for kind in ('relic','silver','heart','spirit','bone','cursed'):
            loot(page,kind)
        if room['id']==host:
            door(page,next(direction for direction,target in room['doors'].items() if target==champion['id']))
            break
        door(page,room['forward'])
    assert state(page)['encounter']['bossId']==boss
    fight(page)
    assert state(page)['encounter']['bossDefeated']
    loot(page,'relic')
    door(page,next(iter(champion['doors'])))
    assert state(page)['id']==host



def verify_deep_forms(page,base):
    seed='assembled-deep-forms'
    page.goto(base+'/__deep_forms_checkpoint')
    boss=page.evaluate('''async seed=>{
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const floor=createFloorGraph(seed,2),room=floor.boss;
      const health=new MortalHearts(5);
      health.grantProtection('spirit',6);
      const snapshot={attempt:seed,seed,floorNumber:2,generation:FLOOR_GENERATION,room,boss:floor.rooms[room].boss,
        outcome:'running',actor:{x:170,y:130},world:{x:420,y:235},health:health.exportSave(),
        inventory:{silver:0,heartsRestored:0,relics:['herons-pinion','cloister-bead','fen-icicle','millers-ingot','duchess-prism',
          'glare-ring','selvedge-pin','toll-spindle','knotted-selvedge']},supplies:{keys:0,bombs:0},loadout:{},
        revealed:[],hoardUnlocked:false,cleared:[[room,[]]],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
      const db=await openRunDatabase();
      try{await writeRun(db,runSlot(seed),0,snapshot);}
      finally{db.close();}
      return room;
    }''',seed)
    page.goto(f'{base}/?seed={seed}')
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=boss)
    install_floor_tools(page,seed,None)
    assert {'frostblood','gilded','threadbearer'}<=set(state(page)['transformations'])
    door(page,page.locator('canvas').get_attribute('data-exit-direction'))
    floor=state(page)
    assert floor['chapter']=='halls-of-hel' and floor['protection']['eternal']==1
    assert not floor['protection'].get('golden')
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',floor)
    door(page,rooms[floor['id']]['forward'])
    fight(page)
    assert state(page)['protection']['golden']==state(page)['protection']['eternal']==1
    assert 'ice' in elemental_seen,elemental_seen
    chamber=state(page)['id']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'the two new form rewards','''async seed=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed));
        return run?.current?.health.protection.golden===1&&run.current.health.protection.eternal===1;
      }finally{db.close();}
    }''',seed)
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=chamber)
    assert {'frostblood','gilded','threadbearer'}<=set(state(page)['transformations'])
    assert state(page)['protection']['golden']==state(page)['protection']['eternal']==1
    print('Ice hit a foe, Threadbearer granted Eternal protection at the stair, and Gilded added Golden protection after combat. Reload retained all three forms.',flush=True)


def verify_last_forms(page,base):
    seed='unstruck-12'
    page.goto(base+'/__last_forms_checkpoint')
    page.evaluate('''async seed=>{
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const floor=createFloorGraph(seed);
      const relics=['markets-double-eye','lost-mark-of-auction','hearts-in-the-till','wound-around-a-star',
        'owl-eyes-around-yew','ring-of-stirring-ashes','clapper-of-red-rain','scorched-snowshoe','hanged-thorn-globe',
        'milk-glass-pin'];
      const run=parseRunSnapshot({attempt:seed,seed,floorNumber:1,generation:FLOOR_GENERATION,room:floor.start,
        outcome:'running',actor:{x:130,y:116},world:{x:420,y:235},health:new MortalHearts(8).exportSave(),
        inventory:{silver:0,heartsRestored:0,relics},supplies:{keys:0,bombs:0},
        loadout:{consumable:{slot:'consumable',id:'rime-rune'}},
        revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0});
      if(!run)throw new Error('Invalid last forms checkpoint');
      const db=await openRunDatabase();
      try{await writeRun(db,runSlot(seed),0,run);}finally{db.close();}
    }''',seed)
    page.goto(f'{base}/?seed={seed}')
    page.wait_for_function("seed=>document.querySelector('canvas').dataset.floorSeed===seed",arg=seed)
    install_floor_tools(page,seed,None)
    forms={'hoardwright','moonstep','furnaceheart'}
    assert forms<=set(state(page)['transformations'])
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,rooms[state(page)['id']]['forward'])
    for _ in range(90):
        movement=approach_archer(page,57)
        if not movement:break
        step(page,move=movement,ms=45)
    step(page,ms=17)
    page.keyboard.press('f')
    current=state(page)
    assert current['loadout'].get('consumable') is None
    assert any((enemy.get('elements') or {}).get('effects',{}).get('ice',{}).get('stacks')==2
               for enemy in current['encounter']['enemies'])
    fight(page)
    chest=next(drop for drop in state(page)['drops'] if drop.get('chest')=='rune')
    navigate(page,chest,'offer')
    before=state(page)['protection'].get('golden',0)
    page.locator('#use-supply-btn').click()
    assert state(page)['protection'].get('golden',0)==before+1
    room=state(page)['id']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'the forms and the opened chest','''async ([seed,room])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{const current=(await readRun(db,runSlot(seed))).run?.current;return current?.room===room&&
        current.health.protection.golden===1&&current.currentDrops.some(drop=>drop.chest==='rune'&&drop.collected);}
      finally{db.close();}
    }''',[seed,room])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    assert forms<=set(state(page)['transformations'])
    assert state(page)['protection'].get('golden',0)==1
    print('All three forms were active together. The Rime Rune chilled a foe and Hoardwright granted Golden protection for a real chest. The earned protection and forms persisted after reload.',flush=True)


def verify_final_trial(page,base,trial):
    page.goto(f'{base}/?challenge={trial}')
    prerequisite=page.evaluate('''async id=>{
      const {challengeDefinition}=await import('./js/content/challenges.js');
      return challengeDefinition(id).requires;
    }''',trial)
    page.wait_for_function("id=>new URL(location.href).searchParams.get('challenge')===id",arg=prerequisite)
    page.wait_for_function("id=>document.querySelector('canvas').dataset.challenge===id",arg=prerequisite)
    page.evaluate('''async id=>{
      const {challengeDefinition}=await import('./js/content/challenges.js');
      const {createChallengeFloor}=await import('./js/run/challengeFloor.js');
      const {FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {openRunDatabase,writeRun,runSlot}=await import('./js/platform/runSaves.js');
      const trial=challengeDefinition(id),floor=createChallengeFloor(id);
      const snapshot={attempt:'prior-trial-audit',seed:trial.seed,room:floor.boss,floorNumber:1,generation:FLOOR_GENERATION,
        outcome:'complete',character:trial.hero,boss:trial.boss,challenge:id,actor:{x:190,y:121},world:{x:420,y:235},
        health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},
        loadout:{},revealed:[],hoardUnlocked:false,cleared:[[floor.boss,[]]],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
      const db=await openRunDatabase();
      try{await writeRun(db,'audit-prerequisite:'+runSlot(trial.seed,trial.hero??'wayfarer',id),0,snapshot);}finally{db.close();}
    }''',prerequisite)
    page.goto(base+'/?seed=last-trials-review')
    page.wait_for_function("document.querySelector('canvas').dataset.floorSeed==='last-trials-review'")
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    page.locator('#pause-btn').click()
    page.locator('#challenge-panel > summary').click()
    page.locator(f'#challenge-entries a[href*="challenge={trial}"]').click()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.challenge===id",arg=trial)
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    seed=page.locator('canvas').get_attribute('data-floor-seed')
    install_floor_tools(page,seed,trial)
    initial=state(page)
    if trial=='anvil-quittance':
        assert initial['loadout']['active']['charge']==3
        assert page.locator('#active-relic-btn').is_disabled()
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',initial)
    door(page,rooms[initial['id']]['forward'])
    arena=rooms[state(page)['id']]
    fight(page)
    assert state(page)['encounter']['wave']==3
    if trial=='anvil-quittance':
        before=state(page)
        assert before['loadout']['active']['charge']==4
        page.keyboard.press('q')
        after=state(page)
        assert after['loadout']['active']['charge']==0
        assert after['supplies']['keys']==before['supplies']['keys']+1
    for resource in ('heart','relic','spirit','cursed','bone','silver','bomb'):
        loot(page,resource)
    door(page,arena['forward'])
    guardian=rooms[state(page)['id']]
    fight(page)
    assert state(page)['encounter']['bossDefeated']
    door(page,'south' if 'north' in guardian['doors'] else 'north')
    assert page.locator('#trial-clear-overlay').is_visible()
    wait_for_saved_state(page,'the trial victory and permanent trophy','''async ([seed,id])=>{
      const {challengeDefinition}=await import('./js/content/challenges.js');
      const {eligibleRelics}=await import('./js/run/relicPools.js');
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const trial=challengeDefinition(id),db=await openRunDatabase();
      try{
        const character=trial.hero??'wayfarer';
        const {run,progress}=await readRun(db,runSlot(seed,character,id));
        const challenges=Object.keys(progress.challengeVictories??{});
        const context={floor:2,character,owned:[],veteran:false,generation:run?.current?.generation,challenges};
        return run?.current?.outcome==='complete'&&progress.challengeVictories?.[id]===run.current.attempt&&
          progress.codex?.marks?.[character]?.includes('challenge:'+id)&&
          eligibleRelics('specialty',context).some(item=>item.id===trial.rewardRelic);
      }finally{db.close();}
    }''',[seed,trial])
    print(f'{trial} was locked, opened from Pause after the prepared prerequisite, and awarded its trophy after three waves and the guardian.',flush=True)


def verify_final_enemies(page,base,seed):
    page.add_init_script('''window.enemyCueCount=0;
      if(typeof AudioContext!=='undefined'){
        const create=AudioContext.prototype.createOscillator;
        AudioContext.prototype.createOscillator=function(){
          window.enemyCueCount++;
          return create.call(this);
        };
      }''')
    page.goto(base+'/__enemy_checkpoint')
    page.evaluate('''async seed=>{
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const floor=createFloorGraph(seed);
      const run=parseRunSnapshot({attempt:seed,seed,floorNumber:1,generation:FLOOR_GENERATION,room:floor.start,
        outcome:'running',actor:{x:135,y:117},world:{x:420,y:235},health:new MortalHearts(8).exportSave(),
        inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},
        revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0});
      if(!run)throw new Error('Invalid enemy checkpoint');
      const db=await openRunDatabase();
      try{await writeRun(db,runSlot(seed),0,run);}finally{db.close();}
    }''',seed)
    page.goto(f'{base}/?seed={seed}')
    page.wait_for_function("seed=>document.querySelector('canvas').dataset.floorSeed===seed",arg=seed)
    install_floor_tools(page,seed,None)
    page.locator('#pause-btn').click()
    sound=page.locator('#enemy-sound-cues')
    assert not sound.is_checked()
    sound.check()
    page.locator('#resume-btn').click()
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    for depth in range(1,5):
        door(page,rooms[state(page)['id']]['forward'])
        if depth==4:break
        fight(page)
        for kind in ('heart','silver','spirit','bone'):
            loot(page,kind)
    room=state(page)['id']
    assert rooms[room]['encounter']['id']=='darkening-road'
    def foe(identifier):
        return next(enemy for enemy in state(page)['encounter']['enemies'] if enemy.get('variant')==identifier and enemy['alive'])
    for _ in range(100):
        step(page,ms=45)
        sweep=foe('sawtooth-revenant')
        if sweep['state']=='warning' and sweep.get('variantUses')==2:
            break
    else:
        raise AssertionError('The sawtooth did not telegraph the third sweep.')
    page.wait_for_function('window.enemyCueCount>=2')
    fight(page,stop_wave=2)
    for _ in range(45):
        step(page,ms=40)
        if foe('hinge-sentinel')['cooldown']==0:
            break
    opening=state(page)['encounter']['shots']
    assert foe('hinge-sentinel')['cooldown']==0 and foe('hinge-sentinel')['state']=='idle'
    step(page,ms=420)
    assert state(page)['encounter']['shots']==opening
    fight(page,stop_when=lambda current:any(enemy.get('variant')=='hinge-sentinel' and enemy['state']=='warning'
                                             for enemy in current['encounter']['enemies']))
    assert foe('hinge-sentinel')['state']=='warning'
    assert state(page)['encounter']['shots']==opening
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'the Hinge Sentinel warning','''async ([seed,room])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{const current=(await readRun(db,runSlot(seed))).run?.current;
        return current?.room===room&&current.encounter?.enemies.some(enemy=>enemy.variant==='hinge-sentinel'&&enemy.state==='warning');}
      finally{db.close();}
    }''',[seed,room])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    install_floor_tools(page,seed,None)
    assert sound.is_checked()
    assert foe('hinge-sentinel')['state']=='warning'
    step(page,ms=680)
    assert foe('hinge-sentinel')['state']=='recover'
    fight(page)
    bounty=next(drop for drop in state(page)['drops'] if drop['kind']=='silver')
    assert bounty['amount']==5
    print('The sweep emitted sound cues. The Hinge Sentinel waited until struck, restored its warning through release and paid a two-silver bounty.',flush=True)


def verify_last_relics(page,base):
    seeds=['unstruck-12','unstruck-40']
    page.goto(base+'/__last_saga_checkpoints')
    page.evaluate('''async seeds=>{
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        for(const seed of seeds){
          const floor=createFloorGraph(seed);
          const relics=['unstruck-accord','bond-peg','stone-of-broken-suns','wyrd-fang','skald-drum','hugin-lens'];
          const run=parseRunSnapshot({attempt:seed,seed,floorNumber:1,generation:FLOOR_GENERATION,room:floor.start,
            outcome:'running',actor:{x:130,y:116},world:{x:420,y:235},health:new MortalHearts(8).exportSave(),
            inventory:{silver:0,heartsRestored:0,relics},supplies:{keys:0,bombs:0},loadout:{},
            revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0});
          if(!run)throw new Error('Invalid last saga checkpoint');
          await writeRun(db,runSlot(seed),0,run);
        }
      }finally{db.close();}
    }''',seeds)
    for seed,wounded in zip(seeds,(False,True)):
        page.goto(f'{base}/?seed={seed}')
        page.wait_for_function("seed=>document.querySelector('canvas').dataset.floorSeed===seed",arg=seed)
        install_floor_tools(page,seed,None)
        rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
        door(page,rooms[state(page)['id']]['forward'])
        opening=state(page)
        if wounded:
            for _ in range(130):
                step(page,move=approach_archer(page,45),ms=45)
                if state(page)['health']['hits']>opening['health']['hits']:
                    break
            else:
                raise AssertionError('No natural archer wound in the test chamber.')
            room=opening['id']
            page.locator('#pause-btn').click()
            page.locator('#run-save-panel > summary').click()
            page.locator('#save-run-btn').click()
            wait_for_saved_state(page,'a wound in the active room','''async ([seed,room])=>{
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{const run=(await readRun(db,runSlot(seed))).run?.current;return run?.room===room&&run.chamberWounded===true;}
              finally{db.close();}
            }''',[seed,room])
            page.reload()
            page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
            install_floor_tools(page,seed,None)
        fight(page)
        after=state(page)
        assert 'burst' in projectile_seen,projectile_seen
        if wounded:
            assert after['health']['hits']>opening['health']['hits']
            assert after['protection'].get('oath',0)==0 and after['protection'].get('eternal',0)==0
        else:
            assert after['health']['hits']==opening['health']['hits']
            assert after['protection'].get('oath')==2 and after['protection'].get('eternal')==1
    print('Both fights fired bursting Soulbolts. The unwounded clear earned Oath and Eternal protection. The second clear remembered its archer wound across reload and gave neither reward.',flush=True)


def verify_forged_relics(page,base,seed):
    page.goto(base+'/__forged_checkpoint')
    page.evaluate('''async seed=>{
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const floor=createFloorGraph(seed);
      const relics=['moths-frost-votive','wyrd-fang','skald-drum','chalk-dust-remedy','eir-thread'];
      const run=parseRunSnapshot({attempt:seed,seed,floorNumber:1,generation:FLOOR_GENERATION,room:floor.start,
        outcome:'running',actor:{x:130,y:116},world:{x:420,y:235},health:new MortalHearts(8).exportSave(),
        inventory:{silver:0,heartsRestored:0,relics},supplies:{keys:0,bombs:0},loadout:{},
        revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0});
      if(!run)throw new Error('Invalid forged relic checkpoint');
      const db=await openRunDatabase();
      try{await writeRun(db,runSlot(seed),0,run);}finally{db.close();}
    }''',seed)
    page.goto(f'{base}/?seed={seed}')
    page.wait_for_function("seed=>document.querySelector('canvas').dataset.floorSeed===seed",arg=seed)
    install_floor_tools(page,seed,None)
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    for depth in range(1,9):
        door(page,rooms[state(page)['id']]['forward'])
        if depth==1:
            for _ in range(90):
                step(page,move=approach_archer(page,63),ms=45)
                current=state(page)
                if any((enemy.get('elements') or {}).get('effects',{}).get('ice',{}).get('stacks')==2
                       for enemy in current['encounter']['enemies']):
                    assert current['boltCount']==0
                    break
            else:
                raise AssertionError('Rime Moth never chilled an opponent before firing.')
        fight(page)
        if depth==2:
            current=state(page)
            prop=current['prop']
            assert prop['kind']=='crate'
            if prop['hp']>0:
                navigate(page,prop['point'],'prop')
                before=state(page)['protection']['spirit']
                at=state(page)
                step(page,aim=[prop['point']['x']-at['x'],prop['point']['y']-at['y']],ms=600)
                assert state(page)['prop']['hp']==0
                assert state(page)['protection']['spirit']==before+1
            else:
                assert current['protection']['spirit']>=1
        for kind in ('heart','relic','silver','key','bomb','spirit','bone'):
            loot(page,kind)
    current=state(page)
    gear=next(drop for drop in current['drops'] if not drop['collected'] and
              (drop.get('equipment') or {}).get('id')=='boreal-pack')
    navigate(page,gear,'offer')
    page.locator('#use-supply-btn').click()
    before=state(page)
    assert before['loadout']['active']=={'slot':'active','id':'boreal-pack','charge':4}
    page.keyboard.press('q')
    after=state(page)
    assert after['loadout']['active']['charge']==0
    assert all(after['supplies'][item]==before['supplies'][item]+1 for item in ('keys','bombs'))
    page.keyboard.press('q')
    assert state(page)['supplies']==after['supplies']
    room=after['id']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'the spent Boreal Pack','''async ([seed,room,amounts])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{const current=(await readRun(db,runSlot(seed))).run?.current;
        return current?.room===room&&current.loadout.active?.id==='boreal-pack'&&current.loadout.active.charge===0&&
          current.supplies.keys===amounts.keys&&current.supplies.bombs===amounts.bombs;}
      finally{db.close();}
    }''',[seed,room,after['supplies']])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    assert state(page)['loadout']['active']['charge']==0
    assert state(page)['supplies']==after['supplies']
    print('The Rime Moth chilled an enemy before firing, Chalk and Stitch granted Spirit on a broken crate, and the earned Boreal Pack granted supplies once and kept its spent charge after reload.',flush=True)


def verify_talisman(page,seed):
    install_floor_tools(page,seed,None)
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    use=page.locator('#use-supply-btn')
    for depth in range(1,6):
        door(page,rooms[state(page)['id']]['forward'])
        fight(page)
        current=state(page)
        assert rooms[current['id']]['depth']==depth
        if depth in (2,4):
            gear=next(drop for drop in current['drops'] if not drop['collected'] and
                      (drop.get('equipment') or {}).get('slot')=='talisman')
            token='gilt-thread' if depth==2 else 'ash-signet'
            assert gear['equipment']['id']==token
            navigate(page,gear,'offer')
            if depth==4:
                assert 'Soulbolts apply Fire' in page.locator('[data-relic-effect]').inner_text()
            use.click()
            current=state(page)
            assert current['loadout']['talisman']['id']==token
            swapped=next(drop for drop in current['drops'] if drop['id']==gear['id'])
            if depth==2:
                assert swapped['collected']
            else:
                assert ('gilt-thread',False)==(swapped['equipment']['id'],swapped['collected'])
                prop=current['prop']
                assert prop['hp']>0
                navigate(page,prop['point'],'prop')
                before=state(page)['inventory']['silver']
                page.keyboard.press('b')
                assert state(page)['bombState']=='fuse'
                step(page,ms=1030)
                assert state(page)['prop']['hp']==0
                assert state(page)['inventory']['silver']==before+1
        for kind in ('relic','silver','heart','spirit','bone','key','bomb'):
            loot(page,kind)
    assert 'fire' in elemental_seen,elemental_seen
    room=state(page)['id']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'the equipped Ash Signet','''async ([seed,room])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{const {run,progress}=await readRun(db,runSlot(seed));return run?.current?.room===room&&
        run.current.loadout.talisman?.id==='ash-signet'&&progress.codex?.items.includes('ash-signet');}
      finally{db.close();}
    }''',[seed,room])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    assert state(page)['loadout']['talisman']['id']=='ash-signet'
    page.locator('#pause-btn').click()
    page.locator('#saga-codex-panel > summary').click()
    page.locator('#codex-category').select_option('items')
    page.get_by_text('Ash Signet',exact=True).wait_for()
    print('Found the Ash Signet in normal combat, exchanged Gilt Thread, earned silver from a real bomb and landed Fire Soulbolts. The talisman and Codex discovery survived reload.',flush=True)


def verify_unwritten_forms(page,base):
    seed='ash-rite-38'
    page.goto(base+'/__forms_checkpoint')
    page.evaluate('''async seed=>{
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const floor=createFloorGraph(seed);
      const relics=['briar-thimble','hedgerow-flint','nettle-cup','bell-iron','ringing-yoke','iron-songbook',
        'dawnwicks-seal','morning-net','milk-glass-pin'];
      const run=parseRunSnapshot({attempt:seed,seed,floorNumber:1,generation:FLOOR_GENERATION,room:floor.start,
        outcome:'running',actor:{x:130,y:116},world:{x:420,y:235},health:new MortalHearts(6).exportSave(),
        inventory:{silver:0,heartsRestored:0,relics},supplies:{keys:0,bombs:0},loadout:{},
        revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0});
      if(!run)throw new Error('Invalid Unwritten form checkpoint');
      const db=await openRunDatabase();
      try{await writeRun(db,runSlot(seed),0,run);}finally{db.close();}
    }''',seed)
    page.goto(f'{base}/?seed={seed}')
    page.wait_for_function("seed=>document.querySelector('canvas').dataset.floorSeed===seed",arg=seed)
    install_floor_tools(page,seed,None)
    forms={'thorncrown','ironchorus','dawnward'}
    assert forms<=set(state(page)['transformations'])
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,rooms[state(page)['id']]['forward'])
    before=state(page)
    assert before['protection']['spirit']==0
    for _ in range(150):
        step(page,move=approach_archer(page,52),ms=45)
        current=state(page)
        if current['health']['units']<before['health']['units']:
            assert any((enemy.get('elements') or {}).get('effects',{}).get('poison',{}).get('stacks')==2
                       for enemy in current['encounter']['enemies']),current
            break
    else:
        raise AssertionError('No close-range wound before attacking.')
    step(page,ms=17)
    fight(page)
    current=state(page)
    assert {'pierce','bounce'}<=projectile_seen,projectile_seen
    assert current['protection']['spirit']==1
    room=current['id']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'all three Unwritten forms','''async ([seed,room])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{const {run}=await readRun(db,runSlot(seed));return run?.current?.room===room&&run.current.health.protection.spirit===1;}
      finally{db.close();}
    }''',[seed,room])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    assert forms<=set(state(page)['transformations'])
    assert state(page)['protection']['spirit']==1
    print('A wound poisoned a nearby foe before any Soulbolt fired. Combat showed piercing and ricochet, and the clear granted Spirit protection that survived reload with all three forms.',flush=True)


def verify_broken_fates_forms(page,base):
    seed='broken-fates-forms'
    page.goto(base+'/__forms_checkpoint')
    page.evaluate('''async seed=>{
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const floor=createFloorGraph(seed);
      const snapshot={attempt:seed,seed,floorNumber:1,generation:FLOOR_GENERATION,room:floor.start,
        outcome:'running',actor:{x:130,y:116},world:{x:420,y:235},health:new MortalHearts(6).exportSave(),
        inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},
        revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
      const relics=['ferry-signet','bent-oarlock','well-of-voices','threshold-clasp','sentry-signet','bond-peg',
        'skybound-sash','blue-cloud-ring','rain-in-the-ash'];
      const db=await openRunDatabase();
      try{
        for(const [variant,kit] of [['plain',[]],['forms',relics]]){
          const id=seed+'-'+variant;
          const run=parseRunSnapshot({...snapshot,attempt:id,seed:id,inventory:{...snapshot.inventory,relics:kit}});
          if(!run)throw new Error('Invalid transformation checkpoint');
          await writeRun(db,runSlot(id),0,run);
        }
      }finally{db.close();}
    }''',seed)
    speed={}
    for variant in ('plain','forms'):
        run_seed=f'{seed}-{variant}'
        page.goto(f'{base}/?seed={run_seed}')
        page.wait_for_function("seed=>document.querySelector('canvas').dataset.floorSeed===seed",arg=run_seed)
        if page.locator('#guide-start-btn').is_visible():
            page.locator('#guide-start-btn').click()
        install_floor_tools(page,run_seed,None)
        before=state(page)
        step(page,move=(1,0),ms=125)
        after=state(page)
        speed[variant]=(after['x']-before['x'])/(after['physicsTick']-before['physicsTick'])
        step(page,ms=25)
    assert 1.1 < speed['forms']/speed['plain'] < 1.18,speed
    forms={'ferryman','oathkeeper','stormstride'}
    assert forms<=set(state(page)['transformations'])
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,rooms[state(page)['id']]['forward'])
    fight(page)
    assert state(page)['protection']['oath']==1
    assert 'spectral' in elemental_seen,elemental_seen
    assert 'lightning' in elemental_seen,elemental_seen
    before=state(page)
    pile=next(drop for drop in before['drops'] if drop['kind']=='silver' and not drop['collected'])
    loot(page,'silver')
    assert state(page)['inventory']['silver']==before['inventory']['silver']+pile['amount']+1
    room=state(page)['id']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    wait_for_saved_state(page,'the Oathkeeper’s quarter','''async ([seed,room])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed));
        return run?.current?.room===room&&run.current.health.protection.oath===1;
      }finally{db.close();}
    }''',[run_seed,room])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    assert forms<=set(state(page)['transformations'])
    assert state(page)['protection']['oath']==1
    print('Stormstride increased walking speed, the Ferryman collected bonus silver, and Oathkeeper protection survived reload.',flush=True)


def clear_unlock_realm(page,seed,realm,expected_guardian=None):
    install_floor_tools(page,seed,realm)
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,graph[state(page)['id']]['forward'])
    for _ in range(8):
        room=graph[state(page)['id']]
        fight(page)
        for item in ('relic','silver','heart','bomb','spirit','cursed','bone'):
            loot(page,item)
        door(page,room['forward'])
    guard=graph[state(page)['id']]
    if expected_guardian:
        assert guard['boss']==expected_guardian
    fight(page)
    door(page,'south' if 'north' in guard['doors'] else 'north')
    wait_for_saved_state(page,f'the {realm} realm victory','''async ([seed,realm])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return !!(await readRun(db,runSlot(seed,'wayfarer',undefined,realm))).progress.realmVictories?.[realm];}
      finally{db.close();}
    }''',[seed,realm])


def play_serpents_coil(page,base,seed,hero):
    side_seed='climb-3'
    page.locator('#pause-btn').click()
    realm_link=page.locator('[data-realm-link="jotunheim"]')
    assert realm_link.is_visible() and 'realm=jotunheim' in realm_link.get_attribute('href')
    side_url=realm_link.get_attribute('href')
    page.goto(f'{base}/{side_url}&seed={side_seed}')
    page.wait_for_function("document.querySelector('canvas').dataset.realm==='jotunheim'")
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    clear_unlock_realm(page,side_seed,'jotunheim')
    page.goto(f'{base}/?{urlencode({"seed":seed})}')
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='rootvault'")
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    earn_hel_ending(page,seed,'WORLD SERPENT MAW')
    page.locator('#trial-new-run-btn').click()
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='rootvault'")
    if hero!='wayfarer':
        choose_character(page,hero)
    install_floor_tools(page,seed,None,'serpents-coil')
    guardian=clear_campaign_chapter(page,'rootvault','midgard')
    door(page,'south' if 'north' in guardian['doors'] else 'north')
    clear_campaign_chapter(page,'ashen-vault','midgard')
    original=page.viewport_size
    page.set_viewport_size({'width':600,'height':320})
    step(page,ms=150)
    route_status=page.locator('[data-run-status]')
    assert all(label in route_status.inner_text() for label in ('HEL DESCENT','SKY STAIR','WORLD SERPENT MAW'))
    assert route_status.evaluate('element=>element.scrollWidth<=element.clientWidth&&element.scrollHeight<=element.clientHeight')
    page.set_viewport_size(original)
    page.wait_for_function('''() => {
      const bounds=document.querySelector('canvas').parentElement.getBoundingClientRect();
      return Math.abs(window.__floorAudit().roomHeight-420*bounds.height/bounds.width)<0.001;
    }''',polling=100)
    step(page,ms=150)
    available=page.evaluate('''state=>{
      const {campaignExits}=window.floorTools;
      return campaignExits(state).find(exit=>exit.edge?.branch==='serpents-coil')?.direction;
    }''',state(page))
    assert available in state(page)['alternateGates']
    current=state(page)
    point=page.evaluate('([state,direction])=>window.floorTools.roomDoors(state).find(door=>door.direction===direction).point',
                        [current,available])
    if (current['x']-point['x'])**2+(current['y']-point['y'])**2<16**2:
        retreat={'west':[1,0],'east':[-1,0],'north':[0,1],'south':[0,-1]}
        step(page,move=retreat[available],ms=230)
    door(page,available)
    wait_for_saved_state(page,'the Serpent’s Gullet entry','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed,hero));
        return run?.current?.branch==='serpents-coil'&&run.current.floorNumber===3;
      }finally{db.close();}
    }''',[seed,hero])
    page.reload()
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='serpent-gullet'")
    install_floor_tools(page,seed,None,'serpents-coil')
    for chapter,boss in (('serpent-gullet','jaws-warden'),('serpent-heart','jormungandr')):
        assert state(page)['chapter']==chapter
        rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
        door(page,rooms[state(page)['id']]['forward'])
        observed_drift=False
        for _ in range(34):
            before=state(page)
            step(page,ms=150)
            after=state(page)
            if before['serpentCurrent']>=32 and after['x']>before['x']+1:
                observed_drift=True
                break
        assert observed_drift,'The flow never displaced the idle actor'
        for _ in range(8):
            room=rooms[state(page)['id']]
            fight(page)
            for item in ('relic','silver','heart','key','bomb','spirit','cursed','bone','balm'):
                loot(page,item)
            door(page,room['forward'])
        guardian=rooms[state(page)['id']]
        assert guardian['boss']==boss
        fight(page)
        door(page,'south' if 'north' in guardian['doors'] else 'north')
        print(f'{hero} rode the current through {chapter} and defeated {boss}.',flush=True)
    assert page.locator('#clear-heading').inner_text()=='The Serpent’s Coil'
    wait_for_saved_state(page,'the Serpent’s Coil ending and hero mark','''async ([seed,hero])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(seed,hero));
        return run?.current?.outcome==='complete'&&progress.endingVictories?.['serpents-coil']===run.current.attempt&&
          progress.codex?.marks?.[hero]?.includes('route:serpents-coil');
      }finally{db.close();}
    }''',[seed,hero])
    page.locator('#trial-new-run-btn').click()
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='rootvault'")
    assert state(page)['character']==hero and 'broken-coil' in state(page)['inventory']['relics']
    print(f'{hero} saved The Serpent’s Coil and carried the Broken Coil into a new descent.',flush=True)


def play_fatebound(page,base):
    seed='fatebound-save'
    page.goto(f'{base}/?seed={seed}&difficulty=fatebound')
    page.wait_for_function("seed=>document.querySelector('canvas').dataset.floorSeed===seed",arg=seed)
    assert 'difficulty=' not in page.url
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    wait_for_saved_state(page,'the standard campaign checkpoint','''async seed=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return (await readRun(db,runSlot(seed))).run?.current?.room==='0,0';}
      finally{db.close();}
    }''',seed)
    boss=page.evaluate('''async seed=>{
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {HostileEncounter}=await import('./js/enemies/encounters.js');
      const {makeChamberWorld}=await import('./js/run/roomGeometry.js');
      const {makeRootvaultWorld}=await import('./js/physics/world.js');
      const {placeFloorDoors}=await import('./js/run/floorDoors.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const health=new MortalHearts(9);health.grantProtection('spirit',8);
        const snapshot=(name,branch,floorNumber,difficulty)=>{
          const floor=createFloorGraph(name,floorNumber,undefined,FLOOR_GENERATION,branch,difficulty);
          const room=floor.rooms[floor.boss],arrival=Object.keys(room.doors)[0];
          const world=room.geometry?makeChamberWorld(room.geometry):makeRootvaultWorld(420,235);
          const actor=placeFloorDoors(world,[arrival])[0].arrival;
          const encounter=difficulty?new HostileEncounter(world,'warden',actor,undefined,arrival,room.boss).exportSave():undefined;
          return parseRunSnapshot({attempt:name,seed:name,branch,difficulty,floorNumber,generation:FLOOR_GENERATION,
            room:room.id,boss:room.boss,outcome:difficulty?'running':'complete',actor,world:{x:world.width,y:world.height},
            health:health.exportSave(),inventory:{silver:10,heartsRestored:0,
              relics:['wyrd-fang','ash-anchor','hugin-lens','eir-thread','shieldroot','raven-hoard']},
            supplies:{keys:1,bombs:2},loadout:{},revealed:[],hoardUnlocked:false,cleared:difficulty?[]:[[room.id,[]]],
            currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0,encounter,
            discoveries:{items:[],seen:[],defeated:[],rooms:16,seconds:128}});
        };
        const crowned=snapshot('fatebound-crown-prerequisite','crown',7,undefined);
        const hard=snapshot(seed,undefined,3,'fatebound');
        if(!crowned||!hard)throw new Error('Invalid Fatebound test entry');
        await writeRun(db,runSlot(crowned.seed),0,crowned);
        await writeRun(db,runSlot(seed,'wayfarer',undefined,undefined,'fatebound'),0,hard);
        return hard.room;
      }finally{db.close();}
    }''',seed)
    page.reload()
    page.wait_for_function("document.querySelector('canvas').dataset.floorRoom==='0,0'")
    page.locator('#pause-btn').click()
    link=page.locator('[data-fatebound-entry]')
    link.evaluate("link=>{for(let e=link.parentElement;e;e=e.parentElement){if(e.matches('details'))e.open=true;}}")
    link.click()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.difficulty==='fatebound'&&document.querySelector('canvas').dataset.floorRoom===id",arg=boss)
    assert state(page)['encounter']['bossId']=='hel-unveiled'
    page.locator('#pause-btn').click()
    page.locator('#run-mode-link').click()
    page.wait_for_url('**mode=first-soul**')
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    page.locator('#pause-btn').click()
    page.locator('#run-mode-link').click()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.difficulty==='fatebound'&&document.querySelector('canvas').dataset.floorRoom===id",arg=boss)
    install_floor_tools(page,seed,None,difficulty='fatebound')
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    fight(page)
    door(page,'south' if 'north' in rooms[boss]['doors'] else 'north')
    assert page.locator('#clear-heading').inner_text()=='Hel’s Dominion'
    wait_for_saved_state(page,'the separate Fatebound result','''async seed=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const standard=await readRun(db,runSlot(seed));
        const {run,progress}=await readRun(db,runSlot(seed,'wayfarer',undefined,undefined,'fatebound'));
        const record=progress.fateboundRecords?.wayfarer?.['hels-dominion'];
        return standard.run?.current?.room==='0,0'&&run?.current?.outcome==='complete'&&run.current.boss==='hel-unveiled'&&
          progress.codex?.marks?.wayfarer?.includes('fatebound:hels-dominion')&&record?.attempt===run.current.attempt&&record.seconds>=128;
      }finally{db.close();}
    }''',seed)
    print('Fatebound opened after the Crown, returned from First Soul to the same hard checkpoint, and recorded a Hel Unveiled win separately.',flush=True)


def play_first_thread(page,base):
    checkpoints=page.evaluate('''async ()=>{
      const {createFloorGraph}=await import('./js/run/floorGraph.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const health=new MortalHearts(9);
      health.grantProtection('spirit',8);
      const db=await openRunDatabase();
      try{
        const found=[];
        for(const [seed,depth,branch,outcome] of [
          ['thread-crown-mark',7,'crown','complete'],['thread-entry',7,'crown','running'],
          ['thread-hel-object',3,undefined,'running'],['thread-coil-object',4,'serpents-coil','running'],
          ['thread-crown-object',7,'crown','running']
        ]){
          const floor=createFloorGraph(seed,depth,undefined,45,branch);
          const secret=Object.values(floor.rooms).find(room=>room.kind==='secret');
          const collect=seed.endsWith('-object');
          const room=collect?Object.values(secret.doors)[0]:floor.boss;
          const snapshot=parseRunSnapshot({attempt:seed,seed,branch,floorNumber:depth,generation:45,
            room,boss:floor.rooms[room].boss,outcome,actor:{x:170,y:125},world:{x:420,y:235},health:health.exportSave(),
            inventory:{silver:10,heartsRestored:0,relics:['wyrd-fang','ash-anchor','hugin-lens','eir-thread','shieldroot','raven-hoard']},
            supplies:{keys:1,bombs:3},loadout:{},revealed:[],hoardUnlocked:false,cleared:[[room,[]]],currentDrops:[],
            propHp:[],chamberSeconds:0,chamberContacts:0});
          if(!snapshot)throw new Error('Invalid First Thread checkpoint');
          await writeRun(db,runSlot(seed),0,snapshot);
          if(collect)found.push({seed,branch,room,secret:secret.id,object:secret.relic.id});
        }
        return found;
      }finally{db.close();}
    }''')
    entry_seed='thread-entry'
    page.goto(f'{base}/?seed={entry_seed}')
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='yggdrasil-crown'")
    assert not state(page)['alternateGates']
    for found in checkpoints:
        page.goto(f"{base}/?seed={found['seed']}")
        page.wait_for_function("room=>document.querySelector('canvas').dataset.floorRoom===room",arg=found['room'])
        install_floor_tools(page,found['seed'],None,found.get('branch'),generation=45)
        rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
        opening=next(direction for direction,destination in rooms[found['room']]['doors'].items()
                     if destination==found['secret'])
        door(page,opening,'near')
        assert not state(page)['secretRevealed']
        page.keyboard.press('b')
        step(page,ms=1050)
        assert state(page)['secretRevealed']==1
        if state(page)['id']!=found['secret']:
            door(page,opening)
        assert state(page)['id']==found['secret']
        loot(page,'relic')
        assert found['object'] in state(page)['inventory']['relics']
        wait_for_saved_state(page,found['object'],'''async ([seed,id])=>{
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const {run,progress}=await readRun(db,runSlot(seed));
            return run?.current?.inventory.relics.includes(id)&&progress.threadObjects?.[id]===run.current.attempt;
          }finally{db.close();}
        }''',[found['seed'],found['object']])
        print(f"Opened the cracked wall and recorded {found['object']}.",flush=True)
    page.goto(f'{base}/?seed={entry_seed}')
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='yggdrasil-crown'")
    install_floor_tools(page,entry_seed,None,'first-thread',generation=45)
    [entry]=state(page)['alternateGates']
    door(page,entry)
    for chapter,realm,boss in (('unspun-forge','svartalfheim','keeper-of-the-first-anvil'),
                               ('green-before-light','vanaheim','seed-without-shadow')):
        page.locator('#pause-btn').click()
        assert page.locator('[data-crown-memory]').is_visible()
        page.locator('#resume-btn').click()
        defeated=clear_campaign_chapter(page,chapter,realm)
        assert defeated['boss']==boss
        door(page,'south' if 'north' in defeated['doors'] else 'north')
        print(f'Cleared {chapter} through normal combat.',flush=True)
    assert page.locator('#clear-heading').inner_text()=='FIRST THREAD TRAVERSED'
    wait_for_saved_state(page,'the First Thread route mark','''async seed=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(seed));
        return run?.current?.outcome==='complete'&&progress.routeVictories?.['first-thread']===run.current.attempt&&
          !Object.values(progress.endingVictories??{}).includes(run.current.attempt);
      }finally{db.close();}
    }''',entry_seed)
    print('The First Thread required all three objects and recorded the cleared route.',flush=True)


def verify_loom_backup(page, fresh_page, base):
    seed='loom-backup-qualification'
    page.goto(base+'/__loom_backup')
    room=page.evaluate('''async seed=>{
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {makeChamberWorld}=await import('./js/run/roomGeometry.js');
      const {placeFloorDoors}=await import('./js/run/floorDoors.js');
      const {HostileEncounter}=await import('./js/enemies/encounters.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const branch='first-thread',floorNumber=10;
      const floor=createFloorGraph(seed,floorNumber,undefined,FLOOR_GENERATION,branch);
      const room=floor.rooms[floor.boss],world=makeChamberWorld(room.geometry);
      const direction=Object.keys(room.doors)[0],actor=placeFloorDoors(world,[direction])[0].arrival;
      const health=new MortalHearts(8);
      health.grantProtection('spirit',6);
      const fight=new HostileEncounter(world,'warden',actor,undefined,direction,room.boss);
      const enemy=fight.enemies[0];
      fight.hitAt(enemy,2,enemy.hp-21,{x:1,y:0});
      if(fight.snapshot.bossPhase!==4)throw new Error('The Weaver did not enter phase four');
      const checkpoint=parseRunSnapshot({attempt:seed,seed,branch,floorNumber,generation:FLOOR_GENERATION,
        room:room.id,boss:room.boss,outcome:'running',actor,world:{x:world.width,y:world.height},
        health:health.exportSave(),inventory:{silver:13,heartsRestored:0,
          relics:['wyrd-fang','ash-anchor','hugin-lens','quenched-rivet','loom-witness']},
        supplies:{keys:1,bombs:1},loadout:{},revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],
        propHp:[],chamberSeconds:0,chamberContacts:0,encounter:fight.exportSave()});
      if(!checkpoint)throw new Error('The phase-four checkpoint failed validation');
      const db=await openRunDatabase();
      try{await writeRun(db,runSlot(seed),0,checkpoint);}finally{db.close();}
      return room;
    }''',seed)
    url=f'{base}/?seed={seed}'
    page.goto(url)
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='unwritten-loom'")
    assert state(page)['encounter']['bossPhase']==4
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    page.wait_for_function("document.querySelector('[data-save-status]').textContent==='Run saved on this device.'")
    with page.expect_download() as transfer:
        page.locator('#export-run-btn').click()
    backup=Path(transfer.value.path()).read_bytes()
    fresh_page.goto(url)
    fresh_page.wait_for_function("document.querySelector('canvas').dataset.floorRoom==='0,0'")
    start=fresh_page.locator('#guide-start-btn')
    if start.is_visible():
        start.click()
    fresh_page.locator('#pause-btn').click()
    fresh_page.locator('#run-save-panel > summary').click()
    fresh_page.locator('#import-run-file').set_input_files({'name':'loom.json','mimeType':'application/json','buffer':backup})
    fresh_page.wait_for_function("document.querySelector('canvas').dataset.chapter==='unwritten-loom'")
    restored=state(fresh_page)
    assert restored['encounter']['bossPhase']==4 and restored['inventory']['silver']==13
    install_floor_tools(fresh_page,seed,None,'first-thread')
    fight(fresh_page)
    door(fresh_page,'south' if 'north' in room['doors'] else 'north')
    assert fresh_page.locator('#clear-heading').inner_text()=='The First Thread Unbound'
    wait_for_saved_state(fresh_page,'the ending earned after porting the live checkpoint','''async seed=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(seed));
        return run?.current?.outcome==='complete'&&progress.endingVictories?.['first-thread-unbound']===seed;
      }finally{db.close();}
    }''',seed)
    print('Exported the live fourth phase, imported it on a fresh profile, then earned and saved the seventh ending.',flush=True)


def play_unwritten_loom(page,base):
    seed='the-loom-qualification'
    page.goto(base+'/__loom_checkpoint')
    guardian=page.evaluate('''async seed=>{
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const branch='first-thread',floorNumber=9;
      const floor=createFloorGraph(seed,floorNumber,undefined,FLOOR_GENERATION,branch);
      const health=new MortalHearts(11);
      health.grantProtection('spirit',12);
      const room=floor.rooms[floor.boss];
      const checkpoint=parseRunSnapshot({attempt:seed,seed,branch,floorNumber,generation:FLOOR_GENERATION,
        room:room.id,boss:room.boss,outcome:'running',actor:{x:170,y:125},world:{x:420,y:235},
        health:health.exportSave(),inventory:{silver:15,heartsRestored:0,
          relics:['wyrd-fang','ash-anchor','hugin-lens','eir-thread','shieldroot','raven-hoard','quenched-rivet']},
        supplies:{keys:2,bombs:3},loadout:{},revealed:[],hoardUnlocked:false,cleared:[[room.id,[]]],currentDrops:[],
        propHp:[],chamberSeconds:0,chamberContacts:0});
      if(!checkpoint)throw new Error('Invalid Loom entry checkpoint');
      const db=await openRunDatabase();
      try{await writeRun(db,runSlot(seed),0,checkpoint);}finally{db.close();}
      return room;
    }''',seed)
    page.goto(f'{base}/?seed={seed}')
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='green-before-light'")
    install_floor_tools(page,seed,None,'first-thread')
    door(page,'south' if 'north' in guardian['doors'] else 'north')
    assert state(page)['chapter']=='unwritten-loom'
    page.locator('#pause-btn').click()
    assert 'first shuttle empty' in page.locator('[data-crown-memory]').inner_text()
    page.locator('#resume-btn').click()
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    secret=next(room for room in rooms.values() if room['kind']=='secret')
    found=False

    def find_witness(room,_):
        nonlocal found
        opening=next((direction for direction,neighbor in room['doors'].items() if neighbor==secret['id']),None)
        if opening is None:
            return
        door(page,opening,'near')
        assert not state(page)['secretRevealed']
        page.keyboard.press('b')
        step(page,ms=1050)
        if state(page)['id']!=secret['id']:
            door(page,opening)
        assert state(page)['id']==secret['id']
        loot(page,'relic')
        assert 'loom-witness' in state(page)['inventory']['relics']
        door(page,next(iter(secret['doors'])))
        found=True

    defeated=clear_campaign_chapter(page,'unwritten-loom','asgard',on_clear=find_witness)
    assert found and defeated['boss']=='unbound-weaver'
    door(page,'south' if 'north' in defeated['doors'] else 'north')
    assert page.locator('#clear-heading').inner_text()=='The First Thread Unbound'
    assert 'names they chose' in page.locator('#ending-epilogue').inner_text()
    assert 'THREAD UNBROKEN' in page.locator('#ending-reward').inner_text()
    wait_for_saved_state(page,'the seventh ending, Codex mark and hidden relic','''async seed=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(seed));
        const attempt=run?.current?.attempt;
        return run?.current?.outcome==='complete'&&run.current.inventory.relics.includes('loom-witness')&&
          progress.endingVictories?.['first-thread-unbound']===attempt&&
          progress.codex.marks?.wayfarer?.includes('ending:first-thread-unbound')&&
          progress.codex.history?.some(result=>result.attempt===attempt&&result.ending==='first-thread-unbound');
      }finally{db.close();}
    }''',seed)
    page.goto(f'{base}/?seed=loom-reward-fresh')
    page.wait_for_function("document.querySelector('canvas').dataset.floorSeed==='loom-reward-fresh'")
    assert 'thread-unbroken' in state(page)['inventory']['relics']
    page.reload()
    page.wait_for_function("document.querySelector('canvas').dataset.floorSeed==='loom-reward-fresh'")
    assert 'thread-unbroken' in state(page)['inventory']['relics']
    print('Found the Loom Witness, defeated the Weaver, recorded the seventh ending and kept Thread Unbroken after reload.',flush=True)


def play_crown(page,base):
    seed='crown-qualification'
    page.goto(base+'/__crown_checkpoint')
    guardian=page.evaluate('''async seed=>{
      const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
      const {MortalHearts}=await import('./js/health/mortalHearts.js');
      const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
      const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
      const health=new MortalHearts(8);
      health.grantProtection('spirit',6);
      const db=await openRunDatabase();
      try{
        for(const [name,branch,outcome] of [
          ['throne-prerequisite','asgard','complete'],['coil-prerequisite','serpents-coil','complete'],[seed,'asgard','running']
        ]){
          const floor=createFloorGraph(name,4,undefined,FLOOR_GENERATION,branch),room=floor.boss;
          const snapshot=parseRunSnapshot({attempt:name,seed:name,branch,floorNumber:4,generation:FLOOR_GENERATION,
            room,boss:floor.rooms[room].boss,outcome,actor:{x:190,y:125},world:{x:420,y:235},health:health.exportSave(),
            inventory:{silver:10,heartsRestored:0,relics:['wyrd-fang','ash-anchor','hugin-lens','eir-thread','shieldroot','raven-hoard']},
            supplies:{keys:1,bombs:2},loadout:{},revealed:[],hoardUnlocked:false,cleared:[[room,[]]],currentDrops:[],
            propHp:[],chamberSeconds:0,chamberContacts:0});
          if(!snapshot)throw new Error('Invalid Crown entry checkpoint');
          await writeRun(db,runSlot(name),0,snapshot);
        }
        return createFloorGraph(seed,4,undefined,FLOOR_GENERATION,'asgard').boss;
      }finally{db.close();}
    }''',seed)
    page.goto(f'{base}/?seed={seed}')
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=guardian)
    install_floor_tools(page,seed,None,'crown')
    [entry]=state(page)['alternateGates']
    door(page,entry)
    assert state(page)['chapter']=='unwoven-halls'
    wait_for_saved_state(page,'the reverse route entry','''async seed=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed));
        return run?.current?.branch==='crown'&&run.current.floorNumber===5;
      }finally{db.close();}
    }''',seed)
    page.reload()
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='unwoven-halls'")
    install_floor_tools(page,seed,None,'crown')
    for chapter,realm,boss in (('unwoven-halls','helheim','root-of-gjoll'),('fading-vault','midgard','furnace-of-memory'),
                               ('yggdrasil-crown','midgard','odin-unbound')):
        landed=state(page)
        rooms=page.evaluate('state=>window.floorTools.rooms(state)',landed)
        assert rooms[landed['id']]['forward']=='west'
        page.locator('#pause-btn').click()
        memory=page.locator('[data-crown-memory]')
        assert memory.is_visible() and memory.inner_text()
        if chapter=='fading-vault':
            assert 'Vargr' in memory.inner_text()
        page.locator('#resume-btn').click()
        defeated=clear_campaign_chapter(page,chapter,realm)
        assert defeated['boss']==boss
        door(page,'south' if 'north' in defeated['doors'] else 'north')
        print(f'Reversed through {chapter} and defeated {boss}.',flush=True)
    assert page.locator('#clear-heading').inner_text()=='Crown of Yggdrasil'
    assert 'living ends' in page.locator('#ending-epilogue').inner_text()
    wait_for_saved_state(page,'the Crown ending and route marks','''async seed=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(seed));
        return run?.current?.outcome==='complete'&&progress.endingVictories?.['crown-of-yggdrasil']===run.current.attempt&&
          progress.routeVictories?.crown===run.current.attempt&&progress.codex?.marks?.wayfarer?.includes('ending:crown-of-yggdrasil');
      }finally{db.close();}
    }''',seed)
    page.goto(f'{base}/?seed=crown-reward-new')
    page.wait_for_function("document.querySelector('canvas').dataset.floorSeed==='crown-reward-new'")
    assert 'rootkeepers-clasp' in state(page)['inventory']['relics']
    print('Crown of Yggdrasil recorded both completion marks and granted the Rootkeeper’s Clasp in a new descent.',flush=True)


def play_asgard(page,seed,celestial=False):
    earn_hel_ending(page,seed,'SKY STAIR')

    page.locator('#trial-new-run-btn').click()
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='rootvault'")
    install_floor_tools(page,seed,None,'asgard')
    guardian=clear_campaign_chapter(page,'rootvault','midgard')
    door(page,'south' if 'north' in guardian['doors'] else 'north')
    clear_campaign_chapter(page,'ashen-vault','midgard')
    [sky_stair]=state(page)['alternateGates']
    assert 'SKY STAIR' in page.locator('[data-run-status]').inner_text()
    door(page,sky_stair)
    wait_for_saved_state(page,'the Asgard entry','''async seed => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed));
        return run?.current?.branch==='asgard'&&run.current.floorNumber===3;
      }finally{db.close();}
    }''',arg=seed)
    page.reload()
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='shattered-causeway'")
    install_floor_tools(page,seed,None,'asgard')
    rewards={}
    for chapter,boss in (('shattered-causeway','sky-stair-keeper'),('valaskjalf','odins-echo')):
        completed=False
        def visit_sanctuary(host,rooms):
            nonlocal completed
            for direction,location in host['doors'].items():
                shrine=rooms[location]
                if shrine['kind']!='celestial-sanctuary':
                    continue
                action=shrine['celestial']
                key,prize,expected_boss=('sun-lens','meridian-sigil','meridian-sentinel') if action=='meridian-sanctuary' else (
                    'star-lens','advocates-orbit','vault-advocate')
                direction_to_court=next(direction for direction,target in shrine['doors'].items() if rooms[target]['kind']=='celestial-guardian')
                door(page,direction)
                door(page,direction_to_court,'near')
                assert state(page)['id']==shrine['id'] and key not in state(page)['inventory']['relics']
                before,after=use_station(page,action)
                assert key in after['inventory']['relics']
                if chapter=='shattered-causeway':
                    assert after['inventory']['silver']==before['inventory']['silver']-6
                else:
                    assert 'meridian-sigil' in before['inventory']['relics']
                    assert after['inventory']['silver']==before['inventory']['silver']
                page.locator('#relic-reveal-continue').click()
                wait_for_saved_state(page,f'the {action} activation','''async ([seed,key])=>{
                  const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
                  const db=await openRunDatabase();
                  try{return (await readRun(db,runSlot(seed))).run?.current?.inventory.relics.includes(key);}
                  finally{db.close();}
                }''',[seed,key])
                page.reload()
                page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=shrine['id'])
                install_floor_tools(page,seed,None,'asgard')
                door(page,direction_to_court)
                assert state(page)['encounter']['bossId']==expected_boss
                fight(page)
                loot(page,'relic')
                assert prize in state(page)['inventory']['relics']
                court=rooms[state(page)['id']]
                door(page,next(iter(court['doors'])))
                door(page,next(direction for direction,target in shrine['doors'].items() if target==host['id']))
                completed=True
                print(f'Aligned {key}, restored it after reload, and defeated {expected_boss} for {prize}.',flush=True)
        if celestial:
            rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
            visit_sanctuary(rooms[state(page)['id']],rooms)
        guardian=clear_campaign_chapter(page,chapter,'asgard',rewards,on_clear=visit_sanctuary if celestial else None)
        if celestial:
            assert completed, f'The optional sanctuary was missed in {chapter}'
        assert guardian['boss']==boss
        door(page,'south' if 'north' in guardian['doors'] else 'north')
        print(f'Cleared {chapter} and defeated {boss}.',flush=True)
    assert set(rewards)=={'hoard','shrine'},rewards
    assert page.locator('#clear-heading').inner_text()=='The Throne of Asgard'
    wait_for_saved_state(page,'Asgard’s ending, route mark, and history','''async seed => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(seed));
        const attempt=run?.current?.attempt;
        return run?.current?.outcome==='complete'&&run.current.boss==='odins-echo'
          &&progress.routeVictories?.asgard===attempt&&progress.endingVictories?.['throne-of-asgard']===attempt
          &&progress.codex?.marks?.wayfarer?.includes('route:asgard')
          &&progress.codex?.history.some(entry=>entry.attempt===attempt&&entry.ending==='throne-of-asgard');
      }finally{db.close();}
    }''',arg=seed)
    page.locator('#trial-new-run-btn').click()
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='rootvault'")
    assert 'empty-throne-seal' in state(page)['inventory']['relics']
    assert state(page)['protection']['bone']==[2]
    print('Bought an Asgard shrine relic, claimed a hoard relic, and received the ending relic in a new descent.',flush=True)


def play_lower_ferry(page,seed):
    earn_hel_ending(page,seed,'LOWER FERRY')
    page.locator('#trial-new-run-btn').click()
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='rootvault'")
    install_floor_tools(page,seed,None,'gjoll-below')
    for chapter in ('rootvault','ashen-vault'):
        guardian=clear_campaign_chapter(page,chapter,'midgard')
        door(page,'south' if 'north' in guardian['doors'] else 'north')
    clear_campaign_chapter(page,'halls-of-hel','helheim')
    choices=page.locator('[data-run-status]').inner_text()
    assert 'ENDING' in choices and 'LOWER FERRY' in choices,choices
    [ferry]=state(page)['alternateGates']
    door(page,ferry)
    wait_for_saved_state(page,'the Shore of Náströnd checkpoint','''async seed => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run}=await readRun(db,runSlot(seed));
        return run?.current?.branch==='gjoll-below'&&run.current.floorNumber===4;
      }finally{db.close();}
    }''',arg=seed)
    page.reload()
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='nastrond-shore'")
    install_floor_tools(page,seed,None,'gjoll-below')
    rewards={}
    guardian=clear_campaign_chapter(page,'nastrond-shore','helheim',rewards)
    assert guardian['boss']=='oath-eater'
    assert set(rewards)=={'shrine','hoard'},rewards
    door(page,'south' if 'north' in guardian['doors'] else 'north')
    assert page.locator('#clear-heading').inner_text()=='The Debt of Gjöll'
    wait_for_saved_state(page,'both Helheim endings and the Lower Ferry route mark','''async seed => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(seed));
        const attempt=run?.current?.attempt;
        return run?.current?.outcome==='complete'&&run.current.boss==='oath-eater'
          &&progress.endingVictories?.['hels-dominion']&&progress.endingVictories?.['debt-of-gjoll']===attempt
          &&progress.routeVictories?.['gjoll-below']===attempt&&progress.codex?.marks?.wayfarer?.includes('route:gjoll-below');
      }finally{db.close();}
    }''',arg=seed)
    page.locator('#trial-new-run-btn').click()
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='rootvault'")
    assert 'ferrymans-debt' in state(page)['inventory']['relics']
    assert state(page)['protection']['cursed']==2
    print('Took the Lower Ferry alongside the original ending door, claimed both Shore rewards, and won the Oath-Eater fight.',flush=True)
    print('Saved both endings and started with the Ferryman’s Debt relic.',flush=True)


def play_patron(page,seed,patron):
    install_floor_tools(page,seed,None)
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    start=state(page)['id']
    door(page,rooms[start]['forward'])
    divine=patron=='divine'
    action='divine-vow' if divine else 'jotunn-pledge'
    rejected='jotunn-pledge' if divine else 'divine-vow'
    label='DIVINE VOW' if divine else 'JÖTUNN COVENANT'
    pledged=False
    progress=page.locator('[data-patron-status]')
    for depth in range(1,9):
        room=rooms[state(page)['id']]
        assert room['depth']==depth
        fight(page)
        prop=state(page).get('prop')
        if prop and prop['hp']>0 and (prop['kind']=='crate' or (pledged and not divine)):
            navigate(page,prop['point'],'prop')
            if prop['kind']=='wardstone':
                hero=state(page)
                assert hero['supplies']['bombs']>0
                page.keyboard.press('b')
                assert state(page)['bombState']=='fuse'
                step(page,ms=1030)
            else:
                for _ in range(8):
                    hero=state(page)
                    if not hero['prop']['hp']:
                        break
                    step(page,aim=[prop['point']['x']-hero['x'],prop['point']['y']-hero['y']],ms=400)
            step(page,ms=20)
            assert not state(page)['prop']['hp']
        for kind in ('relic','silver','heart','spirit','bone','cursed','bomb'):
            loot(page,kind)
        shrine=next(((direction,rooms[target]) for direction,target in room['doors'].items() if rooms[target].get('patrons')),None)
        if shrine and not pledged:
            direction,venue=shrine
            door(page,direction)
            if divine:
                before,after=use_station(page,'donation')
                assert after['donated']==before['donated']+5
            station=named_drop(page,'station',{'action':action,'uses':0})
            navigate(page,station,'offer')
            hint=page.locator('[data-relic-effect]').inner_text()
            assert 'RELIC GUARANTEED' in hint,hint
            page.locator('#pause-btn').click()
            assert ('WITHOUT A WOUND' if divine else 'BREAK 2 PROPS') in progress.inner_text()
            page.locator('#resume-btn').click()
            before,after=use_station(page,action)
            gained=set(after['inventory']['relics'])-set(before['inventory']['relics'])
            allowed={'eir-votive','sunlit-guard','aegis-of-dawn'} if divine else {'rime-giant-splinter','hewn-hammer','mountain-oath'}
            assert len(gained)==1 and gained<=allowed,(gained,page.locator('[data-pickup-info]').inner_text())
            assert after['inventory']['silver']==before['inventory']['silver']-(8 if divine else 0)
            assert after['health']['containers']==before['health']['containers']-int(not divine)
            page.locator('#relic-reveal-continue').click()
            assert progress.text_content().startswith(label) and progress.text_content().endswith('0/2')
            before,after=use_station(page,rejected)
            assert before['inventory']==after['inventory'] and before['health']==after['health']
            assert f'{label} ALREADY SWORN' in page.locator('[data-pickup-info]').inner_text()
            wait_for_saved_state(page,'the exclusive patron oath','''async ([seed,patron]) => {
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{const {run}=await readRun(db,runSlot(seed));return run?.current?.patronOath?.patron===patron;}
              finally{db.close();}
            }''',arg=[seed,patron])
            page.reload()
            page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=venue['id'])
            install_floor_tools(page,seed,None)
            assert progress.text_content().startswith(label)
            door(page,next(iter(venue['doors'])))
            pledged=True
        if pledged and progress.text_content().endswith('2/2'):
            wait_for_saved_state(page,'the fulfilled promise','''async ([seed,patron]) => {
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{const {run}=await readRun(db,runSlot(seed));return run?.current?.patronOath?.patron===patron&&run.current.patronOath.progress===2;}
              finally{db.close();}
            }''',arg=[seed,patron])
            print(f'Swore the {label}, rejected the rival patron, restored the shrine save, and fulfilled the promise through play.',flush=True)
            return
        door(page,room['forward'])
    raise AssertionError((patron,progress.text_content()))


def play_reality_loom(page,seed):
    install_floor_tools(page,seed,None)
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    loom=next(room for room in graph.values() if room['kind']=='reality-loom')
    host=next(iter(loom['doors'].values()))
    door(page,graph[state(page)['id']]['forward'])
    for _ in range(loom['depth']):
        room=graph[state(page)['id']]
        fight(page)
        for kind in ('relic','silver','heart','key','bomb','spirit','bone','cursed'):
            loot(page,kind)
        if room['id']==host:
            break
        door(page,room['forward'])
    into=next(direction for direction,target in graph[host]['doors'].items() if target==loom['id'])
    door(page,into)
    assert state(page)['id']==loom['id']
    before,after=use_station(page,'recast-relic')
    offered=set(before['inventory']['relics'])
    accepted=set(after['inventory']['relics'])
    assert len(offered-accepted)==len(accepted-offered)==1
    assert before['inventory']['silver']-after['inventory']['silver']==7
    before,after=use_station(page,'reflect-relic')
    reflection=after['inventory']['reflection']
    assert reflection in after['inventory']['relics']
    assert after['inventory']['relics']==before['inventory']['relics']
    assert before['inventory']['silver']-after['inventory']['silver']==9
    before,after=use_station(page,'rewrite-chamber')
    if before['inventory']['silver']<11:
        assert before['inventory']==after['inventory']
        assert page.locator('[data-pickup-info]').inner_text()=='BRING 11 SILVER'
        door(page,next(iter(loom['doors'])))
        visited_path=[host]
        while state(page)['inventory']['silver']<11:
            room=graph[state(page)['id']]
            next_room=graph[room['doors'][room['forward']]]
            assert next_room['depth']<8,'Keep a future combat chamber for the rewrite'
            door(page,room['forward'])
            fight(page)
            loot(page,'silver')
            loot(page,'heart')
            visited_path.append(next_room['id'])
        for target in reversed(visited_path[:-1]):
            room=graph[state(page)['id']]
            door(page,next(direction for direction,neighbor in room['doors'].items() if neighbor==target))
        door(page,into)
        before,after=use_station(page,'rewrite-chamber')
    assert before['inventory']['silver']-after['inventory']['silver']==11, (
        before['inventory']['silver'],after['inventory']['silver'],page.locator('[data-pickup-info]').inner_text())
    predicate='''async seed=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const snapshot=(await readRun(db,runSlot(seed))).run?.current;
        if(!snapshot?.realityRewrite)return null;
        return {rewrite:snapshot.realityRewrite,inventory:snapshot.inventory,
          stations:snapshot.currentDrops.filter(drop=>drop.station).map(drop=>drop.station)};
      }finally{db.close();}
    }'''
    wait_for_saved_state(page,'the changed chamber',predicate,seed)
    saved=page.evaluate(predicate,seed)
    rewrite=saved['rewrite']
    assert saved['inventory']==after['inventory']
    assert {station['action'] for station in saved['stations'] if station['uses']==1}=={
        'recast-relic','reflect-relic','rewrite-chamber'}
    for _ in range(2):
        page.reload()
        page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=loom['id'])
        install_floor_tools(page,seed,None)
        assert page.evaluate(predicate,seed)==saved
        assert state(page)['inventory']['reflection']==reflection
        assert all(drop['collected'] for drop in state(page)['drops'] if drop.get('station'))
    back=next(iter(loom['doors']))
    door(page,back)
    while state(page)['id']!=rewrite['room']:
        room=graph[state(page)['id']]
        if state(page)['phase']!='gate':
            fight(page)
        door(page,room['forward'])
    expected=page.evaluate('''async ([seed,rewrite])=>{
      const {createFloorGraph}=await import('./js/run/floorGraph.js');
      const {applyRealityRewrite}=await import('./js/run/realityLoom.js');
      const {RELIC_REGISTRY}=await import('./js/content/relicRegistry.js');
      return applyRealityRewrite(createFloorGraph(seed),rewrite,RELIC_REGISTRY.require(rewrite.reward)).rooms[rewrite.room].encounter.id;
    }''',[seed,rewrite])
    assert expected!=graph[rewrite['room']]['encounter']['id']
    assert all(enemy['id'].startswith(expected+'-') for enemy in state(page)['encounter']['enemies'])
    fight(page)
    loot(page,'relic')
    assert rewrite['reward'] in state(page)['inventory']['relics']
    print('Recast one relic, restored a reflected build, and cleared the rewritten battle for its recorded reward.',flush=True)


def play_advanced_health(page,base):
    def open_checkpoint(kind):
        seed=f'advanced-{kind}'
        page.goto(base+'/__advanced_health_checkpoint')
        room=page.evaluate('''async ([seed,kind])=>{
          const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
          const {MortalHearts}=await import('./js/health/mortalHearts.js');
          const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
          const number=kind==='eternal'?2:1;
          const floor=createFloorGraph(seed,number);
          const health=new MortalHearts(kind==='feather'?1:3);
          if(kind==='feather'){
            health.hurt(1,'feather-fixture');
            for(let index=0;index<120;index++)health.step(1/120);
          }else if(kind==='eternal'){
            health.grantProtection('eternal',2);
          }else{
            health.grantProtection('golden',2);
            health.grantProtection('rot',2);
          }
          const room=kind==='eternal'?floor.boss:floor.start;
          const snapshot={attempt:seed,seed,floorNumber:number,generation:FLOOR_GENERATION,
            room,boss:floor.rooms[room].boss,outcome:'running',actor:{x:165,y:130},world:{x:420,y:235},
            health:health.exportSave(),inventory:{silver:0,heartsRestored:0,relics:kind==='feather'?['valkyries-last-feather']:[]},
            supplies:{keys:0,bombs:6},loadout:{},revealed:[],hoardUnlocked:false,cleared:kind==='eternal'?[[room,[]]]:[],
            currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
          const db=await openRunDatabase();
          try{await writeRun(db,runSlot(seed),0,snapshot);}
          finally{db.close();}
          return room;
        }''',[seed,kind])
        page.goto(base+'/?seed='+seed)
        page.wait_for_function("room=>document.querySelector('canvas').dataset.floorRoom===room",arg=room)
        if page.locator('#guide-start-btn').is_visible():
            page.locator('#guide-start-btn').click()
        install_floor_tools(page,seed,None)
        return seed
    def damage_self(until):
        for _ in range(7):
            if until():
                return
            if state(page)['phase']=='gate':
                graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
                door(page,graph[state(page)['id']]['forward'])
            for _ in range(18):
                if until() or state(page)['health']['grace']<.12:
                    break
                step(page,ms=75)
            if until():
                return
            page.keyboard.press('b')
            for _ in range(22):
                if until():
                    return
                step(page,ms=65)
        assert until(),state(page)

    open_checkpoint('eternal')
    ground=state(page)
    assert ground['protection']['eternal']==2
    exit=page.locator('canvas').get_attribute('data-exit-direction')
    door(page,exit)
    after=state(page)
    assert after['chapter']=='halls-of-hel'
    assert after['health']['containers']==ground['health']['containers']+1 and not after['protection'].get('eternal')
    assert 'ETERNAL HEART' in page.locator('[data-pickup-info]').inner_text()

    open_checkpoint('gold-rot')
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,graph[state(page)['id']]['forward'])
    damage_self(lambda:state(page)['inventory']['silver']==4 and not state(page)['protection'].get('rot'))
    assert state(page)['health']['units']>0
    print('An Eternal Heart became Mortal capacity, Golden paid four silver, and Rot protection broke under damage.',flush=True)

    seed=open_checkpoint('feather')
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,graph[state(page)['id']]['forward'])
    damage_self(lambda:state(page)['spectralSeconds']>0)
    assert state(page)['health']['units']==2
    assert 'LAST FEATHER SPENT' in page.locator('[data-pickup-info]').inner_text()
    wait_for_saved_state(page,'the spent Last Feather','''async seed=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return (await readRun(db,runSlot(seed))).run?.current?.featherSpent===true;}
      finally{db.close();}
    }''',seed)
    room=state(page)['id']
    page.reload()
    page.wait_for_function("room=>document.querySelector('canvas').dataset.floorRoom===room",arg=room)
    install_floor_tools(page,seed,None)
    assert state(page)['spectralSeconds']>0
    damage_self(lambda:state(page)['health']['dead'])
    assert page.locator('#death-overlay').is_visible()
    print('The Last Feather restored one heart, survived reload as spent, and allowed the next defeat.',flush=True)


def play_oath_heart(page,seed):
    install_floor_tools(page,seed,None)
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    altar=next(room for room in rooms.values() if room['kind']=='altar')
    host=next(rooms[target] for target in altar['doors'].values() if rooms[target]['kind']=='combat')
    into_altar=next(direction for direction,target in host['doors'].items() if target==altar['id'])
    back=next(direction for direction,target in altar['doors'].items() if target==host['id'])
    door(page,rooms[state(page)['id']]['forward'])
    for _ in range(host['depth']):
        room=rooms[state(page)['id']]
        fight(page)
        loot(page,'heart')
        if room['id']==host['id']:
            break
        door(page,room['forward'])
    door(page,into_altar)
    assert altar['deeperOath'] and state(page)['id']==altar['id']
    before,after=use_station(page,'oath-heart')
    assert after['protection']['oath']==2 and after['health']['units']==before['health']['units']-2
    protected=after['health']['units']
    if protected>2:
        before,after=use_station(page,'oath-heart')
        assert after['protection']['oath']==4 and after['health']['units']==protected-2
    else:
        before,after=use_station(page,'oath-heart')
        assert after['protection']['oath']==2 and after['health']==before['health']
    wait_for_saved_state(page,'Oath protection','''async ([seed,oath])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{return (await readRun(db,runSlot(seed))).run?.current?.health.protection.oath===oath;}
      finally{db.close();}
    }''',[seed,after['protection']['oath']])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=altar['id'])
    install_floor_tools(page,seed,None)
    assert 'Oath Hearts' in page.locator('[data-protection-readout]').get_attribute('aria-label')
    door(page,back)
    door(page,host['forward'])
    starting=state(page)['health']['units']
    for _ in range(6):
        current=state(page)
        if not current['protection'].get('oath'):
            break
        targets=[foe for foe in current['encounter']['enemies'] if foe['alive']]
        for foe in targets:
            navigate(page,foe,'near')
            for _ in range(18):
                if not state(page)['protection'].get('oath') or state(page)['phase']=='gate':
                    break
                step(page,ms=120)
            if not state(page)['protection'].get('oath') or state(page)['phase']=='gate':
                break
        if state(page)['phase']=='gate' and state(page)['protection'].get('oath'):
            next_room=rooms[state(page)['id']]
            door(page,next_room['forward'])
    assert not state(page)['protection'].get('oath')
    assert state(page)['health']['units']>=starting
    assert 'OATH HEART BROKEN' in page.locator('[data-pickup-info]').inner_text()
    print('Bought Oath protection without a lethal payment, restored it and broke it against a real enemy.',flush=True)


def play_altar(page, seed, reward):
    install_floor_tools(page,seed,None)
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    altar=next(room for room in rooms.values() if room['kind']=='altar')
    portal=next((target for target in altar['doors'].values() if rooms[target]['kind']=='oath-arena'),None)
    assert bool(portal)==(reward=='portal') and 1<=altar['depth']<8
    host=next(rooms[target] for target in altar['doors'].values() if rooms[target]['kind']=='combat')
    direction=next(direction for direction,target in host['doors'].items() if target==altar['id'])
    back=next(direction for direction,target in altar['doors'].items() if target==host['id'])
    door(page,rooms[state(page)['id']]['forward'])
    for depth in range(1,altar['depth']+1):
        room=rooms[state(page)['id']]
        assert room['depth']==depth
        fight(page)
        for kind in ('relic','silver','heart','spirit','bone','cursed','bomb'):
            loot(page,kind)
        if room['id']!=host['id']:
            door(page,room['forward'])
    door(page,direction)
    assert 'OATH PORTAL' not in page.locator('html').get_attribute('data-room-phase')
    station=named_drop(page,'station',{'action':'sacrifice','uses':0})
    navigate(page,station,'offer')
    hint=page.locator('[data-relic-effect]')
    progress=page.locator('[data-altar-status]')
    assert '½ HEART' in hint.inner_text()
    before,after=use_station(page,'sacrifice')
    assert after['inventory']['silver']==before['inventory']['silver']+8
    assert after['health']['units']==before['health']['units']-1 and after['protection']==before['protection']
    assert '1 HEART' in hint.inner_text()
    page.locator('#pause-btn').click()
    assert '½ HEART DUE IN BATTLE' in progress.inner_text()
    page.locator('#resume-btn').click()
    before,after=use_station(page,'sacrifice')
    assert after['health']['units']==before['health']['units']-2
    bound=set(after['inventory']['relics'])-set(before['inventory']['relics'])
    assert len(bound)==1 and bound<= {'flint-of-valour','ashen-offering'},bound
    page.locator('#relic-reveal-continue').click()
    before,after=use_station(page,'sacrifice')
    assert after['health']==before['health'] and 'SETTLE THE OATH' in page.locator('[data-pickup-info]').inner_text()
    wait_for_saved_state(page,'the outstanding altar oath','''async ([seed,id]) => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{const {run}=await readRun(db,runSlot(seed));return run?.current?.room===id&&run.current.oathDebt===true;}
      finally{db.close();}
    }''',arg=[seed,altar['id']])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=altar['id'])
    install_floor_tools(page,seed,None)
    assert progress.text_content() and state(page)['health']['units']==after['health']['units']
    door(page,back)
    assert state(page)['health']['units']==after['health']['units']
    door(page,host['forward'])
    assert state(page)['health']['units']==after['health']['units']-1
    assert not progress.text_content()
    fight(page)
    next_room=rooms[state(page)['id']]
    for kind in ('relic','silver','heart','spirit','bone','cursed','balm'):
        loot(page,kind)
    door(page,next(direction for direction,target in next_room['doors'].items() if target==host['id']))
    door(page,direction)
    before,after=use_station(page,'sacrifice')
    assert after['health']['units']==before['health']['units']-3, (seed,before['health'],after['health'])
    assert after['inventory']['silver']==before['inventory']['silver']+(0 if portal else 12)
    if portal:
        assert 'OATH PORTAL' in page.locator('html').get_attribute('data-room-phase')
        portal_direction=next(direction for direction,target in altar['doors'].items() if target==portal)
        door(page,portal_direction)
        assert state(page)['encounter']['bossId']=='stone-witness'
        fight(page)
        assert state(page)['encounter']['bossDefeated']
        assert claim_offer(page,'miniboss')=='witness-seal'
        door(page,next(iter(rooms[portal]['doors'])))
        wait_for_saved_state(page,'the open portal and guardian prize','''async ([seed,portal]) => {
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{const {run}=await readRun(db,runSlot(seed));return run?.current?.revealed.includes(portal)
            &&run.current.inventory.relics.includes('witness-seal');}
          finally{db.close();}
        }''',arg=[seed,portal])
        page.reload()
        page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=altar['id'])
        install_floor_tools(page,seed,None)
        door(page,portal_direction)
        assert not state(page).get('encounter')
    else:
        assert 'OATH PORTAL' not in page.locator('html').get_attribute('data-room-phase')
    print(f'Paid all three altar costs, settled the delayed debt with normal input, and earned {reward}.',flush=True)


def restore_artifact(page,seed,artifact):
    checkpoint=state(page)
    wait_for_saved_state(page,artifact,'''async ([seed,artifact,floor,id]) => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{const {run}=await readRun(db,runSlot(seed));return run?.current?.artifactProgress===artifact
        &&run.current.floorNumber===floor&&run.current.room===id;}
      finally{db.close();}
    }''',arg=[seed,artifact,checkpoint['floorNumber'],checkpoint['id']])
    page.reload()
    page.wait_for_function('''([floor,id])=>{const d=document.querySelector('canvas').dataset;
      return +d.floorNumber===floor&&d.floorRoom===id;}''',arg=[checkpoint['floorNumber'],checkpoint['id']])
    install_floor_tools(page,seed,None)


def play_artifacts(page,seed):
    install_floor_tools(page,seed,None)
    clue=page.locator('[data-artifact-clue]')
    pickup=page.locator('[data-pickup-info]')

    def check_cache(room,rooms):
        if room['depth']==2:
            equip_consumable(page,'paths-scroll')
        cache=next(((direction,rooms[target]) for direction,target in room['doors'].items() if rooms[target].get('artifact')),None)
        if not cache:
            return
        direction,venue=cache
        back=next(iter(venue['doors']))
        step_id=venue['artifact']
        assert state(page)['secretRevealed']==0
        page.keyboard.press('f')
        assert state(page)['secretRevealed']==1
        door(page,direction)
        if step_id=='etched-spindle':
            assert room['depth']==4, 'The test seed should put the Ashen cache beside the wardstone.'
            use_station(page,step_id)
            assert 'BREAK THE ASHEN VAULT WARDSTONE' in pickup.inner_text()
            door(page,back)
            prop=state(page)['prop']
            assert prop['kind']=='wardstone' and prop['hp']>0
            navigate(page,prop['point'],'prop')
            page.keyboard.press('b')
            assert state(page)['bombState']=='fuse'
            step(page,ms=1030)
            assert state(page)['prop']['hp']==0
            door(page,direction)
        use_station(page,step_id)
        assert (step_id.replace('-',' ').upper()+' ACQUIRED') in pickup.inner_text()
        restore_artifact(page,seed,step_id)
        page.locator('#pause-btn').click()
        assert ('WARDSTONE' if step_id=='root-imprint' else 'GJÖLL ARCHIVE') in clue.inner_text()
        page.locator('#resume-btn').click()
        door(page,back)
        print(f'Acquired and restored the {step_id}.',flush=True)

    for chapter in ('rootvault','ashen-vault'):
        guardian=clear_campaign_chapter(page,chapter,'midgard',on_clear=check_cache)
        door(page,'south' if 'north' in guardian['doors'] else 'north')
    guardian=clear_campaign_chapter(page,'halls-of-hel','helheim')
    paths=page.locator('html').get_attribute('data-room-phase')
    assert 'GJÖLL ARCHIVE' in paths and 'ENDING' in paths,paths
    original=page.viewport_size
    page.set_viewport_size({'width':600,'height':320})
    step(page,ms=180)
    assert page.locator('[data-run-status]').evaluate('el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1')
    page.set_viewport_size(original)
    step(page,ms=180)
    page.wait_for_function('''() => {
      const el=document.querySelector('canvas'), bounds=el.parentElement.getBoundingClientRect();
      return Math.abs(window.__floorAudit().roomHeight-420*bounds.height/bounds.width)<0.001;
    }''',polling=100)
    assert 'east' in guardian['doors']
    door(page,'east')
    before,after=use_station(page,'woven-thread')
    assert 'gjoll-weave' not in before['inventory']['relics'] and 'gjoll-weave' in after['inventory']['relics']
    assert after['protection']['cursed']>=before['protection']['cursed']
    page.locator('#relic-reveal-continue').click()
    restore_artifact(page,seed,'woven-thread')
    assert 'gjoll-weave' in state(page)['inventory']['relics'] and 'LOOM IS RESTORED' in clue.text_content()
    door(page,'west')
    door(page,'south' if 'north' in guardian['doors'] else 'north')
    assert page.locator('#clear-heading').inner_text()=='Hel’s Dominion'
    print('Opened the Gjöll Archive, restored the loom and prize, and continued through Hel’s Dominion.',flush=True)


def play_einherjar(page,url):
    ember='ember-watch'
    gauntlet='einherjar-gauntlet'
    page.wait_for_function("document.querySelector('canvas').dataset.challenge==='ember-watch'")
    assert 'unlock=einherjar-gauntlet' in page.url
    install_floor_tools(page,'trial-ember-watch',ember)
    door(page,'east')
    fight(page)
    loot(page,'relic')
    door(page,'east')
    fight(page)
    door(page,'north')
    wait_for_saved_state(page,'the earned Ember Watch clear','''async challenge => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{const {progress}=await readRun(db,runSlot(undefined));return Boolean(progress.challengeVictories?.[challenge]);}
      finally{db.close();}
    }''',arg=ember)
    page.goto(url)
    page.wait_for_function("document.querySelector('canvas').dataset.challenge==='einherjar-gauntlet'")
    install_floor_tools(page,'trial-einherjar-gauntlet',gauntlet)
    score=page.locator('[data-combat-score]')
    assert score.inner_text()=='TIME 0:00'
    step(page,ms=1300)
    assert score.inner_text()=='TIME 0:00'
    door(page,'east')
    assert state(page)['encounter']['bossId']=='tithe-keeper'
    step(page,ms=1200)
    page.locator('#pause-btn').click()
    before=score.inner_text()
    assert before!='TIME 0:00'
    step(page,ms=1750)
    assert score.inner_text()==before
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    page.wait_for_function("document.querySelector('[data-save-status]').textContent==='Run saved on this device.'",polling=100)
    page.reload()
    page.wait_for_function("document.querySelector('canvas').dataset.floorRoom==='1,0'")
    install_floor_tools(page,'trial-einherjar-gauntlet',gauntlet)
    assert score.inner_text()==before
    for boss,spoils in [('tithe-keeper','trial-brace'),('rime-thegn','hel-glass'),('runebound-jarless',None)]:
        assert state(page)['encounter']['bossId']==boss
        fight(page)
        assert state(page)['encounter']['bossDefeated'] and not any(drop['kind']=='silver' for drop in state(page)['drops'])
        if spoils:
            loot(page,'relic')
            assert spoils in state(page)['inventory']['relics']
            door(page,'east')
    result=score.inner_text()
    step(page,ms=1300)
    assert score.inner_text()==result
    door(page,'north')
    assert page.locator('#clear-heading').inner_text()=='EINHERJAR GAUNTLET CLEARED'
    assert result.split()[-1] in page.locator('#clear-summary').inner_text()
    wait_for_saved_state(page,'the Gauntlet time, challenge mark, and unlocked Brooch','''async challenge => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const {eligibleRelics}=await import('./js/run/relicPools.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(undefined,'wayfarer',challenge));
        return run?.current?.outcome==='complete'&&run.current.einherjarTicks>0
          &&progress.einherjarBest?.wayfarer===run.current.einherjarTicks
          &&progress.challengeVictories?.[challenge]===run.current.attempt&&!Object.keys(progress.victories).length
          &&progress.codex.marks.wayfarer.includes(`challenge:${challenge}`)
          &&progress.codex.history.some(entry=>entry.attempt===run.current.attempt&&entry.rooms===3
            &&entry.seconds===Math.floor(run.current.einherjarTicks/120))
          &&eligibleRelics('specialty',{floor:2,character:'wayfarer',veteran:false,owned:[],
            challenges:Object.keys(progress.challengeVictories)}).some(relic=>relic.id==='einherjar-brooch');
      }finally{db.close();}
    }''',arg=gauntlet)
    page.locator('#trial-new-run-btn').click()
    assert score.inner_text()=='TIME 0:00'
    door(page,'east')
    for index in range(3):
        fight(page)
        if index==0:
            step(page,ms=18000)
        if index<2:
            loot(page,'relic')
            door(page,'east')
    door(page,'north')
    wait_for_saved_state(page,'the original best time after a slower replay','''async challenge => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(undefined,'wayfarer',challenge));
        return run?.current?.outcome==='complete'&&progress.einherjarBest.wayfarer<run.current.einherjarTicks
          &&progress.challengeVictories[challenge]!==run.current.attempt;
      }finally{db.close();}
    }''',arg=gauntlet)
    print(f'Earned entry, restored the paused timer, defeated three guardians, and unlocked the Einherjar Brooch in {result.split()[-1]}.',flush=True)


def play_rare_chamber(page,seed,kind):
    install_floor_tools(page,seed,None)
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    venue=next(room for room in rooms.values() if room.get('rare')==kind)
    back,host=next(iter(venue['doors'].items()))
    direction=next(direction for direction,target in rooms[host]['doors'].items() if target==venue['id'])
    door(page,rooms[state(page)['id']]['forward'])
    while True:
        room=rooms[state(page)['id']]
        fight(page)
        for kind_of_loot in ('relic','silver','heart','spirit','cursed','bone','bomb','key'):
            loot(page,kind_of_loot)
        if kind=='veiled-trader' and room['depth']==2:
            equip_consumable(page,'paths-scroll')
        if room['id']==host:
            break
        door(page,room['forward'])
    if kind in ('crawlspace','taxed-cache'):
        label='CRAWLSPACE' if kind=='crawlspace' else 'TAXED CACHE'
        assert label not in page.locator('[data-run-status]').inner_text()
        door(page,direction,'near')
        before=state(page)['supplies']['bombs']
        page.keyboard.press('b')
        assert state(page)['bombState']=='fuse'
        retreat={'west':[1,0],'east':[-1,0],'north':[0,1],'south':[0,-1]}
        step(page,move=retreat[direction],ms=280)
        step(page,ms=750)
        assert state(page)['secretRevealed']==1 and state(page)['supplies']['bombs']==before-1
        assert state(page)['id']==host
    if kind=='veiled-trader':
        assert 'TRADER' not in page.locator('[data-run-status]').inner_text()
        before=state(page)['supplies']['bombs']
        page.keyboard.press('f')
        assert state(page)['secretRevealed']==1 and state(page)['supplies']['bombs']==before
    door(page,direction)
    if kind in ('cistern','taxed-cache'):
        action='cistern-drink' if kind=='cistern' else 'cache-toll'
        before,after=use_station(page,action)
        if kind=='cistern':
            assert after['inventory']['silver']==before['inventory']['silver']-5
            assert after['protection']['spirit']==before['protection']['spirit']+2
        else:
            assert after['inventory']['silver']==before['inventory']['silver']+8
            assert after['supplies']['keys']==before['supplies']['keys']-1
            assert after['protection']['cursed']==before['protection']['cursed']+1
        wait_for_saved_state(page,'the spent rare service','''async ([seed,room,action])=>{
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{const {run}=await readRun(db,runSlot(seed));return run?.current?.room===room&&
            run.current.currentDrops.some(drop=>drop.station?.action===action&&drop.collected);}
          finally{db.close();}
        }''',[seed,venue['id'],action])
        page.reload()
        page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=venue['id'])
        install_floor_tools(page,seed,None)
        door(page,back)
        door(page,direction)
        assert any(drop.get('station',{}).get('action')==action and drop['collected']
                   for drop in state(page)['drops'])
        print(f'Found {kind}, paid once, and verified the spent service after reload and backtracking.',flush=True)
        return
    if kind=='wyrd':
        before,after=use_station(page,'wyrd-reroll')
        original=next(drop['relic']['id'] for drop in before['drops'] if drop.get('offer') and not drop['collected'])
        replacement=next(drop['relic']['id'] for drop in after['drops'] if drop.get('offer') and not drop['collected'])
        assert original!=replacement and after['inventory']['silver']==before['inventory']['silver']-6
        relic=claim_offer(page,'wyrd')
        assert relic==replacement
    elif kind=='reversal':
        first,second=('moon-plate','sun-plate') if venue.get('reverseRunes') else ('sun-plate','moon-plate')
        wrong=named_drop(page,'station',{'action':second,'uses':0})
        navigate(page,wrong,'offer')
        assert len([drop for drop in state(page)['drops'] if drop.get('station') and drop['collected']])==0
        assert 'STEP' in page.locator('[data-pickup-info]').inner_text()
        navigate(page,named_drop(page,'station',{'action':first,'uses':0}),'offer')
        assert 'moon-counterweight' not in state(page)['inventory']['relics']
        wait_for_saved_state(page,'the first rune plate','''async ([seed,first]) => {
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{const {run}=await readRun(db,runSlot(seed));return run?.current?.currentDrops.some(drop=>drop.station?.action===first&&drop.collected);}
          finally{db.close();}
        }''',arg=[seed,first])
        page.reload()
        page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=venue['id'])
        install_floor_tools(page,seed,None)
        navigate(page,named_drop(page,'station',{'action':second,'uses':0}),'offer')
        relic='moon-counterweight'
        assert relic in state(page)['inventory']['relics']
        if page.locator('#relic-reveal-continue').is_visible():
            page.locator('#relic-reveal-continue').click()
    elif kind=='crawlspace':
        relic='burrow-iron'
        loot(page,'relic')
        assert relic in state(page)['inventory']['relics']
    else:
        relic=claim_offer(page,'shop')
        assert relic in ('veiled-lantern','smugglers-ring')
    wait_for_saved_state(page,'the rare chamber and its reward','''async ([seed,id,relic]) => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{const {run}=await readRun(db,runSlot(seed));return run?.current?.room===id&&run.current.inventory.relics.includes(relic);}
      finally{db.close();}
    }''',arg=[seed,venue['id'],relic])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=venue['id'])
    install_floor_tools(page,seed,None)
    assert relic in state(page)['inventory']['relics']
    door(page,back)
    door(page,direction)
    assert not any(drop.get('relic') and drop['relic']['id']==relic and not drop['collected'] for drop in state(page)['drops'])
    print(f'Found {kind}, earned {relic}, and restored the room and reward through reload and backtracking.',flush=True)


def play_character_trial(page,base,seed,trial):
    subjects={'hearth-shift':'eira','counterwatch':'brynja','still-winter':'skadi',
              'last-breath':'runa','bell-and-thunder':'hroth','sunfall-gambit':'asta'}
    rewards={'hearth-shift':'hearth-ribbon','counterwatch':'counter-seal','still-winter':'stilled-spiral',
             'last-breath':'wake-covenant','bell-and-thunder':'storm-braid','sunfall-gambit':'sunfall-weave'}
    hero=subjects[trial]
    if hero in ('brynja','skadi'):
        install_floor_tools(page,seed,None)
        for chapter in ('rootvault','ashen-vault'):
            guard=clear_campaign_chapter(page,chapter,'midgard')
            door(page,'south' if 'north' in guard['doors'] else 'north')
        assert state(page)['chapter']=='halls-of-hel'
    elif hero=='runa':
        play_serpents_coil(page,base,seed,'wayfarer')
    elif hero in ('hroth','asta'):
        play_standard_hero(page,base,seed,hero)
    page.locator('#pause-btn').click()
    page.locator('#challenge-panel > summary').click()
    link=page.locator(f'#challenge-entries a[href*="challenge={trial}"]')
    link.wait_for(state='visible',timeout=6000)
    assert f'character={hero}' in link.get_attribute('href')
    link.click()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.challenge===id",arg=trial)
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    trial_seed=page.locator('canvas').get_attribute('data-floor-seed')
    install_floor_tools(page,trial_seed,trial)
    kit=state(page)
    assert kit['character']==hero
    carries={'eira':('talisman','balm-pin'),'brynja':('active','ward-knot'),
             'skadi':('consumable','shelter-rune'),'runa':('consumable','violet-brew'),'hroth':('active','thunder-stone'),'asta':('consumable','red-draught')}
    slot,item=carries[hero]
    assert kit['loadout'][slot]['id']==item
    if hero=='hroth':
        assert kit['loadout']['active']['charge']==2
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',kit)
    door(page,rooms[kit['id']]['forward'])
    chamber=rooms[state(page)['id']]
    fight(page)
    assert state(page)['encounter']['wave']==3
    for item in ('relic','heart','silver','spirit','cursed','bone','bomb'):
        loot(page,item)
    if hero=='hroth':
        assert state(page)['loadout']['active']['charge']==3
    door(page,chamber['forward'])
    guard=rooms[state(page)['id']]
    fight(page)
    door(page,'south' if 'north' in guard['doors'] else 'north')
    assert page.locator('#trial-clear-overlay').is_visible()
    assert 'Unlocked' in page.locator('#clear-summary').inner_text()
    wait_for_saved_state(page,f'{hero}’s trial reward','''async ([seed,id,hero,reward])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const {eligibleRelics}=await import('./js/run/relicPools.js');
      const db=await openRunDatabase();
      try{
        const {run,progress}=await readRun(db,runSlot(seed,hero,id));
        const {FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
        const choice={floor:3,character:hero,generation:FLOOR_GENERATION,owned:[],veteran:true,challenges:Object.keys(progress.challengeVictories)};
        const eligible=character=>eligibleRelics('specialty',{...choice,character}).some(item=>item.id===reward);
        return run?.current?.outcome==='complete'&&progress.challengeVictories?.[id]===run.current.attempt&&
          progress.codex?.marks?.[hero]?.includes(`challenge:${id}`)&&eligible(hero)&&!eligible('wayfarer');
      }finally{db.close();}
    }''',[trial_seed,trial,hero,rewards[trial]])
    page.reload()
    page.wait_for_function("document.querySelector('#trial-clear-overlay').hidden===false")
    assert state(page)['character']==hero
    print(f'{hero} cleared {trial}, restored the result, and earned the character-only reward.',flush=True)


def play_standard_hero(page,base,seed,hero):
    realm_unlocks={'lokk':('alfheim','sun-1'),'asta':('muspelheim','lava-25'),
                   'fen':('vanaheim','root-1'),'ivar':('jotunheim','climb-3')}
    if hero in realm_unlocks:
        realm,side_seed=realm_unlocks[hero]
        page.goto(f'{base}/?{urlencode({"realm":realm,"seed":side_seed})}')
        page.wait_for_function("id=>document.querySelector('canvas').dataset.realm===id",arg=realm)
        if page.locator('#guide-start-btn').is_visible():
            page.locator('#guide-start-btn').click()
        clear_unlock_realm(page,side_seed,realm)
    elif hero=='dagr':
        play_asgard(page,seed)
    elif hero=='runa':
        play_serpents_coil(page,base,seed,'wayfarer')
    elif hero=='hroth':
        page.goto(f'{base}/?challenge=iron-draft')
        page.wait_for_function("document.querySelector('canvas').dataset.challenge==='iron-draft'")
        trial_seed=page.locator('canvas').get_attribute('data-floor-seed')
        install_floor_tools(page,trial_seed,'iron-draft')
        graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
        door(page,graph[state(page)['id']]['forward'])
        while not graph[state(page)['id']].get('boss'):
            room=graph[state(page)['id']]
            fight(page)
            for item in ('relic','heart','spirit','cursed','bone'):
                loot(page,item)
            door(page,room['forward'])
        guard=graph[state(page)['id']]
        fight(page)
        door(page,'south' if 'north' in guard['doors'] else 'north')
        wait_for_saved_state(page,'the Iron Draft victory','''async id=>{
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{return !!(await readRun(db,runSlot(undefined,'wayfarer',id))).progress.challengeVictories?.[id];}
          finally{db.close();}
        }''','iron-draft')
    page.goto(f'{base}/?{urlencode({"seed":seed})}')
    page.wait_for_function("document.querySelector('canvas').dataset.chapter==='rootvault'")
    if page.locator('#guide-start-btn').is_visible():
        page.locator('#guide-start-btn').click()
    choose_character(page,hero)
    install_floor_tools(page,seed,None)
    readout=page.locator('[data-character-ability]')
    assert readout.is_visible()
    starting=state(page)
    default_text={'lokk':'MIRROR SHOT 1/3','asta':'UNHARMED · SPIRIT ON CLEAR','fen':'HUNT READY','ivar':'BONE HEART IN 3 CLEARS',
                  'dagr':'DAGR · FIRE','runa':'REVIVAL READY','hroth':'STORM CALL'}
    assert readout.inner_text()==default_text[hero]
    graph=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    door(page,graph[starting['id']]['forward'])
    if hero=='lokk':
        for _ in range(22):
            step(page,aim=[1,0],ms=80)
            if readout.inner_text()=='MIRROR SHOT READY':
                break
        else:
            raise AssertionError('Two real shots did not prime the mirror shot.')
        step(page,ms=17)
    elif hero=='hroth':
        assert state(page)['loadout']['active']['id']=='thunder-stone'
        for _ in range(10):
            current=state(page)
            enemy=min((foe for foe in current['encounter']['enemies'] if foe['alive']),key=lambda foe:
                (foe['x']-current['x'])**2+(foe['y']-current['y'])**2)
            navigate(page,enemy,'prop')
            page.keyboard.press('q')
            if readout.inner_text()=='STORM SHOTS 3':
                break
        else:
            raise AssertionError('Thunder Stone did not charge the next three shots.')
    elif hero in ('fen','dagr'):
        fight(page)
        assert readout.inner_text()==('HUNT ACTIVE' if hero=='fen' else 'DUSK · SPECTRAL')
    elif hero=='ivar':
        for index in range(3):
            room=graph[state(page)['id']]
            fight(page)
            assert readout.inner_text()==('BONE HEART IN 2 CLEARS','BONE HEART IN 1 CLEAR','BONE HEART IN 3 CLEARS')[index]
            if index<2:
                door(page,room['forward'])
    elif hero=='asta':
        for index in range(4):
            room=graph[state(page)['id']]
            before=state(page)
            fight(page)
            after=state(page)
            if after['health']['hits']==before['health']['hits']:
                assert after['protection']['spirit']==min(8,before['protection']['spirit']+1)
                break
            assert readout.inner_text()=='FORGE VOW BROKEN'
            if index<3:
                door(page,room['forward'])
        else:
            raise AssertionError('Asta did not finish a room unhurt.')
    elif hero=='runa':
        for _ in range(3):
            current=state(page)
            if current['phase']=='gate':
                door(page,graph[current['id']]['forward'])
            for tick in range(300):
                current=state(page)
                if readout.inner_text()=='REVIVAL SPENT' or current['phase']=='gate':
                    break
                if tick%12==0:
                    [enemy,*_]=[foe for foe in current['encounter']['enemies'] if foe['alive']]
                    navigate(page,enemy,'near')
                step(page,ms=150)
            if readout.inner_text()=='REVIVAL SPENT':
                break
        else:
            raise AssertionError('Runa’s first revival did not occur.')
        assert state(page)['spectralSeconds']>0 and not page.locator('#death-overlay').is_visible()
    room=state(page)['id']
    page.locator('#pause-btn').click()
    page.locator('#run-save-panel > summary').click()
    page.locator('#save-run-btn').click()
    page.wait_for_function("document.querySelector('[data-save-status]').textContent==='Run saved on this device.'",polling=100)
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=room)
    assert state(page)['character']==hero
    print(f'Earned {hero}, observed the starting ability through normal controls, and restored the separate checkpoint.',flush=True)


def play_new_hero(page,base,url,seed,hero):
    if hero=='nott':
        play_lower_ferry(page,seed)
    elif hero=='mimir':
        play_einherjar(page,url)
    else:
        realm='svartalfheim'
        install_floor_tools(page,seed,realm)
        guardian=clear_campaign_chapter(page,'',realm)
        door(page,'south' if 'north' in guardian['doors'] else 'north')
        wait_for_saved_state(page,'the Svartalfheim clear that unlocks Brokkr','''async realm => {
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{const {progress}=await readRun(db,runSlot(undefined));return Boolean(progress.realmVictories?.[realm]);}
          finally{db.close();}
        }''',arg=realm)
    if hero!='nott':
        page.goto(f'{base}/?{urlencode({"seed":seed})}')
        page.wait_for_function("document.querySelector('canvas').dataset.chapter==='rootvault'")
    choose_character(page,hero)
    install_floor_tools(page,seed,None)
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    start=state(page)
    assert start['health']['maxUnits']=={'nott':2,'brokkr':8,'mimir':4}[hero],start['health']
    if hero=='brokkr':
        assert start['protection']['bone']
    else:
        assert start['protection']['spirit']>0
    door(page,rooms[start['id']]['forward'])
    if hero in ('nott','mimir'):
        relic='shade-loop' if hero=='nott' else 'mimirs-sight'
        behavior='return' if hero=='nott' else 'homing'
        for _ in range(4):
            step(page,aim=[1,0],ms=90)
            if behavior in state(page)['projectileBehaviors']:
                break
        assert behavior in state(page)['projectileBehaviors']
        fight(page)
    else:
        shop=next(room for room in rooms.values() if room['kind']=='shop')
        host=next(iter(shop['doors'].values()))
        while True:
            room=rooms[state(page)['id']]
            fight(page)
            for item in ('relic','silver','heart','spirit','cursed','bone'):
                loot(page,item)
            if room['id']==host:
                direction=next(direction for direction,target in room['doors'].items() if target==shop['id'])
                door(page,direction)
                break
            door(page,room['forward'])
        relic='brokkr-temper'
        before,after=use_station(page,'temper')
        assert relic not in before['inventory']['relics'] and relic in after['inventory']['relics']
        assert after['inventory']['silver']==before['inventory']['silver']-6
        page.locator('#relic-reveal-continue').click()
    room=state(page)['id']
    wait_for_saved_state(page,f'{hero}’s scoped checkpoint with {relic}','''async ([seed,hero,room,relic]) => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{const {run}=await readRun(db,runSlot(seed,hero));return run?.current?.character===hero
        &&run.current.room===room&&run.current.inventory.relics.includes(relic);}
      finally{db.close();}
    }''',arg=[seed,hero,room,relic])
    page.reload()
    page.wait_for_function('''([hero,room])=>{const d=document.querySelector('canvas').dataset;
      return d.character===hero&&d.floorRoom===room;}''',arg=[hero,room])
    assert relic in state(page)['inventory']['relics']
    print(f'Earned {hero}, used the new hero’s powers through normal play, and restored the correct checkpoint.',flush=True)
    if options.require_runic_form:
        play_runic_form(page,seed)


def play_runic_form(page,seed):
    install_floor_tools(page,seed,None)
    rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
    shop=rooms[state(page)['id']]
    assert shop['kind']=='shop'
    door(page,next(iter(shop['doors'])))
    prizes=set()
    while 'runic' not in state(page)['transformations']:
        room=rooms[state(page)['id']]
        assert room['kind']=='combat'
        if state(page)['phase']!='gate':
            fight(page)
        for kind in ('relic','heart','spirit','bone','cursed'):
            loot(page,kind)
        for direction,room_id in room['doors'].items():
            side=rooms[room_id]
            if side['kind'] in ('gauntlet','miniboss'):
                if side['kind']=='miniboss':
                    assert side['boss']=='moss-lord'
                prize=clear_special_chamber(page,{'rooms':rooms},direction,room_id)
                prizes.add(prize)
        if 'runic' not in state(page)['transformations']:
            door(page,room['forward'])
    assert prizes=={'iron-ekke','bellows-nail'}
    assert 'brokkr-temper' in state(page)['inventory']['relics']
    checkpoint=state(page)['id']
    wait_for_saved_state(page,'the complete Runic Construct set','''async ([seed,room]) => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{const {run}=await readRun(db,runSlot(seed,'brokkr'));return run?.current?.room===room
        &&['brokkr-temper','iron-ekke','bellows-nail'].every(id=>run.current.inventory.relics.includes(id));}
      finally{db.close();}
    }''',arg=[seed,checkpoint])
    page.reload()
    page.wait_for_function("id=>document.querySelector('canvas').dataset.floorRoom===id",arg=checkpoint)
    install_floor_tools(page,seed,None)
    assert 'runic' in state(page)['transformations']
    print('Defeated the Moss Lord, earned the Runic Construct through normal play, and restored the active form.',flush=True)


def prepare_campaign_route(page,seed):
    page.bring_to_front()
    start=page.locator('#guide-start-btn')
    if start.is_visible():
        start.click()
    page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.chapter==='rootvault'")
    install_floor_tools(page,seed,None,'frost-crossing')
    clear_campaign_chapter(page,'rootvault','midgard')
    assert not state(page)['alternateGates']
    page.locator('#pause-btn').click()
    return state(page)


def finish_campaign_route(page,seed,paused):
    branch='frost-crossing'
    page.bring_to_front()
    page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.alternateGates.length>0")
    gate=state(page)
    assert gate['id']==paused['id'] and gate['physicsTick']==paused['physicsTick']
    [alternate]=gate['alternateGates']
    assert 'FROST PASS' in page.locator('[data-run-status]').text_content()
    print('The paused Rootvault guardian room picked up the Niflheim clear.',flush=True)
    page.locator('#resume-btn').click()
    door(page,alternate)
    landing=state(page)
    assert landing['chapter']==branch and landing['realm']=='niflheim' and landing['midgardSite']==''
    assert page.locator('#campaign-route-hint').get_attribute('hidden') is not None
    wait_for_saved_state(page,'the Frost Crossing checkpoint','''async ([seed,branch]) => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try {
        const {run,progress}=await readRun(db,runSlot(seed));
        return run?.current?.floorNumber===2&&run.current.branch===branch&&!progress.ashenClears;
      } finally {db.close();}
    }''',arg=[seed,branch])
    page.reload()
    page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.chapter==='frost-crossing'")
    assert page.locator('#campaign-route-hint').get_attribute('hidden') is not None
    install_floor_tools(page,seed,None,branch)
    for chapter,realm in ((branch,'niflheim'),('halls-of-hel','helheim')):
        guardian=clear_campaign_chapter(page,chapter,realm)
        if chapter==branch:assert guardian['boss'] in ('rime-thegn','mist-idol')
        door(page,'south' if 'north' in guardian['doors'] else 'north')
    assert page.locator('#clear-heading').inner_text()=='Hel’s Dominion'
    wait_for_saved_state(page,'the Frost Crossing ending and Codex mark','''async ([seed,branch]) => {
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try {
        const {run,progress}=await readRun(db,runSlot(seed));
        return run?.current?.outcome==='complete'&&run.current.branch===branch
          &&progress.routeVictories?.[branch]===run.current.attempt&&!progress.ashenClears
          &&progress.endingVictories?.['hels-dominion']===run.current.attempt
          &&progress.codex?.marks?.wayfarer?.includes('route:frost-crossing')
          &&progress.codex?.history.some(entry=>entry.attempt===run.current.attempt&&entry.ending==='hels-dominion');
      } finally {db.close();}
    }''',arg=[seed,branch])
    print('Completed the Frost Crossing route through Helheim, restored the chosen branch, and earned its Codex mark.',flush=True)


def choose_character(page, identity):
    page.locator('#pause-btn').click()
    page.locator('#character-choices > summary').click()
    page.locator(f'#character-choices [data-choose-character={identity}]').click()
    page.wait_for_function("id=>document.querySelector('#gameplay-canvas').dataset.character===id",arg=identity)


def clear_special_chamber(page, graph, direction, target):
    venue=graph['rooms'][target]
    door(page,direction)
    current=state(page)
    assert current['phase']=='locked'
    if venue['kind']=='miniboss':
        assert current['encounter']['bossId']==venue['boss']
    else:
        assert current['encounter']['wave']==1
    fight(page)
    if venue['kind']=='miniboss':
        assert state(page)['encounter']['bossDefeated']
    else:
        assert state(page)['encounter']['wave']==3
    relic=claim_offer(page,venue['relicSource'])
    back=next(iter(venue['doors']))
    door(page,back)
    door(page,direction)
    assert not state(page).get('encounter')
    assert not any(drop.get('offer') and not drop['collected'] for drop in state(page)['drops'])
    door(page,back)
    return relic


def check_treasure_route(page, graph):
    for depth in range(1,6):
        room=graph['rooms'][state(page)['id']]
        assert room['depth']==depth
        fight(page)
        for kind in ('relic','silver','heart','key','bomb','spirit','cursed','bone','balm'):
            loot(page,kind)
        if depth==1:
            chest=named_drop(page,'chest','rune')
            assert next(drop for drop in use_drop(page,chest)['drops'] if drop['id']==chest['id'])['collected']
            equip_consumable(page,'shelter-rune')
            before=state(page)['protection']['spirit']
            page.keyboard.press('f')
            assert state(page)['protection']['spirit']==before+2
        if depth==2:
            equip_consumable(page,'paths-scroll')
            page.keyboard.press('f')
            assert state(page)['loadout']['consumable']['id']=='paths-scroll'
        if depth==3:
            chest=named_drop(page,'chest','apothecary')
            opened=use_drop(page,chest)
            brew=next(drop['equipment']['id'] for drop in opened['drops'] if drop['id']==chest['id']+':gear')
            assert brew=='violet-brew'
            equip_consumable(page,brew)
            assert 'Mysterious Violet Brew' in page.locator('#consume-item-btn').get_attribute('aria-label')
            step(page,ms=2000)
            before=state(page)['health'],state(page)['protection']
            page.keyboard.press('f')
            after=state(page)
            assert not after['loadout'].get('consumable')
            assert (after['health'],after['protection'])!=before
            assert 'MEAD OF VIGOR' in page.locator('[data-pickup-info]').inner_text()
            equip_consumable(page,'paths-scroll')
            bombs=state(page)['supplies']['bombs']
            page.keyboard.press('f')
            assert state(page)['secretRevealed']==1 and state(page)['supplies']['bombs']==bombs
            direction,target=next((direction,target) for direction,target in room['doors'].items() if graph['rooms'][target]['kind']=='secret')
            door(page,direction)
            chest=named_drop(page,'chest','saga')
            keys=state(page)['supplies']['keys']
            after=use_drop(page,chest)
            assert after['supplies']['keys']==keys-1
            equip_consumable(page,'unseal-scroll')
            door(page,next(iter(graph['rooms'][target]['doors'])))
        if depth==5:
            chest=named_drop(page,'chest','iron')
            navigate(page,chest,'offer')
            keys=state(page)['supplies']['keys']
            page.keyboard.press('f')
            after=state(page)
            assert after['supplies']['keys']==keys and not after['loadout'].get('consumable')
            assert next(drop for drop in after['drops'] if drop['id']==chest['id'])['collected']
            wait_for_saved_state(page,'the identified brew and opened Iron Chest',"""async seed => {
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const database=await openRunDatabase();
              try {
                const {run}=await readRun(database,runSlot(seed));
                return run?.current?.knownBrews?.includes('violet-brew')
                  &&run.current.currentDrops.some(drop=>drop.chest==='iron'&&drop.collected);
              } finally {database.close();}
            }""",arg=SEED)
            break
        door(page,room['forward'])


server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(ROOT/'dist')))
worker=Thread(target=server.serve_forever,daemon=True)
worker.start()
try:
    with sync_playwright() as playwright:
        browser_type=getattr(playwright,options.engine)
        browser=browser_type.launch(headless=True,args=['--no-sandbox'] if options.engine=='chromium' else [])
        context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,reduced_motion='reduce',service_workers='block')
        start=datetime.now(timezone.utc)
        context.clock.install(time=start)
        context.clock.pause_at(start+timedelta(seconds=1))
        errors=[]
        def read_only_snapshot(route):
            response=route.fetch()
            route.fulfill(response=response,body=response.text()+'''
              window.__floorAudit = () => ({...stage.getActor(), drops:stage.getDrops(),
                roomHeight:document.querySelector('canvas').dataset.geometry?Number(document.querySelector('canvas').dataset.roomHeight):stage.getMetrics()?.cameraHeight,
                encounter:stage.getEncounter()?.snapshot, health:stage.getHealth(), protection:stage.getProtection(), inventory:stage.getInventory(), supplies:stage.getSupplies(), loadout:stage.getLoadout(), prop:stage.getRoomProp(),donated:stage.getDonated()});
            ''')
        def opened_page(active_context=context):
            page=active_context.new_page()
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.route('**/js/main.js',read_only_snapshot)
            return page
        base=f'http://127.0.0.1:{server.server_port}'
        campaign=None
        if options.require_route:
            campaign=opened_page()
            campaign.goto(f'{base}/?seed=first-descent')
            campaign.wait_for_function("document.querySelector('#campaign-route-hint').textContent.startsWith('Clear Niflheim')")
            paused_campaign=prepare_campaign_route(campaign,'first-descent')
        page=opened_page()
        route_params={'challenge':'einherjar-gauntlet'} if options.require_gauntlet or options.require_new_hero=='mimir' else {'challenge':options.challenge} if options.challenge else {'seed':'audit-bootstrap' if options.require_forged_relics or options.require_final_enemies else SEED}
        if options.require_new_hero=='brokkr':
            route_params['realm']='svartalfheim'
        if options.realm:
            route_params['realm']=options.realm
        url=f'{base}/?{urlencode(route_params)}'
        if options.campaign_hero=='eira' or options.fractured_hero=='eira':
            url+= '&character=eira'
        page.goto(url)
        page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.floorRoom")
        start_guide=page.locator('#guide-start-btn')
        if start_guide.is_visible():
            start_guide.click()
        if options.fractured_combat:
            play_fractured_combat(page,base,options.fractured_combat)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.fractured_reward:
            verify_fractured_rewards(page,base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.fractured_hero:
            play_fractured_hero(page,base,SEED,options.fractured_hero)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_last_forms:
            verify_last_forms(page,base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_final_trial:
            verify_final_trial(page,base,options.require_final_trial)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_final_enemies:
            verify_final_enemies(page,base,SEED)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_last_relics:
            verify_last_relics(page,base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_forged_relics:
            verify_forged_relics(page,base,SEED)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_talisman:
            verify_talisman(page,SEED)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_unwritten_forms:
            verify_unwritten_forms(page,base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_broken_fates_forms:
            verify_broken_fates_forms(page,base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_deep_forms:
            verify_deep_forms(page,base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_forsaken_hoard:
            page.locator('#pause-btn').click()
            assert page.locator('[data-forsaken-hoard]').is_hidden()
            page.locator('#resume-btn').click()
            verify_hoard_trials(page,donate=True)
            verify_hoard_trials(page,harder=True,donate=True)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_hoard_trials:
            verify_hoard_trials(page)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.optional_guardian:
            install_floor_tools(page,SEED,None)
            rooms=page.evaluate('state=>window.floorTools.rooms(state)',state(page))
            door(page,rooms[state(page)['id']]['forward'])
            clear_optional_guardian(page,rooms,options.optional_guardian)
            print(f'Defeated {options.optional_guardian}, took the prize and returned through the same door.',flush=True)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_elite_hunt:
            verify_elite_hunt(page,SEED)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.deep_guardian:
            if options.realm:
                clear_unlock_realm(page,SEED,options.realm,options.deep_guardian)
            else:
                install_floor_tools(page,SEED,None)
                guardian=clear_campaign_chapter(page,'rootvault','midgard')
                assert guardian['boss']==options.deep_guardian
                door(page,'south' if 'north' in guardian['doors'] else 'north')
                assert state(page)['chapter']=='ashen-vault'
            print(f'Defeated {options.deep_guardian} and advanced the saved descent.',flush=True)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.campaign_hero:
            verify_campaign_hero(page,base,SEED,options.campaign_hero)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_reality:
            play_reality_loom(page,SEED)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_advanced_health:
            play_advanced_health(page,base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_oath_heart:
            play_oath_heart(page,SEED)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_hero_trial:
            play_character_trial(page,base,SEED,options.require_hero_trial)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_standard_hero:
            play_standard_hero(page,base,SEED,options.require_standard_hero)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_serpent:
            play_serpents_coil(page,base,SEED,options.require_serpent)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_fatebound:
            play_fatebound(page,base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_loom_backup:
            second=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,
                reduced_motion='reduce',service_workers='block')
            second.clock.install(time=start)
            second.clock.pause_at(start+timedelta(seconds=1))
            verify_loom_backup(page,opened_page(second),base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_loom:
            play_unwritten_loom(page,base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_first_thread:
            play_first_thread(page,base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_crown:
            play_crown(page,base)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_asgard or options.require_celestial:
            play_asgard(page,SEED,celestial=options.require_celestial)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_lower_ferry:
            play_lower_ferry(page,SEED)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_patron:
            play_patron(page,SEED,options.require_patron)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_altar:
            play_altar(page,SEED,options.require_altar)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_hel_surety:
            play_hel_surety(page,SEED,options.require_hel_surety)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_artifacts:
            play_artifacts(page,SEED)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_gauntlet:
            play_einherjar(page,url)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_rare:
            play_rare_chamber(page,SEED,options.require_rare)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.require_new_hero:
            play_new_hero(page,base,url,SEED,options.require_new_hero)
            assert not errors,errors
            browser.close()
            raise SystemExit(0)
        if options.challenge:
            page.wait_for_function('''id=>document.querySelector('#gameplay-canvas').dataset.challenge===id''',arg=options.challenge)
            SEED=page.locator('#gameplay-canvas').get_attribute('data-floor-seed')
        install_floor_tools(page,SEED,options.challenge or options.realm)
        graph=page.evaluate('([seed,scenario])=>window.floorTools.createFloorGraph(seed,1,scenario||undefined)',[SEED,options.challenge or options.realm])
        room=graph['rooms'][graph['start']]
        assert state(page)['id']==room['id']
        door(page,room['forward'])
        if options.realm:
            assert page.locator('#gameplay-canvas').get_attribute('data-realm')==options.realm
            if options.require_muspel_heat:
                check_muspel_heat(page,SEED)
            if options.require_jotun_gate:
                check_jotun_rockfall(page)
            forged=[]
            opened_cairn=False
            forest_event=False
            for depth in range(1,9):
                room=graph['rooms'][state(page)['id']]
                assert room['depth']==depth
                fight(page)
                for kind in ('relic','silver','heart','spirit','cursed','bone','balm','bomb','key'):
                    loot(page,kind)
                for direction,target in room['doors'].items():
                    venue=graph['rooms'][target]
                    if venue['kind']=='forge':
                        door(page,direction)
                        forged.extend(claim_offer(page,'forge') for _ in range(2))
                        door(page,next(iter(venue['doors'])))
                    elif venue['kind']=='cairn-gate' and options.require_jotun_gate:
                        door(page,direction)
                        check_cairn_gate(page,venue,SEED)
                        opened_cairn=True
                        door(page,next(iter(venue['doors'])))
                    elif venue['kind']=='shrine' and options.realm in ('alfheim','vanaheim'):
                        door(page,direction)
                        action='lightwell' if options.realm=='alfheim' else 'root-bargain'
                        before,after=use_station(page,action)
                        if action=='lightwell':
                            assert after['protection']['spirit']==min(8,before['protection']['spirit']+2)
                        else:
                            assert after['supplies']['bombs']==before['supplies']['bombs']-1
                            assert len(after['protection']['bone'])==len(before['protection']['bone'])+1
                        claim_offer(page,venue['relicSource'])
                        forest_event=True
                        door(page,next(iter(venue['doors'])))
                door(page,room['forward'])
            if options.require_jotun_gate:
                assert opened_cairn
            room=graph['rooms'][graph['boss']]
            assert state(page)['encounter']['bossId']==room['boss']
            if options.require_jotun_gate:
                original=page.viewport_size
                page.set_viewport_size({'width':600,'height':320})
                step(page,ms=150)
                assert state(page)['gridWidth']==500 and state(page)['gridHeight']==225
            fight(page)
            if options.require_jotun_gate:
                page.set_viewport_size(original)
                step(page,ms=150)
            door(page,'south' if 'north' in room['doors'] else 'north')
            assert page.locator('#trial-clear-overlay').is_visible()
            if options.realm=='niflheim':
                assert page.locator('#clear-summary').inner_text().endswith('Niflheim is cleared.')
                assert frost_seen, 'The realm playthrough never contacted a frost trap'
            if options.realm=='svartalfheim':
                assert page.locator('#clear-summary').inner_text().endswith('Svartalfheim is cleared.')
                assert set(forged)=={'dwarf-forged-edge','quenched-rivet'}
                assert machine_seen, 'The realm playthrough never contacted a press or vent'
            if options.realm in ('alfheim','vanaheim'):
                assert forest_event, 'The realm playthrough missed its unique shrine'
                if options.realm=='vanaheim':
                    assert root_snare_seen, 'The realm playthrough never encountered a root snare'
            wait_for_saved_state(page,f'the {options.realm} victory','''async ([seed,realm]) => {
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{
                const {run,progress}=await readRun(db,runSlot(seed,'wayfarer',undefined,realm));
                const campaign=await readRun(db,runSlot(seed));
                return run?.current?.outcome==='complete'&&progress.realmVictories?.[realm]===run.current.attempt
                  &&!Object.keys(progress.victories).length&&campaign.run?.current?.realm===undefined;
              }finally{db.close();}
            }''',arg=[SEED,options.realm])
            guardian=room['boss']
            if options.require_roster and options.realm=='niflheim':
                page.locator('#trial-new-run-btn').click()
                choose_character(page,'hrafn')
                install_floor_tools(page,SEED,options.realm)
                assert page.locator('#gameplay-canvas').get_attribute('data-familiars')=='raven'
                page.locator('#pause-btn').click()
                page.locator('#floor-chart-panel > summary').click()
                page.wait_for_function("document.querySelectorAll('[data-floor-chart] [data-chart-room]').length>8")
                page.locator('#resume-btn').click()
                room=graph['rooms'][graph['start']]
                door(page,room['forward'])
                while True:
                    room=graph['rooms'][state(page)['id']]
                    fight(page)
                    merchant=next(((direction,target) for direction,target in room['doors'].items()
                                   if graph['rooms'][target]['kind']=='shop'),None)
                    if merchant:
                        door(page,merchant[0])
                        before,after=use_station(page,'restock')
                        old=next(drop for drop in before['drops'] if drop.get('offer',{}).get('source')=='shop')
                        stock=next(drop for drop in after['drops'] if not drop['collected'] and drop.get('offer',{}).get('source')=='shop')
                        assert old['relic']['id']!=stock['relic']['id']
                        assert after['inventory']['silver']==before['inventory']['silver']
                        break
                    door(page,room['forward'])
                print('Unlocked Hrafn and verified his raven, floor chart, and free replacement of existing merchant stock.',flush=True)
            if campaign:
                campaign.wait_for_function("document.querySelector('#campaign-route-hint').textContent.startsWith('Frost Crossing is open')",polling=100)
                page.close()
                finish_campaign_route(campaign,'first-descent',paused_campaign)
            assert not errors,errors
            evidence={'niflheim':'encountered frost slowing','svartalfheim':'paid for both forge upgrades and encountered machinery damage',
                'alfheim':'drew Spirit at the lightwell','vanaheim':'traded for Bone protection and encountered a root snare',
                'muspelheim':'survived the volcanic halls','jotunheim':'crossed the giant ruins'}[options.realm]
            print(f'Cleared {options.realm} against {guardian}, {evidence}, and saved the realm victory.',flush=True)
            browser.close()
            raise SystemExit(0)
        if options.challenge:
            expected_theme={'glacier-watch':'niflheim','forge-debt':'svartalfheim','prism-circuit':'alfheim',
                            'bramble-oath':'vanaheim','last-lantern':'helheim'}.get(options.challenge)
            if expected_theme:
                assert page.locator('#gameplay-canvas').get_attribute('data-realm')==expected_theme
            if options.capture_dir:
                options.capture_dir.mkdir(parents=True,exist_ok=True)
                page.screenshot(path=str(options.capture_dir/f'{options.challenge}-arena.png'))
            room=graph['rooms'][state(page)['id']]
            assert len(room['encounter']['waves'])==3
            assert page.locator('[data-run-status]').inner_text()=='CLEAR THREE WAVES · DEFEAT THE GUARDIAN'
            fight(page)
            assert state(page)['encounter']['wave']==3
            for kind in ('heart','relic','silver','spirit','cursed','bone','bomb'):
                loot(page,kind)
            door(page,room['forward'])
            room=graph['rooms'][graph['boss']]
            assert state(page)['encounter']['bossId']==room['boss']
            if options.capture_dir:
                page.screenshot(path=str(options.capture_dir/f'{options.challenge}-guardian.png'))
            fight(page)
            door(page,'south' if 'north' in room['doors'] else 'north')
            assert page.locator('#trial-clear-overlay').is_visible()
            assert 'Unlocked' in page.locator('#clear-summary').inner_text()
            wait_for_saved_state(page,f'the {options.challenge} victory','''async ([seed,challenge,hero]) => {
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{
                const {run,progress}=await readRun(db,runSlot(seed,hero,challenge));
                const campaign=await readRun(db,runSlot(seed));
                return run?.current?.outcome==='complete'&&progress.challengeVictories?.[challenge]===run.current.attempt
                  &&!Object.keys(progress.victories).length&&!campaign.run;
              }finally{db.close();}
            }''',arg=[SEED,options.challenge,state(page)['character']])
            if options.require_roster and options.challenge=='ember-watch':
                page.locator('#trial-new-run-btn').click()
                choose_character(page,'ulf')
                assert state(page)['protection']['cursed']==2
                assert page.locator('[data-character-ability]').inner_text()=='FRENZY READY'
                print('Unlocked Ulf and verified his Cursed Heart and frenzy readout.',flush=True)
            assert not errors,errors
            print(f'Cleared all three waves and guardian in {options.challenge}, unlocking its permanent relic.',flush=True)
            browser.close()
            raise SystemExit(0)
        if options.require_treasure:
            check_treasure_route(page,graph)
            assert not errors,errors
            print('Activated a Shelter Rune, identified a brew, revealed a secret with a Saga Scroll, and opened a locked chest for no key. Brew knowledge and the opened chest were saved.',flush=True)
            browser.close()
            raise SystemExit(0)
        thunder_used=False
        special_relics=[]
        for depth in range(1,9):
            current=state(page)
            room=graph['rooms'][current['id']]
            assert room['depth']==depth
            if depth==2:
                before=state(page)
                page.keyboard.press('b')
                assert state(page)['supplies']['bombs']==before['supplies']['bombs']-1
                assert state(page)['bombState']=='fuse'
                for _ in range(10):
                    step(page,ms=100)
                assert state(page)['bombState']=='blast'
                assert state(page)['health']['source']=='rune-bomb', state(page)
            used=fight(page)
            thunder_used=thunder_used or used
            for kind in ('heart','relic','silver','key','bomb','spirit','cursed','bone','balm'):
                loot(page,kind)
            if depth==2:
                prop=state(page)['prop']
                assert prop['kind']=='crate'
                if prop['hp']>0:
                    navigate(page,prop['point'],'prop')
                    hero=state(page)
                    step(page,aim=[prop['point']['x']-hero['x'],prop['point']['y']-hero['y']],ms=750)
                    step(page,ms=17)
                    assert state(page)['prop']['hp']==0
            protection=state(page)['protection']
            if depth==2:
                assert protection['spirit']>=2 and page.locator('[data-protection-readout]').is_visible()
            if depth==3:
                assert protection['bone']==[1]
            if depth==4:
                assert protection['cursed']==2
            gear=next((drop for drop in state(page)['drops'] if drop['kind']=='gear'),None)
            if gear:
                navigate(page,gear,'offer')
                page.keyboard.press('e')
                equipment=gear['equipment']
                assert state(page)['loadout'][equipment['slot']]['id']==equipment['id']
                if depth==1:
                    assert state(page)['loadout']['active']['charge']==2
                    page.keyboard.press('q')
                    assert state(page)['loadout']['active']['charge']==0
                    assert state(page)['protection']['spirit']==2
                if depth==3:
                    assert state(page)['loadout']['active']['charge']==2
                    silver=state(page)['inventory']['silver']
                    page.keyboard.press('f')
                    assert state(page)['inventory']['silver']>=silver+6
                    assert not state(page)['loadout'].get('consumable')
                if depth==5:
                    assert state(page)['loadout']['active']['charge']==3
                    page.keyboard.press('q')
                    assert state(page)['loadout']['active']['charge']==3
            chest=next((drop for drop in state(page)['drops'] if drop['kind']=='chest'),None)
            if chest:
                navigate(page,chest,'offer')
                before=state(page)['supplies']['keys']
                page.keyboard.press('e')
                expected=before-int(chest['chest']=='iron')
                assert state(page)['supplies']['keys']==expected
                assert any(drop['id'].startswith(chest['id']+':') for drop in state(page)['drops'])
                page.keyboard.press('e')
                assert state(page)['supplies']['keys']==expected
                for kind in ('heart','silver','bomb'):
                    loot(page,kind)
            for direction,target in room['doors'].items():
                if options.require_special and graph['rooms'][target]['kind'] in ('gauntlet','miniboss'):
                    special_relics.append(clear_special_chamber(page,graph,direction,target))
                elif graph['rooms'][target]['kind']=='treasure':
                    before=state(page)
                    door(page,direction,'near')
                    assert state(page)['id']==room['id']
                    assert state(page)['hoardUnlocked']=='false'
                    page.keyboard.press('e')
                    assert state(page)['supplies']['keys']==before['supplies']['keys']-1
                    assert state(page)['hoardUnlocked']=='true'
                    door(page,direction)
                    assert state(page)['mode']=='treasure'
                    loot(page,'relic')
                    assert len(state(page)['inventory']['relics'])==len(before['inventory']['relics'])+1
                    chest=next(drop for drop in state(page)['drops'] if drop['kind']=='chest')
                    navigate(page,chest,'offer')
                    page.keyboard.press('e')
                    loot(page,'silver')
                    back=next(iter(graph['rooms'][target]['doors']))
                    door(page,back)
                    assert state(page)['id']==room['id'] and not state(page).get('encounter')
                    door(page,direction)
                    assert state(page)['supplies']['keys']==before['supplies']['keys']-1
                    assert next(drop for drop in state(page)['drops'] if drop['id']==chest['id'])['collected']
                    door(page,back)
                elif graph['rooms'][target]['kind']=='secret':
                    door(page,direction,'near')
                    assert not state(page)['secretRevealed']
                    before=state(page)['supplies']['bombs']
                    assert before>0
                    page.keyboard.press('b')
                    assert state(page)['supplies']['bombs']==before-1
                    for _ in range(10):
                        step(page,ms=100)
                    assert state(page)['secretRevealed']==1
                    if state(page)['id']!=target:
                        door(page,direction)
                    assert state(page)['id']==target
                    chest=next(drop for drop in state(page)['drops'] if drop['kind']=='chest')
                    assert chest['chest']=='hidden'
                    navigate(page,chest,'offer')
                    page.keyboard.press('e')
                    loot(page,'bomb')
                    loot(page,'silver')
                    back=next(iter(graph['rooms'][target]['doors']))
                    door(page,back)
                    door(page,direction)
                    assert next(drop for drop in state(page)['drops'] if drop['id']==chest['id'])['collected']
                    door(page,back)
                elif graph['rooms'][target]['kind']=='shrine':
                    door(page,direction)
                    for _ in range(min(2,state(page)['inventory']['silver']//5)):
                        before,after=use_station(page,'donation')
                        assert after['inventory']['silver']==before['inventory']['silver']-5
                        assert after['donated']==before['donated']+5
                    door(page,next(iter(graph['rooms'][target]['doors'])))
            print(f'Cleared chamber {depth}, HP {state(page)["health"]["units"]}',flush=True)
            door(page,room['forward'])
        current=state(page)
        assert current['secretRevealed']==1
        assert current['id']==graph['boss'] and current['mode']=='warden'
        boss_id=graph['rooms'][graph['boss']]['boss']
        assert current['encounter']['bossId']==boss_id
        used=fight(page)
        assert thunder_used or used
        assert state(page)['encounter']['bossDefeated']
        room=graph['rooms'][graph['boss']]
        finish='south' if 'north' in room['doors'] else 'north'
        door(page,finish)
        first=state(page)
        assert first['floorNumber']==2 and first['mode']=='practice', first
        assert len(first['inventory']['relics'])==8+len(special_relics)
        graph=page.evaluate('(seed)=>window.floorTools.createFloorGraph(seed,2)',SEED)
        room=graph['rooms'][graph['start']]
        door(page,room['forward'])
        flight_seen=False
        for depth in range(1,9):
            current=state(page)
            room=graph['rooms'][current['id']]
            assert room['depth']==depth
            fight(page)
            for kind in ('heart','relic','silver','key','bomb','spirit','cursed','bone','balm'):
                loot(page,kind)
            if options.require_forms and not flight_seen and 'valkyrie' in state(page)['transformations']:
                stone=page.evaluate('''state => {
                  const {baseWorld,physicalWorld,isPositionFree} = window.floorTools;
                  const base=baseWorld(state),flight=physicalWorld(state);
                  const stones=base.solids.filter(solid=>solid.kind==='box'&&solid.id.startsWith('chamber-stone:'));
                  return stones.map(solid=>({x:solid.x+solid.width/2,y:solid.y+solid.height/2}))
                    .find(point=>isPositionFree(flight,point)&&!isPositionFree(base,point));
                }''',state(page))
                if stone:
                    navigate(page,stone,'cross')
                    assert page.evaluate('''state=>!window.floorTools.isPositionFree(window.floorTools.baseWorld(state),state)''',state(page))
                    flight_seen=True
            if room.get('relicSource')=='specialty':
                claim_offer(page,'specialty')
            for direction,target in room['doors'].items():
                venue=graph['rooms'][target]
                if options.require_special and venue['kind'] in ('gauntlet','miniboss'):
                    special_relics.append(clear_special_chamber(page,graph,direction,target))
                elif venue['kind'] in ('shop','shrine'):
                    door(page,direction)
                    first_relic=claim_offer(page,venue['relicSource'])
                    if venue['kind']=='shop':
                        before,after=use_station(page,'restock')
                        assert after['inventory']['silver']==before['inventory']['silver']-5
                        assert claim_offer(page,'shop')!=first_relic
                        before,after=use_station(page,'exchange')
                        assert after['supplies']=={'keys':before['supplies']['keys']+1,'bombs':before['supplies']['bombs']-1}
                    else:
                        before,after=use_station(page,'bronze')
                        assert after['inventory']['silver']-before['inventory']['silver'] in (-6,6)
                    back=next(iter(venue['doors']))
                    door(page,back)
                    door(page,direction)
                    assert not any(drop.get('offer') and not drop['collected'] for drop in state(page)['drops'])
                    door(page,back)
                elif venue['kind']=='secret':
                    door(page,direction,'near')
                    page.keyboard.press('b')
                    for _ in range(10):
                        step(page,ms=100)
                    if state(page)['id']!=target:
                        door(page,direction)
                    before,after=use_station(page,'beggar')
                    assert after['inventory']['silver']==before['inventory']['silver']+7
                    assert after['supplies']['keys']==before['supplies']['keys']-1
                    if options.require_projectile:
                        claim_offer(page,'secret')
                    door(page,next(iter(venue['doors'])))
            print(f'Cleared Ashen Vault chamber {depth}, HP {state(page)["health"]["units"]}',flush=True)
            door(page,room['forward'])
        current=state(page)
        room=graph['rooms'][graph['boss']]
        assert current['encounter']['bossId']=='ash-vowguard'
        fight(page)
        assert state(page)['encounter']['bossDefeated']
        if options.require_forms:
            assert {'muspel','valkyrie'}.issubset(state(page)['transformations'])
            assert flight_seen and wake_seen
            print('Observed flight over real chamber stone and ember wakes during combat.',flush=True)
        finish='south' if 'north' in room['doors'] else 'north'
        door(page,finish)
        landing=state(page)
        assert landing['floorNumber']==3 and landing['mode']=='practice'
        assert landing['realm']=='helheim' and landing['midgardSite']==''
        wait_for_saved_state(page,'the Ashen Vault clear and Helheim checkpoint','''async seed => {
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try {
            const {run,progress}=await readRun(db,runSlot(seed));
            return run?.current?.floorNumber===3&&progress.ashenClears?.wayfarer===run.current.attempt
              &&!Object.keys(progress.victories).length&&!progress.endingVictories;
          } finally {db.close();}
        }''',arg=SEED)
        graph=page.evaluate('(seed)=>window.floorTools.createFloorGraph(seed,3)',SEED)
        room=graph['rooms'][graph['start']]
        door(page,room['forward'])
        for depth in range(1,9):
            room=graph['rooms'][state(page)['id']]
            assert room['depth']==depth
            fight(page)
            for kind in ('heart','relic','silver','key','bomb','spirit','cursed','bone','balm'):
                loot(page,kind)
            print(f'Cleared Helheim chamber {depth}, HP {state(page)["health"]["units"]}',flush=True)
            door(page,room['forward'])
        room=graph['rooms'][graph['boss']]
        assert state(page)['encounter']['bossId']=='hel'
        fight(page)
        assert state(page)['encounter']['bossDefeated']
        assert not page.locator('#trial-clear-overlay').is_visible()
        door(page,'south' if 'north' in room['doors'] else 'north')
        boss_id='hel'
        assert page.locator('#trial-clear-overlay').is_visible(), state(page)
        assert page.locator('#clear-heading').inner_text()=='Hel’s Dominion'
        assert 'abandoned loom' in page.locator('#clear-summary').inner_text()
        assert 'THE LOOSE THREAD' in page.locator('#ending-reward').inner_text()
        expected_rooms=26 if options.require_special else 24
        wait_for_saved_state(page,'the Helheim ending and Codex record','''async ([seed,expectedRooms,special]) => {
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const {run,progress}=await readRun(db,runSlot(seed));
            return run?.current?.outcome==='complete'&&progress.victories?.[run.current.attempt]===run.current.boss
              &&progress.victoryCharacters?.[run.current.attempt]==='wayfarer'
              &&progress.endingVictories?.['hels-dominion']===run.current.attempt
              &&progress.codex?.marks?.wayfarer?.includes('ending:hels-dominion')
              &&progress.codex?.history?.[0]?.rooms===expectedRooms
              &&(!special||progress.codex?.marks?.wayfarer?.includes('guardian:runebound-jarless'))
              &&progress.codex?.history?.[0]?.seconds>0;
          }finally{db.close();}
        }''',arg=[SEED,expected_rooms,options.require_special])
        if options.require_special:
            assert len(set(special_relics))==4
            print('Cleared both gauntlets, Tithe Keeper, and the elite Runebound Jarless, and claimed all four prizes.',flush=True)
        page.locator('#trial-new-run-btn').click()
        assert state(page)['id']==graph['start'] and state(page)['inventory']['relics']==['hel-thread']
        assert state(page)['supplies']=={'keys':0,'bombs':0} and state(page)['hoardUnlocked']=='false'
        assert state(page)['protection']=={'spirit':2,'cursed':0,'bone':[]}
        assert not any(state(page)['loadout'].values())
        assert state(page)['floorNumber']==1
        wait_for_saved_state(page,'The Loose Thread in the new descent','''async seed=>{
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const {run,progress}=await readRun(db,runSlot(seed));
            const victory=progress.endingVictories?.['hels-dominion'];
            return victory&&run?.current?.attempt!==victory&&run?.current?.outcome==='running'&&
              run.current.floorNumber===1&&run.current.inventory.relics.includes('hel-thread');
          }finally{db.close();}
        }''',arg=SEED)
        page.locator('#pause-btn').click()
        page.locator('#saga-codex-panel > summary').click()
        page.locator('#codex-category').select_option('history')
        page.wait_for_function("document.querySelector('#codex-entries strong')?.textContent.includes('Hel’s Dominion')")
        assert f'{expected_rooms} chambers' in page.locator('#codex-entries p').first.inner_text()
        page.locator('#codex-category').select_option('marks')
        assert 'Hel’s Dominion' in page.locator('#codex-entries p').first.inner_text()
        page.locator('#saga-codex-panel > summary').click()
        page.locator('#character-choices > summary').click()
        page.locator('#character-choices [data-choose-brynja]').click()
        page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.character==='brynja'")
        assert state(page)['health']['containers']==4
        assert state(page)['protection']['bone']==[1]
        assert page.locator('[data-character-ability]').inner_text()=='SHIELD READY'
        page.locator('#pause-btn').click()
        page.locator('#character-choices > summary').click()
        page.locator('#character-choices [data-choose-character=eira]').click()
        page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.character==='eira'")
        assert state(page)['health']['containers']==5 and state(page)['inventory']['relics']==['hel-thread']
        assert page.locator('[data-character-ability]').inner_text()=='HEARTH MENDING'
        step(page,move=[1,0],ms=350)
        step(page,ms=17)
        eira=state(page)
        page.locator('#pause-btn').click()
        page.locator('#character-choices > summary').click()
        page.locator('#character-choices [data-choose-character=skadi]').click()
        page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.character==='skadi'")
        assert state(page)['health']['containers']==2 and state(page)['protection']['spirit']==5
        step(page,ms=540)
        assert page.locator('[data-character-ability]').inner_text()=='SHOT FOCUSED'
        step(page,aim=[1,0],ms=67)
        assert state(page)['boltCount']>0
        assert page.locator('[data-character-ability]').inner_text()=='STAND TO FOCUS'
        step(page,ms=17)
        page.locator('#pause-btn').click()
        page.locator('#character-choices > summary').click()
        page.locator('#character-choices [data-choose-character=eira]').click()
        page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.character==='eira'")
        assert abs(state(page)['x']-eira['x'])<.1
        if options.require_roster:
            choose_character(page,'sigrun')
            assert page.locator('#gameplay-canvas').get_attribute('data-airborne')=='true'
            assert state(page)['health']['containers']==2
            assert page.locator('[data-character-ability]').inner_text()=='SPECTRAL FLIGHT'
            print('Unlocked Sigrun and entered a new campaign with spectral flight.',flush=True)
        if options.require_elemental:
            assert elemental_seen, 'No elemental effect was observed on an enemy'
            print(f'Observed live elemental states: {", ".join(sorted(elemental_seen))}.',flush=True)
        if options.require_projectile:
            assert projectile_seen, 'No modified Soulbolts were observed in combat'
            print(f'Observed live projectile rules: {", ".join(sorted(projectile_seen))}.',flush=True)
        assert not errors,errors
        print(f'Completed the campaign against {boss_id}, verified the seeded economy, unlocked Brynja and Skadi, and switched between the four saved heroes.',flush=True)
        browser.close()
finally:
    server.shutdown()
    server.server_close()
