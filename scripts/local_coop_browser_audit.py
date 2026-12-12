"""Drive the two local seats through keyboard and standard gamepad inputs."""
from argparse import ArgumentParser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import parse_qs, urlsplit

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
        context = browser.new_context(viewport={'width': 860, 'height': 480})
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.add_init_script("""(() => {
          const pad = {index:0,mapping:'standard',connected:false,axes:[0,0,0,0],
            buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
          window.localPad = pad;
          Object.defineProperty(navigator,'getGamepads',{value:()=>[pad.connected?pad:null]});
        })()""")

        def pad_axes(axes):
            page.evaluate('axes=>window.localPad.axes=axes', axes)

        def snapshot():
            return page.locator('[data-coop-player]:visible').evaluate_all(
                "players=>players.map(p=>({...p.dataset,x:+p.dataset.x,y:+p.dataset.y,shots:+p.dataset.shots}))")

        seed = 'coop-campaign-return'
        page.goto(f'{origin}/?seed={seed}')
        canvas = page.locator('#gameplay-canvas')
        page.wait_for_function('seed=>document.querySelector("#gameplay-canvas").dataset.floorSeed===seed', arg=seed)
        guide = page.locator('#guide-start-btn')
        if guide.is_visible():
            guide.click()
        page.wait_for_function('Boolean(navigator.serviceWorker?.controller)')
        original_room = canvas.get_attribute('data-floor-room')
        page.locator('#pause-btn').click()
        entry = page.locator('[data-local-coop-entry]')
        page.locator('#pause-overlay').evaluate(
            "p=>{const entry=p.querySelector('[data-local-coop-entry]');for(let e=entry.parentElement;e!==p;e=e.parentElement){if(e.matches('details'))e.open=true;}}")
        entry.click()
        page.wait_for_url('**mode=local-coop**')
        params = parse_qs(urlsplit(page.url).query)
        assert params['return-seed'] == [seed], params
        lobby = page.locator('[data-coop-start]')
        assert lobby.is_disabled()
        page.evaluate('window.localPad.connected=true')
        page.wait_for_function("!document.querySelector('[data-coop-start]').disabled")
        page.locator('[data-coop-hero]').nth(0).select_option('wayfarer')
        page.locator('[data-coop-hero]').nth(1).select_option('eira')
        lobby.click()
        page.wait_for_function("document.querySelector('#coop-canvas').dataset.room==='1'")
        first = snapshot()
        assert [row['character'] for row in first] == ['wayfarer', 'eira']
        page.keyboard.down('d')
        page.wait_for_function("""x=>+document.querySelector('[data-coop-player]').dataset.x>x+7""",arg=first[0]['x'])
        page.keyboard.up('d')
        second = snapshot()
        assert abs(second[1]['x']-first[1]['x'])<1.5
        pad_axes([1,0,0,0])
        page.wait_for_function("""x=>+document.querySelectorAll('[data-coop-player]')[1].dataset.x>x+7""",arg=second[1]['x'])
        pad_axes([0,0,0,0])
        third = snapshot()
        assert abs(third[0]['x']-second[0]['x'])<2
        page.keyboard.down('l')
        page.wait_for_function("""n=>+document.querySelector('[data-coop-player]').dataset.shots>n""",arg=third[0]['shots'])
        page.keyboard.up('l')
        fourth = snapshot()
        assert fourth[1]['shots']==third[1]['shots']
        pad_axes([0,0,1,0])
        page.wait_for_function("""n=>+document.querySelectorAll('[data-coop-player]')[1].dataset.shots>n""",arg=fourth[1]['shots'])
        pad_axes([0,0,0,0])
        page.set_viewport_size({'width':600,'height':320})
        for selector in ('.coop-players', '.coop-footer', '.coop-header'):
            assert page.evaluate("""selector=>{
              const a=document.querySelector(selector).getBoundingClientRect();
              const b=document.querySelector('#coop-canvas').getBoundingClientRect();
              return Math.min(a.right,b.right)<=Math.max(a.left,b.left)||
                Math.min(a.bottom,b.bottom)<=Math.max(a.top,b.top);
            }""",selector)
        page.evaluate('window.localPad.connected=false')
        page.wait_for_function("document.querySelector('#coop-canvas').dataset.paused==='true'")
        assert 'disconnected' in page.locator('[data-coop-status]').inner_text().lower()
        before = snapshot()
        page.keyboard.down('d')
        page.wait_for_timeout(130)
        page.keyboard.up('d')
        assert snapshot() == before
        page.evaluate('window.localPad.connected=true')
        page.locator('[data-coop-pause]').click()
        page.wait_for_function("document.querySelector('#coop-canvas').dataset.paused==='false'")
        page.locator('[data-coop-return]').click()
        page.wait_for_function('seed=>document.querySelector("#gameplay-canvas").dataset.floorSeed===seed', arg=seed)
        assert canvas.get_attribute('data-floor-room') == original_room
        assert not errors, errors
        print(f'{options.engine}: keyboard and gamepad moved and fired independently, disconnect paused both seats, and the original campaign reopened.')
        browser.close()
