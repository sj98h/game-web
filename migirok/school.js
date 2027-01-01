import {route} from './route.js'

export function buildSchool({box,beam,quad,mark,mess,rand,floor}){
 const white=0xffffff,paint=0xd4cec1,metal=0x514c47,black=0x242527
 function wall(x,z,w,d,h=3,y=0,m='white',t=paint){if(y===-3.6&&h===3.6)h=3.50;box(x,y+h/2,z,w,h,d,t,m,2.7);box(x,y+.057,z,w+.024,.114,d+.023,metal)}
 function plant(x,z,h,w,y=0){
  let ang=rand()*3;w*=.86+rand()*.39
  for(let i=0;i<2;i++){let a=Math.cos(ang)*w/2,b=Math.sin(ang)*w/2;quad('plants',0xf4efcb,[x-a,y,z-b],[x+a,y,z+b],[x+a,y+h,z+b],[x-a,y+h,z-b]);ang+=1.57}}
 function fluorescent(x,z,y=2.98){box(x,y,z,.32,.047,1.18,metal);for(let i=-1;i<=1;i++)box(x+i*.093,y-.032,z,.052,.033,1.08,0xe7e4d8)}

 floor(-38,38,1,36,-.07,'bush',3,0x9a9156);floor(-38,38,-36,-12,-.07,'bush',3,0x9a9156);floor(18,38,-12,1,-.07,'bush',3,0x9a9156);floor(-38,-21,-12,1,-.07,'bush',3,0x9a9156)
 floor(-22,8,0,20,-.021,'dirt',3.5)
 for(let i=0;i<4;i++){
  function edge(x,y,z){return [[x,y,z],[-z,y,x],[-x,y,-z],[z,y,-x]][i]}
  for(let j=-2;j<2;j++){
  let z=-28+rand()*3,h=17+rand()*6;quad('forest',white,edge(j*16,-.5,z),edge(j*16+16,-.5,z),edge(j*16+16,h,z),edge(j*16,h,z))
  quad('trees',0xcbd3b5,edge(j*16,-.8,z-.1),edge(j*16+16,-.8,z-.1),edge(j*16+16,h*.62,z-.1),edge(j*16,h*.62,z-.1),1,2)
  }}
 for(let i=0;i<600;i++){let x=rand()*44-24,z=rand()*23+.55;if((Math.abs(x+.15*z)<2.35+.52*Math.sin(z*1.3)&&z<18)||(x>7.7&&x<14&&z<5.5))continue;plant(x,z,.35+rand()*(Math.abs(x)>5?1.9:1.2),1.58+rand())}
 for(let i=0;i<52;i++)plant((1.74+rand()*17)*(i%2?1:-1),.27+rand()*.63,.8+rand()*1.52,1.17)
 for(let i=0;i<65;i++)plant(rand()*39-22,-16-rand()*2,1+rand()*2.5,2.3)
 for(let i=0;i<39;i++)box(i*.117-3,.001,9.5,.042,.012,.29,metal)
 box(-6.4,3.39,.02,30,.88,.75,paint,'wall',3);box(-6.4,3.86,.02,30.1,.12,.83,0x968879,'rust',1.2)
 box(-6.4,3.14,.39,30.1,.115,.16,white);box(-6.4,3.74,.44,30.1,.18,.22,paint)
 for(let [l,r,z] of [[-21,-1.45,0],[1.45,8,0],[8,14,5]]){
  let cols=Math.round((r-l)/3),w=(r-l)/cols
  wall((l+r)/2,z,r-l,.22,.92,0,'brick',white)
  for(let i=0;i<=cols;i++){
  let x=l+i*w;wall(x,z,.34,.34,3,0,'wall',white)
  if(i==cols)break
  const dx=(w-.34)/3
  for(let y of [.98,2.91])box(x+w/2,y,z,w-.34,.065,.108,metal)
  for(let j=0;j<3;j++){
   const X=x+.17+j*dx
   box(X,1.945,z,.046,1.94,.092,metal)
   let t=rand(),k=t<.46?0:t<.68?1:t<.88?2:3
   if(i===cols-1&&l===-21&&j===2)k=2
   if(l===1.45&&i===0&&j===0)k=1
   quad('pane'+k,white,[X,1,z],[X+dx,1,z],[X+dx,2.89,z],[X,2.89,z])
  }
  box(x+w/2,.94,z,w,.08,.3,0x898581)
  }}
 for(let x of [-18,-11,-4.6,3.7,8.3,13.8]){box(x,1.57,x>=8?5.36:.39,.086,3.14,.086,0xfcf6e8,'wall');for(let i=0;i<7;i++)box(x,rand()*2.8,x>=8?5.36:.39,.09,.09,.09,0xbd7c44,'rust')}
 for(let i=0;i<2;i++){let x=-12+8*i;box(x,5.08,-2,.038,2.6,.038,metal);box(x,4.03,-2,.3,.26,.3,paint)}
 for(let s of [-1,1]){box(s*1.29,1.47,0,.13,2.94,.41,metal);box(s*1.13,1.38,0,.21,2.75,.072,0x3a3e3c)}
 box(0,2.86,0,2.81,.27,.29,metal)
 for(let y of [.06,2.67])beam([1.09,y,.15],[.88,y,1.21],.08,metal)
 box(.88,1.37,1.21,.059,2.66,.06,metal);box(.84,1.28,1.07,.065,.4,.07,0xc6ac72)
 mess(0,0,.008,2.25,1.14,125)
 floor(-1.9,1.89,-5.6,0,0,'wood',2.6)
 floor(.03,1.95,-11.7,-5.6,0,'wood',2.6)
 floor(-1.95,.03,-11.7,-9.8,0,'wood',2.6)
 floor(-1.95,-1.82,-9.8,-5.6,0,'wood')
 for(let [x,a,b] of [[-1.9,0,1.45],[-1.9,3.55,11.7],[1.9,0,2.1],[1.9,4.5,7.1],[1.9,9.15,11.7]]){
  wall(x,-(a+b)/2,.17,b-a);for(let v of [a,b])box(x,1.5,-v,.23,3,.066,metal)}
 for(let [x,z,w] of [[-1.9,-2.5,2.1],[1.9,-3.3,2.4],[1.9,-8.13,2.05]]){
  box(x,2.76,z,.18,.48,w,paint);box(x,2.52,z,.23,.09,w,metal)}
 box(1.797,1.68,-1.12,.052,1.04,1.73,0x1f5251)
 mark('date')
 box(-1.79,1.61,-4.3,.055,.76,.42,white,'date')
 mark(null)
 box(-1.8,1.21,-1.25,.07,.15,.1,white)
 for(let x of [.02,-1.85,1.85])box(x,1.5,-11.6,.068,3,.08,metal)
 box(0,1.53,-11.68,3.85,3,.05,white,'forest')
 box(0,2.56,-11.62,3.8,.05,.09,metal)
 box(-.95,4.71,-8.65,2,.12,6.24,paint);box(-1.92,3.81,-8.65,.12,1.73,6.2,paint);box(.02,3.81,-8.65,.12,1.73,6.2,paint);box(-.95,3.81,-11.67,2,1.73,.12,paint);box(-.95,3.81,-5.55,2,1.73,.12,paint)
 box(0,3.06,-2.79,3.85,.13,5.59,white,'ceiling',.62)
 box(.92,3.06,-8.63,2,.13,6.12,white,'ceiling',.62)
 for(let i=0;i<5;i++)fluorescent(.32,-1.2-2.25*i)
 mess(1.25,-4.11,0,2.3,1.39,230,true)
 box(1.32,.225,-5.34,.6,.42,.46,0x892b26);box(1.32,.436,-5.34,.61,.06,.47,black)
 for(let i of [-1,1])box(1.32+i*.16,.31,-5.34,.068,.58,.48,black)
 box(1.32,.59,-5.34,.39,.057,.1,black)
 for(let i=0;i<12;i++)plant(.98+rand()*.78,-11.05-rand()*.32,.27+rand()*.42,.76)
 for(let i=0;i<2;i++){let x=i?.92:-.92
  for(let j=0;j<12;j++){let z=-5.775-j*.35,y=i?-3.6+.15*j:-.15*(1+j);box(x,y-.082,z,1.857,.167,.352,0xebe2d0,'rust');box(x,y,z+.159,1.8,.025,.032,0xa4a099)}
 }
 floor(-1.92,1.92,-11.69,-9.8,-1.8,'rust',1.5)
 for(let x of [-1.899,1.899])wall(x,-8.64,.13,6.18,3.6,-3.6)
 wall(0,-11.68,3.82,.11,3.6,-3.6)
 // Close the underside of both flights and the void below the landing.
 box(0,-3.69,-8.57,3.82,.18,6.13,0x81796d,'wall',1.7)
 box(-.94,-1.818,-5.645,1.94,3.63,.13,0xb7aa97,'wall',2.3)
 box(0,-1.85,-10.70,3.7,.09,1.82,0x8e8071,'wall',2)
 box(0,-1.8,-7.69,.142,3.604,4.23,0xa4998b,'wall',1.6)
 box(.94,-.049,-7.7,1.83,.093,4.21,0x89837b,'wall',1.6)
 for(let i=0;i<12;i++){
  let z=-5.775-i*.35
  for (let side of [-1,1]){
  let top=(side===-1?-.15*(1+i):-3.6+.15*i)-.08
  if(top> -3.6)box(.93*side,(top-3.64)/2,z,1.8,top+3.64,.357,0x837567,'wall',1.3)
  }}
 box(0,-2.73,-9.843,3.7,1.83,.115,0x918071,'wall',1.8)
 for(let j=0;j<10;j++){let z=-5.62-j*.46;box(-.05,.51,z,.043,1.02,.043,paint)}
 box(-.05,1.04,-7.7,.067,.078,4.24,paint)
 beam([-.13,.87,-5.6],[-.13,-.93,-9.8],.084,metal);beam([.13,-2.73,-5.6],[.13,-.93,-9.8],.084,metal)
 for(let j=0;j<14;j++){let z=-9.68+j*.277,y=.218*(j+1);box(-1,y,z,1.59,.045,.276,0xc8c2ae,'rust');box(-1,y,z-.13,1.59,.052,.03,paint)}
 for(let x of [-1.79,-.21])beam([x,.05,-9.86],[x,3.1,-5.83],.1,paint)
 box(-1,3.12,-5.63,1.89,.17,.8,metal);box(-1,3.58,-5.36,1.15,.98,.08,0x433e39)
 mark('heel');box(-.91,-1.505,-8.93,.15,.068,.22,0x8a624d);box(-.91,-1.46,-8.88,.11,.048,.1,black)
 mark(null);mess(-.24,-10.54,-1.799,2.27,1,55)
 floor(-8.27,14.06,-5.6,.95,-3.6,'wood',2.1,0xb3afa6)
 box(3,-.15,-2.28,22,.14,6.56,0xbab7b1,'wall',2)
 wall(3,.88,22,.18,3.6,-3.6);wall(-8,-2.34,.2,6.69,3.6,-3.6)
 for(let s of [-1,1])wall(s*4.96,-5.63,6.16,.16,3.6,-3.6)
 wall(11,-5.63,6.14,.16,3.6,-3.6)
 for(let z of [-4.81,.1])wall(14,z,.18,1.82,3.6,-3.6)
 box(14,-.32,-2.35,.19,.48,3.25,0xc6bba8,'wall')
 box(14,-3.58,-2.34,.18,.045,3.2,metal)
 for(let z=-5;z<1;z+=.6)box(3,-.34,z,22,.07,.071,metal)
 for(let x=-7;x<14;x+=.93)box(x,-.29,-2.35,.05,.075,6.5,black)
 for(let x of [-5.1,2.76,5.41,10.74]){box(x,-.5,-2.4,.11,.09,6.4,0x514d42);beam([x,-.4,-4],[x+.2,-1.43,-3.75],.018,black)}
 box(-7.41,-2.87,-2.92,.8,1.45,2.19,0x69483b,'wood');box(-6.99,-2.77,-2.92,.06,1.12,2.07,0x724b33,'wood');for(let y of [-3.31,-2.43,-2.18])box(-6.952,y,-2.92,.043,.044,2.1,0x3b2921)
 box(-6.82,-2.83,-2.92,.34,.12,2.06,0xf3eadd)
 for(let j=0;j<42;j++){if([9,17,26].includes(j))mark('keys'+j);box(-6.86,-2.75,-3.9+j*.048,.19,.034,.019,black);mark(null)}
 box(-6.83,-2.71,-3.65,.156,.04,.25,black)
 box(-6.83,-2.685,-3.65,.114,.012,.14,paint);box(-6.83,-2.674,-3.65,.08,.005,.015,black)
 box(-3.37,-3.1,-4.98,1.59,1,.63,0x23415e)
 for(let i=0;i<17;i++)mess(-6+rand()*12,-5+rand()*5,-3.6,1,.9,22)
 floor(14,18,-5,.9,-3.598,'bush',1.72,0xbba371)
 box(17.96,-1.8,-2.04,.17,3.6,6.16,white,'moss')
 box(16,-1.8,.85,4,3.6,.15,white,'moss')
 box(16,-1.8,-5.01,4,3.6,.15,white,'moss')
 mark("loop");box(15.27,-2.35,-4.27,.085,2.5,1.33,white,'iron');box(15.2,-2.38,-3.7,.12,.12,.12,metal)
 mark(null);box(14.93,-2.32,-4.88,1.76,2.56,.15,black)
 for(let i=0;i<67;i++)box(16,-.06,-5+i*.089,4,.023,.014,metal)
 for(let i=0;i<=45;i++)box(14+i*.089,-.062,-2,.014,.02,6,metal)
 for(let i=0;i<4;i++)box(16,-.17,-5+i*1.94,4,.18,.11,0xbb8b68,'rust')
 for(let j=0;j<14;j++)plant(14.2+rand()*3.7,-4.7+rand()*5,.35,.85,-3.61)
 mess(16,-2,-3.59,3.5,4.4,115)


 floor(-21,-1.9,-5.6,0,0,'wood',2.35)
 floor(-21,-8,-15,-5.6,0,'wood',2.35)
 floor(1.89,8,-6,0,0,'wood',2.3)
 floor(8,14,-6,5,0,'wood',2.3)
 floor(1.89,8,-10,-6,0,'tile',1.23)
 wall(-5,-5.57,6.1,.16)
 wall(-8.1,-.65,.15,1.4);wall(-8.1,-9.38,.15,11.24)
 box(-8.1,2.65,-2.54,.16,.7,2.62,white)
 box(-8.015,1.63,-4.61,.08,1.59,1.31,0x495a5b)
 for(let j=0;j<13;j++){
  let a=j*Math.PI/13,b=(j+1)*Math.PI/13
  beam([-7.95,1.8+.58*Math.sin(a),-4.61+.58*Math.cos(a)],[-7.95,1.8+.58*Math.sin(b),-4.61+.58*Math.cos(b)],.07,0xbda16e)
 }
 for(let side of [-1,1])box(-7.95,1.31,-4.61+.58*side,.067,1.04,.073,0xbda16e)
 box(-5.83,1.1,-5.14,1.39,2.2,.68,0x754f30,'wood')
 for(let j=0;j<4;j++){
  let y=.27+j*.53;box(-5.83,y,-4.8,1.4,.045,.27,0xc49d69)
  for(let k=0;k<9;k++){let h=.13+rand()*.27;box(-6.42+k*.142,y+.023+h/2,-4.75,.112,h,.23,[0x7a2c24,0x33424d,0xc5ae8a,0x836536][(j+k)%4])}
 }
 box(-3.72,.48,-.56,1.61,.96,.73,0x7c5641);box(-3.72,.98,-.56,1.62,.04,.74,0xad8655,'wood')
 for(let j=0;j<4;j++){box(-4.33+j*.29,1.036,-.74,.17,.07,.26,black);box(-4.33+j*.29,1.072,-.74,.117,.008,.13,paint)}
 for(let j=0;j<4;j++){let x=-6.67+j*.58,z=-.62;box(x,.19,z,.45,.36,.48,0x762c2b);box(x,.39,z,.48,.05,.5,paint)}
 mark(null);mess(-4.6,-3,0,4,4,135)
 const balls=[0xda3117,0x0594ae,0xf7bd17,0x688817,0x7b4775]
 for(let i=0;i<66;i++){
  let x=-6.44+rand()*3.51,z=-.91-rand()*2.64,r=.052,t=balls[i%5]
  mark(i%3===0?"laugh"+i:null);function ball(a,b){return [x+r*Math.sin(a)*Math.cos(b),r+r*Math.cos(a),z+r*Math.sin(a)*Math.sin(b)]}
  for(let j=0;j<5;j++)for(let k=0;k<7;k++){let a=j*Math.PI/5,b=k*Math.PI*2/7,s=Math.PI/5,h=Math.PI*2/7;quad('white',t,ball(a,b),ball(a,b+h),ball(a+s,b+h),ball(a+s,b))}
 }
 for(let x of [-5,4.97,11])box(x,3.07,x==11?-.45:-2.81,6.05,.13,x==11?10.91:5.62,white,'ceiling',.62)
 for(let x of [-6,-3.7,5,10])for(let z of [-1.2,-4.45])fluorescent(x,z)
 wall(7.95,-1.18,.16,2.38);wall(7.95,-5.24,.16,1.49);wall(8,2.5,.16,5)
 wall(8,-5.94,12.2,.14);wall(13.92,-.5,.17,11)
 box(11,3.52,-.46,6.91,.95,11.67,paint,'wall',3);box(11,4.04,-.46,7.15,.16,11.97,0xcb9e78,'rust',2)
 for(let z of [-1,1.84]){
  box(12.9,.78,z,.11,1.56,1.51,paint);for(let j=-3;j<=3;j++)box(12.82,1.15,z+j*.2,.09,.36,.125,0x8a6036);box(10.45,.54,z,.11,1.08,1.5,paint)
  for(let a of [-.69,.69])box(11.68,.36,z+a,2.49,.19,.09,paint);mess(11.67,z,.03,2,1.48,60)
 }
 for(let j=0;j<8;j++)beam([9.8+rand()*3.8,3,rand()*2],[10+rand()*3.3,1.3+rand(),rand()*2],.016,black)
 beam([4.38,0,-2.84],[5.48,3.04,-2.8],.26,0x6b5848);beam([2.95,2.94,-2.76],[6.96,.74,-2.22],.106,metal)
 box(5.1,2.979,-2.71,3.66,.049,1.43,black)
 for(let i=0;i<11;i++){let x=3.5+i*.3;beam([x,3,-2.52],[x+.4*rand()-.24,1.08+rand()*1.8,-2.5],.017,metal)}
 mess(5,-3,.002,5,4,378,true)
 wall(5,-9.94,6,.13,3,0,'tile');wall(8,-8,.15,4,3,0,'tile');box(5,3.04,-8,6,.14,4,paint,'ceiling',.6)
 for(let i=0;i<4;i++){box(3.68+i*1.08,1.13,-6.74,.067,2.11,1.42,0x3b3331);box(4.14+i*1.08,1.13,-7.4,.86,2.11,.046,0x422f2e)}
 box(3.59,.82,-9.53,.83,.22,.68,white);box(3.59,1.66,-9.83,.76,.97,.04,0x829194)
 for(let i=0;i<2;i++)box(7.79,.7,-8.14-i*.94,.42,1.3,.42,white)
 wall(-21,-7.5,.24,15,1);wall(-14.58,-15,13,.15,1)
 for(let z=-15;z<=0;z+=3){wall(-21,z,.27,.34,4.14)}
 for(let x=-21;x<-7.8;x+=3.2)wall(x,-15,.32,.31,4.14)
 box(-21,3.46,-7.5,.23,1.13,15,paint);box(-14.56,3.46,-15,13,1.13,.2,paint)
 box(-14.53,3.51,0,13,.99,.27,paint)
 box(-14.5,4.1,-7.53,13.56,.18,15.43,0xebe6dd,'white',3)
 for(let z of [-4.82,-10.34])box(-14.29,2,z,.44,4,.44,white)
 for(let z=-1.3;z> -15;z-=2.75){
  box(-14.5,3.87,z,13,.31,.26,white)
  mark("prayer");for(let x=-19.7;x< -8;x+=2.76){box(x,3.6,z,.021,.56,.02,metal);box(x,3.29,z,.31,.12,.31,0x90948e);box(x,3.205,z,.43,.05,.43,paint)}mark(null)
 }
 mark(null);for(let i=0;i<16;i++){let a=-20+rand()*11,b=-14+rand()*12;mess(a,b,0,2,1.61,50,i%4==0);beam([a,.069,b],[a+rand()*1.65,.079,b+rand()*.62],.068,0x754c38)}
 box(-19.79,.88,-13.76,1.17,1.76,1.38,0xc19437);box(-19.75,.92,-13.05,1.03,1.51,.09,0x6d5429)
 box(-15.21,.17,-13.8,2.13,.36,.66,0xcec4ac)
}

