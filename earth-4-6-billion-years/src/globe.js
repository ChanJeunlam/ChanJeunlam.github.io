import {terrain,stripFor} from './terrain.js?v=60ab5997a8';
import {RAD, clamp, wrap, project} from './geo.js?v=60ab5997a8';

// The two renderers share the same inverse orthographic projection as the marker.
// A static scene costs no animation loop. Texture changes are last-request-wins.
const vertex = `
attribute vec2 xy;
varying vec2 p;
void main(){ p=xy; gl_Position=vec4(xy,0.,1.); }`;
const fragment = `
precision highp float;
varying vec2 p;
uniform sampler2D world;
uniform float yaw, pitch, grid, lava, size, flatMap, film, sun, drift, cloud;
float rand2(vec2 p){return fract(sin(dot(mod(p,vec2(256.,256.)),vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
  vec2 u=fract(p),i=floor(p);u=u*u*(3.-2.*u);
  return mix(mix(rand2(i),rand2(i+vec2(1,0)),u.x),mix(rand2(i+vec2(0,1)),rand2(i+vec2(1)),u.x),u.y);
}
float clouds(vec3 pt){
  vec2 v=vec2(pt.x+pt.z*.42,pt.y*1.55-pt.z*.23)*6.5+vec2(drift,8.);
  v+=1.6*vec2(noise(v),noise(v+5.));
  float sum=0.,w=.52;
  for(int i=0;i<6;i++){sum+=w*noise(v);v=mat2(1.6,-1.2,1.2,1.6)*v;w*=.52;}
  return smoothstep(.46,.82,sum);
}
const float PI = 3.14159265359;
void main(){
  float r2 = dot(p,p);
  if(r2>1.) discard;
  float z = sqrt(max(0.,1.-r2));
  float s=sin(pitch), c=cos(pitch);
  float lon=atan(p.x,z*c-p.y*s)+yaw, lat=asin(clamp(p.y*c+z*s,-1.,1.));
  vec2 uv=vec2(lon/(2.*PI)+.5,.5-lat/PI);
  vec3 albedo=texture2D(world,uv).rgb;
  vec3 n=vec3(p,z);
  vec3 l=normalize(vec3(-.72,.62,.62));
  float facing=dot(n,l);
  float diffuse=0.21+1.05*smoothstep(-.63, .89, facing);
  float edge=pow(1.-z,3.);
  vec3 sky=mix(vec3(.23,.68,1.),vec3(1.,.43,.12),lava);
  float glint=pow(max(0.,dot(n,normalize(l+vec3(0.,0.,1.)))),25.);
  vec3 col=albedo*diffuse + sky * (edge*.61 + pow(1.-z,10.)*.33)*(.63+.42*facing);
  col+=vec3(.78,.92,1.)*glint*max(0.,albedo.b-albedo.r)*.47;
  col+=lava*albedo*vec3(.33,.17,.09);
  if(flatMap>.5)col=albedo*texture2D(world,uv).a;
  if(film>.5){
    vec3 light=normalize(vec3(sin(sun),.36,cos(sun)));
    float day=dot(n,light);
    float haze=pow(1.-z,2.85);
    float sunlight=smoothstep(-.17,.25,day);
    float crescent=pow(1.-min(1.,abs(day)),6.);
    vec3 terrain=albedo;
    if(cloud>.0){
      float density=clouds(vec3(cos(lon)*cos(lat),sin(lat),sin(lon)*cos(lat)));
      terrain=mix(terrain,vec3(1.,.985,.953),density*cloud);
    }
    col=terrain*(.053+sunlight*(.44+max(0.,day)*.79));
    col+=vec3(.22,.54,1.)*haze*(.19+1.1*sunlight);
    col+=vec3(1.,.46,.18)*crescent*(.16+haze*.62);
    col+=pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),58.)*max(0.,albedo.b-albedo.r)*sunlight*vec3(.9,.91,.9);
  }
  if(grid>.5){
    vec2 d=abs(fract(vec2(lon,lat)*6./PI+.5)-.5);
    float line=1.-smoothstep(0.,4.2/size,min(d.x,d.y));
    col=mix(col,vec3(.86,.96,1.),.42*line*smoothstep(.0,.25,z));
  }
  gl_FragColor=vec4(col,1.);
}`;

