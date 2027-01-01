export function investigation(storage,episode){
 const {key,events}=episode
 let saved=true,legacy=new Set(),found=new Set(),seen=new Set(),pending=[],wait=0,dwell=0,last='',mode=-1
 try{const list=JSON.parse(storage.getItem(key)||'[]');if(Array.isArray(list))for(const id of list)if(events.some(e=>e.id===id))found.add(id)}catch{saved=false}
 try{const old=JSON.parse(storage.getItem(episode.legacy)||'[]');if(Array.isArray(old))for(const event of events)if(old.includes(event.id))legacy.add(event.id)}catch{}
 function reset(){seen.clear();pending=[];mode=-1}
 function collect(ev){
   const fresh=!found.has(ev.id)
   found.add(ev.id)
   if(fresh)try{storage.setItem(key,JSON.stringify([...found]))}catch{saved=false}
   return {ev,fresh}
 }
 return {found,legacy,canSave:()=>saved,complete:()=>found.size===events.length,reset,
 visit(p,dt,level,canPlay=true){
   if(level!==mode){
     mode=level;pending=[];dwell=0;last=''
     wait=.45
   }
   if(level!==1)return null
   wait-=dt
   const e=events.find(e=>!seen.has(e.id)&&e.at(p))
   if(last!==e?.id){last=e?.id;dwell=0}
   if(e&&(dwell+=dt)>.38){seen.add(e.id);pending.push(e)}
   if(!canPlay||wait>0||!pending.length)return null
   wait=3.5
   return collect(pending.shift())
 }}
}