function schoolPreview(p,preview,aspect,height){
 let narrow=aspect<=1,side=!narrow&&height<=655
 if(preview===0)Object.assign(p,narrow?{x:-1.46,y:1.48,z:8.4,yaw:.18,pitch:-.132}:{x:-3.1,y:1.43,z:8.8,yaw:side?.62:.07,pitch:.025})
 if(preview===1)Object.assign(p,{x:.64,z:-.27,pitch:narrow?-.16:0,yaw:narrow?-.04:side?.18:-.28})
 if(preview===2)Object.assign(p,{x:-11.8,z:-1.65,yaw:narrow?-.37:side?-.04:-.67,pitch:narrow?-.12:.045})
 if(preview===3)Object.assign(p,{x:12.12,z:-2.04,yaw:narrow?1.57:side?1.82:1.26,pitch:narrow?-.075:.06})
}

function schoolMotion(id,s,cycle,x,y,z,idx){
 if(id==='date'){let r=cycle*(.5-.5*Math.cos(2*Math.PI*s*5)),v=y-1.99;x-=v*Math.sin(r);y=1.99+v*Math.cos(r)}
 if(id==='laugh'){let r=Math.min(1,s/1.58);z-=cycle*.74;x+=cycle*Math.sin(idx)*.51;y+=.24*(1-r)*Math.abs(Math.sin(r*10))}
 if(id==='prayer')x+=cycle*Math.sin(s*5+z*.52)*(4-y)*.34
 if(id==='heel'){let r=Math.max(0,1-Math.abs(s-1.05)/.66);z+=.35*r;y+=.15*r+Math.sin(Math.PI*r)*.18}
 if(id==='keys')y-=.035*Math.max(0,1-Math.abs(s-idx*.42-.12)/.12)
 if(id==='loop'){let a=cycle*1.25,d=x-15.27,e=z+4.93;x=15.27+d*Math.cos(a)+e*Math.sin(a);z=-4.93+e*Math.cos(a)-d*Math.sin(a)}
 return [x,y,z]
}

