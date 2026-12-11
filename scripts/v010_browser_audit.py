"""Exercise the published entry point and service worker for a replayable floor."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

DIST = Path(__file__).resolve().parent.parent / 'dist'


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def dismiss_guide(page):
    guide = page.locator('#guide-start-btn')
    if guide.is_visible():
        guide.click()


def check_floor(page, seed='first-descent'):

    page.wait_for_function('''seed => {
        const data = document.querySelector('#gameplay-canvas').dataset;
        return data.floorSeed === seed && data.floorRoom === '0,0' && data.exitX;
    }''', arg=seed)
    dismiss_guide(page)
    metrics = page.evaluate('''() => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        const canvas = rect('#gameplay-canvas');
        return {canvas: [canvas.left,canvas.right], left: rect('.grip-left').right,
                right: rect('.grip-right').left};
    }''')
    assert metrics['canvas'][0] >= metrics['left'] - 1, metrics
    assert metrics['canvas'][1] <= metrics['right'] + 1, metrics


def enter_first_room(page):
    # Use only the shipped movement surface and the visible door's position.
    page.evaluate('''() => {
        const canvas = document.querySelector('#gameplay-canvas');
        const pad = document.querySelector('#move-rune-disc');
        const bounds = pad.getBoundingClientRect();
        const scale = Math.min(bounds.width, bounds.height) * .52;
        const pointer = (type,x,y) => pad.dispatchEvent(new PointerEvent(type, {
            pointerId: 10, isPrimary: true, pointerType: 'touch', bubbles: true,
            cancelable: true, clientX: bounds.x + bounds.width/2 + x*scale,
            clientY: bounds.y + bounds.height/2 + y*scale
        }));
        let first = true;
        function walk() {
            const state = canvas.dataset;
            if (state.floorRoom !== '0,0') {pointer('pointerup',0,0);return;}
            const x = +state.exitX - +state.actorX;
            const y = +state.exitY - +state.actorY;
            const distance = Math.hypot(x,y) || 1;
            pointer(first ? 'pointerdown' : 'pointermove',x/distance,y/distance);
            first = false;
            requestAnimationFrame(walk);
        }
        walk();
    }''')
    page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.floorRoom === '1,0'",
                           timeout=8_000)
    canvas = page.locator('#gameplay-canvas')
    assert canvas.get_attribute('data-room') == 'crypt'
    assert canvas.get_attribute('data-room-phase') == 'locked'
    assert page.locator('html').get_attribute('data-door-ready') == 'false'


with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=DIST)) as server:
    worker = Thread(target=server.serve_forever, daemon=True)
    worker.start()
    base = f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True, args=['--no-sandbox'])
            context = browser.new_context(viewport={'width': 844, 'height': 390}, is_mobile=True, has_touch=True)
            page = context.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            for shape, seed in [('standard', 'shape-0'), ('long', 'shape-1'), ('double', 'shape-9'), ('wide', 'shape-14')]:
                page.goto(base + '?seed=' + seed)
                check_floor(page, seed)
                enter_first_room(page)
                canvas = page.locator('#gameplay-canvas')
                assert canvas.get_attribute('data-room-shape') == shape
                assert canvas.get_attribute('data-safe-spawn') == 'true'
                original = (canvas.get_attribute('data-room-width'), canvas.get_attribute('data-room-height'))
                page.set_viewport_size({'width': 667, 'height': 375})
                page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.safeSpawn === 'true'")
                assert original == (canvas.get_attribute('data-room-width'), canvas.get_attribute('data-room-height'))
                page.set_viewport_size({'width': 844, 'height': 390})
            page.goto(base + '?seed=first-descent')
            check_floor(page)
            page.wait_for_function('''async () => navigator.serviceWorker.controller &&
                !!await caches.match('./js/run/floorGraph.js') && !!await caches.match('./js/run/floorDoors.js') &&
                !!await caches.match('./js/run/roomGeometry.js') && !!await caches.match('./js/scene/chamberScenery.js') &&
                !!await caches.match('./js/run/supplies.js') && !!await caches.match('./js/combat/runeBomb.js') &&
                !!await caches.match('./js/health/protection.js') && !!await caches.match('./js/health/heartPickups.js') &&
                !!await caches.match('./js/content/relicRegistry.js') && !!await caches.match('./js/run/relicEffects.js') &&
                !!await caches.match('./js/run/loadout.js') && !!await caches.match('./js/scene/loadoutArt.js') &&
                !!await caches.match('./js/content/bossCatalog.js') && !!await caches.match('./js/enemies/bossArt.js') &&
                !!await caches.match('./js/run/chamberProps.js') && !!await caches.match('./js/scene/destructibleArt.js')''')
            enter_first_room(page)
            assert page.evaluate("fetch('./uncached-offline-probe').then(response => response.status)") == 404
            server.shutdown()
            server.server_close()
            worker.join()
            context.set_offline(True)
            assert page.evaluate("fetch('./offline-network-probe',{cache:'no-store'}).then(() => false, () => true)")
            page.reload()
            check_floor(page)
            enter_first_room(page)
            page.goto(base + '?mode=first-soul')
            page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.room === 'practice'")
            assert page.locator('#gameplay-canvas').get_attribute('data-floor-seed') is None
            assert not errors, errors
            browser.close()
    finally:
        if worker.is_alive():
            server.shutdown()

print('Chromium: four room shapes, live touch entry, viewport resizing, offline replay and First Soul fallback passed.')
