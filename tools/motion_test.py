"""Check rendered poses through real game input and save contact sheets for review."""
import base64
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
game = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / "app/src/main/assets/index.html"
out = root / "build/checks/motion"
out.mkdir(parents=True, exist_ok=True)

# Isolate one flat stretch of level 1. Only the scene setup is synthetic.
# Keyboard controls, simulation, camera, draw order and pose selection are live.
setup = """
let callback, frameNumber = 0;
window.requestAnimationFrame = fn => {callback=fn;};
window.tick = (step=1) => callback((frameNumber+=step) * 16.66668);
window.addEventListener('load', () => {
    const step = PikoSim.Game.prototype.step;
    PikoSim.Game.prototype.step = function(...args) {
        window.g = this;
        return step.apply(this, args);
    };
    tick();
});
"""

capture = """
() => {
    const L = g.level;
    L.blocks = []; L.items = []; L.platforms = [g.p.ground];
    L.enemies = ['walk','fly','hopper','bat'].map((kind,i) => ({
        kind, fly:i%2===1, left:164, right:412, x:206+i*27, y:184, base:184,
        dir:1, dead:false
    }));

    // Redraw each pose at a common foot anchor. Scrolling, jumping and reversing
    // direction must not count as additional frames of articulation.
    const tile = document.createElement('canvas'), scale = Detail.scale;
    tile.width = 56*scale; tile.height = 48*scale;
    const ctx = tile.getContext('2d',{willReadFrequently:true});
    ctx.scale(scale,scale);
    ctx.imageSmoothingEnabled = false;
    const empty = tile.toDataURL();
    let poses = {}, rig, screenX;
    // Count connected opaque regions in the normalized silhouette. Allow
    // diagonal joins and a few stray glints, but no floating hands or boots.
    // Fire has intentionally detached sparks, so skip that form.
    const gaps = [];
    function checkJoints() {
        const w=tile.width, h=tile.height;
        const pixels=new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer);
        let parts=0;
        for(let i=0;i<pixels.length;i++) {
            if(!pixels[i]) continue;
            const pending=[i];
            let area=0;
            while(pending.length) {
                const j=pending.pop();
                if(!pixels[j]) continue;
                pixels[j]=0;
                area++;
                for(let dy=-w;dy<=w;dy+=w) for(let dx=-1;dx<=1;dx++) {
                    if(pixels[j+dy+dx]) pending.push(j+dy+dx);
                }
            }
            if(area>6*scale*scale && ++parts>1) {
                gaps.push({form:g.form,pose:g.p.pose,x:(i%w)/scale-28,
                           y:Math.floor(i/w)/scale-44,area:area/(scale*scale),rig});
                return;
            }
        }
    }
    function sample(id, paint) {
        ctx.clearRect(0,0,56,48);
        paint();
        poses[id] = tile.toDataURL();
        if(poses[id]===empty) throw Error('Empty sprite '+id);
    }
    const hero = Sprites.hero, bug = Sprites.bug, enemy = Combat.enemy;
    Sprites.hero = (c,x,y,dir,...args) => {
        hero(c,x,y,dir,...args);
        rig = args.at(-1);
        screenX = x;
        sample('hero', () => hero(ctx,28,44,1,...args));
        if(g.form!=='fire') checkJoints();
    };
    Sprites.bug = (c,x,y,dir,kind,...args) => {
        bug(c,x,y,dir,kind,...args);
        sample(kind, () => bug(ctx,28,44,1,kind,...args));
    };
    Combat.enemy = (c,b,cam,t) => {
        enemy(c,b,cam,t);
        const local = {...b, dir:1, y:44, base:44+(b.base-b.y)};
        sample(b.kind, () => enemy(ctx,local,b.x-28,t));
    };
    const rows = {};
    function record(label, id='hero') {
        if(!poses[id]) throw Error('Missing sprite '+id);
        (rows[label] ??= new Set()).add(poses[id]);
    }
    function keys(code,down) {
        window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
    }
    function advance(step=1) {poses={}; tick(step);}
    function pauseCheck() {
        keys('KeyP',true); keys('KeyP',false);
        advance();
        const t = g.time, frozen = JSON.stringify(poses);
        for(let i=0;i<15;i++) {
            advance();
            if(g.time!==t || JSON.stringify(poses)!==frozen) throw Error('Pose advanced during pause');
        }
        keys('KeyP',true); keys('KeyP',false);
        advance(); advance();
        if(g.time<=t) throw Error('Game did not resume');
    }
    for(let i=0;i<104;i++) {
        advance();
        for(const b of L.enemies) record(b.kind,b.kind);
        if(i===10) pauseCheck();
    }
    L.enemies=[];
    for(const form of ['mini','normal']) {
        g.spawn(94,0);
        g.form=form;
        keys('ArrowRight',true);
        for(let i=0;i<45;i++) {
            if(i>=10 && i<20) {
                // Two 120 Hz renders for each 60 Hz step, before camera follow.
                const old = screenX, t = g.time;
                advance(.5);
                const mid = screenX;
                advance(.5);
                if(!(old<mid && mid<screenX) || Math.abs(g.time-t-1/60)>1e-6)
                    throw Error('Missing in-between frame or changed simulation speed');
            } else advance();
            if(i>=9 && g.p.pose==='run') record(form+' run');
        }
        keys('Space',true);
        let landing = 0, peak = 0;
        for(let i=0;i<70 && landing<16;i++) {
            // Shed horizontal speed before touching down so a run cycle
            // cannot stand in for a landing and recovery.
            if(i===31) keys('ArrowRight',false);
            advance();
            if(!g.p.ground) record(form+' air');
            else {
                landing++;
                peak = Math.max(peak,rig.impact);
                record(form+' land');
            }
        }
        if(landing!==16 || g.deaths) throw Error('Unfinished jump arc');
        if(!(peak>.5 && rig.impact===0 && rig.air===0 && g.p.pose==='idle'))
            throw Error('Missing landing compression or recovery for '+form);
        keys('Space',false);
    }
    g.spawn(94,0); g.form='fire';
    keys('KeyX',true); advance(); keys('KeyX',false);
    if(g.shots.length!==1) throw Error('Missing fire shot');
    const launch = g.shots[0];
    const y = launch.y;
    for(let i=0;i<14;i++) {
        if(launch.y!==y || launch.vx<=0) throw Error('Shot changed course');
        if(g.firing>0) record('fire cast');
        if(i===2) pauseCheck();
        advance();
    }
    if(g.firing>0 || rig.cast!==1 || g.shots.length!==1) throw Error('Shot did not recover');
    window.sheets=rows;
    const counts=Object.fromEntries(Object.entries(rows).map(([name,row])=>[name,row.size]));
    return {counts,gaps};
}
"""