function schoolTextures({texture,rand,imgs}){
 texture('date',320,536,(c,w,h)=>{
  c.fillStyle='#e0d7bd';c.fillRect(0,0,w,h);c.fillStyle='#32352e';c.fillRect(8,7,304,10)
  c.font='bold 90px serif';c.fillStyle='#993630';c.fillText('9',22,112)
  c.font='25px serif';c.fillStyle='#343b35';c.fillText('2020',89,106);c.fillRect(22,133,276,2)
  c.font='bold 22px serif'
  for(let i=1;i<=30;i++){let j=(i+1)%7;c.fillStyle=j?'#444637':'#a54037';c.fillText(i,27+j*39,203+Math.floor((i+1)/7)*62)}
  c.strokeStyle='#8d2623';c.lineWidth=4;c.beginPath();c.ellipse(110,196,20,24,.26,0,7);c.stroke()
  c.fillRect(24,480,270,2);c.font='16px sans-serif';c.fillText('9월 일정   천회',32,515)
 })
 texture('plants',512,384,(c,w,h)=>{
  c.clearRect(0,0,w,h)
  for(let i=0;i<105;i++){let x=rand()*w,y=h,r=(rand()-.5)*130,t=rand()*h*.81+40;c.strokeStyle=['#837c37','#615c26','#73813a'][i%3];c.lineWidth=1.6;c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+r*.22,h-t*.6,x+r,h-t);c.stroke()
  for(let j=0;j<10;j++){let u=rand();c.save();c.translate(x+r*(.4*u+.6*u*u),h-u*t);c.rotate((rand()-.5)*2);c.beginPath();c.ellipse(0,0,6+rand()*14,2+rand()*6,0,0,7);c.clip();c.drawImage(imgs.bush,rand()*350,rand()*205,48,25,-22,-11,44,22);c.restore()}}
 })
}

