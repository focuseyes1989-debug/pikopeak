"""Exercise touch feedback on the Android bridge and the browser fallback."""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
game = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / "app/src/main/assets/index.html"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1281, "height": 720}, has_touch=True, is_mobile=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    cdp = page.context.new_cdp_session(page)
    page.add_init_script("""
        window.pulses = [];
        if (window.name !== 'web') window.PikoHaptics = {tap: () => pulses.push('native')};
        Object.defineProperty(navigator, 'vibrate', {value: ms => {pulses.push(ms); return true;}});
        let draw, frame = 0;
        window.requestAnimationFrame = callback => {draw = callback;};
        window.ticks = n => {for (let i = 0; i < n; i++) draw(++frame * 16.66668);};
        window.addEventListener('load', () => {
            const step = PikoSim.Game.prototype.step;
            PikoSim.Game.prototype.step = function(dt, input) {
                window.playing = this;
                window.lastInput = input;
                return step.call(this, dt, input);
            };
            ticks(1);
        });
    """)
    page.goto(game.as_uri())

    def saved():
        return page.evaluate("JSON.parse(localStorage['piko.peak.v2'])")

    def check(label, expected):
        actual = page.evaluate("pulses.splice(0)")
        assert actual == expected, (label, actual, expected)

    def tap(name, pulse="native"):
        button = page.evaluate("id => UI.targets().find(t => t.id === id)", name)
        assert button, (name, page.evaluate("UI.targets()"))
        page.touchscreen.tap(button["x"] * 3, button["y"] * 3)
        page.evaluate("ticks(2)")
        check(name, [] if pulse is None else [pulse])

    def hold(name, x, y, expected):
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart",
                 "touchPoints": [{"id": 1, "x": 3*x, "y": 3*y}]})
        page.evaluate("ticks(1)")
        check(name + " press", expected)
        page.evaluate("ticks(12)")
        assert page.evaluate("key => key === 'jump' ? lastInput.jump && playing.p.vy < 0 : "
                             "key === 'shoot' ? lastInput.shoot : "
                             "lastInput.axis === (key === 'right' ? 1 : -1)", name)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        page.evaluate("ticks(2)")
        check(name + " hold and release", [])

    assert saved()["vibration"] is True
    page.touchscreen.tap(640, 240)  # Title artwork, outside any control.
    page.evaluate("ticks(3)")
    check("startup and empty tap", [])
    tap("settings")
    tap("graphics")
    assert not saved()["hd"] and saved()["vibration"]
    tap("sound")
    assert not saved()["sound"] and saved()["vibration"]
    tap("vibration", None)
    assert saved()["vibration"] is False
    tap("close", None)
    tap("settings", None)
    tap("graphics", None)
    assert saved()["hd"] and not saved()["vibration"]
    tap("sound", None)
    assert saved()["sound"] and not saved()["vibration"]
    page.reload()
    assert saved()["vibration"] is False
    tap("levels", None)
    tap("overview", None)
    tap("overview", None)
    tap("level0", None)
    hold("left", 36, 211, [])
    hold("shoot", 329, 210, [])
    assert not page.evaluate("lastInput.shoot")
    page.evaluate("window.pikoPause(); ticks(2)")
    paused_at = page.evaluate("playing.time")
    tap("settings", None)
    tap("vibration")
    assert saved()["vibration"] is True
    assert page.evaluate("window.pikoBack()")
    page.evaluate("ticks(10)")
    assert page.evaluate("playing.time") == paused_at
    tap("resume")
    tap("shoot")
    assert not page.evaluate("lastInput.shoot")
    hold("jump", 385, 207, ["native"])
    page.evaluate("ticks(48)")
    assert page.evaluate("playing.form === 'mini'")
    hold("right", 88, 211, ["native"])
    page.evaluate("ticks(7)")
    hold("jump", 385, 207, ["native"])
    page.evaluate("ticks(48)")
    assert page.evaluate("playing.form === 'mini'")
    # Load the next stage with a carried power to test a held firing button.
    page.evaluate("data => localStorage['piko.peak.v2'] = JSON.stringify(data)",
                  dict(saved(), unlocked=1, carry=dict(slot=1, form="fire", powers={})))
    page.reload()
    tap("levels")
    tap("level1")
    assert page.evaluate("playing.form === 'fire'")
    hold("shoot", 329, 210, ["native"])
    assert page.evaluate("playing.shots.length === 1 && !lastInput.shoot")
    hold("jump", 385, 207, ["native"])
    tap("pause")
    tap("settings")
    tap("close")
    tap("levels")
    tap("mapPrev")
    tap("mapNext")
    tap("overview")
    tap("overview")
    tap("home")
    page.evaluate("window.name = 'web'")
    page.reload()
    assert saved()["vibration"] is True
    tap("settings", 10)
    tap("vibration", None)
    tap("close", None)
    assert not errors, errors
    browser.close()
    print("Vibration settings, touch holds, pause navigation, persistence and web fallback passed.")
