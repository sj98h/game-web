// Only list metadata belongs in the startup graph. Tests verify it against the individual stories.
export const cases=[
 {id:'school',no:'01',region:'인천',name:'인천 꽃뫼길',type:'폐유치원',tag:'천회',x:0.287,y:0.237,
  title:'멈춰버린 9월',lead:'“9월 일정은 천회, 단 두 글자였다.”',
  note:'실제 건물을 참고했으며 지명, 시설 유형과 사건은 허구입니다.',
  key:'migirok:flower-hill:september:field-v2',ids:['date','laugh','prayer','heel','keys','loop'],
  load:()=>import('./episode.js').then(m=>m.episode)},
 {id:'lake',no:'02',region:'경기',name:'기흥 호수',type:'폐허',tag:'야간근무',x:0.404,y:0.322,
  note:'영상 속 건물을 참고했습니다. 시설의 용도와 사건, 등장인물은 허구입니다.',
  title:'마지막 교대',lead:'“다음 사람이 올 때까지 자리를 지킬 것.”',
  key:'migirok:lake:shift:1',ids:['bell','bridge','line','hatch','boots','clock'],
  load:()=>import('./lakeStory.js').then(m=>m.lakeEpisode)},
 {id:'village',no:'03',region:'경기',name:'동두천 남산모루',type:'폐촌',tag:'피란신호',x:0.421,y:0.111,
  note:'실제 풍경을 참고한 창작 이야기입니다. 수색 기록과 등장인물, 사건은 모두 허구입니다.',
  title:'두 번 짖으면',lead:'“개가 두 번 짖으면, 거기 사람이 있다.”',
  key:'migirok:namsanmoru:search:1',ids:['rag','gate','tin','radio','spring','cellar'],
  load:()=>import('./villageStory.js').then(m=>m.villageEpisode)},
 {id:'sauna',no:'04',region:'인천',name:'인천 구월동',type:'지하사우나',tag:'동반입장',x:0.273,y:0.275,
  note:'현장 사진을 바탕으로 공간을 재구성했습니다. 날짜와 사건, 등장인물은 허구입니다.',
  title:'6월 31일',lead:'“일행분은 아까 들어가셨는데요.”',
  key:'migirok:guwol:june:1',ids:['june','shoes','receiver','scrub','barber','pump'],
  load:()=>import('./saunaStory.js').then(m=>m.saunaEpisode)},
 {id:'gokcheon',no:'05',region:'울산',name:'울산 곡천',type:'개장수 폐가',tag:'귀가',x:.741,y:.596,
  note:'영상 속 풍경을 참고해 재구성했습니다. 장소의 별칭을 사용했으며 사건과 인물은 허구입니다.',
  title:'주인을 찾습니다',lead:'“줄을 놓으세요. 얘가 집을 알아요.”',
  key:'migirok:gokcheon:home:1',ids:['tether','china','october','latch','lead','canvas'],
  load:()=>import('./gokcheonStory.js').then(m=>m.episode)}
]
const normalize=text=>text.normalize().toLowerCase().replace(/[\s#·]/g,'')
export function directory(entries){
 const byId=new Map(entries.map(c=>[c.id,c]))
 const index=entries.map(c=>normalize([c.no,c.name,c.type,c.region,c.tag,c.title].join('')))
 return {
  currentCase:query=>byId.get(new URLSearchParams(query).get('map')),
  searchCases(query,region){
   const term=normalize(query)
   return entries.filter((c,i)=>(!region||c.region===region)&&index[i].includes(term))
  }
 }
}
export const {currentCase,searchCases}=directory(cases)
export async function loadCase(c){return {...c,episode:await c.load()}}
export function countFound(storage,c){
 try{
  const ids=JSON.parse(storage.getItem(c.key)||'[]')
  if(Array.isArray(ids)){
   const found=new Set(ids)
   return c.ids.reduce((n,id)=>n+Number(found.has(id)),0)
  }
 }catch{}
 return 0
}
// Only the inserted or merged marker can overlap. At most n insertions and
// n-1 merges, each scanning at most n markers. Coordinates stay normalized.
export function clusters(list,size){
 const groups=[],limit=size>=1?(46/size)**2:0
 for(const c of list){
  const p={items:[c],x:c.x,y:c.y}
  for(;;){
   let nearest=-1,best=limit
   for(let j=0;j<groups.length;j++){
    const q=groups[j],d=(p.x-q.x)**2+(p.y-q.y)**2
    if(d<best){nearest=j;best=d}
   }
   if(nearest<0)break
   const [q]=groups.splice(nearest,1)
   const weight=q.items.length/(p.items.length+q.items.length)
   p.x+=(q.x-p.x)*weight;p.y+=(q.y-p.y)*weight
   p.items.push(...q.items)
  }
  groups.push(p)
 }
 return groups
}
export let store
try{store=globalThis.localStorage}catch{}
export function preference(key,fallback){
 try{return JSON.parse(store.getItem('migirok:pref:'+key)??JSON.stringify(fallback))}catch{return fallback}
}
export function save(key,value){
 try{store.setItem('migirok:pref:'+key,JSON.stringify(value));return true}catch{return false}
}
