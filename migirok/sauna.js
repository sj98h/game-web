import {saunaRoute} from './saunaRoute.js'
export function saunaMotion(id,s,k,x,y,z){
 if(id==='june')z+=Math.max(0,4.98-y)*k*.29
 if(id==='receiver')y+=k*.075
 if(id==='scrub')x+=k*(z<-12.2?.18:-.16)
 if(id==='barber')x-=k*.31
 if(id==='pump')z+=k*.036*Math.sin(s*23)
 if(id==='shoes')y+=k*.013
 return [x,y,z]
}
export function buildSauna({texture,box,beam,quad,mark,mess,rand,floor,imgs,block}){
 const W=0xffffff,iron=0x857f73,black=0x292926,red=0x982f2d,blue=0x274776,brass=0xbd943a,pink=0xcb8797
 const solid=(x,y,z,w,h,d,...a)=>{box(x,y,z,w,h,d,...a);block(x,z,w,d)}
 function stroke(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function age(c,w,h,amount){
  c.globalAlpha=.37;c.drawImage(imgs.wall,0,0,w,h);c.globalAlpha=1
  for(let j=0;j<amount;j++){
   const x=rand()*w,y=rand()**2*h*(rand()>.5?1:-1),r=rand()**3*61+4
   for(let i=0;i<55;i++){
    let a=rand()*6.28,b=rand()*r,s=rand()**3*6+1
    c.fillStyle=i%4?'rgba(29,32,23,.42)':'rgba(88,83,52,.26)'
    c.beginPath();c.arc(x+Math.sin(a)*b,(h+y+Math.cos(a)*b)%h,s,0,7);c.fill()
   }
  }
 }
 texture('mildew',512,512,(c,w,h)=>{stroke(c,'#c7c3a5',0,0,w,h);age(c,w,h,368)})
 texture('ceramic',512,512,(c,w,h)=>{
  stroke(c,'#696861',0,0,w,h)
  for(let i=0;i<36;i++){
   let x=i%6*w/6,y=Math.floor(i/6)*h/6
   stroke(c,'#f0eee9',x+1,y+1,83,83)
   stroke(c,'rgba(168,169,159,'+(.15+rand()*.42)+')',x+2,y+3,81,81)
  }
  age(c,w,h,15)
 })
 texture('vent',256,256,(c,w,h)=>{
  stroke(c,'#b8b7ab',0,0,w,h)
  let g=c.createRadialGradient(109,102,10,128,128,116)
  g.addColorStop(0,'#cccabf');g.addColorStop(.8,'#9e9d98');g.addColorStop(1,'#c8c8be')
  c.fillStyle=g;c.beginPath();c.arc(128,128,115,0,7);c.fill()
  c.strokeStyle='#625c4e';c.lineWidth=5;c.strokeRect(0,0,w,h);age(c,w,h,11)
 })
 texture('stonework',512,512,(c,w,h)=>{
  stroke(c,'#a49f90',0,0,w,h)
  for(let j=0;j<11;j++)for(let i=0;i<11;i++){
   let x=i*48+(j%2)*23,y=j*49
   c.fillStyle=['#494849','#666359','#807a6b','#544c44'][Math.floor(rand()*4)]
   c.beginPath();for(let f=0;f<6;f++){let t=f*1.047;c.lineTo(x+Math.cos(t)*(20+rand()*9),y+Math.sin(t)*(21+rand()*9))}c.fill()
  }age(c,w,h,56)
 })
 texture('mesh',128,128,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  for(let i=0;i<w;i+=9){stroke(c,'#d2cfc0',i,0,5,h);stroke(c,'#aea696',0,i,w,5)}
 })
 texture('netting',256,256,(c,w,h)=>{
  stroke(c,'#193d2e',0,0,w,h)
  for(let i=-w;i<w*2;i+=10){
   c.strokeStyle=i%3?'#347953':'#538b59';c.lineWidth=4;c.beginPath();c.moveTo(i,0);c.lineTo(i-w,h);c.moveTo(i,0);c.lineTo(i+w,h);c.stroke()
  }
 })
 texture('smokeGlass',256,512,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,w,h);for(let [i,v] of ['#101618','#5d696b','#243035','#495953','#19201f'].entries())g.addColorStop(i/4,v)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<1600;i++)stroke(c,'#dbdbcd27',rand()*w,rand()*h,rand()*2,rand()*19)
 })
 function print(id,name,bg,ink,size=62){
  texture(id,512,128,(c,w,h)=>{
   stroke(c,bg,0,0,w,h);c.strokeStyle='#38382e';c.lineWidth=9;c.strokeRect(0,0,w,h)
   c.fillStyle=ink;c.font='bold '+size+'px "Noto Sans CJK KR",sans-serif';c.textAlign='center';c.fillText(name,256,64+size*.34,475)
  })
 }
 print('caution','추 락 주 의','#dda929','#8e2016',79)
 print('lady','♨   여    탕','#fff4dc','#b53133',86)
 print('man','남    탕','#f4cf28','#231d15',88)
 print('notice','신발은 가지고 들어가세요','#e1bb26','#241e1a',48)
 print('notice2','신발은 가지고 나가세요','#e1bb26','#241e1a',48)
 print('notice3','신발은 두고 가셨잖아요','#e1bb26','#241e1a',48)
 print('barbers','이   발   실','#ead077','#333326')
 print('pipes','기   계   실','#d4cdba','#88282a')
 print('price','좌욕   10,000원','#e6ece9','#18232e')
 print('steam','사   우   나','#e0d4bc','#8c2b24')
 texture('calendar6',384,540,(c,w,h)=>{
  stroke(c,'#dedac5',0,0,w,h);stroke(c,'#9fb578',0,93,w,35)
  c.fillStyle='#be4416';c.font='bold 76px serif';c.fillText('6',170,73)
  c.font='21px serif';c.fillText('2020',81,70);c.font='bold 35px serif'
  for(let n=1;n<32;n++){let j=n%7;c.fillStyle=n===31?'#969081':j===6?'#255587':j?'#242723':'#b73923';c.fillText(n,9+53*j,174+Math.floor(n/7)*62)}
  stroke(c,'#497ea3',14,466,355,13);c.font='bold 23px sans-serif';c.fillStyle='#2b6091';c.fillText('구 월  목 욕 용 품  상 사',53,520)
 })
 texture('clockface',256,256,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  c.translate(128,128)
  c.fillStyle='#782822';c.beginPath();c.arc(0,0,126,0,7);c.fill()
  c.fillStyle='#e8e3d7';c.beginPath();c.arc(0,0,110,0,7);c.fill()
  for(let i=0;i<60;i++){c.rotate(Math.PI/30);stroke(c,'#2c2c28',-2,-104,i%5?2:6,i%5?7:15)}
  stroke(c,'#332924',-4,-69,8,80);c.rotate(-Math.PI/3);stroke(c,'#332924',-3,-88,6,97)
 })
 function rear(s,z){
  for(let [x,w] of [[10.65,1.6],[13.44,2.62],[16.92,1.82],[19.67,1.53]]){
   box(x,1.57,z-s*.12,w,1.17,.066,0xb6b1a3,'iron')
   box(x,1.57,z-s*.17,w-.079,1.09,.04,0x696f77,'smokeGlass')
   box(x,1,z-s*.195,w+.04,.056,.119,iron)
  }
  sign('clockface',15.35,2.09,z-s*.14,.46,.46,-s)
  for(let i=0;i<4;i++){
   const x=11.95+i*1.9
   box(x,2.696,z-s*1.84,1.15,.052,.23,iron)
   cable(x-.5,2.71,z-s*1.85,.23+rand()*.52)
  }
 }
 // Plaques are single-sided in layout, with the baseline facing the visitor.
 function sign(m,x,y,z,w,h,dir=1,side=false){
  const p=(u,v)=>[x+(side?0:u*dir*w/2),y+v*h/2,z+(side?-u*dir*w/2:0)]
  quad(m,W,p(-1,-1),p(1,-1),p(1,1),p(-1,1))
 }
 const roomH=2.94
 function wall(x,z,w,d,m='mildew',y=0,h=roomH){
  solid(x,y+h/2,z,w,h,d,W,m,2.94)
  box(x,y+.066,z,w+.018,.132,d+.018,0x393833)
 }
 const hWall=(l,r,z,m)=>wall((l+r)/2,z,r-l,.18,m)
 const vWall=(x,a,b,m)=>wall(x,(a+b)/2,.18,b-a,m)
 function opening(x,z,w,side=false){
  const t=(a,y,b,l,h,d,c,m)=>box(x+(side?b:a),y,z+(side?a:b),side?d:l,h,side?l:d,c,m)
  t(0,2.58,0,w,.72,.18,W,'mildew')
  for(let i of [-1,1])t(i*w/2,1.11,0,.07,2.22,.22,iron,'iron')
  t(0,2.19,0,w,.07,.23,iron)
 }
 function pipe(a,b,w,c){beam(a,b,w,c)}
 function cable(x,y,z,l){
  let a=[x,y,z]
  for(let i=1;i<=6;i++){let b=[x+.12*Math.sin(i*.67),y-l*i/6,z+.03*i];beam(a,b,.016,black);a=b}
 }
 function grid(x,z,w,d){
  box(x+w/2,3.02,z+d/2,w+.08,.14,d+.08,black,'rust',2.8)
  for(let i=0;i<=w;i++)box(x+i,2.78,z+d/2,.028,.042,d,iron,'rust',.6)
  for(let j=0;j<=d;j++)box(x+w/2,2.78,z+j,w,.041,.026,iron,'rust',.6)
  for(let i=0;i<w;i++)for(let j=0;j<d;j++){
   const a=x+i,b=z+j,k=rand()
   if(k<.16){if(k<.022)cable(a,2.87,b,.32+rand()*.9);continue}
   const down=k<.22?.12+rand()*.4:0
   quad('vent',rand()<.03?0xe6aac4:0xcdcecb,[a,2.8-down,b+1],[a+1,2.8-down,b+1],[a+1,2.8,b],[a,2.8,b])
  }
 }
 // Street level and the single flight. The rear gate is sealed with woven green net.
 const Y=3.24
 floor(-1.26,5.6,5,10,Y,'wood')
 wall(-1.26,3.5,.18,13.2,'wall',0,6.24)
 wall(1.26,2.93,.18,6.66,'wall',0,6.24)
 wall(1.26,9,.18,2,'wall',Y)
 wall(5.6,7.5,.18,5,'wall',Y)
 wall(3.43,5,4.34,.18,'wall',Y)
 wall(3.43,10,4.34,.18,'mildew',Y)
 solid(0,Y+1.48,10,2.55,3,.06,W,'netting',1.45)
 for(let a of [-1.13,0,1.13])box(a,Y+1.48,9.94,.047,3,.05,iron)
 box(2.2,6.24,7.5,7,.16,5.13,0xb9b4a5)
 box(0,6.24,2.3,2.52,.16,5.4,0xc4c4ba)
 box(0,4.59,-.41,2.52,3.31,.09,0xb7b5a8)
 solid(3.53,Y+.44,5.5,3.5,.88,.77,0xc7c2ac)
 box(3.53,Y+.91,5.5,3.56,.07,.82,iron)
 for(let i=0;i<5;i++){
  box(2.16+i*.69,Y+.44,5.9,.67,.77,.045,0xbab59e)
  box(2.41+i*.69,Y+.66,5.94,.035,.17,.05,iron)
 }
 box(4.2,Y+.95,5.5,1,.02,.56,black)
 beam([4.2,Y+.94,5.24],[4.2,Y+1.33,5.25],.038,iron)
 beam([4.2,Y+1.33,5.25],[4.2,Y+1.27,5.55],.038,iron)
 for(let i=0;i<4;i++)box(2.18,Y+.97+i*.014,5.56,.53,.01,.34,0xdcd2ae,'wall')
 mark('june');sign('calendar6',3.34,4.84,5.11,.53,.76);mark()
 solid(3.98,4.43,8.63,.12,2.38,2.6,0xc58d60,'wood',2)
 for(let i=0;i<4;i++)box(5,3.42+i*.26,6.62,.7,.045,.54,black)
 for(let x of [4.7,5.3])for(let z of [6.39,6.85])box(x,3.76,z,.03,1,.04,black)
 cable(2.93,6.19,6.6,.46);box(2.84,5.7,6.78,.12,.18,.12,W)
 for(let i=0;i<18;i++){
  const z=4.85-i*.3,y=Y-.18*i-.09
  box(0,y-.1,z,2.53,.2,.3,0x969590,'ceramic',3)
  box(0,y+.003,z-.13,2.51,.01,.033,0x5c5a53)
  if(i%2===0)box(1.03,y+.51,z,.041,1.04,.041,iron)
 }
 beam([1.03,Y+.93,5],[1.03,.93,-.4],.067,0xccc9bb)
 for(let i of [-1,1])sign('caution',i*1.16,3.47,2.98,.66,.19,-i,true)
 // The ceiling slopes with the steps, leaving the landing enclosed.
 quad('wall',0xb4aea0,[-1.27,6.18,5],[1.27,6.18,5],[1.27,2.94,-.4],[-1.27,2.94,-.4],1,2)
 floor(-1.26,14.9,-3,-.4,0,'ceramic',2.4,0x555953)
 box(6.82,2.99,-1.7,16.2,.13,2.65,0xbdbca9,'mildew',2.94)
 hWall(-1.26,6,-3,'wall');hWall(1.26,6,-.4,'wall');vWall(14.9,-3,-.4)
 box(-1.13,1,-1.7,.05,2,1.22,iron);box(-1.09,1,-1.7,.04,1.93,1.16,W,'smokeGlass')
 box(14.65,1.12,-1.3,.19,1.18,.69,red);box(14.5,1.7,-2,.08,2.4,.08,W)
 for(let i=0;i<7;i++)box(12,.023,-2.96+i*.082,1.67,.045,.075,0xb18a62,'wood')
 for(let m of ['notice','notice2','notice3'])sign(m,10.44,1.52,-2.895,1.31,.29)
 mess(6,-1.7,.008,13.7,2.23,56)
 function racks(x,z,n,s){
  solid(x+n*.27,1.04,z,n*.54,2.08,.55,0x656053)
  for(let i=0;i<n;i++){
   let a=x+.27+i*.54
   for(let j of [0,1]){
    let h=.55+j*.99
    if(j&&i%5===2){
     box(a,h,z,.49,.9,.02,black)
     beam([a-.21,h+.19,z-s*.12],[a,h+.31,z-s*.12],.015,iron)
     beam([a+.21,h+.19,z-s*.12],[a,h+.31,z-s*.12],.015,iron)
     box(a-.24,h,z-s*.54,.045,.96,.54,0xc7beac)
     block(a-.24,z-s*.54,.045,.54)
    }else{
     box(a,h,z-s*.29,.525,.97,.034,0xc9c0b1)
     box(a+.18,h,z-s*.331,.055,.075,.053,iron)
     box(a,h+.38,z-s*.315,.13,.052,.02,0x665a49)
    }
   }
  }
 }
 function mirrors(x,z,n){
  solid(x+(n-1)*.6,.37,z,n*1.2,.74,.63,0xb9b3a9,'ceramic',2)
  box(x+(n-1)*.6,1.34,z,n*1.2,1.2,.16,W,'ceramic',2)
  for(let i=0;i<n;i++)for(let s of [-1,1]){
   box(x+i*1.2,1.42,z+s*.095,.91,.8,.033,W,'smokeGlass')
   box(x+i*1.2,.9,z+s*.165,.04,.04,.19,iron)
  }
 }
 for(let s of [-1,1]){
  const lady=s<0,e=lady?-3:-.4,Z=d=>e+d*s
  rear(s,Z(14))
  const side=(x,a,b,m)=>vWall(x,Math.min(Z(a),Z(b)),Math.max(Z(a),Z(b)),m)
  const ground=(a,b,m,t)=>floor(6,24,Math.min(Z(a),Z(b)),Math.max(Z(a),Z(b)),.001,m,2.8,t)
  ground(0,5.5,'wood',0x8a8076);ground(5.5,14,'ceramic',0x85827e)
  side(6,0,14);side(24,0,5.5);side(24,5.5,14,'ceramic')
  hWall(6,24,Z(14),'ceramic')
  const walls=(d,l,r,door,m)=>{
   hWall(l,door-.96,Z(d),m);hWall(door+.96,r,Z(d),m);opening(door,Z(d),1.92)
  }
  walls(0,6,24,12)
  walls(5.5,6,24,16,'ceramic')
  sign(lady?'lady':'man',12,2.39,Z(-.109),1.19,.32,-s)
  // Open leaf folded against the reveal, with textured light transmission.
  let a=lady?12.88:11.12
  solid(a,1.06,Z(.76),.044,2.12,1.56,W,'pane0')
  for(let d of [.03,1.51])box(a,1.06,Z(d),.063,2.12,.062,iron)
  for(let y of [.08,2.06])box(a,y,Z(.76),.06,.11,1.53,iron)
  box(a,1,Z(1.42),.24,.084,.08,iron)
  sign(lady?'lady':'man',a+s*.034,1.56,Z(.72),.95,.29,s,true)
  sign('steam',16,2.4,Z(5.39),.98,.26,-s)
  side(20,0,1.9);side(20,3.5,5.5);opening(20,Z(2.7),1.6,true)
  racks(lady?9.65:6.36,Z(5.08),lady?9:13,s)
  grid(6,lady?-17:-.4,18,14)
  mess(15,Z(2.74),0,16,4.96,216)
  mess(15,Z(10),0,17,7.6,120)
  for(let j=0;j<98;j++){
   let x=6.4+17*rand(),z=Z(.2+13.3*rand()),l=.04+rand()*.27
   quad('white',j%2?blue:red,[x,.012,z],[x+.095,.02,z-.04],[x+.12,.026,z+l],[x+.058,.05,z+.74*l])
  }
  for(let j=0;j<5;j++){
   const x=7+j*3.7
   box(x,2.743,Z(2),1.29,.07,.24,0x666860)
   for(let k of [-1,1])box(x,2.69,Z(2+k*.06),1.19,.04,.04,0xd9d9d2)
  }
  for(let i=0;i<2;i++){
   const x=17.3+i*4
   box(x,2.51,Z(8),.21,.68,.21,0x403f37,'rust')
   box(x,2.21,Z(8),.26,.13,.26,0x227664)
   box(x,2.09,Z(8),.78,.08,.78,0xbab7a7,'vent')
  }
  if(lady){
   side(9.3,0,2.1);side(9.3,3.6,5.5);opening(9.3,Z(2.85),1.5,true)
   wall(7.6,-12.2,3.25,.16,'wood')
   side(9.35,9.2,11.5,'wood');side(9.35,13,14,'wood');opening(9.35,-15.25,1.5,true)
   sign('price',10.41,1.61,-7.72,.97,.31)
   solid(14.7,.47,-4.48,2.4,.94,.84,pink)
   box(14.7,.966,-4.48,2.52,.077,.94,0xc9bfa7)
   for(let i=0;i<3;i++)box(14.7,.23*i+.1,-4.05,2.36,.013,.013,0x855965)
   // Coin phone, receiver, steel cord.
   box(14.44,1.09,-4.43,.49,.17,.39,0x303338)
   for(let i=0;i<12;i++)box(14.45+i%3*.06,1.181,-4.53+Math.floor(i/3)*.059,.041,.02,.038,0xbfc0b1)
   mark('receiver')
   box(14.29,1.21,-4.43,.073,.08,.34,0x737675)
   for(let z of [-4.59,-4.27])box(14.29,1.203,z,.13,.13,.11,0x737675)
   mark()
   for(let i=0;i<10;i++){
    let point=t=>[14.29-.3*t,1.2-.2*t-.53*Math.sin(t*Math.PI),-4.18+.21*Math.sin(t*Math.PI)]
    beam(point(i/10),point((i+1)/10),.017,iron)
   }
   solid(10.19,.82,-6.66,1.48,1.64,.09,0xc2bba3,'mesh')
   for(let x of [9.47,10.19,10.91])box(x,.86,-6.66,.047,1.72,.07,W)
   solid(7.59,.23,-4,2.2,.46,1.02,0x52483c,'wood')
   for(let x of [12.75,14.72])box(x,.005,-12.75,.095,.008,8.18,black)
   solid(11,.45,-12.66,2.7,.9,5.66,W,'ceramic',2)
   box(10.88,1.37,-12.66,.06,.94,4.6,0x287567)
   for(let z of [-10.35,-12.66,-14.97])box(10.88,1.41,z,.065,1.1,.066,iron)
   solid(17.9,.74,-12.2,.98,.14,2.23,0xec5080)
   for(let x of [17.5,18.3])for(let z of [-13.15,-11.25])box(x,.35,z,.05,.7,.05,iron)
   mark('scrub')
   for(let j of [-1,1]){
    box(17.92,.824,-12.2+j*.12,.19,.02,.088,j<0?blue:red)
    box(18.06,.83,-12.2+j*.12,.14,.015,.034,iron)
   }mark()
   mirrors(20.36,-13.35,3)
   for(let x of [14.9,15.74]){
    solid(x,.44,-16.45,.6,.09,.61,W)
    for(let i of [-1,1])for(let j of [-1,1])box(x+.24*i,.21,-16.45+j*.22,.055,.42,.055,W)
    box(x,.73,-16.71,.59,.6,.072,W)
   }
   // Shallow tiled steps under the accordion screen beside the side room.
   for(let i=0;i<4;i++)box(7.45,.066*(i+1),-7.04-i*.28,1.29,.132*(i+1),.28,0x7f8072,'ceramic',1.8)
   block(7.45,-7.46,1.3,1.13)
   for(let i=0;i<8;i++)box(8.28+i*.053,1.39,-7.97+i%2*.055,.055,2.76,.11,0x9d9c83)
   block(8.48,-7.94,.44,.16)
   // Torn bamboo blinds in the alcove.
   for(let i=0;i<16;i++)box(21.9,2.64-i*.077,-3.14,3.12,.06,.05,0x785f40,'wood')
   for(let x of [21,22.9])box(x,1.1,-6.75,.04,2.2,.04,iron)
   box(21.95,2.17,-6.75,2,.065,.065,iron)
  }else{
   solid(13.61,.25,2.7,1.86,.49,2.8,0x59442e,'wood')
   for(let i=0;i<12;i++)box(12.77+i*.153,.53,2.7,.132,.087,2.82,0xac8c62,'wood',1.3)
   solid(17.91,1.39,2.91,.93,2.78,.86,0x855f41,'wood')
   for(let i of [-1,1])box(17.91,1.46,2.91+i*.44,.79,1.98,.03,W,'smokeGlass')
   sign('barbers',19.88,2.42,2.3,1.2,.28,-1,true)
   solid(23.55,.43,2.25,.73,.86,4.72,0xbbb9ae)
   for(let z of [1.14,3.42]){
    box(23.86,1.63,z,.07,1.45,2.15,W,'smokeGlass')
    box(23.45,.99,z,.1,.26,.09,0x84a6ab)
    block(22.1,z,1.16,.83)
    mark('barber')
    box(22.16,.27,z,.31,.53,.31,iron);box(22.16,.57,z,.78,.18,.73,black);box(21.82,.98,z,.14,.89,.77,black)
    for(let j of [-1,1])box(22.1,.81,z+.36*j,.72,.085,.094,iron)
    mark()
   }
   // Two separate sauna cabins along the west wall.
   side(9.4,5.5,6.65,'wood');side(9.4,8.2,14,'stonework');opening(9.4,Z(7.425),1.55,true)
   walls(9.7,6,9.4,7.79,'wood')
   for(let d of [7.55,11.82]){
    solid(6.48,.285,Z(d),.78,.57,3.77,0xa48c72,'wood')
    box(6.14,1.6,Z(d),.1,1.83,3.96,W,d>9?'stonework':'wood',2)
    for(let i=0;i<10;i++)beam([6.8,.61,Z(d-1.55+rand())],[7.5+rand(),.03,Z(d+rand())],.076,0x795739)
   }
   // Empty raised tub with tiled ledges, fallen panels and scraps of tape.
   solid(13.35,.12,9.65,6.15,.24,4.53,0x967963,'ceramic',2)
   box(13.35,.39,9.65,5.83,.31,4.16,0xbe906e,'ceramic',2)
   for(let j of [-1,1]){
    box(13.35,.76,9.65+j*1.92,5.78,.48,.34,0xaf8069,'ceramic',1.55)
    box(13.35,1.01,9.65+j*1.92,5.83,.06,.37,0x685d56)
    box(13.35+j*2.76,.76,9.65,.32,.48,3.54,0xb78b6d,'ceramic',1.55)
    box(13.35+j*2.76,1.01,9.65,.34,.06,3.54,0x685d56)
    for(let x=11;x<=15;x++)box(x,.76,9.65+j*1.74,.099,.1,.034,iron)
   }
   for(let i=0;i<6;i++)box(12.48+rand()*2,.56+i*.042,9+rand(),1,.039,1,W,'vent')
   for(let i=0;i<58;i++)box(11+rand()*4.69,.565+rand()*.035,8.1+rand()*3,.17,.033,.07,i%2?blue:red)
   mirrors(19.9,6.53,3)
   for(let i=0;i<3;i++){
    let x=12.2+i*.97
    quad('vent',W,[x-.5,.62,9.73],[x+.5,.75,9.73],[x+.5,1.06,10.56],[x-.5,.93,10.56])
   }
   for(let x of [17.4,18.43]){
    solid(x,.35,10.28,.74,.09,1.68,W)
    for(let j of [-1,1]){
     box(x,.18,10.3+j*.67,.71,.34,.055,W)
     beam([x+j*.32,.37,11],[x+j*.32,1.03,11.57],.081,W)
    }
    for(let i=0;i<7;i++)box(x,.4+i*.099,11+i*.09,.68,.081,.07,W)
   }
   side(20,8,8.78);side(20,10.38,14);opening(20,Z(9.58),1.6,true)
   hWall(20,24,Z(8))
   sign('pipes',19.87,2.39,9.18,1.1,.26,-1,true)
   floor(20.12,23.89,7.73,13.49,.023,'smokeGlass',2.3,0x555044)
   solid(22.12,.68,12.22,3.32,1.36,1.56,0x43494b,'iron',1.5)
   for(let i=0;i<12;i++){
    const p=(t,x)=>[x,1.32+.82*Math.cos(t),12.2+.82*Math.sin(t)]
    const a=i*Math.PI/6,b=a+Math.PI/6
    quad('iron',0x717678,p(a,20.46),p(b,20.46),p(b,23.78),p(a,23.78))
   }
   for(let x of [20.5,21.87,23.53]){
    let c=x===21.87?brass:red
    box(x,2.51,10.43,.105,.105,5.91,c)
    box(x,1.28,7.98,.106,2.5,.105,c)
    for(let j of [8.2,9.87,12])box(x,2.51,j,.15,.15,.084,iron)
   }
   box(22,2.5,8.87,3.7,.112,.112,red)
   solid(22,.58,8.23,1.2,1.16,.98,0x424f48,'iron')
   box(22,1.28,8.54,.12,.42,.12,iron)
   mark('pump')
   for(let i=0;i<8;i++){
    const p=t=>[22+.23*Math.cos(t),1.34+.23*Math.sin(t),8.79]
    beam(p(i*.7854),p((i+1)*.7854),.038,red)
   }mark()
   // Discarded shop dummy and vacuum beside the lockers.
   box(7.62,.18,1.01,.39,.29,.62,0xd5ccb4)
   for(let i of [-1,1])beam([7.78,.17,1+i*.12],[8.24,.12,1+i*.15],.16,0xd5ccb4)
   box(8.61,.23,.51,.46,.44,.58,0x353e3b)
   for(let i=0;i<12;i++){const p=t=>[8.6+.71*Math.cos(t),.09,.96+.68*Math.sin(t)];beam(p(i*.37),p((i+1)*.37),.07,0x35463f)}
  }
 }
 // Fire panel, exposed wiring and alarm tucked behind the desk.
 box(17.96,1.37,-3.18,.83,1.04,.16,0xb1ac95)
 box(17.96,1.41,-3.28,.66,.77,.05,black)
 for(let i=0;i<20;i++)box(17.73+i%5*.115,1.29+Math.floor(i/5)*.108,-3.32,.087,.056,.025,i===12?red:iron)
 for(let i=0;i<12;i++){
  const p=j=>[17.96+.18*Math.sin(j*Math.PI/6),2.15+.18*Math.cos(j*Math.PI/6),-3.21]
  quad('white',red,p(i),p(i+1),[17.96,2.15,-3.29],[17.96,2.15,-3.29])
 }
 box(18.93,1.43,-3.2,.76,1,.13,black,'iron')
 box(19.29,1.43,-3.59,.047,1,.77,iron)
 for(let j=0;j<8;j++){
  const x=18.64+j*.079,c=[brass,red,black,blue][j%4]
  beam([x,1.86,-3.28],[x+.06,1.24,-3.33],.024,c)
  beam([x+.06,1.24,-3.33],[19.12,.94,-3.28],.024,c)
 }
 // Counter end cap, little bottles and the uncollected keys.
 for(let i=0;i<9;i++){
  const p=(j,y)=>[13.5-.42*Math.sin(j*Math.PI/9),y,-4.48+.42*Math.cos(j*Math.PI/9)]
  quad('white',pink,p(i,0),p(i+1,0),p(i+1,.95),p(i,.95))
  quad('white',0xc9bfa7,p(i,.95),p(i+1,.95),p(i+1,1),p(i,1))
  quad('white',0xc9bfa7,p(i,1),p(i+1,1),[13.5,1,-4.48],[13.5,1,-4.48])
 }
 block(13.34,-4.48,.32,.69)
 for(let i=0;i<5;i++){
  const x=15.05+rand()*.58,z=-4.76+rand()*.54
  box(x,1.02,z,.081,.02,.14,i%2?red:blue)
  box(x+.071,1.022,z,.083,.018,.028,iron)
 }
 for(let [x,z,y] of [[11.94,-10.72,.9],[13.99,2.35,.58],[14.24,2.78,.58],[23.4,1.48,.86]]){
  box(x,y+.115,z,.091,.23,.09,0x91a9a8)
  box(x,y+.247,z,.053,.038,.053,blue)
 }
 for(let x of [12.75,14.72])for(let i=0;i<67;i++)box(x,.012,-8.81-i*.118,.099,.009,.014,iron)
 // Exposed pipes beneath the damaged ceiling.
 for(let j=0;j<2;j++){
  const c=j?0x8b3b32:0x745e44
  beam([6.12,2.91,6+j*.22],[23.8,2.91,6+j*.22],.073,c)
  beam([6.12,2.91,-9-j*.28],[23.8,2.91,-9-j*.28],.084,c)
 }
 mark('shoes')
 for(let j=0;j<6;j++)box(9.46+j*.38,.009,-1.69+(j%2)*.21,.23,.01,.115,0x363a38)
 mark()
}

