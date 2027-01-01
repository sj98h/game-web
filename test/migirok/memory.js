import {preference,save,cases} from './catalog.js'

const visits=id=>Math.max(0,Math.floor(Number(preference('field:'+id,0))||0))
export const erased=()=>cases.reduce((total,c)=>total+visits(c.id),0)>=8

// One stable set per visit. The first visit and occasional later visits are ordinary.
export function phase(n){
 if(n===1||n===5||n===9||n%7===0)return 0
 if(n<4)return 1
 if(n<8)return 2
 return n<13?3:4
}
export function repetition({id,episode}){
 const entrance=episode.spots[0].slice(1)
 const edge=episode.repeat?.edge??1.8
 const n=visits(id)+1
 let current=0,counted=false,looped=false,elapsed=0,next=6+Math.random()*4,previous
 return {
  get current(){return current},
  enable(on){this.enabled=on;current=on?phase(n):0;if(current>=3)preparePlate();if(!on)clearSignal()},
  room(area){return current>=2?(area===0?5:0):area},
  advance(world,dt,signal){
   const p=world.position()
   const inside=episode.repeat?.inside?.(p,world)??(p.z<-.7&&world.area()!==0)
   const last=previous;previous=p
   if(!this.enabled)return
   if(inside&&!counted)counted=save('field:'+id,Math.max(n,visits(id)))
   if(current<2)return
   elapsed+=dt
   // Once per late visit a retreat leads back to the approach, still facing the building.
   if(current===4&&counted&&!looped&&last&&last.z<edge&&p.z>=edge&&Math.abs(p.x)<1.4){
    looped=true
    world.reset(...entrance)
    if(signal)interference(true)
    elapsed=0
   }else if(elapsed>next&&signal){
    interference(current>=3)
    elapsed=0;next=22+Math.random()*33
   }
  },
  enabled:false
 }
}
let officePlate
function preparePlate(){
 if(officePlate)return
 officePlate=new Image()
 officePlate.decoding='async';officePlate.fetchPriority='low';officePlate.src='office.webp'
}
let film,timer
export function clearSignal(){clearTimeout(timer);film?.remove();film=null}
export function interference(memory=false){
 if(document.hidden||document.documentElement.dataset.motion==='reduce')return
 clearSignal()
 film=document.createElement('canvas')
 film.id='interference'
 film.width=384;film.height=216
 const c=film.getContext('2d'),source=document.querySelector('#arrival canvas,#view canvas')
 if(source?.width)c.drawImage(source,0,0,384,216)
 else {c.fillStyle='#22282b';c.fillRect(0,0,384,216)}
 if(memory){
  const photo=officePlate
  if(photo?.complete&&photo.naturalWidth)c.drawImage(photo,0,0,photo.width,photo.height/2,0,0,384,216)
 }
 for(let i=0;i<33;i++){
  let y=Math.floor(Math.random()*216),h=1+Math.random()*9
  c.drawImage(film,0,y,384,h,Math.random()*52-26,y,384,h)
  c.fillStyle=i%2?'#ff705938':'#58e9f735';c.fillRect(0,y,384,h)
 }
 for(let i=0;i<7000;i++){
  c.fillStyle=i%2?'#cad2d444':'#01060677';c.fillRect(Math.random()*384,Math.random()*216,Math.random()*5,1)
 }
 for(let y=0;y<216;y+=2){c.fillStyle='#0006';c.fillRect(0,y,384,1)}
 document.body.append(film)
 timer=setTimeout(clearSignal,memory?168:110)
}
