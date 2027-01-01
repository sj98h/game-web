import {startSound,incident,stopEvent} from './sound.js'
import {id,active} from './ui.js'
export function records({beforeRead=()=>{},isMuted,getMode=()=>1}){
 const book=id('record')
 const body=book.querySelector('.sheetBody')
 let episode,archive
 function use(c,a){
   episode=c.episode;archive=a
   book.querySelector('h2').textContent=c.title
   book.querySelector('.type').innerHTML='<i></i> FIELD ARCHIVE / '+c.no
   const clues=id('clues')
   id('paper').innerHTML=episode.paper+'<small>'+c.note+'</small>'
   id('paper').append(clues)
   refreshJournal()
 }
function refreshJournal(){
 const n=archive.found.size,total=episode.events.length
 id('count').textContent=n+'/'+total;id('progress').textContent=n+' / '+total
 id('badge').textContent=n+'/'+total
 id('truthApp').classList.toggle('unlocked',archive.complete())
 id('saveNote').textContent=(archive.complete()?'모든 기록이 복원됐다.':getMode()===1?'각 장소에 잠시 머물면 단서가 기록돼.':'미지 모드에서만 단서를 수집할 수 있어.')+(archive.canSave()?'':' 저장 공간이 없어 새로고침하면 사라져.')
 const old=episode.events.filter(e=>archive.legacy.has(e.id)&&!archive.found.has(e.id))
 id('legacy').hidden=!old.length
 id('legacy').querySelector('div').innerHTML='<p>이전 조사에서 남긴 기록이야. 진실을 열려면 미지에서 다시 확인해 줘.</p>'+old.map(e=>'<strong>'+e.name+'</strong><p>'+e.text+'</p>').join('')
 id('items').replaceChildren()
 for(let ev of episode.events){
 const seen=archive.found.has(ev.id),a=document.createElement('article')
 a.className=seen?'seen':'missing'
 a.innerHTML='<i>'+String(episode.events.indexOf(ev)+1).padStart(2,'0')+'</i><div><strong>'+(seen?'✓ '+ev.name:ev.place+' · 미발견')+'</strong><p>'+(seen?ev.text:ev.hint)+'</p></div>'
 id('items').append(a)}
 id('reveal').disabled=!archive.complete()
 id('reveal').textContent=archive.complete()?'숨겨진 진실 열람':'남은 기록 '+(total-n)+'개'
}
function openBook(tab){
 if(!book.open)beforeRead()
 else stopEvent()
 for(let [i,s] of ['paper','collection','answer'].entries())id(s).hidden=i!==tab
 active(id('tabs').children,tab)
 if(tab===2){
 if(episode.audio.ending&&archive.complete()&&!isMuted()){
  startSound()
  incident(episode.audio.ending)
 }
 id('answer').innerHTML=archive.complete()?(typeof episode.ending==="function"?episode.ending(archive.found):episode.ending):'<h3>잠긴 기록</h3><p>남은 이상현상 '+(episode.events.length-archive.found.size)+'개를 수집하면 숨겨진 진실을 열람할 수 있어.</p><button class="wide">남은 단서 보기</button>'
 if(!archive.complete())id('answer').querySelector('button').onclick=()=>openBook(1)
 }
 if(!book.open)book.showModal()
 body.scrollTop=0
}
book.addEventListener('close',stopEvent)
id('clues').onclick=()=>openBook(1)
id('reveal').onclick=()=>openBook(2)
;[...id('tabs').children].forEach((b,i)=>b.onclick=()=>openBook(i))

return {use,refreshJournal,openBook}
}
