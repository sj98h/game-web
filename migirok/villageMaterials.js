export function villageMaterials(api){
 for(const _ of paintVillage(api)){}
}
export function* paintVillage({texture,imgs,rand}){
 const rr=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)]
 function line(c,x,y,X,Y,col,r){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=r;c.stroke()
 }
 function leaf(c,x,y,col,r,a=Math.PI*rand()){
  c.beginPath();c.ellipse(x,y,r,r*.42,a,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 // Tileable multiscale wear for brick, plaster, stone and corroded sheets.
 function field(w){
  let A=new Float32Array(w*w)
  for(let n=2,weight=1;n<=w;n*=2,weight*=.76){
   const f=new Float32Array(n*n)
   for(let i=0;i<f.length;i++)f[i]=rand()-.5
   for(let y=0;y<w;y++){
    const r=y/w*n,t=r-Math.floor(r),j=Math.floor(r)*n,k=(j+n)%(n*n)
    for(let x=0;x<w;x++){
     const s=x/w*n,i=Math.floor(s),m=(i+1)&(n-1),u=s-i
     A[x+y*w]+=weight*((f[j+i]*(1-u)+f[j+m]*u)*(1-t)+(f[k+i]*(1-u)+f[k+m]*u)*t)
    }
   }
  }
  return A
 }
 const A=field(512);yield
 const B=field(512);yield
 for(const [kind,palette] of Object.entries({plaster:[157,162,154],red:[163,86,70],lime:[206,200,181],brick:[116,80,68],stone:null})){
  texture(kind,512,512,(c,w,h)=>{
   const stone=kind==='stone',rows=stone?12:31,cols=stone?6:10
   c.fillStyle=stone?'#272721':'#77736c';c.fillRect(0,0,w,h)
   for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
    let x=(i+.5*(j%2))*w/cols,y=j*h/rows
    if(stone){
     c.beginPath();c.moveTo(x+9,y+1);c.lineTo(x+79,y+rand()*4);c.lineTo(x+84,y+29);c.lineTo(x+72,y+41);c.lineTo(x+8,y+40);c.lineTo(x+1,y+rr(12,32));c.closePath()
     c.fillStyle=pick(['#706c62','#565552','#91897a','#635d4c']);c.fill()
     line(c,x+9,y+2,x+72,y+3,'#c2bba18a',3)
    }else{
     c.fillStyle=pick(kind==='lime'?['#999080','#b2aba1','#c7c0aa','#928e84']:['#854030','#8a473e','#994937','#66362d','#713f38','#65332b'])
     c.fillRect(x+rand()*2,y+1,48+rand()*2,h/rows-rand()*2-1)
     line(c,x,y+1,x+48,y+1,'#1f1514a6',1.5)
     line(c,x,y+h/rows-1,x+49,y+h/rows-1,'#ffdebf55',1)
    }
   }
   let img=c.getImageData(0,0,w,h),p=img.data
   for(let i=0;i<w*h;i++){
    let y=Math.floor(i/w)/h,g=rand()-.5,a=A[i],b=B[i],j=i*4
    let v=(y-.68)*1.75+a*.44+b*.28+g*.085+(kind==='lime'?.08:kind==='red'?-.13:0)
    if(stone||kind==='brick')v=1
    let light=Math.max(.18,.99+.37*a+.23*b+.21*g-Math.min(1,Math.abs(a*.5+b*.6))**2*.58)
    if(v<0){
     for(let k=0;k<3;k++)p[j+k]=(kind==='red'&&b>.21?[155,152,138]:palette)[k]*light*(v>-.021?1.24:1)
    }else for(let k=0;k<3;k++)p[j+k]*=v<.03?.54:light
    if(b<-.45){p[j]*=.72;p[j+1]*=.78;p[j+2]*=.63}
   }
   c.putImageData(img,0,0)
   for(let i=0;i<65;i++){
    let x=rand()*w,y=rand()*h
    for(let j=0;j<rand()*22;j++){
     let X=x+rr(-8,8),Y=y+rand()*12
     line(c,x+1,y,X+1,Y,'#dcd6c14d',1.8)
     line(c,x,y,X,Y,'#181715aa',rand()*1.1+.44)
     x=X;y=Y
    }
   }
  });yield
 }
 for(let p of [true,false]){
  texture(p?'trail':'duff',768,768,(c,w,h)=>{
   c.drawImage(imgs.dirt,0,0,w,h);c.fillStyle=p?'#43362ea8':'#30241ccd';c.fillRect(0,0,w,h)
   const n=p?1050:5100
   for(let i=0;i<n;i++){
    let x=rand()*w,y=rand()*h,r=rr(3,14)
    if(p&&x>.16*w&&x<.84*w&&rand()<.64)r*=.33
    let a=rand()*6.3
    leaf(c,x+1,y+1.5,'#1c171bbb',r,a)
    leaf(c,x,y,pick(['#644735','#554135','#51493a','#8e6f4d','#b39e7c','#726651','#534a3d','#826f55']),r,a)
    line(c,x-r*Math.cos(a),y-r*Math.sin(a),x+r*Math.cos(a),y+r*Math.sin(a),'#f8ddaf5c',.82)
    if(i%16===0)line(c,x,y,x+rr(-75,75),y+rr(-50,50),'#20151071',1+rand()*2)
   }
   if(p){
    let g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#2b231fc9');g.addColorStop(.24,'#2b231f08');g.addColorStop(.7,'#2b231f00');g.addColorStop(1,'#2b231fd6');c.fillStyle=g;c.fillRect(0,0,w,h)
   }
  });yield
 }
 texture('tinroof',512,512,(c,w,h)=>{
  c.drawImage(imgs.wall,0,0,w,h)
  const d=c.getImageData(0,0,w,h),p=d.data
  for(let i=0;i<w*h;i++){
   const t=Math.cos(i*Math.PI/16),r=B[i]>.46
   for(let k=0;k<3;k++)p[4*i+k]*=(.57+.19*t+A[i]*.25+rand()*.11)*(r?[.85,.57,.35][k]:1)
  }
  c.putImageData(d,0,0)
 });yield
 texture('mesh',512,512,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  for(let i=0;i<=28;i++)line(c,i*w/28,0,i*w/28,h,'#251f21',2.45)
  for(let i=0;i<=10;i++)line(c,0,i*h/10,w,i*h/10,'#282227',2.9)
  for(let y of [8,20,492,504])line(c,0,y,w,y,'#251e1c',4)
 });yield
 texture('verge',512,384,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  for(let i=0;i<420;i++){
   let x=rand()*w,u=rr(-90,90),t=(rand()**1.9*.83+.13)*h
   let col=pick(['#968668','#6a6046','#938061','#676149','#a69a78','#575337','#686654','#ac916c'])
   c.strokeStyle=col;c.lineWidth=rr(1,2.75)
   c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+.14*u,h-t*.63,x+u,h-t);c.stroke()
   for(let s of [.17,.28,.41,.53,.79]){
    const X=x+s*s*u,Y=h-s*t
    line(c,X,Y,X+rr(-41,41),Y-rand()*27,col,rr(1,2.3))
   }
   if(i%4===0)leaf(c,x+u,h-t,'#d8c9ae',rr(1,5),1.2)
  }
 });yield
 texture('vines',512,512,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  for(let i=0;i<69;i++){
   let x=rand()*w,y=-1,t=rr(72,595),v=rr(-6,6)
   let col=pick(['#514339','#736450','#362c21','#786755'])
   while(y<t){
    let X=x+v+rr(-12,12),Y=y+rr(9,29)
    line(c,x,y,X,Y,col,rr(1.15,3.4))
    line(c,x,y,x+rr(-21,21),y+rr(-8,28),col,1.3)
    if(rand()<.51)leaf(c,x,y,pick(['#6e5939','#675334','#907448','#877456','#534836','#696034']),rr(3,9))
    if(rand()<.045)leaf(c,x,y,'#ad3b29',3.6,0)
    x=X;y=Y
   }
  }
 });yield
 for(const wide of [false,true]){
  texture(wide?'woodline':'branches',1024,1024,(c,w,h)=>{
   c.clearRect(0,0,w,h);c.lineCap='round'
   function grow(x,y,angle,l,r,depth){
    let X=x,Y=y
    for(let j=0;j<3;j++){
     angle+=rr(-.21,.21)
     let u=X+l*Math.sin(angle)/3,v=Y-l*Math.cos(angle)/3
     line(c,X,Y,u,v,depth>3?'#302727':'#453632',Math.max(1.25,r))
     if(r>=4)line(c,X+r*.29,Y,u+r*.29,v,'#816e5799',r*.24)
     X=u;Y=v
    }
    if(depth>0){
     let side=rand()>.5?1:-1
     grow(X,Y,angle+side*rr(.22,.79),l*rr(.53,.79),r*.62,depth-1)
     grow(X,Y,angle-side*rr(.04,.48),l*rr(.64,.89),r*.76,depth-1)
     if(depth>3)grow((x+X)/2,(y+Y)/2,angle-side*.84,l*.65,r*.45,depth-2)
    }else if(rand()<(wide?.4:.145))for(let i=0;i<8;i++)leaf(c,X+rr(-11,11),Y+rr(-14,16),pick(['#6f5431','#b27938','#956d42','#574426']),rr(2.1,7))
   }
   if(wide)for(let i=0;i<20;i++)grow(rand()*w,h+3,rr(-.25,.25),rr(113,268),rr(6,18),6)
   else for(let i=-1;i<=1;i++)grow(w/2,h,i*.5,rr(190,224),i?15:25,8)
  });yield
 }
 texture('pool',512,512,(c,w,h)=>{
  let d=c.getImageData(0,0,w,h),p=d.data
  for(let i=0;i<w*h;i++){
   let u=i%w/w*2-1,v=Math.floor(i/w)/h*2-1,f=A[i]+B[i]*.3
   let a=Math.hypot(u,v)
   const col=a>.83?[70,63,36]:[65,89,95]
   for(let k=0;k<3;k++)p[i*4+k]=col[k]*(.87+f*.62)+rand()*9
   p[i*4+3]=a>.925+f*.12?0:255
  }
  c.putImageData(d,0,0)
 });yield
 texture('ring',256,256,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  for(let r of [95,108,121]){c.strokeStyle='#aab9b9';c.lineWidth=2.5;c.beginPath();c.arc(128,128,r,0,6.3);c.stroke()}
 });yield
}
