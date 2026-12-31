'use strict';
// Small orthographic renderer. x right, y down, z toward the viewer.
// A rigid frame contains a scaled basis and an origin, in screen units.
const Studio=(()=>{
const PX=.59, width=248, height=488, N=width*height;
const layer=document.createElement('canvas');layer.width=width;layer.height=height;
const context=layer.getContext('2d'),frame=context.createImageData(width,height);
const pixels=new Uint32Array(frame.data.buffer),zbuf=new Float32Array(N),base=new Uint32Array(N),strokes=new Uint8Array(N);
let y0=0,id=0,lightX=.62;
const rgb=(r,g,b)=>(255<<24|b<<16|g<<8|r)>>>0;
function paint(hex){return rgb(parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4),16))}
function pal(s){return Uint32Array.from(s.split(' '),paint)}
const cream=pal('ae6160 d88369 eca275 f6bc84 ffd799 ffebbb fff3d1 fff8e1 fffdf2 fffff5'),
black=pal('231432 311934 482740 4e2c44 583848 674552 745061 916270 af7274 c47b67'),
grey=pal('1c182e 291d37 36253f 40314f 4e3b54 624861 73556b 906778 b07572 dd9578'),
orange=pal('823342 a63b31 ba502b d8672e ea7730 f98b34 ffa644 ffb858 ffd778 fff29a'),
pink=pal('963052 b63a50 d64b5f ee616a f77276 ff8886 ff9f95 ffae9a ffd4ae fff2d1'),
red=pal('671833 91223c a52636 c9312f df382a f34529 ff5737 ff7346 ff9154 ffc178'),
indigo=pal('18142a 211a36 292342 302e52 353961 424870 505c88 747398 9b8598 cda697'),
cyan=pal('162142 1d3356 28486b 325982 467ca0 6299ad 80bbbf b6d8ce f5e4ba fff9cf'),
rice=pal('9f5650 c9815c d8a16f e0b781 f7d396 ffe9b4 fff2cb fffbdf fffff0 ffffff'),
milk=pal('8e5158 99575b af7370 c9907e f9b88d ffda9b ffebc7 fff3d8 fffbe3 fffff8'),
golden=pal('712031 963428 c35023 d36f1c ec991a ffb520 ffd447 ffe271 fff599 ffffd8'),
jade=pal('254042 355537 507337 5a8c32 7bac3b 90c049 afcf50 d0e467 f9f481 fffdb5'),
timber=pal('702a2a 833225 a74828 c25c2d d47e41 e69a51 fcba6a ffc979 ffdb93 ffe8b0'),
oak=pal('502133 77342e 90402b a54f30 b66634 ce7937 dd8c40 f49e4d ffb66e ffdb88'),
fish=[
pal('951e2a ae2925 c13120 d84324 f1512a ff632e ff7c40 ff9150 ffaa68 ffc183'),
pal('7e1635 941c35 aa1d31 c82339 df2e3e f53948 f84c57 ff6368 ff7a78 ff9e90'),
pal('a61f37 c13042 d83d42 ec5246 fc6550 ff826d ff9380 ffa492 ffb9a0 ffc6a9')],
fat=[pal('96342c b8452e d3653b e77946 f89c64 ffbc7e ffd69a ffe2b4 fff2c4 fffbdd'),pink,milk],
pupil=pal('180f22 1f1222 1f1120 281526 291524 361925 3e1c2a 452032 632e38 74342c'),
shine=pal('ffcc9a ffeeb9 fffcd4 fffff2 fffff5 fffff5 fffff5 fffff5 fffff5 fffff5'),
lineColor=[0,paint('411c2b'),paint('742e2b'),paint('9f5b43'),paint('cd8c64'),paint('562535'),paint('b04432'),paint('563335'),paint('9c5254')];
const identity=[1,0,0,0,1,0,0,0,1,0,0,0];
function group(m,x=0,y=0,z=0,ax=0,ay=0,az=0,s=1){
let X=sin(ax),Y=sin(ay),Z=sin(az),A=cos(ax),B=cos(ay),D=cos(az);
let a=D*B,b=Z*B,d=-Y,e=D*Y*X-Z*A,f=Z*Y*X+D*A,h=B*X,j=D*Y*A+Z*X,l=Z*Y*A-D*X,n=B*A;
let t=new Float64Array(12);
for(let i=0;i<3;i++){
let u=m[i],v=m[i+3],w=m[i+6];
t[i]=(u*a+v*b+w*d)*s;t[i+3]=(u*e+v*f+w*h)*s;t[i+6]=(u*j+v*l+w*n)*s;
t[i+9]=u*x+v*y+w*z+m[i+9]}
return t}
function place(x,y,z=0,ax=0,ay=0,az=0,s=1){return group(identity,x,y,z,ax,ay,az,s)}
function pos(m,x=0,y=0,z=0){return [m[9]+x*m[0]+y*m[3]+z*m[6],m[10]+x*m[1]+y*m[4]+z*m[7],m[11]+x*m[2]+y*m[5]+z*m[8]]}
function begin(){zbuf.fill(-10000);base.fill(0);strokes.fill(0);y0=round(H*.56-height/(2*PX))}
function end(){
for(let i=width;i<N-width;i++){
let value=base[i],d=zbuf[i],left=zbuf[i-1],up=zbuf[i-width],right=zbuf[i+1],down=zbuf[i+width];
if(!value){
if(left>-9999||up>-9999||right>-9999||down>-9999)value=lineColor[1]
}else{
let gap=max(left,up,right,down)-d;
if(gap>8){let nb=left>=d+gap?i-1:up>=d+gap?i-width:right>=d+gap?i+1:i+width;value=lineColor[strokes[nb]]||value}
else if(down===-10000||left===-10000)value=lineColor[strokes[i]]||lineColor[1];
}
pixels[i]=value}
context.putImageData(frame,0,0);
c.drawImage(layer,-width/(2*PX),y0,width/PX,height/PX)}
function shade(nx,ny,nz,gloss=0){
let length=1/sqrt(nx*nx+ny*ny+nz*nz);
let v=(lightX*nx-.69*ny+.41*nz)*length;
let r=nz*length;
let n=cl(4.75+4.35*v,0,9)|0;
if(r<.32&&v>.12)n=min(9,n+2);
if(gloss>0&&(.40*nx-.437*ny+.806*nz)*length>1-gloss)return 9;
return n}
function ball(m,x0,y1,z0,rx,ry,rz,color,edge=1,gloss=0,texture=null){
let x=(m[9]+m[0]*x0+m[3]*y1+m[6]*z0)*PX+width/2,y=(m[10]+m[1]*x0+m[4]*y1+m[7]*z0-y0)*PX,z=m[11]+m[2]*x0+m[5]*y1+m[8]*z0;
let a=m[0]*rx,b=m[1]*rx,d=m[2]*rx,e=m[3]*ry,f=m[4]*ry,h=m[5]*ry,j=m[6]*rz,l=m[7]*rz,n=m[8]*rz;
let xx=a*a+e*e+j*j,yy=b*b+f*f+l*l,xy=a*b+e*f+j*l,zx=a*d+e*h+j*n,zy=b*d+f*h+l*n;
let det=xx*yy-xy*xy,ix=yy/det,iy=xx/det,ixy=-xy/det;
let u=zx*ix+zy*ixy,v=zx*ixy+zy*iy,dep=sqrt(max(.001,d*d+h*h+n*n-u*zx-v*zy));
let dx=sqrt(xx)*PX,dy=sqrt(yy)*PX;
let xmin=max(1,Math.ceil(x-dx)),xmax=min(width-2,floor(x+dx)),ymax=min(height-2,floor(y+dy));
let inv=1/(m[0]*m[0]+m[1]*m[1]+m[2]*m[2]);
for(let i=max(1,Math.ceil(y-dy));i<=ymax;i++){
let Y=(i-y)/PX,idx=i*width+xmin;
for(let k=xmin;k<=xmax;k++,idx++){
let X=(k-x)/PX,gx=ix*X+ixy*Y,gy=iy*Y+ixy*X,p=1-X*gx-Y*gy;
if(p<0)continue;
let root=sqrt(p),delta=u*X+v*Y+dep*root,D=z+delta;
if(D<=zbuf[idx])continue;
let C=color,sh=shade(dep*gx-root*u,dep*gy-root*v,root,gloss);
if(texture){
let sx=inv*(X*m[0]+Y*m[1]+delta*m[2]),sy=inv*(X*m[3]+Y*m[4]+delta*m[5]),sz=inv*(X*m[6]+Y*m[7]+delta*m[8]);
C=texture(sx,sy,sz,sh);if(!C)continue
}
base[idx]=C[sh];zbuf[idx]=D;strokes[idx]=edge;
}
}}
function bead(m,x,y,z,r,col,edge=1){ball(m,x,y,z,r,r,r,col,edge)}
// Barycentric z and uv interpolation. Vertices carry local position for cuts and surface patterns.
function tri(A,B,C,pal,edge,texture){
let x=A[0],y=A[1],z=A[2],a=B[0]-x,b=B[1]-y,u=C[0]-x,v=C[1]-y,f=B[2]-z,j=C[2]-z;
let d=a*v-b*u;
if(abs(d)<.025)return;
let sh=shade((b*j-f*v)*PX/d,(f*u-a*j)*PX/d,1);
let x0=max(1,Math.ceil(min(x,B[0],C[0]))),x1=min(width-2,floor(max(x,B[0],C[0]))),
ymin=max(1,Math.ceil(min(y,B[1],C[1]))),ymax=min(height-2,floor(max(y,B[1],C[1])));
let inv=1/d;
for(let i=ymin;i<=ymax;i++){
let idx=i*width+x0;
for(let k=x0;k<=x1;k++,idx++){
let r=((k-x)*v-(i-y)*u)*inv,s=((i-y)*a-(k-x)*b)*inv;
if(r<-.0001||s<-.0001||r+s>1.0001)continue;
let depth=z+f*r+j*s;if(depth<zbuf[idx])continue;
let col=pal;
if(texture){let q=1-r-s;col=texture(A[3]*q+B[3]*r+C[3]*s,A[4]*q+B[4]*r+C[4]*s,A[5]*q+B[5]*r+C[5]*s,sh);if(!col)continue}
base[idx]=col[sh];zbuf[idx]=depth;strokes[idx]=edge
}}}
function vertex(m,x,y,z){let a=pos(m,x,y,z);return [a[0]*PX+width/2,(a[1]-y0)*PX,a[2],x,y,z]}
function surface(m,n,h,point,pal,edge=1,texture=null){
let last;for(let j=0;j<=h;j++){let row=[];
for(let i=0;i<=n;i++){
let p=point(i/n,j/h);row.push(vertex(m,p[0],p[1],p[2]));
if(i&&j){tri(last[i-1],row[i-1],row[i],pal,edge,texture);tri(last[i-1],last[i],row[i],pal,edge,texture)}
}last=row}}
function band(m,rings,pal,edge,texture=null,n=42){
surface(m,n,rings.length-1,(a,b)=>{let [x,y,z,shift=0]=rings[round(b*(rings.length-1))],r=a*TAU;return [sin(r)*x,y,cos(r)*z+shift]},pal,edge,texture)}
function capsule(m,P,Q,r,col,edge=1){
let p=pos(m,...P),q=pos(m,...Q),x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],l=hypot(x,y,z);
let frame=place(p[0]+x/2,p[1]+y/2,p[2]+z/2,Math.asin(z/(l||1)),0,atan2(-x,y));
let w=r*hypot(m[0],m[1],m[2]);ball(frame,0,0,0,w,l*.55+w*.35,w,col,edge)}
function string(m,arr,r,col,edge=0){
for(let i=1;i<arr.length;i++)capsule(m,arr[i-1],arr[i],r,col,edge)}
const sakura=pal('72263e 863453 9b3b58 c74b68 e3587d ef7399 f991aa fca7b7 ffd3be ffe6ce'),
leaf=pal('28413a 315842 44683a 538039 75a338 8ebd48 aed85e c7e379 def898 fbfbaa'),
slate=pal('283349 35435a 4b5870 596680 798698 8fa2ac a3b7bf c6d4ce d9ddd1 f7e5c6'),
tabby=pal('252031 332639 403449 524256 605562 726477 887987 988890 b09a9f d8b6a0'),
rust=pal('803235 933232 ad3e23 b44c29 d25c28 e97733 f28b44 f99e53 ffb069 ffc48c');
const coatBase=()=>[cream,orange,slate,grey,milk,nightFur][coatId];
const stripe=()=>[orange,rust,tabby,black,tabby,slate][coatId];
const nightFur=pal('17142c 222040 272745 302d56 3b3763 4b4977 5c5789 70699a 877aa5 a093bd');
const moonlight=pal('be764d cc864a dfa04c f0b957 ffc761 ffd87d ffe499 ffedb6 fff5d1 fffae7');
const earColor=d=>coatId===4?(d>0?tabby:milk):coatId?coatBase():d<0?orange:grey;
const uniform=()=>[indigo,sakura,rice,leaf,red,cyan][suitId];
const trim=()=>[cyan,golden,indigo,jade,golden,rice][suitId];
const looseFur=()=>coatId?[coatBase(),stripe(),cream,stripe(),coatBase()]:[orange,grey,black,grey,cream];
function hat(m){
 if(suitId===4){
  let cap=group(m,0,-66,24,.02,.06,-.14);
  ball(cap,0,-8,0,88,37,65,red);
  ball(cap,0,-2,44,82,9,47,red);
  ball(cap,0,-22,58,19,17,5,golden,1);
  patch(cap,0,-20,62,1.5,cream)
 }else if(suitId===5){
  let b=group(m,0,-53,0,-.05,0,.04);
  band(b,[[96,-14,71],[102,1,79],[109,14,84]],cyan,1,(x,y)=>abs(y)<5?milk:cyan);
  for(let i of [-1,1]){
    ball(b,i*104,12,29,22,37,31,indigo);ball(b,i*112,12,43,16,24,20,cyan);
    bead(b,i*112,14,60,8,golden,2)
  }
 }else if(suitId===1){
  let comb=group(m,79,-51,44,-.02,.6,.18);
  for(let i of [-1,1])string(comb,[[0,0,6],[i*12,23,8],[i*14,41,7]],2,golden);
  for(let i of [-1,1])bead(comb,i*14,41,9,5,sakura);
  for(let [x,y,r] of [[21,14,.64],[-19,-14,.6],[0,0,1]]){
   let flower=group(comb,x,y,9+r*10,0,0,.05,r);
   for(let j=0;j<5;j++){
    let petal=group(flower,0,0,0,0,0,TAU*j/5);
    ball(petal,0,-14,2,11,14,7,sakura,2);ball(petal,0,-9,8,4,7,1,milk,0)
   }
   bead(flower,0,0,8,8,golden,2)
  }
 }else if(suitId===2){
  let cap=group(m,0,-75,13,.01,0,-.09);
  band(cap,[[0,-45,0],[51,-42,47],[71,-33,69],[77,-23,72],[65,-8,64],[62,3,66]],rice,1,(x,y)=>y>-14?indigo:rice);
  ball(cap,0,-43,0,9,4,9,indigo);
  ball(cap,0,-4,69,18,18,6,golden,1);ball(cap,0,-4,74,14,14,4,indigo);patch(cap,0,-2,79,1.15,golden)
 }else if(suitId===3){
  let hood=group(m,0,-42,0,-.09,0,0);
  ball(hood,0,-11,3,112,55,85,leaf,1);
  for(let i of [-1,1]){
   let eye=group(hood,i*47,-51,34,0,.25*i,0);
   bead(eye,0,0,0,26,leaf);ball(eye,0,-1,11,19,19,14,rice);ball(eye,0,-2,23,10,12,5,pupil);
   bead(eye,-3,-6,28,3,shine,0);
   ball(hood,38*i,-20,80,10,5,3,pink,0)
  }
  string(hood,[[-24,-22,85],[-9,-17,89],[9,-17,89],[24,-22,85]],2.6,black)
 }
}
function scarf(m){
 if(diary.wear&&['title','closet',...activeModes].includes(mode)){
   const clr=yarnPalettes[diary.scarf||0];
   // Keep the top tucked under the chin and wrap a ribbed band round the neck.
   const wrap=group(m,0,-23,2,0,0,-.035);
   function at(u,v=0,depth=0){
     return [61*sin(u),16-16*u*u+v,60*cos(u)+depth]
   }
   const loop=Array.from({length:21},(_,j)=>at((j-10)*.117));
   string(wrap,loop,13,clr,1);
   for(let j=-8;j<=8;j++){
     let u=j*.131;
     string(wrap,[at(u-.046,-6,11),at(u,1,13),at(u+.052,-5,11)],1.85,j%3===0?milk:clr,0)
   }
   const knot=group(wrap,31,13,55,0,.22,-.22);
   string(knot,[[0,2,1],[1,13,1],[6,24,1]],10,clr,2);
   for(let j=-1;j<=1;j++)string(knot,[[6+j*6,27,3],[8+j*7,35,5]],2.2,clr,1);
   string(knot,[[-3,20,10],[4,21,12],[13,19,10]],1.8,milk,0);
   ball(knot,0,0,4,14,13,13,clr,1);
   return
 }

 if(suitId===0||suitId>=4)return;
 let neck=group(m,0,6,43);
 if(suitId===3){
  string(neck,[[-49,-6,0],[0,16,16],[49,-6,0]],8,leaf);
  bead(neck,0,18,20,10,golden,2);return
 }
 let color=suitId===2?red:sakura;
 for(let i of [-1,1]){
  let bow=group(neck,0,13,11,0,0,-i*.32);
  ball(bow,15*i,0,0,17,11,7,color,2);
  ball(bow,0,16,-2,6,15,5,color,1)
 }
 bead(neck,0,14,19,10,suitId===1?golden:red,2)
}
function ear(m,d){
let twitch=mode==="gulp"?.23*sin(PI*cl((age-.32)/1.28))*sin((age-.32)*16+d*.45):0;
let b=group(m,d*77,-56,-6,.06,d*.14,d*(.31+twitch));
let surf=(u,v)=>[(u-.5)*78*(1-v*.93),10-77*v,(-abs(u-.5)*34+22)*(1-v)];
surface(b,6,4,surf,earColor(d),1);
surface(b,6,4,(u,v)=>{let p=surf(u,v);p[2]=-p[2]-1;return p},earColor(d));
surface(b,8,4,(u,v)=>{let p=surf(.19+.62*u,.12+v*.62);p[2]+=2;return p},pink,2);
ball(b,0,-65,0,6,6,4,earColor(d))
}
// All markings follow the head's local surface, including in small previews.
function milkCoat(x,y,z){
  // A rounded tabby patch at one ear, and two drops at the opposite temple.
  const u=x+.32*(y+42),v=y-.12*(x-76);
  const edge=1+.04*sin(.25*x+.17*y)+.023*sin(.35*y-.24*x);
  if(((u-83)/43)**2+((v+57)/41)**2<edge ||
     ((u-72)/29)**2+((v+35)/23)**2<edge)return tabby;
  if(((x+84)/19)**2+((y+37)/17)**2<edge||
     ((x+62)/7)**2+((y+24)/7)**2<edge)return tabby;
  return milk
}
function nightCoat(x,y,z){
  const a=abs(x);
  if(y>1+13*cos(.03*x)+3*cos(.081*x)+2*sin(.15*x)||((a-45)/23)**2+((y-18)/22)**2<1)return cream;
  if(z>0&&y<0){
    const dx=abs(x+17),dy=abs(y+19);
    if(dx+dy*.8<7.2||dx<2.5&&dy<12||dy<2&&dx<10)return moonlight;
    if(abs(x-13)+abs(y+29)<4||abs(x+43)+abs(y+27)<3.1)return milk
  }
  return nightFur
}
function calico(x,y,z){
if(coatId===4)return milkCoat(x,y,z);
if(coatId===5)return nightCoat(x,y,z);
if(coatId){
  let a=abs(x);
  if(y>17||a<max(0,13+y*.49)+3*sin(y*.12))return cream;
  if(coatId===3)return grey;
  if(y<-12&&abs(a-32-.36*y)<6&&y<-19-a*.11||y<-9&&abs(a-54+.19*y)<6&&y<-12-a*.06)return stripe();
  if(a>75&&abs(y+11+(a-78)*.3)<5||a>87&&abs(y-3+(a-83)*.16)<4)return stripe();
  return coatBase()
}
if(y>7)return cream;
if(x<0){
if((x+74)**2+(y+51)**2*.92<3300+130*sin(y*.21)&&x+y*.54<-27)return orange;
if((x+31)**2+(y+44)**2<820)return orange}
else if((x-74)**2+(y+56)**2*.86<3480+160*sin(x*.16)||(x-38)**2+(y+63)**2<1330)return grey;
return cream}
function eye(m,i,mood,hunger,glance){
let e=group(m,i*45,13,76,0,i*.34,0);
if(mood==='feral'||mood==='spit'){
  ball(e,0,0,2,16,18,7,pupil,1);
  ball(e,0,0,6,13,15,6,golden,1,.02);
  ball(e,0,0,12,3.7,15,3,pupil,0);
  ball(e,-5,-7,15,3,3,2,shine,0)
}else if(mood==='joy'||mood==='lick'||mood==='blink'||(mood==='wink'&&i===1)){
let amount=mood==='blink'?0:8;
string(e,[[-13,3,4],[-7,3-amount*.82,5],[0,3-amount,5],[8,3-amount*.83,5],[14,3,4]],3.3,pupil)
}else if(mood==='mad'){
string(e,[[-14,2+i*6,8],[0,2,8],[14,2-i*6,8]],3.4,pupil);
ball(e,0,6,4,6,6,4,pupil)
}else{
let r=12+7*hunger;
ball(e,0,0,2,r+2,r+4,7,black,1);
ball(e,glance*1.8,-1,5,r,r+1,7,pupil,1);
ball(e,glance*1.8,7+hunger*3,9,r*.57,4,2,orange,0);
ball(e,-3+glance,-6,13,4.4,4.7,2,shine,0);bead(e,6,3,13,2.4,shine,0);
if(hunger>.6){ball(e,2,0,15,1.6,7,2,golden,0);ball(e,2,0,15,6,2,2,golden,0)}
}}
function patch(m,x,y,z,r,col){
ball(m,x,y,z,5*r,3.6*r,1.8,col,0);
ball(m,x,y-2*r,z,3*r,3*r,1.8,col,0);
for(let i=-1;i<=1;i++)ball(m,x+i*4.8*r,y-7*r+abs(i)*2*r,z,1.75*r,2.2*r,2,col,0)}
function face3(m,mood,look,hunger,lick){
ear(m,-1);ear(m,1);
ball(m,0,0,0,113,90,87,cream,1,0,calico);
for(let i of [-1,1]){
ball(m,65*i,27,12,52,39,56,cream,0);
let cheek=group(m,i*72,32,64,-.2,i*.58,i*.05);
ball(cheek,0,0,0,16,7.5,2,pink,0);
for(let j=-1;j<=1;j++)ball(cheek,6*j,-1,2,1.5,3,1,milk,0);
for(let j=0;j<3;j++)string(m,[[i*96,31+7*j,53],[i*114,29+10*j,52],[i*(135-5*j),24+17*j,48]],2.35,black,0);
eye(m,i,mood,hunger,look)
}
let mu=group(m,0,30,81,-.34,0,0);
let open=['joy','lick','bite','feral','spit'].includes(mood);
if(open){
let r=mood==='bite'||mood==='spit'?24:13;ball(mu,0,15,1,r+1,r,5,pupil,2);
ball(mu,0,19+lick*9,7,r*.78,7+lick*12,4+lick*6,pink,0,.03);
if(lick>.48)ball(mu,0,22+lick*11,18,1.6,5,1,red,0)
}
for(let i of [-1,1]){
ball(mu,i*10,-1,0,16,11,8,cream,0);
string(mu,[[0,0,10],[i*5,5,10],[i*11,6,10],[i*16,2,10]],2.6,black)}
ball(mu,0,-5,10,6.5,4.3,3,black,1);
ball(mu,0,-6,13,4,2,1,pink,0);
// Hachimaki follows the skull. Its crest is a separate relief.
if(suitId)return hat(m);
let wrap=group(m,0,-52,0,-.07,0,-.05);
band(wrap,[[82,-17,63],[89,-15,68],[99,0,78],[108,14,83],[102,17,77]],milk,2,(x,y)=>abs(y)>10&&abs(y)<14?red:cream);
ball(wrap,0,0,79,21,20,6,red,2);patch(wrap,0,4,86,1.65,cream);
let knot=group(wrap,-95,0,-20,.25,.42,.42);
ball(knot,-10,-12,0,26,12,10,red,2);ball(knot,-10,13,0,28,11,11,red,2);bead(knot,0,0,9,13,red,2)
}
// One continuous curved coat. Patches are anchored to the tail, not the screen.
function tailCoat(bottom,scale){
  let m=place(80,bottom-4,-159,0,0,0,scale);
  let wag=mode==='title'?homeAct().pat:0;
  function path(u){
    return [wag*20*u*u*sin(t*18)+74*sin(1.95*u)+8*u+6*u*u*sin(t*1.65),-17-110*u*u-13*u*sin(t*1.83+.46*u)]
  }
  function furPoint(a,u){
    let [x,y]=path(u),[x1,y1]=path(u+.001),L=hypot(x1-x,y1-y);
    let r=(16+7*sin(u*PI))*sqrt(max(0,1-cl((u-.89)/.11)**2));
    let ang=TAU*a;
    r+=.87*sin(ang*5+u*33)*sin(PI*u);
    let lateral=r*sin(ang);
    return [x+(y-y1)/L*lateral,y+(x1-x)/L*lateral,r*cos(ang)]
  }
  function calicoTail(x,y,z){
    if(coatId){
      let q=y-x*.44+sin(x*.09)*4;
      if(q<-148)return coatId===3?cream:stripe();
      if(coatId===3)return grey;
      return sin(q*.185+z*.067)> .42?stripe():coatBase()
    }
    let edge=sin(y*.23+x*.13)*2+sin(x*.4)*1.3;
    if(((x-85)/21)**2+((y+83+.55*(x-85))/30)**2<1+.044*edge)return grey;
    if(((x-52)/22)**2+((y+40+.77*(x-52))/24)**2<1+.035*edge)return orange;
    if(((x-65)/13)**2+((y+115)/15)**2<1+.065*edge)return orange;
    if(y>-32+edge&&x<35)return grey;
    return cream
  }
  surface(m,25,44,furPoint,cream,1,calicoTail)
}
function chef(home){
const h=mode==='serve'?cl(age/4.8):0;
const striking=mode==='punch',wild=mode==='boom'&&age>1.06;
const lick=mode==='lick'||wild,smash=striking||mode==='boom';
const pressing=mode==='knead'&&drag;
const pressMood=pressing?expression(force()):'',angry=pressMood==='mad';
const coughing=mode==='dress'&&hairball,cough=coughing&&age<.33;
let mood=smash?'feral':pressing?pressMood:coughing?(cough?'spit':'feral'):lick?'lick':mode==='gulp'&&age<.44?'bite':mode==='sent'||mode==='gulp'||mode==='plate'||mode==='dress'||home&&t%6>5.25?'joy':t%4.4>4.21?'blink':'';
let tongue=lick?max(0,sin((age-.07)*22.4))*(mode==='boom'?1:cl((1.04-age)*15)):0;
let glance=mode==='slice'&&drag?cl(drag.X/115,-1,1):home?sin(t*1.08):mode==='knead'?arm:0;
let tilt=home?.062*sin(t*1.4):lick?-.102*arm:angry?.034*sin(t*60):mode==='dress'&&fur&&age<.3?.119*tuftDir*sin(age*32):.025*sin(t*2);
let yaw=home?.25*sin(t*.98):lick?.19*arm:mode==='groom'&&drag?.16*arm:.095*glance;
let lean=home?.045*sin(t*1.2):mode==='groom'?-.093:lick?-.18:-.105-h*.12;
let sc=min(1.06,H/800),cy=home?H*.472:H*.397;
let headLift=18*sc;
let bob=(striking?-10*sin(PI*age/swingTime):mode==='boom'?14*(1-ease(age/.24)):0)+sin(t*2.85)*2+(mode==='gulp'?44*sin(cl(age/.4)*PI):0)+h*12+(mode==='knead'?force()*10:0);
let bottom=home?H*.622:H*.539;
if(mode==='title'){
  let {loaf,pat,bonk,snack,state,d}=homeAct();
  if(bonkLocked()&&!bonk){
    mood=d<.83?'feral':'mad';
    tilt=-homeSide*.084;glance=-homeSide;yaw=-.23*homeSide;lean=.04
  }else if(loaf||pat||bonk||snack){
    bob+=loaf*(42+sin(3*t)*3)+pat*sin(11*d)*4+snack*12;
    mood=bonk?'feral':snack?(d>.62?'bite':''):loaf?'blink':'joy';
    yaw*=.25;tilt+=pat*.17*homeSide+loaf*.065;lean-=snack*.18
  }
}
let jacket=place(0,bottom,-72,0,0,0,sc);
jacket[0]*=home?.82:.89
band(jacket,[[64,-99,49],[86,-84,54],[101,-42,62],[106,3,63],[103,10,61],[0,10,0]],uniform(),1,(x,y,z)=>{
if(z<=0)return uniform();

if(y< -15&&abs(x)<(-y-15)*.93)return cream;
if(abs(x+y+15)<12||abs(x-y-15)<12&&y<-15)return abs(x+y+15)<4||abs(x-y-15)<4?cream:trim();
if(suitId===2&&y>-12)return uniform();
if(suitId===1&&sin(.19*x+y*.06)*cos(.24*y)>.7)return milk;
if(abs(x)>55&&sin(.16*x)*sin(y*.26)>.76)return trim();
return uniform()});
tailCoat(bottom,sc);
let neck=place(0,cy+84*sc,-8,0,0,0,sc);
band(neck,[[50,-34,34],[43,-11,35],[40,2,36],[32,10,32],[18,18,26],[0,24,2]],cream,3,(x,y,z)=>{
  if(y<-6)return milk;
  return cream
});
for(let i of [-1,1]){
  let collar=group(neck,0,0,0,0,0,0);
  string(collar,[[i*44,-2,19],[i*31,9,28],[i*15,20,23],[0,27,12]],5.5,trim(),5);
}

scarf(neck);
let shift=mode==='knead'?arm*(force()-release*pressedForce):0;
let m=place(h*sin(t*31)*4+shift*12,cy-headLift+bob+(cough?sin(age*PI/.33)*13:0),18,lean,yaw,tilt+shift*.077,sc);
face3(m,mood,glance,h,tongue)
}
// The arm uses a shallow projected depth ramp. Large changes between
// neighboring pixels inside a long limb must not trigger silhouette ink.
const sleeveBlue=pal('343154 3e3e68 474877 505484 596090 676c9c 7b7eaa 9591af bca3ad e8b599');
function reach(x,y,z,side){
  let sc=min(1.04,H/800),ax=side*78*sc,ay=catY+61*sc;
  let bx=side*83*sc+.22*(x-side*78*sc),by=min(y-15,catY+110*sc);
  let w=20*sc;
  let shoulder=[ax,ay,-19],elbow=[bx,by,54];
  capsule(identity,shoulder,elbow,26*sc,(suitId?uniform():sleeveBlue),5);
  bead(identity,...elbow,24*sc,(suitId?uniform():sleeveBlue),5);
  // Project the sleeve in layers, keeping its surface normal independent of reach.
  let dx=x-bx,dy=y-3-by,L=hypot(dx,dy);
  let cuffX=bx+dx*.24,cuffY=by+dy*.24;
  let cz=z-42;
  capsule(identity,elbow,[cuffX,cuffY,cz-24],24*sc,(suitId?uniform():sleeveBlue),0);
  if(L>18){
    bead(identity,cuffX,cuffY,cz-15,23*sc,trim(),5);
    let rod=place((cuffX+x)*.5,(cuffY+y-3)*.5,cz,0,0,atan2(-dx,dy));
    ball(rod,0,0,0,w,L*.39+w*.66,w,cream,3);
    bead(identity,cuffX,cuffY,cz,19*sc,cream,3)
  }
}
function paw(x,y,z,size,side,roll=0,squish=0,tilt=0,sleeve=true,frame=null){
let m=frame||place(x,y,z,roll,side*.12,tilt,size/90),a=1+squish*.19;
if(sleeve&&mode!=='title'&&mode!=='closet'){reach(x,y,z,side)}
else if(sleeve){
let sizeRatio=min(1.06,H/800),shoulder=[side*60*sizeRatio,H*.555,-38],elbow=[side*74*sizeRatio,y-20,36];
capsule(identity,shoulder,elbow,22*sizeRatio,uniform());
bead(identity,...elbow,21*sizeRatio,uniform());
let wrist=[x+side*6,y-8,z-8];capsule(identity,elbow,wrist,19*sizeRatio,cream);
let cuff=elbow.map((u,i)=>mix(u,wrist[i],.23));
capsule(identity,elbow,cuff,21*sizeRatio,trim(),1)}
ball(m,0,0,0,39*a,34-squish*8,29,cream,1);
for(let j=-1;j<=1;j++){
let b=group(m,j*24*a,-18+abs(j)*5,2,.05,j*.14,j*.17);
ball(b,0,0,0,18*a,20-4*squish,22,cream,3);
ball(b,0,-5,20,9*a,10-2*squish,5,pink,8,.03);
ball(b,-2,-9,25,3.4,1.7,1,milk,0)}
ball(m,0,11,26,20*a,12,6,pink,8,.025);ball(m,0,5,28,13,9,6,pink,0);
ball(m,-8,6,34,4,2,1,milk,0)
}
// The counter has a separate, steeper viewing angle than the portrait.
function table(x,y,z,angle=-.53,yaw=0,scale=1){
return group(place(x,y,z,angle,0,0,scale),0,0,0,0,yaw,0)}
function block(m,w,h,d,r,col,edge,tex){
let steps=[[0,r],[r*.21,r*.35],[r*.65,r*.055],[r,0],[h-r,0],[h-r*.6,r*.06],[h-r*.2,r*.3],[h,r]];
function rim(a,inset){let t=round(a*24)%24,j=floor(t/6),b=PI/2*(j+(t%6)/5);
return [(j===0||j===3?1:-1)*(w-r)+cos(b)*(r-inset),(j<2?1:-1)*(d-r)+sin(b)*(r-inset)]}
surface(m,24,7,(a,b)=>{let [y,inset]=steps[round(b*7)],p=rim(a,inset);return [p[0],y,p[1]]},col,edge,tex);
for(let y of [0,h])surface(m,1,1,(a,b)=>[(2*a-1)*(w-r),y,(2*b-1)*(d-r)],col,edge,tex)}
function topWood(x,y,z){
if(y>3)return y>15?oak:timber;
let q=z+sin(x*.031+z*.046)*1.6+sin(x*.007+z*.025)*7;
if(abs(q+40)<.72||abs(q-44)<.74)return oak;
if(cos(q*1.62+sin(x*.027))>.91&&sin(x*.034+z*6)>.32)return oak;
return timber}
function chopping(m){
block(m,178,23,132,11,timber,2,topWood);
for(let i of [-1,1])for(let j of [-1,1])ball(m,146*i,20,j*97,18,12,15,oak,1);
let seal=group(m,144,-.3,99,-PI/2,.05,0,1.55);patch(seal,0,0,0,1,oak)
}
function platter(m,r){
let b=group(m,0,0,0,0,0,0,r/140);
band(b,[[0,9,0],[105,12,81],[128,7,98],[141,-1,107],[140,-7,106],[137,-10,103],[130,-10,97],[125,-8,92],[107,0,78],[0,0,0]],milk,5,(x,y,z)=>{
let r=hypot(x,z*1.35);
if(y>5)return indigo;
if(r>136||r<=131&&r>=124||r>103&&r<=107)return cyan;
if(r>132&&r<135)return golden;
if(r>110&&r<119&&cos(atan2(x,z*1.35)*35)>.18)return indigo;
return milk})
}
function pattern(kind,x,y,z,s){
let q=(x+abs(z+16)*.41+sin(z*.056+x*.011)*2+y*.65+sin(x*.27+z*.09)*1.1)/32;
q-=floor(q);
let w=kind===0?.16:kind===1?.048:.13+.033*sin(x*.051+z*.023)+.022*cos(z*.096-y*.11);
if(s>=7&&sin(.43*x+.15*z)>.74&&sin(.63*z+.15*x)>.42)return shine;
if(q<w)return fat[kind];
if(q<w+.04&&kind!==1)return fish[2];
return fish[kind]}
// Split the same textured fillet into persistent sections. Keep the uncut
// side fixed under the next guide, then fan out the finished slices.
const seared=pal('7b2e26 8a3525 a94e27 c3652f d87f3e e99049 f5a155 ffa95d ffb675 ffd793');
const grill=pal('482035 572234 6a2b2b 7d3226 8a3e24 9a4826 ac502e b96533 c57d45 d68b4b');
function filet(m,kind,whole=false,steak=false){
  let n=whole?0:strokesDone.length,last=cl((t-lastSlash)/.24),spread=ease(last);
  let finish=!whole&&mode==='sliced'?ease(age/.46):0;
  const edges=[{x:-143,tilt:0},...(whole?[]:strokesDone),{x:143,tilt:0}];
  const tex=(x,y,z,sh)=>{
    if(!steak)return pattern(kind,x,y,z,sh);
    if(y>-38&&y<-6&&abs(x)<134)return pattern(kind,x,y,z,sh);
    if(y>-38)return seared;
    let u=x+z*.72+sin(z*.12),v=x-z*.72+sin(x*.13);
    let crisp=sin(x*.57)*sin(z*.74);
    if(abs(sin(u*.071))<.22+.055*crisp||abs(sin(v*.071))<.16)return grill;
    if(crisp>.86)return fat[0];
    return seared
  };
  let pieces=[];
  for(let i=0;i<=n;i++){
    let L=edges[i],R=edges[i+1],mid=.5*(L.x+R.x);
    let shift=-(max(0,n-1-i)+ (i<n?spread:0))*6.4 + n*finish*3.2;
    let wobble=i===n-1?sin(PI*last):0;
    let yaw=(i<n?-.032:0)+finish*.093*(i-n*.5);
    let pivot=group(m,mid+shift,-wobble*6,finish*6*(i%2?1:-1),0,yaw,wobble*.062+finish*.04);
    let part=group(pivot,-mid,0,0);
    if(!whole)shadow(part,mid-5,6,(R.x-L.x)*.5+3,85,.44,6);
    pieces.push(part)
  }
  for(let i=0;i<=n;i++){
    const L=edges[i],R=edges[i+1],part=pieces[i],nd=max(3,round((R.x-L.x)/14));
    function edge(line,p,v){
      let x=line.x;
      if(abs(x)===143)return x*(1-.047*v*v)-Math.sign(x)*(12*p*p+3*v*v);
      return x+line.tilt*(v*42+20-p*41)
    }
    function pt(u,p,v){
      let x=mix(edge(L,p,v),edge(R,p,v),u);
      let y=p*(-50+2.3*cos(x*.049+v)+2*sin(x*.024)+4*v*v);
      return [x,y,v*81]
    }
    surface(part,nd,10,(u,v)=>pt(u,1,2*v-1),fish[kind],2,tex);
    for(let j of [0,1]){
      surface(part,nd,3,(u,p)=>pt(u,p,2*j-1),fish[kind],2,tex);
      surface(part,3,10,(p,v)=>pt(j,p,2*v-1),fish[kind],2,(x,y,z,s)=>pattern(kind,z*.74,y,x,s))
    }
  }
}
// Fold the wrist in toward the muzzle with the pads facing the chef.
function tucked(side,p,crumb=false){
  let size=min(1.04,H/800),cx=side*mix(67,10,p)*size;
  let cy=catY+size*mix(129,83,p)+sin(t*(p?22:3)+side)*1.6;
  let shoulder=[side*85*size,catY+53*size,-32],
      elbow=[side*86*size,catY+(107-3*p)*size,30],
      cuff=[side*mix(75,42,p)*size,catY+(113-12*p)*size,88];
  capsule(identity,shoulder,elbow,28*size,uniform());
  bead(identity,...elbow,26*size,uniform());
  capsule(identity,elbow,cuff,26*size,uniform());
  bead(identity,...cuff,23*size,trim());
  capsule(identity,cuff,[cx,cy+8,132],19*size,cream,3);
  let turn=p*p*(3-2*p); // Mirror the 125-degree toe direction across the two paws.
  let palm=place(cx,cy,134,.09*(1-turn),side*mix(-.11,-PI+.5,turn),side*mix(.21,-35*PI/180,turn),size*.79);
  for(let j=3;j<6;j++)palm[j]*=1+.09*turn;
  paw(cx,cy,134,69*size,side,0,0,0,false,palm);
  if(crumb&&age<1.74)ball(place(cx+side*10,cy-22,166,0,0,-side*.44),0,0,0,7,4.7,4,rice,3)
}
function topping(m,kind,height,flatFish=false){
let tex=(x,y,z,s)=>pattern(kind,x*1.58,y*1.3,z*1.8,s);
function p(a,b,d){
let u=a*2-1,v=b*2-1;
return [u*(87-v*v*6)+v*4,-height-19+d*(18-5*u*u)+(flatFish?3:20)*u**4+v*v*(flatFish?3:9)+sin(u*4+v)*(flatFish?1.1:2.6),v*(43-u*u*5)]}
surface(m,16,8,(a,b)=>p(a,b,0),fish[kind],2,tex);
surface(m,16,8,(a,b)=>p(a,b,1),fish[kind],2,tex);
for(let i of [0,1]){
surface(m,16,1,(a,d)=>p(a,i,d),fish[kind],2,tex);
surface(m,8,1,(b,d)=>p(i,b,d),fish[kind],2,tex)}
}
const specks=(()=>{let rnd=seed(91),a=[];for(let i=0;i<238;i++){
let lon=2.399963*i,s=(i+.5)/238,y=1-2*s,d=sqrt(1-y*y);
a.push([cos(lon)*d,y,sin(lon)*d,rnd()*PI,rnd()*.18+.91,rnd()])}return a})();
function mound(m,progress=1,F=0,flat=0,detail=238,side=1){
let x=78-progress*20+F*6+flat*3,h=25-progress*4-F*7-flat*2.5,d=51-progress*16+F*6;
let y=-h-1;
ball(m,0,y,0,x,h,d,rice,3);
for(let j=0;j<detail;j++){
let [X,Y,Z,a,s,w]=specks[detail===238?j:floor(j*238/detail)];
let push=F*cl(.55+side*X*.5-Y*.4);
let b=group(m,X*(x+5*push),y+Y*h+push*3,Z*(d+5*push),.7*cos(a*3),a*(1-push*.3),sin(w*13)*.65);
ball(b,0,0,0,7.1*s,4.5*s,5.1*s,w<.18?milk:rice,4,.053)
}
return h*2}
function bite(m,type,flat=0,detail=238){
let h=mound(m,1,0,flat,detail);topping(m,type,h)}
function airborne(y){
let dt=min(.16,age)*.73+max(0,min(age,.79)-.16)*.31+max(0,age-.79)*1.22;
for(let i=0;i<grains.length;i++){
let r=grains[i],D=(specks[i][5]-.45)*1350*dt,scale=cl(1+D/590,.46,2.85);
let x=(r.x*76+r.vx*dt)*scale,Y=y+(r.y*32+r.vy*dt+630*dt*dt)*scale;
if(Y<-24||Y>H+38||abs(x)>226)continue;
let m=place(x,Y,309+D,dt*r.v*3,r.a,dt*r.v+r.a,scale);
ball(m,0,0,0,7,4,4,rice,3,.08)
}}
function crumbs(m,fallTime=2){
  let rnd=seed(284+day*3+order);
  for(let i=0;i<28;i++){
    let a=i*2.4,r=43+rnd()*79,x=r*cos(a),z=r*.74*sin(a);
    let f=cl((fallTime-.14-rnd()*.4)/.48);
    let mat=group(m,x*ease(f),-4-max(0,r-104)*.29-(1-f*f)*104-34*sin(PI*f),z*ease(f),.17,rnd()*PI+f*PI,.1);if(!f)continue;
    ball(mat,0,0,0,6.7,4,4.6,rice,3,.035)
  }
}
function fluff(m,height){
  let p=mode==='dress'?cl((age-.24)/.43):1;
  let bounce=mode==='dress'?cl((age-.67)/.28):1;
  let dy=(1-p*p)*(matY-catY-height-50)+sin(bounce*PI)*9;
  let center=pos(m,2,-height-35,0);
  let b=place(center[0]+sin(PI*p)*14,center[1]-dy,center[2]+(giant?49:4),0,0,p*PI*2+sin(bounce*PI)*.28,hypot(m[0],m[1],m[2]));
  let rnd=seed(451),tuft=looseFur();
  ball(b,0,0,0,20,16,17,tuft[1],1);
  for(let i=0;i<26;i++){
    let a=i*2.4,r=12+rnd()*5;
    ball(b,cos(a)*r,sin(a)*r*.76,6+rnd()*6,6,5,6,tuft[i%5],5)
  }
  for(let j=0;j<9;j++){
    let f=group(b,0,0,18,0,0,j*2.38),pts=[];
    for(let i=0;i<=8;i++)pts.push([-15+4*i,3*sin(i*.59+j)-6+j*.95,3+sin(i*.4)]);
    string(f,pts,1.55,tuft[(j+1)%5],0)
  }
  for(let side of [-1,1])string(b,[[14*side,-5,7],[24*side,-11,7],[26*side,-17,8],[21*side,-17,8]],1.3,black,0);
  return pos(b,14,-12,18)
}
const yarnPalettes=[sakura,leaf,golden,indigo,milk,grey];
function garnish(m,height){
if(yarnNeed&&activeModes.includes(mode)){
  const f=mode==='dress'?ease((age-.08)/.45):1;
  const q=group(m,tuftDir*76*(1-f),-height-29-102*(1-f),0,0,0,(1-f)*tuftDir*.48);
  const dye=yarnPalettes[coatId],count=max(1,yarnGot),span=16+count*11;
  const thread=Array.from({length:count*7+1},(_,j)=>{
    let u=j/(count*7);
    return [span*(u-.55),4*sin(u*PI*count*2),10+6*cos(u*PI*count*2)]
  });
  string(q,thread,4.3,black,1);string(q,thread.map(([x,y,z])=>[x,y-1,z+2]),3.3,dye,0);
  let ballX=span*.45;
  ball(q,ballX,-7,9,14,14,14,dye,1);
  for(let j=-1;j<=1;j++)string(q,[[ballX-10,-9+j*5,18],[ballX-1,-5+j*5,23],[ballX+8,-1+j*5,19]],1.65,j===-1?milk:dye,2);
  return pos(q,ballX+5,-17,22)
}
let f=mode==='dress'?cl((age-.08)*2.3):1;
let points=[];for(let j=0;j<=15;j++){let a=j/15;
points.push([(a-.5)*54-tuftDir*86*(1-f),-height-25+5*cos(a*6)-(1-f)*134,8+8*sin(a*7)+18*(1-f)])}
string(m,points,2.1,black,1);string(m,points.map(([x,y,z])=>[x,y-1,z+1]),1.2,coatId?coatBase():golden,2);
let b=pos(m,...points[3]);return b}
// Stamp offset contact shadows onto the surfaces already in the depth buffer.
function shadow(m,x,z,w,d,opacity=.42,power=2){
let a=vertex(m,x,0,z),u=vertex(m,x+w,0,z),v=vertex(m,x,0,z+d);
let ux=u[0]-a[0],uy=u[1]-a[1],vx=v[0]-a[0],vy=v[1]-a[1];
let det=ux*vy-vx*uy;if(abs(det)<.02)return;
let rx=abs(ux)+abs(vx),ry=abs(uy)+abs(vy);
let x0=max(1,floor(a[0]-rx)),x1=min(width-2,round(a[0]+rx)),y1=min(height-2,round(a[1]+ry));
for(let j=max(1,floor(a[1]-ry));j<=y1;j++){
let Y=j-a[1],i=j*width+x0;for(let k=x0;k<=x1;k++,i++){
let X=k-a[0],p=abs((X*vy-Y*vx)/det),q=abs((Y*ux-X*uy)/det);
if(p>1||q>1||!base[i])continue;
let l=power===2?p*p+q*q:p**6+q**6;
if(l>=1)continue;
let C=base[i],a1=opacity*(l>.83?.4:l>.66?.68:1),a2=1-a1;
base[i]=rgb((C&255)*a2+121*a1|0,((C>>8)&255)*a2+39*a1|0,((C>>16)&255)*a2+37*a1|0);
}}}
function shadeBlob(x,y,w,d,alpha=.3){oval(x-4,y+2,w,d,'rgba(90,26,22,'+alpha*.36+')');oval(x-4,y,w*.88,d*.9,'rgba(90,26,22,'+alpha*.6+')')}
function setTable(home=false){
begin();
let q=home?H*.732:matY+20,b=home?-.39:-.55;
let tilt=home?.14*sin(t*.81):.046*sin(t*.92);
let onBoard=['groom','lick','slice','sliced'].includes(mode),onDish=mode==='knead'||mode==='punch'||mode==='boom';
let turn=mode==='sliced'?sin(PI*cl(age/1.05)):mode==='boom'?sin(PI*cl(age/.82)):0;
let m=table(0,q,onDish?220:200,onDish?-.487:b-turn*.065,mode==='slice'||mode==='sliced'?0:tilt+.047*turn);
let serving=['plate','finish','dress','serve','sent','gulp'].includes(mode);
let pull=mode==="gulp"?servePull*(1-ease(age/.3)):mode==="serve"&&drag?cl((drag.Y-drag.y)/75,-1,1):0;
let vv=mode==='sent'?servePull:max(0,pull);
let u=mode==='sent'?cl(age*2.4)**1.55:0;
let yPlate=q+min(0,pull)*40+51*vv+(H-q+103)*u;
if(home||onBoard||onDish||serving&&u<1){
if(home)shadeBlob(0,q+12,162,45);
else if(onBoard)shadeBlob(-2,q+24,184,68);
else shadeBlob(0,yPlate+12,166*(1+u*.12),52*(1+u*.12))}
let restX=76*min(1.04,H/800),restY=catY+127*min(1.04,H/800);
function resting(i){
  if(mode==='sliced'&&slide&&age<.65&&i===slide)return false;
  if(mode==='knead'||mode==='groom'||mode==='lick')return false;
  if(mode==='punch'||mode==='boom'&&i===arm)return false;
  if(i===arm&&(mode==='slice'||mode==='sliced')&&(drag||t-lastSlash<.25))return false;
  return !((giant||i===1)&&mode==='plate'&&age<.9)
}
for(let i of [-1,1])if((home||resting(i))&&!(mode==='title'&&homeAct().loaf>.5))shadeBlob(i*(home?restX*.94:restX),home?H*.604+27:restY+25,home?31:32,home?10:8,.35);
if(!(duel&&!home&&['serve','gulp'].includes(mode)))chef(home);
if(onBoard)chopping(m);
if(onDish){platter(m,153);if(mode==='boom')crumbs(m,age)}
if(mode==='closet'){
  for(let i of [-1,1])paw(i*restX*.94,H*.604+sin(t*3+i)*2,103,65*min(1.04,H/800),i,-1.98,0,i*.12);
  end();return
}
if(home){
const {loaf,bonk,snack,state,d}=homeAct();
let b=table(0,q,214,-.437,tilt,1.06);
platter(b,145);
for(let i of [-1,0,1])if(i||state!=='snack'||d<.23||d>1.71)shadow(b,i*76-4,i===0?19:-2,41,31,.48);
for(let i of [-1,0,1]){
let u=group(b,i*76,-2,i===0?15:-5,0,.57+i*.14,0,.515);
if(!i&&state==='snack'){
  if(d>.74&&d<1.7)continue;
  let r=d>1.7?cl((d-1.7)/.23):1-cl((d-.58)/.18);
  if(!r)continue;
  u=group(b,0,-2-(H*.244-50)*snack,15-39*snack,-snack*.4,.57,0,.515*r)
}
bite(u,[1,0,2][1+i],0,89)}
for(let i of [-1,1]){
 const punch=i===homeSide?bonk:0;
 paw(i*(restX*.94-42*loaf-22*snack),H*.604+sin(t*3+i)*2-14*loaf-51*punch+23*snack,103+210*punch-110*loaf,65*min(1.04,H/800)*(1+punch*.8-loaf*.48),i,-1.98+2*punch,loaf*.8,i*.12)
}
end();return}
let y=matY,glint;
let wash=mode==='groom'||mode==='lick';
for(let i of [-1,1]){
if(resting(i)&&!(duel&&['serve','gulp'].includes(mode)))paw(i*restX,restY+sin(t*3+i)*2,130,68*min(1.04,H/800),i,-2.08,0,i*.11)
}
if(wash){
  let a=mode==='lick'?1-ease((age-1.96)*2):drag?cl((drag.y-drag.Y)/90):0;
  for(let i of [-1,1]){
    let p=i===arm?a:0;
    shadeBlob(i*67,H*.564+14,33,8,.37-.29*p);
    tucked(i,p)
  }
}
if(mode==='slice'||mode==='sliced'){
  if(slide&&mode==='sliced'){
    const f=cl((age-.19)/.52),p=ease(age/.25),d=slide;
    if(age<.66){
      let back=ease((age-.28)/.38);
      paw(d*mix(14+71*p,restX,back),mix(q-66+21*p,restY,back),532,70,d,-2.1,0,d*.28)
    }
    if(age<.83){
      let drop=place(d*(64+65*p-37*f),q+f*f*(H-q+84),411,-.55+.95*f,0,d*(.12+f*1.37),1-.21*f);
      filet(drop,k,true)
    }
  }else{
  let skid=mode==='slice'?pushFish()*64:0;
  filet(group(m,skid,-abs(skid)*.11,0,0,skid*.002,skid*.001),k,giant);
  }
  if(drag){
    let X=cl(drag.X,-138,138),Y=cl(drag.Y,y-80,y+65);
    paw(X+arm*22,Y-23,371,72,arm,-2.17,0,arm*.31)
  }else if(t-lastSlash<.25){
    let p=cl((t-lastSlash)/.25);
    paw(mix(cut+arm*14,arm*restX,p*p),mix(y+dir*(11+55*ease(p)),restY,p*p),mix(381,130,p*p),77,arm,-2.16,0,arm*.29)
  }
}
if(mode==='knead'){
let p=force(),f=cl((press-release)/3),load=max(p,release*pressedForce);
let side=release>.5&&p<.14?-arm:arm;
shadow(m,-6,8,86-f*20+load*7,57-f*13+load*6,.45);
let h=mound(m,f,load,botch,170,side);
let down=ease(p/.55),spring=release*release*(3-2*release);
for(let i of [-1,1]){
  let active=i===arm;
  let step=active?down:spring;
  let lift=active?spring:down;
  let flex=active?p:pressedForce*spring;
  let x=i*(41-9*step+7*lift);
  let Y=mix(q-h*.85-45-21*lift+sin(t*4+i)*2,q-h*.85-19+flex*11,step);
  shadow(m,x-5,-12,38+flex*6,41,.08+.19*step);
  paw(x,Y,319+step*18,72+step*4,i,-2.18-.46*lift+.46*step,flex,i*(.21-.13*step))
}
}
if(mode==='punch'){
  // The loaded forepaw snaps up, then hits centre before any grains leave.
  const a=cl(age/swingTime),lift=ease(a/.57),down=cl((a-.57)/.43)**2;
  let h=mound(m,press/3,1-lift+down,botch,170,arm);
  const x=arm*(32+40*lift-64*down),Y=mix(q-h*.85-8,q-150,lift)+133*down;
  shadow(m,-4,6,72,48,.42-.3*lift+.25*down);
  paw(-arm*mix(48,restX,lift),mix(q-96,restY,lift),mix(320,130,lift),70,-arm,-2.12,0,-arm*.17);
  paw(x,Y,341+56*lift,76+16*lift+10*down,arm,-1.72-.92*lift+.96*down,1-lift+down,arm*(.18+.24*lift-.34*down));
}
if(mode==='boom'){
if(age<.98){
  const kick=sin(PI*cl((age-.045)/.31)),f=ease((age-.11)/.87);
  const size=min(1.04,H/800),x=arm*mix(8,67*size,f),Y=mix(q-17,catY+129*size,f)-50*kick;
  shadow(m,x-8,7,72,50,.38*(1-f));
  paw(x,Y,397-f*260,mix(102,69*size,f),arm,-1.68-1.35*f,cl(1-age*7),arm*.08);
  ball(place(x-arm*14,Y-20,430-f*250,0,0,.35),0,0,0,8,5,5,rice,3)
}else tucked(arm,ease((age-.98)/.27)*(1-ease((age-1.94)/.22)),true);

if(!trial)airborne(y);
}
if(serving&&u<1){
let f=mode==='plate'?cl((age-(bare?.32:.11))/.61):1,h=mode==='gulp'?ease(age/.295):0;
let together=duel&&(mode==='serve'||mode==='gulp');
let shift=together&&drag?cl((drag.X-drag.x)*.65,-65,65):0;
let plateM=table(shift,yPlate,220+u*100,-.487-.14*u-.07*vv,tilt+.12*u,1+.14*u);
platter(plateM,153);
let angle=(giant?.10+.14*sin(t*1.9):.34+.32*sin(t*1.9))*(mode==='plate'?ease(age/.84):1);
let piece=group(plateM,together?aim*90*h:0,-h*(yPlate-catY-73),-h*66,.39*h,angle+h*2,0,1-h*.89);
if(bare)crumbs(plateM);
if(h<1){
  if(!bare||f>.28)shadow(piece,-6,4,79,46,.38*(1-h)*(bare?f:1));
  let height=bare?4:mound(piece,1,0,botch,164);
  let lift=1-f*f,slide=1-ease(f);
  let top=height;
  if(giant){
    let bottom=bare?6:height+6;
    let block=group(piece,19*slide,-bottom-110*lift,bare?0:-17,.02*slide,.17*slide,.08*slide,1.065);
    if(!bare){block[6]*=.81;block[7]*=.81;block[8]*=.81}
    if(f>.8)shadow(piece,-5,3,149,88,.39*cl((f-.8)*5),6);
    filet(block,k,true,bare);
    if(dusted){
      let rnd=seed(448);
      for(let i=0;i<88;i++){
        let r=1.7+2.1*rnd();
        ball(block,(rnd()-.5)*252,-49-rnd()*4,(rnd()-.5)*135,r,r*.8,r,i%3?golden:cream,0)
      }
    }
    top=bottom+34;
  }else{
    let drop=group(piece,98*slide,-(bare?92:58)*lift,0,0,.55*slide,.21*slide);
    topping(drop,k,height,bare);
  }
  if(fur&&(mode!=='dress'||age>.08))glint=garnish(piece,top);
  if(hairball&&(mode!=='dress'||age>.24))glint=fluff(piece,top)

}
if(mode==='plate'&&age<.9){
 let retreat=ease((age-(bare?.76:.58))/(bare?.14:.32));
 if(giant){for(let d of [-1,1])paw(d*mix(94,restX,retreat),mix(y-159+f*f*(bare?118:86),restY,retreat),mix(404,130,retreat),68,d,-2.2,0,d*.23)}
 else paw(mix(114-86*ease(f),restX,retreat),mix(y-116+f*f*(bare?82:49),restY,retreat),mix(381,130,retreat),69,1,-2.21,0,.21)
}

}
end();
if(mode==='punch'&&age>swingTime*.56||mode==='boom'&&age<.10){
  const fall=mode==='boom'?1:cl((age/swingTime-.57)/.43)**2;
  c.save();c.globalAlpha=mode==='boom'?cl(1-age*10):.7;
  for(let d of [-1,0,1]){
    const x=arm*(72-64*fall)+d*23,y=q-150+fall*133;
    stroke([[x+arm*41,y-67],[x+arm*4,y+6]],7,'#e75830');
    stroke([[x+arm*41,y-67],[x+arm*4,y+6]],3,white)
  }c.restore()
}
if(glint)star(glint[0],glint[1],5,white);
if(giant&&bare&&(mode==='serve'||mode==='finish'||mode==='dress'||mode==='plate'&&age>.94)){
  c.save();
  for(let i=0;i<4;i++){
    let a=(t*1.16+i*.41)%1;
    c.globalAlpha=.69*sin(a*PI);
    let x=[-108,-70,62,108][i],y=yPlate-69-58*a;
    for(let j=0;j<9;j++)rect(x+sin(a*5+j*.57)*5,y-j*3,4,4,'#fff9dc')
  }
  c.restore()
}
}
function portrait(x,y,w,mood,look=0,tongue=0,body=false,swat=0){
begin();c.save();c.translate(0,-H*.5);
if(body){
  let neck=place(x,y+H*.5+w*.36,-40,0,0,0,w/243);
  ball(neck,0,24,0,88,54,54,uniform(),1);
  ball(neck,0,0,29,53,30,35,cream,1);
  for(let i of [-1,1]){
    string(neck,[[i*50,0,55],[-i*15,52,55]],5,trim(),1);
    if(i===1&&mood==='lick'&&mode==='talk'){
      const px=x+w*.055,py=y+H*.5+w*(.32-.025*tongue);
      capsule(identity,[x+w*.28,y+H*.5+w*.47,17],[px,py,61],w*.086,cream,1);
      paw(px,py,93,w*.314,1,-.69,0,.12,false);continue
    }
    const f=i===-1?abs(swat):0,px=x+i*w*.28,py=y+H*.5+w*.59;
    const tx=px+swat*32*(i===-1),ty=py+f*38;
    if(f){
      capsule(identity,[px,py-12,20],[tx,ty-3,42],13,cream,1);
      bead(identity,px,py-13,22,15,uniform(),1)
    }
    paw(tx,ty,60,w*.29,i,-1.97+.38*f,0,.09*i,false)
  }
  scarf(neck)
}
face3(place(x,y+H*.5+w*.07,0,-.02,.14*sin(t*1.7),.06*cos(t*2),w/243),mood,look,0,tongue);
end();c.restore()}
let thumbnails=[];
function swatch(x,y,id,width){
 if(!thumbnails[id]){
  let oldSuit=suitId,oldCoat=coatId;
  coatId=id;suitId=-1;
  begin();face3(place(0,y0+height*.5/PX+18,0,0,0,0,1),'',0,0,0);
  let old=c,s=document.createElement('canvas');s.width=164;s.height=144;
  c=s.getContext('2d');c.setTransform(PX,0,0,PX,82,72-(y0+height*.5/PX)*PX);
  end();c=old;thumbnails[id]=s;coatId=oldCoat;suitId=oldSuit
 }
 draw(thumbnails[id],x,y,width)
}
function sample(type,w,food){
  let m=place(0,H*.5+18*w/150,0,-.41,.27,0,w/150);
  let h=food?.bare?0:mound(m,1,0,0,74);
  if(food?.giant)filet(group(m,0,-h,0,0,0,0,.59),type,true,food.bare);
  else topping(m,type,h,!!food?.bare);
  if(food?.hairball)fluff(m,h+18);
  if(food?.fur)garnish(m,h+18)
}
function tails(){
  begin();
  tailCoat(H*.5+100,1.18);
  end()
}
return {sample,tails,swatch,setTable,portrait,begin,end,place,face3,paw,bite,table,chef};
})();
