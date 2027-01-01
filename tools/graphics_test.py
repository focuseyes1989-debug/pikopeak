"""Check resolution, touch mapping and a real save across HD/classic switches."""
import json
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
game = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / "app/src/main/assets/index.html"
shots = root / "build/checks/graphics"
shots.mkdir(parents=True, exist_ok=True)
route = json.loads(subprocess.check_output(["node", root / "tools/playtest.js", "--json"]))[0]
errors = []

with sync_playwright() as p:
    browser = p.chromium.launch()

    def launch(w, h, dpr=1):
        tab = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=dpr,
                               has_touch=True, is_mobile=True)
        tab.on("pageerror", lambda error: errors.append(str(error)))
        tab.add_init_script("""
            let render, frame = 0;
            window.requestAnimationFrame = fn => {render = fn;};
            window.ticks = n => {for (let i=0; i<n; i++) render(++frame*16.66668);};
            window.addEventListener('load', () => {
                const step = PikoSim.Game.prototype.step;
                PikoSim.Game.prototype.step = function(dt, input) {
                    window.playing = this;
                    window.inputSeen = input;
                    return step.call(this, dt, input);
                };
                ticks(1);
            });
        """)
        tab.goto(game.as_uri())
        return tab

    def saved():
        return page.evaluate("JSON.parse(localStorage['piko.peak.v2'])")

    def snapshot():
        return page.evaluate("""() => {
            const g = playing;
            return [g.level.index,g.time,g.p.x,g.p.y,g.p.vx,g.p.vy,g.form,g.powers,g.coins,g.stars];
        }""")

    def layout(scale, capture=None):
        # Browser resizing dispatches its own event, independent of our game ticks.
        page.wait_for_function("""s => {
            const c = document.querySelector('#game');
            const w = Math.min(640,Math.max(320,Math.round(240*innerWidth/innerHeight)));
            return c.width === w*s && c.height === 240*s;
        }""", arg=scale, polling=25, timeout=3000)
        page.evaluate("ticks(1)")
        info = page.evaluate("""() => {
            const c = document.querySelector('#game'), ctx = c.getContext('2d');
            const r = c.getBoundingClientRect(), m = ctx.getTransform(), s = Detail.scale;
            const w = c.width/s, fit = Math.min(innerWidth/w,innerHeight/240);
            return [Detail.enabled,s,m.a,m.d,c.style.imageRendering,
                Math.abs(r.width-w*fit),Math.abs(r.height-240*fit),
                Math.abs(r.left*2+r.width-innerWidth),Math.abs(r.top*2+r.height-innerHeight)];
        }""")
        assert info[:5] == [scale > 1, scale, scale, scale, "auto" if scale > 1 else "pixelated"], info
        assert max(info[5:]) <= 1, info
        assert saved()["hd"] == (scale > 1)
        if capture:
            page.screenshot(path=shots / (capture + ".png"))

    def point(x, y):
        return page.evaluate("""([x,y]) => {
            const c = document.querySelector('#game'), r = c.getBoundingClientRect();
            return [r.left+x*r.width/(c.width/Detail.scale), r.top+y*r.height/240];
        }""", [x, y])

    def tap(name):
        button = page.evaluate("id => UI.targets().find(t => t.id === id)", name)
        assert button, (name, page.evaluate("UI.targets()"))
        page.touchscreen.tap(*point(button["x"], button["y"]))
        page.evaluate("ticks(1)")

    def move(axis):
        x, y = point(88 if axis == 1 else 36, 211)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
        page.evaluate("ticks(5)")
        assert page.evaluate("inputSeen.axis") == axis
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        page.evaluate("ticks(1)")
        assert page.evaluate("inputSeen.axis") == 0

    page = launch(1281, 720)
    cdp = page.context.new_cdp_session(page)
    layout(3, "title-hd")
    # At least some logical pixels must contain new detail, not just larger squares.
    detail = page.evaluate("""() => {
        const c = document.querySelector('#game'), s = Detail.scale;
        const bytes = c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        const colors = new Uint32Array(bytes.buffer);
        let varied = 0;
        for (let y=0;y<c.height;y+=s) for (let x=0;x<c.width;x+=s) {
            const i = y*c.width+x;
            if (colors[i] !== colors[i+(s-1)*(c.width+1)]) varied++;
        }
        return varied;
    }""")
    assert detail > 100, detail
    initial = saved()
    tap("settings")
    tap("graphics")
    layout(1, "settings-classic")
    tap("close")
    page.reload()
    layout(1, "title-classic")
    assert saved() == dict(initial, hd=False)

    # Earn a nonempty save through actual inputs at classic resolution.
    tap("levels")
    tap("level0")
    held = set()
    for segment in route:
        keys = {key for key, active in [("ArrowRight", segment["axis"] == 1),
                                        ("ArrowLeft", segment["axis"] == -1),
                                        ("Space", segment["jump"])] if active}
        for key in held - keys:
            page.keyboard.up(key)
        for key in keys - held:
            page.keyboard.down(key)
        held = keys
        page.evaluate("n => ticks(n)", segment["frames"])
    for key in held:
        page.keyboard.up(key)
    page.evaluate("ticks(90)")
    progress = saved()
    assert progress["stars"][0] == 3 and progress["wallet"] > 0
    form = page.evaluate("playing.form")
    assert (progress.get("carry") or {}).get("form", "mini") == form
    tap("levels")
    tap("home")
    tap("settings")
    tap("graphics")
    page.reload()
    layout(3)
    assert saved() == dict(progress, hd=True)
    tap("levels")
    tap("level1")
    move(1)
    assert page.evaluate("playing.form") == form
    tap("pause")
    frozen, checkpoint = snapshot(), saved()
    tap("settings")
    tap("graphics")
    layout(1)
    tap("close")
    assert snapshot() == frozen and saved() == dict(checkpoint, hd=False)
    tap("resume")
    move(-1)
    tap("pause")
    page.set_viewport_size({"width": 640, "height": 480})
    layout(1)
    tap("settings")
    tap("graphics")
    layout(2, "settings-small")
    tap("close")
    tap("resume")
    move(1)
    page.set_viewport_size({"width": 2400, "height": 720})
    layout(3, "letterboxed")
    move(-1)
    tap("pause")
    tap("levels")
    layout(3, "map-wide")
    tap("overview")
    page.set_viewport_size({"width": 640, "height": 480})
    layout(2, "map-small-overview")
    tap("overview")
    layout(2, "map-small-road")
    tap("home")
    assert saved() == checkpoint
    page.close()

    page = launch(850, 390, dpr=3)
    layout(4)
    tap("settings")
    tap("graphics")
    layout(1)
    # A previous two-map install may have progressed only through the lanterns.
    legacy = dict(intro=True, stars=[0]*10, unlocked=0, wallet=290,
                  trails=dict(unlocked=8, stars=[3]*8+[0]*24, finished=False,
                              carry=dict(slot=8, form='fire', powers={})))
    page.evaluate("data => localStorage['piko.peak.v2'] = JSON.stringify(data)", legacy)
    page.reload()
    tap("levels")
    layout(4, "map-retina")
    assert page.evaluate("UI.targets().some(t => t.id === 'level18')")
    tap("overview")
    ids = page.evaluate("UI.targets().map(t => t.id)")
    assert all(f"level{i}" in ids for i in range(10, 19)) and "level19" not in ids
    tap("overview")
    assert saved()["trails"] == legacy["trails"] and saved()["wallet"] == legacy["wallet"]
    page.reload()
    tap("play")
    page.evaluate("ticks(1)")
    assert page.evaluate("playing.level.index === 18 && playing.form === 'fire'")
    assert "carry" not in saved()["trails"]
    assert not errors, errors
    browser.close()
    print("HD and classic resolution, display density, touch, pause state and saved progress passed.")
