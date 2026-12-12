"""Exercise the published entry point and service worker for a replayable floor."""
from argparse import ArgumentParser
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from socket import create_connection
from threading import Thread

from playwright.sync_api import sync_playwright

DIST = Path(__file__).resolve().parent.parent / 'dist'
arguments=ArgumentParser(description=__doc__)
arguments.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
arguments.add_argument('--offline-smoke',action='store_true')
options=arguments.parse_args()
engine=options.engine


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def dismiss_guide(page):
    guide = page.locator('#guide-start-btn')
    if guide.is_visible():
        guide.click()


def check_floor(page, seed='first-descent', room='0,0'):
    page.wait_for_function('''([seed,room]) => {
        const data = document.querySelector('#gameplay-canvas')?.dataset;
        return data?.floorSeed === seed && data.floorRoom === room && data.exitX;
    }''', arg=[seed,room])
    dismiss_guide(page)
    metrics = page.evaluate('''() => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        const canvas = rect('#gameplay-canvas');
        const overlaps=[...document.querySelectorAll('.grip,.rune-socket,.rune-key,[data-hud],#pause-btn')]
          .filter(element=>{
            const r=element.getBoundingClientRect();
            return r.width>0&&r.height>0&&Math.min(r.right,canvas.right)>Math.max(r.left,canvas.left)
              &&Math.min(r.bottom,canvas.bottom)>Math.max(r.top,canvas.top);
          }).map(element=>element.id||element.className);
        return {canvas: [canvas.left,canvas.right], left: rect('.grip-left').right,
                right: rect('.grip-right').left, overlaps};
    }''')
    assert metrics['canvas'][0] >= metrics['left'], metrics
    assert metrics['canvas'][1] <= metrics['right'], metrics
    assert not metrics['overlaps'], metrics



def walk_to_exit(page, room):
    # Use only the shipped movement surface and the visible door's position.
    page.evaluate('''room => {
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
            if (state.floorRoom !== room || state.room === 'complete') {pointer('pointerup',0,0);return;}
            const x = +state.exitX - +state.actorX;
            const y = +state.exitY - +state.actorY;
            const distance = Math.hypot(x,y) || 1;
            pointer(first ? 'pointerdown' : 'pointermove',x/distance,y/distance);
            first = false;
            requestAnimationFrame(walk);
        }
        walk();
    }''', arg=room)


def enter_first_room(page):
    walk_to_exit(page,'0,0')
    page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.floorRoom === '1,0'",
                           timeout=8_000)
    canvas = page.locator('#gameplay-canvas')
    assert canvas.get_attribute('data-room') == 'crypt'
    assert canvas.get_attribute('data-room-phase') == 'locked'
    assert page.locator('html').get_attribute('data-door-ready') == 'false'


def press_two_thumbs(page):
    page.evaluate("""() => {
      for (const [selector,pointerId] of [['#move-rune-disc',201],['#aim-rune-disc',202]]) {
        const pad=document.querySelector(selector),box=pad.getBoundingClientRect();
        pad.dispatchEvent(new PointerEvent('pointerdown',{pointerId,pointerType:'touch',isPrimary:pointerId===201,
          bubbles:true,cancelable:true,clientX:box.left+box.width*.86,clientY:box.top+box.height*.5}));
      }
    }""")


def check_two_thumb_controls(page):
    canvas=page.locator('#gameplay-canvas')
    start_x=float(canvas.get_attribute('data-actor-x'))
    press_two_thumbs(page)
    page.wait_for_function("""x => {
      const canvas=document.querySelector('#gameplay-canvas').dataset;
      return +canvas.actorX>x+1&&+canvas.boltCount>0;
    }""",arg=start_x)
    page.evaluate("""() => document.querySelector('#move-rune-disc').dispatchEvent(new PointerEvent('pointerup',{
      pointerId:201,pointerType:'touch',isPrimary:true,bubbles:true,cancelable:true
    }))""")
    assert page.locator('#move-rune-disc').get_attribute('data-held')=='false'
    assert page.locator('#aim-rune-disc').get_attribute('data-held')=='true'
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    assert page.locator('#pause-overlay').is_visible()
    assert page.locator('#aim-rune-disc').get_attribute('data-held')=='false'
    tick=canvas.get_attribute('data-physics-tick')
    frames=page.evaluate('window.stageFrameRequests')
    page.evaluate('new Promise(resolve=>setTimeout(resolve,150))')
    assert canvas.get_attribute('data-physics-tick')==tick
    assert page.evaluate('window.stageFrameRequests')==frames
    page.locator('#resume-btn').click()
    page.wait_for_function("tick => +document.querySelector('#gameplay-canvas').dataset.physicsTick>+tick",arg=tick)


def check_hidden_display_interruption(page):
    canvas=page.locator('#gameplay-canvas')
    landscape=page.viewport_size
    for width,height,warning in ((390,844,'.rotate-message'),(568,320,'.size-warning'),
                                 (1194,270,'.size-warning'),(600,170,'.size-warning')):
        press_two_thumbs(page)
        assert page.locator('#move-rune-disc').get_attribute('data-held')=='true'
        assert page.locator('#aim-rune-disc').get_attribute('data-held')=='true'
        page.set_viewport_size({'width':width,'height':height})
        page.locator(warning).wait_for(state='visible')
        assert not canvas.is_visible(),(width,height)
        page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
        tick=canvas.get_attribute('data-physics-tick')
        frames=page.evaluate('window.stageFrameRequests')
        position=[canvas.get_attribute(f'data-actor-{axis}') for axis in ('x','y')]
        shots=canvas.get_attribute('data-shots')
        page.keyboard.press('Escape')
        page.evaluate('new Promise(resolve=>setTimeout(resolve,150))')
        assert canvas.get_attribute('data-physics-tick')==tick,(width,height,'hidden physics advanced')
        assert page.evaluate('window.stageFrameRequests')==frames,(width,height,'hidden frame requested')
        assert page.locator('#move-rune-disc').get_attribute('data-held')=='false'
        assert page.locator('#aim-rune-disc').get_attribute('data-held')=='false'
        page.set_viewport_size(landscape)
        page.locator(warning).wait_for(state='hidden')
        page.locator('#pause-overlay').wait_for(state='visible')
        assert canvas.get_attribute('data-physics-tick')==tick
        page.locator('#resume-btn').click()
        page.wait_for_function("tick=>+document.querySelector('canvas').dataset.physicsTick>+tick+12",arg=tick)
        assert position==[canvas.get_attribute(f'data-actor-{axis}') for axis in ('x','y')]
        assert canvas.get_attribute('data-shots')==shots
    print(f'{engine}: portrait, narrow landscape, and a shallow camera released both thumbs '
          'and stopped combat until Resume.',flush=True)


def check_adjusted_grips(browser, base):
    landscape = {'width':844, 'height':390}
    context = browser.new_context(viewport=landscape, is_mobile=True, has_touch=True)
    try:
        page = context.new_page()
        page.goto(base+'?seed=first-descent')
        check_floor(page)
        page.locator('#pause-btn').click()
        page.locator('#handed-toggle').check()
        page.locator('#pad-scale').fill('110')
        page.locator('#resume-btn').click()
        for offset in ('9', '-9'):
            page.locator('#pause-btn').click()
            page.locator('#pad-offset').fill(offset)
            assert page.evaluate("""() => {
              const {leftHanded,padScale,padOffset}=JSON.parse(localStorage.getItem('runegrave:input:v1'));
              return [leftHanded,padScale,padOffset];
            }""") == [True,110,int(offset)]
            page.locator('#resume-btn').click()
            for width,height in [(591,320),(667,375),(844,390),(1194,375),(600,210),(1024,600)]:
                page.set_viewport_size({'width':width,'height':height})
                check_floor(page)
                problems = page.evaluate("""requestedOffset => {
                  const problems=[];
                  const bounds=element=>element.getBoundingClientRect();
                  const overlaps=(a,b)=>b.width&&b.height&&a.left<b.right&&a.right>b.left
                    &&a.top<b.bottom&&a.bottom>b.top;
                  const neighbors=[...document.querySelectorAll(
                    '.grip-head,.threat-strip,.action-row,.grip-inset,.grip-foot,#gameplay-canvas')];
                  for (const [index,pad] of [...document.querySelectorAll('.rune-socket')].entries()) {
                    const slot=bounds(pad.closest('.thumb-slot'));
                    const box=bounds(pad);
                    const x=box.left+box.width/2;
                    if (!box.width || !pad.contains(document.elementFromPoint(x,box.top+box.height/2))) {
                      problems.push([pad.id,'no touch surface']);
                    }
                    const shift=(box.top+box.bottom-slot.top-slot.bottom)/2;
                    if (requestedOffset!==null && Math.abs(shift-requestedOffset)>.2) {
                      problems.push([pad.id,'height setting did not move the pad',shift]);
                    }
                    const pointer=(type,fx,fy)=>pad.dispatchEvent(new PointerEvent(type,{
                      pointerId:index+301,pointerType:'touch',isPrimary:index===0,
                      bubbles:true,cancelable:true,clientX:box.left+fx*box.width,clientY:box.top+fy*box.height
                    }));
                    for (const [fx,fy] of [[.5,.02],[.5,.98],[.02,.5],[.98,.5]]) {
                      pointer('pointerdown',fx,fy);
                      if (pad.dataset.held!=='true') problems.push([pad.id,'thumb did not engage']);
                      for (const part of [pad,...pad.querySelectorAll('.disc-label,.socket-engraving,.rune-disc')]) {
                        const r=bounds(part);
                        if (r.left<slot.left-.2 || r.right>slot.right+.2
                          || r.top<slot.top-.2 || r.bottom>slot.bottom+.2) {
                          problems.push([pad.id,part.className,'outside slot',r.toJSON(),slot.toJSON()]);
                        }
                        for (const neighbor of neighbors) {
                          if (overlaps(r,bounds(neighbor))) {
                            problems.push([pad.id,part.className,'overlaps',neighbor.className]);
                          }
                        }
                      }
                      pointer('pointerup',fx,fy);
                    }
                  }
                  return problems;
                }""", arg=int(offset) if height==600 else None)
                assert not problems,(width,height,offset,problems)
            page.set_viewport_size(landscape)
        page.reload()
        check_floor(page)
        for mode in ('campaign','first-soul'):
            if mode=='first-soul':
                page.goto(base+'?mode=first-soul')
                page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.room === 'practice'")
                dismiss_guide(page)
            assert page.locator('#move-rune-disc').get_attribute('data-role')=='aim'
            assert page.locator('#aim-rune-disc').get_attribute('data-role')=='move'
            assert page.locator('#pad-scale').input_value()=='110'
            assert page.locator('#pad-offset').input_value()=='-9'
            page.locator('#pause-btn').click()
            page.locator('#guide-replay-btn').click()
            assert page.locator('[data-guide-move-grip]').inner_text()=='RIGHT'
            assert page.locator('[data-guide-aim-grip]').inner_text()=='LEFT'
            dismiss_guide(page)
            canvas=page.locator('#gameplay-canvas')
            starting=[canvas.get_attribute('data-actor-x'),canvas.get_attribute('data-shots')]
            press_two_thumbs(page)
            page.wait_for_function("""([x,shots]) => {
              const state=document.querySelector('#gameplay-canvas').dataset;
              return +state.actorX>+x+1 && +state.shots>+shots;
            }""",arg=starting)
            page.locator('#pause-btn').click()
    finally:
        context.close()
    print(f'{engine}: maximum-size mirrored grips fit six landscape sizes at both height extremes. '
          'Campaign and First Soul retained mirrored input and showed matching guide directions after reload.',flush=True)


