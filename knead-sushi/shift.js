'use strict';
const activeModes=['groom','lick','slice','sliced','knead','punch','boom','plate','finish','dress','serve','sent','gulp'];
let sleeping=false,openForBusiness=false,fadeTime=0,fadeMix=0;
function enterShift(){
  if(!openForBusiness){
    openForBusiness=true;fadeTime=0;music.volume=0;
    try{music.currentTime=0}catch{}
  }
  wake()
}
function leaveShift(){
  openForBusiness=false;music.pause();music.volume=0
}
function tryMusic(){
  if(!openForBusiness||sleeping||muted||document.hidden||mode==='pause'||!music.paused)return;
  try{music.play()?.catch(()=>{})}catch{}
}
function mixBGM(dt){
  if(!openForBusiness||music.paused||music.readyState<2)return;
  fadeTime=cl(fadeTime+dt/1.55);
  fadeMix=fadeTime*fadeTime*(3-2*fadeTime);
  music.volume=fadeMix*(mode==='boom'&&age<.57?.035:.34)
}
// A hidden tab can keep receiving frames. Freeze the same clock for gameplay,
// time-limited orders, the comic panels and the separate particle canvas.
function hideKitchen(){
  if(sleeping)return;
  retrySaves();
  sleeping=true;held='';drag=null;
  pause();music.pause();
  try{if(ac?.state==='running')ac.suspend()?.catch(()=>{})}catch{}
}
function showKitchen(){
  if(document.hidden||!sleeping)return;
  retrySaves();
  sleeping=false;last=performance.now();
  if(mode!=='pause'){resumeSound();tryMusic()}
}
document.onvisibilitychange=()=>document.hidden?hideKitchen():showKitchen();
window.addEventListener('pagehide',hideKitchen);
window.addEventListener('pageshow',showKitchen);
document.addEventListener('freeze',hideKitchen);
document.addEventListener('resume',showKitchen);

// One localStorage write commits a closed day and its story together. kkukDays
// remains a compatibility copy for older clients, never the newer save's clock.
const pendingWrites=new Map();
let saveWarning=false,retryFailed=false;
function writeSave(key,value,notify=true){
  try{
    localStorage[key]=value;
    pendingWrites.delete(key);
    if(!pendingWrites.size)saveWarning=retryFailed=false;
    return true
  }catch{
    pendingWrites.set(key,value);
    if(notify)saveWarning=true;
    return false
  }
}
function mirrorDays(days){
  try{localStorage.kkukDays=JSON.stringify(days)}catch{}
}
function saveBook(){
  if(writeSave('kkukStory',JSON.stringify({...diary,recentDays:log})))mirrorDays(log)
}
function retrySaves(manual=false){
  for(const [key,value] of pendingWrites){
    if(writeSave(key,value,manual)&&key==='kkukStory')mirrorDays(JSON.parse(value).recentDays)
  }
  if(manual)retryFailed=!!pendingWrites.size
}
function saveNotice(){
  const y=H/2;
  buttons=[];
  rect(-W/2,0,W,H,'#241124bd');
  panel(y,288);
  ribbon(retryFailed?tr('아직 저장할 수 없어요'):tr('저장하지 못했어요'),y-102,254);
  fit(tr('지금 창을 닫으면 최근 변경이 사라져요.'),0,y-46,16);
  fit(tr('저장 공간이나 브라우저 설정을 확인해 주세요.'),0,y-17,15,wine);
  button(tr('다시 저장'),0,y+36,232,41,()=>retrySaves(true));
  button(tr('저장 없이 계속'),0,y+96,232,41,()=>{saveWarning=retryFailed=false},false,true)
}

// Keep the last closed day from v11. Ignore unfinished ticket/gesture data.
function loadGame(){
  let prior,done=false;
  const combined=Array.isArray(diary.recentDays);
  if(combined){
    log=diary.recentDays;
    delete diary.recentDays
  }else{
    try{
      const old=JSON.parse(localStorage.kkukDays||'[]');
      if(Array.isArray(old))log=old
    }catch{}
  }
  day=(log[0]?.day||0)+1;
  try{muted=localStorage.kkukOff==='1'}catch{}
  try{prior=JSON.parse(localStorage.getItem('kkukSave11'))}catch{}
  function boot(backup){
    if(done)return;done=true;
    try{
      if(backup?.when> (prior?.when||0))prior=backup;
      if(!combined&&prior?.diary?.bonds?.length===7&&Array.isArray(prior.log)&&!localStorage.kkukMigrated12){
        if(prior.diary.days>=diary.days)Object.assign(diary,prior.diary);
        if((prior.log[0]?.day||0)>=(log[0]?.day||0))log=prior.log;
        day=(log[0]?.day||0)+1;
        if(prior.look&&clothes[prior.look[0]]&&coats[prior.look[1]])[suitId,coatId]=prior.look;
        muted=!!prior.muted;
        writeSave('kkukLook',JSON.stringify([suitId,coatId]));
        writeSave('kkukOff',String(+muted));
        saveBook();
        if(!pendingWrites.size)localStorage.kkukMigrated12='1'
      }
    }catch{}
    migrateStory();diary.games??=[];diary.best??=[];
    document.querySelector('#load').remove();requestAnimationFrame(loop)
  }
  try{
    if(combined||localStorage.kkukMigrated12||!window.indexedDB){boot();return}
    const q=indexedDB.open('kkukSushi');
    q.onupgradeneeded=()=>q.transaction.abort();
    q.onerror=q.onblocked=()=>boot();
    q.onsuccess=()=>{
      const db=q.result;
      if(!db.objectStoreNames.contains('saves')){db.close();boot();return}
      const r=db.transaction('saves').objectStore('saves').get('latest');
      r.onsuccess=()=>{db.close();boot(r.result)};r.onerror=()=>boot()
    };
    setTimeout(()=>boot(),1300)
  }catch{boot()}
}
