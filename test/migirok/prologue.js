import {enterField} from './fieldAssets.js'
import {survey} from './survey.js'
import {icons} from './ui.js'
import {preference,save} from './catalog.js'
import {erased,interference,clearSignal} from './memory.js'
import {officeSound,step,ambient,mute,startSound} from './sound.js'

const mask='<i class="ink" aria-label="판독 불가"></i>'
const cards={
 schedule:'<small>꽃뫼 유치원</small><h2>9월 행사 일정</h2><p>03　 생일잔치</p><p>08　 현장학습</p><p>15　 '+mask+'</p><p>22　 학부모 참관수업</p>',
 report:'<small>현장 조사부　　/　　인천</small><h2>현장 조사 보고서</h2><p>조사 구역　　 꽃뫼길</p><p>조사 인원　　 1명</p><p>특이 사항　　 없음</p><p>재조사　　　 불필요</p><em>완료</em>',
 call:'<small>오후 11:47</small><h2>동료</h2><p>자냐?</p><p>오늘 유치원에서 봤던 거 있잖아</p><p>그 단어</p><p>뭔지 알겠어</p>',
 line:'<small>통화 중</small><h2>동료</h2><div class="wave"></div>'
}
function sequence(alone){
 const morning=[
 ['desk','','나는 전국 곳곳의 폐건물을 조사한다.','desk'],
 ['desk','','폐교, 폐병원, 가끔은 이름조차 남지 않은 가정집까지.'],
 ['desk','','사진을 찍고, 특이 사항을 기록하고, 보고서를 제출한다.'],
 ['desk','','올해로 몇 년째더라.'],
 ['desk','','…꽤 오래된 것 같다.']
 ]
 return [
 ...morning,
 ...(alone?[['desk','','혼자 하는 일이라 제법 고되지만, 이제는 익숙하다.']]:[
 ['desk','동료','오늘 어디더라?','cup'],['desk','나','인천. 유치원이라던데.'],
 ['desk','동료','아, 거기.'],['desk','나','가봤어?'],['desk','동료','아니.']]),
 ['path','','사무실을 나선 지 두 시간 만에 도착했다.'],
 ...(alone?[]:[['path','동료','손전등 챙겼지? 안쪽은 낮에도 좀 어둡더라.'],
 ['path','나','안 와봤다며.'],['path','동료','…그러게?']]),
 ['walk','','현관으로 들어가 왼쪽 벽을 살펴보자.'],
 ['schedule','나','…이게 무슨 뜻이었지?','paper'],
 ...(alone?[]:[['schedule','동료','뭐가?'],['schedule','나',mask+'.','word'],
 ['schedule','동료','아, '+mask+'? 그거야 뭐…….','word'],['schedule','동료','…뭐더라?']]),
 ['schedule','','살면서 수천 번은 써 본 단어였다.'],
 ['schedule','','읽을 수 있었고, 발음도 알았다.'],
 ['schedule','','그런데 뜻을 설명하려니 아무것도 떠오르지 않았다.','static'],
 ...(alone?[['black','','그날은 집에 돌아와 일찍 잠들었다.']]:[
 ['inside','동료','뭐, 됐어. 그 현장에 특별한 건 없었어.'],
 ['inside','','우린 아직 유치원 안에 있었다.'],
 ['call','','','phone','전화 받기'],
 ['line','동료','야, 너 지금 어디야?'],['line','나','집이지. 왜?'],
 ['line','동료','지금 당장 사무실로 와 봐.'],['line','나','이 시간에?'],
 ['line','동료','우리 여기서 뭐 하는 거야?'],['line','나','…뭐?'],
 ['line','동료','우리 무슨 회사 다니냐고.'],['line','나','그야…….' ],
 ['line','동료','월급은 누가 줘? 너 여기 면접 본 거 기억나?'],
 ['line','동료','우리 처음 만난 게 언제야?'],
 ['line','동료','야. 나 이제 기억났어.','word'],
 ['line','동료','우리 거기 처음 간 게 아니야.'],
 ['line','동료','너 이번에는 그거 읽지 마.'],
 ['black','','통화가 종료되었습니다.','static']]),
 ...morning.map(row=>['empty',...row.slice(1)]),
 ['empty','','혼자 하는 일이라 제법 고되지만, 이제는 익숙하다.'],
 ...(alone?[]:[['cups','나','…왜 두 잔을 탔지?','cup','한 잔 버리기']]),
 ['report','','','paper','보고서 덮기'],
 ['empty',alone?'나':'','그 현장에 특별한 건 없었어.'],
 ['empty','','그래. 분명 그랬을 텐데.'],
 ['map','나','한 번만 더 가보자.',null,'지도 접기'],
 ['title','','',null,'책상으로']
 ]
}

