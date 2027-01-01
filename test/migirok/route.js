export function route(){
let x,z,y,yaw,pitch,travel,phase,below,eye,brush=0
const inside=(x,z,l,r,a,b)=>x>l&&x<r&&z>a&&z<b
function allowed(X,Z){
 let I=(...args)=>inside(X,Z,...args)
 if(below){
 if(I(-1.62,1.62,-11.25,-9.8))return true
 if(Z< -5.39)return I(-1.62,-.27,-10,-5.5)||I(.27,1.62,-10,-5.37)
 return I(-7.63,13.72,-5.48,.65)&&!I(-7.7,-6.64,-4.5,-1.4)&&!I(-4.5,-2.3,-5.5,-4.25)||I(13.6,14.44,-3.75,-1)||I(14.29,17.66,-4.66,.5)
 }
 if(I(-1.62,-.27,-9.8,-5.59))return true
 if(I(-19.5,7.6,.38,16.8))return true
 if(I(-1.57,1.57,-5.75,.49)||I(.24,1.63,-11.15,-5.3)||I(-1.6,1.5,-11.15,-9.97))return true
 if(I(-2.5,-1.5,-3.38,-1.65)||I(1.5,2.35,-4.31,-2.29)||I(1.5,2.45,-8.94,-7.3))return true
 if(I(-7.85,-2.14,-5.25,-.32))return !I(-6.6,-4.9,-5.3,-3.87)&&!I(-4.7,-2.7,-1.15,-.25)
 if(I(-8.64,-7.6,-3.56,-1.45))return true
 if(I(-20.5,-8.38,-14.64,-.34))return !I(-14.8,-13.78,-10.85,-9.8)&&!I(-14.8,-13.78,-5.3,-4.3)&&!I(-20.55,-19,-14.65,-12)
 if(I(2.16,7.66,-5.54,-.35))return !I(4,5.08,-3.32,-2.28)
 if(I(7.5,8.5,-4.35,-2.6))return true
 if(I(8.37,13.6,-5.5,4.5))return !I(10.15,13.5,-1.85,-.17)&&!I(10.15,13.5,1,2.7)
 return I(2.18,7.64,-9.24,-6.36)&&!I(3.1,7.63,-7.48,-6)
}
function floor(X,Z){
 if(!below){if(X<-.25&&X> -1.78&&Z< -5.6&&Z>=-9.8)return -1.8*Math.min(1,(-Z-5.6)/4.2);return 0}
 if(Z< -9.8)return -1.8
 if(Z>=-5.6)return -3.6
 return -1.8+(X<0?1:-1)*(Z+9.8)/4.2*1.8
}
function attempt(X,Z){
 let old=below
 if(!below&&X<-.25&&X> -1.78&&Z< -8.9&&Z> -9.88&&z>=-8.9)below=true
 if(below&&X<0&&Z>=-8.9&&Z< -8.52&&z< -8.9)below=false
 if(!allowed(X,Z)||Math.abs(floor(X,Z)-y)>.18||(!below&&X> -1.82&&X<0&&z<=-9.97&&Z> -9.97)){below=old;return}
 x=X;z=Z;y=floor(x,z)
}
function sector(){
 if(below)return z< -5.45?68:x>14?70:x>8?69:x< -4?71:73
 if(z>0&&x<8)return z<2?57:54
 if(x< -8)return 61;if(x< -1.88)return z< -3.7?60:58
 if(x>8)return 56;if(x>1.9)return z< -6?65:63
 if(z< -9.85)return 66;if(z< -5.55)return 67;return 59
}
function label(){return ({54:'진입로',57:'현관',58:'놀이방',60:'놀이방',59:'중앙 복도',61:'강당',56:'침대방',63:'무너진 방',65:'화장실',66:'철계단 앞',67:'계단실',68:'지하 계단',69:'지하실',70:'채광실',71:'피아노 앞',73:'지하실'})[sector()]}
function area(){return below?3:x>1.9&&z< -6?4:x< -8&&z<=0?2:z>.25&&x<8?0:1}
function material(){
 if(area()==0)return Math.abs(x+.15*z)>2.15+.53*Math.sin(z*1.3)?'grass':z>6?'gravel':'stone'
 if(below)return z< -5.55?'metal':x>14?'gravel':'stone'
 if(x>1.9&&z< -6)return 'tile'
 if((x>.12&&x<2.8&&z< -2.75&&z> -5.5)||(x>3&&x<7&&z> -4.7)||(x< -18&&z> -10))return 'glass'
 if(x< -2||x>8)return 'wood'
 return z< -5.55&&x<0&&x> -1.88?'metal':'stone'
}
return {sector,label,area,material,position:()=>({x,y,z,yaw,pitch,below}),
reset(X,Z,A){x=X;z=Z;yaw=A;pitch=-.063;travel=phase=brush=0;below=X===10.7;y=eye=below?-3.6:0},
look(a,b){yaw+=a;pitch=Math.max(-1.38,Math.min(1.38,pitch+b))},
advance(dt,u,v,step){
 let speed=Math.min(1,Math.hypot(u,v)),d=dt*(material()=='grass'?1.12:1.56)/Math.max(1,Math.hypot(u,v)),c=Math.cos(yaw),s=Math.sin(yaw),ox=x,oz=z
 let slices=Math.max(1,Math.ceil(d/.048));for(let i=0;i<slices;i++){attempt(x+(c*u+s*v)*d/slices,z);attempt(x,z+(s*u-c*v)*d/slices)}
 let dl=Math.hypot(x-ox,z-oz);travel+=dl;phase+=dl*4.8
 if(travel>.69){step(material(),speed);travel=0}
 eye+=(y-eye)*Math.min(1,dt*12);brush+=(Math.min(1,dl*30)-brush)*dt*9
 // Settle sub-pixel head motion so a stopped camera can reuse the lamp depth.
 if(dl===0){
  if(brush<.0001)brush=0
  if(Math.abs(y-eye)<.000002)eye=y
 }
 let slope=z< -5.6&&z> -9.8&&(below||x<-.25&&x> -1.7)?-.23*Math.cos(yaw)*(x<0?1:-1)*Math.min(1,(-z-5.6)*2,(z+9.8)*2):0;return {x,z,y:eye+1.58+Math.sin(phase*2)*.022*brush,yaw,pitch:pitch+slope,roll:Math.sin(phase)*.007*brush}
}}
}