sheet = """
async labels => {
    const canvas=document.createElement('canvas'), columns=10;
    canvas.width=118+112*columns; canvas.height=96*labels.length;
    const c=canvas.getContext('2d');
    c.imageSmoothingEnabled=false; c.font='bold 15px sans-serif';
    for(const [j,label] of labels.entries()) {
        const row=[...sheets[label]], n=Math.min(columns,row.length);
        c.fillStyle=j%2?'#2b405b':'#223550'; c.fillRect(0,j*96,canvas.width,96);
        c.fillStyle='#ffd77c'; c.fillText(label.toUpperCase(),9,j*96+44);
        c.fillStyle='#d6e9ff'; c.fillText(row.length+' poses',9,j*96+66);
        c.fillStyle='#8096ae'; c.fillRect(118,j*96+88,112*n,1);
        for(let i=0;i<n;i++) {
            const image=new Image();
            image.src=row[Math.round(i*(row.length-1)/Math.max(n-1,1))];
            await image.decode();
            c.drawImage(image,118+i*112,j*96,112,96);
        }
    }
    return canvas.toDataURL().split(',')[1];
}
"""

# Allow timing and pixel snapping to vary, but catch a return to the old
# two-pose jumps, static shots, or three-frame flaps.
hero = {f"{form} {pose}": minimum for form in ("mini", "normal")
        for pose, minimum in (("run", 12), ("air", 8), ("land", 4))}
hero["fire cast"] = 4
enemies = {"walk": 8, "fly": 6, "hopper": 6, "bat": 6}
failures = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for mode in ("hd", "classic"):
        page = browser.new_page(viewport={"width": 854, "height": 480})
        errors = []
        page.on("pageerror", lambda error: errors.append(error.stack or str(error)))
        page.add_init_script(setup + """
            localStorage['piko.peak.v2']=JSON.stringify({
                stars:[],intro:true,sound:false,vibration:false,hd:%s
            });
        """ % ("true" if mode == "hd" else "false"))
        page.goto(game.as_uri())
        assert not errors, errors
        page.keyboard.press("Enter")
        page.evaluate("tick();tick()")
        assert page.evaluate("Detail.enabled") == (mode == "hd")
        result = page.evaluate(capture)
        counts = result["counts"]
        if result["gaps"]:
            gaps = result["gaps"]
            failures.append(f"{mode} disconnected parts on {len(gaps)} frames. First examples {gaps[:3]}")
        print(mode, counts)
        for group, minima in (("hero", hero), ("enemies", enemies)):
            image = page.evaluate(sheet, list(minima))
            (out / f"{group}-{mode}.png").write_bytes(base64.b64decode(image))
            for name, minimum in minima.items():
                if counts[name] < minimum:
                    failures.append(f"{mode} {name} rendered only {counts[name]} unique poses")
        page.close()
        failures.extend(errors)
    browser.close()
assert not failures, failures
print("HD and classic poses, joints, 120 Hz interpolation, landing, straight fire, pause and resume passed.")
