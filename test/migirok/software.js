import {beamTable} from './flashlight.js'
// Perspective-correct, depth-tested renderer for browsers without WebGL 2.
function outsideFog(sky,X,Z){return sky||Z>0&&X<8||X>14||X< -21||Z< -15?1:.22}
export function software(canvas,{light,largePreview,reflection,fog=outsideFog}){
 const beam=beamTable()
 const context=canvas.getContext('2d',{alpha:false}),cache=new Map()
 let W,H,pixels,frame,depth,prev=''
 let preview=false,screenW,screenH
 function resize(w,h){
 screenW=w;screenH=h
 let s=Math.min(1,Math.sqrt((preview?620000:156000)/(w*h)));W=canvas.width=Math.round(w*s);H=canvas.height=Math.round(h*s)
 frame=context.createImageData(W,H);pixels=frame.data;depth=new Float32Array(W*H);prev=''
 }
 let mist,wet,day,flash,sun,matrix,fx
 function project(p,i,u,v){
 let x=p[i],y=p[i+1],z=p[i+2],m=matrix
 return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],-(m[2]*x+m[6]*y+m[10]*z+m[14]),u,v,x,y,z]
 }
 function clip(P){
 let out=[],a=P[P.length-1]
 for(let b of P){
 if((a[2]>.045)!=(b[2]>.045)){
 let f=(.045-a[2])/(b[2]-a[2]);out.push(a.map((v,i)=>v+f*(b[i]-v)))}
 if(b[2]>.045)out.push(b);a=b
 }return out}
 function screen(p){let k=1/p[2];return [W/2+fx*p[0]*k,H/2-fx*p[1]*k,k,p[3]*k,p[4]*k,p[5]*k,p[6]*k,p[7]*k]}
 function draw(a,b,c,T,R,G,B,ny,sky,pane,wire,mask){
 let x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(W-1,Math.floor(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(H-1,Math.floor(Math.max(a[1],b[1],c[1])))
 if(x1<x0||y1<y0)return
 let bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1],det=bx*cy-by*cx;if(!det)return
 let da=cy/det,db=-cx/det,dc=-by/det,dd=bx/det,t=T.data,tw=T.width,th=T.height
 for(let y=y0;y<=y1;y++){
 let f=da*(x0-a[0])+db*(y-a[1]),g=dc*(x0-a[0])+dd*(y-a[1])
 for(let x=x0;x<=x1;x++,f+=da,g+=dc){
 let h=1-f-g;if(h<-.000003||f<-.000003||g<-.000003)continue
 let q=h*a[2]+f*b[2]+g*c[2],i=y*W+x;if(!mask&&q<=depth[i])continue
 if(mask){
  const d=Math.sin(Math.floor(x/8)*12.9898+Math.floor(y/8)*78.233)*43758.5453
  const l=1+22*(d-Math.floor(d))**2
  pixels[4*i]=pixels[4*i+1]=pixels[4*i+2]=l;pixels[4*i+3]=255;continue
 }
 let u=(h*a[3]+f*b[3]+g*c[3])/q,v=-(h*a[4]+f*b[4]+g*c[4])/q
 let j=4*(Math.floor((u-Math.floor(u))*tw)+tw*Math.floor((v-Math.floor(v))*th));if(wire){
 // Integrate fine wires over a pixel to avoid a moire pattern in the CPU path.
 const du=14/(q*fx)*Math.max(1,1/(q*1.8)),dv=6.1/(q*fx)
 const fxu=Math.abs(u*28-Math.round(u*28)),fxv=Math.abs(v*10-Math.round(v*10))
 const vert=du>.92?.129:Math.min(1,.129/du,Math.max(0,.5+(.064-fxu)/du))
 const hor=dv>.92?.066:Math.min(1,.066/dv,Math.max(0,.5+(.033-fxv)/dv))
 const k=1-(1-vert)*(1-hor),a=i*4
 for(let n=0;n<3;n++)pixels[a+n]=pixels[a+n]*(1-k)+k*(7+day*28)
 continue
 }
 if(t[j+3]<(pane?4:105))continue
 let X=(h*a[5]+f*b[5]+g*c[5])/q,Y=(h*a[6]+f*b[6]+g*c[6])/q,Z=(h*a[7]+f*b[7]+g*c[7])/q
 let L=light(X,Y,Z)
 if(sky)L=1.12;else L*=.92+.14*ny
 let l=0
 if(flash&&!sky){
  const d=((x-W/2)**2+(y-H/2)**2)/(fx*fx),dist2=(1+d)/(q*q)
  if(d<1/3&&dist2<289)l=1.56*beam[Math.round(d*3072)]/(1+.031*dist2)
 }
 if(flash&&reflection?.(X,Y,Z))l*=2.15
 if(pane){
   const a=t[j+3]/255,m=i*4,lum=.16+day*.86+l
   for(let n=0;n<3;n++)pixels[m+n]=pixels[m+n]*(1-a)+Math.min(255,t[j+n]*lum)*a
   continue
 }
 depth[i]=q;i*=4
 pixels[i]=t[j]*R*(L*(.085+day*.925+sun*.14)+l)
 pixels[i+1]=t[j+1]*G*(L*(.13+day*.87-sun*.16)+l*.97)
 pixels[i+2]=t[j+2]*B*(L*(.21+day*.74-sun*.31)+l*.86)
 if(mist||wet){
 const density=mist*fog(sky,X,Z,L)
 let veil=1-Math.exp(-density*.129/q)
 pixels[i]=pixels[i]*(1-veil)*(1-wet*.29)+veil*(5+day*156)
 pixels[i+1]=pixels[i+1]*(1-veil)*(1-wet*.22)+veil*(9+day*175)
 pixels[i+2]=pixels[i+2]*(1-veil)*(1-wet*.13)+veil*(16+day*178)
 }
 pixels[i+3]=255
 }}}
 const order=o=>o.material.defines.REDACT?3:o.material.transparent?2:+!!o.material.defines.SKY
 function render(scene,cam,U){
 if(largePreview&&preview!==U.preview){preview=U.preview;resize(screenW,screenH)}
 cam.updateMatrixWorld();matrix=cam.matrixWorldInverse.elements;fx=H*.5*cam.projectionMatrix.elements[5]
 mist=U.mist.value;wet=U.wet.value;day=U.day.value;flash=U.lamp.value;sun=U.warm.value;let code=matrix.map(n=>Math.round(n*5000)).join(',')+' '+day+flash+sun+' '+mist+' '+wet+' '+U.pose+' '+U.state;if(prev===code)return;prev=code
 depth.fill(0);pixels.fill(21)
 for(let o of scene.children.slice().sort((a,b)=>order(a)-order(b))){
 if(!o.visible)continue
 let image=o.material.uniforms.img.value.image
 if(!cache.has(image))cache.set(image,image.getContext('2d').getImageData(0,0,image.width,image.height))
 let t=cache.get(image),A=o.geometry.attributes,p=A.position.array,uv=A.uv.array,col=A.color.array,n=A.normal.array,sky=o.material.defines.SKY
 for(let i=0,k=0;i<p.length;i+=18,k+=12){
 if(sky&&cam.position.y<0&&cam.position.x<9)continue;let P=[project(p,i,uv[k],uv[k+1]),project(p,i+3,uv[k+2],uv[k+3]),project(p,i+6,uv[k+4],uv[k+5]),project(p,i+15,uv[k+10],uv[k+11])]
 if(P.every(v=>v[2]<.045)||P.every(v=>v[0]*fx< -W*.5*v[2])||P.every(v=>v[0]*fx> W*.5*v[2])||P.every(v=>v[1]*fx> H*.5*v[2])||P.every(v=>v[1]*fx< -H*.5*v[2]))continue
 if(P.some(v=>v[2]<.045))P=clip(P)
 if(P.length<3)continue
 let V=P.map(screen)
 for(let j=1;j<V.length-1;j++)draw(V[0],V[j],V[j+1],t,col[i],col[i+1],col[i+2],n[i+1],sky,o.material.transparent,o.material.defines.WIRE,o.material.defines.REDACT)
 }}
 context.putImageData(frame,0,0)}
 return {domElement:canvas,setSize:resize,setPixelRatio(){},software:true,render}
}
