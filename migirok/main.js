import './back.js'
import './scroll.js'
import {enterField} from './fieldAssets.js'
import {repetition,clearSignal} from './memory.js'
import {preferences} from './preferences.js'
import {investigation} from './investigation.js'
import {uiClick,startSound,step,ambient,mute,tick,weatherAudio,incident,stopEvent} from './sound.js';
import {store,currentCase,loadCase} from './catalog.js'
import {records} from './records.js'
import {id,icon,icons,active,sheets} from './ui.js'
const $=s=>document.querySelector(s)
const selected=currentCase(location.search)
const view=id('view')
const cover=id('fieldCover')
function coverField(show){
 id('home').inert=show
 cover.classList.toggle('closed',!show)
}
const entry=await loadCase(selected)
const {episode}=entry
const {start,spots,audio}=episode
const cycle=repetition(entry)
if(episode.callLog)id('callLog').innerHTML=episode.callLog.html
document.title='미기록 · '+entry.name+' '+entry.type
$('.address').innerHTML='<span data-icon="pin"></span>'+entry.name+' <b></b> '+entry.type+' <button id="tag">#'+entry.tag+'</button>'
$('h1').textContent=entry.title
id('story').innerHTML='<span>'+entry.lead+'</span><u>사건 기록</u>'
id('home').hidden=false
for(const c of ['lobbyControls','fieldControls'])id(c).append(id('controls').content.cloneNode(true))
icons()
const settings={level:1,minutes:start.minutes,sky:start.sky,mist:9,rain:0}
const format=m=>[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':')
const levels=['자유 탐사','미지']
const hints=['발걸음과 주변 소리만 남는 자유 탐사',`장소별 단서 ${episode.events.length}개를 모으면 진실 해금`]
let cur=0,clock,listening=false,playing=false,world,flash=false,zone=-1,dirty=true