def check_standard_gamepad(browser, base):
    neutral=[0,0,0,0]
    engaged=[.85,0,0,-.9]
    for query in ('?seed=first-descent','?mode=first-soul'):
        viewport={'width':600,'height':320} if query=='?seed=first-descent' else {'width':844,'height':390}
        context=browser.new_context(viewport=viewport,service_workers='block')
        try:
            page=context.new_page()
            page.add_init_script("""(() => {
              window.auditPad=null;
              window.auditPadReads=0;
              Object.defineProperty(navigator,'getGamepads',{value:()=>{
                window.auditPadReads++;
                return [window.auditPad];
              }});
            })()""")
            page.goto(base+query)
            canvas=page.locator('#gameplay-canvas')
            guide=page.locator('#guide-start-btn')
            guide.wait_for(state='visible')
            assert page.locator('#guide-overlay [data-gamepad-guide]').is_hidden()

            def connect(hold_start=False):
                page.evaluate("""holdStart => {
                  window.auditPad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
                    buttons:Array.from({length:17},(_,index)=>({pressed:holdStart&&index===0}))};
                  window.dispatchEvent(new Event('gamepadconnected'));
                }""",arg=hold_start)

            connect(hold_start=True)
            page.locator('#guide-overlay [data-gamepad-guide]').wait_for(state='visible')
            assert guide.is_visible(),'The button held during connection skipped the guide.'

            def feed(axes=neutral,buttons=()):
                previous=page.evaluate("""([axes,buttons])=>{
                  window.auditPad.axes=axes;
                  window.auditPad.buttons=Array.from({length:17},(_,index)=>({pressed:buttons.includes(index)}));
                  return window.auditPadReads;
                }""",arg=[axes,list(buttons)])
                page.wait_for_function('previous=>window.auditPadReads>previous',arg=previous)

            def position():
                return [float(canvas.get_attribute('data-actor-x')),int(canvas.get_attribute('data-shots'))]

            def advance_frames():
                tick=int(canvas.get_attribute('data-physics-tick'))
                page.wait_for_function("tick=>+document.querySelector('canvas').dataset.physicsTick>=tick+8",arg=tick)

            feed()
            feed(buttons=(0,))
            guide.wait_for(state='hidden')
            feed()
            if query=='?seed=first-descent':
                feed(buttons=(0,))
                assert page.locator('[data-pickup-info]').text_content()=='MOVE NEAR A CHEST, LOCK, OR OFFERING'
                feed()
            start=position()
            feed(axes=[.1,0,0,.1])
            advance_frames()
            assert position()==start,'Stick drift below the configured dead zone reached combat.'
            feed(axes=engaged)
            page.wait_for_function("""([x,shots])=>{
              const data=document.querySelector('canvas').dataset;
              return +data.actorX>x+1&&+data.shots>shots;
            }""",arg=start)
            feed(axes=engaged,buttons=(9,))
            page.locator('#pause-overlay').wait_for(state='visible')
            assert page.locator('#gamepad-pause-guide').is_visible()
            stopped=position()
            feed(axes=engaged)
            feed(axes=engaged,buttons=(13,))
            assert page.locator(':focus').get_attribute('id')=='guide-replay-btn'
            feed(axes=engaged)
            feed(axes=engaged,buttons=(12,))
            assert page.locator(':focus').get_attribute('id')=='resume-btn'
            feed(axes=engaged)
            feed(axes=engaged,buttons=(0,))
            page.locator('#pause-overlay').wait_for(state='hidden')
            advance_frames()
            assert position()==stopped,'Held sticks reactivated when the menu closed.'
            feed()
            feed(axes=[-.8,0,0,.9])
            page.wait_for_function("""([x,shots])=>{
              const data=document.querySelector('canvas').dataset;
              return +data.actorX<x-1&&+data.shots>shots;
            }""",arg=stopped)

            def press(button):
                feed()
                feed(buttons=(button,))

            def focused(selector):
                return page.locator(selector).evaluate('element=>element===document.activeElement')

            press(9)
            page.locator('#pause-overlay').wait_for(state='visible')
            for selector in ('#guide-replay-btn','#run-ledger > summary','#field-guide > summary',
                             '#run-mode-link','#handed-toggle','#pad-scale'):
                press(13)
                assert focused(selector)
            press(15)
            assert focused('#pad-scale'),'D-pad Right moved off the size slider instead of adjusting it.'
            assert page.locator('#pad-scale').input_value()=='105'
            assert page.evaluate("JSON.parse(localStorage.getItem('runegrave:input:v1')).padScale")==105
            press(14)
            assert page.locator('#pad-scale').input_value()=='100'
            press(13)
            assert focused('#pad-offset')
            press(14)
            assert page.locator('#pad-offset').input_value()=='-3'
            assert page.evaluate("JSON.parse(localStorage.getItem('runegrave:input:v1')).padOffset")==-3
            press(13)
            assert focused('#dead-zone')
            original=int(page.locator('#dead-zone').input_value())
            press(15)
            assert int(page.locator('#dead-zone').input_value())==original+2
            def canvas_width():
                return canvas.evaluate('canvas=>canvas.getBoundingClientRect().width')

            def check_wide_geometry():
                assert page.evaluate("""() => {
                  const canvas=document.querySelector('canvas');
                  const stage=canvas.getBoundingClientRect();
                  return +canvas.dataset.cameraHeight>=148&&!document.documentElement.hasAttribute('data-camera-limited')&&
                    [...document.querySelectorAll('.grip,.rune-key,.rune-socket,[data-hud]')].every(element=>{
                      const box=element.getBoundingClientRect();
                      return Math.min(stage.right,box.right)<=Math.max(stage.left,box.left)||
                        Math.min(stage.bottom,box.bottom)<=Math.max(stage.top,box.top);
                    });
                }"""),page.viewport_size

            original_width=canvas_width()
            press(13)
            assert focused('#gamepad-wide')
            assert not page.locator('#gamepad-wide').is_checked()
            press(0)
            assert page.locator('#gamepad-wide').is_checked()
            assert page.evaluate("JSON.parse(localStorage.getItem('runegrave:input:v1')).wideGamepad") is True
            page.wait_for_function("width=>document.querySelector('canvas').getBoundingClientRect().width>width+10",arg=original_width)
            check_wide_geometry()
            page.set_viewport_size({'width':1194,'height':320})
            page.wait_for_function("""() => {
              const canvas=document.querySelector('canvas');
              const {width,height}=canvas.getBoundingClientRect();
              return width>700&&Math.abs(+canvas.dataset.cameraHeight-420*height/width)<.02;
            }""")
            check_wide_geometry()
            page.set_viewport_size(viewport)
            page.wait_for_function("width=>document.querySelector('canvas').getBoundingClientRect().width<width+150",arg=original_width)
            check_wide_geometry()
            press(13)
            assert focused('#pause-large-menu-text')
            press(0)
            assert page.locator('#pause-large-menu-text').is_checked()
            press(0)
            assert not page.locator('#pause-large-menu-text').is_checked()
            press(13)
            assert focused('#high-contrast-hud')
            press(0)
            assert page.locator('#high-contrast-hud').is_checked()
            press(0)
            assert not page.locator('#high-contrast-hud').is_checked()
            press(13)
            assert focused('#hazard-markers')
            press(0)
            assert page.locator('#hazard-markers').is_checked()
            press(0)
            assert not page.locator('#hazard-markers').is_checked()
            press(13)
            assert focused('#fewer-particles')
            press(0)
            assert page.locator('#fewer-particles').is_checked()
            press(0)
            assert not page.locator('#fewer-particles').is_checked()
            press(13)
            assert focused('#enemy-sound-cues')
            press(0)
            assert page.locator('#enemy-sound-cues').is_checked()
            press(0)
            assert not page.locator('#enemy-sound-cues').is_checked()
            if query=='?seed=first-descent':
                press(13)
                assert focused('#saga-codex-panel > summary')
                press(0)
                press(13)
                assert focused('#codex-category')
                press(15)
                assert focused('#codex-category')
                assert page.locator('#codex-category').input_value()=='foes'
                press(14)
                assert page.locator('#codex-category').input_value()=='items'
                press(14)
                assert page.locator('#codex-category').input_value()=='items'
                for _ in range(3):
                    press(15)
                assert page.locator('#codex-category').input_value()=='challenges'
                entries=page.locator('#codex-entries')
                page.wait_for_function("""() => {
                  const list=document.querySelector('#codex-entries');
                  return list.scrollHeight>list.clientHeight+20;
                }""")
                press(13)
                assert focused('#codex-entries')
                assert entries.evaluate('list=>list.scrollTop')==0
                press(13)
                assert focused('#codex-entries'),'D-pad Down skipped the remaining Codex entries.'
                assert entries.evaluate('list=>list.scrollTop')>0
                press(12)
                assert focused('#codex-entries')
                assert entries.evaluate('list=>list.scrollTop')==0
                press(12)
                assert focused('#codex-category')
                press(13)
                assert focused('#codex-entries')
                press(15)
                assert focused('#floor-chart-panel > summary')
                press(12)
                assert focused('#codex-entries')
                steps=entries.evaluate('list=>Math.ceil((list.scrollHeight-list.clientHeight)/Math.max(24,list.clientHeight-24))+2')
                for _ in range(steps):
                    press(13)
                    if not focused('#codex-entries'):
                        break
                assert focused('#floor-chart-panel > summary')
                assert entries.evaluate('list=>Math.abs(list.scrollHeight-list.clientHeight-list.scrollTop)<2')
            press(9)
            page.locator('#pause-overlay').wait_for(state='hidden')
            feed()
            active=position()
            feed(axes=engaged)
            page.wait_for_function("x=>+document.querySelector('canvas').dataset.actorX>x+1",arg=active[0])
            page.evaluate("""() => {
              window.auditPad=null;
              window.dispatchEvent(new Event('gamepaddisconnected'));
            }""")
            page.locator('#pause-overlay').wait_for(state='visible')
            assert page.locator('#gamepad-pause-guide').is_hidden()
            assert page.locator('#gamepad-wide').is_hidden()
            assert abs(canvas_width()-original_width)<.1
            for disc in ('#move-rune-disc','#aim-rune-disc'):
                assert page.locator(disc).is_visible()
            fallback=position()
            page.locator('#resume-btn').click()
            advance_frames()
            assert position()==fallback,'The disconnected stick still affected combat.'
            page.keyboard.down('a')
            try:
                page.wait_for_function("x=>+document.querySelector('canvas').dataset.actorX<x-1",arg=fallback[0])
            finally:
                page.keyboard.up('a')
            check_two_thumb_controls(page)
            page.reload()
            if query=='?seed=first-descent':
                check_floor(page)
            else:
                page.wait_for_function("document.querySelector('canvas').dataset.room==='practice'")
            assert abs(canvas_width()-original_width)<.1
            assert page.locator('#gamepad-wide').is_checked()
            connect()
            page.locator('#pause-overlay').wait_for(state='visible')
            page.wait_for_function("width=>document.querySelector('canvas').getBoundingClientRect().width>width+10",arg=original_width)
            check_wide_geometry()
            async_hidden="""async () => {
              const reads=window.auditPadReads;
              window.returningPad=window.auditPad;
              window.auditPad=null;
              Object.defineProperty(document,'hidden',{configurable:true,value:true});
              document.dispatchEvent(new Event('visibilitychange'));
              for(let frame=0;frame<3;frame++)await new Promise(resolve=>requestAnimationFrame(resolve));
              return window.auditPadReads===reads;
            }"""
            assert page.evaluate(async_hidden)
            page.evaluate("""() => {
              window.auditPad=window.returningPad;
              window.auditPad.buttons[9]={pressed:true};
              delete document.hidden;
              document.dispatchEvent(new Event('visibilitychange'));
            }""")
            page.locator('#gamepad-pause-guide').wait_for(state='visible',timeout=4000)
            assert page.locator('#pause-overlay').is_visible()
            assert canvas_width()>original_width+10
            assert page.locator('#gamepad-wide').is_checked()

            assert page.evaluate(async_hidden)
            page.evaluate("""() => {
              delete document.hidden;
              window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
            }""")
            page.locator('#gamepad-pause-guide').wait_for(state='hidden',timeout=4000)
            assert abs(canvas_width()-original_width)<.1
            page.evaluate("""() => {
              window.auditPad=window.returningPad;
              window.dispatchEvent(new Event('focus'));
            }""")
            page.locator('#gamepad-pause-guide').wait_for(state='visible',timeout=4000)
            assert page.locator('#pause-overlay').is_visible()
            assert canvas_width()>original_width+10
            press(9)
            page.locator('#pause-overlay').wait_for(state='hidden')
            feed()
            resumed=position()
            feed(axes=engaged)
            page.wait_for_function("x=>+document.querySelector('canvas').dataset.actorX>x+1",arg=resumed[0])
        finally:
            context.close()
    print(f'{engine}: moved and fired with a gamepad, widened safely, restored touch grips, and recovered the gamepad on return.',flush=True)


def check_motion_preference(browser, base):
    for query in ('?seed=first-descent','?mode=first-soul'):
        context=browser.new_context(viewport={'width':844,'height':390},reduced_motion='no-preference',service_workers='block')
        try:
            page=context.new_page()
            page.add_init_script("""(() => {
              const prototype=CanvasRenderingContext2D.prototype;
              const fill=Object.getOwnPropertyDescriptor(prototype,'fillStyle');
              const door='rgba(143,252,167,';
              window.auditDoorPulse={count:0,opacity:0};
              // Sample the tint passed to the real open-door painter.
              Object.defineProperty(prototype,'fillStyle',{...fill,set(color){
                if(typeof color==='string'&&color.startsWith(door)){
                  window.auditDoorPulse={count:window.auditDoorPulse.count+1,opacity:Number(color.slice(door.length,-1))};
                }
                fill.set.call(this,color);
              }});
            })()""")
            page.goto(base+query)
            page.locator('#guide-start-btn').click()
            page.wait_for_function("Math.abs(window.auditDoorPulse.opacity-.38)>.025 && window.auditDoorPulse.count>3")
            page.locator('#pause-btn').click()
            page.locator('#pause-overlay').wait_for(state='visible')
            phase=page.evaluate('window.auditDoorPulse.opacity')
            canvas=page.locator('#gameplay-canvas')
            tick=int(canvas.get_attribute('data-physics-tick'))

            def sample_paint(action):
                previous=page.evaluate('window.auditDoorPulse.count')
                action()
                page.wait_for_function('previous=>window.auditDoorPulse.count>previous',arg=previous,timeout=5000)
                return page.evaluate('window.auditDoorPulse.opacity')

            resized=sample_paint(lambda:page.set_viewport_size({'width':932,'height':430}))
            assert abs(resized-phase)<1e-9,(query,'resize changed the paused phase',phase,resized)
            reduced=sample_paint(lambda:page.emulate_media(reduced_motion='reduce'))
            assert abs(reduced-.38)<1e-9,(query,'reduced motion shifted the door tint',reduced)
            resized_reduced=sample_paint(lambda:page.set_viewport_size({'width':844,'height':390}))
            assert abs(resized_reduced-.38)<1e-9,(query,'resize animated the reduced-motion door',resized_reduced)
            restored=sample_paint(lambda:page.emulate_media(reduced_motion='no-preference'))
            assert abs(restored-phase)<1e-9,(query,'returning to standard motion lost the paused phase',phase,restored)
            assert page.locator('#pause-overlay').is_visible()
            assert int(canvas.get_attribute('data-physics-tick'))==tick
            sample_paint(lambda:page.emulate_media(reduced_motion='reduce'))
            page.locator('#resume-btn').click()
            page.wait_for_function("tick=>+document.querySelector('canvas').dataset.physicsTick>tick",arg=tick)
            assert abs(page.evaluate('window.auditDoorPulse.opacity')-.38)<1e-9
        finally:
            context.close()
    print(f'{engine}: resize and system motion changes repainted both paused modes without shifting the saved animation phase.',flush=True)


def check_keyboard_dialogs(browser, base):
    for query in ('?seed=first-descent','?mode=first-soul'):
        context=browser.new_context(viewport={'width':667,'height':375})
        try:
            page=context.new_page()
            page.goto(base+query)
            start=page.locator('#guide-start-btn')
            start.wait_for(state='visible')
            if query=='?mode=first-soul':
                assert page.locator('#run-mode-link').get_attribute('href')=='./'
            assert page.locator('[data-guide-move-grip]').inner_text()=='LEFT'
            assert page.locator('[data-guide-aim-grip]').inner_text()=='RIGHT'
            for key,target in (('Tab','guide-large-menu-text'),('Shift+Tab','guide-start-btn'),('Escape','guide-start-btn')):
                page.keyboard.press(key)
                assert page.locator(':focus').get_attribute('id')==target
            page.keyboard.press('Enter')
            assert page.locator(':focus').get_attribute('id')=='gameplay-canvas'
            page.evaluate("""() => window.dispatchEvent(new CustomEvent('runegrave:relic-acquired',{
              detail:{name:'A relic',rune:'ᛟ',effect:'A newly bound power'}
            }))""")
            for key in ('Tab','Shift+Tab','Escape'):
                page.keyboard.press(key)
                assert page.locator(':focus').get_attribute('id')=='relic-reveal-continue'
            page.keyboard.press('Enter')
            assert page.locator(':focus').get_attribute('id')=='gameplay-canvas'
            page.keyboard.press('Escape')
            assert page.locator(':focus').get_attribute('id')=='pause-overlay'
            page.keyboard.press('Shift+Tab')
            assert page.locator(':focus').get_attribute('id')=='resume-btn'
            page.keyboard.press('Tab')
            assert page.locator(':focus').get_attribute('id')=='guide-replay-btn'

            ledger=page.locator('#run-ledger')
            ledger.locator('summary').press('Space')
            assert ledger.get_attribute('open') is not None
            ledger.locator('summary').press('Space')
            assert ledger.get_attribute('open') is None
            page.locator('#pause-btn').click()
            assert page.locator(':focus').get_attribute('id')=='gameplay-canvas'
            canvas=page.locator('#gameplay-canvas')
            position=float(canvas.get_attribute('data-actor-x'))
            page.keyboard.down('d')
            try:
                page.wait_for_function("x=>+document.querySelector('canvas').dataset.actorX>x+1",arg=position)
            finally:
                page.keyboard.up('d')
        finally:
            context.close()
    print(f'{engine}: guide, relic notice, and Pause contained keyboard focus, '
          'and both modes returned keyboard movement to the playfield.',flush=True)


def check_large_menu_text(browser, base):
    for query in ('?seed=first-descent','?mode=first-soul'):
        context=browser.new_context(viewport={'width':600,'height':320},has_touch=True,service_workers='block')
        try:
            page=context.new_page()
            page.goto(base+query)
            canvas=page.locator('#gameplay-canvas')
            guide=page.locator('#guide-overlay')
            guide.wait_for(state='visible')
            original_canvas=canvas.bounding_box()

            def font(selector):
                return page.locator(selector).evaluate('element=>parseFloat(getComputedStyle(element).fontSize)')

            def check_menu_fit(selector):
                assert page.locator(selector).evaluate('element=>element.scrollWidth<=element.clientWidth+1'),selector

            before=font('#guide-intro')
            page.locator('#guide-large-menu-text').press('Space')
            assert page.locator('#guide-large-menu-text').is_checked()
            assert font('#guide-intro')>=14 and font('#guide-intro')>before
            check_menu_fit('.guide-stone')
            assert canvas.bounding_box()==original_canvas
            page.locator('#guide-start-btn').click()
            page.evaluate("""() => window.dispatchEvent(new CustomEvent('runegrave:relic-acquired',{
              detail:{name:'A relic',rune:'ᛟ',effect:'Increases damage on the first hit against each enemy'}
            }))""")
            assert font('#relic-reveal-effect')>=14
            check_menu_fit('.relic-reveal-stone')
            page.locator('#relic-reveal-continue').click()
            page.locator('#pause-btn').click()
            assert page.locator('#pause-large-menu-text').is_checked()
            assert font('#pause-route')>=14
            if query=='?seed=first-descent':
                page.locator('#saga-codex-panel > summary').click()
                page.locator('#codex-category').select_option('challenges')
                page.locator('#codex-entries li').first.wait_for(state='visible')
                assert font('#codex-category')>=14
                assert font('#codex-entries li:first-child p')>=14
                check_menu_fit('#codex-entries')
                page.locator('#run-save-panel > summary').click()
                check_menu_fit('#run-save-panel .ledger-contents')
                assert font('#save-run-btn')>=14
            check_menu_fit('#pause-overlay .pause-stone')
            page.locator('#resume-btn').click()
            assert canvas.bounding_box()==original_canvas

            page.reload()
            page.locator('#pause-btn').click()
            assert page.locator('#pause-large-menu-text').is_checked()
            page.locator('#pause-large-menu-text').uncheck()
            assert font('#pause-route')<14
            page.locator('#guide-replay-btn').click()
            assert not page.locator('#guide-large-menu-text').is_checked()
            assert font('#guide-intro')==before
        finally:
            context.close()
    print(f'{engine}: larger menu text scrolled within the 600 × 320 layout and persisted in both modes.',flush=True)


