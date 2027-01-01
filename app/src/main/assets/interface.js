// Higher-resolution lettering and arcade controls share the original six-unit type grid.
const InterfaceArt=(()=>{
  'use strict';
  const ink='#10213e';
  const strokes={
    A:'M0 6V2L2 0L4 2V6M0 3.6H4',B:'M0 0H3L4 1V2L3 3H0V0M3 3L4 4V5L3 6H0V3',
    C:'M4 .6L3.4 0H1L0 1V5L1 6H3.4L4 5.4',D:'M0 0H2.5L4 1.5V4.5L2.5 6H0Z',
    E:'M4 0H0V6H4M0 3H3',F:'M4 0H0V6M0 3H3',G:'M4 .6L3.4 0H1L0 1V5L1 6H4V3.3H2.4',
    H:'M0 0V6M4 0V6M0 3H4',I:'M.4 0H3.6M2 0V6M.4 6H3.6',
    J:'M1.5 0H4V4.8L2.8 6H1L0 5V4',K:'M0 0V6M4 0L.5 3.5M1.7 2.4L4 6',
    L:'M0 0V6H4',M:'M0 6V0L2 2.8L4 0V6',N:'M0 6V0L4 6V0',
    O:'M1 0H3L4 1V5L3 6H1L0 5V1Z',P:'M0 6V0H3L4 1V2.4L3 3.4H0',
    Q:'M1 0H3L4 1V4.8L2.8 6H1L0 5V1ZM2.5 4.5L4 6',
    R:'M0 6V0H3L4 1V2.2L3 3.2H0M2 3.2L4 6',S:'M4 .55L3.4 0H1L0 1V2L1 3H3L4 4V5L3 6H.6L0 5.45',
    T:'M0 0H4M2 0V6',U:'M0 0V5L1 6H3L4 5V0',V:'M0 0V3L2 6L4 3V0',
    W:'M0 0V6L2 3.5L4 6V0',X:'M0 0L4 6M0 6L4 0',Y:'M0 0L2 3L4 0M2 3V6',Z:'M0 0H4L0 6H4',
    a:'M.5 2H3L4 3V6H1L0 5V4.5L1 3.8H4',e:'M0 4H4V3L3 2H1L0 3V5L1 6H3.5',
    l:'M1 0H2V5L3 6H3.5',o:'M1 2H3L4 3V5L3 6H1L0 5V3Z',
    u:'M0 2V5L1 6H4V2',v:'M0 2L2 6L4 2',y:'M0 2V5L1 6H4M4 2V7L3 8H.7',
    0:'M1 0H3L4 1V5L3 6H1L0 5V1ZM2 2.85V3.15',
    1:'M.6 1.2L2.3 0V6M.5 6H4',2:'M0 .9L1 0H3L4 1V2L0 5V6H4',
    3:'M0 0H3L4 1V2L3 3H1.7M3 3L4 4V5L3 6H0',4:'M3 6V0L0 3V4H4',
    5:'M4 0H0V2.8H3L4 3.8V5L3 6H0',6:'M3.6 0H1.5L0 1.5V5L1 6H3L4 5V4L3 3H0',
    7:'M0 0H4V1L1.3 6',8:'M1 3L0 2V1L1 0H3L4 1V2L3 3H1L0 4V5L1 6H3L4 5V4L3 3',
    9:'M.4 6H2.5L4 4.5V1L3 0H1L0 1V2L1 3H4',
    '/':'M0 6L4 0','-':'M.5 3H3.5','+':'M0 3H4M2 1V5','!':'M2 0V3.6M2 5.9V6',
    '?':'M0 1L1 0H3L4 1V2L2 3.5V4M2 5.9V6','.':'M2 5.9V6'
  };
  const glyphs={};
  function label(str,col,size,shade,bold){
    const scale=Detail.scale;
    const width=str.length*6*size, height=((str.includes('y')?9:7)+(shade?1:0))*size;
    return Art.canvas(width*scale,height*scale,c=>{
      c.scale(scale*size,scale*size);
      c.lineWidth=(size===1?1.22:1.38)+bold*.16;
      c.lineCap='square';c.lineJoin='bevel';
      for(let pass=shade?1:0;pass>=0;pass--){
        c.save();c.translate(.95,.7+pass*.86);c.strokeStyle=pass?shade:col;
        for(const ch of str){
          if(strokes[ch]){
            if(!glyphs[ch])glyphs[ch]=new Path2D(strokes[ch]);
            c.stroke(glyphs[ch]);
          }
          c.translate(6,0);
        }
        c.restore();
      }
    });
  }

  function bevel(c,x,y,w,h,r,color){
    c.beginPath();
    c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.lineTo(x+w,y+r);
    c.lineTo(x+w,y+h-r);c.lineTo(x+w-r,y+h);c.lineTo(x+r,y+h);
    c.lineTo(x,y+h-r);c.lineTo(x,y+r);c.closePath();
    c.fillStyle=color;c.fill();
  }
  function tint(c,top,h,colors){
    const fill=c.createLinearGradient(0,top,0,top+h);
    for(let i=0;i<colors.length;i++)fill.addColorStop(i/(colors.length-1),colors[i]);
    return fill;
  }
  function plate(c,x,y,w,h,p,pressed){
    bevel(c,x,y,w,h+(pressed?1:3),5,ink);
    bevel(c,x+1.6,y+1.6,w-3.2,h-3.2,4,p[0]);
    bevel(c,x+2.4,y+1.8,w-4.8,h-5,3.5,p[1]);
    bevel(c,x+3,y+2,w-6,h-7,3,tint(c,y+2,h-7,[p[3],p[2],p[2]]));
    bevel(c,x+4,y+2,w-8,2.2,1.1,p[4]);
    bevel(c,x+4,y+h-6,w-8,1,.5,'#ffffff26');
    c.fillStyle='#ffffff85';c.fillRect(x+5,y+3,4.5,1.1);
  }
  function arrow(c,x,y,kind,color,n){
    c.save();c.translate(x,y);
    if(kind==='left')c.scale(-1,1);
    if(kind==='jump')c.rotate(-Math.PI/2);
    c.scale(n,n);
    c.beginPath();c.moveTo(-.25,-1);c.lineTo(.95,0);c.lineTo(-.25,1);
    if(kind!=='play'){
      c.lineTo(-.25,.39);c.lineTo(-1,.39);c.lineTo(-1,-.39);c.lineTo(-.25,-.39);
    }
    c.closePath();c.fillStyle=color;c.fill();c.restore();
  }
  const icons={
    threeD:'M0 -10L9 -5V5L0 10L-9 5V-5ZM0 -7.8L-6 -4.6L0 -1.4L6 -4.6ZM-7 -3V4L-1 7.3V.3ZM7 -3L1 .3V7.3L7 4Z',
    settings:'M-2 -8H2L2.6 -5.8L4.4 -5L6.6 -6L8.4 -2.6L6.5 -1V1L8.4 2.6L6.6 6L4.4 5L2.6 5.8L2 8H-2L-2.6 5.8L-4.4 5L-6.6 6L-8.4 2.6L-6.5 1V-1L-8.4 -2.6L-6.6 -6L-4.4 -5L-2.6 -5.8ZM3.2 0A3.2 3.2 0 1 1 -3.2 0A3.2 3.2 0 1 1 3.2 0',
    lock:'M-5 -1V-3A5 5 0 0 1 5 -3V-1H7V7H-7V-1ZM-3 -1H3V-3A3 3 0 0 0 -3 -3ZM-1 1H1V5H-1Z',
    home:'M-9 0L0 -8L9 0H6.5V7H2V1H-2V7H-6.5V0Z',
    vibration:'M-5 -8H5V8H-5ZM-3.5 -6H3.5V4.5H-3.5ZM-1 5.6H1V6.6H-1ZM7 -5L8 -4V4L7 5ZM-7 -5L-8 -4V4L-7 5ZM10 -3L11 -2V2L10 3ZM-10 -3L-11 -2V2L-10 3Z',
    graphics:'M-9 -7H9V7H-9ZM-7 -5H7V5L3 1L1 3L-3 -1L-7 3ZM5.7 -2A1.6 1.6 0 1 1 2.5 -2A1.6 1.6 0 1 1 5.7 -2',
    close:'M-7 -5L-5 -7L0 -2L5 -7L7 -5L2 0L7 5L5 7L0 2L-5 7L-7 5L-2 0Z',
    retry:'M-8 -3L-2 -8V-5H2A6 6 0 0 1 2 7H-1Q-7 7 -7 2H-4Q-4 4 -1 4H2A3 3 0 0 0 2 -2H-2V1Z',
    speaker:'M-8 -3H-5L.5 -7V7L-5 3H-8Z',
    sound:'M3 -3Q5.5 0 3 3M5.6 -5.5Q10.4 0 5.6 5.5',
    silent:'M3 -2.5L8 2.5M8 -2.5L3 2.5'
  };
  const paths={};
  function icon(c,name,x,y,color){
    if(!icons[name])return false;
    const path=id=>paths[id]||(paths[id]=new Path2D(icons[id]));
    c.save();c.translate(x,y);c.fillStyle=color;
    if(name==='sound'||name==='silent'){
      c.fill(path('speaker'));
      c.lineWidth=1.8;c.lineCap='round';c.strokeStyle=color;c.stroke(path(name));
    }else c.fill(path(name),'evenodd');
    c.restore();
    return true;
  }
  // Four controls have only two states each. Cache the bevels at screen density.
  const controls=new Map();
  function pad(c,x,y,name,held){
    const d=Detail.scale,key=name+d+(held?'down':'up');
    let img=controls.get(key);
    if(!img){
      const jump=name==='jump',hot=name==='fire',shot=hot||name==='lock';
      const light=jump?'#fff5aa':hot?'#ffe69f':'#cbf4ff';
      const dark=jump?'#ac480d':hot?'#8a183a':'#102544';
      const face=jump?['#ffdf46','#ffa20d','#fc780b']:hot?['#ff8254','#f33c3d','#c11d41']:
        ['#3f7395','#26496e','#152f51'];
      const radius=jump?24:shot?22:21;
      img=Art.canvas(54*d,54*d,ctx=>{
        ctx.scale(d,d);ctx.translate(27,26);
        function shape(s,dy,col){
          if(jump){
            ctx.beginPath();ctx.arc(0,dy,s,0,2*Math.PI);ctx.fillStyle=col;ctx.fill();
          }else bevel(ctx,-s,dy-s,s*2,s*2,Math.min(6,s*.3),col);
        }
        shape(radius,held?1:2,ink);
        shape(radius-.8,0,ink);
        shape(radius-2,0,light);
        shape(radius-3.6,0,dark);
        shape(radius-4.4,-1,tint(ctx,-radius+3,radius*2-8,held?face.slice().reverse():face));
        if(!held){
          ctx.fillStyle='#ffffff64';
          if(jump){
            ctx.beginPath();ctx.arc(0,-1,radius-6,3.73,5.13);
            ctx.strokeStyle='#fffacc';ctx.lineWidth=1.55;ctx.stroke();
          }else bevel(ctx,6-radius,4-radius,2*radius-12,1.3,.65,'#ffffff65');
        }
        if(!shot){
          arrow(ctx,0,.8,name,dark,jump?12:10);
          arrow(ctx,0,-1.3,name,'#fffde9',jump?12:10);
        }
      });
      controls.set(key,img);
    }
    c.drawImage(img,x-27,y-26,54,54);
  }
  return {label,plate,arrow,pad,bevel,icon};
})();
