import {villageRoute} from './villageRoute.js'
import {prepareVillage} from './villagePrep.js'
export {villageRoute,prepareVillage}
import {slope,ground,road,segments,trunks} from './villageRoute.js'
import {villageMaterials} from './villageMaterials.js'

export function villagePreview(p,i,aspect,height){
 const mobile=aspect<=1,split=!mobile&&height<=655
 const [yaw,pitch]=[[0,.135],[-.39,-.02],[.38,.016],[-.69,-.31]][i]
 p.yaw=yaw+(mobile?(i===0?.052:0):split?.27:-.27)
 p.pitch=mobile?[.009,-.156,-.135,-.542][i]:pitch
 if(i===0&&!mobile){p.x=-.57;p.y-=.26}
 if(i===1&&mobile){p.z=.31;p.x=-3.95}
 if(i===2&&mobile){p.z=.42;p.x=-16.04}
}
export function villageMotion(id,s,r,x,y,z){
 if(!r||s===0)return [x,y,z]
 switch(id){
 case 'rag':{
  let t=r*Math.max(0,4.33-y)
  x-=t*(.78+.15*Math.sin(s*16));y+=t*.67;z+=t*.18*Math.cos(s*11);break
 }
 case 'gate':x+=.085*r*Math.sin(s*19);y+=r*.37;z+=.11*r;break
 case 'tin':{
  const a=-1.79*Math.min(1,s/.49)**2*(1-Math.max(0,(s-.69)/1.66))
  let u=x+6.42,v=z+4.24
  x=-6.42+u*Math.cos(a)-v*Math.sin(a);z=-4.24+v*Math.cos(a)+u*Math.sin(a);break
 }
 case 'radio':y+=r*.09*Math.sin(s*38);x+=r*.21;break
 case 'spring':{
  const k=.08+1.6*(s/2.35)
  x=-14.74+(x+14.74)*k;z=-16.66+(z+16.66)*k;y=5.045;break
 }
 case 'cellar':{
  const a=.57*r*(.76+.24*Math.cos(s*9)),u=z+21.47,v=y-5.088
  z=-21.47+u*Math.cos(a)-v*Math.sin(a);y=5.088+u*Math.sin(a)+v*Math.cos(a);break
 }
 }
 return [x,y,z]
}

