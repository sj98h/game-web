import './back.js'
import './scroll.js'
import {preferences} from './preferences.js'
import {cases,searchCases,clusters,store,countFound,loadCase} from './catalog.js'
import {icons,id,sheets} from './ui.js'
import {uiClick} from './sound.js'
import {investigation} from './investigation.js'
import {records} from './records.js'
import {chart} from './chart.js'

document.body.classList.add('office')
document.body.insertAdjacentHTML('afterbegin',`
<main id="office" aria-label="탐정의 책상">
 <div class="scene">
  <div id="dust" aria-hidden="true">
   <div class="lampDrop"></div>
   <div class="cup">
    <svg viewBox="0 0 100 90" preserveAspectRatio="none">
     <defs>
      <linearGradient id="vapour" x1="0" x2="0" y1="1" y2="0">
       <stop stop-color="#dec4ad" stop-opacity="0"/>
       <stop offset=".32" stop-color="#f2e5d5" stop-opacity=".85"/>
       <stop offset="1" stop-color="#dae3e8" stop-opacity="0"/>
      </linearGradient>
     </defs>
     <g fill="url(#vapour)">
      <path d="M49 89C35 61 71 57 39 36Q13 18 39 0Q22 18 51 34C85 54 43 67 49 89"/>
      <path d="M67 88C87 66 40 53 66 30Q84 12 62 0Q95 13 74 34C51 55 99 62 67 88"/>
      <path d="M35 88C44 65 10 65 34 38Q53 14 19 0Q67 13 42 42C17 66 52 62 35 88"/>
     </g>
    </svg>
   </div>
  </div>
  <div class="titleBlock"><img src="mark.svg" alt="미기록"><div>기록되지 않은 이야기</div></div>
  <button class="object chart" id="start"><span>탐사 시작</span></button>
  <button class="object movie" id="instructions"><span>탐사 안내</span></button>
  <button class="object files" id="folder"><span>수집첩</span></button>
  <button class="object beam" id="options"><span>환경 설정</span></button>
  <button class="object keys" id="finish"><span>종료</span></button>
 </div>
</main>
<dialog id="directory" aria-labelledby="heading">
 <div class="chartPanel">
  <div id="viewport" aria-label="가상 탐사 지도">
   <div id="land"><img decoding="async" fetchpriority="low" src="atlas.webp" alt="" draggable="false"><div id="pins"></div></div>
  </div>
  <div class="zoomTools"><button id="plus" aria-label="확대">+</button><button id="minus" aria-label="축소">−</button><button id="origin" aria-label="지도 원위치" data-icon="expand"></button></div>
 </div>
 <div class="registry">
  <div class="directoryTitle"><h2 id="heading">탐사지 선택</h2><span id="overview"></span><button class="close" data-icon="close" aria-label="책상으로"></button></div>
  <div class="filter">
   <label><span data-icon="search"></span><input id="query" type="search" autocomplete="off" placeholder="지명, 사건명, 키워드" aria-label="탐사지 검색"></label>
   <button id="region" aria-label="지역 선택" aria-haspopup="dialog" value="">전국</button>
  </div>
  <div id="caseList"></div>
  <div id="footnote"></div>
 </div>
</dialog>
<dialog class="sheet" id="regions" aria-label="지역 선택"><button class="close ring" aria-label="닫기" data-icon="close"></button><h2>지역 선택</h2><div class="sheetBody"></div></dialog>
<dialog class="sheet" id="prefs">
 <button class="close ring" aria-label="닫기" data-icon="close"></button>
 <div class="type"><i></i> SETTINGS</div><h2>환경 설정</h2>
 <div class="sheetBody"><div id="deskPrefs"></div>
 <button class="wide closeSettings">완료</button></div>
</dialog>
<dialog class="sheet" id="goodnight">
 <h2>탐사를 마칠까?</h2><div class="sheetBody"><p>수집한 기록은 이 기기에 저장돼.</p>
 <div class="actions"><button class="close">취소</button><button id="lightsOff">종료</button></div></div>
</dialog>
<button hidden id="sleep"><img src="mark.svg" alt="미기록"><span>눌러서 불 켜기</span></button>`)
const dir=id('directory'), query=id('query'), region=id('region'), list=id('caseList')
const counts=new Map()
const prefs=preferences(id('deskPrefs'))
const journal=records({isMuted:()=>prefs.muted})
function readProgress(){
 for(const c of cases)if(!counts.has(c.id))counts.set(c.id,countFound(store,c))
}
icons();sheets()
for(let i=0;i<33;i++){
 const mote=document.createElement('i')
 mote.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*16+'s;animation-duration:'+(9+Math.random()*9)+'s'
 id('dust').append(mote)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a,summary')
 if(b&&!b.disabled&&!prefs.muted)uiClick(b.id==='start'?'go':b.id)
},true)
id('instructions').onclick=()=>id('guidebox').showModal()
id('options').onclick=()=>id('prefs').showModal()
id('finish').onclick=()=>id('goodnight').showModal()
id('lightsOff').onclick=()=>{
 id('goodnight').close();id('office').hidden=true;id('sleep').hidden=false;id('sleep').focus()
 if(location.hostname==='appassets.androidplatform.net')location.assign('https://appassets.androidplatform.net/finish')
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
}
id('sleep').onclick=()=>{id('sleep').hidden=true;id('office').hidden=false;id('start').focus()}
document.querySelector('.closeSettings').onclick=()=>id('prefs').close()
const regions=id('regions')
function chooseRegion(value){
 region.value=value
 region.textContent=value||'전국'
 region.setAttribute('aria-label','지역 선택 · '+region.textContent)
 for(const option of regions.querySelectorAll('div button'))option.setAttribute('aria-pressed',String(option.value===value))
}
for(const name of new Set(['',...cases.map(c=>c.region)])){
 const opt=document.createElement('button')
 opt.value=name;opt.textContent=name||'전국'
 opt.onclick=()=>{chooseRegion(name);regions.close();update()}
 regions.querySelector('div').append(opt)
}
region.onclick=()=>{regions.showModal();regions.querySelector('[aria-pressed=true]')?.focus()}
let reading=false
const map=chart(id('viewport'),clusters,group=>{
 if(group.length===1){visit(group[0]);return}
 // A dense pocket remains accessible by name even for coincident locations.
 const subset=new Set(group)
 drawRows(filtered().filter(c=>subset.has(c)),true)
})
let selection=0
async function visit(c){
 if(!reading){saveView();location.assign('?map='+c.id);return}
 const request=++selection
 const active=()=>request===selection&&dir.open&&reading
 let entry
 try{entry=await loadCase(c)}catch{
  if(active())id('footnote').textContent='기록을 불러오지 못했어. 다시 선택해 줘.'
  return
 }
 if(!active())return
 journal.use(entry,investigation(store,entry.episode))
 journal.openBook(1)
}
function filtered(){return searchCases(query.value,region.value)}
// Reuse the current directory's rows across search terms. Do not start a
// thumbnail request until its slot is near the visible part of the list.
const rows=new Map()
const photos=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(changes=>{
 for(const {target,isIntersecting} of changes)if(isIntersecting&&target.isConnected){
  photos.unobserve(target)
  target.src=target.dataset.src
 }
},{root:list,rootMargin:'180px 0px'})
let subsetIds
function saveView(){
 const atlas={term:query.value,region:region.value,scroll:list.scrollTop,subsetIds,view:map.snapshot()}
 history.replaceState({...history.state,atlas},'')
}
function drawRows(entries,focused=false){
 selection++
 photos?.disconnect()
 const batch=document.createDocumentFragment()
 subsetIds=focused?entries.map(c=>c.id):null
 list.replaceChildren()
 list.scrollTop=0
 if(focused){
  const all=document.createElement('button')
  all.className='resetList';all.textContent='전체 검색 결과 보기';all.onclick=update
  list.append(all)
 }
 for(const c of entries){
  const found=counts.get(c.id),complete=found===c.ids.length
  if(rows.has(c.id)){
   const cached=rows.get(c.id)
   cached.classList.remove('lit')
   batch.append(cached)
   continue
  }
  const row=document.createElement(reading?'button':'a')
  row.className='caseRow'
  row.dataset.case=c.id
  if(!reading){row.href='?map='+c.id;row.onclick=saveView}
  else row.onclick=()=>visit(c)
  row.innerHTML='<b class="num">'+c.no+'</b><span class="caseText"><strong>'+c.name+' '+c.type+'</strong><span>'+c.title+' <em>#'+c.tag+'</em></span></span><span class="total '+(complete?'done':'')+'"><span data-icon="'+(complete?'check':'book')+'"></span>'+found+' / '+c.ids.length+'</span>'
  if(!reading){
   const pic=new Image()
   pic.alt='';pic.loading='lazy';pic.decoding='async'
   pic.dataset.src='thumbnails/'+c.id+'.webp'
   if(!photos)pic.src=pic.dataset.src
   pic.onerror=()=>pic.remove()
   row.prepend(pic)
  }
  row.onpointerenter=row.onfocus=()=>map.highlight(c.id)
  row.onpointerleave=row.onblur=()=>map.highlight(null)
  icons(row)
  rows.set(c.id,row)
  batch.append(row)
 }
 list.append(batch)
 if(photos)for(const pic of list.querySelectorAll('img:not([src])'))photos.observe(pic)
 if(!entries.length){
  list.innerHTML='<div class="empty">일치하는 탐사지가 없어.<button class="resetList">검색 초기화</button></div>'
  list.querySelector('button').onclick=()=>{query.value='';chooseRegion('');update()}
 }
}
function update(){
 const entries=filtered()
 drawRows(entries)
 if(!reading)map.refresh(entries)
}
query.oninput=update
function showDirectory(){
 rows.clear()
 photos?.disconnect()
 const valid=['#atlas','#records'].includes(location.hash)
 if(!valid){if(dir.open)dir.close();return}
 readProgress()
 reading=location.hash==='#records'
 dir.classList.toggle('reading',reading)
 id('heading').textContent=reading?'수집첩':'탐사지 선택'
 const found=cases.reduce((n,c)=>n+counts.get(c.id),0)
 id('overview').textContent=reading?found+' / '+cases.reduce((n,c)=>n+c.ids.length,0):cases.length+'곳'
 id('footnote').textContent=reading?'사건 기록과 수집한 단서, 숨겨진 진실을 열람할 수 있어.':'실제 장소를 바탕으로 재구성한 가상 지도입니다.'
 const saved=!reading&&history.state?.atlas
 query.value=saved?.term||''
 chooseRegion(saved?.region||'')
 if(!dir.open)dir.showModal()
 const entries=filtered()
 const savedSet=saved?.subsetIds&&new Set(saved.subsetIds)
 drawRows(savedSet?entries.filter(c=>savedSet.has(c.id)):entries,!!savedSet)
 if(!reading)map.refresh(entries,saved?.view)
 list.scrollTop=saved?.scroll||0
}
function fromDesk(hash){
 history.pushState({fromDesk:true},'',hash)
 showDirectory()
}
id('start').onclick=()=>fromDesk('#atlas')
id('folder').onclick=()=>fromDesk('#records')
dir.addEventListener('close',()=>{
 if(!dir.open&&location.hash){
  if(history.state?.fromDesk)history.back()
  else history.replaceState(null,'',location.pathname)
 }
})
window.addEventListener('hashchange',()=>{if(id('record').open)id('record').close();showDirectory()})
window.addEventListener('storage',e=>{
 if(e.key&&!cases.some(c=>c.key===e.key))return
 counts.clear()
 rows.clear()
 if(dir.open)readProgress()
})
window.addEventListener('pageshow',e=>{
 if(e.persisted){counts.clear();if(dir.open)showDirectory()}
})
showDirectory()

import {prologue} from './prologue.js'
const replay=id('replayIntro')
replay.hidden=false
replay.onclick=()=>{id('guidebox').close();prologue(prefs,true)}
if(!location.hash)prologue(prefs,false)
