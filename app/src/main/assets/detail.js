// The simulation and all touch targets stay on the same 240-unit high grid.
const Detail=(()=>{
  'use strict';
  const cache=new WeakMap();
  let enabled=true,scale=1;

  function configure(hd,displayScale){
    enabled=hd;
    // Use a whole number of samples per game pixel and bound GPU memory on 4K displays.
    scale=enabled?Math.min(4,Math.max(2,Math.round(displayScale))):1;
  }

  // Refine diagonal contours without averaging the palette. Work once per small
  // image, never on the complete scene. Transparent texels are valid neighbours.
  function enhance(src){
    let out=cache.get(src);
    if(out)return out;
    const w=src.width,h=src.height,wide=w*2;
    const input=src.getContext('2d').getImageData(0,0,w,h);
    const cells=new Uint32Array(input.data.buffer);
    out=document.createElement('canvas');
    out.width=wide;out.height=h*2;
    const dst=out.getContext('2d'),pixels=dst.createImageData(wide,h*2);
    const data=new Uint32Array(pixels.data.buffer);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=y*w+x,j=y*2*wide+x*2;
      const c=cells[i],n=y?cells[i-w]:c,s=y+1<h?cells[i+w]:c;
      const l=x?cells[i-1]:c,r=x+1<w?cells[i+1]:c;
      if(n!==s&&l!==r){
        data[j]=l===n?l:c;data[j+1]=n===r?r:c;
        data[j+wide]=l===s?l:c;data[j+wide+1]=s===r?r:c;
      }else{
        data[j]=data[j+1]=data[j+wide]=data[j+wide+1]=c;
      }
    }
    dst.putImageData(pixels,0,0);
    cache.set(src,out);
    return out;
  }
  function draw(ctx,src,x,y,w=src.width,h=src.height){
    ctx.drawImage(enabled?enhance(src):src,x,y,w,h);
  }
  function snap(v){return Math.round(v*scale)/scale;}
  return {configure,enhance,draw,snap,get enabled(){return enabled;},get scale(){return scale;}};
})();
