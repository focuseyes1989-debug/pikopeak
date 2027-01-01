"""Play two isolated browser copies together through the Android Bluetooth bridge API."""
import json
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
game = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / 'app/src/main/assets/index.html'
shots = root / 'build/checks/coop'
shots.mkdir(parents=True, exist_ok=True)
route = json.loads(subprocess.check_output(['node', root / 'tools/playtest.js', '--json']))[0]

# Use the same deterministic frame clock as browser_test.py. The bridge queues
# unmodified JSON strings and records UI requests. Nothing in the game is mocked.
setup = """
let currentFrame, frameNumber=0;
window.requestAnimationFrame=fn=>{currentFrame=fn;};
window.performance.now=()=>frameNumber*16.66668;
window.ticks=n=>{for(let i=0;i<n;i++){frameNumber++;currentFrame(performance.now());}};
window.PikoBluetooth={
    requests:[], wire:[],
    host(){this.requests.push('host');},
    list(){this.requests.push('list');},
    join(id){this.requests.push('join:'+id);},
    reconnect(){this.requests.push('reconnect');},
    leave(){this.requests.push('leave');this.send(JSON.stringify(['bye']));},
    close(){this.requests.push('close');},
    settings(){this.requests.push('settings');},
    send(raw){this.wire.push(raw);}
};
"""


class Phone:
    def __init__(self, browser, name, width, unlocked):
        self.name = name
        self.errors = []
        self.page = browser.new_page(viewport=dict(width=width, height=480), has_touch=True, is_mobile=True)
        self.page.on('pageerror', lambda exc: self.errors.append(exc.stack or str(exc)))
        self.cdp = self.page.context.new_cdp_session(self.page)
        previous = dict(stars=[1] * unlocked, unlocked=unlocked, intro=True,
                        wallet=unlocked * 5, sound=False, vibration=False)
        self.page.add_init_script(setup + "localStorage['piko.peak.v2']=JSON.stringify(" +
                                  json.dumps(previous) + ");")
        self.page.goto(game.as_uri())
        self.ticks()

    def ticks(self, n=1):
        self.page.evaluate('n=>ticks(n)', n)
        assert not self.errors, (self.name, self.errors)

    def tap(self, name):
        button = self.page.evaluate('id=>UI.targets().find(t=>t.id===id)', name)
        assert button, (self.name, name, self.ids(), self.session())
        self.page.touchscreen.tap(button['x'] * 2, button['y'] * 2)
        self.ticks()

    def ids(self):
        return self.page.evaluate('UI.targets().map(t=>t.id)')

    def session(self):
        return self.page.evaluate('Coop.session')

    def request(self, expected):
        assert self.page.evaluate('PikoBluetooth.requests.at(-1)') == expected

    def requests(self, name):
        return self.page.evaluate("name=>PikoBluetooth.requests.filter(r=>r===name).length", name)

    def signal(self, event, payload=''):
        self.page.evaluate('([e,p])=>window.pikoBluetooth(e,p)', [event, payload])

    def photo(self, caption):
        self.page.screenshot(path=shots / f'{self.name}-{caption}.png')

    def saved(self):
        return self.page.evaluate("JSON.parse(localStorage['piko.peak.v2'])")

    def snapshot(self):
        # Observe the live Game through Chromium without changing its code or
        # exposing private game state in the Android build.
        group = 'snapshot'
        try:
            proto = self.cdp.send('Runtime.evaluate', dict(
                expression='PikoSim.Game.prototype', objectGroup=group))['result']
            instances = self.cdp.send('Runtime.queryObjects', dict(
                prototypeObjectId=proto['objectId'], objectGroup=group))['objects']
            result = self.cdp.send('Runtime.callFunctionOn', dict(
                objectId=instances['objectId'], returnByValue=True,
                functionDeclaration='function(){return JSON.stringify(this.filter(g=>g.partner));}'))
            games = json.loads(result['result']['value'])
            assert len(games) == 1, (self.name, len(games))
            return games[0]
        finally:
            self.cdp.send('Runtime.releaseObjectGroup', dict(objectGroup=group))


