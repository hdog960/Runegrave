"""Play the four-seat local course with independent standard controller inputs."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

DIST = Path(__file__).resolve().parent.parent / 'dist'
parser = ArgumentParser(description=__doc__)
parser.add_argument('--engine', choices=['chromium', 'webkit'], default='chromium')
options = parser.parse_args()


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=DIST)) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    origin = f'http://127.0.0.1:{server.server_port}'
    with sync_playwright() as playwright:
        browser = getattr(playwright, options.engine).launch()
        context = browser.new_context(viewport={'width': 1024, 'height': 580})
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.add_init_script("""(() => {
          const pads=Array.from({length:4},(_,index)=>({index,mapping:'standard',connected:true,
            axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));
          window.localPads=pads;
          Object.defineProperty(navigator,'getGamepads',{value:()=>pads.map(pad=>pad.connected?pad:null)});
        })()""")
        def expose_readout(route):
            response = route.fetch()
            source = response.text()
            marker = '    requestAnimationFrame(update);\n}'
            assert marker in source
            source = source.replace(marker,'''    window.readCoop=()=>party&&({
              room:party.room,phase:party.phase,world:party.world,door:party.door,
              foes:party.encounter.enemies.filter(foe=>foe.alive).map(foe=>({x:foe.x,y:foe.y,id:foe.id,hidden:foe.state==='hidden'})),
              players:party.players.map(player=>({...player.point,dead:player.health.state.dead,shots:player.combat.state.shots}))
            });
'''+marker)
            route.fulfill(response=response, body=source)
        page.route('**/js/scene/localCoopStage.js', expose_readout)
        page.clock.install()
        page.goto(f'{origin}/?mode=local-coop&seed=four-seat-audit')
        page.locator('[data-coop-size]').select_option('4')
        page.locator('[data-coop-keyboard]').uncheck()
        page.locator('[data-coop-start]').click()
        page.wait_for_function('window.readCoop()?.players.length===4')
        page.clock.run_for(100)
        for seat in range(4):
            before = page.evaluate('window.readCoop()')
            page.evaluate('i=>window.localPads[i].axes=[1,0,1,0]', seat)
            page.clock.run_for(230)
            page.evaluate('i=>window.localPads[i].axes=[0,0,0,0]', seat)
            after = page.evaluate('window.readCoop()')
            assert after['players'][seat]['shots']>before['players'][seat]['shots']
            assert after['players'][seat]['x']>before['players'][seat]['x']+3
            for other in range(4):
                if other != seat:
                    assert after['players'][other]==before['players'][other]
        page.evaluate('window.localPads[2].connected=false')
        page.clock.run_for(80)
        assert page.locator('#coop-canvas').get_attribute('data-paused')=='true'
        page.evaluate('window.localPads[2].connected=true')
        page.locator('[data-coop-pause]').click()
        page.clock.run_for(100)
        assert page.locator('#coop-canvas').get_attribute('data-paused')=='false'
        page.set_viewport_size({'width':600,'height':320})
        assert page.locator('[data-coop-player]:visible').count()==4
        assert page.evaluate('''()=>{
          const board=document.querySelector('#coop-canvas').getBoundingClientRect();
          return [...document.querySelectorAll('[data-coop-player],.coop-footer')].every(node=>{
            const r=node.getBoundingClientRect();
            return r.bottom<=board.top||r.top>=board.bottom;
          });
        }''')
        page.evaluate('''async ()=>{
          const {walkableRoute}=await import('./js/enemies/encounters.js');
          const {withinRuneBlast}=await import('./js/combat/runeBomb.js');
          const norm=(x,y)=>{const length=Math.hypot(x,y);return length>.03?[x/length,y/length]:[0,0];};
          window.guideParty=()=>{
            const {players,world,door,foes,phase,room}=window.readCoop();
            const visible=foes.filter(foe=>!foe.hidden);
            players.forEach((player,index)=>{
              const pad=window.localPads[index];
              const moveToward=(point,near=0)=>{
                if(!point||Math.hypot(point.x-player.x,point.y-player.y)<=near)return [0,0];
                const path=walkableRoute(world,player,point);
                const next=path.find(pos=>Math.hypot(pos.x-player.x,pos.y-player.y)>6)??point;
                return norm(next.x-player.x,next.y-player.y);
              };
              if(player.dead||phase==='victory'||phase==='defeat'){pad.axes=[0,0,0,0];return;}
              if(phase==='gate'){pad.axes=[...moveToward(door,21),0,0];return;}
              const ranked=visible.toSorted((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y));
              const sight=ranked.find(foe=>withinRuneBlast(world,player,foe,210));
              const foe=sight??ranked[0];
              if(!foe){pad.axes=[0,0,0,0];return;}
              const aim=norm(foe.x-player.x,foe.y-player.y);
              if(!sight){pad.axes=[...moveToward(foe,45),...aim];return;}
              const distance=Math.hypot(foe.x-player.x,foe.y-player.y);
              const move=distance<72?[-aim[0],-aim[1]]:moveToward(foe,140);
              pad.axes=[...move,...aim];
            });
            return {phase,room};
          };
        }''')
        visited = set()
        for _ in range(1250):
            state = page.evaluate('window.guideParty()')
            visited.add(state['room'])
            if state['phase'] in ('victory', 'defeat'):
                break
            page.clock.run_for(95)
        assert state['phase']=='victory' and visited=={1,2,3,4}, (state,visited,page.evaluate('window.readCoop()'))
        assert 'Rootbound Warden' in page.locator('[data-coop-status]').inner_text()
        assert not errors, errors
        print(f'{options.engine}: four independent gamepads cleared the full course and Warden, with safe four-seat HUD and disconnect recovery.')
        browser.close()