const archive=investigation(store,episode)
const prefs=preferences(id('gamePrefs'),syncSound)
const back=id('mapBack')
const fromAtlas=()=>document.referrer===location.origin+location.pathname&&history.length>1
back.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 if(fromAtlas()){
  e.preventDefault()
  history.back()
 }
}
const keys={},stick=id('stick'),look=id('look'),phone=id('phone'),setup=id('setup')
let moveX=0,moveZ=0,walkID,dragID,lastX,lastY
const v=id('visions'),found=id('found')
const journal=records({beforeRead(){release();cancelFX()},isMuted:()=>prefs.muted,getMode:()=>settings.level})
const {openBook,refreshJournal}=journal
journal.use(entry,archive)
id('story').onclick=id('tag').onclick=()=>openBook(0)
id('journal').onclick=()=>openBook(1)
const dark=()=>clock>=19||clock<6
function light(on){flash=on;id('torch').classList.toggle('on',on);id('torch').setAttribute('aria-pressed',on);dirty=true}
function syncSound(){
 mute(document.hidden||prefs.muted||!(playing||listening))
 id('listen').setAttribute('aria-pressed',listening)
}
const panels=[...document.querySelectorAll('.settings')]
function previewRoom(){return audio.previewByIndex||!world?cur:world.area()}
function refresh(changed){
 const s=settings
 clock=s.minutes/60
 s.mist=s.sky<=100?s.sky*.76:76-(s.sky-100)*.53
 s.rain=Math.max(0,s.sky-100)
 let sky=s.sky===0?'맑음':s.sky<=100?'안개':'비'
 const time=format(s.minutes)
 id('clock').textContent=time
 id('forecast').textContent=sky+' · '+levels[s.level]
 for(const el of panels){
  if(!changed||changed==='level'){
   active(el.querySelectorAll('.seg button'),s.level)
   el.querySelector('p').textContent=hints[s.level]
  }
  for(let input of el.querySelectorAll('input')){
   let k=input.dataset.key,t=k==='minutes'
   if(changed&&changed!==k)continue
   if(+input.value!==s[k])input.value=s[k]
   input.style.setProperty('--fill',s[k]/input.max*100+'%')
   input.nextElementSibling.textContent=t?time:sky+(s.sky?' '+(s.sky>100?s.rain:s.sky)+'%':'')
   input.setAttribute('aria-valuetext',input.nextElementSibling.textContent)
   const glyph=t?(dark()?'moon':'sun'):s.rain?'rain':s.sky?'cloud':'sun'
   const slot=input.previousElementSibling.firstElementChild
   if(slot.dataset.glyph!==glyph){icon(slot,glyph);slot.dataset.glyph=glyph}
  }
 }
 dirty=true
 if(playing||listening){weatherAudio(s.rain/100);ambient(playing?cycle.room(world.area()):previewRoom(),clock)}
}
function change(key,value){
 if(settings[key]===value)return
 if(key==='level')cancelFX()
 settings[key]=value
 if(playing&&key==='level'){cycle.enable(value===1);world.repeat(cycle.current);zone=-1}
 if(key==='level')refreshJournal()
 refresh(key)
}
for(const el of panels){
 el.querySelectorAll('input').forEach(input=>input.oninput=()=>change(input.dataset.key,+input.value))
 el.querySelectorAll('.seg button').forEach((b,i)=>b.onclick=()=>change('level',i))
 el.querySelector('[data-preset="time"]').onclick=()=>change('minutes',dark()?960:1320)
 el.querySelector('[data-preset="sky"]').onclick=()=>change('sky',settings.sky===0?100:settings.sky<=100?175:0)
}
const formatIndex=n=>String(n).padStart(2,'0')
function select(i){
 cur=(i+spots.length)%spots.length
 id('spot').innerHTML=`<small>미리보기　${formatIndex(cur+1)} / ${formatIndex(spots.length)}</small>${spots[cur][0]}`
 world?.reset(...spots[cur].slice(1))
 if(listening)ambient(previewRoom(),clock)
 dirty=true
}
id('prev').onclick=()=>select(cur-1)
id('next').onclick=()=>select(cur+1)
id('listen').onclick=()=>{listening=!listening;if(listening){startSound(audio.prime);prefs.set('muted',false);refresh()}syncSound()}
import {framed} from './orientation.js'
const display=framed?parent.document:document
id('full').hidden=location.hostname==='appassets.androidplatform.net'||!display.documentElement.requestFullscreen
id('full').onclick=async()=>{try{if(display.fullscreenElement)await display.exitFullscreen();else await display.documentElement.requestFullscreen()}catch{id('fullText').textContent='지원 안 됨'}}
const fullLabel=()=>{id('fullText').textContent=display.fullscreenElement?'화면 복귀':'전체 화면'}
let previewReleased=false
window.addEventListener('pageshow',e=>{
 // Forward after quitting must reopen a fresh preview, not an inactive HUD.
 if(e.persisted&&!playing&&!id('hud').hidden){location.reload();return}
 // pagehide can release a ready world before its first frame enables the button.
 if(e.persisted&&!world&&(previewReleased||!id('go').disabled)){
  previewReleased=false
  load()
 }
 fullLabel();display.addEventListener('fullscreenchange',fullLabel)
})
window.addEventListener('pagehide',e=>{
 display.removeEventListener('fullscreenchange',fullLabel)
 // Back and forward keep this page alive with its whole field. Rebuild a preview on return,
 // but leave an exploration interrupted by browser navigation exactly where it was.
 if(!e.persisted||playing||!world)return
 world.dispose();world=null;previewReleased=true
 coverField(true)
})
fullLabel()
function release(){walkID=dragID=null;moveX=moveZ=0;stick.firstChild.style.translate='';for(let k in keys)delete keys[k]}