with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    host = Phone(browser, 'host', 854, 2)
    guest = Phone(browser, 'guest', 1000, 1)
    phones = (host, guest)
    counts = {}
    controls = []

    def record(source, batch):
        for raw in batch:
            message = json.loads(raw)
            assert isinstance(message, list)
            if message[0] == 'tick':
                round_id, seq = message[1:3]
                assert source is host and seq == counts.get(round_id, 0) + 1
                counts[round_id] = seq
                controls.append(message[3:5])

    def relay():
        # Alternate endpoints until the handshake or any acknowledgements settle.
        for _ in range(12):
            exchanged = False
            for source, dest in ((host, guest), (guest, host)):
                batch = source.page.evaluate('PikoBluetooth.wire.splice(0)')
                if not batch:
                    continue
                exchanged = True
                record(source, batch)
                dest.page.evaluate("batch=>batch.forEach(raw=>pikoBluetooth('message',raw))", batch)
            if not exchanged:
                return
        raise AssertionError('Unbounded Bluetooth exchange')

    def together(n=1):
        relay()
        while n:
            # Keep each burst below the game's remote-control silence limit.
            batch = min(n, 12)
            host.ticks(batch)
            relay()
            guest.ticks(batch)
            relay()
            n -= batch

    def start_round(button, frames=2):
        host.tap(button)
        relay()
        # setState resets the frame clock. Match the first draw already made by tap().
        guest.ticks()
        together(frames)

    def same(stage=0):
        a, b = host.snapshot(), guest.snapshot()
        assert a['level']['index'] == stage
        assert a == b, (a['time'], b['time'], [key for key in a if a[key] != b.get(key)])
        return a

    def connected():
        host.signal('connected', 'MaK Phone')
        guest.signal('connected', 'KoZay Phone')
        relay()

    def connect():
        counts.clear()
        for phone in phones:
            phone.tap('friends')
        host.photo('lobby')
        host.tap('host')
        host.request('host')
        host.signal('waiting')
        guest.tap('join')
        guest.request('list')
        guest.signal('devices', [dict(id='test-peer', name='KoZay Phone')])
        guest.ticks()
        guest.tap('peer0')
        guest.request('join:test-peer')
        connected()
        together()

    def disconnect(fail_once=False):
        frozen = [p.snapshot() for p in phones]
        retries = [p.requests('reconnect') for p in phones]
        for p in phones:
            p.signal('closed', 'disconnected')
            p.ticks(2)
            assert 'leave' in p.ids() and 'pause' not in p.ids(), (p.ids(), p.session())
        for attempt in range(2 if fail_once else 1):
            for p, previous in zip(phones, retries):
                for _ in range(60):
                    if p.requests('reconnect') > previous + attempt:
                        break
                    p.ticks(6)
                assert p.requests('reconnect') == previous + attempt + 1, p.session()
                p.request('reconnect')
            if fail_once and attempt == 0:
                guest.photo('disconnected')
                for p in phones:
                    p.signal('error', 'connect')
        assert frozen == [p.snapshot() for p in phones]

    connect()
    assert host.session()['choices'] == [0, 1]
    assert all(p.session()['index'] == 1 for p in phones)
    assert 'teamPlay' not in host.ids()
    guest.tap('ready')
    together()
    assert 'teamPlay' in host.ids()
    host.tap('earlier')
    together()
    assert all(p.session()['index'] == 0 for p in phones)
    assert 'teamPlay' not in host.ids() and 'ready' in guest.ids()
    guest.photo('ready')
    guest.tap('ready')
    together()
    host.photo('ready')
    start_round('teamPlay')
    assert all(p.session()['loaded'] for p in phones)
    start = same()

    # Hold opposite directions on separate keyboards. Only MaK jumps.
    guest.page.keyboard.down('ArrowLeft')
    guest.page.keyboard.down('Space')
    guest.ticks()
    host.page.keyboard.down('ArrowRight')
    together(12)
    moving = same()
    assert moving['p']['x'] > start['p']['x']
    assert moving['p']['y'] == start['p']['y']
    assert moving['partner']['p']['x'] < start['partner']['p']['x']
    assert moving['partner']['p']['y'] < start['partner']['p']['y']
    guest.photo('jump')
    host.photo('jump')

    # Drop the last 16 frames while both players hold their controls. Recover
    # the same round and the same terrain, pickups, poses and velocities.
    host.ticks(16)
    lost = host.page.evaluate('PikoBluetooth.wire.splice(0)')
    record(host, lost)
    assert sum(json.loads(raw)[0] == 'tick' for raw in lost) == 16
    assert all(a == 2 and b == 5 for a, b in controls[-16:])
    checkpoint = host.snapshot()
    assert checkpoint['time'] > guest.snapshot()['time']
    disconnect(fail_once=True)
    connected()
    assert same() == checkpoint
    assert all(p.session()['round'] == 1 for p in phones)
    # No manual resume, no key releases before the first resumed frames.
    before = len(controls)
    together(126)
    assert all('pause' in p.ids() for p in phones)
    assert len(controls) > before and all(bits == [0, 0] for bits in controls[before:])
    settled = same()
    assert settled['time'] > checkpoint['time']
    assert settled['p']['vx'] == settled['partner']['p']['vx'] == 0
    host.page.keyboard.up('ArrowRight')
    guest.page.keyboard.up('ArrowLeft')
    guest.page.keyboard.up('Space')

    # A stationary runner stays put. The leading runner must wait at the limit.
    host.page.keyboard.down('ArrowRight')
    together(70)
    limited = same()
    assert limited['partner']['p']['x'] == settled['partner']['p']['x']
    assert 165 <= limited['p']['x'] - limited['partner']['p']['x'] <= 168.001
    host.photo('waiting')
    guest.page.keyboard.down('ArrowRight')
    guest.ticks()
    together(16)
    assert same()['p']['x'] > limited['p']['x']
    for p in phones:
        p.page.keyboard.up('ArrowRight')

    guest.tap('pause')
    together()
    assert 'resume' in host.ids() and 'resume' not in guest.ids()
    assert 'leave' in guest.ids()
    paused = same()
    disconnect()
    connected()
    together(120)
    assert 'resume' in host.ids() and 'resume' not in guest.ids()
    assert 'leave' in guest.ids()
    assert paused == same()
    start_round('resume', 9)
    assert same()['time'] > paused['time']
    host.tap('pause')
    together()
    assert all('leave' in p.ids() for p in phones)
    start_round('retry')
    assert all(p.session()['round'] == 2 for p in phones)
    restarted = same()
    assert restarted['p']['x'] == start['p']['x']
    assert restarted['partner']['p']['x'] == start['partner']['p']['x']

    # Both players independently submit the three-star route from duo_test.js.
    def run_level(tail=0):
        for p in phones:
            p.page.keyboard.down('ArrowRight')
        jumping = False
        for i, part in enumerate(route):
            assert part['axis'] == 1
            if jumping != part['jump']:
                jumping = part['jump']
                for p in phones:
                    (p.page.keyboard.down if jumping else p.page.keyboard.up)('Space')
            guest.ticks()
            together(part['frames'] - (tail if i == len(route) - 1 else 0))
        if tail:
            host.ticks(tail)
        for p in phones:
            p.page.keyboard.up('ArrowRight')
            p.page.keyboard.up('Space')

    run_level()
    together(70)
    cleared = same()
    assert cleared['won'] and cleared['stars'] == 3 and counts[2] > 840
    for p in phones:
        assert p.saved()['stars'][0] == 3
        assert p.saved()['wallet'] == (10 if p is host else 5) + cleared['coins'] + 10
    assert 'next' in host.ids() and 'next' not in guest.ids()
    host.photo('won')
    start_round('next', 4)
    same(stage=1)

    host.tap('pause')
    together()
    before = [p.saved() for p in phones]
    attempts = [p.requests('reconnect') for p in phones]
    host.tap('leave')
    assert host.requests('leave') == 1
    together()
    guest.signal('closed', 'disconnected')
    together(40)
    assert all('friends' in p.ids() for p in phones)
    assert [p.requests('reconnect') for p in phones] == attempts

    # Cancelling recovery must ignore any late callbacks from the old sockets.
    connect()
    guest.tap('ready')
    together()
    start_round('teamPlay')
    same(stage=1)
    disconnect()
    attempts = [p.requests('reconnect') for p in phones]
    for p in phones:
        p.tap('leave')
        p.signal('connected', 'Late callback')
        p.signal('error', 'connect')
        p.ticks(120)
    assert [p.requests('reconnect') for p in phones] == attempts
    for phone, save in zip(phones, before):
        assert 'friends' in phone.ids() and not phone.session()['connected']
        assert not phone.session()['role'] and phone.saved() == save
        assert not phone.errors, phone.errors

    def discard(phone):
        raw = phone.page.evaluate('PikoBluetooth.wire.splice(0)')
        record(phone, raw)
        return [json.loads(message) for message in raw]

    # Finish a replay with the last 16 host packets missing. NEXT must leave
    # the old round intact until the other phone also receives the win.
    connect()
    host.tap('earlier')
    together()
    guest.tap('ready')
    together()
    start_round('teamPlay')
    wallets = [p.saved()['wallet'] for p in phones]
    run_level(tail=16)
    host.ticks(70)
    winning = discard(host)
    assert sum(m[0] == 'tick' for m in winning) == 16
    won = host.snapshot()
    assert won['won'] and not guest.snapshot()['won']
    assert guest.saved()['wallet'] == wallets[1]
    host.tap('next')
    assert host.session()['round'] == 1 and host.snapshot() == won
    assert not any(m[0] == 'go' for m in discard(host))
    disconnect()
    connected()
    together(5)
    assert same() == won
    assert 'next' in host.ids() and 'leave' in guest.ids()
    # The first run already earned the star bonus. Only these coins are new.
    paid = [amount + won['coins'] for amount in wallets]
    assert [p.saved()['wallet'] for p in phones] == paid

    # Drop the next-stage setup itself. The host must wait at frame zero until
    # the guest has caught up to this new round.
    host.tap('next')
    start_packets = discard(host)
    assert [m[1:3] for m in start_packets if m[0] == 'go'] == [[2, 1]]
    stage_two = host.snapshot()
    assert stage_two['level']['index'] == 1 and guest.snapshot() == won
    host.ticks(12)
    assert host.snapshot() == stage_two
    disconnect()
    connected()
    assert same(stage=1) == stage_two
    together(120)
    assert all(p.session()['round'] == 2 and 'pause' in p.ids() for p in phones)
    assert same(stage=1)['time'] > stage_two['time']
    assert [p.saved()['wallet'] for p in phones] == paid

    # A silent link provides no socket error. Stop delivering traffic in both
    # directions, then verify automatic detection and a bounded catch-up.
    attempts = [p.requests('reconnect') for p in phones]
    for p in phones:
        p.ticks(246)
    silent = discard(host)
    discard(guest)
    assert 0 < sum(m[0] == 'tick' for m in silent) <= 60
    for p, previous in zip(phones, attempts):
        assert p.requests('reconnect') == previous + 1 and 'leave' in p.ids(), p.session()
    frozen = host.snapshot()
    connected()
    assert same(stage=1) == frozen
    together(120)
    assert same(stage=1)['time'] > frozen['time']
    assert [p.saved()['wallet'] for p in phones] == paid
    guest.tap('pause')
    together()
    guest.tap('leave')
    together()
    assert all('friends' in p.ids() and not p.errors for p in phones)
    browser.close()
    print('Two-player lobby, movement limit, 16 lost ticks, automatic reconnect and retry, '
          'stale controls, paused recovery, victory, next stage, leave, cancellation, lost '
          'win and start packets, single payout, and silent timeout passed. '
          f'{len(controls)} ordered ticks.')
