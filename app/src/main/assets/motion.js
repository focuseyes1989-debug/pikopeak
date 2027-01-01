// The renderer owns the in-between poses. The simulation always runs at 60 Hz
// and never sees interpolated coordinates, recoil, footwork or landing offsets.
const Motion=(()=>{
  'use strict';
  const {abs,min,max,floor}=Math;
  const clamp=v=>max(0,min(1,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const neutral=()=>({cycle:0,run:0,lean:0,air:0,vy:0,impact:0,trail:0,cast:1});

  class BodyTrack {
    constructor(){
      this.now=this.old=neutral();
      this.positions=new WeakMap();
      this.alpha=1;
    }
    store(actor){
      let pos=this.positions.get(actor);
      if(!pos){pos={};this.positions.set(actor,pos);}
      pos.x=actor.x;pos.y=actor.y;
    }
    before(g){
      this.player=g.p;
      this.ground=g.p.ground;
      this.vy=g.p.vy;
      this.face=g.p.face;
      this.store(g.p);
      if(this.ground&&this.ground.moving)this.store(this.ground);
    }
    advance(g,dt,won){
      const p=g.p;
      // A respawn, level restart or either end of a portal changes the anchor.
      if(this.player!==p){
        this.now=this.old=neutral();
        this.player=null;
        this.positions=new WeakMap();
        return false;
      }
      if(won){this.old=this.now=neutral();return false;}
      const prev=this.old=this.now,step=this.now={...prev};
      const on=!!p.ground,pace=p.vx*p.face/145,braking=pace<-.04;
      const running=on&&p.pose==='run'&&!braking;
      let dx=p.x-this.positions.get(p).x;
      // Only count steps relative to the platform, even on a moving lift.
      if(this.ground&&this.ground.moving)dx-=this.ground.x-this.positions.get(this.ground).x;
      if(running)step.cycle+=min(3,abs(dx))/(g.form==='mini'?31:38);
      if(on&&prev.run<.01&&!running)step.cycle=0;
      step.run=mix(prev.run,running?clamp(abs(pace)*1.45):0,running?.53:.36);
      step.lean=mix(prev.lean,braking?-.9:pace,braking?.8:.34);
      step.air=max(0,min(1,prev.air+(on?-13:16)*dt));
      step.vy=p.vy;
      // Let the tail and the free end of the scarf follow the spine a little later.
      step.trail=mix(prev.trail,Math.tanh(p.vy/205),.24);
      step.impact=max(0,prev.impact-dt*6.2);
      if(on&&!this.ground)step.impact=clamp((this.vy+35)/340);
      if(!on)step.impact=0;
      step.cast=min(1,prev.cast+dt/.195);
      if(this.face!==p.face)step.cast=1;
      if(g.firing>.12)step.cast=0;
      if(g.form!=='fire'||p.stun)step.cast=1;
      return running&&abs(p.vx)>75&&floor(prev.cycle*2)!==floor(step.cycle*2);
    }
    sample(g,amount,won){
      this.alpha=this.player!==g.p||won?1:clamp(amount);
      const k=this.alpha,a=this.old,b=this.now;
      const rig={
        cycle:mix(a.cycle,b.cycle,k),run:mix(a.run,b.run,k),lean:mix(a.lean,b.lean,k),
        air:mix(a.air,b.air,k),vy:mix(a.vy,b.vy,k),trail:mix(a.trail,b.trail,k),
        impact:mix(a.impact,b.impact,k),
        // A new shot extends the hand on the trigger tick, even between refreshes.
        cast:b.cast<a.cast?0:this.face!==g.p.face?b.cast:mix(a.cast,b.cast,k)
      };
      return {rig,p:this.at(g.p)};
    }
    at(actor){
      const prev=this.positions.get(actor);
      if(!prev||this.alpha===1||actor.dead||abs(prev.x-actor.x)>16||abs(prev.y-actor.y)>16)return actor;
      return {...actor,x:mix(prev.x,actor.x,this.alpha),y:mix(prev.y,actor.y,this.alpha)};
    }
  }
  // Camera and terrain share a clock. Each player has a separate pose history
  // so a respawn, footfall or firing animation can't affect the other player.
  class Track extends BodyTrack {
    before(g,camera){
      super.before(g);
      this.camera=camera;
      this.time=g.time;
      for(const b of g.level.enemies)if(!b.dead)this.store(b);
      for(const f of g.level.platforms)if(f.moving&&f!==this.ground)this.store(f);
      for(const s of g.shots)this.store(s);
      if(g.boss)this.store(g.boss);
      if(g.partner){
        if(!this.partner)this.partner=new BodyTrack();
        this.partner.before(g.partner);
      }
    }
    advance(g,dt){
      if(g.partner)this.partner.advance(g.partner,dt,g.won);
      return super.advance(g,dt,g.won);
    }
    sample(g,amount,camera){
      const view=super.sample(g,amount,g.won);
      const cut=this.player!==g.p||g.won;
      view.cam=cut?camera:mix(this.camera,camera,this.alpha);
      view.t=cut?g.time:mix(this.time,g.time,this.alpha);
      if(g.partner){
        // The first frame can be drawn before a single simulation step.
        if(!this.partner)this.partner=new BodyTrack();
        const partner=view.partner=this.partner.sample(g.partner,amount,g.won);
        partner.time=view.t;
        partner.form=g.partner.form;
        partner.powers=g.partner.powers;
        partner.firing=g.partner.firing;
      }
      return view;
    }
  }
  return {Track,neutral};
})();
