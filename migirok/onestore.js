// Only the persistent landscape shell owns the SDK. Map navigation stays in its child.
export function connect(frame,fit,loadSDK){
 let paused=false,background=false,ended=false
 function sync(){
  frame.inert=paused
  const doc=frame.contentDocument
  if(!doc)return
  if(paused)doc.dispatchEvent(new Event('fieldpause'))
  doc.dispatchEvent(new CustomEvent('hostaudio',{detail:paused}))
 }
 function pause(e){
  const bg=!e?.reason||e.reason==='background'
  if(!paused||!bg)background=bg
  paused=true
  sync()
 }
 function resume(){
  if(ended||!paused)return
  paused=background=false
  sync()
 }
 function visible(){
  if(document.hidden){if(!paused)pause({reason:'background'})}
  else if(background)resume()
 }
 document.addEventListener('visibilitychange',visible)
 window.addEventListener('pageshow',visible)
 frame.addEventListener('load',sync)
 visible()
 const ready=new Promise(resolve=>frame.addEventListener('load',resolve,{once:true}))
 return loadSDK().then(async ({createSDK})=>{
  const sdk=createSDK()
  sdk.on('pause',pause)
  sdk.on('resume',resume)
  sdk.on('exit',()=>{ended=true;pause({reason:'exit'})})
  sdk.onBackPressed(()=>paused||!!window.migirokBack?.())
  const info=await sdk.initializeAsync()
  if(info?.err)throw Error(String(info.err))
  fit(info?.safeArea||{})
  await ready
  sdk.setLoadingProgress(100)
  await sdk.startGameAsync()
 }).catch(e=>console.warn('ONE store SDK unavailable',e))
}
