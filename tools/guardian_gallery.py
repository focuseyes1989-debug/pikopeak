"""Export a gallery from both live renderers in the offline Android bundle."""
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as lib:
    browser = lib.chromium.launch()
    page = browser.new_page()
    page.add_init_script("window.requestAnimationFrame=()=>0")
    page.goto((root / "dist/PikoPeak.html").as_uri())
    gallery = """creeps => {
        const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),w=592,h=330;
        Detail.configure(true,3);
        canvas.width=w*3;canvas.height=h*3;
        ctx.scale(3,3);
        UI.begin(ctx,new Set());
        const {box,rect,text}=UI;
        const renderer=new StageGL.Renderer(), names=new Set();
        const theme=['#ffce81','#ff9768','#80ffc2','#ffdd68','#a4edff','#bdbcff','#ff996d','#ffb5df'];
        const sky=ctx.createLinearGradient(0,0,w,h);
        sky.addColorStop(0,'#101b3b');sky.addColorStop(.5,'#252759');sky.addColorStop(1,'#371e45');
        ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
        for(let i=0;i<220;i++)rect(i*117%w,i*191%h,1,1,i%4?'#57538f':'#c1839d');
        text(creeps?'WORLD CREEPS':'LANTERN TRAILS',w/2,22,3,'#ffda5d','#9c3e40',1);
        text('PIKO PEAK',53,22,1,'#ffdda6');
        text('2.10.0',w-35,22,1,'#ffdda6');
        for(const side of [-1,1])Art.symbol(ctx,'star',w/2+side*143,22,0,.94);
        for(let i=0;i<8;i++){
            const g=new PikoSim.Game(13+4*i);
            const b=creeps?g.level.enemies.find(e=>e.kind==='walk'):g.boss;
            const name=creeps?Critters.names[b.world]:Combat.bossName(b);
            const x=12+i%4*144,y=46+Math.floor(i/4)*140,t=creeps&&i===3?1.32:.49+i*.756;
            const c=theme[i];
            names.add(name);
            box(x-2,y-2,140,136,'#0c1331',5);
            box(x,y,136,131,c,5);
            box(x+1,y+1,134,129,'#191b3b',4);
            ctx.save();
            ctx.beginPath();ctx.rect(x+3,y+3,130,88);ctx.clip();
            ctx.translate(x+3,y+3);
            ctx.save();ctx.translate(-130,-56);
            Art.scene(g.level.theme,390,false)(ctx,g.level.goal-375,t);ctx.restore();
            const shade=ctx.createLinearGradient(0,0,0,88);
            shade.addColorStop(0,'#0d174050');shade.addColorStop(.54,'#10204311');shade.addColorStop(1,'#09122caa');
            ctx.fillStyle=shade;ctx.fillRect(0,0,130,88);
            function shadow(x,y,a){
              ctx.beginPath();ctx.ellipse(x,y,a,3.8,0,0,2*Math.PI);
              ctx.fillStyle='#12132ca1';ctx.fill();
            }
            const cx=creeps?43:i===1?53:43, px=creeps?106:i===1?101:105;
            const size=creeps?[3.3,2.95,3.4,3.4,3.15,3.15,3.09,3.1][i]:i===1?1.24:i===0||i===7?1.3:1.42;
            shadow(cx,80,27);shadow(px,80,15);
            renderer.begin(140,4);
            renderer.push(cx+5,151,0,0,0,0,size,size,size);
            if(creeps)CritterModel.enemy(renderer,{...b,dir:1,x:0,y:0,base:0},0,t);
            else FoeModel.boss(renderer,{...b,dir:1,x:0,y:0},0,t);
            renderer.pop();
            ctx.save();ctx.translate(-5,-72);renderer.paint(ctx,140);ctx.restore();
            const scale=creeps?5/3:i===1?.65:i===7?.71:.77;
            if(creeps)ctx.imageSmoothingEnabled=false;
            ctx.save();ctx.translate(px,79);ctx.scale(scale,scale);ctx.translate(0,-184);
            if(creeps)CritterArt.enemy(ctx,{...b,dir:-1,x:0,y:184,base:184},0,t);
            else Combat.boss(ctx,{...b,dir:-1,x:0},0,t);
            ctx.restore();
            ctx.restore();
            const tag=creeps?'WORLD '+(i+1):(i+1)+'-4',half=3*tag.length+5;
            box(x+5,y+5,half*2,13,'#17182e');text(tag,x+5+half,y+11,1,c);
            text(name,x+68,y+102,1.4,c);
            const tricks=['BOUNCE','DASH','LEAF SHOT','BUBBLE','BELLY SLIDE','LIGHTNING','FIREBALL','DOUBLE HOP'];
            text(creeps?tricks[i]:Guardians.cycles[b.kind].join(' ').toUpperCase(),x+68,y+119,1,'#f2eeff');
        }
        if(names.size!==8 || !renderer.ready() || renderer.gl.getError()) throw Error('Bad gallery');
        return canvas.toDataURL().split(',')[1];
    }"""
    for group in ["Bosses", "Creeps"]:
        png = page.evaluate(gallery, group == "Creeps")
        (root / f"dist/World-{group}.png").write_bytes(base64.b64decode(png))
    browser.close()
