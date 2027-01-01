import {preference,save} from './catalog.js'
import {id} from './ui.js'
import {uiClick} from './sound.js'

export function preferences(host,onChange=()=>{}){
 host.append(id('preferences').content.cloneNode(true))
 const speed=id('speed')
 const system=matchMedia('(prefers-reduced-motion: reduce)')
 const choices=[...id('motionOptions').children]
 const defaults={muted:false,signal:true,sensitivity:100,motion:'system'}
 // Keep the saved noise switch separate from the effective playback policy.
 let noise=true,original
 const state={set,beginEdit,finishEdit,
  get reduced(){return state.motion==='system'?system.matches:state.motion==='reduce'},
  get signal(){return !state.reduced&&noise}
 }
 function paintMotion(){
  const reduced=state.reduced
  document.documentElement.dataset.motion=reduced?'reduce':'full'
  for(const button of choices)button.setAttribute('aria-pressed',String(button.value===state.motion))
  id('signal').disabled=reduced
  id('motionHint').textContent=state.motion==='system'
   ?(reduced?'기기 설정에 따라 움직임을 줄이고 점멸과 노이즈를 껐어.':'기기 설정에 따라 타이틀과 화면 전환 효과가 켜져 있어.')
   :reduced?'점멸과 노이즈를 끄고 화면 전환을 짧게 해.':'조명 점멸과 커피 김이 보여. 화면 노이즈는 따로 조절할 수 있어.'
 }
 function paint(){
  for(const [key,on] of [['volume',!state.muted],['signal',state.signal]]){
   const el=id(key)
   el.setAttribute('aria-checked',on)
   el.firstElementChild.textContent=on?'켜짐':'꺼짐'
  }
  speed.value=state.sensitivity
  id('speedLabel').textContent=speed.value+'%'
  speed.setAttribute('aria-valuetext',speed.value+'%')
  speed.style.setProperty('--fill',(speed.value-speed.min)/(speed.max-speed.min)*100+'%')
 }
 function set(key,value){
  if(key==='signal')noise=value
  else state[key]=value
  if(key==='motion')paintMotion()
  if(!original)id('notSaved').hidden=save(key,value)
  paint()
  if(key==='muted'){
   if(!state.muted)uiClick()
   onChange()
  }
 }
 // Noise can be temporarily suppressed by motion settings. Keep its raw value.
 function snapshot(){
  return {muted:state.muted,signal:noise,sensitivity:state.sensitivity,motion:state.motion}
 }
 function beginEdit(){original=snapshot()}
 function finishEdit(apply){
  const before=original
  original=null
  if(apply){
   let saved=true
   for(const [key,value] of Object.entries(snapshot())){
    if(value!==before[key]&&!save(key,value))saved=false
   }
   id('notSaved').hidden=saved
  }else{
   noise=before.signal
   state.muted=before.muted
   state.motion=before.motion
   state.sensitivity=before.sensitivity
   paintMotion()
   paint()
   onChange()
  }
 }
 function restore(){
  for(const [key,fallback] of Object.entries(defaults)){
   const value=preference(key,fallback)
   if(original){
    const edited=snapshot()[key]!==original[key]
    original[key]=value
    if(edited)continue
   }
   if(key==='signal')noise=value===true
   else state[key]=value
  }
  if(!choices.some(b=>b.value===state.motion))state.motion='system'
  paintMotion()
  paint()
 }
 for(const button of choices)button.onclick=()=>set('motion',button.value)
 system.addEventListener('change',()=>{if(state.motion==='system'){paintMotion();paint()}})
 id('volume').onclick=()=>set('muted',!state.muted)
 id('signal').onclick=()=>set('signal',!state.signal)
 speed.oninput=()=>set('sensitivity',Number(speed.value))
 restore()
 window.addEventListener('storage',e=>{
  if(e.key===null||Object.keys(defaults).some(k=>e.key==='migirok:pref:'+k)){
   restore()
   onChange()
  }
 })
 window.addEventListener('pageshow',e=>{if(e.persisted){restore();onChange()}})
 return state
}
