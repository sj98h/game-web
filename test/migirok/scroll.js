// Native panning in a quarter-turned iframe may follow the outer screen axes.
// Touch coordinates here are already in the inner document's coordinate space.
let drag,raf
const stop=()=>{cancelAnimationFrame(raf);drag=null}
function begin(e){
 stop()
 if(e.touches.length!==1||e.target.closest('input,textarea,#viewport'))return
 const box=e.target.closest('.sheetBody,#caseList,#phone,#home')
 if(!box||box.scrollHeight<=box.clientHeight+1)return
 const t=e.touches[0]
 drag={box,x:t.clientX,y:t.clientY,time:e.timeStamp,v:0,moving:false}
}
function move(e){
 if(!drag||e.touches.length!==1)return
 const d=drag,t=e.touches[0],dy=d.y-t.clientY
 if(!d.moving){
  if(Math.abs(dy)<5)return
  if(Math.abs(t.clientX-d.x)>Math.abs(dy))return stop()
  d.moving=true
 }
 if(e.cancelable)e.preventDefault()
 d.box.scrollTop+=dy
 d.v=.35*d.v+.65*dy/Math.max(8,e.timeStamp-d.time)
 d.time=e.timeStamp;d.y=t.clientY
}
function end(e){
 const d=drag;drag=null
 if(!d?.moving)return
 if(e.cancelable)e.preventDefault()
 if(e.timeStamp-d.time>90||document.documentElement.dataset.motion==='reduce')return
 let last=performance.now()
 function glide(now){
  const dt=Math.min(32,now-last);last=now
  if(!d.box.clientHeight||Math.abs(d.v)<.04)return
  const y=d.box.scrollTop
  d.box.scrollTop+=d.v*dt
  if(d.box.scrollTop===y&&dt>0)return
  d.v*=Math.exp(-dt/175)
  raf=requestAnimationFrame(glide)
 }
 raf=requestAnimationFrame(glide)
}
document.addEventListener('touchstart',begin,{capture:true,passive:true})
document.addEventListener('touchmove',move,{capture:true,passive:false})
document.addEventListener('touchend',end,{capture:true,passive:false})
for(const event of ['touchcancel','close','wheel','click','keydown'])document.addEventListener(event,stop,{capture:true,passive:true})
