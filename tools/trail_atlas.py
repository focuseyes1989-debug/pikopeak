"""Render original map panoramas with the shipped engine and artwork, entirely offline."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page()
    page.goto((dist / 'PikoPeak.html').as_uri())
    maps = page.evaluate("""() => Array.from({length:Progress.trailCount},(_,slot)=>{
      const index=Progress.count+slot,g=new PikoSim.Game(index),L=g.level;
      const width=L.goal+105,t=.08,theme=L.theme;
      // Keep stop locations in game units, with two samples per axis for the artwork.
      const canvas=Art.canvas(width*2,480,ctx=>{
        ctx.scale(2,2);
        if(index===11)Lanterns.vault(ctx,0,width,t);
        else Art.scene(theme,width,false)(ctx,0,t);
        Art.weather(ctx,width,0,t,L.world);
        ctx.drawImage(Art.terrain(L,105,false),0,0);
        for(const f of L.platforms)if(f.moving)Art.moving(ctx,f,0,theme);
        Lanterns.draw(ctx,g,0,width);
        Art.checkpoint(ctx,L.checkpoint,false,t);
        for(const s of L.springs)Art.spring(ctx,s.x,s.y,0);
        for(const {kind,x,y} of L.items){
          if(kind==='grow'||Progress.powerIds.includes(kind))Powers.pickup(ctx,kind,x,y,t);
          else Art.symbol(ctx,kind,x,y,t,kind==='coin'?1:1.25);
        }
        for(const e of L.enemies){
          if(e.world)CritterArt.enemy(ctx,e,0,t);
          else if(e.kind==='hopper'||e.kind==='bat')Combat.enemy(ctx,e,0,t);
          else Sprites.bug(ctx,e.x,e.y,e.dir,e.fly?'fly':'walk',t,e);
        }
        if(g.boss)Combat.boss(ctx,g.boss,0,t);
        Sprites.hero(ctx,g.p.x,g.p.y,1,'idle',t,'classic',g.form);
      });
      const stars=L.items.filter(s=>s.kind==='star').map(s=>s.x).sort((a,b)=>a-b);
      const stops=[['Start',94],['Gate',L.portal.x],['Flag',L.checkpoint],...stars.map((x,i)=>['★ '+(i+1),x])];
      if(g.boss)stops.push(['Boss',g.boss.x]);
      stops.push(['Finish',L.goal]);
      return {world:Progress.worlds[L.world-1],code:Progress.stageCode(index),name:L.name,width,stops:stops.sort((a,b)=>a[1]-b),image:canvas.toDataURL()};
    })""")
    assert len(maps)==32 and all(len(m['image'])>4000 for m in maps)
    assert len({m['image'] for m in maps})==32
    assert [m['code'] for m in maps]==[str(i) for i in range(11,43)]
    template = (root / 'tools/atlas.html').read_text(encoding='utf-8')
    output = dist / 'LanternTrails.html'
    output.write_text(template.replace('/*STAGES*/[]',json.dumps(maps)),encoding='utf-8')
    page.goto(output.as_uri())
    for width,height in [(1280,750),(885,405),(390,820)]:
        page.set_viewport_size(dict(width=width,height=height))
        for i,stage in enumerate(maps):
            if i%4==0:
                page.locator('#worlds button').nth(i//4).click()
            page.locator('#tabs button').nth(i%4).click()
            page.wait_for_function("width=>document.querySelector('#land').naturalWidth===width*2",arg=stage['width'])
            assert stage['name'] in page.locator('#heading').inner_text()
            page.locator('#places button').last.click()
            assert page.evaluate("port.scrollLeft+port.clientWidth>=port.scrollWidth-3")
            assert page.evaluate("document.body.scrollWidth<=innerWidth")
        page.locator('#tabs button').nth(2).click()
        page.get_by_text('Start',exact=True).click()
        page.screenshot(path=root / f'build/checks/screens/atlas{width}.png', full_page=True)
    browser.close()
    print("Checked every panorama and end point at 3 screen sizes in",output)
