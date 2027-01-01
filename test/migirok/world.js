import {lampDepth} from './lampDepth.js'
import {beamGLSL} from './flashlight.js'
import {mosaics,alignMosaics,mosaicVisibility} from './mosaic.js'
import {traces} from './traces.js'
import {software} from './software.js'
import * as T from './three.js'
const breathe=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0))
export async function init(view,{field,imgs}){
const model=field.route()
const canvas=document.createElement('canvas')
const gl=canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'})
const renderer=gl?new T.WebGLRenderer({canvas,context:gl,antialias:true}):software(canvas,field.software)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(67,1,.035,125)
let mounted=false
function resize(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?81:cam.aspect>1.95?61:69;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(1820000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight)}
const maps={},layers={}
let seed=4267;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
function texture(name,W=512,H=512,draw){
 let can=document.createElement('canvas');can.width=W;can.height=H;let c=can.getContext('2d')
 if(imgs[name])c.drawImage(imgs[name],0,0,W,H);else{c.fillStyle='#f6f6f4';c.fillRect(0,0,W,H)}
 if(draw)draw(c,W,H)
 let t=maps[name]=new T.CanvasTexture(can);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
}
texture('wall',256,256)
if(imgs.tile)texture('tile')
if(imgs.dirt)texture('dirt')
texture('wood')
if(imgs.rust)texture('rust')
if(imgs.brick)texture('brick')
if(imgs.trees)texture('trees',1024,192)
if(imgs.bush)texture('bush')
if(imgs.moss)texture('moss')
if(imgs.iron)texture('iron',256,512)
texture('white',128,128,(c,w,h)=>{for(let i=0;i<4800;i++){c.fillStyle='rgba(70,57,38,'+rand()*.16+')';c.fillRect(rand()*w,rand()*h,1,1)}})
if(imgs.ceiling)texture('ceiling',256,256,(c,w,h)=>{c.strokeStyle='#554f47';c.lineWidth=5;c.strokeRect(0,0,w,h)})
if(imgs.forest)texture('forest',1024,256,(c,w,h)=>{let p=c.getImageData(0,0,w,h);for(let i=0;i<p.data.length;i+=4)if(p.data[i+2]>p.data[i+1]*1.01)p.data[i+3]=0;c.putImageData(p,0,0)})
texture('sky',1024,512,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h)
 g.addColorStop(0,field.sky?.[0]??'#6583a0');g.addColorStop(.68,field.sky?.[1]??'#becfd3');g.addColorStop(1,'#ece0c6');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let j=0;j<70;j++){
   let x=rand()*w,y=rand()*h
   for(let i=0;i<17;i++){c.fillStyle='rgba(240,230,210,.032)';c.beginPath();c.ellipse(x+rand()*150,y+rand()*22,12+rand()*78,4+rand()*18,0,0,7);c.fill()}
 }
})
// The four panes share one transparent material family. Broken areas have zero coverage.
for(let variant=0;variant<(field.panes??0);variant++)texture('pane'+variant,256,512,(c,w,h)=>{
 let state=426+variant*787
 const rng=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 c.clearRect(0,0,w,h)
 const g=c.createLinearGradient(0,0,95,h)
 g.addColorStop(0,'rgba(163,191,201,.34)');g.addColorStop(.57,'rgba(124,158,158,.12)');g.addColorStop(1,'rgba(140,165,157,.21)')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle='rgba(217,237,238,.057)'
 for(let j=0;j<10;j++){let x=rng()*450;c.beginPath();c.moveTo(x,0);c.lineTo(x-238,h);c.lineTo(x-217,h);c.lineTo(x+16,0);c.fill()}
 for(let j=0;j<970;j++)c.fillRect(rng()*w,rng()*h,1+rng()*1.5,rng()*6)
 if(!variant)return
 let x=[0,96,181,106][variant],y=[0,181,324,270][variant]
 const outline=[]
 for(let i=0;i<31;i++){
   let a=i*2*Math.PI/31,r=(.51+rng()*.7)*[0,77,133,207][variant]
   outline.push([x+Math.cos(a)*r,y+Math.sin(a)*r*1.37])
 }
 c.lineWidth=1.35;c.strokeStyle='rgba(220,243,246,.74)'
 for(let i=1;i<31;i+=3){
   let [a,b]=outline[i],dx=a-x,dy=b-y
   c.beginPath();c.moveTo(a,b)
   for(let t=0;t<6;t++){
     a+=dx*.31+rng()*24-12;b+=dy*.31+rng()*24-12;c.lineTo(a,b)
     if(t===1){c.lineTo(a+dy*.4,b-dx*.5);c.moveTo(a,b)}
   }
   c.stroke()
 }
 c.beginPath();outline.forEach(([a,b])=>c.lineTo(a,b));c.closePath()
 c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.fill()
 c.globalCompositeOperation='source-over';c.lineWidth=3.5;c.stroke()
})
await breathe()
field.textures?.({texture,rand,imgs})
// Start scenery at v19's post-grass state without drawing 6,615 dummy values.
// A new field can use its own seed regardless of how its textures are drawn.
seed=field.seed
if(field.prepare)seed=await field.prepare(imgs,texture,seed,breathe)
await breathe()
const U={mist:{value:0},wet:{value:0},day:{value:1},warm:{value:0},lamp:{value:0},tm:{value:0},cone:{value:new T.Matrix4()},depth:{value:null}}
const target=new T.WebGLRenderTarget(640,640);target.depthTexture=new T.DepthTexture(640,640);const eye=new T.PerspectiveCamera(60,1,.09,18),shadow=new T.MeshDepthMaterial({side:T.DoubleSide})
const vert=`varying vec2 tex; varying vec3 w,n,tint;
uniform float tm;
void main(){tex=uv;w=position;n=normal;tint=color;
#ifdef LEAF
 w.x+=uv.y*(.042*sin(tm*1.5+w.x*3.)+.18*(1.-smoothstep(.22,1.3,length(cameraPosition.xz-w.xz)))) ;
#endif
gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`
const frag=`varying vec2 tex; varying vec3 w,n,tint;
uniform sampler2D img,depth;uniform float day,warm,lamp,mist,wet;uniform mat4 cone;
void main(){
 #ifdef REDACT
 vec2 cell=floor(gl_FragCoord.xy/13.);
 float grain=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
 gl_FragColor=vec4(vec3(.005+grain*grain*.088),1.);
 return;
 #endif
 vec4 t=texture2D(img,tex);
 #if defined(PANE) || defined(WIRE)
 if(t.a<.016)discard;
 #else
 if(t.a<.42)discard;
 #endif
 vec3 col=t.rgb*tint;vec3 N=gl_FrontFacing?n:-n;
 float dist=distance(w,cameraPosition);
${field.lightGLSL}
 #ifdef SKY
 level=1.05;
 #endif
 vec3 sun=mix(vec3(1.02,1.,.95),vec3(1.2,.82,.61),warm);
 vec3 lit=col*level*mix(vec3(.089,.13,.21),sun,day);
 if(lamp>.5&&dist<17.){
 vec4 q=cone*vec4(w,1.);vec3 p=q.xyz/q.w;
 float r=length(p.xy);
 if(q.w>0.&&r<1.){
 float pass=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 float z=texture2D(depth,.5+.5*p.xy+vec2(float(i),float(j))/640.).r;
 pass+=step(p.z*.5+.4991,z)/9.;}
 float spot=${beamGLSL};
${field.reflectionGLSL??''}
 lit+=col*vec3(1.,.97,.87)*pass*spot*(.32+.68*abs(dot(N,normalize(cameraPosition-w))))*1.56/(1.+.031*dist*dist);
 }}
 #ifdef SKY
 vec3 ray=normalize(w-cameraPosition);
 float disk=distance(ray,normalize(vec3(.56,.47,-1.)));
 lit+=vec3(1.,.72,.37)*day*(.48*exp(-disk*5.)+.6*(1.-smoothstep(.037,.045,disk)));
 #endif
 vec3 haze=mix(vec3(.018,.037,.062),vec3(.63,.72,.76),day);
 float cloud=mist*mix(.22,1.,max(outdoors,well));
 float veil=1.-exp(-cloud*.129*dist);
 lit*=mix(vec3(1.),vec3(.71,.78,.87),wet);
 float alpha=1.;
 #ifdef WIRE
 alpha=t.a;
 #endif
 #ifdef PANE
 float fres=pow(1.-abs(dot(normalize(cameraPosition-w),N)),3.);
 alpha=min(.96,t.a*(1.+fres*.76));
 lit+=vec3(.10,.13,.14)*(day+.15);
 #endif
 gl_FragColor=vec4(mix(lit,haze,max(veil,smoothstep(8.,80.,dist)*.72)),alpha);
}`
const ab=new T.Vector3(),ac=new T.Vector3()
let actor=null
const actors={}
function mark(key){actor=key;if(key&&!actors[key])actors[key]=[]}
function quad(m,t,a,b,c,d,rx=1,ry=1,oy=0){
 let L=layers[m]??={p:[],n:[],c:[],uv:[]}
 if(actor)actors[actor].push([m,L.p.length])
 const v=ab.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(ac.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize()
 const red=(t>>16)/255,green=((t>>8)&255)/255,blue=(t&255)/255
 for(let p of [a,b,c,a,c,d]){L.p.push(p[0],p[1],p[2]);L.c.push(red,green,blue);L.n.push(v.x,v.y,v.z)}
 L.uv.push(0,oy,rx,oy,rx,ry+oy,0,oy,rx,ry+oy,0,ry+oy)
}
const white=0xffffff
function box(x,y,z,w,h,d,t=white,m='white',scale=0,sill=0){
 let l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,u=y+h/2,v=y-h/2
 let A=[l,v,b],B=[r,v,b],C=[r,u,b],D=[l,u,b],E=[l,v,a],F=[r,v,a],G=[r,u,a],H=[l,u,a],s=scale?w/scale:1,q=scale?h/scale:1,p=scale?d/scale:1
 let oy=sill?sill/scale:0
 quad(m,t,A,B,C,D,s,q,oy);quad(m,t,F,E,H,G,s,q,oy);quad(m,t,E,A,D,H,p,q,oy);quad(m,t,B,F,G,C,p,q,oy);quad(m,t,D,C,G,H,s,p);quad(m,t,E,F,B,A,s,p)
}
function floor(l,r,a,b,y,m='wood',s=2,t=white){quad(m,t,[l,y,b],[r,y,b],[r,y,a],[l,y,a],(r-l)/s,(b-a)/s)}
function beam(a,b,w,t){let axis=new T.Vector3(...b).sub(new T.Vector3(...a)),side=new T.Vector3(0,0,1).cross(axis);if(side.length()<.01)side=new T.Vector3(1,0,0);side.normalize().multiplyScalar(w/2);let v=new T.Vector3().crossVectors(axis,side).normalize().multiplyScalar(w/2);let end=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>new T.Vector3(...p).addScaledVector(side,i).addScaledVector(v,j).toArray());let A=end(a),B=end(b);for(let i=0;i<4;i++){let j=(i+1)%4;quad('white',t,A[i],B[i],B[j],A[j])}}
function mess(x,z,y,w,d,count,glass=false){
 let colors=glass?[0xb4c3c0,0xe2e9e5,0x7f9896,0x6a766d]:[0xbfb6a2,0xe4e0cf,0x716456,0x48372d,0x90704c]
 for(let i=0;i<count;i++){let a=x+(rand()-.5)*w,b=z+(rand()-.5)*d,r=(rand()*.09+.013)*(glass?.52:1),h=y+rand()*.014+.003;quad('white',colors[i%colors.length],[a-r,h,b],[a+r*.4,h,b+r*.6],[a+r,h+r*.5,b-r*.4],[a,h,b-r])}
}
box(0,25,0,114,60,114,white,'sky')
field.build({texture,box,beam,quad,mark,mess,rand,floor,imgs,block:model.block,prepared:!!field.prepare})
traces({box,texture,field})
await breathe()
const masks=mosaics(field)
for(const [key,points] of Object.entries(masks)){
 texture(key,4,4)
 for(const [x,y,z] of points)quad(key,white,[x,y,z],[x+1,y,z],[x+1,y+1,z],[x,y+1,z])
}
const changes={trace:1,frame:2,mask:3,void:4}
const lamp=lampDepth(renderer,scene,eye,target,shadow,U)
canvas.addEventListener('webglcontextrestored',lamp.invalidate)
let state=0,visibleAnchor
function repeat(level){lamp.invalidate();state=level;for(const o of scene.children)o.visible=o.userData.sign!=null?o.userData.sign===Math.min(2,level):(o.userData.threshold||0)<=level}
for(let k of Object.keys(layers)){
 let L=layers[k],g=new T.BufferGeometry()
 for(let [a,b] of [['position','p'],['normal','n'],['color','c'],['uv','uv']])g.setAttribute(a,new T.Float32BufferAttribute(L[b],b=='uv'?2:3))
 L.buffer=g.getAttribute("position")
 // Retain original positions for animated props only.
 delete L.c;delete L.n;delete L.uv
 const leaf=field.leaves.includes(k)
 let pane=k.startsWith('pane')||k==='mesh'
 let mat=new T.ShaderMaterial({transparent:pane,depthWrite:!pane,forceSinglePass:true,uniforms:{...U,img:{value:maps[k]}},vertexShader:vert,fragmentShader:frag,defines:changes[k]>=3?{REDACT:1}:k==='mesh'?{WIRE:1}:pane?{PANE:1}:leaf?{LEAF:1}:k=='sky'?{SKY:1}:{},vertexColors:true,side:T.DoubleSide})
 let mesh=new T.Mesh(g,mat);scene.add(mesh);mesh.userData.threshold=changes[k];mesh.visible=!changes[k]
 if(masks[k]){
  // Last colour pass, including after glass. UI stays above the scene.
  mat.transparent=true
  mat.depthTest=mat.depthWrite=false
  mesh.renderOrder=1000
  mesh.frustumCulled=false
  L.buffer.setUsage(T.DynamicDrawUsage)
 }
 if(field.signs?.includes(k)){
  mesh.userData.sign=field.signs.indexOf(k)
  mesh.visible=mesh.userData.sign===0
 }
 if(changes[k]>=3||pane||k==='sky'||leaf||field.noShadow.includes(k))mesh.layers.set(1)
}
const animated=new Set(Object.values(actors).flat().map(([k])=>k))
for(const [k,L] of Object.entries(layers))if(!animated.has(k))delete L.p
cam.layers.enable(1)
resize()
window.addEventListener('resize',resize)
function mount(){
 if(mounted)return
 view.replaceChildren(renderer.domElement)
 mounted=true
}
let action='',t0=0
function pose(id,s){
 lamp.invalidate()
 const dirty=new Set()
 const names=field.actorGroups?.[id]??[id]
 names.forEach((key,idx)=>{
 const cycle=Math.sin(Math.PI*Math.min(1,s/2.35))
 for(const [m,offset] of actors[key]||[]){
 const layer=layers[m],p=layer.buffer.array;dirty.add(layer.buffer)
 for(let j=offset;j<offset+18;j+=3){
 const [x,y,z]=field.motion(id,s,cycle,layer.p[j],layer.p[j+1],layer.p[j+2],idx)
 p[j]=x;p[j+1]=y;p[j+2]=z
 }} })
 for(const b of dirty)b.needsUpdate=true
}
function distort(next){
 if(action)pose(action,0)
 action=next;t0=performance.now()
}
// Match hints to the actual view, including stair pitch and portrait field of view.
function direction(point){
 const delta=new T.Vector3(...point).sub(cam.position)
 const flat=Math.hypot(delta.x,delta.z)
 const yaw=Math.atan2(delta.x,-delta.z)+cam.rotation.y
 const dx=Math.atan2(Math.sin(yaw),Math.cos(yaw))
 const dy=Math.atan2(delta.y,flat)-cam.rotation.x
 const q=new T.Vector3(...point).project(cam)
 return {dx,dy,visible:q.z>=-1&&q.z<=1&&Math.abs(q.x)<.9&&Math.abs(q.y)<.85}
}
return {...model,animatedPreview:field.leaves.some(key=>layers[key]),repeat,dispose(){
 canvas.removeEventListener('webglcontextrestored',lamp.invalidate)
 window.removeEventListener('resize',resize)
 for(const o of scene.children){o.geometry.dispose();o.material.dispose()}
 // Garbage collection may never reach a page kept for back navigation. Free the backing stores now.
 for(const t of Object.values(maps)){t.dispose();t.image.width=t.image.height=0}
 target.dispose();shadow.dispose();renderer.dispose?.();renderer.forceContextLoss?.();canvas.remove()
},direction,low:!!renderer.software,distort,update(dt,u,v,clock,flash,step,mist=0,rain=0,preview=-1){
 if(action){const age=(performance.now()-t0)/1000;if(age>=2.35)distort('');else pose(action,age)}
 U.preview=preview>=0
 U.state=state;U.pose=action?Math.floor((performance.now()-t0)/70):-1
 U.mist.value=mist/100;U.wet.value=rain/100
 let p=model.advance(dt,u,v,step)
 if(preview>=0)field.preview(p,preview,cam.aspect,innerHeight)
 cam.position.set(p.x,p.y,p.z);cam.rotation.set(p.pitch,-p.yaw,p.roll,'YXZ');cam.updateMatrixWorld()
 if(state>=3){
  visibleAnchor??=mosaicVisibility(scene.children)
  alignMosaics(masks.mask,cam,layers.mask.buffer.array,visibleAnchor)
  layers.mask.buffer.needsUpdate=true
  if(state>=4){
   alignMosaics(masks.void,cam,layers.void.buffer.array,visibleAnchor)
   layers.void.buffer.needsUpdate=true
  }
 }
 U.tm.value+=dt;U.day.value=Math.max(0,Math.min(1,(20.5-clock)/3,(clock-5)/3)*(.82+.18*Math.cos((clock-12)*.43)));U.warm.value=Math.max(0,1-Math.min(Math.abs(clock-18),Math.abs(clock-6))/2);U.lamp.value=flash?1:0
 if(renderer.software){renderer.render(scene,cam,U);mount();return}
 if(flash)lamp.draw(cam)
 renderer.render(scene,cam)
 mount()
}}
}