def check_high_contrast_hud(browser, base):
    for query in ('?seed=first-descent','?mode=first-soul'):
        context=browser.new_context(viewport={'width':844,'height':390},has_touch=True,service_workers='block')
        try:
            page=context.new_page()
            page.goto(base+query)
            page.locator('#guide-start-btn').click()
            canvas=page.locator('#gameplay-canvas')
            bounds=canvas.bounding_box()
            original=page.locator('.mortal-full').first.evaluate('heart=>getComputedStyle(heart).color')
            page.locator('#pause-btn').click()
            setting=page.locator('#high-contrast-hud')
            assert not setting.is_checked()
            setting.press('Space')
            assert setting.is_checked()
            def contrast_report():
                return page.evaluate("""() => {
              const luminance=value=>{
                const [r,g,b]=value.match(/[0-9.]+/g).slice(0,3).map(channel=>{
                  const intensity=Number(channel)/255;
                  return intensity<=.04045?intensity/12.92:((intensity+.055)/1.055)**2.4;
                });
                return .2126*r+.7152*g+.0722*b;
              };
              const pairs=[
                ['.mortal-full','.grip-left .grip-inset'],
                ['.grip-left .inset-value','.grip-left .grip-inset'],
                ['[data-silver]','.grip-left .grip-foot'],
                ['[data-door-hint]','.grip-right .grip-foot'],
                ['[data-relic-readout]','.grip-right .grip-inset'],
                ['.run-state','.screen-footer'],
                ['.status-version','.screen-status'],
                ['.threat-heading','.threat-strip'],
                ['#rune-bomb-btn small','#rune-bomb-btn']
              ];
              for(const state of ['.mortal-half','.mortal-empty']){
                if(document.querySelector(state))pairs.push([state,'.grip-left .grip-inset']);
              }
              return pairs.map(([label,panel])=>{
                const foreground=luminance(getComputedStyle(document.querySelector(label)).color);
                const background=luminance(getComputedStyle(document.querySelector(panel)).backgroundColor);
                return [label,(Math.max(foreground,background)+.05)/(Math.min(foreground,background)+.05)];
              });
            }""")
            report=contrast_report()
            assert all(ratio>=7 for _,ratio in report),report
            assert page.locator('#rune-bomb-btn').evaluate("button=>getComputedStyle(button).borderTopStyle==='dashed'")
            assert page.evaluate("JSON.parse(localStorage.getItem('runegrave:input:v1')).highContrastHud") is True
            page.locator('#pause-large-menu-text').check()
            assert page.locator('#pause-route').evaluate("node=>parseFloat(getComputedStyle(node).fontSize)>=14")
            assert canvas.bounding_box()==bounds
            page.locator('#resume-btn').click()
            assert canvas.bounding_box()==bounds
            if query=='?mode=first-soul':
                page.evaluate("""async () => {
                  const {EmberTrial}=await import('./js/health/emberTrial.js');
                  const step=EmberTrial.prototype.step;
                  EmberTrial.prototype.step=function(dt,actor,hearts,...args){
                    EmberTrial.prototype.step=step;
                    const state=step.call(this,dt,actor,hearts,...args);
                    hearts.hurt(3,'contrast-audit');
                    return state;
                  };
                }""")
                for selector in ('.mortal-half','.mortal-empty'):
                    page.locator(selector).wait_for(state='visible')
                shapes=page.locator('.mortal-full,.mortal-half,.mortal-empty').all_text_contents()
                assert len(set(shapes))==3
                report=contrast_report()
                assert all(ratio>=7 for _,ratio in report),report
            page.reload()
            page.wait_for_function("document.querySelector('canvas').dataset.room==='practice'")
            page.locator('#pause-btn').click()
            assert setting.is_checked()
            assert page.locator('#pause-large-menu-text').is_checked()
            setting.uncheck()
            assert page.locator('.mortal-full').first.evaluate('heart=>getComputedStyle(heart).color')==original
        finally:
            context.close()
    print(f'{engine}: high-contrast HUD text reached 7:1 in the sampled readouts and kept the canvas geometry in both modes.',flush=True)


def check_hazard_markers(browser, base):
    context=browser.new_context(viewport={'width':600,'height':320},has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        page.add_init_script("""(() => {
          window.hazardMarkerPaints={warning:0,active:0};
          const stroke=CanvasRenderingContext2D.prototype.stroke;
          CanvasRenderingContext2D.prototype.stroke=function(...args){
            if(this.canvas.id==='gameplay-canvas'&&this.lineWidth===1.25&&
              ['#fff7da','rgb(255, 247, 218)'].includes(this.strokeStyle)){
                window.hazardMarkerPaints[this.getLineDash().length?'warning':'active']++;
            }
            return stroke.apply(this,args);
          };
        })()""")
        page.goto(base+'?mode=first-soul')
        page.locator('#guide-start-btn').click()
        canvas=page.locator('#gameplay-canvas')
        original_bounds=canvas.bounding_box()
        page.wait_for_function("document.querySelector('canvas').dataset.physicsTick>120")
        assert page.evaluate('window.hazardMarkerPaints')=={'warning':0,'active':0}
        page.locator('#pause-btn').click()
        page.locator('#hazard-markers').check()
        page.locator('#resume-btn').click()
        page.wait_for_function('window.hazardMarkerPaints.warning>0&&window.hazardMarkerPaints.active>0')
        assert canvas.bounding_box()==original_bounds
        assert canvas.get_attribute('data-heart-units')=='6'

        page.goto(base+'?realm=niflheim&seed=ice-2')
        check_floor(page,'ice-2')
        enter_first_room(page)
        page.wait_for_function('window.hazardMarkerPaints.warning>0&&window.hazardMarkerPaints.active>0')
        page.locator('#pause-btn').click()
        assert page.locator('#hazard-markers').is_checked()
    finally:
        context.close()
    print(f'{engine}: optional hazard rings marked warning and active phases in First Soul and Niflheim.',flush=True)


def check_fewer_particles(browser, base):
    for query in ('?mode=first-soul','?seed=first-descent'):
        context=browser.new_context(viewport={'width':600,'height':320},has_touch=True,service_workers='block')
        try:
            page=context.new_page()
            page.add_init_script("""(() => {
              window.particlePaints={embers:0,sparks:0,hazard:0};
              const prototype=CanvasRenderingContext2D.prototype;
              const rect=prototype.fillRect,stroke=prototype.stroke;
              prototype.fillRect=function(...args){
                if(this.canvas.id==='gameplay-canvas'){
                  const color=this.fillStyle;
                  if(['#6d9e94','rgb(109, 158, 148)'].includes(color))window.particlePaints.embers++;
                  if(['#e4d2ac','rgb(228, 210, 172)','#f8f6cd','rgb(248, 246, 205)'].includes(color))window.particlePaints.sparks++;
                }
                return rect.apply(this,args);
              };
              prototype.stroke=function(...args){
                if(this.canvas.id==='gameplay-canvas'&&this.lineWidth===1.25&&
                  ['#fff7da','rgb(255, 247, 218)'].includes(this.strokeStyle))window.particlePaints.hazard++;
                return stroke.apply(this,args);
              };
            })()""")
            page.goto(base+query)
            page.locator('#guide-start-btn').click()
            canvas=page.locator('#gameplay-canvas')
            initial=int(canvas.get_attribute('data-shots'))
            page.keyboard.down('k')
            try:
                page.wait_for_function("shots=>+document.querySelector('canvas').dataset.shots>shots",arg=initial)
            finally:
                page.keyboard.up('k')
            page.wait_for_function('window.particlePaints.embers>0&&window.particlePaints.sparks>0')
            page.locator('#pause-btn').click()
            setting=page.locator('#fewer-particles')
            assert not setting.is_checked()
            setting.check()
            page.locator('#hazard-markers').check()
            page.evaluate('window.particlePaints={embers:0,sparks:0,hazard:0}')
            shots=int(canvas.get_attribute('data-shots'))
            tick=int(canvas.get_attribute('data-physics-tick'))
            hits=int(canvas.get_attribute('data-hits'))
            page.locator('#resume-btn').click()
            page.keyboard.down('k')
            try:
                page.wait_for_function("""([shots,tick,hits])=>{
                  const data=document.querySelector('canvas').dataset;
                  return +data.shots>shots+2&&+data.boltCount>0&&+data.physicsTick>tick+150&&+data.hits>hits;
                }""",arg=[shots,tick,hits])
            finally:
                page.keyboard.up('k')
            paint=page.evaluate('window.particlePaints')
            assert paint['embers']==0 and paint['sparks']==0 and paint['hazard']>0,paint
            assert canvas.get_attribute('data-heart-units')=='6'
            page.reload()
            page.wait_for_function("document.querySelector('canvas').dataset.room==='practice'")
            page.locator('#pause-btn').click()
            assert setting.is_checked()
            assert page.locator('#hazard-markers').is_checked()
            setting.uncheck()
            page.locator('#resume-btn').click()
            page.wait_for_function('window.particlePaints.embers>0')
        finally:
            context.close()
    print(f'{engine}: reduced particles hid embers and impacts while bolts and the hazard signals stayed visible.',flush=True)


def check_first_soul_return(browser, base):
    for query in ('?seed=first-descent&character=eira','?character=eira'):
        context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
        try:
            page=context.new_page()
            page.goto(base+query)
            canvas=page.locator('#gameplay-canvas')
            page.wait_for_function("document.querySelector('canvas')?.dataset.floorSeed")
            seed=canvas.get_attribute('data-floor-seed')
            check_floor(page,seed)
            enter_first_room(page)
            page.locator('#pause-btn').tap()
            page.locator('#run-mode-link').tap()
            page.wait_for_function("""new URL(location.href).searchParams.get('mode')==='first-soul'&&
                document.querySelector('canvas')?.dataset.room==='practice'""")
            assert canvas.get_attribute('data-floor-seed') is None
            dismiss_guide(page)
            page.locator('#pause-btn').tap()
            page.locator('#run-mode-link').tap()
            page.wait_for_url(base+query)
            check_floor(page,seed,'1,0')
            assert canvas.get_attribute('data-character')=='eira'
        finally:
            context.close()
    print(f'{engine}: returned from First Soul to Eira\'s original replay and unseeded campaign checkpoints.',
          flush=True)


def check_grip_boundaries(browser, base):
    context=browser.new_context(viewport={'width':1194,'height':270},is_mobile=True,has_touch=True)
    try:
        page=context.new_page()
        page.goto(base+'?seed=first-descent')
        page.locator('.size-warning').wait_for(state='visible')
        assert not page.locator('#gameplay-canvas').is_visible()
        page.set_viewport_size({'width':667,'height':375})
        page.locator('.size-warning').wait_for(state='hidden')
        check_floor(page)
        cases=[(591,320,0,0),(600,210,0,0),(667,375,47,47),(780,360,47,5),(780,360,5,47)]
        for width,height,left,right in cases:
            page.set_viewport_size({'width':width,'height':height})
            if left:
                # Override only the safe-area padding to exercise notch layouts in desktop engines.
                insets=page.add_style_tag(content=
                    f'.handheld{{padding-inline:{left}px {right}px;padding-bottom:21px}}')
            check_floor(page)
            clipped=page.evaluate("""() => [...document.querySelectorAll(
              '.grip-head > span, .rune-key, #pause-btn, [data-door-hint]'
            )].filter(element=>{
              const rect=element.getBoundingClientRect();
              const grip=element.closest('.grip').getBoundingClientRect();
              return rect.width&&rect.height&&(rect.left<grip.left-.2||rect.right>grip.right+.2
                ||rect.top<grip.top-.2||rect.bottom>grip.bottom+.2);
            }).map(element=>element.id||element.textContent)""")
            assert not clipped,(width,height,left,right,clipped)
            pause=page.locator('#pause-btn').bounding_box()
            assert pause and pause['height']>=34,(width,height,left,right,pause)
            page.touchscreen.tap(pause['x']+pause['width']/2,pause['y']+pause['height']-2)
            page.locator('#pause-overlay').wait_for(state='visible')
            page.locator('#resume-btn').tap()
            if left:
                insets.evaluate('element=>element.remove()')
    finally:
        context.close()
    print(f'{engine}: Pause and the grip labels fit compact landscape and simulated safe-area insets. '
          'A tap near the bottom edge of Pause opened the menu in every case.',flush=True)


def stop_origin(server,worker):
    port=server.server_port
    server.shutdown()
    server.server_close()
    worker.join()
    try:
        create_connection(('127.0.0.1',port),timeout=2).close()
    except OSError:
        return
    raise AssertionError('The offline test server still accepts connections.')


def restore_victory_backup(browser, base, seed, backup):
    context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,service_workers='block')
    try:
        payload=json.loads(backup)
        assert payload['schema']==2 and payload['run']['outcome']=='running'
        assert [victory['attempt'] for victory in payload['victories']]==[seed]
        assert payload['victories'][0]['outcome']=='complete'
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(base+'?seed='+seed)
        check_floor(page,seed)
        page.locator('#pause-btn').click()
        page.locator('#run-save-panel > summary').click()
        picker=page.locator('#import-run-file')
        picker.set_input_files({'name':'victory-backup.json','mimeType':'application/json','buffer':backup})
        page.wait_for_function("document.querySelector('[data-save-status]').textContent.startsWith('Run imported.')")
        check_floor(page,seed)
        assert page.evaluate('''async ([seed,successor])=>{
          const {openRunDatabase,runSlot,readRun}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const {run,progress}=await readRun(db,runSlot(seed));
            return run?.current?.attempt===successor&&run.current.inventory.relics.includes('hel-thread')&&
              progress.routeVictories?.['frost-crossing']===seed&&progress.endingVictories?.['hels-dominion']===seed&&
              progress.codex?.history?.filter(entry=>entry.attempt===seed).length===1;
          }finally{db.close();}
        }''',arg=[seed,payload['run']['attempt']])
        page.reload()
        check_floor(page,seed)
        assert page.locator('canvas').get_attribute('data-relic-count')=='1'
        assert not errors,errors
        print(f'{engine}: the exported backup restored a queued victory and active descent in a new profile.',flush=True)
    finally:
        context.close()


