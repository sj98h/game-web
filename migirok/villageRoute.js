// Heights, walls and posts shared by the walk and the model. North is -Z.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const slope=z=>5-.19*clamp(z-1,0,28)
export const ground=(x,z)=>slope(z)+Math.min(6,Math.max(0,-1.1-x))*.67*clamp((z-5)/6,0,1)
export const road=z=>-.32+.078*clamp(25-z,-10,52)
export const segments=[]
function wall(x,z,w,d,type='plaster',h=2.76,sill=0){segments.push({x,z,w,d,type,h,sill})}
function front(l,r,z,door,window,type,h){
 let start=l
 for(const [x,size,base,top] of [[door,1.84,0,2.18],[window,1.48,.94,1.98]].sort((a,b)=>a[0]-b[0])){
  let end=x-size/2
  wall((start+end)/2,z,end-start,.32,type,h)
  if(base)wall(x,z,size,.32,type,base)
  wall(x,z,size,.32,type,h-top,top)
  start=x+size/2
 }
 wall((start+r)/2,z,r-start,.32,type,h)
}
wall(-8,1,7.5,.32,'fence',1.43)
wall(-3,1,2.5,.32,'grille',.62)
wall(-1.48,1,.55,.46,'fence',1.67)
wall(1.51,1,.66,.46,'fence',1.59)
wall(-14.4,1,2.4,.34,'fence',.65)
wall(-18.7,1,2.6,.34,'fence',1.2)
front(-9.35,-2.05,-4.4,-5.5,-3.49,'plaster',2.79)
wall(-5.7,-9.4,7.6,.32)
wall(-2.05,-6.9,.32,4.72)
wall(-9.35,-5.3,.32,1.58,'brick',2.34)
wall(-9.35,-8.67,.32,1.24,'plaster',2.59)
front(-18.9,-11.85,-3.2,-14.3,-17.06,'red',2.95)
wall(-18.9,-6.23,.36,5.82,'red',2.52)
wall(-11.85,-4.2,.34,1.77,'plaster',1.52)
wall(-11.85,-8.21,.34,1.86,'plaster',2.63)
wall(-16.89,-9.13,4.33,.33,'plaster',2.62)
wall(-12.38,-9.13,1.4,.33,'brick',1.25)
wall(-15.4,-12.8,7.2,.48,'stone',1.32)
wall(-18.75,-17.04,.47,8.01,'stone',1.04)
wall(-16.59,-21,4.7,.47,'stone',.78)
front(-8.64,.19,-16.55,-4.65,-1.85,'lime',3.07)
wall(-4.23,-22.25,9.15,.33,'lime',3.14)
wall(.19,-19.4,.34,5.4,'lime',2.88)
wall(-8.64,-17.22,.35,1.02,'brick',1.48)
wall(-8.64,-20.96,.35,2.37,'lime',2.72)
wall(-6.54,-21.25,.23,1.76,'brick',1.28)
export const trunks=[[-2.88,20],[-2.2,13.1],[-3.37,8.8],[-4.1,4.4],[-3.68,2.1],[-10.58,.42],[-17.55,-1.31],[-18.07,-8.21],[-8.44,-10.63],[-.93,-11.37],[-2.25,-14.38],[-9.51,-15.24],[-17.34,-14.57],[-13.1,-19.55],[-12.2,-11.64],[-.28,-6.09],[-10.62,-22],[-6.72,2.81]]
const solids=segments.filter(s=>s.sill<1.75).concat({x:-6.62,z:-3.48,w:.36,d:1.63},...trunks.map(([x,z])=>({x,z,w:.22,d:.22})))
export function villageRoute(){
 let x=0,z=25,yaw=0,pitch=0,phase=0,travel=0
 function clear(a,b){
  if(b>27||b< -24.8||a>1.44||a< -20.35||b>4.72&&a< -3.56)return false
  for(let w of solids){
   let dx=Math.max(0,Math.abs(a-w.x)-w.w*.5),dz=Math.max(0,Math.abs(b-w.z)-w.d*.5)
   if(dx*dx+dz*dz<.22*.22)return false
  }
  return true
 }
 function sector(){
  if(z>3.2)return 0
  if(z< -16.55&&z> -22.25&&x> -8.64&&x<.19)return 6
  if(z< -12.8&&x< -10.3)return 5
  if(x< -11.85&&x> -18.9&&z< -3.2&&z> -9.13)return 3
  if(x< -2.05&&x> -9.35&&z< -4.4&&z> -9.4)return 2
  if(z< -9.4||x< -9.35&&z< -3.2)return 4
  return 1
 }
 function material(){
  if(((x+14.74)/1.96)**2+((z+16.66)/1.37)**2<1)return 'water'
  switch(sector()){
   case 2:return x> -4.35&&z> -6.43?'glass':'wood'
   case 3:return 'stone'
   case 6:return x< -3.1&&x> -5.95&&z< -19?'wood':'stone'
  }
  return (z>0&&Math.abs(x)<.79||Math.abs(z+1.49)<.85||Math.abs(x+.22)<.9||Math.abs(z+11.29)<.86||Math.abs(x+10.54)<.8||Math.abs(x+4.63)<.84&&z< -10)?'gravel':'grass'
 }
 return {sector,area:()=>sector()===2||sector()===6&&z< -19?1:0,material,
 label:()=>['철망 오르막','마을 어귀','흰 철문집','붉은 집','돌담길','샘터','윗집'][sector()],
 position:()=>({x,y:ground(x,z),z,yaw,pitch}),
 reset(X,Z,A){x=X;z=Z;yaw=A;pitch=-.063;phase=travel=0},
 look(a,b){yaw+=a;pitch=clamp(pitch+b,-1.38,1.38)},
 advance(dt,u,v,step){
  const speed=Math.hypot(u,v),c=Math.cos(yaw),s=Math.sin(yaw),ox=x,oz=z
  const d=dt*(z>1?1.49:1.55)/Math.max(1,speed),n=Math.ceil(d/.04)
  if(speed>0)for(let i=0;i<n;i++){
   const a=x+(c*u+s*v)*d/n,b=z+(s*u-c*v)*d/n
   if(clear(a,z))x=a
   if(clear(x,b))z=b
  }
  const dl=Math.hypot(x-ox,z-oz)
  travel+=dl;phase+=dl*4.8
  if(travel>.65){step(material(),Math.min(speed,1));travel-=.65}
  const k=Math.min(1,dl*36)
  return {x,y:ground(x,z)+1.58+Math.sin(phase*2)*.021*k,z,yaw,pitch:pitch+.183*c*clamp((z-1)/6,0,1),roll:Math.sin(phase)*.006*k}
 }}
}