export function prologue(prefs,replay){
 if(!replay&&preference('opening',false))return
 const alone=replay&&erased(),pages=sequence(alone)
 const root=document.createElement('section')
 root.id='opening'
 root.innerHTML=`<div class="still"></div><div id="arrival"></div><div class="shade"></div>
 <div class="chapter"></div><div class="shutter"></div><article></article>
 <div class="sub"><b></b><div></div></div><button class="carry"></button>
 <button class="skip">건너뛰기</button><button class="quiet"></button>
 <div class="ask" hidden><p>프롤로그를 건너뛸까?</p><button>계속 보기</button><button>건너뛰기</button></div>`
 document.body.append(root)
 const q=s=>root.querySelector(s),next=q('.carry'),ask=q('.ask'),arrival=q('#arrival')
 const office=document.getElementById('office')
 office.inert=true
 let index=0,world,loading,inside=false,ended=false,walking=false,raf,last,prior,anim=0
 const active=()=>!ended&&!document.hidden&&ask.hidden
 function sound(){last=performance.now();mute(!active()||prefs.muted||!walking)}
 function effect(key){
  if(key==='static'){if(prefs.signal)interference();return}
  if(!prefs.muted&&key)officeSound(key)
 }
 function finish(){
  ended=true;stopTimers();cancelAnimationFrame(raf);clearSignal();releaseField()
  window.removeEventListener('keydown',key,true)
  document.removeEventListener('visibilitychange',sound)
  window.migirokBack=back;mute(true);root.remove();office.inert=false
  if(!replay)save('opening',true)
  document.getElementById('start').focus({preventScroll:true})
 }
 let changing=false
 async function fadeOut(commit){
  if(ended||changing)return
  changing=true;next.disabled=true
  const layer=q('.shutter')
  const transition=layer.animate([{opacity:getComputedStyle(layer).opacity},{opacity:1}],{duration:prefs.reduced?140:350,fill:'forwards',easing:'ease-in'})
  await transition.finished.catch(()=>{})
  if(ended)return
  changing=false
  commit()
 }
 const back=window.migirokBack
 function toggle(){if(changing)return;ask.hidden=!ask.hidden;sound();if(ask.hidden)next.focus();else q('.ask button').focus()}
 window.migirokBack=()=>{toggle();return true}
 q('.skip').onclick=toggle;q('.ask button').onclick=toggle;q('.ask button:last-child').onclick=()=>{ask.hidden=true;stopTimers();fadeOut(finish)}
 const quiet=q('.quiet')
 const label=()=>quiet.textContent=prefs.muted?'소리 꺼짐':'소리 켜짐'
 quiet.onclick=()=>{prefs.set('muted',!prefs.muted);sound();label()}
 label()
 function key(e){
  if(e.code==='Escape'){e.preventDefault();e.stopPropagation();if(!e.repeat)toggle()}
 }
 window.addEventListener('keydown',key,true)
 document.addEventListener('visibilitychange',sound)
 const draw=(dt,v)=>world.update(dt,0,v,15,false,step,5,0)
 function redraw(){
  if(world&&!walking)draw(0,0)
 }
 function releaseField(){
  window.removeEventListener('resize',redraw)
  world?.dispose();world=null;loading=null
 }
 function prepare(){
  return loading??=enterField(arrival,'school').then(w=>{
   if(ended){w.dispose();return}
   world=w;w.reset(0,7.1,0);draw(0,0)
   window.addEventListener('resize',redraw)
  }).catch(e=>{console.warn(e);arrival.classList.add('fallback')})
 }
 function march(now){
  if(ended||!walking)return
  const dt=Math.min(1.5,(now-last)/1000);last=now
  if(active()){
   const {z}=world.position()
   if(z> -3.54){
    if(!inside&&z<0){inside=true;ambient(1,15)}
    let remaining=Math.min(dt*1.2,(z+3.56)/1.56)
    while(remaining>.06){world.advance(.06,0,1,step);remaining-=.06}
    draw(remaining,1)
   }
   else{
    anim+=dt
    const aim=world.direction([-1.76,1.61,-4.3])
    const k=Math.min(1,dt*5)
    world.look(aim.dx*k,aim.dy*k);draw(dt,0)
    if(anim>.94){
     walking=false;sound();next.disabled=false;next.textContent='일정표 살펴보기';next.focus()
     return
    }
   }
  }
  raf=requestAnimationFrame(march)
 }
 let printing=null,letterTimer,messageTimer
 function stopTimers(){
  clearTimeout(letterTimer);clearTimeout(messageTimer)
  printing=null
 }
 function writeLine(html,delay){
  const el=q('.sub div')
  el.innerHTML=html
  if(!html)return
  const glyphs=[]
  for(const node of [...el.childNodes]){
   if(node.nodeType===3){
    for(const ch of node.textContent){
     const span=document.createElement('span')
     span.textContent=ch;node.before(span);glyphs.push(span)
    }
    node.remove()
   }else glyphs.push(node)
  }
  for(const g of glyphs)g.style.visibility='hidden'
  let pos=0
  printing=()=>{clearTimeout(letterTimer);el.innerHTML=html;printing=null}
  function type(){
   if(!active()){letterTimer=setTimeout(type,100);return}
   const g=glyphs[pos++];g.style.visibility=''
   if(pos===glyphs.length){printing();return}
   letterTimer=setTimeout(type,/[,?!.…]/.test(g.textContent)?119:34)
  }
  letterTimer=setTimeout(type,delay)
 }
 function handset(card,chat){
  card.className='handset'
  const phone=document.getElementById('phone')
  const top=phone.querySelector('.status').cloneNode(true)
  const bar=phone.querySelector('.bar').cloneNode(true)
  const texts=[...card.querySelectorAll('p')]
  card.innerHTML='<div class="contact"><strong>23:47</strong><span>동료</span><small>'+(chat?'새 메시지':'통화 중')+'</small></div><div class="thread" aria-live="polite"></div>'
  card.prepend(top);card.append(bar)
  const chatbox=q('.thread')
  if(!chat){chatbox.innerHTML='<div class="wave"></div>';return}
  next.disabled=true;next.textContent='메시지 수신 중'
  function deliver(i){
   if(!active()){messageTimer=setTimeout(()=>deliver(i),120);return}
   if(i===texts.length){
    q('.contact small').textContent='전화가 왔습니다'
    effect('phone');next.textContent='전화 받기';next.disabled=false;next.focus({preventScroll:true})
    return
   }
   chatbox.append(texts[i]);if(!prefs.muted)officeSound('message')
   messageTimer=setTimeout(()=>deliver(i+1),[1500,2450,1700,2200][i])
  }
  messageTimer=setTimeout(()=>deliver(0),820)
 }
 function sceneChange(scene,card){
  card.className=''
  if(scene==='map')q('.shade').insertAdjacentHTML('beforebegin',survey())
  if(scene==='title')q('.survey')?.remove()
  const location=({desk:'사무실　 /　 오전 08:40',empty:'사무실　 /　 이튿날 오전 08:40',cups:'탕비실　 /　 오전 08:41',report:'사무실　 /　 조사 기록',map:'사무실　 /　 현장 조사부',call:'자택　 /　 오후 11:47',line:'자택　 /　 오후 11:47'})[scene]||(['walk','path','schedule','inside'].includes(scene)?'인천 꽃뫼길　 /　 폐유치원':'')
  const chip=q('.chapter')
  chip.hidden=!location
  chip.innerHTML='<span data-icon="pin"></span>'+location
  icons(chip)
  if(scene==='call'||scene==='line')handset(card,scene==='call')
  const fade=q('.shutter')
   fade.getAnimations().forEach(a=>a.cancel())
   fade.animate([{opacity:1},{opacity:0}],{duration:prefs.reduced?260:scene==='path'||scene==='empty'?850:430,easing:'ease-out'})
 }
 function paint(){
  stopTimers()
  const [scene,who,text,sfx,action]=pages[index]
  root.dataset.shot=scene
  q('.still').className='still '+((alone||scene==='empty'||scene==='cups')?'absent':'')
  const card=q('article')
  card.hidden=!cards[scene]
  if(prior!==scene){
   if(scene==='call'||scene==='black')releaseField()
   card.innerHTML=cards[scene]||''
   sceneChange(scene,card)
   if(scene==='title')card.outerHTML='<article><img src="mark.svg" alt="미기록"><p>기록되지 않은 이야기</p></article>'
  }
  q('.sub b').textContent=who
  writeLine(text,prior!==scene?230:0)
  q('.sub').hidden=!text
  next.textContent=action||(scene==='walk'?'현관으로 걷기':index===0?'프롤로그 시작':'계속　›')
  next.disabled=scene==='call';if(next.disabled)next.textContent='메시지 수신 중'
  if(scene==='path'&&!world){
   next.disabled=true
   prepare().then(()=>{if(ended||changing)return;next.disabled=false;if(ask.hidden)next.focus()})
  }
  if(index&&scene!=='call')effect(sfx)
  prior=scene
 }
 next.onclick=()=>{
  if(!active()||next.disabled)return
  if(printing){printing();return}
  if(walking){
   cancelAnimationFrame(raf);walking=false;anim=1;sound()
   world.reset(0,-3.56,-1.17);draw(0,0)
  }
  if(!index)effect('desk')
  if(pages[index][0]==='walk'&&world&&!anim){
   walking=true;last=performance.now();next.textContent='바로 살펴보기'
   startSound()
   ambient(0,15);sound();raf=requestAnimationFrame(march);return
  }
  if(index+1===pages.length)return fadeOut(finish)
  const advance=()=>{index++;paint()}
  if(pages[index+1][0]!==prior)return fadeOut(advance)
  advance()
 }
 root.onclick=e=>{if(active()&&!e.target.closest('button,.ask')&&!pages[index][4]&&pages[index][0]!=='walk')next.click()}
 paint();next.focus()
 // Warm the first still while the office dialogue is on screen.
 const warm=()=>{if(!ended&&!changing&&prior==='desk')prepare()}
 if(window.requestIdleCallback)window.requestIdleCallback(warm,{timeout:900})
 else setTimeout(warm,120)
}
