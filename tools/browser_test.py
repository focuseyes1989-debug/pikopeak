"""Play through the packaged game with Chromium touch input (requires Python Playwright)."""
import json
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
game = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root / "app/src/main/assets/index.html"
shots = root / "build/checks/screens"
shots.mkdir(parents=True, exist_ok=True)
# Replay the verified engine inputs, including the boss fights, through real touch events.
routes = json.loads(subprocess.check_output(["node", root / "tools/playtest.js", "--json"]))
assert len(routes) == 10
trails = json.loads(subprocess.check_output(["node", root / "tools/trails_routes.js", "--json"]))
hidden = json.loads(subprocess.check_output(["node", root / "tools/hidden_test.js", "--json"]))
assert len(trails) == 32

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1281, "height":720}, has_touch=True, is_mobile=True)
    errors = []
    page.on("pageerror",lambda e: errors.append(str(e)))
    cdp = page.context.new_cdp_session(page)
    # Advance frames deterministically. Observe positions without altering any game state.
    page.add_init_script("""
    let frameCallback, frameNumber = 0;
    window.requestAnimationFrame = fn => {frameCallback=fn;};
    window.ticks = count => {for(let i=0;i<count;i++)frameCallback(++frameNumber * 16.66668);};
    window.addEventListener('load',()=>{
      const hud = UI.hud;
      UI.hud = function(game, ...rest) {
        window.displayedGame=game;
        return hud(game,...rest);
      };
      const step=PikoSim.Game.prototype.step;
      PikoSim.Game.prototype.step=function(...args){
        window.currentGame=this;
        window.currentInput=args[1];
        return step.apply(this,args);
      };
      ticks(1);
    });
    """)
    page.goto(game.as_uri())
    def ticks(n=1):
        page.evaluate("n=>ticks(n)",n)

    def targets():
        return page.evaluate("UI.targets().map(t=>t.id)")

    def saved():
        return page.evaluate("JSON.parse(localStorage['piko.peak.v2'])")

    def tap(id_):
        button = page.evaluate("id=>UI.targets().find(t=>t.id===id)",id_)
        assert button, (id_,page.evaluate("UI.targets()"))
        page.touchscreen.tap(button["x"]*3,button["y"]*3)
        ticks()

    def map_nodes():
        ids = targets()
        assert len(ids) == len(set(ids)), ids
        assert 'overview' in ids and 'peaks' not in ids
        assert not any(key.startswith(('trail', 'world')) and key[5:].isdigit() for key in ids)
        return {int(key[5:]) for key in ids if key.startswith('level') and key[5:].isdigit()}

    def check_map(focus, unlocked=None):
        ticks(30)  # Wait for the camera to finish sliding along the road.
        ids = targets()
        assert {'home', 'shop', 'mapPlay', 'help' if focus < 10 else 'guide'} <= set(ids), ids
        if 0 < focus < 41:
            assert 'mapPrev' in ids and 'mapNext' in ids
        if unlocked is None:
            unlocked = focus
        nodes = map_nodes()
        assert (focus in nodes) == (focus <= unlocked), (focus, nodes)
        assert nodes <= set(range(unlocked + 1)), nodes

    def overview(unlocked):
        tap('overview')
        ticks(12)
        nodes = map_nodes()
        assert nodes == set(range(unlocked + 1)), nodes

    def drag_map(dx):
        for n in range(7):
            cdp.send('Input.dispatchTouchEvent', {
                'type': 'touchMove' if n else 'touchStart',
                'touchPoints': [{'id': 1, 'x': (213 + n * dx / 6) * 3, 'y': 120 * 3}]
            })
            ticks()
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        ticks(30)

    def capture(name):
        page.screenshot(path=shots / (name+".png"))

    def check_letter(recipient, author, screenshot):
        letter = page.locator('#letter')
        for language, greeting in [('my', recipient + ' ရေ၊'), ('en', 'Dear ' + recipient + ',')]:
            assert letter.is_visible() and letter.get_attribute('lang') == language
            lines = letter.locator('p').all_inner_texts()
            assert lines[0] == greeting and lines[-1].strip().endswith(author), lines
            assert all('Piko' not in line and 'Ma K' not in line for line in lines)
            if author == 'KoZay':
                assert 'I love you MaK' in letter.inner_text()
            capture(screenshot if language == 'my' else screenshot+'-en')
            tap('language')

    def check_dedication(expected, color="#ffb5d1", message="I love you Ma K"):
        # UI.text caches one bitmap per exact string and style. Watch the next panel frame.
        visible = page.evaluate("""([color, message]) => {
            const ctx = document.querySelector('#game').getContext('2d');
            const draw = ctx.drawImage;
            let label, position, matrix;
            try {
                ctx.drawImage = img => { label = img; };
                UI.text(message, 0, 0, 2, color);
                ctx.drawImage = function(img, ...args) {
                    if (img === label) {
                        position = args;
                        matrix = this.getTransform();
                    }
                    draw.call(this, img, ...args);
                };
                ticks(1);
            } finally {
                ctx.drawImage = draw;
            }
            if (!position) return false;
            // drawImage takes logical coordinates, getImageData takes backing pixels.
            const [x,y,w,h] = position.length === 2
                ? [...position,label.width,label.height] : position.slice(-4);
            const {a,d,e,f} = matrix;
            const left = Math.floor(a*x+e), top = Math.floor(d*y+f);
            const width = Math.ceil(a*(x+w)+e)-left, height = Math.ceil(d*(y+h)+f)-top;
            if (left<0 || top<0 || left+width>ctx.canvas.width || top+height>ctx.canvas.height)
                return false;
            const bitmap = document.createElement('canvas');
            bitmap.width = width; bitmap.height = height;
            const ref = bitmap.getContext('2d');
            ref.setTransform(a,0,0,d,e-left,f-top);
            ref.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
            ref.drawImage(label,...position);
            const pixels = ref.getImageData(0,0,width,height).data;
            const panel = ctx.getImageData(left,top,width,height).data;
            // Compare opaque strokes after compositing. Antialiased edges blend with the scene.
            let strokes = 0, matching = 0;
            for (let i=0; i<pixels.length; i+=4) {
                if (pixels[i+3]<250) continue;
                strokes++;
                if (Math.abs(pixels[i]-panel[i])<=6 && Math.abs(pixels[i+1]-panel[i+1])<=6 &&
                    Math.abs(pixels[i+2]-panel[i+2])<=6) matching++;
            }
            return strokes > width*height*.04 && matching >= strokes*.99;
        }""", [color, message])
        assert visible == expected, f"Dedication visibility expected {expected}, got {visible}"

    def read(expr):
        return page.evaluate("window.currentGame."+expr)

    def advance(index):
        # Check the first rendered frame, before a new stage can give out any fruit.
        form, powers = read('form'), read('powers')
        if index == 41:
            tap('next')
            return
        if index == 0:
            tap('levels')
            check_map(0, 1)
            tap('mapNext')
            check_map(1)
            tap('mapPlay')
        elif index in (1, 17):
            page.reload()
            tap('play')
        elif index == 11:
            tap('levels')
            check_map(11, 12)
            tap('level12')
        elif index == 13:
            page.reload()
            tap('levels')
            check_map(14)
            tap('mapPlay')
        else:
            tap('next')
        start = page.evaluate("""() => {
            const g=window.displayedGame;
            return [g.level.index,g.form,g.powers,g.time,g.p.x,g.stars,g.coins,g.shots.length];
        }""")
        assert start == [index+1,form,powers,0,94,0,0,0], (index, form, powers, start)
        data = saved()
        assert 'carry' not in (data if index+1 < 10 else data['trails'])
        if index in (0, 9, 13):
            capture('continue-'+str(index+1))

    fingers = {}

    def controls(axis, jump, shoot=False):
        # Direction, jump and shooting must work together on separate fingers.
        desired = {}
        if axis:
            desired[1] = (88 if axis > 0 else 36, 211)
        if jump:
            desired[2] = (385, 207)
        if shoot:
            desired[3] = (329, 210)

        def send(kind, points):
            cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [
                {"id": key, "x": x*3, "y": y*3} for key, (x, y) in points.items()
            ]})

        removed = {k: fingers.pop(k) for k in fingers.keys() - desired.keys()}
        if removed:
            send("touchEnd", removed)
        if 1 in fingers and fingers[1] != desired[1]:
            fingers[1] = desired[1]
            send("touchMove", fingers)
        if desired.keys() - fingers.keys():
            fingers.update(desired)
            send("touchStart", fingers)

    boss_shots = set()

    def play_segment(segment):
        axis, jump, frames = segment["axis"], segment["jump"], segment["frames"]
        controls(axis, jump)
        # Stop on a rendered boss frame for a screenshot without adding simulation ticks.
        while frames:
            frames, shot = page.evaluate("""([axis, jump, frames]) => {
                while (frames > 0) {
                    ticks(1);
                    frames--;
                    if (currentInput.axis !== axis || currentInput.jump !== jump)
                        throw Error('Touch input mismatch on ' + currentGame.level.name +
                                    ' at ' + currentGame.time + ': ' + JSON.stringify(currentInput));
                    const w = currentGame.level.world;
                    if (w && !window['warned'+w] && currentGame.level.enemies.some(e=>!e.dead&&e.warn>.18&&e.warn<.23)){
                        window['warned'+w]=true;
                        return [frames,'creep-warning'];
                    }
                    if (w && !window['attacked'+w] && currentGame.level.enemies.some(e=>!e.dead&&e.action>.04&&e.action<e.duration*.55)){
                        window['attacked'+w]=true;
                        return [frames,'creep-action'];
                    }
                    const b = currentGame.boss;
                    if (b && b.active && b.hp > 0) {
                        const phase = Math.round(b.clock * 60);
                        if (phase === 20) return [frames, b.kind];
                        if (b.world && b.windup >= .30 && b.windup < .30 + 1/60)
                            return [frames, b.kind + '-' + b.attack];
                        if (b.windup > 0 && b.windup < .35 && b.windup >= .333)
                            return [frames, b.kind + (b.fury ? '-fury' : '-warning')];
                        if (phase === 129) return [frames, b.kind + '-leap'];
                    }
                }
                return [0, null];
            }""", [axis, jump, frames])
            if shot:
                world=read('level.world')
                name=f"world{world}-{shot}" if world else shot
                if name not in boss_shots:
                    capture(name)
                    boss_shots.add(name)

    ticks(10)
    capture("title")
    assert targets().count('levels') == 1 and 'trails' not in targets()
    tap('help')
    capture('help')
    assert page.locator('#help').is_visible()
    tap("powers")
    assert page.locator('#help section').nth(1).is_visible()
    capture("powers")
    tap("language")
    assert page.locator('#help').is_hidden()
    tap("help")
    tap("language")
    tap('close')
    tap('play')
    assert 'begin' in targets() and 'ending' not in targets()
    check_letter('KoZay', 'MaK', 'intro')
    tap('close')
    tap('shop')
    tap('item1')
    assert 'buy' not in targets(), "A new player should not afford Rose"
    capture('shop-locked')
    tap('close')
    tap('sound')
    tap('levels')
    check_map(0)
    capture('map-start')
    overview(0)
    capture('overview-start')
    tap('overview')
    check_map(0)
    # Browsing locked stages cannot unlock or launch them.
    page.keyboard.press('ArrowRight')
    check_map(1, 0)
    page.keyboard.press('ArrowLeft')
    check_map(0)
    page.keyboard.press('End')
    check_map(41, 0)
    tap('mapPlay')
    check_map(0)
    tap('home')
    page.keyboard.press('t')
    check_map(0)
    tap('help')
    tap('powers')
    tap('close')
    check_map(0)
    tap('level0')
    ticks(10)
    capture('play')
    # Verify physical Back, audio preference persistence and focus loss.
    assert page.evaluate("window.pikoBack()")
    ticks()
    check_dedication(False)
    capture('pause')
    tap("resume")
    ticks(2)
    page.evaluate("window.pikoPause()")
    ticks()
    t = read("time")
    ticks(10)
    assert read("time")==t
    tap("levels")
    check_map(0)
    tap("home")
    page.reload()
    assert not saved()['sound'] and saved()['wallet'] == 0
    tap('sound')
    tap('play')
    if 'begin' in targets():
        tap('begin')
    # Take a detour for both upgrades, then retry the standard three-star route.
    for j, segment in enumerate(hidden):
        if j == 14:
            play_segment(dict(segment, frames=9))
            capture("secret-grow")
            segment = dict(segment, frames=segment["frames"]-9)
        play_segment(segment)
        if j == 14:
            assert read("form") == "normal"
        if j == 19:
            assert read("level.items.some(i=>i.kind==='fire'&&!i.taken&&i.flight)")
            capture("secret-fire")
    controls(0,False)
    assert read("form") == "fire" and read("level.blocks.filter(b=>b.kind==='secret'&&b.broken).length") == 2
    controls(-1,False,True)
    ticks(1)
    controls(0,False)
    ticks(10)
    assert read("shots.length") and read("shots[0].vy")==0 and read("shots[0].vx")<0
    capture("fire")
    ticks(55)
    assert read("level.enemies[2].dead")
    controls(-1,True,True)
    ticks(20)
    assert read("p.vx")<0 and read("p.vy")<0 and read("shots.length")>=2
    controls(0,False)
    tap("pause")
    tap("retry")
    wallet = 0
    for index,route in enumerate(routes):
        # The tap rendered the first frame. Start the route without a warm-up step.
        capture(f"stage{index+1:02}")
        for i,segment in enumerate(route):
            play_segment(segment)
            if i == 0:
                assert read("level.index") == index
            if index == 0 and i == 1:
                assert read('p.y') < 170
                capture('jump')
        controls(0, False)
        assert read('won') and read('stars') == 3 and read('deaths') == 0, index
        if read("boss"):
            assert read("boss.hp") == 0 and read("boss.kind") in boss_shots
        wallet += read("coins") + 15  # Three first-time stars, five bonus coins each.
        ticks(90)
        data = saved()
        assert data['wallet'] == wallet and data['stars'][index] == 3
        assert data['unlocked'] == min(index+1, 9)
        print(read("level.name"), read("coins"), "coins, 3/3 stars, no deaths", flush=True)
        check_dedication(True)
        capture('clear'+str(index))
        advance(index)
    assert {'golem', 'dragon'} <= boss_shots
    # Level 10 now advances straight into 11 with the same powers. The summit
    # reunion and letters remain accessible from the preceding point on the road.
    tap('pause')
    tap('levels')
    check_map(10)
    assert 'ending' not in targets()
    drag_map(76)
    check_map(9, 10)
    tap('ending')
    ticks(420)
    check_dedication(True, '#ffe3ea', 'I love you MaK')
    capture('reunion')
    tap('reply')
    check_letter('MaK', 'KoZay', 'letter')
    tap('return')
    assert page.locator('#letter').is_hidden()
    tap('levels')
    check_map(9, 10)
    tap('home')
    page.reload()
    data = saved()
    assert data['stars'] == [3]*10 and data['unlocked'] == 9 and data['finished']
    assert data['sound'] and data['wallet'] == wallet
    tap('mail')
    assert 'ending' in targets()
    tap('close')
    tap('play')
    assert page.evaluate('displayedGame.level.index') == 10
    assert 'carry' not in saved()['trails']
    tap('pause')
    tap('levels')
    check_map(10)
    tap('mapPrev')
    check_map(9, 10)
    assert 'ending' in targets()
    tap('mapNext')
    check_map(10)
    capture('trailmap-start')
    overview(10)
    capture('overview-11')
    tap('overview')
    page.keyboard.press('End')
    check_map(41, 10)
    assert 'trailEnding' not in targets()
    capture('world8-locked')
    tap('shop')
    tap('close')
    check_map(41, 10)
    tap('mapPlay')
    check_map(10)
    tap('guide')
    assert page.locator('#help section').nth(2).is_visible()
    capture('guide')
    tap('language')
    capture('guide-en')
    tap('language')
    tap('levels')
    check_map(10)
    tap('level10')
    assert 'run' not in targets() and 'shoot' in targets()
    ticks()
    assert not read("level.items.some(i=>['grow','fire','heart'].includes(i.kind))")
    capture("mini")
    tap('shoot')
    assert read("form") == "mini" and not read("shots.length")
    tap("pause")
    tap("retry")
    before = saved()
    # Jumping at spawn no longer grants a power-up.
    page.touchscreen.tap(385*3,207*3)
    ticks(65)
    assert read("form")=="mini" and read("p.x")==94
    controls(1,False)
    page.evaluate("()=>{for(let i=0;i<195&&!currentGame.wait;i++)ticks(1)}")
    controls(0,False)
    assert read("wait") > 0
    capture("bitten")
    ticks(55)
    assert read("deaths")==1 and read("p.x")==94 and read("form")=="mini"
    assert read("coins")==read("stars")==0 and not read("level.items.some(i=>i.taken)")
    assert saved()==before
    capture("restart")
    tap('pause')
    tap('retry')
    # Head-bump the opening coin tile, then check another run can use a lantern.
    controls(1,False)
    ticks(51)
    controls(0,False)
    ticks(9)
    coins=read("coins")
    controls(0,True)
    ticks(6)
    assert read("level.blocks[0].used") and read("coins")==coins+1
    capture("bump")
    controls(0,False)
    tap('pause')
    tap('retry')
    def follow(sequence):
        for group in sequence.split():
            key=group[0]
            axis={'r':1,'l':-1}.get(key.lower(),0)
            controls(axis,key in 'RLj')
            ticks(int(group[1:])*7)
        controls(0,False)
    follow('r3 R3 r1 R1 r1 R1 r2 R2 r6 R3 r5 R1 r1 R2 r4')
    assert 'enter' in targets()
    capture('portal')
    coins=read("coins")
    tap('enter')
    assert read("inVault")
    ticks(72)
    capture("vault")
    follow('r1 R3 r1 R3 r3 a1 R3 r1 j1 L2 l4 L2')
    assert read("coins")==coins+22
    controls(1,False)
    page.evaluate("()=>{for(let i=0;i<200 && currentGame.inVault;i++)ticks(1);}")
    controls(0,False)
    assert not read("inVault") and read("portalUsed") and 'enter' not in targets()
    tap('pause')
    tap('levels')
    check_map(10)
    tap('home')
    tap('levels')
    check_map(10)
    tap('mapPlay')
    for index,route in enumerate(trails):
        capture(f'trail{index+1:02}')
        for segment in route:
            play_segment(segment)
        controls(0,False)
        assert read("level.index")==10+index
        assert read('won') and read('stars')==3 and read('deaths')==0
        wallet+=read("coins")+15
        ticks(90)
        data=saved()
        assert data['stars']==[3]*10 and data['wallet']==wallet
        assert data['trails']['unlocked']==min(31,index+1)
        assert data['trails']['stars'][index]==3
        assert data['trails']['finished']==(index==31)
        expected_boss = ['golem','dragon','mantis','crab','owl','jelly','beetle','fox'][index//4] if index%4==3 else None
        assert read('level.bossKind')==expected_boss
        if expected_boss:
            for pose in ('warning','action'):
                assert f"world{index//4+1}-creep-{pose}" in boss_shots
            attacks = page.evaluate('kind=>Guardians.cycles[kind]', expected_boss)
            assert len(set(attacks)) == 3
            for attack in attacks:
                assert f"world{index//4+1}-{expected_boss}-{attack}" in boss_shots, (index, attack)
        check_dedication(True)
        capture('trail-clear'+str(index))
        print(read("level.name"),"3 stars, dedication and wallet verified",flush=True)
        advance(10+index)
    ticks(360)
    tap('reply')
    check_letter('MaK','KoZay','trail-letter')
    tap('return')
    tap('home')
    page.reload()
    assert saved()['trails']==dict(unlocked=31,stars=[3]*32,finished=True)
    tap('levels')
    check_map(41)
    capture('trailmap')
    for world in range(8):
        overview(41)
        if world == 0:
            capture('map')
        stage = 13 + 4*world
        tap(f'level{stage}')
        ticks(2)
        assert read('level.index') == stage
        tap('pause')
        tap('levels')
        check_map(stage, 41)
        assert ('trailEnding' in targets()) == (stage == 41)
        capture('world'+str(world+1))
    tap('trailEnding')
    ticks(330)
    assert 'reply' in targets()
    tap('home')
    tap('shop')
    tap('tab1')
    capture('shop-powers')
    tap('tab2')
    capture('shop-extras')
    tap('tab0')
    tap('item1')
    capture('shop')
    tap('buy')
    wallet -= 20
    assert saved()['skin'] == 'rose' and saved()['wallet'] == wallet
    tap('close')
    page.reload()
    data = saved()
    assert 'rose' in data['owned'] and data['skin'] == 'rose' and data['wallet'] == wallet
    capture('costume-rose')
    for slot, (name, cost) in enumerate([('ninja',45), ('pirate',65), ('prince',95)], 2):
        tap('shop')
        tap('item'+str(slot))
        tap('buy')
        wallet -= cost
        assert saved()['skin'] == name and saved()['wallet'] == wallet
        tap('close')
        capture('costume-'+name)
    tap('shop')
    tap('item1')
    tap('buy')
    assert saved()['wallet'] == wallet and saved()['skin'] == 'rose', "Wearing an owned skin should be free"
    tap('tab1')
    tap('item2')
    tap('buy')
    tap('tab2')
    tap('item0')
    tap('buy')
    tap('item1')
    tap('buy')
    page.reload()
    data = saved()
    assert data['wallet'] == wallet - 55 - 85 - 45
    assert data['starter'] == 'wings' and data['pip'] and 'heart' in data['owned']
    tap('levels')
    page.keyboard.press('Home')
    check_map(0, 41)
    tap('level0')
    ticks(10)
    assert read("level.index") == 0 and read("form") == "mini" and read("powers.wings") > 0
    assert read("level.blocks.some(b=>b.kind==='secret'&&b.prize==='grow')")
    assert not read("level.items.some(i=>i.kind==='grow')")
    capture("equipped")
    assert not errors,errors
    print("All 42 stages, 10 boss fights, dedications, vault, reunion, letters, unified world map and shop passed.")
    browser.close()


