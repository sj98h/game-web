// Marks in paper coordinates. These are old surveys, not playable destinations.
const pins=[
 [177,68],[278,73],[390,106],[333,142],[222,140],[189,156],[180,182],
 [267,213],[408,186],[465,231],[209,269],[242,308],[340,262],[399,304],
 [464,331],[287,365],[183,406],[386,384],[492,391],[457,442],[352,466],
 [244,439],[201,494],[279,486],[161,614]
]
const threads=[[0,1,3,7,4,0],[1,2,8,3],[5,7,10,11,7,12,8,9],[9,13,12,15,11],
 [13,14,18,19,17,13],[17,20,15,16,21,15],[21,22,23,20],[22,24]]
export function survey(){
 return `<div class="survey" role="img" aria-label="전국 곳곳에 조사 핀이 꽂힌 지도">
 <svg viewBox="0 0 660 660" aria-hidden="true">
 <defs>
  <radialGradient id="lacquer" cx=".28" cy=".21" r=".74">
   <stop stop-color="#ffad70"/><stop offset=".23" stop-color="#db3720"/><stop offset=".68" stop-color="#8c0909"/><stop offset="1" stop-color="#360406"/>
  </radialGradient>
  <linearGradient id="thread"><stop stop-color="#891810"/><stop offset=".68" stop-color="#bd361e"/><stop offset="1" stop-color="#811507"/></linearGradient>
  <linearGradient id="fold"><stop stop-color="#23180d" stop-opacity="0"/><stop offset=".48" stop-color="#311705" stop-opacity=".24"/><stop offset=".53" stop-color="#fde4b3" stop-opacity=".19"/><stop offset="1" stop-color="#ffe1a9" stop-opacity="0"/></linearGradient>
  <g id="tack">
   <ellipse cx="6" cy="4" rx="11" ry="5" transform="rotate(22 6 4)" fill="#1c0802" opacity=".38"/>
   <path d="M0 1 9 5" stroke="#230c05" stroke-width="3"/>
   <path d="M0 1 -3 -6" stroke="#4c2714" stroke-width="3"/>
   <circle cx="-3" cy="-5" r="6.45" stroke="#330600" stroke-width=".9" fill="url(#lacquer)"/>
   <ellipse cx="-5.2" cy="-8" rx="1.45" ry=".95" fill="#fff4c4"/>
  </g>
  <g id="routes">${threads.map(series=>'<polyline points="'+series.map(i=>pins[i].join(',')).join(' ')+'"/>').join('')}</g>
 </defs>
 <g fill="url(#fold)"><path d="M150 0h27v660h-27z"/><path d="M314 0h28v660h-28z"/><path d="M480 0h26v660h-26z"/></g>
 <g fill="none" stroke="#681909" stroke-width="2.2" stroke-linecap="round" opacity=".83">
  <path d="M301 349c-12-14-43 5-35 24s44 11 43-10c0-11-16-18-28-14M302 354c-7-10-28-5-34 8"/>
  <path d="M434 444c4-23 46-27 45-6s-42 26-44 8c-2-15 19-24 32-17"/>
  <path d="m254 152 15 18m-1-19-17 18m109 169 17 15m0-17-18 19m-57 80 16 12m-2-16-15 18m124-197 14 13m-1-15-15 17"/>
 </g>
 <g fill="none" stroke-linejoin="round">
  <use href="#routes" transform="translate(3 4)" stroke="#271004" opacity=".48" stroke-width="2.7"/>
  <use href="#routes" stroke="#451109" stroke-width="2.3"/>
  <use href="#routes" transform="translate(-.32 -.5)" stroke="url(#thread)" stroke-width="1.65"/>
 </g>
 ${pins.map(([x,y],i)=>'<use href="#tack" transform="translate('+x+' '+y+') scale('+(i%4===0?1.2:1)+')"/>').join('')}
 </svg></div>`
}
