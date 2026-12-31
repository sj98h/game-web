'use strict';
const cv=document.querySelector('canvas'),g=cv.getContext('2d',{alpha:false}),bg=new Image(),{cos,sin,PI,abs,max,min,round,floor,hypot,atan2,sqrt}=Math,TAU=PI*2;
const wine='#512537',ink='#371d2a',paper='#fff2cc',white='#fffbed',gold='#ffce5b',red='#d94132',pink='#fa867c',navy='#353252',mint='#94ffc8';
let W,H,S,t=0,c=g;
const cl=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,p)=>a+(b-a)*p,ease=p=>1-(1-cl(p))**3;
function seed(s){return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(round(x),round(y),round(w),round(h))}
function box(x,y,w,h,r,f){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()}
function oval(x,y,w,h,f){c.beginPath();c.ellipse(x,y,max(.1,w),max(.1,h),0,0,TAU);c.fillStyle=f;c.fill()}
function stroke(arr,w,f){c.beginPath();c.moveTo(...arr[0]);for(let p of arr.slice(1))c.lineTo(...p);c.lineWidth=w;c.lineJoin=c.lineCap='round';c.strokeStyle=f;c.stroke()}
function txt(s,x,y,n=17,f=ink,weight=800,b=0,align='center',font='sans-serif'){c.font=weight+' '+n+'px '+font;c.textAlign=align;c.textBaseline='middle';if(b){c.strokeStyle=ink;c.lineWidth=b;c.lineJoin='round';c.strokeText(s,x,y+1)}c.fillStyle=f;c.fillText(s,x,y+1)}
function make(w,h,f){let old=c,s=document.createElement('canvas');s.width=w;s.height=h;c=s.getContext('2d');c.imageSmoothingEnabled=false;f();c=old;return s}
function draw(s,x,y,w,a=0,h=w*s.height/s.width){c.save();c.translate(x,y);c.rotate(a);c.drawImage(s,-w/2,-h/2,w,h);c.restore()}
function star(x,y,w,f){c.beginPath();for(let j=0;j<8;j++){let r=j%2?.32*w:1.3*w,a=j*PI/4;c.lineTo(x+r*cos(a),y+r*sin(a))}c.closePath();c.fillStyle=f;c.fill()}
function pad(x,y,s,f){oval(x,y+2*s,4*s,2.9*s,f);oval(x,y+.5*s,2.5*s,2.2*s,f);for(let i of [-1,0,1])oval(x+i*3.7*s,y-3.4*s+abs(i)*1.2*s,1.45*s,1.9*s,f)}
function logo(){
let letters=make(109,34,()=>{
function glyph(i,x,y,f){function b(a,d,w,h){rect(x+a,y+d,w,h,f)}
if(i<2){b(1,0,9,4);b(6,3,4,5);b(11,0,9,4);b(16,3,4,5);b(0,9,21,4);b(8,12,5,3);b(2,15,17,4);b(15,18,4,5)}
if(i===2){b(7,0,7,3);b(1,4,19,4);b(8,7,5,3);for(let j=0;j<6;j++){b(7-j,9+j,5,3);b(9+j,9+j,5,3)}b(8,15,5,5);b(0,19,21,4)}
if(i===3){b(0,0,4,12);b(9,0,4,12);b(3,4,7,3);b(3,9,7,3);b(15,0,4,12);b(19,4,4,4);b(2,13,4,10);b(15,13,4,10);b(5,15,11,3);b(5,20,11,3)}}
for(let layer=0;layer<4;layer++)for(let i=0;i<4;i++){let x=5+25*i,y=4+(i%2);if(layer===0)for(let j=-3;j<=6;j++)for(let k=-3;k<=3;k++){if(abs(k)+max(-j,j-3)<5)glyph(i,x+k,y+j,ink)}
else glyph(i,x,y+[0,3,1,0][layer],[null,'#953b2e','#f99045',white][layer])}
let data=c.getImageData(0,0,109,34);for(let i=0;i<data.data.length;i+=4){let y=floor(i/436);if(data.data[i+1]===251&&y>12)rect(i/4%109,y,1,1,y>23?'#ffba42':y>19?'#ffda72':'#ffe9a8')}
});return letters}
// Five-column capitals, shared by the logo and pixel controls.
const latinPixels={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
 G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
 J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
 Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],'.':[0,0,0,0,0,0,12],
 "'":[4,4,8,0,0,0,0],'-':[0,0,0,31,0,0,0],'!':[4,4,4,4,4,0,4]
};
function latinGlyph(ch,plot){
 const rows=latinPixels[ch.toUpperCase()];
 rows.forEach((bits,y)=>{for(let x=0;x<5;x++)if(bits&(16>>x))plot(x,y)})
}
function englishLogo(){
 return make(158,39,()=>{
   const pixels=[];
   [...'KNEAD SUSHI'].forEach((letter,i)=>{
     if(letter!==' ')latinGlyph(letter,(x,y)=>pixels.push([8+i*13+x*2,8+(i%2)*2+y*3]))
   });
   for(const [x,y] of pixels)for(let j=-5;j<=9;j++){
     const extra=Math.min(5,8-Math.max(-j,j-4));
     rect(x-extra,y+j,3+extra*2,4,ink)
   }
   for(const [x,y] of pixels)rect(x,y+4,3,4,'#a63c37');
   for(const [x,y] of pixels)rect(x,y+2,3,4,'#ff8b43');
   for(const [x,y] of pixels)rect(x,y,3,4,y<14?'#fffbed':y<21?'#ffe4a4':'#ffbc59')
 })
}
const titleArt=english?englishLogo():logo();
const cuts=[tr('연어'),tr('참치'),tr('뱃살')];
// Grade only the harbor and counter, once at load time.
let harbor;
function pastel(){
  const w=1232,h=round(w*bg.height/bg.width);
  harbor=make(w,h,()=>{
    c.imageSmoothingEnabled=true;
    c.drawImage(bg,0,0,w,h);
    let im=c.getImageData(0,0,w,h),v=im.data,src=new Uint8ClampedArray(v);
    for(let y=0;y<h;y++){
      const blur=y<h*.6?.16:.095;
      for(let x=0;x<w;x++){
        let i=(y*w+x)*4;
        let L=x>1?i-8:i,R=x<w-2?i+8:i,U=y>1?i-w*8:i,D=y<h-2?i+w*8:i;
        let l=.26*src[i]+.61*src[i+1]+.13*src[i+2];
        for(let j=0;j<3;j++){
          let val=src[i+j]*(1-4*blur)+blur*(src[L+j]+src[R+j]+src[U+j]+src[D+j]);
          v[i+j]=(.76*val+.24*l)*.84+(j===0?255:j===1?221:226)*.16;
        }
      }
    }
    c.putImageData(im,0,0)
  })
}
function scenery(){
if(!harbor)pastel();
let bw=max(W,1.42*H),bh=mode==='title'?H:.88*H;
c.drawImage(harbor,0,0,harbor.width,round(harbor.height*.6),-bw/2,0,bw,bh*.6+1);
c.drawImage(harbor,0,round(harbor.height*.6),harbor.width,harbor.height-round(harbor.height*.6),-bw/2,bh*.6,bw,H-bh*.6);
for(let i=0;i<48;i++){let a=sin(t*3+i*8.15);if(a>.28){c.globalAlpha=a*.6;rect(((i*129.7)%(bw*.59))-bw*.3,bh*(.423+.164*(i*17%53)/53),3+a*7,1.6,'#fffac2')}}c.globalAlpha=1;
for(let i=0;i<17;i++){let x=((t*6+i*57)%W)-W/2,y=H*.12+(i*31%255)+sin(t+i)*8;star(x,y,1+sin(t*1.5+i)*.85,'#ffefac')}
}