export function buildVillage(api){
 const {texture,box,beam,quad,mark,mess,rand,floor,imgs}=api
 const H=5,F=0xffffff,rust=0x663a30,iron=0x302c2e,timber=0x47382e
 const pick=a=>a[Math.floor(rand()*a.length)],rr=(a,b)=>a+(b-a)*rand()
 const slab=(x,y,z,w,h,d,t)=>box(x,y,z,w,h,d,t,'wall',2)
 const wood=(x,y,z,w,h,d,t=0xb5a083)=>box(x,y,z,w,h,d,t,'wood',1.3)
 const cross=(m,x,y,z,w,h,a,t=F)=>{
  let dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2
  quad(m,t,[x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz])
 }
 if(!api.prepared)villageMaterials(api)
 function strip(x1,x2,z1,z2,fn,m,t,s=3){
  const p=(x,z)=>[x,fn(x,z),z]
  quad(m,t,p(x1,z2),p(x2,z2),p(x2,z1),p(x1,z1),(x2-x1)/s,(z2-z1)/s)
 }
 // The lower road and roofs seen through the wire fence.
 floor(-55,55,-55,55,-3.84,'duff',5,0x796f60)
 texture('asphalt',256,256,(c,w,h)=>{
  c.drawImage(imgs.dirt,0,0,w,h)
  c.fillStyle='#2d313ed1';c.fillRect(0,0,w,h)
  for(let i=0;i<5800;i++){c.fillStyle=i%2?'#e7ebfb2e':'#22201755';c.fillRect(rand()*w,rand()*h,1,1)}
 })
 for(let i=0;i<2;i++)for(let k=0;k<18;k++){
  let x=15+i*10+rr(-1.4,1.4),z=k*4.8-42,h=rr(-1.04,1.25),w=rr(4,7),d=rr(3.3,5)
  const color=pick([0x346897,0x306582,0x496c6d,0x853e35,0xbcbaba,0x444649])
  slab(x,(h-3.9)/2,z,w,h+3.9,d,0xb8afa1)
  for(let side of [-1,1]){
   const X=x+side*(w/2+.24)
   quad('tinroof',color,[X,h,z-d/2],[X,h,z+d/2],[x,h+.84,z+d/2],[x,h+.84,z-d/2],1,1)
  }
 }
 for(let k=0;k<4;k++){
  function edge(u,y,r){return [[u,y,-r],[r,y,u],[-u,y,r],[-r,y,-u]][k]}
  for(let j=0;j<2;j++){
   let a=11
   for(let u=-52;u<52;u+=4){
    let r=52-8*j,h=(j?7:11)+2.65*Math.sin((u+15*k)/9+j*1.1)+rr(-1,1)
    quad('duff',j?0x98977a:0x8b92a4,edge(u,-4,r),edge(u+4,-4,r),edge(u+4,h,r),edge(u,a,r))
    a=h
   }
  }
  for(let i=-2;i<3;i++){
   let a=i*16-8,b=a+16,r=k===3?23.6:k===0?27.8:34,h=k===1?9:rr(15,23)
   quad('woodline',0xc4b5a0,edge(a,-1,r),edge(b,-1,r),edge(b,h,r),edge(a,h,r))
  }
 }
 const rows=[-49,-27,-25,1,5,7,9,11,13,17,21,25,29,35,50]
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i]
  strip(-32,-7.1,a,b,ground,'duff',0xb2afa6,4)
  strip(-7.1,-1.1,a,b,ground,'duff',0xb2afa6,4)
  strip(-1.1,1.97,a,b,ground,'duff',0xd5cec4,3)
  strip(2,10.5,a,b,(x,z)=>road(z),'asphalt',F,4)
  for(let x of [2.74,9.93])strip(x,x+.12,a,b,(x,z)=>road(z)+.012,'white',0xe5ae37)
  strip(10.5,12,a,b,(x,z)=>road(z)+.04,'wall',0xb2b2ad)
  quad('wall',0xababaa,[12,-4,a],[12,-4,b],[12,road(b)+.04,b],[12,road(a)+.04,a],(b-a)/3,2)
  quad('wall',0xa7a296,[1.96,-4,a],[1.96,-4,b],[1.96,slope(b)+.13,b],[1.96,slope(a)+.13,a],(b-a)/2,3.5)
  for(let x of [1.68,1.965])quad('wall',0x9b968e,[x,slope(a)-.08,a],[x,slope(b)-.08,b],[x,slope(b)+.14,b],[x,slope(a)+.14,a],(b-a)/2,.14)
  strip(1.68,1.965,a,b,(x,z)=>slope(z)+.14,'wall',0xcac8be)
 }
 for(let z=-25;z<=35;z+=2){
  let h=slope(z),g=slope(z+2)
  box(1.83,h+1.03,z,.093,1.83,.096,0x292429)
  box(1.83,h+1.945,z,.11,.042,.115,0x464243)
  for(let y of [.35,.91,1.68])box(1.777,h+y,z,.029,.027,.032,0xbeb7a8)
  quad('mesh',F,[1.83,h+.19,z],[1.83,g+.19,z+2],[1.83,g+1.83,z+2],[1.83,h+1.83,z])
  for(let y of [.19,1.83])beam([1.83,h+y,z],[1.83,g+y,z+2],.02,iron)
 }
 for(let z=-28;z<40;z+=13){
  const h=road(z)
  box(10.97,h+2.83,z,.085,5.72,.085,0x4c4d50)
  beam([10.97,h+5.68,z],[9.12,h+5.81,z],.062,0x55565b)
  box(9.17,h+5.76,z,.68,.085,.24,0x38373a)
  box(9.13,h+5.706,z,.54,.038,.19,0xffdc94)
 }
 for(let z=1;z<33;z+=2){
  const p=(d,Z)=>[.14*Math.sin(.55*Z)+d,slope(Z)+.009,Z]
  quad('trail',0xe3dcd0,p(-.94,z+2),p(.94,z+2),p(.94,z),p(-.94,z),1,.84)
 }
 const yard=(x,z,X,Z,w,h=.011)=>{
  const dx=X-x,dz=Z-z,d=Math.hypot(dx,dz),u=-dz/d*w,v=dx/d*w
  quad('trail',0xc2b6aa,[x-u,H+h,z-v],[x+u,H+h,z+v],[X+u,H+h,Z+v],[X-u,H+h,Z-v],1,d/2.54)
 }
 yard(0,1,-.57,-11.31,.76)
 yard(-.12,-1.47,-15.2,-1.55,.84,.014)
 yard(-5.5,-1.51,-5.5,-4.47,.87,.016)
 yard(-14.3,-1.61,-14.3,-3.24,.8,.016)
 yard(-10.5,-1.57,-10.57,-16.64,.79,.015)
 yard(-.42,-11.32,-10.78,-11.32,.89,.013)
 yard(-4.65,-11.33,-4.65,-16.6,.86,.017)
 yard(-10.57,-16.48,-14.74,-16.68,.68,.016)
 for(const [x,z,w,d] of [[-12.6,5.24,17.4,.59],[-20.88,-9.97,.65,30.62],[-9.58,-25.36,22.9,.63]])box(x,5.24,z,w,1.8,d,0xdcd0ba,'stone',2.34)
 for(let z=5.2;z<=27.7;z+=.57)cross('verge',-3.8,ground(-3.8,z)-.16,z,2,rr(1.18,2.28),1.5,0xada087)
 function tree(x,z,h,d){
  let y=ground(x,z),p=[x+rr(-.45,.49),y+h*rr(.26,.43),z+rr(-.56,.51)]
  beam([x,y-.16,z],p,d,0x453b34)
  for(let j=-1;j<=1;j++){
   let b=[p[0]+j*rr(.55,1.68),p[1]+rr(1.1,2.92),p[2]+rr(-1.11,1.14)]
   beam(p,b,d*rr(.29,.57),j?0x554438:0x3b352e)
  }
  let a=rand()*2
  for(let j=0;j<2;j++)cross('branches',p[0],p[1]-.14,p[2],h*.94,h*.86,a+j*1.57,j?F:0xe0d9cc)
 }
 for(const [x,z] of trunks)tree(x,z,rr(6.5,10.6),rr(.125,.31))
 for(let i=0;i<56;i++){
  let z=rr(6.2,31.2),x=rr(-18,-4.7)
  if(i<14){x=rr(-26,-21.2);z=rr(-27,3)}
  if(i>=14&&i<27){x=rr(-24,1);z=rr(-32,-25.75)}
  tree(x,z,rr(6,13),rr(.14,.33))
 }
 for(let i=0;i<200;i++){
  const z=rr(2.2,29.4),x=i%4?rr(-5,-.93):rr(.91,1.66)
  cross('verge',x,ground(x,z)-.27,z,rr(.93,1.86),rr(.58,x>0?.99:1.68),rand()*3.142,pick([0xada88e,0xd6c6a7,0xffedc8]))
 }
 for(let i=0;i<360;i++){
  let x=rr(-20.41,1.52),z=rr(-25,4.9)
  if(z< -3&&z> -9.5&&(x< -11.6&&x> -19||z< -4.2&&x> -9.5&&x< -1.92))continue
  if(x> -8.78&&z< -16.4&&z> -22.44||Math.hypot(x+14.74,z+16.66)<2.2)continue
  if(Math.abs(z+1.5)<.9||Math.abs(z+11.3)<1||Math.abs(x+10.5)<.8||Math.abs(x+.31)<.9||Math.abs(x+4.64)<1&&z< -10)continue
  cross('verge',x,ground(x,z)-.17,z,rr(1,2.44),rr(.46,1.4),rand()*3.14,pick([0xbba875,0xccb084,0xf4efdb]))
 }
 for(let i=0;i<6;i++)cross('verge',i-3.5,ground(i-3.5,27.29)-.24,27.29,1.6,1.62,.08)
 // Broken crowns and loose vines on the surviving walls.
 for(const {x,z,w,d,type,h,sill} of segments){
  let m=type==='fence'||type==='grille'?'brick':type,a=w>d,u=a?w:d
  box(x,H+sill+h/2,z,w,h,d,a?F:0xb9b3aa,m,m==='stone'?2.04:2.77,sill)
  if(type==='grille'){
   for(let i=-1.18;i<1.23;i+=.155)box(x+i,H+1.02,z,.027,rr(.8,1),.036,rust)
   for(let y of [.78,1.32])box(x,H+y,z,2.53,.046,.058,rust)
  }else if(type==='fence'){
   slab(x,H+h+.041,z,w+.04,.09,d+.05,0x8d8a7e)
  }else if(h+sill>1){
   for(let i=-u*.5+.1;i<u*.5;i+=rr(.29,.49)){
    let l=rr(.14,.4)
    slab(x+(a?i:0),H+h+sill+.008,z+(a?0:i),a?l:.31,rr(.04,.21),a?.32:l,pick([0x776657,0x918d85,0x715044]))
   }
  }
  if(u>1.28&&h>.84){
   let sign=!a||z===-9.4?-1:1
   const X=x+(a?0:sign*(w/2+.025)),Z=z+(a?sign*(d/2+.025):0)
   cross('vines',X,H+h+sill-Math.min(2.5,h),Z,u,Math.min(2.5,h)+.15,a?0:1.57,pick([F,0xdccba1,0xcbad89]))
   for(let i=0;i<4;i++)cross('verge',X+(a?(rand()-.5)*w:sign*.17),H-.13,Z+(a?sign*.17:(rand()-.5)*d),1.16,rr(.42,.82),rr(0,3.14),0xcdbc95)
  }
 }
 function frame(x,z,w,h,base=0){
  let y=H+base
  for(let k of [-1,1])wood(x+k*w/2,y+h/2,z,.096,h,.384,base?0xd0c8aa:0xb39372)
  wood(x,y+h,z,w+.22,.12,.404)
  if(base)wood(x,y,z,w+.25,.085,.43)
 }
 for(const [x,z,u] of [[-5.5,-4.4,-3.49],[-14.3,-3.2,-17.06],[-4.65,-16.55,-1.85]]){
  frame(x,z,1.82,2.12);frame(u,z,1.42,1.01,.94)
  beam([u-.75,6.04,z-.04],[u+.72,6.64,z+.07],.059,timber)
  wood(u+.31,H+1.42,z-.076,.033,.98,.052)
  for(let k of [-1,1])rubble(x+k*1.51,z+.39,.64,.49,12)
 }
 function roof(x,z,X,Z,h,sag,tint=F){
  const y=H+h
  quad('tinroof',tint,[x,y-sag,z],[X,y-sag,z],[X,y,Z],[x,y,Z],(X-x)/1.83,Math.abs(z-Z)/3.35)
  beam([x,y-sag-.049,z],[X,y-sag-.049,z],.079,0x514438)
  beam([x,y-sag-.046,z],[x,y-.045,Z],.075,timber)
 }
 floor(-9.3,-2.08,-9.38,-4.38,5.027,'wood',2.66,0xbcb5ac)
 floor(-18.75,-11.96,-9.06,-3.23,5.028,'wall',3.14,0x706456)
 floor(-8.59,.14,-22.15,-16.62,5.029,'wall',2.3,0x84786a)
 for(let j=0;j<4;j++)roof(-9.7+j*1.98,-3.89+rr(-.22,.22),-7.7+j*1.98,-9.68,3.1,rr(.26,.4))
 for(let z of [-4.1,-6.6,-9.44])wood(-5.71,7.645,z,7.68,.156,.136)
 wood(-5.7,7.39,-4.61,6.97,.14,.143)
 for(let i=0;i<3;i++)cross('vines',-8.46+i*3,6.83,-3.7,2,1.07,.13)
 for(let j=0;j<5;j++){
  const l=-18.92+j*1.72
  beam([l,7.94,-3.05],[l,7.42,-9.24+rand()],.119,0x40332b)
  if(j===0||j===3)roof(l,-3.19,l+1.33,-4.9,3.02,-.06,0xafa392)
 }
 beam([-18.66,5.21,-8.16],[-17.18,7.6,-8.81],.16,timber)
 beam([-16.11,5.05,-3.83],[-15.4,6.23,-5.47],.13,timber)
 box(-4.22,8.77,-16.55,9.29,.36,.39,0xc9c1b5,'lime',2.15)
 for(const [x,w] of [[-7.58,2.43],[-1.39,3.26]])box(x,8.32,-16.55,w,.57,.32,0xd7cec2,'lime',2.5)
 for(let x of [-6.31,-4.72,-3.07])wood(x,8.31,-16.55,.093,.62,.34)
 for(let i=0;i<6;i++){
  let x=-8.94+i*1.58
  beam([x,8.92,-16.06],[x,8.12,-22.46],.131,timber)
  roof(x,i===2?-19.35:-16.17+rr(-.3,.18),x+1.605,-22.68,3.21,i===2?-.23:rr(-.9,-.71),0xbbb6af)
 }
 cross('vines',-7.56,5.6,-16.19,2.66,3.56,.08)
 cross('vines',-2.39,6.22,-16.15,3.52,2.87,-.02)
 function rubble(x,z,w,d,n){
  for(let i=0;i<n;i++){
   const a=(rand()-.5)*w,b=(rand()-.5)*d,h=rr(.067,.18)
   slab(x+a,5+.048+h*(1-Math.abs(a/w)*1.7),z+b,rr(.093,.26),h,rr(.09,.2),pick([0x744539,0x565350,0x898376,0xa38c75,0x914a31]))
  }
 }
 for(let [x,z] of [[-8.62,-5.31],[-12.66,-8],[-11.37,-4.23],[-17.5,-6.2],[-7.61,-18.1],[-2.41,-21.8],[-6.3,-14.7],[-16.3,-13.73],[-7.72,-.5]]){
  rubble(x,z,1.33,.72,19);mess(x,z,5.039,2.41,1.48,31)
 }
 mess(-3.34,-5.19,5.053,1.8,1.6,92,true)
 quad('tinroof',0x95816d,[-18.66,5.09,-6.88],[-17.49,5.12,-6.91],[-17.31,6.71,-8.84],[-18.69,6.66,-8.82])
 quad('tinroof',0xbda891,[-7.65,5.16,-17.04],[-6.69,5.13,-17.04],[-6.58,6.17,-18.4],[-7.61,6,-18.49])
 for(let i=0;i<23;i++){
  let x=rr(-20,1),z=rr(-22,1)
  mess(x,z,5.044,1.05,1.25,10)
  beam([x,5.046,z],[x+rr(-.77,.82),5.077,z+rr(.21,.96)],.028,timber)
 }
 // Six physical traces. Every animated part returns to its exact rest pose.
 mark('rag')
 for(let i=0;i<2;i++){
  const uv=(u,k)=>[1.724-u*.13,4.33-u*.85,11.7+Math.sin(7*u)*.07+(k-.5)*(.144+u*.063)+.17*i*u]
  for(let j=0;j<6;j++)quad('white',i?0xa02214:0xdb3021,uv((j+1)/6,0),uv((j+1)/6,1),uv(j/6,1),uv(j/6,0))
 }
 mark(null)
 box(1.752,4.342,11.7,.11,.1,.18,0x9d2117)
 mark('gate')
 for(let j=0;j<13;j++){
  function on(k){let a=k*2*Math.PI/13;return [-2.12+.165*Math.cos(a),6.077+.293*Math.sin(a),1.22]}
  beam(on(j),on(j+1),.044,0x54281a)
 }
 box(-2.12,5.79,1.244,.168,.102,.024,0xd9aa61)
 mark(null)
 mark('tin')
 function door(a,b,y,h,w,t,m='white'){
  let P=(i,j,k)=>[-6.42-.223*(a+i)+.975*(b+j),H+y+k,-4.24+.975*(a+i)+.223*(b+j)]
  for(let j of [0,.043])quad(m,t,P(0,j,0),P(w,j,0),P(w,j,h),P(0,j,h))
  for(let i of [0,w])quad(m,t,P(i,0,0),P(i,.043,0),P(i,.043,h),P(i,0,h))
  quad(m,t,P(0,0,h),P(w,0,h),P(w,.043,h),P(0,.043,h))
 }
 door(0,0,.04,2.011,1.62,0xe1e3db,'wall')
 for(let i of [0,1.574])door(i,-.014,.04,2.025,.046,0x716755)
 for(let h of [.078,1.987])door(0,.012,h,.05,1.605,0x59554b)
 door(1.41,.036,.91,.13,.092,0x3a3026)
 door(1.43,.078,.95,.036,.16,0x886440)
 for(let i=0;i<7;i++)door(.23+i*.073,.023,1.64,.163,.021,0x575449)
 mark(null)
 slab(-16.44,5.224,-8.64,.9,.41,.59,0x71665a)
 mark('radio')
 box(-16.48,5.66,-8.57,.706,.478,.342,0x424538)
 box(-16.482,5.69,-8.388,.636,.366,.021,0x777564)
 box(-16.34,5.755,-8.366,.273,.119,.04,0xe6c987)
 for(let j=0;j<9;j++)box(-16.636,5.557+j*.031,-8.36,.244,.015,.015,0x26231d)
 for(let j=0;j<3;j++)box(-16.22-.12*j,5.564,-8.334,.086,.075,.058,iron)
 beam([-16.69,5.88,-8.6],[-16.756,6.8,-8.639],.019,0x403830)
 mark(null)
 quad('pool',F,[-17,5.031,-15.03],[-12.48,5.031,-15.03],[-12.48,5.031,-18.29],[-17,5.031,-18.29])
 for(let j=0;j<37;j++){
  let a=j*6.28/37
  slab(-14.74+Math.cos(a)*2.11,5.033,-16.66+Math.sin(a)*1.57,rr(.12,.46),rr(.06,.25),rr(.16,.38),pick([0x655b43,0x735f4c,0x66685b]))
 }
 mark('spring')
 quad('ring',0xd7e5ee,[-15.74,4.999,-15.66],[-13.74,4.999,-15.66],[-13.74,4.999,-17.66],[-15.74,4.999,-17.66])
 mark(null)
 box(-4.57,5.047,-20.79,1.758,.03,1.36,0xe2be79)
 mark('cellar')
 for(let i=0;i<8;i++)wood(-5.34+i*.22,5.103,-20.79,.219,.079,1.36,0xbba480)
 for(let x of [-5.13,-4.01])box(x,5.156,-20.79,.073,.026,1.34,iron)
 for(let x of [-4.44,-4.7])box(x,5.209,-20.361,.029,.126,.049,rust)
 box(-4.57,5.274,-20.36,.287,.036,.059,rust)
 mark(null)
}

