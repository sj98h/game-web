// Same footprints as the visible walls, doors, benches and tubs.
const clamp=(a,l,r)=>Math.max(l,Math.min(a,r))
export const height=(x,z)=>x>=6?0:clamp((z+.4)*.6,0,3.24)
export function saunaRoute(){
 const blocks=[]
 let x=0,z=8.9,yaw=0,pitch=-.19,travel=0,phase=0
 function block(x,z,w,d){blocks.push({x,z,w:w/2,d:d/2})}
 function clear(a,b){
  if(a< -1.26||a>24||b< -17||b>13.6)return false
  for(const t of blocks){
   let u=Math.max(0,Math.abs(a-t.x)-t.w),v=Math.max(0,Math.abs(b-t.z)-t.d)
   if(u*u+v*v<.0529)return false
  }
  return true
 }
 function sector(){
  if(x<5.9&&z>=5)return x>1.26?1:0
  if(x<1.26&&z>-.4)return 2
  if(z>=-3&&z<=-.4)return 3
  if(z< -3)return z< -8.5?5:4
  if(x>20&&z<5.1)return 7
  if(x>20&&z>5.1)return 9
  if(z>=5.1)return x<9.4?10:8
  return 6
 }
 function material(){return ['stone','wood','stone','damp','wood','tile','wood','wood','tile','water','wood'][sector()]}
 return {block,clear,sector,material,area:()=>[0,1,1,3,1,3,1,1,3,4,2][sector()],
 label:()=>['건물 입구','관리실','지하 계단','젖은 통로','여탕 탈의실','여탕 욕실','남탕 탈의실','이발실','남탕 욕실','기계실','사우나'][sector()],
 position:()=>({x,y:height(x,z),z,yaw,pitch}),
 reset(X,Z,A){x=X;z=Z;yaw=A;pitch=-.16;travel=phase=0},
 look(a,b){yaw+=a;pitch=clamp(pitch+b,-1.38,1.38)},
 advance(dt,u,v,step){
  const speed=Math.hypot(u,v),c=Math.cos(yaw),s=Math.sin(yaw),ox=x,oz=z
  const d=dt*(sector()===2?1.36:1.64)/Math.max(1,speed),n=Math.ceil(d/.05)
  if(speed>0)for(let i=0;i<n;i++){
   const a=x+(c*u+s*v)*d/n,b=z+(s*u-c*v)*d/n
   if(clear(a,z))x=a
   if(clear(x,b))z=b
  }
  const dl=Math.hypot(x-ox,z-oz),k=Math.min(1,dl*36)
  travel+=dl;phase+=dl*4.8
  const stride=sector()===2?.53:.64
  if(travel>stride){step(material(),Math.min(speed,1));travel-=stride}
  const dip=x<1.26?.31*clamp(Math.min(z+1.1,6.6-z)/1.6,0,1):0
  return {x,y:height(x,z)+1.58+Math.sin(phase*2)*.019*k,z,yaw,pitch:pitch-dip*c,roll:Math.sin(phase)*.005*k}
 }}
}
