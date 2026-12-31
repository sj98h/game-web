'use strict';
const clothes=[tr('조리복'),tr('벚꽃'),tr('선원복'),tr('개구리'),tr('배달부'),tr('감독')],coats=[tr('삼색'),tr('치즈'),tr('고등어'),tr('턱시도'),tr('우유'),tr('밤하늘')];
let suitId=0,coatId=0,savedLook=[0,0],changedAt=-5;
try{
 const [s,f]=JSON.parse(localStorage.kkukLook||'[0,0]');
 if(Number.isInteger(s)&&clothes[s])suitId=s;
 if(Number.isInteger(f)&&coats[f])coatId=f;
}catch{}
const closetNotes=[
 [tr('첫 월급으로 맞춘 옷이에요.'),tr('벚꽃은 털보다 치우기 쉬워요.'),tr('배는 안 타요. 멀미하거든요.'),tr('가게에 있는 와사비를 다 털어서 만들었어요.'),tr('배달 가는 길에 한 점은 꼭 사라져요.'),tr('작전은 하나예요. 멀리 보내기!')],
 [tr('세 가지 맛은 아니에요.'),tr('가끔 손님이 추가해 달래요.'),tr('등 푸른 고양이도 있답니다.'),tr('오늘은 멋 좀 내봤어요.'),tr('우유에 귀만 살짝 찍었어요.'),tr('이마에 별 하나, 잠은 낮에 자요.')]
];
let category=0,closetTip='',rack=null;
function openCloset(){category=0;closetTip=closetNotes[0][suitId];savedLook=[suitId,coatId];changedAt=-5;goto('closet')}
function leaveCloset(save){if(rack){rack.remove();rack=null}
 if(save)writeSave('kkukLook',JSON.stringify([suitId,coatId]));
 else [suitId,coatId]=savedLook;
 goto('title')
}
function wardrobe(){
 const scale=cl(H/890,.77,.98);
 rect(-W/2,0,W,H,'#54233522');
 const y=headerY+8;
 tag(tr('사장님 옷장'),0,y,188,45,paper,21);
 button(tr('닫기'),149,y,46,46,()=>leaveCloset(false),'close');
 let bounce=sin(PI*cl((t-changedAt)*3.2));
 c.save();c.translate(0,H*.303-6*bounce);c.scale(scale,scale);c.translate(0,-H*.472);
 Studio.setTable(true);c.restore();
 for(let i=0;i<6;i++){
  let x=(i%2?1:-1)*(125+18*sin(i*4)),Y=H*.20+54*(i>>1);
  star(x,Y-5*bounce,4+sin(2*t+i)*2+4*bounce,white)
 }
 const top=round(H*.445),bottom=H-16,bh=bottom-top;
 panel(top+bh/2,bh,356);
 for(let a of [0,1]){
   const X=a?79:-79,active=category===a;
   link(a?tr('털 염색'):tr('의상'),X,top+30,151,45,()=>{category=a;closetTip=closetNotes[a][a?coatId:suitId];rack.scrollTop=0;rack.dataset.tab=''});
   Keys.steps(X-75,top+11,150,39,4,active?wine:'#eac18d');Keys.label(a?tr('털 염색'):tr('의상'),X,top+31,17,active?white:wine);
   if(active)pad(X-52,top+30,1.56,gold)
 }
 const list=category?coats:clothes,start=top+61,view=bottom-119-start;
 const pitch=cl(round(view/2),84,105),height=Math.ceil(list.length/4)*pitch;
 if(!rack){
   rack=document.createElement('div');rack.id='rack';rack.setAttribute('aria-label',tr('옷장 목록'));
   document.body.appendChild(rack)
 }
 Object.assign(rack.style,{left:innerWidth/2-159*S+'px',width:318*S+'px',height:view*S+'px',top:off+start*S+'px'});
 const signature=[category,list.length,pitch,S].join('/');
 if(rack.dataset.tab!==signature){
   rack.dataset.tab=signature;rack.replaceChildren(...list.map((label,i)=>{
     const b=document.createElement('button');b.setAttribute('aria-label',label);
     Object.assign(b.style,{left:((i%4)*78+4)*S+'px',width:76*S+'px',height:pitch*S+'px',top:floor(i/4)*pitch*S+'px'});
     b.onclick=()=>{
       if(!category&&i===5&&diary.games.length<7){closetTip=tr('탄수화물 멀리뛰기 7일 완주 후 열려요.');pop();return}
       if(category)coatId=i;else suitId=i;
       closetTip=closetNotes[category][i];changedAt=t;pop()
     };
     return b
   }))
 }
 c.save();c.beginPath();c.rect(-163,start,326,view);c.clip();
 const scroll=rack.scrollTop/S;
 list.forEach((name,i)=>{
   const x=(i%4-1.5)*78,y=start+pitch*(floor(i/4)+.5)-scroll,h=pitch-10;
   if(y+h/2<start||y-h/2>start+view)return;
   let chosen=(category?coatId:suitId)===i,locked=!category&&i===5&&diary.games.length<7;
   Keys.steps(x-36,y-h/2+2,72,h,3,chosen?'#90392c':'#bd8662');
   Keys.steps(x-36,y-h/2-2,72,h+1,3,chosen?'#d9482f':'#d8a574');
   Keys.steps(x-33,y-h/2+1,66,h-6,3,chosen?'#ffdb8b':'#fff8e0');
   if(locked)c.globalAlpha=.5;
   if(category)Studio.swatch(x,y-12,i,min(60,h-21));else Bits.cloth(x,y-10,min(61,h-20),i);
   c.globalAlpha=1;
   if(chosen){Keys.steps(x+17,y-h/2-3,20,18,3,'#d9482f',1);Keys.symbol('check',x+27,y-h/2+6,2,white)}
   Keys.label(name,x,y+h/2-13,14,locked?'#805451':chosen?'#8f2d24':wine,62);
   if(locked){Keys.steps(x+13,y-h/2,20,19,2,wine);rect(x+19,y-h/2+3,8,8,gold);rect(x+21,y-h/2+5,4,5,wine);rect(x+17,y-h/2+8,12,8,gold);rect(x+22,y-h/2+10,2,4,wine)}
 });
 if(height>view){box(158,start,4,view,2,'#d8ac84');box(158,start+scroll*view/height,4,view*view/height,2,wine)}
 c.restore();
 rect(-150,bottom-112,300,1,'#cd9464');
 fit(closetTip,0,bottom-89,15,wine,316);
 button(tr('입고 나가기'),0,bottom-44,222,42,()=>leaveCloset(true))
}