export const field={
 id:'village',route:villageRoute,build:buildVillage,motion:villageMotion,preview:villagePreview,
 seed:1302645256,
 anchors:[
  [2,12,-3,10.6,8.8],[-5.7,7.4,-8.72,3.12,.72],
  [-16.2,7.39,-8.35,2.5,.69],[-10,10.94,-22,7.5,6.9]
 ],
 shoes:[.54,5,1.12],
 frames(frame,cream,rust){
  for(let x of [-5.5,-14.3]){
   const z=x===-5.5?-4.15:-2.95
   for(let i of [-1,1])frame(x+i*.77,7.64,z,.1,.85,.13,rust)
   frame(x,7.25,z,1.66,.14,.26,cream)
   frame(x,8.03,z,1.75,.18,.5,0x3a3934)
   frame(x,7.62,z,1.48,.62,.1,0x252725)
   frame(x,7.62,z+.07,.06,.62,.07,cream)
  }
 },
 prepare:prepareVillage,sky:['#497cb0','#87b1d3'],
 leaves:['verge'],noShadow:['woodline','branches','vines','pool','ring'],
 software:{
  largePreview:true,
  light:(X,Y,Z)=>(Y<7.78&&X> -9.3&&X< -2.11&&Z< -4.44&&Z> -9.35||Y<8.2&&X> -8.6&&X<.14&&Z< -19.35&&Z> -22.2)?.53:.96,
  fog:(sky,X,Z,L)=>L<.64?.36:1
 },
 lightGLSL:`
 float outdoors=1.;
 float well=0.;
 float level=.94+.095*N.y+.09*N.x+.06*N.z;
 float roof=max(max(abs(w.x+5.7)-3.65,abs(w.z+6.9)-2.5),w.y-7.77);
 float loft=max(max(abs(w.x+4.23)-4.35,abs(w.z+20.77)-1.48),w.y-8.2);
 float cover=1.-smoothstep(-.7,.02,min(roof,loft));
 level*=1.-.55*cover;
 outdoors-=cover*.83;
 float floorY=5.-.19*clamp(w.z-1.,0.,28.);
 if(w.x<1.96&&abs(N.y)<.3)level*=.64+.36*smoothstep(.0,.61,w.y-floorY);
 float dap=.52+.26*sin(w.x*2.87+w.z*1.61)+.22*sin(w.z*4.3-w.x*1.25+w.y*.9);
 level*=.81+.22*smoothstep(.15,.75,dap);
`
}