function shaderRenderer(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  if(!gl) return null;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'xy');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  const set=(k,v)=>gl.uniform1f(gl.getUniformLocation(program,k),v);
  let last;
  return (image,lon,lat,grid,lava,state)=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    if(last!==image){
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      last=image;
    }
    set('yaw',lon*RAD); set('pitch',lat*RAD); set('grid',+grid);
    set('lava',+lava); set('size',canvas.width);
    set('film',+state.film);set('flatMap',+state.flat);
    set('sun',state.sun*RAD);set('cloud',state.cloud);set('drift',state.drift);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}

// Canvas fallback uses the same spherical mapping, with lower resolution while dragging.
function softwareRenderer(canvas){
  const ctx=canvas.getContext('2d'), buf=document.createElement('canvas');
  const b=buf.getContext('2d',{willReadFrequently:true});
  let last,pixels;
  return (image,lon,lat,grid,lava,state)=>{
    const n=canvas.width,w=image.width,h=image.height;
    if(last!==image){
      buf.width=w;buf.height=h;b.drawImage(image,0,0);
      pixels=b.getImageData(0,0,w,h).data;last=image;
    }
    const out=ctx.createImageData(n,n), u=out.data, c=Math.cos(lat*RAD),s=Math.sin(lat*RAD);
    for(let y=0;y<n;y++){
      const v=1-(2*y+1)/n;
      for(let x=0;x<n;x++){
        const a=(2*x+1)/n-1,z2=1-a*a-v*v;
        if(z2<0)continue;
        const z=Math.sqrt(z2), lambda=Math.atan2(a,z*c-v*s)+lon*RAD;
        const phi=Math.asin(clamp(v*c+z*s,-1,1));
        const i=(Math.min(h-1,Math.floor((.5-phi/Math.PI)*h))*w+Math.floor((lambda/(2*Math.PI)+1.5)*w)%w)*4;
        const j=(n*y+x)*4;
        const f=clamp((-.72*a+.62*v+.62*z+.7)/1.7,0,1);
        let l=.21+1.05*f*f*(3-2*f)+.2*lava;
        if(state.film){
          const day=a*Math.sin(state.sun*RAD)+v*.36+z*Math.cos(state.sun*RAD);
          l=.06+clamp((day+.16)*2.5,0,1)*(.43+Math.max(0,day)*.75);
        }
        if(state.flat)l=1;
        const e=state.flat?0:(1-z)**3*(.54+.43*f);
        const g=grid&&Math.min(Math.abs(Math.sin(lambda*6)),Math.abs(Math.sin(phi*6)))<5/n?45:0;
        u[j]=pixels[i]*l+e*(lava?250:62)+g;
        u[j+1]=pixels[i+1]*l+e*165+g;
        u[j+2]=pixels[i+2]*l+e*(lava?40:250)+g;
        u[j+3]=255;
      }
    }
    ctx.putImageData(out,0,0);
  };
}

// Seeded, non-geographical field for the illustrative era. No modern shoreline is used.
function illustration(era){
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const ctx=c.getContext('2d'), data=ctx.createImageData(1024,512);
  let seed=187;
  const noise=Float32Array.from({length:65536},()=>((seed=seed*16807%2147483647)/2147483647));
  function field(x,y,n){
    const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
    const at=(dx,dy)=>noise[((j+dy)&255)*256+((i+dx)%n)];
    return (at(0,0)*(1-a)+at(1,0)*a)*(1-b)+(at(0,1)*(1-a)+at(1,1)*a)*b;
  }
  for(let y=0;y<512;y++){
    for(let x=0;x<1024;x++){
      let v=0;
      for(let n=4;n<=256;n*=2)v+=(field(n*x/1024,n*y/1024,n)-.5)*Math.pow(4/n,.52);
      let rgb;
      if(era==='lava'){
        const t=Math.exp(-Math.abs(v)*14);
        rgb=[74+v*45+t*390,26+t*144,19+t*t*51];
      }else if(era==='ice')rgb=[171+v*135,213+v*86,232+v*44];
      else rgb=[37+v*43,81+v*85,110+v*88];
      data.data.set([...rgb,255],4*(y*1024+x));
    }
  }
  ctx.putImageData(data,0,0);return c;
}

