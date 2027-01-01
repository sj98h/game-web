import {palette} from './villagePrep.js'
self.onmessage=({data:{imgs,seed}})=>{
 const surfaces=[]
 function texture(name,w,h,draw){
  const can=new OffscreenCanvas(w,h),c=can.getContext('2d',{willReadFrequently:true})
  c.fillStyle='#f6f6f4';c.fillRect(0,0,w,h)
  draw(c,w,h)
  surfaces.push([name,can.transferToImageBitmap()])
 }
 const p=palette(imgs,texture,seed)
 for(const _ of p.jobs){/* Paint off the UI thread. */}
 self.postMessage({surfaces,seed:p.end()},surfaces.map(([,img])=>img))
}
