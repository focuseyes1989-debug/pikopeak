"""Exercise the optional WebGL stage, 2D fallback and all 42 level renderers."""
import base64
import json
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
game = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / "app/src/main/assets/index.html"
out = root / "build/checks/stage"
out.mkdir(parents=True, exist_ok=True)

setup = """
let callback, n = 0;
window.requestAnimationFrame = fn => { callback = fn; };
window.ticks = count => {for(let i=0;i<count;i++) callback(++n*16.66668);};
const key = 'piko.peak.v2';
localStorage[key] ??= JSON.stringify({stars:[2],wallet:123,sound:false,vibration:false,intro:true});
window.saved = () => JSON.parse(localStorage[key]);
window.addEventListener('load', () => {
    const step = PikoSim.Game.prototype.step;
    PikoSim.Game.prototype.step = function(...args) {
        window.playing = this;
        return step.apply(this,args);
    };
    window.flat = window.paints = window.bosses = 0;
    const hero = Sprites.hero, boss = FoeModel.boss;
    Sprites.hero = (...args) => {flat++; return hero(...args);};
    FoeModel.boss = (...args) => {bosses++; return boss(...args);};

    // Observe the real instanced draw calls and framebuffer before presentation.
    const R = StageGL.Renderer.prototype, {pop,flush,paint} = R;
    R.pop = function() {
        if(this.level<1) throw Error('Transform stack underflow');
        pop.call(this);
    };
    R.flush = function() {
        for(const batch of this.batches.values()){
            if(batch.used%16 || !batch.data.subarray(0,batch.used).every(Number.isFinite))
                throw Error('Invalid instance data');
        }
        flush.call(this);
    };
    R.paint = function(...args) {
        if(this.level!==0) throw Error('Unbalanced transform stack');
        paint.apply(this,args);
        const gl = this.gl, w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
        const rgba = new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
        const error = gl.getError();
        if(error!==gl.NO_ERROR || !this.ready()) throw Error('WebGL error '+error);
        let covered=0;
        for(let i=3;i<rgba.length;i+=4) if(rgba[i]) covered++;
        if(covered<w*h*.01 || covered===w*h) throw Error('Empty or opaque stage');
        paints++;
    };
    ticks(1);
});
"""
no_webgl = """
const get = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function(kind,...args) {
    return kind==='webgl2' ? null : get.call(this,kind,...args);
};
localStorage[key]=JSON.stringify({...saved(),threeD:true});
"""

