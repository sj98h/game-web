import {connect} from './onestore.js'
// A rotated viewport keeps dialogs, media queries, canvas and pointer coordinates in sync.
export const framed=window.frameElement?.id==='fieldViewport'
export function landscapeShell(){
 if(framed)return false
 const frame=document.createElement('iframe')
 frame.id='fieldViewport'
 frame.title='미기록'
 frame.style.cssText='position:fixed;top:0;left:0;border:0;transform-origin:0 0;display:block;background:#080d10'
 let safe={}
 function fit(insets){
  if(insets)safe=insets
  const {left=0,top=0,right=0,bottom=0}=safe
  const w=Math.max(1,innerWidth-left-right),h=Math.max(1,innerHeight-top-bottom)
  frame.style.left=left+'px'
  frame.style.top=top+'px'
  frame.style.width=Math.max(w,h)+'px'
  frame.style.height=Math.min(w,h)+'px'
  frame.style.transform=w<h?'translateX('+w+'px) rotate(90deg)':'none'
 }
 fit()
 window.addEventListener('resize',()=>fit())
 window.migirokBack=()=>frame.contentWindow.migirokBack?.()??false
 document.addEventListener('fieldpause',()=>frame.contentDocument?.dispatchEvent(new Event('fieldpause')))
 connect(frame,fit,()=>import('https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js'))
 frame.src=location.href
 document.body.replaceChildren(frame)
 return true
}