function pause(){
 id('callLog').hidden=!(episode.callLog&&settings.level===1&&archive.found.has(episode.callLog.clue))
 release();cancelFX()
 id('place').textContent=world.label()
 phone.showModal();phone.scrollTop=0
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,summary')
 if(b&&!b.disabled&&b.id!=='torch'&&!prefs.muted)uiClick(b.id)
},true)
id('menu').onclick=pause
id('exit').onclick=()=>id('leave').showModal()
id('quit').onclick=()=>{
 id('leave').close();phone.close();playing=false
 cancelFX();release();syncSound()
 if(fromAtlas())history.back()
 else location.replace(back.href)
}
let previousSettings
id('settingsApp').onclick=()=>{
 previousSettings={...settings}
 prefs.beginEdit()
 phone.close()
 setup.returnValue=''
 setup.showModal()
}
setup.onclose=()=>{
 const apply=setup.returnValue==='apply'
 prefs.finishEdit(apply)
 if(!apply){
  const modeChanged=settings.level!==previousSettings.level
  Object.assign(settings,previousSettings)
  if(modeChanged){
   cycle.enable(settings.level===1)
   world.repeat(cycle.current)
   zone=-1
   refreshJournal()
  }
  refresh()
 }
 previousSettings=null
 if(playing)pause()
}
id('cancelSetup').onclick=()=>setup.close()
id('done').onclick=()=>setup.close('apply')
id('helpApp').onclick=id('guide').onclick=()=>id('guidebox').showModal()
id('caseApp').onclick=()=>openBook(0)
id('bookApp').onclick=()=>openBook(1)
id('truthApp').onclick=()=>openBook(2)
sheets()
async function load(){
 coverField(true)
 const b=id('go');b.disabled=true;b.textContent='불러오는 중…'
 try{
  const ready=await enterField(view,entry.id)
  world=ready;select(cur)
  // update mounts the canvas only after the initial camera has rendered.
  ready.update(0,0,0,clock,start.torch,step,settings.mist,settings.rain,cur)
  dirty=false
  await new Promise(requestAnimationFrame)
  if(world!==ready)return // A restored preview now owns this button.
  b.textContent='탐사 시작'
 }
 catch(e){world?.dispose();world=null;console.error(e);b.textContent='다시 불러오기'}
 coverField(false)
 b.disabled=false
}
id('go').onclick=()=>{
 if(!world){load();return}
 startSound(audio.prime);listening=false;playing=true;zone=-1;archive.reset();cycle.enable(settings.level===1);world.repeat(cycle.current)
 world.reset(...spots[0].slice(1));release();light(start.torch||dark())
 id('home').hidden=true;id('hud').hidden=false;refresh();syncSound()
}
id('torch').onclick=()=>{light(!flash);tick()}
stick.onpointerdown=e=>{walkID=e.pointerId;stick.setPointerCapture(walkID);stick.onpointermove(e)}
stick.onpointermove=e=>{if(walkID!==e.pointerId)return;let r=stick.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,z=e.clientY-r.y-r.height/2,a=Math.max(r.width*.35,Math.hypot(x,z));moveX=x/a;moveZ=-z/a;stick.firstChild.style.translate=moveX*r.width*.32+'px '+(-moveZ*r.width*.32)+'px'}
stick.onlostpointercapture=e=>{if(e.pointerId==walkID){moveX=moveZ=0;walkID=null;stick.firstChild.style.translate=''}}
look.onpointerdown=e=>{dragID=e.pointerId;look.setPointerCapture(dragID);lastX=e.clientX;lastY=e.clientY}
look.onpointermove=e=>{if(e.pointerId!=dragID)return;let f=2.7*prefs.sensitivity/100/Math.min(960,innerWidth);world.look((e.clientX-lastX)*f,(lastY-e.clientY)*f);lastX=e.clientX;lastY=e.clientY}
look.onlostpointercapture=()=>dragID=null