export function createGlobe(el,marker,change){
  const canvas=el.querySelector('canvas');
  let paint=shaderRenderer(canvas), fast=!!paint;
  if(!paint)paint=softwareRenderer(canvas);
  canvas.dataset.renderer=fast?'webgl':'canvas';
  const state={lon:-14,lat:4,zoom:1,grid:false,point:null,flat:false,film:false,sun:-68,drift:0,cloud:0};
  let texture,kind,seq=0,raf,drag,base=512;
  function draw(){
    raf=null;
    if(!texture||base<1)return;
    const size=Math.min(fast?1800:drag?340:850,Math.round(base*Math.min(devicePixelRatio,2)*state.zoom));
    if(canvas.width!==size)canvas.width=canvas.height=size;
    paint(texture,state.lon,state.lat,state.grid,kind==='lava',state);
    state.paintLayer?.();
    marker.hidden=true;
    if(state.point){
      const [x,y,z]=project(state.point,state.lon,state.lat);
      if(z>.015){
        marker.hidden=false;
        marker.style.left=(x+1)*50+'%';
        marker.style.top=(1-y)*50+'%';
      }
    }
  }
  function redraw(){
    el.style.setProperty('--zoom',state.zoom);
    if(!raf)raf=requestAnimationFrame(draw);
  }
  new ResizeObserver(entries=>{base=entries[0].contentRect.width;redraw()}).observe(el);
  const tiles=terrain();
  const keyOf=(frame,ma)=>frame??(ma>=4000?'lava':ma>=635&&ma<=717?'ice':'ocean');
  async function prepare(frame,ma,moving=true){
    const key=keyOf(frame,ma);
    if(kind===key&&texture)return texture;
    if(typeof key==='string'&&!key.startsWith('lab/'))return illustration(key);
    return tiles.load(key,moving);
  }
  async function sharpen(){
    if(!stripFor(kind)||!(texture instanceof HTMLCanvasElement))return;
    const serial=seq;
    try{
      const image=await tiles.full(kind);
      if(serial===seq){texture=image;redraw()}
    }catch{/* The same-age preview remains valid if the full image is unavailable. */}
  }
  async function show(frame,ma,point,focus,prepared){
    const serial=++seq,key=keyOf(frame,ma);
    marker.hidden=true;state.point=null;
    el.classList.remove('failed');
    if(!prepared&&key!==kind)el.classList.add('loading');
    try{
      const image=prepared||await prepare(frame,ma,false);
      if(seq!==serial)return;
      kind=key;texture=image;
      el.dataset.frame=String(key);
      el.classList.toggle('lava',key==='lava');
      el.classList.remove('loading','failed');
      state.point=point;
      if(point&&focus)[state.lon,state.lat]=point;
      redraw();
    }catch(error){
      if(seq===serial){el.classList.remove('loading');el.classList.add('failed');throw error}
    }
  }
  function zoom(d){
    state.zoom=clamp(state.zoom+d,.7,1.65);
    redraw();change();
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,lon:state.lon,lat:state.lat,id:e.pointerId};
  };
  canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const scale=123/(base*state.zoom);
    state.lon=wrap(drag.lon-(e.clientX-drag.x)*scale);
    state.lat=clamp(drag.lat+(e.clientY-drag.y)*scale,-90,90);
    redraw();
  };
  canvas.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id||!state.pick||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)return;
    const box=canvas.getBoundingClientRect();
    const x=2*(e.clientX-box.left)/box.width-1,y=1-2*(e.clientY-box.top)/box.height;
    if(x*x+y*y>1)return;
    const z=Math.sqrt(1-x*x-y*y),s=Math.sin(state.lat*RAD),c=Math.cos(state.lat*RAD);
    state.pick(wrap(state.lon+Math.atan2(x,z*c-y*s)/RAD),Math.asin(clamp(y*c+z*s,-1,1))/RAD);
  };
  canvas.onlostpointercapture=()=>{drag=null;redraw();change()};
  canvas.onwheel=e=>{e.preventDefault();zoom(-Math.sign(e.deltaY)*.09)};
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return;
    e.stopPropagation();e.preventDefault();
    state.lon=wrap(state.lon+({ArrowLeft:-10,ArrowRight:10}[e.key]||0));
    state.lat=clamp(state.lat+({ArrowUp:10,ArrowDown:-10}[e.key]||0),-90,90);
    redraw();change();
  };
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
  canvas.addEventListener('webglcontextrestored',()=>{paint=shaderRenderer(canvas);redraw()});
  return {state,redraw,show,zoom,prepare,sharpen,warm:tiles.warm};
}
