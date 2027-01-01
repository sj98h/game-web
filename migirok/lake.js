// Both the visible shell and the walking boundaries use these wall segments.
const walls=[], posts=[]
function segment(level,x,z,w,d){walls.push({level,x,z,w,d})}
for(const level of [0,1]){
 for(const x of [-8.72,-5,-1.94,1.94,5,8.72])segment(level,x,0,x===-5||x===5?1.13:.7,.38)
 for(const x of [-9,9]){
  segment(level,x,-.94,.36,1.86)
  segment(level,x,-4.9,.36,2.4)
  segment(level,x,-10.12,.36,1.76)
 }
 if(!level){
  for(const x of [-3,3]){
   segment(level,x,-.56,.3,1.16)
   segment(level,x,-5.5,.3,4.7)
   segment(level,x,-10.55,.3,.95)
  }
 }else for(const x of [-3,3])for(const z of [-3.5,-7.6])segment(level,x,z,.62,.62)
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const stairHeight=z=>clamp((1-z)/2,0,3.6)
const onSteps=(x,z)=>x>9.02&&x<11.38&&z<1&&z> -9.25
const overPit=(x,z)=>x< -3.85&&x> -8.15&&z< -2.85&&z> -8.15
export function lakeRoute(){
 let x=0,z=14,y=0,yaw=0,pitch=0,phase=0,travel=0
 function attempt(a,b){
  if(Math.abs(a)>14||b>18||b< -10.56)return
  const stair=onSteps(a,b),next=stair?stairHeight(b):a<=9.02&&y>3.25?3.6:0
  if(Math.abs(next-y)>.125)return
  if(next>3.25&&!stair&&(b>-.44||a< -8.55||a>9.02))return
  if(Math.abs(b)<.4&&Math.abs(a)>1.36&&Math.abs(a)<9.1)return
  if(!next&&a>8.55&&a<9.36&&b<.1)return
  if(next>3.25&&a>8.55&&a<9.4&&(b> -6.42||b< -8.93))return
  if(stair&&(a<9.36||a>11.04||b< -8.93)&&!(a<9.4&&b<=-6.42&&b>=-8.93))return
  if(!next&&b< -9.24&&a>9&&a<11.4)return
  if(!next&&a< -8.6&&a> -9.4&&b<0)return
  if(!next&&overPit(a,b)&&Math.abs(a+6)>.57)return
  if(!next&&Math.abs(a)<1.18&&b< -8.61)return
  if(next===3.6&&a< -6.86&&b< -7.21)return
  if(next===3.6&&Math.abs(a)<3.1&&b< -10.08)return
  if(next===3.6&&a< -5.25&&a> -6.75&&b< -10.1)return
  for(const w of walls)if(w.level===(next>2?1:0)&&Math.abs(a-w.x)<w.w/2+.22&&Math.abs(b-w.z)<w.d/2+.22)return
  for(const [tx,tz] of posts)if((a-tx)**2+(b-tz)**2<.23)return
  x=a;z=b;y=next
 }
 function sector(){
  if(onSteps(x,z))return 6
  if(z>=0||Math.abs(x)>9)return 0
  if(y>3)return x>3?7:x< -3?8:9
  return x< -3?(overPit(x,z)?3:2):x>3?4:z< -7?5:1
 }
 function material(){return ['grass','stone','gravel','wood','gravel','metal','stone','stone','stone','gravel'][sector()]}
 return {sector,material,area:()=>[0,2,3,3,1,2,0,1,1,2][sector()],
 label:()=>['숲길','중앙 통로','수조','판자다리','수위실','점검구','외부 계단','2층 계단참','2층 당직실','2층 관측실'][sector()],
 position:()=>({x,z,y,yaw,pitch,upper:y>3.5}),
 reset(X,Z,A){x=X;z=Z;yaw=A;pitch=Z>1?.04:-.09;phase=travel=0;y=X===-4&&Z===-5.4?3.6:0},
 look(a,b){yaw+=a;pitch=clamp(pitch+b,-1.38,1.38)},
 advance(dt,u,v,step){
  let speed=Math.hypot(u,v),d=dt*(sector()===3?1.12:sector()===6?1.22:1.52)/Math.max(1,speed)
  let c=Math.cos(yaw),s=Math.sin(yaw),ox=x,oz=z,n=Math.ceil(d/.043)
  for(let i=0;i<n;i++){attempt(x+(c*u+s*v)*d/n,z);attempt(x,z+(s*u-c*v)*d/n)}
  const dl=Math.hypot(x-ox,z-oz);travel+=dl;phase+=dl*4.8
  if(travel>(sector()===6?.45:.68)){step(material(),Math.min(speed,1));travel=0}
  const k=Math.min(1,dl*36),sway=sector()===3?.014:0
  return {x,z,y:1.58+y+Math.sin(phase*2)*.022*k,yaw,pitch:pitch+(sector()===6?.18*c*Math.min(1,y,3.6-y):0),roll:Math.sin(phase)*(.007+sway)*k}
 }}
}

export function buildLake({texture,box,beam,quad,mark,mess,rand,floor,imgs}){
 posts.length=0
 const rust=0x754434,steel=0x413932,ochre=0xe2af37,bone=0xb4a88d
 const rock=(x,y,z,w,h,d,t=0xb0aba2)=>box(x,y,z,w,h,d,t,'wall',2.45)
 const masonry=(x,y,z,w,h,d,t=0xffceaf)=>box(x,y,z,w,h,d,t,'brick',1.12)
 const rail=(a,b,w=.045,t=steel)=>beam(a,b,w,t)
 texture('loam',768,768,(c,w,h)=>{
  c.drawImage(imgs.dirt,0,0,w,h);c.fillStyle='#3726228f';c.fillRect(0,0,w,h)
  for(let i=0;i<2600;i++){
   const x=rand()*w,y=rand()*h,a=rand()*6.28,r=rand()*11+3
   c.save();c.translate(x,y);c.rotate(a);c.fillStyle=['#896951','#4f3f30','#b78b58','#aa794a','#716345','#684c37'][i%6]
   c.beginPath();c.moveTo(-r,0);c.lineTo(-.3*r,-r*.57);c.lineTo(.15*r,-r*.34);c.lineTo(r,0);c.lineTo(-.42*r,r*.46);c.fill()
   c.strokeStyle='#e0c99560';c.beginPath();c.moveTo(-r*1.2,0);c.lineTo(r*.6,.05*r);c.stroke();c.restore()
  }
 })
 texture('plank',384,128,(c,w,h)=>{
  c.drawImage(imgs.wood,0,0,w,h)
  c.fillStyle='#dbd7c7aa';c.fillRect(0,0,w,h)
  for(let i=0;i<600;i++){
   c.fillStyle=i%2?'#49280934':'#fbf6da53';c.fillRect(rand()*w,rand()*h,rand()*130,rand()*3)
  }
 })
 texture('reservoir',512,512,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#6e827d');g.addColorStop(.37,'#718e92');g.addColorStop(.46,'#355256');g.addColorStop(1,'#162326');c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<2600;i++){
   c.fillStyle=i%5?'#a8c8cb25':'#18212344';c.fillRect(rand()*w,rand()*h,2+rand()*35,1+rand()*2)
  }
 })
 texture('copse',768,768,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  function branch(x,y,a,len,depth){
   let X=x+len*Math.sin(a),Y=y-len*Math.cos(a)
   c.strokeStyle=depth>3?'#322923':'#564538';c.lineWidth=.5+depth*depth*.39
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
   if(depth){branch(X,Y,a-.24-rand()*.45,len*.67,depth-1);branch(X,Y,a+.04+rand()*.41,len*.79,depth-1)}
   else for(let j=0;j<9;j++){
    c.fillStyle=['#8f5933b5','#b88a48bc','#674832d4','#b48138af'][j%4];c.fillRect(X+rand()*56-26,Y+rand()*38-21,rand()*8+2,rand()*6+2)
   }
  }
  for(let i=0;i<12;i++)branch(i*w/11,h,(rand()-.5)*.4,128+rand()*110,7)
 })
 texture('crown',512,384,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  for(let i=0;i<80;i++){
   const u=(rand()-.5)*.9,v=rand()*.74+.1,x=w*(.5+u),y=h*v
   c.strokeStyle='#563729';c.lineWidth=1+rand()*2
   c.beginPath();c.moveTo(w/2,h*.73);c.quadraticCurveTo(w*(.5+u*.7),h*.58,x,y);c.stroke()
   for(let j=0;j<65;j++){
    c.fillStyle=['#784728cf','#b36e37c5','#8c682d9c','#b4874a91'][j%4]
    c.fillRect(x+rand()*53-28,y+rand()*48-23,rand()*9+1,rand()*7+1)
   }
  }
 })
 const woods=(x,z,w,h,a,y=0,m='copse')=>{
  let u=w*Math.cos(a)*.5,v=w*Math.sin(a)*.5
  quad(m,0xffe6d5,[x-u,y-.2,z-v],[x+u,y-.2,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v])
 }
 floor(-43,43,0,42,-.03,'loam',6);floor(-43,43,-41,-11,-.03,'loam',6)
 for(const x of [-43,9])floor(x,x+34,-11,0,-.03,'loam',6)
 for(let i=0;i<4;i++)for(let j=-2;j<2;j++){
  let edge=(x,y,z)=>[[x,y,z],[-z,y,x],[-x,y,-z],[z,y,-x]][i],z=-30-rand()*3
  quad('forest',0xc89668,edge(j*18,-1,z),edge(j*18+18,-1,z),edge(j*18+18,16,z),edge(j*18,16,z))
  let [X,Y,Z]=edge(j*18+9,0,z+5);woods(X,Z,19,20,i*1.57)
 }
 for(let i=0;i<90;i++){
  const x=rand()*48-24,z=rand()*48-24
  if((x> -11&&x<12.5&&z<2&&z> -12)||(Math.abs(x)<5&&z>0&&z<19))continue
  if(Math.abs(x)<14&&z>=-11&&z<=18)posts.push([x,z])
  const h=6+rand()*9,w=.17+rand()*.28,dx=rand()*3-1.5
  rail([x,-.11,z],[x+dx,h,z+.8],w,0x392e28)
  for(let j=0;j<4;j++){
   const q=.36+rand()*.53
   rail([x+dx*q,h*q,z+.8*q],[x+dx+(j%2?1:-1)*(rand()*3+1),h*q+3,z+rand()*3-1.5],w*.31,0x45382f)
  }
  if(i%2&&(Math.abs(x)>12||z< -12||z>18))woods(x,z,8,h+2,rand()*3)
  else {
   const width=5+rand()*3,angle=rand()*3
   woods(x+dx,z+.8,width,h*.48,angle,h*.72,'crown')
  }
 }
 for(let x of [-7.7,7.4,12.9]){
  posts.push([x,6.8]);rail([x,0,6.8],[x+1,11,6.2],.28,0x39322b)
  rail([x+.5,5.5,6.5],[x*.6,8,6.5],.118,0x4a3925)
  woods(x*.74,6.6,8,6,.2,6.8,'crown')
 }
 for(let i=0;i<340;i++){
  let z=rand()*17,x=rand()*31-15
  if(Math.abs(x)<2.2||x>9&&x<11.6&&z<3)continue
  const h=rand()*.54+.14
  for(let j=0;j<3;j++)rail([x,-.05,z],[x+rand()*.65-.31,h*rand(),z+rand()*.5-.24],.015,0x9f854c)
 }
 mess(0,8,0,24,16,530)
 // Cantilevered concrete floors, unfinished brick piers and open bays
 floor(-9,9,-11,-8,0,'dirt',4,0xada7a1)
 floor(-9,9,-3,0,0,'dirt',4,0xcac0af)
 for(const [a,b] of [[-9,-8],[-4,9]])floor(a,b,-8,-3,0,'dirt',4,0xb6aea4)
 for(const y of [3.6,7.2]){
  rock(-.32,y-.16,-5,18.86,.32,12.5,0xa29d97)
  rock(0,y-.27,1.22,19.7,.54,.26,0xb7afa1)
  for(const x of [-9,-3,3,9])rock(x,y-.44,-5.1,.46,.26,11.8,0x8f8b80)
  for(const z of [-10.9,-5,-.1])rock(0,y-.42,z,18.4,.34,.45,0x948e86)
  for(let i=0;i<46;i++){
   let x=rand()*19-9.5,h=.06+rand()*.27
   box(x,y-h/2,1.355,.016+rand()*.086,h,.013,0x776957,'rust')
  }
 }
 for(const {x,z,w,d,level} of walls)masonry(x,level*3.6+1.65,z,w,3.3,d)
 for(const y of [0,3.6]){
  masonry(0,y+1.66,-11,18.28,3.32,.34)
  for(const x of [-9,9]){
   masonry(x,y+.44,-2.76,.35,.88,2)
   if(!y||x<0)masonry(x,y+.36,-7.66,.35,.72,3.22)
  }
  for(const x of [-6.75,-3.46,3.46,6.75]){
   masonry(x,y+.36,0,2.85,.72,.32)
   for(let i=0;i<5;i++)masonry(x+.55,y+.78+i*.116,0,1.64-i*.29,.116,.31)
  }
  for(let i=0;i<76;i++){
   let x=rand()*17.6-8.8
   box(x,y+.2+Math.floor(rand()*10)*.298,-10.825,.142,.083,.021,0x352826)
   if(i%4===0)masonry(x,y+.08,-10.49-rand()*.38,.34,.16,.18)
  }
  for(let i=0;i<5;i++)mess(-7+i*3.45,-1.16,y,2.75,1.73,68)
  mess(1,-9,y,13,3,110)
 }
 for(let x of [-6,-2,2,6])masonry(x,4,0,4,.8,.29)
 // Exterior stair from the east side, rising toward the rear.
 for(let i=0;i<20;i++){
  const z=.82-.36*i,y=(i+1)*.18
  rock(10.2,y/2,z,2.37,y,.36)
  mess(10.2,z,y,2,.29,5)
 }
 rock(10.2,1.8,-7.73,2.38,3.6,3.06)
 for(let i=0;i<6;i++)rail([11.23,i*.72,1-i*1.44],[11.23,i*.72+.92,1-i*1.44],.052,rust)
 rail([11.23,.92,1],[11.23,4.52,-6.2],.066,rust)
 rail([11.23,4.52,-6.2],[11.23,4.52,-9.15],.066,rust)
 rail([11.23,3.6,-9.15],[11.23,4.52,-9.15],.052,rust)
 // Tank, tide stains, inspection slots and suspended boards.
 // The deck owns the entire top surface. Only draw the four exposed inner faces.
 const rim=[[-8,-3],[-4,-3],[-4,-8],[-8,-8]]
 for(let i=0;i<4;i++){
  const [x,z]=rim[i],[u,v]=rim[(i+1)%4]
  quad('wall',i%2?0x9a9d90:0x9b9a8a,[x,-1.88,z],[u,-1.88,v],[u,0,v],[x,0,z],Math.hypot(x-u,z-v)/2.45,1.88/2.45)
 }
 for(let i=0;i<6;i++){
  box(-4.014,-.73,-3.48-i*.75,.04,.32,.48,0x202324)
  box(-4.042,-.9,-3.48-i*.75,.1,.055,.51,bone)
 }
 floor(-8,-4,-8,-3,-1.88,'reservoir',5)
 for(let i=0;i<68;i++){
  let x=rand()*3.6-7.8,z=-7.9+rand()*4.7
  box(x,-1.863,z,.08,.018,.14,i%2?0x96845e:0x614935)
 }
 for(let x of [-7.56,-7])rail([x,-1.99,-7.71],[x,.44,-7.71],.045,rust)
 for(let i=0;i<8;i++)rail([-7.56,.37-i*.286,-7.71],[-7,.37-i*.286,-7.71],.042,rust)
 for(const x of [-6.77,-5.23]){
  for(let z of [-2.87,-8.13])rail([x,-.08,z],[x,1.18,z],.073,steel)
  const rope=t=>[x,1.06-.31*Math.sin(Math.PI*t),-2.87-t*5.26]
  for(let i=0;i<14;i++){
   const a=rope(i/14);rail(a,rope((i+1)/14),.032,bone)
   if(i%3===1)rail(a,[x,0,a[2]],.02,bone)
  }
  rail([x,-.076,-2.9],[x,-.076,-8.1],.073,steel)
 }
 for(let i=0;i<17;i++){
  if(i===12)mark('bridge')
  let z=-3.14-i*.296
  box(-6+rand()*.13-.065,.012,z,1.67,.081,.244+rand()*.042,i%4?0xbeb29e:0x948272,'plank',1.74)
  for(let x of [-6.69,-5.31])box(x,.057,z,.044,.015,.046,steel)
  mark(null)
 }
 // The bell, hatch and level gauge are mounted on the unfinished structure.
 rail([0,3.2,-5],[0,2.79,-5],.035)
 rail([.18,3.2,-5],[.32,2.74,-5],.016)
 mark('bell')
 for(let i=0;i<7;i++)box(0,2.79-i*.057,-5,.19+i*.057,.06,.18+i*.049,0xc89547,'rust')
 box(0,2.36,-5,.126,.136,.126,steel);mark(null)
 box(0,.03,-9.6,2.24,.06,1.75,0x191914)
 for(let x of [-1.08,1.08])box(x,.08,-9.6,.11,.158,1.76,rust,'rust')
 mark('hatch')
 box(0,.128,-9.6,2.04,.081,1.62,0x928579,'iron',1.2)
 for(let z of [-10.31,-8.89])box(0,.199,z,2.02,.066,.07,steel)
 box(0,.21,-9.02,.38,.093,.075,bone);mark(null)
 mark('line')
 for(let y of [1.36,1.47])box(5.95,y,-10.791,5.66,.058,.02,ochre)
 mark(null)
 box(4.48,1.48,-10.75,.34,2.86,.057,0xd9ceb0)
 for(let i=0;i<29;i++)box(4.38+(i%5?0:.059),.14+i*.096,-10.709,i%5?.108:.23,.024,.021,steel)
 for(let x of [7.96,8.34]){
  box(x,1.53,-10.49,.14,3.05,.14,0xab825e,'rust',.62)
  for(let y of [.54,1.93,2.7])box(x,y,-10.49,.215,.12,.212,steel)
 }
 // Upstairs, pale brickwork around a sealed arched grille.
 for(let x of [-1.93,1.93])masonry(x,5.16,-10.58,1.88,3.12,.44,0xfff9ed)
 box(0,4.96,-10.751,2,2.74,.11,0x211e1c)
 for(let i=0;i<=12;i++){
  const x=-.94+i*.156,h=1.78+Math.sqrt(1-x*x)
  rail([x,3.61,-10.445],[x,3.6+h,-10.445],.04)
  if(i){let a=(i-1)*Math.PI/12,b=i*Math.PI/12
   rail([Math.cos(a),5.37+Math.sin(a),-10.409],[Math.cos(b),5.37+Math.sin(b),-10.409],.118,rust)}
 }
 for(let i=0;i<6;i++)box(0,3.74+i*.36,-10.39,1.97,.048,.06,steel)
 mark('boots')
 for(let x of [6.85,7.15]){
  box(x,3.684,-9.82,.21,.155,.4,0x2e2b27)
  box(x,3.89,-9.9,.202,.41,.226,0x343331)
  box(x,4.109,-9.9,.227,.046,.242,0x554a3d)
  box(x,4.134,-9.9,.18,.009,.175,0x131216)
 }
 mark(null)
 texture('duty',512,256,(c,w,h)=>{
  c.fillStyle='#273b38';c.fillRect(0,0,w,h);c.strokeStyle='#d3cbb1';c.lineWidth=5;c.strokeRect(11,11,490,234)
  c.fillStyle='#f7efd0';c.textAlign='center';c.font='bold 74px sans-serif';c.fillText('야 간 당 직',256,116)
  c.font='bold 40px sans-serif';c.fillText('출근  1회    /    퇴근  2회',256,194)
 })
 quad('duty',0xffffff,[-7.1,5.52,-10.74],[-4.9,5.52,-10.74],[-4.9,6.62,-10.74],[-7.1,6.62,-10.74])
 box(-6,4.95,-10.57,.88,.91,.43,0x414943)
 box(-6,4.96,-10.345,.78,.78,.045,0x9c9b82)
 box(-6,5.12,-10.314,.61,.143,.046,0x1e2421)
 mark('clock')
 box(-6,5.045,-10.279,.425,.24,.026,0xfff1be)
 for(let i=0;i<4;i++)box(-6,5.1-i*.047,-10.259,.34,.014,.015,0x6d4f35)
 mark(null)
 for(let i=0;i<4;i++)box(-7.55,3.63+i*.092,-8.47,.9,.09,1.87,i%2?0x897156:0xa88866,'wood')
}
export function lakeMotion(id,s,cycle,x,y,z){
 if(id==='bell'){const a=.68*Math.sin(10*s)*cycle,d=y-2.8;x+=Math.sin(a)*d;y=2.8+Math.cos(a)*d}
 if(id==='bridge')y-=.24*Math.abs(Math.sin(6*s))*cycle
 if(id==='line')y+=.96*cycle
 if(id==='hatch'){let a=.73*clamp(s/.89,0,1)*clamp((.96-s)/.08,0,1),d=z+10.38;y+=d*Math.sin(a);z=-10.38+d*Math.cos(a)}
 if(id==='boots'){z+=cycle*1.16;y+=cycle*Math.max(0,Math.sin(s*9+(x>7?Math.PI:0)))*.33}
 if(id==='clock')y-=.196*cycle
 return [x,y,z]
}

