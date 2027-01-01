// The critters share contact rules but each world has its own pixel silhouettes.
// Everything is painted facing right on a 1-unit grid, relative to the feet.
const CritterArt=(()=>{
  'use strict';
  const {round,floor,sin,cos,abs,PI,min,max}=Math;
  const W=36,H=28,X=18,Y=26,cache=new Map();
  const colors={
    '#':'#20132f',n:'#322041',N:'#493965',w:'#fffef4',
    z:'#781e3e',r:'#cc2944',R:'#ff4833',o:'#ff8425',O:'#ffb32e',y:'#ffe052',Y:'#fff595',
    h:'#71305d',p:'#d63974',P:'#ff73a1',j:'#ffaeca',J:'#ffe2df',
    d:'#3f236d',v:'#7150bd',V:'#a471ff',l:'#dcabff',
    u:'#20386c',b:'#2570c0',B:'#3db4f0',i:'#9cdfff',I:'#d9faff',
    t:'#14617c',c:'#05bcc4',C:'#60ffef',e:'#a5fffe',
    g:'#155a48',G:'#129558',a:'#59cf66',A:'#a6f553',k:'#eeff94',
  };

  // An individual frame is kept once per pose, regardless of travel direction.
  function frame(world,flight,air,state,step){
    const key=(((world*2+Number(flight))*2+Number(air))*3+state)*16+step;
    let img=cache.get(key);
    if(img)return img;
    img=Art.canvas(W,H,c=>{
      function box(x,y,w,h,col){
        c.fillStyle=colors[col];c.fillRect(X+round(x),Y+round(y),w,h);
      }
      function dot(x,y,col){box(x,y,1,1,col);}
      function tile(x,y,rows,dir=1){
        for(let j=0;j<rows.length;j++){
          const row=rows[j];
          for(let i=0;i<row.length;i++)if(row[i]!=='.')dot(x+dir*i,y+j,row[i]);
        }
      }
      function line(x,y,u,v,col){
        const length=max(1,round(max(abs(x-u),abs(y-v))));
        for(let j=0;j<=length;j++)dot(x+(u-x)*j/length,y+(v-y)*j/length,col);
      }
      function oval(x,y,w,h,col){
        for(let j=-h;j<=h;j++){
          const r=round(w*Math.sqrt(1-j*j/((h+.24)*(h+.24))));
          box(x-r,y+j,2*r+1,1,col);
        }
      }
      function ball(x,y,w,h,rim,fill,light){
        oval(x,y,w,h,'#');
        oval(x,y,w-1,h-1,rim);
        oval(x,y-1,w-1,h-2,fill);
        if(light)oval(x-1,y-2,w-3,max(0,h-4),light);
      }
      const a=step*PI/8,s=sin(a),q=cos(a),wiggle=round(1.5*s);
      const warn=state===1,attack=state===2,busy=warn||attack;
      const stride=flight?0:round(2*s);
      const lift=air||flight?1:round(abs(s)*1.25);
      const bob=warn?1:flight?round(s):air?round(q)-1:-lift;
      function foot(x,near,fill='O'){
        const dir=near?1:-1;
        const y=-3-(flight?1:air?1+round(q*dir):max(0,dir*round(q)));
        const u=x+dir*stride;
        line(x,-5,u,y,'#');
        tile(u-2,y,['.###.','#'+(near?'y'+fill+fill:'o'+fill+'o')+'#','.###.']);
      }
      function eyes(x,y,col='w'){
        for(let i=0;i<2;i++){
          const u=x+i*5;
          box(u,y,4,4,'#');
          box(u,y+1,1,2,busy?'Y':col);
          dot(u+1,y+3,busy?'O':col);
          dot(u+2,y+1,'w');
          if(busy){
            box(u+1,y+2,2,1,warn?'O':'R');
            line(u,y-1+i,u+3,y-i,'#');
          }
        }
      }
      // Flier forms have articulated translucent-looking ivory vanes. The
      // narrow edge-on pose sits between the two broad faces of the wing.
      function wing(x,y,dir,phase){
        const u=x+dir*(8+round(abs(q))),v=y+round(6*phase);
        for(let i=0;i<8;i++){
          const k=i/7,xx=round(x+(u-x)*k),yy=round(y+(v-y)*k);
          const r=i>0&&i<7?2:1;
          box(xx-1,yy-r,3,2*r+1,'#');
        }
        for(let i=1;i<7;i++){
          const k=i/7,xx=round(x+(u-x)*k),yy=round(y+(v-y)*k);
          box(xx-1,yy-1,3,2,'I');dot(xx,yy+1,'i');
        }
        line(x,y,u,v,'w');
      }
      if(flight){
        wing(3,-10+bob,1,sin(a-.42));
        wing(-4,-10+bob,-1,s);
      }

      function lantern(){
        const y=-9+bob;
        foot(-4,false);
        foot(3,true);
        // Twin feelers and brass cap above the ribbed paper shell.
        for(const side of [-1,1]){
          const u=side*(4+round(q)),v=y-8+round(side*s);
          line(side*2,y-4,u,v,'#');
          tile(u-1,v-1,['.#.','#y#','.#.']);
        }
        ball(-1,y,8,6,'z','r','R');
        tile(-5,y-6,['.#######.','#yOOOoOr#','.#######.']);
        for(let i=-3;i<=3;i+=3){
          line(-7,y+i,4,y+i,'z');
          dot(-6,y+i,'o');
        }
        tile(-5,y-3,['.y.','ywy','.y.']);
        tile(-4,y+4,['#OOOOO#','.#####.']);
        oval(3,y+1,5,4,'#');oval(3,y+1,4,3,'O');
        box(0,y-1,7,4,busy?'w':'Y');eyes(-1,y-1);
        dot(3,y+3,'z');
      }

      function scorpion(){
        const y=-7+bob;
        const curl=warn?-2:attack?2:wiggle;
        const tip=-6+round(q);
        // Jointed tail bends towards the head before the rush.
        const joints=[[-5,y+1],[-8,y],[-9,y-3],[-9,y-6+curl],[-7,y-8+curl],[tip+2,y-8+curl]];
        for(const [x,v] of joints)oval(x,v,2,2,'#');
        for(const [x,v] of joints){
          oval(x,v,1,1,'o');dot(x,v-1,'y');
        }
        tile(tip+1,y-10+curl,['.###.','#roR#','##rR#','..#r#','...##']);
        foot(-3,false);foot(2,true);
        ball(0,y,7,5,'z','o','O');eyes(-3,y-2);
        tile(-1,y+2,['#w#w#','.###.']);
        for(const side of [-1,1]){
          const x=side<0?-8:7;
          const v=y+(attack?1:round(1.5*side*q));
          line(side*4,y+2,x,v+2,'#');
          tile(x-2,v-2,['.#..#.','#y##o#','#OooR#','#orRr#','.###..']);
        }
      }

      function serpent(){
        const y=-10+bob;
        const dx=attack?2:round(q);
        // A curling coil and a little two-leaf crown.
        tile(-9,y+3+wiggle,['##.','#A#','#aG#','.#G##','..###']);
        ball(-1,air?-5:-4,7,3,'g','G','a');
        line(-4,-4,1,-4,'A');
        for(let i=0;i<3;i++)dot(-3+i*2,-3,'a');
        oval(dx-1,y+4,4,4,'#');
        oval(dx-1,y+4,3,3,'G');
        box(dx,y+3,3,4,'A');
        box(dx,y+5,3,1,'a');
        tile(dx-5,y-8+round(s),['##......##','#Aa#..#AG#','#akA##AA#','.##GGG##','...#G#..']);
        ball(dx,y,7,5,'g','a','A');
        tile(dx-5,y-3,['.k.','kwk','.k.']);
        eyes(dx-3,y-2);
        tile(dx-1,y+2,['kkkAk.','.#w#w#']);
        if(attack)tile(dx+3,y+3,['.##.','#pP#','.##.']);
      }

      function puffer(){
        const r=busy?8:7;
        const y=-r-1+(flight?round(q):air?-1:0);
        tile(-r-4,y-3+wiggle,['##..','#B##','#cCt','#CBb','#B##','##..']);
        const spikes=busy?3:2;
        for(let i=-4;i<=4;i++){
          const angle=PI*i/5;
          if(!i)continue;
          const dx=cos(angle),dy=sin(angle);
          const x=round(dx*(r+spikes)),v=round(dy*(r+spikes));
          if(v>0&&dy>.8)continue;
          for(let j=-1;j<=1;j++)
            line(dx*(r-2)-j*dy,y+dy*(r-2)+j*dx,x,y+v,'#');
          line(dx*r,y+dy*r,x-dx,y+v-dy,'O');
        }
        ball(0,y,r,r,'t','c','C');
        oval(1,y+1,r-2,r-2,'o');oval(1,y,r-2,r-3,'y');
        oval(1,y+2,r-3,2,'Y');
        tile(-r+1,y-4,['.I.','Iwt','.t.']);
        eyes(-3,y-2);tile(4,y+1,['.###','#RPR#','.###']);
        tile(-r,y+1+round(q),['.###','#iCB#','.#bt#','..##']);
        if(busy)dot(6,y+2,'#');
      }

      function penguin(){
        const slide=attack&&!air&&!flight;
        if(slide){
          tile(-10,-6+round(s),['.###','#Ooo#','.###']);
          ball(-2,-5,8,4,'u','b','B');oval(-1,-4,6,2,'I');
          tile(-8,-6,['.####','#iBb##','.#bbu#','..####']);
        }else{
          foot(-3,false);foot(2,true);
          ball(-1,-7+bob,6,5,'u','b','B');
          oval(1,-6+bob,4,3,'w');box(0,-4+bob,2,1,'I');
          for(const side of [-1,1]){
            const u=side*6-1,v=-5+bob+round(side*q);
            if(air||flight)tile(u,-8+bob+round(side*2*s),['.###','#Bbi#','.###'],side);
            else tile(u-1,v-3,['.#.','#b#','#B#','#u#','.#.']);
          }
        }
        const x=slide?4:0,y=slide?-7:-11+bob;
        tile(x-4,y-7,['.##.#','#iB#B#','.####']);
        ball(x,y,6,5,'u','b','B');
        oval(x+1,y+1,5,3,'w');
        eyes(x-3,y-1);
        tile(x-1,y+1,['.###','#yOo#','.##.']);
      }

      function ghost(){
        const y=-10+(air?-1:round(s));
        for(let i=-1;i<=1;i++){
          const u=i*4+round(cos(a+i));
          tile(u-2,min(-5,y+4+round(sin(a+i))),['#vvv#','#dVv#','.#v#','.#C#','..#']);
        }
        oval(0,y,7,6,'#');oval(0,y,6,5,'v');oval(0,y-2,5,3,'V');
        tile(-4,y-7,['..##..##','#lVV##v#','.#Vvvv#.']);
        oval(1,y+1,5,3,'d');
        for(const i of [-2,3]){
          tile(i,y,[busy?'YY':'CC',busy?'Yw':'ew','CC']);
        }
        tile(-1,y-5,['..C.','.ew.','CCCe','..C.','.C..']);
        for(const side of [-1,1]){
          const v=y+2+round(2*q*side);
          oval(side*7,v,2,2,'#');oval(side*7,v,1,1,'C');dot(side*7,v,'w');
          if(busy)tile(side*8,v-5,['..e','.C.','CCC','.e.','C..'],side);
        }
      }

      function salamander(){
        const y=-8+bob;
        const v=y+wiggle;
        tile(-11,v-5,['...R.','.R.RR','ROOoR','RYyOo','ROyOR','.oRo.']);
        line(-9,v,-5,y+3,'#');line(-9,v+1,-5,y+4,'#');
        oval(-3,y+2,5,3,'#');oval(-3,y+2,4,2,'N');
        tile(-6,y,['oR..','RoOo','..RR']);
        foot(-4,false,'R');foot(4,true,'R');
        tile(-3,y-7,['.#..##..#','#O##yO##O#','#roRRroRr#']);
        ball(2,y,7,5,'n','N','n');
        tile(-3,y-3,['Ro.','oOR','..o']);
        eyes(0,y-2,'y');
        tile(1,y+2,['##ooooo#','.#wz#w#','..####']);
        if(busy)box(4,y+3,3,1,'Y');
      }

      function rabbit(){
        const y=-9+bob;
        const lean=attack||air?3:warn?2:round(s);
        for(const side of [-1,1]){
          const x=2*side;
          for(let j=0;j<7;j++){
            const u=x+round(j*(side-lean)*.28);
            const v=y-3-j+(warn?2:0);
            box(u-2,v,5,1,'#');box(u-1,v,3,1,'J');dot(u,v,'P');
            if(j===6){box(u-1,v,3,1,'J');box(u-1,v-1,3,1,'#');}
          }
        }
        oval(-6,y+4,3,3,'#');oval(-6,y+4,2,2,'w');
        oval(-1,y+4,5,4,'#');oval(-1,y+4,4,3,'P');
        foot(-3,false,'j');foot(3,true,'J');
        ball(0,y,7,5,'p','j','J');oval(1,y+1,5,3,'w');
        eyes(-3,y-2);
        tile(0,y+1,['.p.','#.#']);
        tile(-8,y-6+round(s),['..##..','.#PR#.','#RPjP#','#PyOP#','.#pR#.','..##..']);
        box(-2,y+4,5,1,'p');dot(1,y+4,'Y');
      }

      [null,lantern,scorpion,serpent,puffer,penguin,ghost,salamander,rabbit][world]();
    });
    cache.set(key,img);
    return img;
  }
  function enemy(ctx,b,cam,t){
    const age=b.dead?max(0,t-b.when):0;
    if(age>=.3)return;
    const flight=!!b.fly,air=!flight&&b.y<b.base-.5;
    const state=b.warn>0?1:b.action>0?2:0;
    const time=b.dead?b.when:t;
    const clock=flight?time*48:air||state?time*34:b.x*b.dir;
    const step=floor(clock)&15;
    const img=frame(b.world,flight,air,state,step);
    if(air&&!b.dead){
      const w=max(2,round(8-(b.base-b.y)*.1));
      ctx.fillStyle='#22163b63';
      ctx.fillRect(round(b.x-cam)-w,b.base-1,w*2,2);
    }
    const y=b.dead?min(flight?Infinity:b.base,b.y+age*age*150):b.y;
    ctx.save();
    ctx.translate(Detail.snap(b.x-cam),Detail.snap(y));
    const squash=b.dead?.67+.12*sin(age*38):0;
    if(b.dead)ctx.globalAlpha*=min(1,(.3-age)*9);
    ctx.scale(b.dir*(1+squash*.2),1-squash);
    Detail.draw(ctx,img,-X,-Y);
    ctx.restore();
  }
  return {enemy};
})();
