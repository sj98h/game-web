import {id} from './ui.js'
export function chart(view,group,select){
 const land=id('land'),pins=id('pins'),pointers=new Map()
 let locations=[],width,height,size,left,top,base
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
 const highlight=key=>{
  for(const pin of pins.children)pin.classList.toggle('lit',pin.keys.has(key))
 }
 let signature,frame
 function render(){
  cancelAnimationFrame(frame)
  const groups=group(locations,size)
  // When membership is unchanged, normalized centroids and handlers are identical.
  const next=groups.map(p=>p.items.map(c=>c.id).join(',')).join('|')
  if(signature!==next){
   signature=next
   drawPins(groups)
  }
  land.style.width=size+'px'
  id('minus').disabled=size<=base
  id('plus').disabled=size>=base*5
  place()
 }
 function drawPins(groups){
  const fragment=document.createDocumentFragment()
  for(const point of groups){
   const button=document.createElement('button')
   button.className='pin'
   button.style.cssText='left:'+point.x*100+'%;top:'+point.y*100+'%'
   button.keys=new Set(point.items.map(c=>c.id))
   button.setAttribute('aria-label','지도에서 '+point.items.map(c=>c.name).join(', ')+(point.items.length===1?' 선택':' 확대'))
   const multi=point.items.length>1
   button.innerHTML='<span>'+(multi?point.items.length+'곳':point.items[0].no)+'</span>'
   button.onfocus=button.onpointerenter=()=>{
    for(const row of document.querySelectorAll('.caseRow'))row.classList.toggle('lit',button.keys.has(row.dataset.case))
   }
   button.onblur=button.onpointerleave=()=>document.querySelectorAll('.caseRow.lit').forEach(row=>row.classList.remove('lit'))
   button.onclick=()=>{
    button.onblur()
    if(multi)zoom(size*2.1,left+point.x*size,top+point.y*size,width/2,height/2)
    select(point.items)
   }
   fragment.append(button)
  }
  pins.replaceChildren(fragment)
 }
 function place(){
  left=clamp(left,width-size,0)
  top=clamp(top,height-size,0)
  land.style.transform='translate3d('+left+'px,'+top+'px,0)'
 }
 function refresh(list=locations,saved){
  locations=list
  width=view.clientWidth;height=view.clientHeight
  if(!height||!width)return
  size=base=Math.max(width,height)
  left=(width-size)*.38;top=(height-size)*.16
  if(list.length){
   const x=(Math.min(...list.map(p=>p.x))+Math.max(...list.map(p=>p.x)))/2
   const y=(Math.min(...list.map(p=>p.y))+Math.max(...list.map(p=>p.y)))/2
   if(list.length===1)size*=1.65
   if(list.length===1||width<.78*size)left=width/2-size*x
   if(list.length===1||height<.72*size||top+size*Math.min(...list.map(p=>p.y))<23)top=height/2-size*y
  }
  if(saved){
   size=base*saved.scale
   left=width/2-size*saved.x;top=height/2-size*saved.y
  }
  render()
 }
 function snapshot(){return {scale:size/base,x:(width/2-left)/size,y:(height/2-top)/size}}
 function zoom(n,x=width/2,y=height/2,tx=x,ty=y){
  const next=clamp(n,base,base*5)
  left=tx-(x-left)*next/size
  top=ty-(y-top)*next/size
  size=next;cancelAnimationFrame(frame);frame=requestAnimationFrame(render)
 }
 id('plus').onclick=()=>{
  if(size===base&&locations.length){
   const middle=k=>(Math.min(...locations.map(p=>p[k]))+Math.max(...locations.map(p=>p[k])))/2
   zoom(size*1.5,left+size*middle('x'),top+size*middle('y'),width/2,height/2)
  }else zoom(size*1.5)
 }
 id('minus').onclick=()=>zoom(size/1.5)
 id('origin').onclick=()=>refresh()
 new ResizeObserver(()=>{if(view.clientWidth&&view.clientHeight&&(width!==view.clientWidth||height!==view.clientHeight))refresh()}).observe(view)
 function pos(e){const r=view.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 view.onwheel=e=>{e.preventDefault();zoom(size*Math.exp(-e.deltaY*.002),...pos(e))}
 view.onpointerdown=e=>{
  if(e.target.closest('button')||pointers.size>=2)return
  view.setPointerCapture(e.pointerId);pointers.set(e.pointerId,pos(e))
 }
 view.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  const [x,y]=pointers.get(e.pointerId),[nx,ny]=pos(e)
  pointers.set(e.pointerId,[nx,ny])
  if(pointers.size===1){left+=nx-x;top+=ny-y;place();return}
  const [px,py]=[...pointers].find(([k])=>k!==e.pointerId)[1]
  zoom(size*Math.hypot(nx-px,ny-py)/Math.max(1,Math.hypot(x-px,y-py)),(x+px)/2,(y+py)/2,(nx+px)/2,(ny+py)/2)
 }
 view.onlostpointercapture=e=>pointers.delete(e.pointerId)
 return {highlight,refresh,snapshot}
}
