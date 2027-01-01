// Wall and window footprints also drive collision. +z is the approach.
const walls=[],obstacles=[],trees=[[-2.65,4.35,.33],[-10.4,5,.24],[6.4,6,.27],[10,4,.21],[-6.4,10,.25],[4.3,11,.19],[-12,-8,.23],[3,-7,.3],[13.6,-7,.22]]
const solid=(x,z,w,d)=>obstacles.push([x,z,w,d])
function wall(x,z,w,d,opening=''){
 walls.push([x,z,w,d,opening])
 if(opening!=='door')solid(x,z,w,d)
}
for(const z of [0,-4]){
 wall(-10,z,2,.2);wall(-8.3,z,1.4,.2,z?'':'window')
 wall(-7.275,z,.65,.2);wall(-6,z,1.9,.2,'door');wall(-4.5,z,1.1,.2)
 wall(-3,z,1.9,.2,'window');wall(-1.5,z,1.1,.2)
}
wall(-6,-7.8,10,.2)
for(const x of [-11,-1]){
 wall(x,-1, .2,2);wall(x,-2.8,.2,1.6,'window')
 wall(x,-4.5,.2,1.8);wall(x,-6,.2,1.2,'window');wall(x,-7.2,.2,1.2)
}
for(const x of [-8,-4]){
 wall(x,-.6,.14,1.2);wall(x,-2,.14,1.6,'door');wall(x,-4,.14,2.4)
 wall(x,-6,.14,1.6,'door');wall(x,-7.3,.14,1)
}
solid(-10,-2.92,1.3,1);solid(-10.4,-6,1,2.4);solid(-2.6,-7.28,2,.78)
for(const x of [1,4,7,10,13])solid(x,-1.8,.12,3.6)
solid(7,-3.6,12,.17)
for(const x of [1,4,7,10]){
 solid(x+.53,0,1.06,.11)
 solid(x+2.74,0,.52,.11)
 if(x===4||x===10)solid(x+1.77,0,1.47,.13)
}
for(const [x,z,r] of trees)solid(x,z,2*r,2*r)
const free=(x,z)=>x> -14&&x<15&&z> -10&&z<16&&!obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.22&&Math.abs(z-b)<d/2+.22)
function route(){
 let x=0,z=13,yaw=0,pitch=0,phase=0,travel=0
 const sector=()=>z>0?0:x< -1&&x> -11&&z> -7.8?(x< -8?z< -4?4:2:x> -4?5:z< -4?3:1):x>1&&x<13&&z> -3.6?6:z< -3.6&&x>1?7:8
 const area=()=>[0,1,2,3,3,2,1,0,0][sector()]
 const material=()=>area()===0?'grass':sector()===6?'gravel':sector()===2?'stone':'wood'
 return {sector,area,material,
  label:()=>['낙엽 마당','대청','부엌','안방','벽장방','건넌방','견사','견사 뒤','숲길'][sector()],
  position:()=>({x,z,y:0,yaw,pitch,upper:false}),
  reset(X,Z,A){x=X;z=Z;yaw=A;pitch=-.06;travel=phase=0},
  look(a,b){yaw+=a;pitch=Math.max(-1.38,Math.min(1.38,pitch+b))},
  advance(dt,u,v,step){
   const speed=Math.hypot(u,v),d=dt*1.62/Math.max(1,speed),n=Math.ceil(d/.05),c=Math.cos(yaw),s=Math.sin(yaw),ox=x,oz=z
   for(let i=0;i<n;i++){
    const a=x+(c*u+s*v)*d/n,b=z+(s*u-c*v)*d/n
    if(free(a,z))x=a
    if(free(x,b))z=b
   }
   const delta=Math.hypot(x-ox,z-oz),k=Math.min(1,delta*36)
   travel+=delta;phase+=delta*4.7
   if(travel>.65){step(material(),Math.min(1,speed));travel=0}
   return {x,z,y:1.56+.022*k*Math.sin(phase*2),yaw,pitch,roll:.007*k*Math.sin(phase)}
  }}
}
function build({texture,box,beam,quad,mark,mess,rand,floor,imgs}){
 const white=0xffffff,red=0xc7301e,iron=0x523831,timber=0xb99c79
 const pl=(x,y,z,w,h,d,t=timber)=>box(x,y,z,w,h,d,t,'wood',1.2)
 const face=(m,x,y,z,w,h,t=white,u=1,v=1)=>quad(m,t,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],u,v)
 const rope=(pts,t=red,w=.038)=>pts.slice(1).forEach((p,i)=>beam(pts[i],p,w,t))
 let litter
 texture('litter',768,768,(c,w,h)=>{
  litter=c.canvas
  c.drawImage(imgs.dirt,0,0,w,h);c.fillStyle='#604731ab';c.fillRect(0,0,w,h)
  for(let i=0;i<5400;i++){
   c.save();c.translate(rand()*w,rand()*h);c.rotate(rand()*6.28)
   let r=4+rand()*12
   c.fillStyle=['#523f31','#b89a65','#ceb184','#856342','#8e774b','#635a38','#684938'][i%7]
   c.beginPath();c.moveTo(-r,0);c.lineTo(-r*.3,-r*.5);c.lineTo(r,0);c.lineTo(0,r*.4);c.fill()
   c.fillStyle='#38200e70';c.fillRect(-r,0,1.75*r,1);c.restore()
  }
 })
 texture('mesh',256,256,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  for(let i=-10;i<20;i++)for(let j of [-1,1]){
   c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32+j*128,h)
   c.lineWidth=3;c.strokeStyle='#3c3029';c.stroke();c.lineWidth=1.65;c.strokeStyle='#d4c5ae';c.stroke()
  }
 })
 texture('sheet',512,512,(c,w,h)=>{
  c.fillStyle='#1579af';c.fillRect(0,0,w,h)
  for(let j=0;j<120;j++){
   const x=rand()*w
   c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x-55,290,x+35,512);c.strokeStyle=j%2?'#75d8ff23':'#00204023';c.lineWidth=rand()*9;c.stroke()
  }
  for(let i=0;i<3400;i++){c.fillStyle='#07183433';c.fillRect(rand()*w,rand()*h,rand()*2,rand()*6)}
  for(const [x,y,r] of [[319,243,41],[133,154,20],[419,394,51],[55,467,26]]){
   c.beginPath()
   for(let i=0;i<19;i++){let a=i*.331,d=r*(.6+rand()*.65);c.lineTo(x+d*Math.cos(a),y+1.3*d*Math.sin(a))}
   c.closePath();c.strokeStyle='#8bb7c3';c.lineWidth=5;c.stroke();c.globalCompositeOperation='destination-out';c.fill();c.globalCompositeOperation='source-over'
  }
 })
 texture('datepage',384,480,(c,w,h)=>{
  c.fillStyle='#e3d9bc';c.fillRect(0,0,w,h);c.fillStyle='#a03227';c.font='bold 107px serif';c.fillText('10',127,102)
  c.fillStyle='#403b36';c.font='bold 23px serif';c.fillText('2010   OCTOBER',96,135)
  for(let i=0;i<42;i++){
   let x=22+i%7*53,y=214+Math.floor(i/7)*46
   c.fillStyle=i%7===0?'#b12a20':i%7===6?'#344967':'#373027'
   if(i<7)c.fillText('SMTWTFS'[i],x,177)
   if(i>=5&&i<=35)c.fillText(i-4,x-5,y)
   if(i>=5&&i<=35)for(let j=0;j<(i<21?2:1);j++){c.beginPath();c.arc(x+j*12,y+9,4,0,7);c.stroke()}
  }
  for(let j=0;j<800;j++){c.fillStyle='#592a1522';c.fillRect(rand()*w,rand()*h,rand()*6,rand()*7)}
 })
 texture('crown',256,256,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  for(let i=0;i<2000;i++){
   const a=rand()*6.28,r=rand()**.65*113,x=128+Math.sin(a)*r,y=128+Math.cos(a)*r
   c.fillStyle=['#75702d','#bf843a','#514727','#978635','#be9a4c','#6c6937'][i%6]
   c.beginPath();c.ellipse(x,y,2+rand()*11,2+rand()*5,a,0,7);c.fill()
  }
 })
 // Bake broad shadows once instead of sampling a second shadow map on mobile.
 texture('yard',1536,1536,(c,w,h)=>{
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)c.drawImage(litter,i*256,j*256,256,256)
  c.scale(w/36,h/36);c.translate(18,18)
  const shade=(x,z,a,b,strength)=>{
   c.save();c.translate(x,z);c.scale(a,b)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,'rgba(19,14,13,'+strength+')');g.addColorStop(1,'rgba(19,14,13,0)')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  for(const [x,z,r] of trees){
   shade(x,z,1.35,1.35,.82);shade(x-2,z+1,4,3,.45)
   c.fillStyle='#21191160';c.beginPath();c.moveTo(x,z-r);c.lineTo(x,z+r);c.lineTo(x-4,z+2.5);c.lineTo(x-4,z+2.1);c.fill()
  }
  for(let x=-11;x<=13;x++)if(x!==0)shade(x,0,1.52,1.45,.51)
  for(let i=0;i<430;i++)shade(rand()*34-17,rand()*32-14,.4+rand()*1.9,.17+rand()*.83,.29)
 })
 floor(-18,18,-18,18,-.038,'yard',36)
 for(let i=0;i<4;i++){
  const side=(a,y,r)=>[Math.cos(i*1.57)*a+Math.sin(i*1.57)*r,y,Math.cos(i*1.57)*r-Math.sin(i*1.57)*a]
  quad('forest',0xdec59c,side(-26,-1,26),side(26,-1,26),side(26,11,26),side(-26,11,26),2)
 }
 function tree(x,z,r,near){
  const h=5+rand()*4,dx=(rand()-.5)*(near?.4:1.6)
  beam([x,-.1,z],[x+dx,h,z],r*1.65,0x493a33)
  if(near){
   box(x,1.89,z,r*1.82,3.81,r*1.82,0x967d68,'wood',.88)
   for(let i=0;i<5;i++)beam([x,.54,z],[x+Math.cos(i*1.26)*.8,-.06,z+Math.sin(i*1.26)*.8],.11,0x4f392a)
  }
  for(let j=0;j<(near?6:3);j++){
   const a=j*2+x,b=x+dx+Math.cos(a)*2.6,f=z+Math.sin(a)*2.2,y=h-1+rand()*2
   beam([x+dx*.57,h*.57,z],[b,y,f],.075+r*.23,0x46332b)
   face('crown',b,y-1.55,f,4,3.6)
   if(near){
    const tip=[b+Math.cos(a+.8)*1.7,y+.5,f+Math.sin(a+.8)*1.9]
    beam([b,y,f],tip,.056,0x3f3127)
    beam([b,y,f],[b+.7,y+1,f-.54],.043,0x443528)
    face('crown',tip[0],y-.6,tip[2],2.6,1.8,0xc6bda3)
   }
   if(near)quad('crown',0xbcb796,[b-2,y,f-2],[b+2,y+.5,f-2],[b+2,y,f+2],[b-2,y-.5,f+2])
  }
 }
 for(const [x,z,r] of trees)tree(x,z,r,true)
 for(let i=0;i<72;i++){
  const j=i%4,a=rand()*39-19,r=rand()*5
  tree(j<2?a:j===2?-14.6-r:15.7+r,j<2?j===0?-11-r:16.6+r:a,.13+rand()*.23,false)
 }
 // Low clumps, leaving the central approach and the lane behind the kennels bare.
 for(let i=0;i<550;i++){
  const x=rand()*35-17,z=rand()*31-12
  if((Math.abs(x)<2||z<1&&z> -8||z>1&&z<4)&&x> -12&&x<14)continue
  const w=.4+rand()*.72
  face('crown',x,-.16,z,w,w*.58,0x93bd83)
 }
 for(let i=0;i<60;i++){
  const x=rand()*32-16,z=rand()*29-11
  if(z>1||z< -8)mess(x,z,-.026,2,2,8)
 }
 // A raised ring of leaf mould marks the playable edge.
 for(let i=0;i<4;i++){
  const edge=(u,y,v)=>i<2?[u,y,i===0?-10.3-v:16.3+v]:[i===2?-14.3-v:15.3+v,y,u]
  for(let j=-16;j<18;j+=2){
   quad('litter',0x9f916d,edge(j,-.05,0),edge(j+2,-.05,0),edge(j+2,2.1,2.5),edge(j,2.1,2.5),.5,.6)
   quad('crown',0x799b68,edge(j,-.38,.3),edge(j+2.7,-.38,.3),edge(j+2.7,1.7,.3),edge(j,1.7,.3))
  }
 }
 texture('plaster',512,512,(c,w,h)=>{
  c.drawImage(imgs.wall,0,0,w,h)
  for(let i=0;i<52;i++){
   const x=rand()*w,y=rand()*h
   for(let j=0;j<30;j++){
    c.fillStyle='#44382616';c.fillRect(x+rand()*47,y+rand()*21,1+rand()*5,rand()*56)
   }
  }
  for(let i=0;i<6;i++){
   let x=rand()*w,y=rand()*h;c.beginPath();c.moveTo(x,y)
   for(let j=0;j<13;j++){x+=rand()*12-8;y+=rand()*8;c.lineTo(x,y)}
   c.strokeStyle='#47372480';c.lineWidth=1.5;c.stroke()
  }
 })
 // House. Raised lintels leave the three rooms on each side connected.
 floor(-11,-1,-7.8,0,.003,'wood',2.4,0xc0ac97)
 floor(-10.9,-8.1,-3.9,-.1,.008,'wall',2,0x9f998e)
 for(const [x,z,w,d,type] of walls){
  const h=type==='door'?2.24:type?2.11:0
  box(x,(3.05+h)/2,z,w,3.05-h,d,0xe4d9bf,'plaster',2.5)
  if(type==='window'){
   box(x,.43,z,w,.86,d,0xb5b098,'moss',2)
   pl(x,.89,z,w+.09,.09,d+.09)
   pl(x,1.5,z,.047,1.2,.047)
  }
  if(type){
   for(const dir of [-1,1])pl(x+(w>d?dir*w/2:0),h/2,z+(d>w?dir*d/2:0),w>d?.1:.24,h,d>w?.1:.24)
   pl(x,h,z,w+.05,.12,d+.05)
  }else box(x,.24,z,w+.018,.48,d+.018,0x94826b,'moss',2)
 }
 box(-6,3.15,-3.9,10.76,.22,8.52,0x958c79,'wall',2.5)
 pl(-6,2.98,.32,10.72,.16,.15)
 for(let i=0;i<18;i++)pl(-11+i*.59,2.91,.11,.11,.12,.65)
 for(let i=0;i<7;i++)pl(-6,2.89,-.6-i*1.1,9.9,.16,.13)
 for(const [x,z] of [[-9,-1],[-5,-3],[-6,-6],[-2,-2],[-9,-6],[-3,-6]]){
  mess(x,z,.018,1.7,1.8,58)
  for(let j=0;j<6;j++)pl(x+rand(),.036+rand()*.026,z+rand(),.13,.023,.66,0x938272)
 }
 for(const x of [-10.85,-10])pl(x,1.07,-6,.07,2.14,2.3)
 for(let j=0;j<5;j++)pl(-10.4,.09+j*.48,-6,.9,.055,2.3)
 pl(-2.6,.49,-7.28,2,.98,.78)
 for(let j=0;j<3;j++){pl(-2.6,.2+.31*j,-6.86,1.92,.26,.07);box(-2.6,.2+.31*j,-6.81,.25,.054,.09,iron)}
 mark('october');face('datepage',-6,1,-7.685,.69,.86);mark(null)
 box(-6,1.87,-7.65,.74,.034,.04,iron)
 function bowl(x,y,z,r,t){
  const at=(a,h,k)=>[x+Math.cos(a)*r*k,y+h*r,z+Math.sin(a)*r*k]
  for(let i=0;i<14;i++){
   const a=i*Math.PI/7,b=(i+1)*Math.PI/7
   quad('white',t,at(a,0,.62),at(b,0,.62),at(b,.65,1),at(a,.65,1))
   quad('white',0x8c867c,at(a,0,.62),at(b,0,.62),[x,y,z],[x,y,z])
  }
 }
 for(let j=0;j<6;j++)for(let k=0;k<1+j%4;k++)bowl(-10.45+j%3*.4,.02+k*.066,-3.44+Math.floor(j/3)*.4,.19,0xd9d6bd)
 mark('china');bowl(-10,.03,-2.55,.26,0xbcc4bf);beam([-10.2,.22,-2.6],[-9.63,.13,-2.5],.038,0xe0dac6);mark(null)
 // Kennel bays, mesh gates and the torn rear tarpaulin.
 floor(1,13,-3.6,0,0,'wall',1.5,0x8d8272)
 box(7,1.18,-3.55,12,2.36,.08,0x4b4541,'wood',1.1)
 for(let i=0;i<92;i++){
  const x=.56+i*.14
  for(const sign of [-1,1])quad('rust',0xafa895,[x+.07*sign,2.48,.4],[x,2.526,.4],[x,2.806,-4],[x+.07*sign,2.76,-4],.25,3)
 }
 for(let x=1;x<=13;x+=3){
  for(let z of [0,-3.6])box(x,1.25,z,.12,2.52,.12,0xa35945,'rust')
  box(x,.34,-1.81,.11,.68,3.58,0xb5a68e,'wall',1.8)
  quad('mesh',0xa88569,[x,.67,0],[x,.67,-3.6],[x,2.48,-3.6],[x,2.48,0],3,1.6)
  if(x===13)break
  for(let y of [.24,2.33])box(x+1.5,y,0,3,.09,.085,iron)
  for(let dx of [1.04,2.49])box(x+dx,1.2,0,.063,2.36,.064,0x753731)
  face('mesh',x+.51,.22,0,1,2.1,0xb09881,.82,2)
  face('mesh',x+2.75,.22,0,.48,2.1,0xcabaac,.4,2)
  if(x===4||x===10)face('mesh',x+1.77,.22,.01,1.43,2.1,0xc4ac97,1.4,2)
  for(let j=0;j<8;j++){
   const a=x+rand()*.92
   rope([[a,2.44,.06],[a+.14,1.63,.19],[a-.04,.83,.13],[a+.15,rand()*.6,.31]],0x96897a,.013)
  }
  mess(x+1.5,-1.8,.01,2.4,2.9,34)
  bowl(x+.46,.02,-1,.22,0x999c93)
  if(x!==7)face('sheet',x+1.5,.03,-3.68,3,2.53)
 }
 face('sheet',11.5,.06,.12,3,2.38)
 quad('sheet',0xc4c8ce,[13.1,.04,.12],[13.1,.04,-3.68],[13.1,2.56,-3.68],[13.1,2.44,.12])
 mark('canvas');face('sheet',8.5,.03,-3.68,3,2.53);mark(null)
 rope([[8.92,1.58,-3.74],[8.84,1.15,-3.78],[8.73,1.52,-3.75]])
 box(8.84,1.08,-3.79,.15,.18,.023,0xe3d8be)
 for(const x of [5.22,5.93])box(x,1.08,.037,.11,.23,.135,0x563429)
 mark('latch')
 box(5.57,1.08,.12,1,.06,.063,0xaa9380)
 rope([[5.47,1.1,.14],[5.48,.53,.18],[5.54,.4,.21]],0xccb796)
 mark(null)
 for(let x of [2.48,-2.3]){
  const yard=x<0,z=yard?4.55:-3.42,y=yard?1.61:.94
  beam([x-.27,y,z-.14],[x+.09,y,z+.04],.046,0xae9c76)
  mark(yard?'tether':'lead')
  rope([[x,y,z],[x-.14,y-.52,z+.13],[x-.08,y-.77,z+.16],[x+.15,y-.73,z+.19],[x+.1,y-.52,z+.12],[x-.14,y-.52,z+.13]],red,.054)
  box(x,y-.78,z+.18,.14,.068,.046,0xe2bd7c)
  mark(null)
 }
}
function motion(id,s,k,x,y,z){
 if(id==='latch')x-=k*.37
 if(id==='china')y+=k*Math.abs(Math.sin(7*s))*.088
 if(id==='october')z+=k*(1.86-y)*.46
 if(id==='canvas')z-=k*(2.56-y)*(.095+.05*Math.sin(8*s))
 if(id==='lead'||id==='tether')x+=k*Math.sin(s*6)*(id==='lead'?.94-y:1.61-y)*.52
 return [x,y,z]
}
const house=(x,z)=>x< -1&&x> -11&&z<0&&z> -7.8
const pen=(x,z)=>x>1&&x<13&&z<0&&z> -3.6
export const field={
 id:'gokcheon',build,route,motion,seed:20101017,
 preview(p,i,aspect,height){p.pitch=[-.05,-.065,-.12,-.095][i];if(aspect>1&&height<=655)p.yaw+=i===0?.14:.21},
 anchors:[[-6,2.68,.18,2.3,.67],[4,3.52,.5,3,1.4],[10,3.6,-4,1.8,1.3],[-6,2.48,-7.64,1.4,.61]],
 shoes:[-4.48,.02,.54],
 frames(frame,cream,rust){for(let z of [0,-1.8,-3.6]){frame(0,2.34,z,2,.27,.18,rust);frame(0,2.13,z,.46,.19,.18,cream)}},
 leaves:['crown'],noShadow:['forest','sheet'],sky:['#6e8394','#e0cfab'],
 software:{
  light:(x,y,z)=>y>3?1:house(x,z)?.32+.54*Math.exp(z*.53)+.24*Math.exp(-Math.min(-1-x,x+11)):pen(x,z)?.54+.37*Math.exp(z):.97,
  fog:(sky,x,z)=>!sky&&house(x,z)?.24:1
 },
 lightGLSL:`
 float houseEdge=max(abs(w.x+6.)-5.,abs(w.z+3.9)-3.9);
 float shedEdge=max(abs(w.x-7.)-6.,abs(w.z+1.8)-1.8);
 float well=0.;
 float outdoors=smoothstep(-.19,.05,min(houseEdge,shedEdge));
 float level=mix(houseEdge<shedEdge?.32+.54*exp(min(w.z,0.)*.53)+.24*exp(min(abs(w.x+6.)-5.,0.)):.54+.37*exp(min(w.z,0.)),1.,outdoors);
 if(w.y>3.)level=1.;
 level*=.88+.15*N.y+.12*N.x+.09*N.z;
 if(w.y<.06)level*=.85+.09*sin(w.x*1.8+w.z)+.12*sin(w.z*1.7-w.x);
 if(abs(N.y)<.25)level*=.65+.35*smoothstep(0.,.65,w.y);
 `
}