def check_victory_write_recovery(browser, base):
    context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        seed='victory-save-recovery'
        page.goto(base+'__save_recovery_probe__')
        room=page.evaluate('''async seed=>{
          const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
          const {MortalHearts}=await import('./js/health/mortalHearts.js');
          const {makeRootvaultWorld}=await import('./js/physics/world.js');
          const {placeFloorDoors}=await import('./js/run/floorDoors.js');
          const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
          const branch='frost-crossing';
          const floor=createFloorGraph(seed,3,undefined,FLOOR_GENERATION,branch);
          const guardian=floor.rooms[floor.boss];
          const world=makeRootvaultWorld(420,235);
          const [door]=placeFloorDoors(world,[guardian.doors.north?'south':'north']);
          const snapshot={
            attempt:seed,seed,branch,generation:FLOOR_GENERATION,floorNumber:3,room:guardian.id,boss:guardian.boss,
            outcome:'running',actor:door.arrival,world:{x:world.width,y:world.height},
            health:new MortalHearts().exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},
            supplies:{keys:0,bombs:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:[[guardian.id,[]]],
            currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0
          };
          const db=await openRunDatabase();
          try{await writeRun(db,runSlot(seed),0,snapshot);}
          finally{db.close();}
          return guardian.id;
        }''',arg=seed)
        page.goto(base+'?seed='+seed)
        check_floor(page,seed,room)
        page.evaluate('''attempt=>{
          window.blockVictoryWrite=true;
          window.abortedVictories=0;
          window.blockSuccessorWrite=false;
          window.abortedSuccessors=0;
          const faults=new WeakMap();
          const put=IDBObjectStore.prototype.put;
          IDBObjectStore.prototype.put=function(...args){
            const tx=this.transaction;
            // Keep every asynchronous request in a transaction under the same fault.
            if(!faults.has(tx))faults.set(tx,{victory:window.blockVictoryWrite,successor:window.blockSuccessorWrite});
            const fault=faults.get(tx);
            const request=put.apply(this,args);
            if(fault.victory&&this.name==='profiles'&&args[0].endingVictories?.['hels-dominion']===attempt){
              window.abortedVictories++;
              tx.abort();
            }
            if(fault.successor&&this.name==='runs'&&args[0].current.attempt!==attempt){
              request.addEventListener('success',()=>{
                window.abortedSuccessors++;
                tx.abort();
              },{once:true});
            }
            return request;
          };
        }''',arg=seed)
        walk_to_exit(page,room)
        page.wait_for_function('window.abortedVictories>0')
        assert page.locator('#clear-heading').text_content()=='Hel’s Dominion'
        failures=page.evaluate('window.abortedVictories')
        page.locator('#trial-new-run-btn').click()
        check_floor(page,seed)
        page.locator('#pause-btn').click()
        page.wait_for_function('count=>window.abortedVictories>count',arg=failures,timeout=6_000)
        page.evaluate('() => {window.blockSuccessorWrite=true;window.blockVictoryWrite=false;}')
        page.wait_for_function('window.abortedSuccessors>0',timeout=6_000)
        before=page.evaluate('''async seed=>{
          const {openRunDatabase,runSlot,readRun}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const {run,progress}=await readRun(db,runSlot(seed));
            return {revision:run.revision,current:run.current.attempt,outcome:run.current.outcome,
              victories:Object.keys(progress.victories),endings:Object.keys(progress.endingVictories??{})};
          }finally{db.close();}
        }''',arg=seed)
        assert before['current']==seed and before['outcome']=='running' and not before['victories'] and not before['endings'],before
        page.locator('#run-save-panel > summary').click()
        with page.expect_download() as event:
            page.locator('#export-run-btn').click()
        restore_victory_backup(browser,base,seed,Path(event.value.path()).read_bytes())
        page.evaluate('window.blockSuccessorWrite=false')
        assert page.evaluate('''async ([seed,revision])=>{
          const {openRunDatabase,runSlot,readRun}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const deadline=performance.now()+6_000;
            while(performance.now()<deadline){
              const {run,progress}=await readRun(db,runSlot(seed));
              const current=run?.current;
              const history=progress.codex?.history?.filter(entry=>entry.attempt===seed);
              if(current?.outcome==='running'&&current.attempt!==seed&&current.floorNumber===1&&
                current.inventory.relics.includes('hel-thread')&&progress.routeVictories?.['frost-crossing']===seed&&
                progress.endingVictories?.['hels-dominion']===seed&&history?.length===1&&history[0].ending==='hels-dominion'){
                return run.revision===revision+1&&run.previous?.attempt===seed&&run.previous?.outcome==='complete';
              }
              await new Promise(resolve=>setTimeout(resolve,50));
            }
            return false;
          }finally{db.close();}
        }''',arg=[seed,before['revision']])
        page.reload()
        check_floor(page,seed)
        assert page.locator('canvas').get_attribute('data-relic-count')=='1'
        assert not errors,errors
        print(f'{engine}: recovered the Frost Crossing victory, successor, and backup checkpoint in one revision.',flush=True)
    finally:
        context.close()


def check_terminal_layout(page, overlay, selectors):
    panel = page.locator(f'{overlay} .death-stone')
    panel.wait_for(state='visible')
    for selector in selectors:
        element = panel.locator(selector)
        element.scroll_into_view_if_needed()
        assert element.evaluate('''element => {
          const panel=element.closest('.death-stone');
          const bounds=panel.getBoundingClientRect();
          const rect=element.getBoundingClientRect();
          const hit=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
          return rect.top>=bounds.top-1&&rect.bottom<=bounds.bottom+1&&
            rect.left>=bounds.left-1&&rect.right<=bounds.right+1&&element.contains(hit);
        }'''), f'{selector} is clipped or covered at {page.viewport_size}'


def check_terminal_keyboard(page, overlay, first, last):
    def focused(selector):
        return page.locator(selector).evaluate('element=>element===document.activeElement')

    assert focused(overlay),f'Keyboard focus did not move to {overlay}.'
    for key,target in [('Shift+Tab',last),('Tab',first),('Shift+Tab',last),('Escape',last)]:
        page.keyboard.press(key)
        assert focused(target),f'{key} moved focus away from {target} in {overlay}.'


def check_first_soul_defeat_keyboard(browser, base):
    context=browser.new_context(viewport={'width':844,'height':390})
    try:
        page=context.new_page()
        page.goto(base+'?mode=first-soul')
        page.locator('#guide-start-btn').click()
        # Inject one wound into the real First Soul health and result flow.
        page.evaluate("""async () => {
          const {EmberTrial}=await import('./js/health/emberTrial.js');
          const step=EmberTrial.prototype.step;
          EmberTrial.prototype.step=function(dt,actor,hearts,...args){
            EmberTrial.prototype.step=step;
            const outcome=step.call(this,dt,actor,hearts,...args);
            hearts.hurt(hearts.state.units,'first-soul-keyboard-audit');
            return outcome;
          };
        }""")
        panel=page.locator('#death-overlay')
        panel.wait_for(state='visible')
        check_terminal_keyboard(page,'#death-overlay','#restart-btn','#restart-btn')
        page.keyboard.press('Space')
        panel.wait_for(state='hidden')
        canvas=page.locator('#gameplay-canvas')
        assert canvas.evaluate('element=>element===document.activeElement')
        position=float(canvas.get_attribute('data-actor-x'))
        page.keyboard.down('d')
        try:
            page.wait_for_function("x=>+document.querySelector('canvas').dataset.actorX>x+1",arg=position)
        finally:
            page.keyboard.up('d')
        print(f'{engine}: First Soul kept defeat focus on Reweave and returned keyboard movement after restart.',flush=True)
    finally:
        context.close()