scenes = """
() => {
    const captures={}, before=paints, guards=bosses, w=427;
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
    const wardrobe=['classic','rose','pirate','ninja','prince'];
    // One view per level plus the heart vault. Frame the boss chapters at
    // their arena and sample gates, enemies and secret bricks elsewhere.
    for(let i=0;i<=42;i++) {
        const vault=i===42;
        const g=new PikoSim.Game(vault?10:i);
        if(vault) g.enterVault();
        const L=g.level, boss=g.boss;
        const label=({0:'hills',4:'golem',15:'aurora',17:'dragon',21:'mantis',25:'crab',
                      29:'owl',33:'jelly',37:'beetle',41:'fox',42:'vault'})[i];
        const data={...saved(),pip:i%2===1,skin:wardrobe[i%5]};
        g.form=['mini','normal','fire'][i%3];
        const cam=boss?L.goal-350:L.portal && i%3===0?L.portal.x-240:0;
        if(cam) {
            const x=cam+102;
            const floor=L.platforms.filter(f=>f.solid).map(f=>{
                const place=Math.max(f.x+20,Math.min(x,f.x+f.w-20));
                return {ground:f,y:f.y,x:place};
            }).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
            Object.assign(g.p,floor);
        }
        g.time=.32+i*.07;
        g.advanceTerrain(1/60);
        if(boss){boss.active=true;boss.windup=i%2?.4:0;}
        Detail.configure(!!label,2);
        const s=Detail.scale;
        canvas.width=w*s; canvas.height=240*s;
        ctx.setTransform(s,0,0,s,0,0);
        UI.begin(ctx,new Set());
        if(label) {
            if(vault) Lanterns.vault(ctx,cam,w,g.time);
            else Art.scene(L.theme??L.index,w,false)(ctx,cam,g.time);
        }
        const motion=new Motion.Track(), state=JSON.stringify(g);
        try {
            Stage.play(ctx,w,cam,motion.sample(g,1,cam),g,data,motion);
        } catch(e) {throw Error('Stage '+i+': '+e.stack);}
        if(JSON.stringify(g)!==state) throw Error('Renderer changed simulation '+i);
        if(label) captures[label]=canvas.toDataURL().split(',')[1];
    }
    if(paints-before!==43 || bosses-guards!==10) throw Error('Missing stage or boss');
    return captures;
}
"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    errors = []

    def launch(unsupported=False):
        page = browser.new_page(viewport={"width": 854, "height": 480}, has_touch=True)
        page.on("pageerror", lambda e: errors.append(e.stack or str(e)))
        page.add_init_script(setup + (no_webgl if unsupported else ""))
        page.goto(game.as_uri())
        assert not errors, errors
        return page

    def tap(name):
        pos = page.evaluate("name=>UI.targets().find(x=>x.id===name)", name)
        assert pos, (name, page.evaluate("UI.targets()"))
        page.touchscreen.tap(pos["x"]*2, pos["y"]*2)
        page.evaluate("ticks(1)")

    def trial(switch=False):
        page.keyboard.press("Enter")
        page.evaluate("ticks(2)")
        page.keyboard.down("ArrowRight")
        page.evaluate("ticks(5)")
        page.keyboard.down("Space")
        page.evaluate("ticks(3)")
        page.keyboard.up("Space")
        page.keyboard.up("ArrowRight")
        assert page.evaluate("playing.p.x>94 && playing.p.vy<0")
        if switch:
            page.screenshot(path=out/"jump.png")
        page.keyboard.press("KeyP")
        page.evaluate("ticks(1)")
        frozen = page.evaluate("JSON.stringify(playing)")
        if switch:
            tap("settings")
            for enabled in (False, True):
                frames = page.evaluate("paints")
                tap("threeD")
                assert page.evaluate("saved().threeD") is enabled
                assert (page.evaluate("paints") > frames) is enabled
                assert page.evaluate("JSON.stringify(playing)") == frozen
            tap("done")
        tap("resume")
        page.evaluate("ticks(5)")
        assert page.evaluate("t=>playing.time>JSON.parse(t).time", frozen)
        return frozen, page.evaluate("JSON.stringify(playing)")

    page = launch()
    assert page.evaluate("!saved().threeD && paints===0")
    reference = trial()
    page.reload()
    original = page.evaluate("saved()")
    tap("settings")
    tap("threeD")
    assert page.evaluate("saved()") == dict(original, threeD=True)
    page.screenshot(path=out/"settings.png")
    tap("done")
    assert page.evaluate("Stage.ready() && paints>0")
    page.reload()
    assert page.evaluate("saved().threeD && paints>0")
    page.screenshot(path=out/"title.png")
    assert trial(switch=True) == reference
    assert page.evaluate("saved()") == dict(original, threeD=True)
    for label, data in page.evaluate(scenes).items():
        (out/f"{label}.png").write_bytes(base64.b64decode(data))
    # Follow all input traces and sample the WebGL output as the play lane
    # scrolls. The separate browser suite checks each individual touch.
    traces = []
    for route in ('playtest', 'trails_routes'):
        traces.extend(json.loads(subprocess.check_output(['node', root/'tools'/f'{route}.js','--json'])))
    assert len(traces)==42
    frames = page.evaluate("""routes=>{
        const canvas=document.createElement('canvas'), w=360;
        canvas.width=w;canvas.height=240;
        const ctx=canvas.getContext('2d'), data={...saved(),skin:'prince',pip:true};
        Detail.configure(false,1);
        const start=paints;
        UI.begin(ctx,new Set());
        for(const [id,segments] of routes.entries()){
            const g=new PikoSim.Game(id), track=new Motion.Track();
            let jump=false, cam=0, i=0;
            for(const part of segments)for(let j=0;j<part.frames;j++){
                track.before(g,cam);
                g.step(1/60,{axis:part.axis,jump:part.jump,press:part.jump&&!jump});
                track.advance(g,1/60);
                cam=Math.max(0,Math.min(g.level.goal-w*.62,g.p.x-w*.35));
                jump=part.jump;
                if(i++%145===0||g.won||g.boss?.active&&i%55===0){
                    const view=track.sample(g,.5,cam);
                    Stage.play(ctx,w,view.cam,view,g,data,track);
                }
            }
            if(!g.won||g.stars!==3||g.deaths)throw Error('Failed route '+id);
        }
        return paints-start;
    }""",traces)
    print(frames, "3D samples along 42 completed routes")
    # At a fixed camera and time the two intact bricks must be pixel-identical.
    # Removing the same tile must change the picture, guarding against empty crops.
    page.evaluate("""() => {
        const w=427,canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
        for(const mode of ['classic','hd','3d']){
            Detail.configure(mode==='hd',2);
            const s=Detail.scale;
            canvas.width=w*s;canvas.height=240*s;
            ctx.setTransform(s,0,0,s,0,0);
            for(let i=0;i<=42;i++){
                const g=new PikoSim.Game(i===42?10:i);
                if(i===42)g.enterVault();
                const b=g.level.blocks.find(b=>b.kind==='secret');
                const cam=b.x-202,track=new Motion.Track();
                g.time=.27+i*.031;
                function pixels(kind,broken=false){
                    Object.assign(b,{kind,broken});
                    ctx.clearRect(0,0,w,240);
                    UI.begin(ctx,new Set());
                    if(mode==='3d') Stage.play(ctx,w,cam,track.sample(g,1,cam),g,saved(),track);
                    else Lanterns.draw(ctx,g,cam,w);
                    return ctx.getImageData(197*s,(b.y-5)*s,30*s,30*s).data;
                }
                const hidden=pixels('secret'),plain=pixels('crack'),empty=pixels('crack',true);
                if(hidden.some((c,k)=>c!==plain[k]) || !hidden.some((c,k)=>c!==empty[k]))
                    throw Error('Disguise failed in '+mode+' on stage '+i);
            }
        }
    }""")
    print("Identical intact bricks in classic, HD and 3D on every stage and in the vault")
    page.reload()
    tap('shop')
    page.screenshot(path=out/'outfits.png')
    tap('close')
    for width in (320,491,560):
        page.evaluate("""w=>{
            const c=document.getElementById('game'),ctx=c.getContext('2d');
            c.width=w*2;c.height=480;ctx.setTransform(2,0,0,2,0,0);
            for(const t of [1,3.13,4.36]){
                UI.begin(ctx,new Set());
                Menus.ending(ctx,w,t,{...saved(),skin:'prince'});
            }
        }""",width)
        if width==491:
            shot=page.evaluate("document.getElementById('game').toDataURL().split(',')[1]")
            (out/'reunion.png').write_bytes(base64.b64decode(shot))
    page.close()

    page = launch(unsupported=True)
    assert page.evaluate("Stage.unavailable() && paints===0")
    # A 3D preference imported from a capable device must also fall back
    # while playing, even before the player visits Settings.
    assert trial() == reference
    assert page.evaluate("paints===0 && flat>10")
    page.reload()
    tap("settings")
    tap("threeD")
    tap("threeD")
    assert page.evaluate("!saved().threeD")
    tap("done")
    assert trial() == reference
    assert page.evaluate("paints===0 && flat>10")
    browser.close()
    assert not errors, errors
    print("42 stages, 10 bosses, vault, WebGL output, settings, pause, physics and 2D fallback passed.")