window.onkeydown=e=>{
 if($('dialog[open]')||!playing)return
 keys[e.code]=1
 if(e.repeat)return
 if(e.code==='Escape'){e.preventDefault();pause()}
 if(e.code==='KeyF')id('torch').click()
 if(e.code==='KeyT')change('minutes',dark()?960:1320)
}
window.onkeyup=e=>delete keys[e.code]
window.onblur=release
document.onvisibilitychange=()=>{release();if(document.hidden)cancelFX();syncSound();dirty=true}
window.addEventListener('resize',()=>dirty=true)
let before=0,lastPreview=-500
function frame(ms){
 requestAnimationFrame(frame)
 const dt=Math.max(0,Math.min(.11,(ms-before)/1000));before=ms
 if(!world||document.hidden||previousSettings&&!setup.open)return
 if(!playing&&!listening&&!dirty&&!raining&&!settings.rain&&(!world.animatedPreview||world.low||ms-lastPreview<100))return
 const paused=!!$('dialog[open]')
 audio.ambience?.(world,cycle,(playing||listening)&&!prefs.muted&&!paused)
 if(paused&&!setup.open)return
 rainfall(ms)
 if(dirty){const k=playing?0:Math.max(0,Math.min(1,Math.max((clock-18)/2.5,(7-clock)/2)))
 view.style.filter=k?'brightness('+(1+k*.7)+') saturate(.88)':'none'}
 if(!playing||paused){
   if(dirty||(world.animatedPreview&&!world.low&&!playing&&ms-lastPreview>=100)){
     world.update(dt,0,0,clock,playing?flash:start.torch,step,settings.mist,settings.rain,playing?-1:cur)
     lastPreview=ms;dirty=false
   }
   return
 }
 let k=x=>keys[x]||0
 world.look((k('ArrowRight')-k('ArrowLeft'))*dt*1.8,(k('ArrowUp')-k('ArrowDown'))*dt*1.4)
 world.update(dt,moveX+k('KeyD')-k('KeyA'),moveZ+k('KeyW')-k('KeyS'),clock,flash,step,settings.mist,settings.rain)
 dirty=false
 cycle.advance(world,dt,prefs.signal&&!notice)
 let encounter=archive.visit(world.position(),dt,settings.level,!notice||performance.now()-notice.start>=playMs)
 if(encounter)manifest(encounter)
 trackSense()
 let a=cycle.room(world.area());if(zone!==a){ambient(a,clock);zone=a}
}
let showTimer,endTimer,clearTimer
found.onclick=()=>openBook(archive.complete()?2:1)
function cancelFX(){
 clearSignal()
 stopSense()
 clearTimeout(showTimer);clearTimeout(endTimer);clearTimeout(clearTimer)
 v.className='';id('mark').textContent='';found.hidden=true;stopEvent();world?.distort("")
}
const drops=id('rain'),pen=drops.getContext('2d')
let lastRain=0,raining=false
function rainfall(ms){
 let strength=settings.rain/100
 if(!(episode.rainOutside?.(world)??(world.area()===0)))strength=0
 if(!strength){if(raining)pen.clearRect(0,0,drops.width,drops.height);raining=false;return}
 if(ms-lastRain<32)return
 raining=true;lastRain=ms
 const W=innerWidth,H=innerHeight
 if(drops.width!==W||drops.height!==H){drops.width=W;drops.height=H}
 pen.clearRect(0,0,W,H);pen.strokeStyle='rgba(196,219,241,'+(.16+strength*.2)+')';pen.beginPath()
 for(let i=0;i<Math.min(520,W*H*.00052)*strength+8;i++){
 let y=(i*171.39+ms*(.63+.15*(i%5)))%(H+42)-22,x=(i*293.89-y*.18)%(W+150)
 pen.moveTo(x,y);pen.lineTo(x-2-i%3,y+9+(i%4)*5)}
 pen.stroke()
}
const sense=id('sense'),arrow=sense.querySelector('span')
let notice=null
function stopSense(){notice=null;sense.hidden=true}
function watch(ev){
 incident(ev.id)
 world.distort(ev.id)
 id('mark').textContent=ev.mark
 v.className=''
 void v.offsetWidth
 v.className='active'
 clearTimeout(endTimer)
 endTimer=setTimeout(()=>v.className='',2480)
}
// The camera can move freely. Only an explicit tap after playback may restart a clue.
const playMs=2500, replayMs=10000
const label=sense.querySelector('b')
sense.onclick=()=>{
 if(!notice||sense.hidden)return
 const {dx,dy}=world.direction(notice.target)
 world.look(dx,dy)
 if(!notice.ready)return
 notice.ready=false
 notice.start=performance.now()
 sense.hidden=true
 watch(notice.ev)
}
function trackSense(){
 if(!notice)return
 const age=performance.now()-notice.start
 if(age>=playMs+replayMs)return stopSense()
 const {dx,dy,visible}=world.direction(notice.target)
 notice.ready=age>=playMs
 sense.hidden=!notice.ready&&visible
 const text=notice.ready?'다시 보기':'방향 보기'
 if(label.textContent!==text){
   label.textContent=text
   sense.setAttribute('aria-label','현상 '+text)
 }
 const symbol=visible?'↻':'↑'
 if(arrow.textContent!==symbol)arrow.textContent=symbol
 arrow.style.transform='rotate('+(visible?0:Math.atan2(dx,dy))+'rad)'
}
function manifest({ev,fresh}){
 cancelFX()
 const target=episode.targetAt?.(ev.id,world.position())??episode.targets[ev.id]
 notice={ev,target,start:performance.now(),ready:false}
 arrow.textContent='↻';arrow.style.transform=''
 watch(ev)
 refreshJournal()
 const unlocked=fresh&&archive.complete()
 showTimer=setTimeout(()=>{
   found.hidden=false
   found.innerHTML=unlocked?'<b>진실 해금</b>'+$('h1').textContent:'<b>'+(fresh?'기록 수집':'다시 감지')+'</b>'+ev.name+'　'+id('count').textContent
   found.classList.toggle('unlocked',unlocked)
   clearTimer=setTimeout(()=>found.hidden=true,unlocked?4300:2650)
 },1700)
}
select(0);refresh();syncSound();load();requestAnimationFrame(frame)

document.addEventListener('fieldpause',()=>{
 if(playing&&!$('dialog[open]'))pause()
})