export const field={
 id:'school',route,build:buildSchool,motion:schoolMotion,preview:schoolPreview,
 seed:1302645256,
 anchors:[
  [4.5,4.45,1.1,4.8,3.8],[-5,9,-1,6,6.5],
  [.52,2.49,-11.04,1.87,.78],[-16,3.02,-13.25,4.8,1.63],
  [11,-.91,-4.94,3.35,1.12]
 ],
 shoes:[-.75,0,.71],
 frames(frame,cream,rust){
  for(let z of [-.62,-2.29,-3.96,-5.58]){
   frame(0,2.81,z,3.68,.35,.19,cream)
   frame(0,2.605,z,3.57,.069,.22,rust)
   for(let side of [-1,1])frame(side*1.69,2.5,z,.22,.68,.21,cream)
  }
  for(let x of [-8,-6,-4,-2,0,2]){
   frame(x,4.62,0,2,1.52,.32,cream)
   frame(x,4.62,.18,1.56,1.17,.08,0x202722)
   frame(x,4.62,.23,.067,1.17,.05,rust)
  }
 },
 panes:4,textures:schoolTextures,
 actorGroups:{keys:['keys9','keys17','keys26'],laugh:Array.from({length:22},(_,i)=>'laugh'+3*i)},
 leaves:['plants'],noShadow:['forest'],
 software:{
  light(X,Y,Z){
   if(Y<-.15)return X>13.9?.86:.16+.5/(1+Math.abs(X-14))
   return Z>.05&&!(X>8&&Z<5)||Z< -15||Y>4?1:.52+.25/(1+.34*Math.abs(Z))+(X< -8?.22:0)
  }
 },
 lightGLSL:`
 float outdoors=smoothstep(-.25,.45,w.z)*(1.-step(8.,w.x)*step(w.z,5.)) ;
 if(w.x< -21.||w.x>14.||w.z< -15.||w.y>4.2)outdoors=1.;
 float well=smoothstep(13.7,14.5,w.x)*step(w.y,0.);
 float basement=1.-smoothstep(-2.6,-.12,w.y);
 float windowLight=exp(-abs(w.z)*.43)*.63+exp(-abs(w.z+11.65)*.66)*.34;
 if(w.x< -8.)windowLight+=.26+.36*exp(-abs(w.x+21.)*.4);
 float pools=smoothstep(.06,.14,fract((w.x+w.z*.47)/3.1))*(1.-smoothstep(.8,.89,fract((w.x+w.z*.47)/3.1)));
 float mask=smoothstep(-4.,-1.,w.z)*(1.-smoothstep(-1.,0.,w.z));
 float level=mix(.48+windowLight*.63+mask*pools*.34,.12+exp(-abs(w.x-14.)*.55)*.58+well*.3,basement);
 level=mix(level,1.0,outdoors*(1.-basement));level*=.91+.17*N.y+.07*N.x+.04*N.z;
 if(w.y<3.&&abs(N.y)<.4)level*=.74+.26*smoothstep(.0,.64,abs(w.y+3.6*basement));
 if(w.z>.0&&w.y>-.04&&w.y<.02){float path=abs(w.x+w.z*.15)-2.15-.53*sin(w.z*1.3);level*=1.-.42*smoothstep(-.8,.5,path);level*=.77+.23*smoothstep(.0,1.2,w.z);}
 if(well>.2)level+=.2*step(.48,fract((w.x+w.y*.7)*7.))*smoothstep(-3.6,-1.,w.y);
`
}
