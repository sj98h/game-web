export const id=s=>document.getElementById(s)
const paths={truth:'M2 12Q12 -3 22 12Q12 27 2 12ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15',adjust:'M3 7h3m4 0h11M3 17h11m4 0h3M6 4h4v6H6zM14 14h4v6h-4z',pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',volume:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m12-6v6h-6',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .5-1 2.2m0 3v.1',menu:'M3 5h18M3 12h18M3 19h18',close:'M5 5l14 14M5 19 19 5',head:'M3 15v-3a9 9 0 0 1 18 0v3M3 13h5v8H5q-2 0-2-2ZM21 13h-5v8h3q2 0 2-2Z',light:'M4 2h16v5l-5 5v10H9V12L4 7ZM4 7h16M12 14v2'}
export function icon(e,k){e.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+paths[k]+'"/></svg>'}

Object.assign(paths,{left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',cloud:'M6 19a5 5 0 1 1 .2-10A7 7 0 0 1 19 11a4 4 0 0 1 0 8Z',rain:'M6 15a4 4 0 1 1 .2-8A6 6 0 0 1 18 8a3.5 3.5 0 1 1 0 7M9 14l-2 5m7-5-3 8m7-4-1 3',file:'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 4h5',signal:'M2 17v-2m4 2v-5m4 5V9M14 11h7v6h-7Zm9 2v2'})
export const active=(list,i)=>Array.from(list).forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',i===j)})

Object.assign(paths,{map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',desk:'M3 9l9-7 9 7v12h-7v-8h-4v8H3Z',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',check:'M4 13l5 5L20 6'})
export function icons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon))}
export function sheets(){
 for(const d of document.querySelectorAll('dialog')){
  const body=d.querySelector('.sheetBody')
  if(body)d.addEventListener('close',()=>{if(!d.open)body.scrollTop=0})
  const close=d.querySelector('.close')
  if(close)close.onclick=()=>d.close()
  d.addEventListener('click',e=>{
   if(e.target!==d)return
   const r=d.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
  })
 }
}