function lakePreview(p,preview,aspect,height){
 let narrow=aspect<=1,side=!narrow&&height<=655
 if(preview===0)Object.assign(p,narrow?{x:-3.2,y:1.26,z:15.3,yaw:.15,pitch:.11}:{x:-4.9,y:1.31,z:15.4,yaw:side?.56:.033,pitch:.146})
 if(preview===1)Object.assign(p,{pitch:-.387,yaw:narrow?0:side?.28:-.245})
 if(preview===2)Object.assign(p,{pitch:-.072,yaw:narrow?.21:side?.56:-.083})
 if(preview===3)Object.assign(p,{pitch:.04,yaw:narrow?-.37:side?-.1:-.64})
}

export const field={
 id:'lake',route:lakeRoute,build:buildLake,motion:lakeMotion,preview:lakePreview,
 seed:1302645256,
 anchors:[
  [-5.3,6.5,.84,5.4,1.7],[5,11,-2,6.8,8.4],
  [1.3,2.68,-10.17,2.74,1.13],[-7.38,2.61,-6.94,1.54,1.08]
 ],
 shoes:[1.51,0,.55],
 frames(frame,cream,rust){
  for(const z of [-1.4,-3.4,-5.4,-7.4]){
   frame(0,3.04,z,5.88,.47,.37,cream)
   for(let i of [-1,1])frame(2.69*i,2.76,z,.37,.88,.43,rust)
  }
 },
 leaves:[],noShadow:['forest'],
 software:{
  light:(X,Y,Z)=>Z>=0||Z<=-11||Math.abs(X)>=9||Y>7?1:Y<0?.72:.45+.49/(1+Math.abs(Z)*.71)+.36/(1+Math.abs(Math.abs(X)-9)),
  fog:(sky,X,Z)=>sky||Z>0||Math.abs(X)>9||Z< -11?1:.22
 },
 lightGLSL:`
 float outdoors=smoothstep(-.32,.28,max(max(abs(w.x)-9.,w.z),-11.-w.z));
 float well=0.;
 float edge=exp(-abs(w.z)*.46)+exp(-abs(abs(w.x)-9.)*.62)*.72;
 float level=mix(.45+.49*edge+.095*step(3.6,w.y),1.,outdoors);
 if(w.y>7.1)level=1.;
 level*=.89+.17*N.y+.11*N.x+.08*N.z;
 if(w.y>=0.&&w.y<7.1&&abs(N.y)<.3)level*=.66+.34*smoothstep(0.,.67,mod(w.y,3.6));
 if(w.y<-.1&&w.x< -3.8&&w.x> -8.2&&w.z< -2.8&&w.z> -8.2)level=.63;
 if(w.z>.25&&w.y<.06)level*=.76+.13*sin(w.x*.8-w.z*1.2)+.11*sin(w.x*1.92+w.z*2.3);
`
}
