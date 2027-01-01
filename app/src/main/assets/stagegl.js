// A tiny instanced WebGL renderer for the toy stage. z=0 maps exactly to
// simulation pixels. The off-axis frustum lets us see the platform tops
// without tilting the plane on which KoZay runs and jumps.
const StageGL=(()=>{
  'use strict';
  const {sin,cos,PI,sqrt}=Math;
  const vertex=`#version 300 es
    precision highp float;
    layout(location=0) in vec3 unit;
    layout(location=1) in vec3 axisX;
    layout(location=2) in vec3 axisY;
    layout(location=3) in vec3 axisZ;
    layout(location=4) in vec3 origin;
    layout(location=5) in vec4 tint;
    uniform float halfWidth;
    uniform float smoothness;
    out vec3 world;
    out vec3 hue;
    out vec3 soft;
    void main(){
      vec3 v=unit;
      v.xz*=1.0+tint.w*v.y;
      world=origin+mat3(axisX,axisY,axisZ)*v;
      float depth=world.z/750.0;
      gl_Position=vec4(world.x/halfWidth-1.0,1.0-world.y/120.0-depth*1.666667,-world.z/320.0,1.0-depth);
      hue=tint.rgb;
      soft=vec3(0.);
      if(smoothness>0.0){
        // Inverse transpose for ellipsoids, including mirrored faces.
        vec3 yz=cross(axisY,axisZ);
        mat3 cof=mat3(yz,cross(axisZ,axisX),cross(axisX,axisY));
        soft=smoothness*normalize(cof*unit)*sign(dot(axisX,yz));
      }
    }`;
  const fragment=`#version 300 es
    precision highp float;
    in vec3 world;
    in vec3 hue;
    in vec3 soft;
    uniform float halfWidth;
    uniform float smoothness;
    out vec4 color;
    void main(){
      vec3 eye=normalize(vec3(halfWidth,-80.,750.)-world);
      vec3 n=normalize(cross(dFdy(world),dFdx(world)));
      if(dot(n,eye)<0.)n=-n;
      n=normalize(n*(1.-smoothness)+soft);
      vec3 sun=normalize(vec3(-.52,-.86,.64));
      float key=max(0.,dot(n,sun));
      float sky=clamp(.5-.5*n.y,0.,1.);
      vec3 light=vec3(.58,.58,.71)+sky*vec3(.17,.17,.15)+key*vec3(.54,.48,.34);
      float rim=1.-max(dot(n,eye),0.);
      float gloss=max(dot(n,normalize(eye+sun)),0.);
      vec3 rgb=hue*light+vec3(.14,.18,.2)*rim*rim*sky;
      rgb+=vec3(.13,.10,.06)*pow(gloss,23.)*(.12+max(hue.g,hue.r));
      color=vec4(rgb,1.);
    }`;

  // Cache unit meshes on the GPU. Each new instance costs a transform,
  // an RGB triplet and a taper, regardless of the number of triangles.
  function mesh(kind,n,m){
    const verts=[];
    const tri=(a,b,c)=>verts.push(...a,...b,...c);
    const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d);};
    const angle=i=>2*PI*i/n;
    if(kind==='ball'){
      const point=(i,j)=>{
        const a=angle(i),b=PI*(j/m-.5);
        return [cos(a)*cos(b),sin(b),sin(a)*cos(b)];
      };
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){
        const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
        if(j)tri(a,b,c);
        if(j<m-1)tri(a,c,d);
      }
    }else if(kind==='tube'){
      const end=(i,y)=>[cos(angle(i)),y,sin(angle(i))];
      for(let i=0;i<n;i++){
        const a=end(i,0),b=end(i+1,0),c=end(i+1,1),d=end(i,1);
        quad(a,b,c,d);tri([0,0,0],b,a);tri([0,1,0],d,c);
      }
    }else if(kind==='box'){
      for(let j=0;j<3;j++)for(const sign of [-.5,.5]){
        const corners=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,y])=>{
          const p=[sign,x,y];return p.slice(j).concat(p.slice(0,j));
        });
        quad(...corners);
      }
    }else if(kind==='gem'){
      const ring=[[1,0,0],[0,0,1],[-1,0,0],[0,0,-1]];
      for(let i=0;i<4;i++)for(const y of [-1,1])tri([0,y,0],ring[i],ring[(i+1)%4]);
    }else tri([0,0,0],[1,0,0],[0,1,0]);
    return new Float32Array(verts);
  }

  function shader(gl,type,source){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  function batch(gl,kind,n,m){
    const points=mesh(kind,n,m);
    const vao=gl.createVertexArray(),instances=gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,instances);
    for(let a=1;a<=5;a++){
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a,a===5?4:3,gl.FLOAT,false,64,12*(a-1));
      gl.vertexAttribDivisor(a,1);
    }
    return {vao,instances,count:points.length/3,round:kind==='ball',data:new Float32Array(16*32),used:0,capacity:0};
  }
  // Column-major affine transformations. Pooled matrices make nested limbs cheap.
  const identity=[1,0,0,0,1,0,0,0,1,0,0,0];
  function transform(m,out,i,ax,ay,az,bx,by,bz,cx,cy,cz,x,y,z){
    for(let j=0;j<3;j++){
      const a=m[j],b=m[j+3],c=m[j+6];
      out[i+j]=a*ax+b*ay+c*az;
      out[i+j+3]=a*bx+b*by+c*bz;
      out[i+j+6]=a*cx+b*cy+c*cz;
      out[i+j+9]=m[j+9]+a*x+b*y+c*z;
    }
  }
  const colors=new Map();
  function rgb(color){
    let v=colors.get(color);
    if(!v){
      const hex=color.length===4?color.slice(1).replace(/./g,ch=>ch+ch):color.slice(1,7);
      const c=parseInt(hex,16);
      v=[(c>>16)/255,(c>>8&255)/255,(c&255)/255];colors.set(color,v);
    }
    return v;
  }

  class Renderer{
    constructor(){
      this.canvas=document.createElement('canvas');
      this.gl=this.canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,stencil:false});
      if(!this.gl)throw Error('WebGL 2 unavailable');
      this.canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();this.lost=true;});
      this.canvas.addEventListener('webglcontextrestored',()=>{this.init();this.lost=false;});
      this.stack=[identity];
      this.init();
    }
    init(){
      const gl=this.gl,program=gl.createProgram();
      gl.attachShader(program,shader(gl,gl.VERTEX_SHADER,vertex));
      gl.attachShader(program,shader(gl,gl.FRAGMENT_SHADER,fragment));
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      this.width=gl.getUniformLocation(program,'halfWidth');
      this.soft=gl.getUniformLocation(program,'smoothness');
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0,0,0,0);
      this.batches=new Map();
    }
    ready(){return !this.lost&&!this.gl.isContextLost();}
    begin(width,scale){
      const gl=this.gl;
      const w=width*scale,h=240*scale;
      if(this.canvas.width!==w||this.canvas.height!==h){
        this.canvas.width=w;this.canvas.height=h;
        gl.viewport(0,0,w,h);
      }
      this.level=0;
      gl.uniform1f(this.width,width/2);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    }
    flush(){
      const gl=this.gl;
      for(const b of this.batches.values()){
        if(!b.used)continue;
        gl.bindVertexArray(b.vao);gl.bindBuffer(gl.ARRAY_BUFFER,b.instances);
        if(b.capacity<b.used){
          b.capacity=b.data.length;
          gl.bufferData(gl.ARRAY_BUFFER,b.data.byteLength,gl.DYNAMIC_DRAW);
        }
        gl.bufferSubData(gl.ARRAY_BUFFER,0,b.data,0,b.used);
        gl.uniform1f(this.soft,b.round?.61:0);
        gl.drawArraysInstanced(gl.TRIANGLES,0,b.count,b.used/16);
        b.used=0;
      }
    }
    layer(){
      // Allow characters to pass in front of one-way platforms from below.
      this.flush();
      this.gl.clear(this.gl.DEPTH_BUFFER_BIT);
    }
    paint(ctx,width){
      this.flush();
      ctx.drawImage(this.canvas,0,0,width,240);
    }
    push(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
      const m=this.stack[this.level++];
      const next=this.stack[this.level]||(this.stack[this.level]=new Float32Array(12));
      const a=cos(rx),b=sin(rx),c=cos(ry),d=sin(ry),e=cos(rz),f=sin(rz);
      transform(m,next,0,e*c*sx,f*c*sx,-d*sx,
        (e*d*b-f*a)*sy,(f*d*b+e*a)*sy,c*b*sy,
        (e*d*a+f*b)*sz,(f*d*a-e*b)*sz,c*a*sz,x,y,z);
    }
    pop(){this.level--;}
    add(kind,n,m,x,y,z,color,taper,ax,ay,az,bx,by,bz,cx,cy,cz){
      const key=kind+(n*1000+m);
      let b=this.batches.get(key);
      if(!b){b=batch(this.gl,kind,n,m);this.batches.set(key,b);}
      const i=b.used;
      if(i===b.data.length){
        const next=new Float32Array(i*2);next.set(b.data);b.data=next;
      }
      const dst=b.data,col=rgb(color);
      transform(this.stack[this.level],dst,i,ax,ay,az,bx,by,bz,cx,cy,cz,x,y,z);
      dst[i+12]=col[0];dst[i+13]=col[1];dst[i+14]=col[2];dst[i+15]=taper;
      b.used+=16;
    }
    ball(x,y,z,rx,ry,rz,color,n=10,m=7){
      this.add('ball',n,m,x,y,z,color,0,rx,0,0,0,ry,0,0,0,rz);
    }
    box(x,y,z,w,h,depth,color){
      this.add('box',0,0,x,y,z,color,0,w,0,0,0,h,0,0,0,depth);
    }
    gem(x,y,z,rx,ry,rz,color){
      this.add('gem',0,0,x,y,z,color,0,rx,0,0,0,ry,0,0,0,rz);
    }
    tri(x,y,z,u,v,w,r,s,t,color){
      this.add('tri',0,0,x,y,z,color,0,u-x,v-y,w-z,r-x,s-y,t-z,0,0,0);
    }
    tube(x,y,z,u,v,w,r,s,color,n=8){
      if(r<s)return this.tube(u,v,w,x,y,z,s,r,color,n);
      const a=u-x,b=v-y,c=w-z,len=sqrt(a*a+b*b+c*c);
      if(len<.0001||r<=0)return;
      const h=sqrt(a*a+b*b),i=h>.0001?b*r/h:r,j=h>.0001?-a*r/h:0;
      this.add('tube',n,0,x,y,z,color,s/r-1,i,j,0,a,b,c,j*c/len,-i*c/len,(i*b-j*a)/len);
    }
  }
  return {Renderer};
})();