function saunaPreview(p,preview,aspect,height){
 if(preview===0)p.z=6.23
 p.pitch=[-.49,-.13,-.18,-.19][preview]
 if(aspect>1&&height<=655)p.yaw-=.13
}

export const field={
 id:'sauna',route:saunaRoute,build:buildSauna,motion:saunaMotion,preview:saunaPreview,
 seed:1302645256,
 anchors:[
  [14.08,2.35,-1.71,1.9,.69],[16.42,2.38,-16.02,4.5,.75],
  [12.24,2.4,12.63,3.65,.74]
 ],
 voidAnchors:[[2.54,5.68,5.8,1.7,.74]],
 shoes:[10.44,0,-2.62],
 frames(frame,cream,rust){
  for(let x of [3.3,6.6,9.9]){
   frame(x,2.57,-1.7,.28,.62,2.58,cream)
   frame(x,2.23,-1.7,.33,.09,2.58,rust)
  }
 },
 panes:1,signs:['notice','notice2','notice3'],
 leaves:[],noShadow:[],
 software:{
  largePreview:true,
  light:(X,Y,Z)=>Y>3?.61:.17,
  reflection:(X,Y,Z)=>Y<.04&&Z>=-3&&Z<-.4&&Math.sin(X*2.5)+Math.sin(Z*8)>.05
 },
 reflectionGLSL:`
 if(w.y<.042&&abs(N.y)>.9&&((w.z>=-3.&&w.z<-.4&&w.x<15.)||(w.x>20.&&w.z>7.7))){
  float dampness=sin(2.5*w.x+sin(w.z*5.))+sin(w.z*8.+sin(w.x*3.))+.4*sin(w.z*33.+w.x*7.);
  float gloss=smoothstep(-.55,.27,dampness)*pass;
  lit+=gloss*vec3(.39,.44,.48)*spot*(.3+.7*pow(max(.0,1.-r),7.));
 }
`,
 lightGLSL:`
 float outdoors=smoothstep(2.1,4.6,w.y);
 float well=0.;
 float level=mix(.165,.64,outdoors);
 if(abs(N.y)<.5)level*=.61+.39*smoothstep(0.,.95,w.y);
`
}