def check_campaign_terminal_backup(browser, base, fallen, branch='frost-crossing'):
    context=browser.new_context(viewport={'width':600,'height':320},is_mobile=True,has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        seed='campaign-defeat-backup' if fallen else f'{branch}-ending-backup' if branch!='frost-crossing' else 'campaign-ending-backup'
        outcome='dead' if fallen else 'complete'
        page.goto(base+'__terminal_backup_probe__')
        room=page.evaluate('''async ([seed,fallen,branch])=>{
          const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
          const {MortalHearts}=await import('./js/health/mortalHearts.js');
          const {HostileEncounter}=await import('./js/enemies/encounters.js');
          const {makeRootvaultWorld}=await import('./js/physics/world.js');
          const {makeChamberWorld}=await import('./js/run/roomGeometry.js');
          const {placeFloorDoors}=await import('./js/run/floorDoors.js');
          const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
          const number=branch==='frost-crossing'?3:4;
          const floor=createFloorGraph(seed,number,undefined,FLOOR_GENERATION,branch);
          const guardian=floor.rooms[floor.boss];
          const world=guardian.geometry?makeChamberWorld(guardian.geometry):makeRootvaultWorld(420,235);
          const [door]=placeFloorDoors(world,[guardian.doors.north?'south':'north']);
          const health=new MortalHearts();
          if(fallen){
            health.hurt(health.state.units-1,'audit-wound');
            for(let tick=0;tick<30;tick++)health.step(1/30);
          }
          const encounter=fallen?new HostileEncounter(world,'warden',door.arrival,undefined,door.direction,guardian.boss).exportSave():undefined;
          const checkpoint={attempt:seed,seed,branch,generation:FLOOR_GENERATION,floorNumber:number,room:guardian.id,boss:guardian.boss,
            outcome:'running',actor:door.arrival,world:{x:world.width,y:world.height},health:health.exportSave(),
            inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:fallen?1:0},loadout:{},revealed:[],
            hoardUnlocked:false,cleared:fallen?[]:[[guardian.id,[]]],encounter,currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
          const db=await openRunDatabase();
          try{await writeRun(db,runSlot(seed),0,checkpoint);}
          finally{db.close();}
          return guardian.id;
        }''',arg=[seed,fallen,branch])
        page.add_init_script('''(()=>{
          localStorage.setItem('runegrave:input:v1',JSON.stringify({largeMenuText:true}));
          window.blockTerminalSave=true;
          const put=IDBObjectStore.prototype.put;
          IDBObjectStore.prototype.put=function(...args){
            const request=put.apply(this,args);
            if(window.blockTerminalSave&&this.name==='profiles'&&args[0].codex?.history.some(entry=>
              entry.attempt===new URL(location.href).searchParams.get('seed'))){
              window.terminalSaveFailed=true;
              this.transaction.abort();
            }
            return request;
          };
        })()''')
        page.goto(base+'?seed='+seed)
        check_floor(page,seed,room)
        overlay='#death-overlay' if fallen else '#trial-clear-overlay'
        if fallen:
            if not page.locator(overlay).is_visible():
                page.keyboard.press('b')
        else:
            walk_to_exit(page,room)
        page.locator(overlay).wait_for(state='visible')
        if branch=='asgard':
            assert page.locator('#clear-heading').inner_text()=='The Throne of Asgard'
        elif branch=='gjoll-below':
            assert page.locator('#clear-heading').inner_text()=='The Debt of Gjöll'
        page.wait_for_function('window.terminalSaveFailed===true')
        status='#defeat-return-save-status' if fallen else '#campaign-return-save-status'
        export='#export-defeat-backup' if fallen else '#export-clear-backup'
        restart='#restart-btn' if fallen else '#trial-new-run-btn'
        brynja=f'{overlay} [data-choose-brynja]'
        first=brynja if not fallen and page.locator(brynja).is_visible() else restart
        check_terminal_keyboard(page,overlay,first,export)
        assert page.locator(status).evaluate('element=>parseFloat(getComputedStyle(element).fontSize)>=14')
        assert page.locator(export).is_visible()
        check_terminal_layout(page,overlay,[status,export])
        page.wait_for_function("selector=>document.querySelector(selector).textContent.startsWith('Save unavailable.')",arg=status)
        with page.expect_download() as event:
            page.keyboard.press('Enter')
        run=json.loads(Path(event.value.path()).read_bytes())['run']
        assert run['attempt']==seed and run['outcome']==outcome and run['branch']==branch
        assert not page.locator('#return-after-defeat' if fallen else '#return-to-campaign').is_visible()
        page.evaluate('window.blockTerminalSave=false')
        page.wait_for_function("selector=>document.querySelector(selector).textContent==='Run saved on this device.'",arg=status)
        page.reload()
        check_floor(page,seed,room)
        page.locator(overlay).wait_for(state='visible')
        assert page.locator(':focus').get_attribute('id')==overlay[1:]
        page.keyboard.press('r')
        check_floor(page,seed)
        assert page.locator(':focus').get_attribute('id')=='gameplay-canvas'
        print(f'{engine}: exported the {branch} {"defeat" if fallen else "ending"} from its 600 × 320 result screen and reopened it after storage recovered.',flush=True)
    finally:
        context.close()


def check_helheim_ending_door(browser, base):
    context=browser.new_context(viewport={'width':844,'height':390},has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        seed='helheim-two-doors'
        page.goto(base+'__helheim_choice_probe__')
        room=page.evaluate('''async seed=>{
          const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
          const {makeRootvaultWorld}=await import('./js/physics/world.js');
          const {placeFloorDoors}=await import('./js/run/floorDoors.js');
          const {MortalHearts}=await import('./js/health/mortalHearts.js');
          const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
          const floor=createFloorGraph(seed,3),guardian=floor.rooms[floor.boss];
          const world=makeRootvaultWorld(420,235);
          const [exit]=placeFloorDoors(world,[guardian.doors.north?'south':'north']);
          const checkpoint={attempt:seed,seed,generation:FLOOR_GENERATION,floorNumber:3,room:guardian.id,boss:guardian.boss,
            outcome:'running',actor:exit.arrival,world:{x:world.width,y:world.height},health:new MortalHearts().exportSave(),
            inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},revealed:[],
            hoardUnlocked:false,cleared:[[guardian.id,[]]],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
          const db=await openRunDatabase();
          try{
            await writeRun(db,runSlot(seed),0,{...checkpoint,attempt:'prior-helheim',outcome:'complete'});
            await writeRun(db,runSlot(seed),1,checkpoint);
          }finally{db.close();}
          return guardian.id;
        }''',arg=seed)
        page.goto(base+'?seed='+seed)
        check_floor(page,seed,room)
        exits=page.locator('[data-run-status]').inner_text()
        assert 'ENDING' in exits and 'LOWER FERRY' in exits,exits
        walk_to_exit(page,room)
        page.locator('#trial-clear-overlay').wait_for(state='visible')
        assert page.locator('#clear-heading').inner_text()=='Hel’s Dominion'
        assert not errors,errors
        print(f'{engine}: Hel’s Dominion remained playable from its ending door while the Lower Ferry was available.',flush=True)
    finally:
        context.close()


def check_imported_route_hints(browser, base):
    context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        seed='route-backup-hints'
        page.goto(base+'?seed='+seed)
        check_floor(page,seed)
        hint=page.locator('#campaign-route-hint')
        frost_hint='Clear Niflheim to open Frost Crossing after Rootvault.'
        asgard_hint='Reach Hel’s Dominion to open The Shattered Causeway after Ashen Vault.'
        ferry_hint='Reach Hel’s Dominion to open The Shore of Náströnd after The Halls of Hel.'
        serpent_hint='Reach Hel’s Dominion and clear Jötunheim to open The Serpent’s Gullet after Ashen Vault.'
        new_run='Newer campaign routes require a new descent.'
        locked_hint=f'{frost_hint} {asgard_hint} {serpent_hint} {ferry_hint}'
        assert hint.text_content()==locked_hint
        page.locator('#pause-btn').click()
        page.locator('#run-save-panel > summary').click()
        with page.expect_download() as event:
            page.locator('#export-run-btn').click()
        original=json.loads(Path(event.value.path()).read_bytes())
        original_run=original['run']
        for overrides, chapter, expected in [
            ({'generation':4},'rootvault',new_run),
            ({'generation':5},'rootvault',f'{frost_hint} {new_run}'),
            ({'generation':6},'rootvault',f'{frost_hint} {asgard_hint} {new_run}'),
            ({'generation':15},'rootvault',f'{frost_hint} {asgard_hint} {ferry_hint} {new_run}'),
            ({'floorNumber':2,'branch':'frost-crossing'},'frost-crossing',''),
            ({},'rootvault',locked_hint),
        ]:
            if not page.locator('#pause-overlay').is_visible():
                page.locator('#pause-btn').click()
            if page.locator('#run-save-panel').get_attribute('open') is None:
                page.locator('#run-save-panel > summary').click()
            backup={**original,'run':{**original_run,**overrides}}
            page.locator('#import-run-file').set_input_files({
                'name':'campaign-backup.json','mimeType':'application/json','buffer':json.dumps(backup).encode(),
            })
            expected_run=backup['run']
            assert page.evaluate('''async ([seed,generation,floor,branch])=>{
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{
                const until=performance.now()+10_000;
                while(performance.now()<until){
                  const {run}=await readRun(db,runSlot(seed));
                  const saved=run?.current;
                  if(saved?.generation===generation&&saved.floorNumber===floor&&(saved.branch??null)===branch)return true;
                  await new Promise(resolve=>setTimeout(resolve,50));
                }
                return false;
              }finally{db.close();}
            }''',[seed,expected_run['generation'],expected_run.get('floorNumber',1),expected_run.get('branch')]), chapter
            assert page.locator('canvas').get_attribute('data-chapter')==chapter
            assert hint.text_content()==expected,(chapter,hint.text_content())
            page.reload()
            check_floor(page,seed)
            assert page.locator('canvas').get_attribute('data-chapter')==chapter
            assert hint.text_content()==expected,(chapter,hint.text_content())
        assert not errors,errors
        print(f'{engine}: campaign hints followed a legacy import, a Frost Crossing checkpoint, and the original descent.',flush=True)
    finally:
        context.close()


def check_portable_recovery(browser, base):
    context=browser.new_context(viewport={'width':844,'height':390},has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        url=base+'?seed=first-descent'
        page.goto(url)
        check_floor(page)
        page.locator('#pause-btn').click()
        panel=page.locator('#run-save-panel')
        panel.locator('summary').click()
        panel.locator('#save-run-btn').click()
        page.wait_for_function("document.querySelector('#run-save-panel [data-save-status]').textContent==='Run saved on this device.'")
        with page.expect_download() as initial:
            panel.locator('#export-run-btn').click()
        original=Path(initial.value.path()).read_bytes()
        page.evaluate("""() => {
          const transaction=IDBDatabase.prototype.transaction;
          IDBDatabase.prototype.transaction=function(stores,mode,...args){
            if(mode==='readwrite')throw new DOMException('Test write failure','QuotaExceededError');
            return transaction.call(this,stores,mode,...args);
          };
        }""")
        page.locator('#resume-btn').click()
        enter_first_room(page)
        page.locator('#pause-btn').click()
        panel.locator('#import-run-file').set_input_files(
            {'name':'original.json','mimeType':'application/json','buffer':original})
        check_floor(page)
        page.locator('#pause-btn').click()
        page.locator('#run-mode-link').click()
        page.wait_for_function("""() => document.querySelector(
          '#run-save-panel [data-save-status]').textContent==='Export a backup before leaving this descent.'""")
        assert page.url==url
        with page.expect_download() as combined:
            panel.locator('#export-run-btn').click()
        backup=Path(combined.value.path()).read_bytes()
        payload=json.loads(backup)
        assert payload['run']['room']=='0,0' and payload['recovery']['room']=='1,0'
        page.locator('#run-mode-link').click()
        page.wait_for_function("""new URL(location.href).searchParams.get('mode')==='first-soul'&&
            document.querySelector('canvas')?.dataset.room==='practice'""")
        page.locator('#pause-btn').click()
        page.locator('#run-mode-link').click()
        page.wait_for_url(url)
        check_floor(page)
        page.locator('#pause-btn').click()
        panel.locator('summary').click()
        panel.locator('#import-recovery').check()
        panel.locator('#import-run-file').set_input_files(
            {'name':'recovery.json','mimeType':'application/json','buffer':backup})
        check_floor(page,room='1,0')
        page.wait_for_function("""document.querySelector(
          '#run-save-panel [data-save-status]').textContent.startsWith('Run imported.')""")
        page.reload()
        check_floor(page,room='1,0')
    finally:
        context.close()
    print(f'{engine}: exported the active run and unsaved pre-import room, then restored the recovery copy.',
          flush=True)


def check_save_after_storage_returns(browser, base):
    backup=None
    for case in ('fresh','existing','import'):
        existing=case=='existing'
        context=browser.new_context(viewport={'width':844,'height':390},has_touch=True,service_workers='block')
        try:
            context.add_init_script("""(() => {
              window.blockStartupStorage=new URL(location.href).searchParams.has('storage-probe');
              if(window.blockStartupStorage){
                // Check the immediate recovery revision independently of the periodic writer.
                const interval=window.setInterval.bind(window);
                window.setInterval=(callback,delay,...args)=>delay===1100?0:interval(callback,delay,...args);
              }
              const open=IDBFactory.prototype.open;
              IDBFactory.prototype.open=function(name,...args){
                if(name==='runegrave-progress'&&window.blockStartupStorage){
                  throw new DOMException('Test storage unavailable','InvalidStateError');
                }
                return open.call(this,name,...args);
              };
            })()""")
            page=context.new_page()
            realm=None if existing else 'niflheim'
            url=base+'?seed=first-descent&character=eira'+('&realm=niflheim' if realm else '')

            def saved_record():
                return page.evaluate("""async realm => {
                  const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
                  const db=await openRunDatabase();
                  try{return (await readRun(db,runSlot('first-descent','eira',undefined,realm??undefined))).run??null;}
                  finally{db.close();}
                }""",arg=realm)

            if existing:
                page.goto(url)
                check_floor(page)
                enter_first_room(page)
                page.locator('#pause-btn').click()
                page.locator('#run-save-panel > summary').click()
                page.locator('#save-run-btn').click()
                page.wait_for_function("document.querySelector('#run-save-panel [data-save-status]').textContent==='Run saved on this device.'")
                before=saved_record()
                assert before and before['current']['room']=='1,0'
            page.goto(url+'&storage-probe')
            check_floor(page)
            assert page.locator('canvas').get_attribute('data-character')=='eira'
            if case=='fresh':
                enter_first_room(page)
            page.locator('#pause-btn').click()
            panel=page.locator('#run-save-panel')
            panel.locator('summary').click()
            assert panel.locator('[data-save-status]').text_content().startswith('Storage unavailable.')
            page.evaluate('window.blockStartupStorage=false')
            if case=='import':
                assert backup
                panel.locator('#import-run-file').set_input_files(
                    {'name':'eira-recovered.json','mimeType':'application/json','buffer':backup})
                expected='Run imported. Your previous save is backed up.'
            else:
                panel.locator('#save-run-btn').click()
                expected='A saved run is available on this device.' if existing else 'Run saved on this device.'
            page.wait_for_function("""expected => document.querySelector(
              '#run-save-panel [data-save-status]').textContent.startsWith(expected)""",arg=expected,timeout=5000)
            recorded=saved_record()
            assert recorded and recorded['current']['room']=='1,0'
            if case=='fresh':
                with page.expect_download() as download:
                    panel.locator('#export-run-btn').click()
                backup=Path(download.value.path()).read_bytes()
            elif existing:
                assert recorded==before
                assert page.locator('canvas').get_attribute('data-floor-room')=='0,0'
                with page.expect_download() as download:
                    panel.locator('#export-run-btn').click()
                payload=json.loads(Path(download.value.path()).read_bytes())
                assert payload['run']['room']=='0,0'
            else:
                assert recorded['previous']['room']=='0,0'
            page.goto(url)
            check_floor(page,room='1,0')
            assert page.locator('canvas').get_attribute('data-character')=='eira'
        finally:
            context.close()
    print(f'{engine}: Save Now and Import reconnected after launch and protected earlier saved progress.',
          flush=True)


def check_save_after_connection_closes(browser, base):
    for advanced in (False,True):
        context=browser.new_context(viewport={'width':844,'height':390},has_touch=True,service_workers='block')
        try:
            context.add_init_script("""(() => {
              const open=IDBFactory.prototype.open;
              IDBFactory.prototype.open=function(name,...args){
                const request=open.call(this,name,...args);
                if(name==='runegrave-progress')request.addEventListener('success',()=>{
                  window.runtimeRunDb??=request.result;
                });
                return request;
              };
            })()""")
            first=context.new_page()
            url=base+'?seed=first-descent'
            first.goto(url)
            check_floor(first)
            first.locator('#pause-btn').click()
            panel=first.locator('#run-save-panel')
            panel.locator('summary').click()
            panel.locator('#save-run-btn').click()
            first.wait_for_function("document.querySelector('#run-save-panel [data-save-status]').textContent==='Run saved on this device.'")
            first.evaluate('window.runtimeRunDb.close()')
            if advanced:
                second=context.new_page()
                second.goto(url)
                check_floor(second)
                if second.locator('#resume-btn').is_visible():
                    second.locator('#resume-btn').click()
                enter_first_room(second)
                second.locator('#pause-btn').click()
                second.locator('#run-save-panel > summary').click()
                second.locator('#save-run-btn').click()
                second.wait_for_function("document.querySelector('#run-save-panel [data-save-status]').textContent==='Run saved on this device.'")

            def saved_record():
                return first.evaluate("""async () => {
                  const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
                  const db=await openRunDatabase();
                  try{return (await readRun(db,runSlot('first-descent'))).run;}
                  finally{db.close();}
                }""")

            before=saved_record()
            assert before['current']['room']==('1,0' if advanced else '0,0')
            first.locator('#resume-btn').click()
            enter_first_room(first)
            first.locator('#pause-btn').click()
            panel.locator('#save-run-btn').click()
            first.wait_for_function("""advanced => {
              const status=document.querySelector('#run-save-panel [data-save-status]').textContent;
              return status.startsWith(advanced?'The saved checkpoint changed':'Run saved on this device.');
            }""",arg=advanced)
            after=saved_record()
            if advanced:
                assert after==before
            else:
                assert after['revision']>before['revision'] and after['current']['room']=='1,0'
            first.reload()
            check_floor(first,room='1,0')
        finally:
            context.close()
    print(f'{engine}: Save Now reopened a closed connection and preserved a checkpoint advanced by another tab.',
          flush=True)


def check_resumed_save_conflict(browser, base):
    for event in ('visibilitychange','pageshow'):
        context=browser.new_context(viewport={'width':844,'height':390},has_touch=True,service_workers='block')
        try:
            first=context.new_page()
            url=base+'?seed=first-descent'
            first.goto(url)
            check_floor(first)
            first.locator('#pause-btn').click()
            first.locator('#run-save-panel > summary').click()
            first.locator('#save-run-btn').click()
            first.wait_for_function("document.querySelector('#run-save-panel [data-save-status]').textContent==='Run saved on this device.'")
            first.locator('#run-save-panel > summary').click()
            first.evaluate("""() => {
              Object.defineProperty(document,'hidden',{value:true,configurable:true});
              document.dispatchEvent(new Event('visibilitychange'));
            }""")
            second=context.new_page()
            second.goto(url)
            check_floor(second)
            if second.locator('#resume-btn').is_visible():
                second.locator('#resume-btn').click()
            enter_first_room(second)
            second.locator('#pause-btn').click()
            second.locator('#run-save-panel > summary').click()
            second.locator('#save-run-btn').click()
            assert second.evaluate("""async () => {
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{
                const slot=runSlot('first-descent'),deadline=performance.now()+3_000;
                while(performance.now()<deadline){
                  if((await readRun(db,slot)).run?.current?.room==='1,0')return true;
                  await new Promise(resolve=>setTimeout(resolve,50));
                }
                return false;
              }finally{db.close();}
            }""")
            first.evaluate("""event => {
              Object.defineProperty(document,'hidden',{value:false,configurable:true});
              if(event==='pageshow')window.dispatchEvent(new PageTransitionEvent(event,{persisted:true}));
              else document.dispatchEvent(new Event(event));
            }""",arg=event)
            panel=first.locator('#run-save-panel')
            first.locator('#run-save-panel[open]').wait_for(state='visible',timeout=5000)
            assert 'Another tab' in panel.locator('[data-save-status]').text_content()
            assert first.locator('#gameplay-canvas').get_attribute('data-floor-room')=='0,0'
            assert first.locator('#pause-overlay').is_visible()
            with first.expect_download() as download:
                panel.locator('#export-run-btn').click()
            payload=json.loads(Path(download.value.path()).read_bytes())
            assert payload['run']['room']=='0,0'
            first.reload()
            check_floor(first,room='1,0')
        finally:
            context.close()
    print(f'{engine}: a returning tab offered a backup while the newer checkpoint stayed in storage.',flush=True)


def check_backup_slot_guidance(browser, base):
    context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        page.goto(base+'?seed=first-descent&character=eira')
        check_floor(page)
        page.locator('#pause-btn').click()
        page.locator('#run-save-panel > summary').click()
        with page.expect_download() as event:
            page.locator('#export-run-btn').click()
        backup=Path(event.value.path()).read_bytes()
        cases=[
            ('?seed=first-descent','first-descent','wayfarer',None,
             'Open Midgard with Eira to import this backup.'),
            ('?seed=ice-2&character=eira','ice-2','eira',None,
             'Open the replay with seed “first-descent” to import this backup.'),
            ('?seed=first-descent&character=eira&realm=niflheim','first-descent','eira','niflheim',
             'Open Midgard with Eira to import this backup.'),
        ]
        for query,seed,hero,realm,message in cases:
            page.goto(base+query)
            check_floor(page,seed)
            page.locator('#pause-btn').click()
            panel=page.locator('#run-save-panel')
            panel.locator('summary').click()
            panel.locator('#save-run-btn').click()
            page.wait_for_function("document.querySelector('#run-save-panel [data-save-status]').textContent==='Run saved on this device.'")
            def saved_record():
                return page.evaluate('''async ([seed,hero,realm])=>{
                  const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
                  const db=await openRunDatabase();
                  try{return (await readRun(db,runSlot(seed,hero,undefined,realm??undefined))).run;}
                  finally{db.close();}
                }''',arg=[seed,hero,realm])
            before=saved_record()
            assert before and before['current']['seed']==seed
            panel.locator('#import-run-file').set_input_files(
                {'name':'eira-backup.json','mimeType':'application/json','buffer':backup})
            page.wait_for_function("""expected => {
              const message=document.querySelector('#run-save-panel [data-save-status]').textContent;
              return message===expected||message.includes('could not be imported');
            }""",arg=message)
            actual=panel.locator('[data-save-status]').text_content()
            assert actual==message,(query,actual)
            assert saved_record()==before
            assert page.locator('#pause-overlay').is_visible()
        print(f'{engine}: wrong hero, replay, and realm imports identified the right descent and preserved each active save.',
              flush=True)
    finally:
        context.close()


def check_backup_repair(browser, base):
    context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        seed='backup-repair'

        def saved_record():
            return page.evaluate('''async seed=>{
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{return (await readRun(db,runSlot(seed))).run;}
              finally{db.close();}
            }''',arg=seed)

        page.goto(base+'?seed='+seed)
        check_floor(page,seed)
        enter_first_room(page)
        page.locator('#pause-btn').click()
        page.locator('#run-save-panel > summary').click()
        with page.expect_download() as event:
            page.locator('#export-run-btn').click()
        backup=Path(event.value.path()).read_bytes()
        attempt=json.loads(backup)['run']['attempt']
        for newer_schema in (True,False):
            page.evaluate('''async ([seed,newer])=>{
              const {openRunDatabase,runSlot,RUN_SAVE_SCHEMA}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{
                await new Promise((resolve,reject)=>{
                  const tx=db.transaction('runs','readwrite');
                  tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
                  tx.objectStore('runs').put({schema:RUN_SAVE_SCHEMA+(newer?1:0),revision:42,savedAt:Date.now(),
                    current:{damaged:'current'},previous:{damaged:'previous'}},runSlot(seed));
                });
              }finally{db.close();}
            }''',arg=[seed,newer_schema])
            page.reload()
            check_floor(page,seed)
            page.locator('#pause-btn').click()
            page.locator('#run-save-panel > summary').click()
            status=page.locator('#run-save-panel [data-save-status]')
            expected='Existing data is preserved.' if newer_schema else 'Import a matching backup to repair it.'
            assert status.text_content()==f'Saved run unavailable. {expected}'
            page.locator('#save-run-btn').click()
            picker=page.locator('#import-run-file')
            if not newer_schema:
                picker.set_input_files({'name':'damaged.json','mimeType':'application/json','buffer':b'{"schema":2,"run":{}}'})
                page.wait_for_function("document.querySelector('#run-save-panel [data-save-status]').textContent.includes('could not be imported')")
                preserved=saved_record()
                assert preserved['revision']==42 and preserved['current']=={'damaged':'current'}
            picker.set_input_files({
                'name':'runegrave-save.json','mimeType':'application/json','buffer':backup,
            })
            page.wait_for_function("document.querySelector('#run-save-panel [data-save-status]').textContent.startsWith('Run imported')")
            outcome=status.text_content()
            expected='Run imported for this session.' if newer_schema else 'Run imported. The saved checkpoint was repaired.'
            assert outcome.startswith(expected),outcome
            check_floor(page,seed,'1,0')
            saved=saved_record()
            if newer_schema:
                assert saved['schema']==3 and saved['revision']==42 and saved['current']=={'damaged':'current'}
            else:
                assert saved['schema']==2 and saved['revision']>=43 and saved['current']['attempt']==attempt
        page.reload()
        check_floor(page,seed,'1,0')
        assert not errors,errors
        print(f'{engine}: a valid backup repaired a damaged save and survived reload while a newer schema stayed protected.',flush=True)
    finally:
        context.close()


def check_damaged_codex(browser, base):
    context=browser.new_context(viewport={'width':844,'height':390},has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        seed='first-descent'
        url=base+'?seed='+seed
        page.goto(url)
        check_floor(page,seed)
        page.locator('#pause-btn').click()
        page.locator('#run-save-panel > summary').click()
        page.locator('#save-run-btn').click()
        status=page.locator('#run-save-panel [data-save-status]')
        assert status.text_content()=='Run saved on this device.'
        page.evaluate("""async () => {
          const {openRunDatabase}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const prior={attempt:'recorded-descent',date:Date.now(),character:'wayfarer',
              outcome:'complete',floor:1,rooms:8,seconds:80,wounds:1};
            const profile={victories:{},realmVictories:{niflheim:'niflheim-clear'},codex:{
              items:['eir-thread',17],seen:['wisp'],defeated:null,
              marks:{wayfarer:['guardian:rootbound-warden',17],eira:null},
              history:[prior,{...prior,attempt:'damaged',date:'invalid'}],
            }};
            await new Promise((resolve,reject)=>{
              const tx=db.transaction('profiles','readwrite');
              tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
              tx.objectStore('profiles').put(profile,'local');
            });
          }finally{db.close();}
        }""")
        page.reload()
        check_floor(page,seed)
        page.locator('#pause-btn').click()
        codex=page.locator('#saga-codex-panel')
        codex.locator('summary').click()
        codex.locator('#codex-category').select_option('history')
        codex.get_by_text('Vargr · Campaign',exact=True).wait_for()
        page.locator('#resume-btn').click()
        enter_first_room(page)
        page.locator('#pause-btn').click()
        page.locator('#run-save-panel > summary').click()
        page.locator('#save-run-btn').click()
        page.wait_for_function("!document.querySelector('#save-run-btn').disabled")
        assert status.text_content()=='Run saved on this device.',(status.text_content(),errors)
        record=page.evaluate("""async seed => {
          const {openRunDatabase,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const tx=db.transaction(['runs','profiles']);
            const run=tx.objectStore('runs').get(runSlot(seed));
            const profile=tx.objectStore('profiles').get('local');
            return await new Promise(resolve=>tx.oncomplete=()=>resolve({run:run.result.current,profile:profile.result}));
          }finally{db.close();}
        }""",arg=seed)
        assert record['run']['room']=='1,0'
        profile=record['profile']
        assert profile['realmVictories']=={'niflheim':'niflheim-clear'}
        assert profile['codex']['items']==['eir-thread']
        assert 'wisp' in profile['codex']['seen']
        assert profile['codex']['marks']['wayfarer']==['guardian:rootbound-warden']
        assert [row['attempt'] for row in profile['codex']['history']]==['recorded-descent']
        page.reload()
        check_floor(page,seed,'1,0')
        page.locator('#pause-btn').click()
        codex.locator('summary').click()
        codex.locator('#codex-category').select_option('history')
        codex.get_by_text('Vargr · Campaign',exact=True).wait_for()
        assert not errors,errors
    finally:
        context.close()
    print(f'{engine}: a damaged Codex record retained readable progress and saved the next room through reload.',flush=True)


def check_replay_save_seeds(browser, base):
    context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        seed='matching-replay'
        other_seed='different-replay'
        mismatched_slot='replay-needing-backup'
        page.goto(base+'__replay_save_probe__')
        expected_room=page.evaluate('''async ([seed,otherSeed,mismatchedSlot])=>{
          const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
          const {MortalHearts}=await import('./js/health/mortalHearts.js');
          const {parseRunSnapshot}=await import('./js/run/runSnapshot.js');
          const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
          const checkpoint=seed=>{
            const branch='frost-crossing',floor=createFloorGraph(seed,2,undefined,FLOOR_GENERATION,branch);
            return {attempt:seed,seed,branch,generation:FLOOR_GENERATION,floorNumber:2,room:floor.boss,boss:floor.rooms[floor.boss].boss,
              outcome:'running',actor:{x:175,y:112},world:{x:420,y:235},health:new MortalHearts().exportSave(),
              inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},revealed:[],
              hoardUnlocked:false,cleared:[[floor.boss,[]]],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
          };
          const matching=checkpoint(seed),different=checkpoint(otherSeed);
          if(!parseRunSnapshot(matching)||!parseRunSnapshot(different))throw new Error('Invalid replay fixture');
          const db=await openRunDatabase();
          try{
            await writeRun(db,runSlot(seed),0,matching);
            await writeRun(db,runSlot(seed),1,different);
            await writeRun(db,runSlot(undefined),0,different);
            await writeRun(db,runSlot(mismatchedSlot),0,different);
          }finally{db.close();}
          return matching.room;
        }''',arg=[seed,other_seed,mismatched_slot])
        page.goto(base+'?seed='+seed)
        canvas=page.locator('#gameplay-canvas')
        page.wait_for_function("document.querySelector('canvas').dataset.floorSeed")
        assert canvas.get_attribute('data-floor-seed')==seed,canvas.get_attribute('data-floor-seed')
        check_floor(page,seed,expected_room)
        assert page.evaluate('''async seed=>{
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const slot=runSlot(seed),deadline=performance.now()+3_000;
            while(performance.now()<deadline){
              const {run}=await readRun(db,slot);
              if(run?.current?.seed===seed&&run.revision>=3)return true;
              await new Promise(resolve=>setTimeout(resolve,50));
            }
            return false;
          }finally{db.close();}
        }''',arg=seed)
        page.reload()
        check_floor(page,seed,expected_room)
        page.goto(base+'?seed='+mismatched_slot)
        check_floor(page,mismatched_slot)
        assert page.locator('#run-save-panel [data-save-status]').text_content()=='Saved run unavailable. Import a matching backup to repair it.'
        assert page.evaluate('''async ([slotSeed,otherSeed])=>{
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const {run}=await readRun(db,runSlot(slotSeed));
            return run?.revision===1&&run.current.seed===otherSeed;
          }finally{db.close();}
        }''',arg=[mismatched_slot,other_seed])
        page.goto(base)
        page.wait_for_function("document.querySelector('canvas').dataset.floorSeed")
        assert canvas.get_attribute('data-floor-seed')==other_seed
        assert canvas.get_attribute('data-chapter')=='frost-crossing'
        print(f'{engine}: replay saves followed their requested seed, and the unseeded campaign reopened its saved seed.',flush=True)
    finally:
        context.close()


def check_guardian_gate_labels(browser, base):
    context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,service_workers='block')
    try:
        context.add_init_script('''(()=>{
          window.campaignPlaques={};
          const paint=CanvasRenderingContext2D.prototype.fillText;
          CanvasRenderingContext2D.prototype.fillText=function(text,x,y,maxWidth){
            if(this.canvas.id==='gameplay-canvas'&&(text==='ASHEN STAIR'||text==='FROST PASS')){
              window.campaignPlaques[text]=this.measureText(text).width<=maxWidth;
            }
            return paint.apply(this,arguments);
          };
        })()''')
        page=context.new_page()
        seed='guardian-gate-signs'
        page.goto(base+'__gate_signs_probe__')
        guardian=page.evaluate('''async seed=>{
          const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
          const {MortalHearts}=await import('./js/health/mortalHearts.js');
          const {makeRootvaultWorld,safeSpawn}=await import('./js/physics/world.js');
          const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
          const world=makeRootvaultWorld(420,235);
          const clearedGuardian=realm=>{
            const floor=createFloorGraph(seed,1,realm);
            return {attempt:realm?'gate-audit-niflheim':'gate-audit-rootvault',seed,realm,generation:FLOOR_GENERATION,
              floorNumber:1,room:floor.boss,boss:floor.rooms[floor.boss].boss,outcome:realm?'complete':'running',
              actor:safeSpawn(world),world:{x:world.width,y:world.height},health:new MortalHearts().exportSave(),
              inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},revealed:[],
              hoardUnlocked:false,cleared:[[floor.boss,[]]],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
          };
          const campaign=clearedGuardian(undefined),niflheim=clearedGuardian('niflheim');
          const db=await openRunDatabase();
          try{
            await writeRun(db,runSlot(undefined,'wayfarer',undefined,'niflheim'),0,niflheim);
            await writeRun(db,runSlot(seed),0,campaign);
          }finally{db.close();}
          return campaign.room;
        }''',arg=seed)
        page.goto(base+'?seed='+seed)
        check_floor(page,seed,guardian)
        status=page.locator('[data-run-status]')
        canvas=page.locator('#gameplay-canvas')
        arrows={'north':'↑','east':'→','south':'↓','west':'←'}
        ashen=arrows[canvas.get_attribute('data-exit-direction')]
        frost=arrows[canvas.get_attribute('data-alternate-gates')]
        for width,height in ((600,320),(667,375),(844,390)):
            page.set_viewport_size({'width':width,'height':height})
            check_floor(page,seed,guardian)
            labels=status.text_content()
            assert f'{ashen} ASHEN STAIR' in labels and f'{frost} FROST PASS' in labels,(width,height,labels)
            assert status.evaluate('''element=>element.scrollWidth<=element.clientWidth&&element.scrollHeight<=element.clientHeight'''),(width,height,labels)
        assert page.evaluate("window.campaignPlaques['ASHEN STAIR']===true&&window.campaignPlaques['FROST PASS']===true")
        print(f'{engine}: Ashen Stair and Frost Pass remained visible together at 600 × 320, 667 × 375, and 844 × 390.',flush=True)
    finally:
        context.close()


def check_ashen_branch_labels(browser, base):
    context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        seed='ashen-branch-labels'
        page.goto(base+'__ashen_labels_probe__')
        room=page.evaluate('''async seed=>{
          const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
          const {MortalHearts}=await import('./js/health/mortalHearts.js');
          const {makeRootvaultWorld,safeSpawn}=await import('./js/physics/world.js');
          const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
          const world=makeRootvaultWorld(420,235);
          const snapshot=(name,seed,number,realm,outcome)=>{
            const floor=createFloorGraph(seed,number,realm);
            return {attempt:name,seed,realm,generation:FLOOR_GENERATION,floorNumber:number,
              room:floor.boss,boss:floor.rooms[floor.boss].boss,outcome,actor:safeSpawn(world),
              world:{x:world.width,y:world.height},health:new MortalHearts().exportSave(),
              inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},
              revealed:[],hoardUnlocked:false,cleared:[[floor.boss,[]]],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0};
          };
          const ashen=snapshot('ashen-branches',seed,2,undefined,'running');
          const db=await openRunDatabase();
          try{
            const jotun=snapshot('jotun-opened','jotun-gate-audit',1,'jotunheim','complete');
            await writeRun(db,runSlot(jotun.seed,'wayfarer',undefined,'jotunheim'),0,jotun);
            const hel=snapshot('hel-opened','hel-gate-audit',3,undefined,'complete');
            await writeRun(db,runSlot(hel.seed),0,hel);
            await writeRun(db,runSlot(seed),0,ashen);
          }finally{db.close();}
          return ashen.room;
        }''',arg=seed)
        page.goto(base+'?seed='+seed)
        status=page.locator('[data-run-status]')
        for width,height in ((600,320),(667,375),(844,390)):
            page.set_viewport_size({'width':width,'height':height})
            check_floor(page,seed,room)
            labels=status.inner_text()
            assert all(label in labels for label in ('HEL DESCENT','SKY STAIR','WORLD SERPENT MAW')),(width,height,labels)
            sizes=status.evaluate('element=>[element.scrollWidth,element.clientWidth,element.scrollHeight,element.clientHeight]')
            assert sizes[0]<=sizes[1] and sizes[2]<=sizes[3],(width,height,labels,sizes)
        print(f'{engine}: all three Ashen Vault exits fit at 600 × 320, 667 × 375 and 844 × 390.',flush=True)
    finally:
        context.close()


def check_advanced_health_layout(browser, base):
    context=browser.new_context(viewport={'width':600,'height':320},is_mobile=True,has_touch=True,service_workers='block')
    try:
        page=context.new_page()
        page.goto(base+'__full_health_roster__')
        heroes=page.evaluate('''async () => {
          const {CHARACTER_CATALOG}=await import('./js/content/characters.js');
          const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
          const {MortalHearts}=await import('./js/health/mortalHearts.js');
          const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
          const kinds={spirit:8,cursed:6,bone:2,eternal:2,golden:4,rot:4,oath:4};
          const seed='hud-qualified-roster',floor=createFloorGraph(seed);
          const heroes=Object.keys(CHARACTER_CATALOG);
          const db=await openRunDatabase();
          try{
            await new Promise((resolve,reject)=>{
              const tx=db.transaction('profiles','readwrite');
              tx.objectStore('profiles').put({
                victories:{'ash-clear':'ash-vowguard'},ashenClears:{wayfarer:'ash-clear'},
                realmVictories:{niflheim:'ice',jotunheim:'giant',svartalfheim:'forge',muspelheim:'fire',alfheim:'light',vanaheim:'root'},
                endingVictories:{'hels-dominion':'hel','debt-of-gjoll':'gjoll','throne-of-asgard':'asgard','serpents-coil':'coil'},
                challengeVictories:{'ember-watch':'ember','iron-draft':'iron','einherjar-gauntlet':'gauntlet'},
                codex:{items:[],seen:[],defeated:[],history:[],marks:{wayfarer:['ending:hels-dominion'],eira:['ending:hels-dominion'],skadi:['ending:hels-dominion'],brynja:['ending:hels-dominion'],hrafn:['ending:hels-dominion'],sigrun:['ending:hels-dominion'],ulf:['ending:hels-dominion'],nott:['ending:hels-dominion'],brokkr:['ending:hels-dominion'],mimir:['ending:hels-dominion'],lokk:['ending:hels-dominion'],asta:['ending:hels-dominion'],fen:['ending:hels-dominion'],ivar:['ending:hels-dominion'],dagr:['ending:hels-dominion'],runa:['ending:hels-dominion'],hroth:['ending:hels-dominion']}}
              },'local');
              tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
            });
            for(const character of heroes){
              const health=new MortalHearts(12);
              for(const [kind,amount] of Object.entries(kinds))health.grantProtection(kind,amount);
              health.grantProtection('bone',2);health.grantProtection('bone',1);
              const snapshot={attempt:`full-heart-${character}`,seed,character,room:floor.start,
                outcome:'running',actor:{x:180,y:110},world:{x:420,y:235},health:health.exportSave(),
                inventory:{silver:0,heartsRestored:0,relics:[]},supplies:{keys:0,bombs:0},loadout:{},
                revealed:[],hoardUnlocked:false,cleared:[],currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0,
                generation:FLOOR_GENERATION};
              await writeRun(db,runSlot(seed,character),0,snapshot);
            }
            return heroes;
          }finally{db.close();}
        }''')
        assert len(heroes)==34
        for hero in heroes:
            page.goto(base+f'?seed=hud-qualified-roster&character={hero}',wait_until='domcontentloaded')
            check_floor(page,'hud-qualified-roster')
            canvas=page.locator('#gameplay-canvas')
            assert canvas.get_attribute('data-character')==hero
            assert canvas.get_attribute('data-heart-max')=='24'
            readout=page.locator('[data-protection-readout]')
            info=readout.get_attribute('aria-label')
            assert all(label in info for label in ('Spirit Hearts','Cursed Hearts','Eternal Hearts','Golden Hearts','Rot Hearts','Oath Hearts','Bone Hearts'))
            fits=page.evaluate('''()=>{
              const items=[...document.querySelectorAll('[data-heart-icons],[data-protection-readout],[data-heart-readout],[data-character-ability]')];
              const canvas=document.querySelector('canvas').getBoundingClientRect();
              return items.map(item=>{
                const box=item.getBoundingClientRect(),rail=item.closest('.grip').getBoundingClientRect();
                return {label:item.textContent,overflow:item.scrollWidth>item.clientWidth||item.scrollHeight>item.clientHeight,
                  fits:box.left>=rail.left&&box.top>=rail.top&&box.right<=rail.right&&box.bottom<=rail.bottom
                    &&(box.right<=canvas.left||box.left>=canvas.right)};
              });
            }''')
            assert all(entry['fits'] and not entry['overflow'] for entry in fits),(hero,fits)
        print(f'{engine}: all {len(heroes)} heroes kept every health readout within the exterior grips at 600 × 320.',flush=True)
    finally:
        context.close()


def check_reweave_preserves_defeat(browser, base, page, switch_with_backup=False):
    page.wait_for_function('window.abortedSideWrites>0')
    page.locator('#restart-btn').click()
    page.wait_for_function("document.querySelector('canvas').dataset.floorRoom==='0,0'")
    seed=page.locator('canvas').get_attribute('data-floor-seed')
    page.locator('#pause-btn').click()
    page.locator('#character-choices > summary').click()
    switch=page.locator('#character-choices [data-choose-character="eira"]')
    original_url=page.url
    switch.click()
    page.wait_for_function('''()=>new URL(location.href).searchParams.get('character')==='eira'||
      document.querySelector('#run-save-panel').open&&document.activeElement===document.querySelector('#export-run-btn')
    ''')
    assert page.url==original_url,'Switching characters discarded a result whose save was still blocked.'
    assert page.locator('#export-run-btn').is_visible()
    with page.expect_download() as event:
        page.locator('#export-run-btn').click()
    backup=Path(event.value.path()).read_bytes()
    payload=json.loads(backup)
    successor=payload['run']['attempt']
    assert payload['run']['seed']==seed and payload['run']['outcome']=='running'
    assert payload['schema']==3
    assert [(run['attempt'],run['outcome']) for run in payload['results']]==[('return-audit','dead')]
    if switch_with_backup:
        switch.click()
        page.wait_for_function("document.querySelector('canvas').dataset.character==='eira'")
        assert 'realm=niflheim' in page.url
        print(f'{engine}: held the character switch until the interrupted defeat was included in a backup.',flush=True)
        return

    def wait_for_both_runs(tab, previous):
        assert tab.evaluate('''async ([successor,previous])=>{
          const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
          const db=await openRunDatabase();
          try{
            const slot=runSlot(undefined,'wayfarer',undefined,'niflheim'),deadline=performance.now()+3_000;
            while(performance.now()<deadline){
              const {run,progress}=await readRun(db,slot);
              const fallen=progress.codex?.history.filter(entry=>entry.attempt==='return-audit'&&entry.outcome==='dead');
              if(run?.current?.attempt===successor&&run.current.outcome==='running'&&
                Object.entries(previous).every(([key,value])=>run.previous?.[key]===value)&&
                fallen?.length===1&&!progress.realmVictories?.niflheim)return true;
              await new Promise(resolve=>setTimeout(resolve,50));
            }
            return false;
          }finally{db.close();}
        }''',arg=[successor,previous]),'The new descent, earlier checkpoint, and fallen record did not commit together.'

    page.evaluate('window.blockSideOutcome=false')
    page.locator('#save-run-btn').click()
    wait_for_both_runs(page,{'attempt':'return-audit','outcome':'dead'})
    restored=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,service_workers='block')
    try:
        tab=restored.new_page()
        tab.goto(base+'?realm=niflheim')
        tab.wait_for_function("document.querySelector('canvas').dataset.floorRoom==='0,0'")
        dismiss_guide(tab)
        enter_first_room(tab)
        tab.locator('#pause-btn').click()
        tab.locator('#run-save-panel > summary').click()
        tab.locator('#save-run-btn').click()
        tab.wait_for_function("document.querySelector('#run-save-panel [data-save-status]').textContent==='Run saved on this device.'")

        def current_checkpoint():
            return tab.evaluate('''async ()=>{
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{return (await readRun(db,runSlot(undefined,'wayfarer',undefined,'niflheim'))).run?.current;}
              finally{db.close();}
            }''')

        before=current_checkpoint()
        assert before and before['room']=='1,0' and before['attempt']!=successor
        tab.evaluate('''()=>{
          window.blockImportedOutcome=true;
          window.importWriteAborted=false;
          const put=IDBObjectStore.prototype.put;
          IDBObjectStore.prototype.put=function(...args){
            const request=put.apply(this,args);
            if(window.blockImportedOutcome&&this.name==='profiles'&&
              args[0].codex?.history?.some(entry=>entry.attempt==='return-audit'&&entry.outcome==='dead')){
              window.importWriteAborted=true;
              this.transaction.abort();
            }
            return request;
          };
        }''')
        tab.locator('#import-run-file').set_input_files({
            'name':'fallen-backup.json','mimeType':'application/json','buffer':backup,
        })
        tab.wait_for_function('window.importWriteAborted')
        assert current_checkpoint()==before
        tab.evaluate('window.blockImportedOutcome=false')
        wait_for_both_runs(tab,{key:before[key] for key in ('attempt','seed','room','outcome')})
        tab.reload()
        check_floor(tab,seed)
    finally:
        restored.close()
    print(f'{engine}: recorded the interrupted defeat and kept the local checkpoint from before importing the backup.',
          flush=True)


def stored_side_outcome(page, mode, course):
    return page.evaluate('''async ([mode,course])=>{
      const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
      const db=await openRunDatabase();
      try{
        const {progress}=await readRun(db,runSlot('first-descent','eira'));
        const victory=(mode==='realm'?progress.realmVictories:progress.challengeVictories)?.[course];
        const entries=progress.codex?.history.filter(entry=>entry.attempt==='return-audit')??[];
        if(!victory&&!entries.length)return 'missing';
        if(entries.length===1&&entries[0].outcome==='complete'&&victory==='return-audit')return 'complete';
        if(entries.length===1&&entries[0].outcome==='dead'&&!victory)return 'dead';
        return 'inconsistent';
      }finally{db.close();}
    }''',arg=[mode,course])


def check_campaign_return(browser, base, mode, course, fallen=False, reweave=None, return_with_backup=False):
    context=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,service_workers='block')
    try:
        check_defeat_checkpoint=fallen and mode=='challenge'
        if check_defeat_checkpoint:
            context.add_init_script('''(()=>{
              const interval=window.setInterval.bind(window);
              window.setInterval=(callback,delay,...args)=>{
                if(delay===1100){window.periodicSaveDisabled=true;return 0;}
                return interval(callback,delay,...args);
              };
            })()''')
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(base+'?seed=first-descent&character=eira')
        check_floor(page)
        enter_first_room(page)
        page.locator('#pause-btn').click()
        checkpoint=page.evaluate('''async ([mode,course,fallen])=>{
          const {HostileEncounter}=await import('./js/enemies/encounters.js');
          const {challengeDefinition}=await import('./js/content/challenges.js');
          const {createFloorGraph,FLOOR_GENERATION}=await import('./js/run/floorGraph.js');
          const {MortalHearts}=await import('./js/health/mortalHearts.js');
          const {makeRootvaultWorld}=await import('./js/physics/world.js');
          const {placeFloorDoors}=await import('./js/run/floorDoors.js');
          const {openRunDatabase,runSlot,writeRun}=await import('./js/platform/runSaves.js');
          const realm=mode==='realm'?course:undefined, challenge=mode==='challenge'?course:undefined;
          const seed=challenge?challengeDefinition(challenge).seed:'return-side-descent';
          const floor=createFloorGraph(seed,1,course);
          const guardian=floor.rooms[floor.boss];
          const world=makeRootvaultWorld(420,235);
          const [door]=placeFloorDoors(world,[guardian.doors.north?'south':'north']);
          const health=new MortalHearts();
          if(fallen){
            health.hurt(health.state.units-1,'audit-wound');
            for(let i=0;i<60;i++)health.step(1/30);
          }
          const encounter=fallen?new HostileEncounter(world,'warden',door.arrival,undefined,door.direction,guardian.boss).exportSave():undefined;
          const snapshot={
            attempt:'return-audit',seed,realm,challenge,generation:FLOOR_GENERATION,floorNumber:1,
            room:guardian.id,boss:guardian.boss,outcome:'running',actor:door.arrival,world:{x:world.width,y:world.height},
            health:health.exportSave(),inventory:{silver:0,heartsRestored:0,relics:[]},
            supplies:{keys:0,bombs:fallen?1:0},loadout:{},revealed:[],hoardUnlocked:false,cleared:fallen?[]:[[guardian.id,[]]],
            encounter,currentDrops:[],propHp:[],chamberSeconds:0,chamberContacts:0
          };
          const db=await openRunDatabase();
          try{await writeRun(db,runSlot(undefined,'wayfarer',challenge,realm),0,snapshot);}
          finally{db.close();}
          return {seed,room:guardian.id};
        }''',arg=[mode,course,fallen])
        if mode=='realm':
            page.locator(f'[data-realm-link="{course}"]').click()
        else:
            page.locator('#challenge-panel > summary').click()
            page.locator(f'#challenge-entries a[href*="challenge={course}"]').click()
        page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.floorRoom==='0,0'")
        dismiss_guide(page)
        page.locator('#pause-btn').click()
        page.locator('#character-choices > summary').click()
        page.locator('#character-choices [data-choose-character="wayfarer"]').click()
        check_floor(page,checkpoint['seed'],checkpoint['room'])
        assert page.locator('canvas').get_attribute('data-character')=='wayfarer'
        if mode=='realm':
            page.evaluate('''fallen=>{
              window.blockSideOutcome=true;
              window.abortedSideWrites=0;
              const put=IDBObjectStore.prototype.put;
              IDBObjectStore.prototype.put=function(...args){
                const request=put.apply(this,args);
                if(window.blockSideOutcome&&this.name==='profiles'){
                  const profile=args[0];
                  const terminalWrite=fallen
                    ?profile.codex?.history?.some(entry=>entry.attempt==='return-audit'&&entry.outcome==='dead')
                    :profile.realmVictories?.niflheim==='return-audit';
                  if(terminalWrite){window.abortedSideWrites++;this.transaction.abort();}
                }
                return request;
              };
            }''',arg=fallen)
        if fallen:
            if not page.locator('#death-overlay').is_visible():
                page.keyboard.press('b')
            page.locator('#death-overlay').wait_for(state='visible')
            if check_defeat_checkpoint:
                assert page.evaluate('window.periodicSaveDisabled===true')
                assert page.evaluate('''async course=>{
                  const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
                  const db=await openRunDatabase();
                  try{
                    const slot=runSlot(undefined,'wayfarer',course),deadline=performance.now()+3_000;
                    while(performance.now()<deadline){
                      const {run,progress}=await readRun(db,slot);
                      if(run?.current?.outcome==='dead'&&run.current.attempt==='return-audit'&&
                        progress.codex?.history.filter(entry=>entry.attempt==='return-audit'&&entry.outcome==='dead').length===1)return true;
                      await new Promise(resolve=>setTimeout(resolve,50));
                    }
                    return false;
                  }finally{db.close();}
                }''',arg=course), 'The defeat was not saved before navigation or periodic saving.'
                page.reload()
                check_floor(page,checkpoint['seed'],checkpoint['room'])
                page.locator('#death-overlay').wait_for(state='visible')
                print(f'{engine}: saved the Ember Watch defeat without periodic saving and reopened the defeat screen after reload.',flush=True)
        else:
            walk_to_exit(page,checkpoint['room'])
        if reweave:
            check_reweave_preserves_defeat(browser,base,page,switch_with_backup=reweave=='switch')
            assert not errors,errors
            return
        overlay='#death-overlay' if fallen else '#trial-clear-overlay'
        restart_selector='#restart-btn' if fallen else '#trial-new-run-btn'
        return_selector='#return-after-defeat' if fallen else '#return-to-campaign'
        return_link=page.locator(return_selector)
        assert return_link.get_attribute('href')=='?seed=first-descent&character=eira'
        if mode=='realm':
            status_selector='#defeat-return-save-status' if fallen else '#campaign-return-save-status'
            export_selector='#export-defeat-backup' if fallen else '#export-clear-backup'
            page.locator(overlay).wait_for(state='visible')
            page.set_viewport_size({'width':600,'height':320})
            check_terminal_layout(page,overlay,[restart_selector,return_selector])
            return_link.tap()
            page.locator(status_selector).wait_for(state='visible')
            check_terminal_layout(page,overlay,[restart_selector,return_selector,status_selector,export_selector])
            notice=page.locator('#clear-route-unlocks')
            assert not notice.is_visible()
            assert 'realm=niflheim' in page.url
            with page.expect_download() as event:
                page.locator(export_selector).tap()
            backup=Path(event.value.path()).read_bytes()
            exported=json.loads(backup)
            assert exported['run']['outcome']==('dead' if fallen else 'complete')
            assert exported['run']['realm']=='niflheim'
            if return_with_backup:
                side_url=page.url
                return_link.tap()
                page.wait_for_url(base+'?seed=first-descent&character=eira',timeout=5000)
                check_floor(page,room='1,0')
                assert page.locator('canvas').get_attribute('data-character')=='eira'
                assert stored_side_outcome(page,mode,course)=='missing'

                # Import into a fresh slot for the same realm, hero, and seed.
                page.goto(side_url+'&seed='+checkpoint['seed'])
                check_floor(page,checkpoint['seed'])
                page.locator('#pause-btn').tap()
                page.locator('#run-save-panel > summary').tap()
                page.locator('#import-run-file').set_input_files({
                    'name':'niflheim-result.json','mimeType':'application/json','buffer':backup,
                })
                page.locator(overlay).wait_for(state='visible')
                if not fallen:
                    notice.wait_for(state='visible')
                return_link.tap()
                check_floor(page,room='1,0')
                assert page.locator('canvas').get_attribute('data-character')=='eira'
                assert stored_side_outcome(page,mode,course)==('dead' if fallen else 'complete')
                if not fallen:
                    assert page.locator('#campaign-route-hint').text_content().startswith('Frost Crossing is open')
                assert not errors,errors
                print(f'{engine}: returned with the exported Niflheim result and recorded it after importing the backup.',
                      flush=True)
                return
            page.evaluate('window.blockSideOutcome=false')
            if not fallen:
                notice.wait_for(state='visible')
                assert notice.text_content()=='Frost Crossing unlocked. Look for FROST PASS after the Rootvault guardian.'
                check_terminal_layout(page,overlay,['#clear-route-unlocks',restart_selector,return_selector,status_selector,export_selector])
                page.reload()
                notice.wait_for(state='visible')
                assert 'FROST PASS' in notice.text_content()
                check_terminal_layout(page,overlay,['#clear-route-unlocks',restart_selector,return_selector])
            print(f'{engine}: verified the Niflheim {"defeat" if fallen else "clear"} dialog and backup at 600 × 320.',flush=True)
        return_link.tap()
        check_floor(page,room='1,0')
        assert page.locator('canvas').get_attribute('data-character')=='eira'
        if mode=='realm' and not fallen:
            assert page.locator('#campaign-route-hint').text_content().startswith('Frost Crossing is open')
        assert stored_side_outcome(page,mode,course)==('dead' if fallen else 'complete')
        assert not errors,errors
        outcome='kept the fallen run in the Codex' if fallen else 'saved its reward'
        print(f'{engine}: returned from {course} to the original seeded campaign and {outcome}.',flush=True)
    finally:
        context.close()


with ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=DIST)) as server:
    worker = Thread(target=server.serve_forever, daemon=True)
    worker.start()
    base = f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as playwright:
            browser_type=getattr(playwright,engine)
            browser=browser_type.launch(headless=True,args=['--no-sandbox'] if engine=='chromium' else [])
            context = browser.new_context(viewport={'width': 844, 'height': 390}, is_mobile=True, has_touch=True)
            context.add_init_script('''(() => {
              window.stageFrameRequests=0;
              const schedule=window.requestAnimationFrame.bind(window);
              window.requestAnimationFrame=callback=>{
                if(callback.name==='tick')window.stageFrameRequests++;
                return schedule(callback);
              };
            })()''')
            page = context.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            if options.offline_smoke:
                page.goto(base+'?seed=first-descent')
                check_floor(page)
                page.wait_for_function("navigator.serviceWorker.controller && caches.match('./index.html').then(Boolean)")
                stop_origin(server,worker)
                page.goto(base+'?seed=ice-2',wait_until='domcontentloaded')
                check_floor(page,'ice-2')
                page.reload(wait_until='domcontentloaded')
                check_floor(page,'ice-2')
                assert not errors,errors
                browser.close()
                print(f'{engine}: cached navigation and reload passed with the origin shut down.',flush=True)
                raise SystemExit(0)
            check_grip_boundaries(browser,base)
            check_keyboard_dialogs(browser,base)
            check_large_menu_text(browser,base)
            check_high_contrast_hud(browser,base)
            check_hazard_markers(browser,base)
            check_fewer_particles(browser,base)
            check_standard_gamepad(browser,base)
            check_motion_preference(browser,base)
            check_first_soul_defeat_keyboard(browser,base)
            check_first_soul_return(browser,base)
            check_adjusted_grips(browser,base)
            check_campaign_terminal_backup(browser,base,fallen=True)
            check_campaign_terminal_backup(browser,base,fallen=False)
            check_campaign_terminal_backup(browser,base,fallen=False,branch='asgard')
            check_campaign_terminal_backup(browser,base,fallen=False,branch='gjoll-below')
            check_helheim_ending_door(browser,base)
            check_replay_save_seeds(browser,base)
            check_backup_repair(browser,base)
            check_damaged_codex(browser,base)
            check_backup_slot_guidance(browser,base)
            check_portable_recovery(browser,base)
            check_save_after_storage_returns(browser,base)
            check_save_after_connection_closes(browser,base)
            check_resumed_save_conflict(browser,base)
            check_guardian_gate_labels(browser,base)
            check_ashen_branch_labels(browser,base)
            check_advanced_health_layout(browser,base)
            check_imported_route_hints(browser,base)
            check_victory_write_recovery(browser,base)
            check_campaign_return(browser,base,'realm','niflheim')
            check_campaign_return(browser,base,'challenge','ember-watch')
            check_campaign_return(browser,base,'realm','niflheim',fallen=True)
            check_campaign_return(browser,base,'challenge','ember-watch',fallen=True)
            check_campaign_return(browser,base,'realm','niflheim',return_with_backup=True)
            check_campaign_return(browser,base,'realm','niflheim',fallen=True,return_with_backup=True)
            check_campaign_return(browser,base,'realm','niflheim',fallen=True,reweave='save')
            check_campaign_return(browser,base,'realm','niflheim',fallen=True,reweave='switch')
            page.goto(base+'?seed=first-descent')
            check_floor(page,'first-descent')
            shape_seeds=page.evaluate('''async base => {
              const {createFloorGraph}=await import(new URL('js/run/floorGraph.js',base));
              const {ROOM_VARIANTS}=await import(new URL('js/run/roomGeometry.js',base));
              const found={};
              for(let index=0;index<100&&Object.keys(found).length<4;index++){
                const seed=`shape-${index}`;
                const room=createFloorGraph(seed).rooms['1,0'];
                const shape=ROOM_VARIANTS[room.geometry].shape;
                found[shape]??=seed;
              }
              return found;
            }''',arg=base)
            assert set(shape_seeds)=={'standard','long','double','wide'}
            for shape, seed in shape_seeds.items():
                page.goto(base + '?seed=' + seed)
                check_floor(page, seed)
                enter_first_room(page)
                canvas = page.locator('#gameplay-canvas')
                assert canvas.get_attribute('data-room-shape') == shape
                assert canvas.get_attribute('data-safe-spawn') == 'true'
                original = (canvas.get_attribute('data-room-width'), canvas.get_attribute('data-room-height'))
                for width,height in [(667,375),(932,430),(1024,440),(844,390)]:
                    page.set_viewport_size({'width':width,'height':height})
                    check_floor(page,seed,'1,0')
                    page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.safeSpawn === 'true'")
                    assert original == (canvas.get_attribute('data-room-width'), canvas.get_attribute('data-room-height'))
            for seed, condition, count in [('condition-5', 'calm', 2), ('condition-32', 'veiled-map', 1)]:
                page.goto(base + '?seed=' + seed)
                check_floor(page, seed)
                assert page.locator('#gameplay-canvas').get_attribute('data-floor-condition') == condition
                page.locator('#pause-btn').click()
                page.locator('#floor-chart-panel > summary').click()
                page.wait_for_function('''count => document.querySelectorAll('[data-chart-room]').length === count''', arg=count)
                assert page.locator('[data-chart-room=current]').count() == 1
                assert page.locator('.grip-left [data-floor-condition]').is_visible()
                page.locator('#resume-btn').click()
                enter_first_room(page)
                page.locator('#pause-btn').click()
                page.wait_for_function('''condition => condition === 'veiled-map'
                    ? document.querySelectorAll('[data-chart-room]').length === 1
                    : document.querySelectorAll('[data-chart-room]').length > 2''', arg=condition)
            site_seeds=page.evaluate('''async base => {
              const {createFloorGraph}=await import(new URL('js/run/floorGraph.js',base));
              const {midgardSite}=await import(new URL('js/scene/midgardArt.js',base));
              const found={};
              for(let index=0;index<100&&Object.keys(found).length<3;index++){
                const seed=`stonework-${index}`;
                const floor=createFloorGraph(seed);
                const room=floor.rooms['1,0'];
                const site=midgardSite(floor.number,room.encounter?.family,room.relicSource??room.kind);
                found[site]??=seed;
              }
              return found;
            }''',arg=base)
            assert {'burial','forge'}.issubset(site_seeds)
            for site, seed in site_seeds.items():
                page.goto(base + '?seed=' + seed)
                check_floor(page,seed)
                enter_first_room(page)
                assert page.locator('#gameplay-canvas').get_attribute('data-midgard-site')==site
            page.goto(base + '?seed=first-descent')
            check_floor(page)
            check_two_thumb_controls(page)
            check_hidden_display_interruption(page)
            page.wait_for_function('''async () => navigator.serviceWorker.controller &&
                !!await caches.match('./js/run/floorGraph.js') && !!await caches.match('./js/run/floorDoors.js') &&
                !!await caches.match('./js/run/roomGeometry.js') && !!await caches.match('./js/scene/chamberScenery.js') &&
                !!await caches.match('./js/run/supplies.js') && !!await caches.match('./js/combat/runeBomb.js') &&
                !!await caches.match('./js/health/protection.js') && !!await caches.match('./js/health/heartPickups.js') &&
                !!await caches.match('./js/content/relicRegistry.js') && !!await caches.match('./js/run/relicEffects.js') &&
                !!await caches.match('./js/content/ashenRelics.js') && !!await caches.match('./js/scene/relicInk.js') &&
                !!await caches.match('./js/run/loadout.js') && !!await caches.match('./js/scene/loadoutArt.js') &&
                !!await caches.match('./js/content/bossCatalog.js') && !!await caches.match('./js/enemies/bossArt.js') &&
                !!await caches.match('./js/run/chamberProps.js') && !!await caches.match('./js/scene/destructibleArt.js') &&
                !!await caches.match('./js/platform/runSaves.js') && !!await caches.match('./js/run/runSnapshot.js') &&
                !!await caches.match('./js/content/characters.js') && !!await caches.match('./js/run/campaign.js') &&
                !!await caches.match('./js/content/deepEnemies.js') && !!await caches.match('./js/run/ashChambers.js') &&
                !!await caches.match('./js/enemies/enemyRanks.js') && !!await caches.match('./js/enemies/enemyTactics.js') &&
                !!await caches.match('./js/combat/characterTactics.js') && !!await caches.match('./js/scene/characterArt.js') &&
                !!await caches.match('./js/content/sourceRelics.js') && !!await caches.match('./js/run/relicPools.js') &&
                !!await caches.match('./js/run/economy.js') && !!await caches.match('./js/run/floorConditions.js') &&
                !!await caches.match('./js/platform/floorChart.js') && !!await caches.match('./js/combat/elements.js') &&
                !!await caches.match('./js/content/elementalRelics.js') && !!await caches.match('./js/combat/projectileRules.js') &&
                !!await caches.match('./js/content/projectileRelics.js') && !!await caches.match('./js/content/transformations.js') &&
                !!await caches.match('./js/run/transformations.js') && !!await caches.match('./js/scene/transformationArt.js') &&
                !!await caches.match('./js/content/challenges.js') && !!await caches.match('./js/content/challengeRelics.js') &&
                !!await caches.match('./js/run/challengeFloor.js') && !!await caches.match('./js/content/synergyRelics.js') &&
                !!await caches.match('./js/scene/midgardArt.js') && !!await caches.match('./js/scene/niflheimArt.js') &&
                !!await caches.match('./js/run/niflheimChambers.js') && !!await caches.match('./js/health/frost.js') &&
                !!await caches.match('./js/scene/svartalfheimArt.js') && !!await caches.match('./js/run/svartalfheimChambers.js') &&
                !!await caches.match('./js/health/forgeHazards.js') && !!await caches.match('./js/scene/forestArt.js') && !!await caches.match('./js/run/consumables.js') &&
                !!await caches.match('./js/run/forestChambers.js') && !!await caches.match('./js/health/forestHazards.js') &&
                !!await caches.match('./js/content/helRelics.js') && !!await caches.match('./js/scene/helArt.js') &&
                !!await caches.match('./js/run/helChambers.js') && !!await caches.match('./js/health/helHazards.js') &&
                !!await caches.match('./js/run/codex.js') && !!await caches.match('./js/platform/sagaCodex.js') &&
                !!await caches.match('./js/run/specialChambers.js') && !!await caches.match('./js/scene/specialChamberArt.js') &&
                !!await caches.match('./js/content/specialRelics.js') &&
                !!await caches.match('./js/content/sagaRelics.js') && !!await caches.match('./js/run/familiarSquad.js') &&
                !!await caches.match('./js/content/familiars.js') && !!await caches.match('./js/scene/familiarArt.js') && !!await caches.match('./js/run/routeGraph.js')''')
            enter_first_room(page)
            page.locator('#pause-btn').click()
            codex=page.locator('#saga-codex-panel > summary')
            codex.click()
            page.locator('#codex-category').select_option('foes')
            page.wait_for_function("document.querySelector('#codex-entries strong')")
            assert 'discovered' in page.locator('#codex-status').inner_text()
            assert page.locator('#codex-entries small').first.inner_text()=='Seen'
            page.locator('#codex-category').select_option('guardians')
            assert page.locator('#codex-status').inner_text().startswith('0 of')
            assert not page.locator('#codex-entries strong').count()
            codex.click()
            page.locator('#run-save-panel > summary').click()
            page.locator('#save-run-btn').click()
            page.wait_for_function('''async () => {
              const {openRunDatabase,readRun,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              try{return (await readRun(db,runSlot('first-descent'))).run?.current?.room==='1,0';}
              finally{db.close();}
            }''')
            assert page.evaluate('''async () => {
              const {openRunDatabase,readRun,runSlot,writeRun}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              const slot=runSlot('first-descent');
              try{
                const {run}=await readRun(db,slot);
                await writeRun(db,slot,run.revision-1,run.current);
                return false;
              }catch(error){return error.name==='SaveConflictError';}
              finally{db.close();}
            }''')
            with page.expect_download() as event:
                page.locator('#export-run-btn').click()
            backup=Path(event.value.path()).read_bytes()
            payload=json.loads(backup)
            assert payload['schema']==2 and payload['run']['room']=='1,0'
            assert payload['run']['encounter']['phase']=='locked'
            picker=page.locator('#import-run-file')
            picker.set_input_files({'name':'invalid.json','mimeType':'application/json','buffer':b'{"schema":2,"run":{}}'})
            page.wait_for_function("document.querySelector('[data-save-status]').textContent.includes('could not be imported')")
            assert page.locator('#gameplay-canvas').get_attribute('data-floor-room')=='1,0'
            picker.set_input_files({'name':'runegrave-save.json','mimeType':'application/json','buffer':backup})
            page.wait_for_function("document.querySelector('[data-save-status]').textContent.includes('Run imported')")
            tick=int(page.locator('#gameplay-canvas').get_attribute('data-physics-tick'))
            page.wait_for_function("tick => +document.querySelector('#gameplay-canvas').dataset.physicsTick > tick",arg=tick)
            page.locator('#pause-btn').click()
            page.evaluate('''async () => {
              const {openRunDatabase,runSlot}=await import('./js/platform/runSaves.js');
              const db=await openRunDatabase();
              await new Promise((resolve,reject)=>{
                const transaction=db.transaction('runs','readwrite');
                const runs=transaction.objectStore('runs');
                const slot=runSlot('first-descent');
                const load=runs.get(slot);
                load.onsuccess=()=>runs.put({...load.result,previous:load.result.current,current:{damaged:true}},slot);
                transaction.oncomplete=resolve;transaction.onerror=reject;
              });
              db.close();
            }''')
            assert page.evaluate("fetch('./uncached-offline-probe').then(response => response.status)") == 404
            stop_origin(server,worker)
            if engine=='chromium':
                context.set_offline(True)
                page.reload()
            else:
                page.goto(base+'?seed=first-descent',wait_until='domcontentloaded')
            check_floor(page, room='1,0')
            assert page.locator('#gameplay-canvas').get_attribute('data-room-phase')=='locked'
            page.locator('#pause-btn').click()
            page.locator('#saga-codex-panel > summary').click()
            page.locator('#codex-category').select_option('foes')
            page.wait_for_function("document.querySelector('#codex-entries strong')")
            page.set_viewport_size({'width':390,'height':844})
            page.goto(base + '?mode=first-soul')
            page.locator('.rotate-message').wait_for(state='visible')
            page.evaluate('new Promise(resolve=>setTimeout(resolve,150))')
            assert page.evaluate('window.stageFrameRequests')==0
            page.set_viewport_size({'width':844,'height':390})
            page.wait_for_function("document.querySelector('#gameplay-canvas').dataset.room === 'practice'")
            assert page.locator('#gameplay-canvas').get_attribute('data-floor-seed') is None
            assert page.locator('[data-result-actions][hidden]').count()==2
            page.wait_for_function("Number(document.querySelector('#gameplay-canvas').dataset.physicsTick)>0")
            assert not errors, errors
            browser.close()
    finally:
        if worker.is_alive():
            server.shutdown()

print(f'{engine}: four room shapes, two-thumb controls, floor charts and curses, JSON backup validation, offline save recovery and First Soul fallback passed.')
