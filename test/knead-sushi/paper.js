'use strict';
// The final seven shifts each leave a single, immutable illustrated plate.
const Folio=(()=>{
 const pages=[
  [tr('빈칸'),0,tr('오늘은 초밥 한 점을 그려 볼게요.'),tr('사장님 얘기로 그림책을 만들 거예요.'),tr('근데 첫 줄부터 막혔어요.'),tr('「옛날 옛날에」를 세 번 썼다 지웠다.')],
  [tr('네 개의 귀'),5,tr('세필 붓에 쓸 털 한 올만요.'),tr('여기 귀가 네 개나 그려졌네요.'),tr('지우지 마세요. 둘이 포개져 자던 날이에요.'),tr('신입은 자면서도 오른발부터 꾹 눌렀다.')],
  [tr('비공개'),2,tr('그때처럼 한 입 드셔 볼래요?'),tr('제가 여기서 깜빡 잠든 날이에요.'),tr('누가 담요를 끌고 왔는지 이제 알겠네.'),tr('담요 끝에 작은 이빨 자국 두 개.')],
  [tr('책등'),6,tr('책을 묶게 실 한 뭉치만요.'),tr('책 묶을 실이 자꾸 당겨져서 봤더니'),tr('실 끝을 꾹 밟고 주무시더라고요.'),tr('기다리는 동안 한 장을 더 그렸다.')],
  [tr('큰 쪽'),3,tr('오늘도 딱 한 점이요. 엄마랑요.'),tr('엄마한테 큰 쪽을 드렸거든요.'),tr('집에 와서 도시락을 열어 보니…'),tr('큰 쪽이 또 내 쪽에 있었다.')],
  [tr('결승선'),4,tr('밥은 멀리! 이번엔 제가 받을게요.'),tr('그날 가장 멀리 날아간 밥알이요?'),tr('집까지 갔어요.'),tr('도시락 뚜껑 안쪽에 붙어서.')],
  [tr('여덟 번째 자리'),1,tr('스테이크 하나. 책값은 따로 받게.'),tr('일곱 권 주문했는데 여덟 권이 왔어.'),tr('한 권은 누구 건가?'),tr('사장님이 앞발로 한 권을 이쪽으로 밀었다.')]
 ];
 const tones=['#cf4436','#438778','#ae5475','#47749b'];
 const names=[tr('노을'),tr('바다'),tr('벚꽃'),tr('새벽')];
 const list=()=>diary.leaves||[];
 const ready=()=>diary.games?.length===7;

 let shift=-1,idx=0,from='',stage='',revealed=new Set(),lastPoint=null,specks=[],tone=0,stamp=null;
 const N=26,M=16;
 function begin(){
   shift=ready()&&list().length<7?list().length:-1
 }
 function seats(){
   if(replay||shift<0)return;
   const who=pages[shift][1];
   guest=order===2?who:pages[(shift+order+2)%7][1]
 }
 function orderLine(){
   if(replay||shift<0)return;
   if(order===2){
     ticket.title=tr('그림책  ·  ')+(shift+1)+tr('장');
     ticket.line=pages[shift][2];
     ticket.yes=[tr('그대로 있어요. 삼 초만요!'),tr('어라. 붓이 또 자라네요.'),tr('네, 딱 이 표정이었어요!'),tr('제본비는 방금 받았어요.'),tr('엄마가 먼저 반을 자르시네요.'),tr('이번엔 젓가락으로 받았습니다.'),tr('책에 기름 묻는 건 처음이군.')][shift];
     ticket.no=tr('잠깐! 이것도 그려 둘게요.')

   }else if(guest===0)ticket.line=shift===4?tr('고래씨 차례예요. 전 기본 한 점이요!'):tr('원고 마감 전에 기본 한 점만요.')
 }
 function commit(){
   if(shift<0||replay||shift!==list().length)return;
   diary.leaves??=[];
   diary.leaves.push({...row[2],suit:suitId,day,calculator:finishedNight(0),tape:finishedNight(4),clean:row.every(r=>r.hit)})
 }
 function phase(s){stage=s;age=0;drag=null;lastPoint=null;specks=[]}
 function open(i,source){
   if(i===6&&list().some(r=>!r.painted)&&source!=='album')i=list().findIndex(r=>!r.painted);
   idx=i;from=source;tone=diary.binding?.tone??diary.inkTone??0;stamp=null;
   goto('folio');revealed.clear();phase(list()[i].painted?'read':'paint')
 }
 function cover(source){
   const missing=list().findIndex(r=>!r.painted);
   if(missing>=0){open(missing,source);return}
   from=source;idx=6;tone=diary.binding?.tone??diary.inkTone??0;stamp=null;
   goto('folio');phase(diary.binding?'bound':'seal')
 }
 function finish(){
   if(from==='close'&&invited())openTalk('close',pending());else goto(from)
 }
 function sparks(x,y,n=9){
   for(let j=0;j<n;j++){
     let a=j*2.4,r=29+j*4;
     specks.push({x,y,a,r,at:age})
   }
 }
 function burst(){
   specks=specks.filter(s=>age-s.at<.68);
   for(const s of specks){
     let f=(age-s.at)/.68;
     star(s.x+cos(s.a)*s.r*ease(f),s.y+sin(s.a)*s.r*ease(f)+24*f*f,5*(1-f),s.r%3?gold:white)
   }
 }
 function paint(x,y){
   const a=lastPoint||[x,y],steps=min(54,1+floor(hypot(x-a[0],y-a[1])/14)),prev=revealed.size;
   for(let q=1;q<=steps;q++){
     const u=(mix(a[0],x,q/steps)+156)/12,v=(mix(a[1],y,q/steps)-H/2+183)/12;
     for(let j=max(0,floor(v)-5);j<min(M,v+5);j++)for(let i=max(0,floor(u)-5);i<min(N,u+5);i++){
       if((i+.5-u)**2+(j+.5-v)**2<22)revealed.add(j*N+i)
     }
   }
   lastPoint=[x,y];
   if(revealed.size>=N*M*.59){develop(x,y);return}
   if(floor(prev/35)<floor(revealed.size/35)){
     sfx(0,2500,.08,.065);sfx(440+revealed.size,500+revealed.size,.1,.04,'triangle');sparks(x,y,3)
   }
 }
 function develop(x=0,y=H*.5-90){
   list()[idx].painted=true;saveBook();phase('read');bell();buzz(24);sparks(x,y,18)
 }
 function sign(x,y){
   if(stage!=='seal')return;
   stamp=[cl(round(x),-102,102),cl(round(y-H*.5),-156,69)];
   diary.binding={tone,stamp};saveBook();phase('signed');
   sfx(0,610,.17,.33);sfx(168,55,.2,.25,'triangle');buzz([35,45,15]);sparks(stamp[0],H*.5+stamp[1],26)
 }
 function down(e){
   if(drag)return;
   let [x,y]=pos(e),v=y-H/2;
   wake();
   if(stage==='seal'&&abs(x)<140&&v>-207&&v<112){sign(x,y);return}
   if(stage==='paint'&&abs(x)<181&&v>-222&&v<61){
     cv.setPointerCapture(e.pointerId);drag={id:e.pointerId,x,y,X:x,Y:y};lastPoint=null;paint(x,y)
   }
   if(stage==='meal'&&age>.35&&abs(x)<182&&v>-160&&v<155){
     cv.setPointerCapture(e.pointerId);drag={id:e.pointerId,x,y,X:x,Y:y}
   }
 }
 function move(x,y){
   if(stage==='paint')paint(x,y);
   else if(stage==='meal'&&y-drag.y>69&&y-drag.y>abs(x-drag.x))serveLast()
 }
 function serveLast(){
   phase('served');sfx(0,460,.41,.09);sfx(830,900,.48,.07,'triangle',.47);

 }
 function surround(){
   const m=H/2;
   rect(-W/2,0,W,H,'#2719329f');
   for(let j=0;j<21;j++)star(((j*73)%390)-195,m-275+j*53%530,1.8+sin(3*t+j),paper)
 }
 function frame(x,y,w,h,tint){
   Keys.steps(x-4,y-4,w+8,h+12,4,ink);
   Keys.steps(x,y,w,h+4,4,'#a15e42');Keys.steps(x,y,w,h,4,tint)
 }
 function vignette(i,y,r){
   c.save();c.beginPath();c.rect(-156,y-96,312,192);c.clip();
   c.drawImage(harbor,harbor.width*.3,harbor.height*.15,harbor.width*.4,harbor.height*.45,-156,y-96,312,192);
   rect(-156,y-96,312,192,['#ffcc7545','#7835675a','#1d1c5aba','#ffb38742','#678cc740','#eba44444','#442e5854'][i]);
   for(let j=0;j<15;j++)star(j*71%310-155,y-90+j*11%108,1.8+sin(t+j),white);
   const look=[r.suit,r.coat],id=pages[i][1],u=3*sin(t*2);
   if(i===1){
     catAt(-52,y-12,133,'blink',diary.look||look,0,0,true);
     catAt(51,y-4,149,'blink',look,0,0,true);
     txt('Z',113,y-68+u,17,paper,900,3)
   }else if(i===2){
     draw(faces[2][3],-63,y+4,125);
     catAt(64,y-14,132,'bite',look,-1,0,true);
     c.save();c.translate(-34,y+31);c.rotate(-.17);knit(-94,-9,182,66,'#e56765',true);c.restore();
     for(let j=0;j<2;j++)txt('Z',-126+j*15,y-37-j*23+u,13+j*3,paper,800,3)
   }else if(i===4){
     seaMother(57,y-8,.9,true);draw(faces[id][1],-83,y+12,111);
   }else if(i===6){
     for(let j=0;j<7;j++)draw(faces[regulars[j]][1],-129+j*43,y-69+3*sin(t*4+j),46);
     catAt(0,y+5,143,'joy',look,0,0,true);
   }else{
     draw(faces[id][1],-80,y-1+u,117);
     catAt(64,y-19,137,i===3?'blink':i===5?'feral':'wink',look,-.8,0,true);
     if(i===5){
       for(let j=0;j<12;j++){
         let f=(j/12+t*.6)%1;
         draw(grainSprite,75-196*f,y+50-113*sin(f*PI),11,f*8+j)
       }
     }
   }
   rect(-156,y+51,312,45,'#aa5841');rect(-156,y+52,312,4,'#ffc77c');
   for(let j=0;j<22;j++)rect(j*47%305-153,y+61+j*17%35,24,2,'#dd8b51');
   if(i===3)knit(-145,y+57,116,25,'#cf4973',true);
   if(i===0&&r.calculator){
     c.save();c.translate(119,y+65);c.rotate(.18);c.scale(.46,.46);calculator(r.tape);c.restore()
   }
   if(i===5)cup(-101,y+46,.72);
   oval(0,y+73,66,17,ink);oval(0,y+71,63,15,white);oval(0,y+71,56,11,'#548190');oval(0,y+71,53,9,paper);
   if(!r.eaten)miniBite(0,y+59,r.giant?108:87,r.k,r);
   else draw(grainSprite,8,y+71,9,.64);
   if(r.bare)for(let j=0;j<9;j++)draw(grainSprite,j*47%120-58,y+73+sin(j*5)*9,8,j*2);
   if(i===0){
     c.save();c.translate(-90,y+67);c.rotate(-.13);rect(-40,-18,80,39,paper);
     for(let j=0;j<3;j++)rect(-29,-10+7*j,40+6*j,2,'#ba8278');
     stroke([[5,21],[41,-12]],6,ink);stroke([[5,21],[41,-12]],3,gold);c.restore()
   }
   if(i===6)Bits.put(Bits.book,113,y+62,59)
   if(stage==='paint'){
     for(let j=0;j<M;j++)for(let a=0;a<N;a++){
       let key=j*N+a;
       if(revealed.has(key))continue;
       const sx=-156+a*12,sy=y-96+j*12;
       rect(sx,sy,13,13,key%5?'#ffebc9ec':'#ffe4c4ed');
       if(key%17===0)rect(sx+3,sy+5,6,2,'#d89f7e99')
     }
     if(!revealed.size){
       let x=87*sin(t*3.7);
       stroke([[-97,y+31],[96,y-31]],4,'#d6ab76');
       pad(x,y-x*.32,4.6,'#b34f39')
     }else if(lastPoint)pad(lastPoint[0],lastPoint[1],3.3,white)
   }
   c.restore()
 }
 function pageScreen(m){
   const r=list()[idx],p=pages[idx],painting=stage==='paint';
   frame(-174,m-265,348,531,paper);
   ribbon(tr('제')+r.day+tr('일  ·  ')+p[0],m-229,265);
   rect(-159,m-186,318,198,wine);vignette(idx,m-87,r);
   for(let j=0;j<7;j++)rect(j*38-129,m+24,30,4,j<=idx?red:'#dab581');
   if(painting){
     txt(tr('김대리의 밑그림'),0,m+63,17,red);
     fit(tr('그림 위를 앞발로 쓱쓱 문질러 주세요.'),0,m+106,17);
     txt(round(cl(revealed.size/(N*M*.59))*100)+'%',0,m+146,18,wine);
     if(age>6)button(tr('함께 칠하기'),0,m+208,215,41,()=>develop(),false,true)
   }else{
     txt(guests[p[1]].name,0,m+54,15,red);
     fit(idx===0&&diary.choice===1?tr('그날 그린 초밥으로 그림책을 내려고요.'):p[3],0,m+87,17);
     fit(idx===5&&diary.podium===1?tr('누룽지 싸 들고 집에 갔더니…'):p[4],0,m+114,17);
     fit(idx===5&&diary.podium===1?tr('밥알 하나가 뚜껑 안쪽에 매달려 있었다.'):p[5],0,m+154,15,'#914e3c');
     const missing=list().findIndex(r=>!r.painted);
     if(list().length===7&&missing>=0&&(from!=='album'||idx===6))button(tr('남은 그림 칠하기'),0,m+211,247,43,()=>open(missing,from));
     else if(list().length===7&&idx<6&&!diary.binding&&from!=='album')button(tr('마지막 장으로'),0,m+211,238,43,()=>open(6,from));
     else if(idx===6)button(diary.binding?tr('그림책 펼치기'):tr('표지 만들기'),0,m+211,238,43,()=>cover(from));
     else if(from==='close')button(invited()?tr('마감 후 대화'):tr('영업 마감'),0,m+211,238,43,finish);
     else{
       button(from==='title'?tr('가게로'):tr('목록으로'),-78,m+211,142,42,finish,false,true);
       if(list()[idx+1])button(tr('다음 장'),78,m+211,142,42,()=>open(idx+1,from))
     }
   }
   burst()
 }
 function seal(x,y,s,col){
   c.save();c.translate(x,y);c.rotate(-.23);c.scale(s,s);
   for(const [r,w] of [[26,2],[22,1]])arc(0,0,r,0,1,col,w);
   pad(0,1,3.3,col);c.restore()
 }
 function jacket(x,y,w,color,mark){
   c.save();c.translate(x,y);c.scale(w/286,w/286);
   frame(-143,-170,286,340,tones[color]);rect(-132,-167,6,334,'#61233987');
   rect(-122,-167,2,334,'#ffdc9299');
   c.strokeStyle='#ffd786';c.lineWidth=2;c.strokeRect(-112,-154,241,307);
   for(let j=0;j<4;j++)star(j%2?115:-99,j<2?-140:139,6,gold);
   txt(tr('내일도'),9,-122,21,paper,900,2);
   txt(tr('영업합니다'),9,-86,32,paper,900,3);
   oval(9,16,87,74,'#ffdd93');oval(9,16,82,69,'#ffeac6');
   const r=list()[6];
   catAt(9,-1,149,'wink',[r.suit,r.coat],0,0,true);
   for(let j=0;j<7;j++)draw(faces[regulars[j]][1],-84+j*31,79,36);
   fit(tr('그림  김대리    글  단골 일동'),9,122,14,white,212);
   if(mark){oval(mark[0],mark[1]+42,25,25,'#84252ee6');seal(mark[0],mark[1]+42,.94,'#ffdc84')}
   c.restore()
 }
 function binding(m){
   const signed=stage!=='seal';
   ribbon(signed?tr('초판  ·  여덟 번째 책'):tr('마지막 한 번만 꾹'),m-284,254);
   jacket(0,m-42,286,tone,stamp||diary.binding?.stamp);
   if(!signed){
     for(let i=0;i<4;i++){
       const x=-105+70*i,y=m+181;
       link(names[i],x,y,66,58,()=>{tone=i;diary.inkTone=i;saveBook()});
       Keys.steps(x-30,y-21,60,42,3,i===tone?gold:ink);
       Keys.steps(x-26,y-17,52,34,3,tones[i]);Keys.label(names[i],x,y,15,white,47)
     }
     tag(tr('색을 고른 뒤 표지에 발도장을 꾹!'),0,m+254,314,44,paper,16)
   }else{
     if(stage==='signed'&&age<.54){
       const p=sin(PI*age/.54);
       c.save();c.translate(stamp[0],m+stamp[1]-H*.5-62*(1-p));Studio.begin();Studio.paw(0,H*.5,70,73,1,-1.95,p,.21,false);Studio.end();c.restore()
     }
     if(stage==='signed'&&age<.82){burst();return}
     if(from!=='close'){
       button(tr('닫기'),157,m-284,43,43,finish,'close')
     }
     if(diary.lastGuest){
       button(tr('첫 장부터 읽기'),0,m+176,231,43,()=>open(0,from),false,true)
     }else button(tr('도장 다시 찍기'),0,m+176,227,40,()=>{stamp=null;phase('seal')},false,true);
     button(tr('마지막 주문'),0,m+257,231,44,()=>phase('meal'))
   }
   burst()
 }
 function lastPlate(m){
   const gone=stage==='served',f=gone?ease(age/.74):drag?cl((drag.Y-drag.y)/290,0,.24):0;
   for(let j=0;j<7;j++)draw(faces[regulars[j]][1],(j-3)*51,m-230+sin(j+t*2)*4,54);
   catAt(0,m-91,227,gone&&age>.85?'blink':t%4<.2?'blink':'',null,0,0,true);
   let y=m+93+f*H*.62;
   oval(0,y+3,136,38,ink);oval(0,y,132,36,white);oval(0,y,119,29,'#468299');oval(0,y,113,25,paper);
   miniBite(0,y-22,160,diary.first?.k??0);
   if(!gone){
     handArrow(0,m+165,false);
     tag(tr('빈자리 쪽으로 접시를 내려 주세요'),0,m+(age>6?209:244),320,45,paper,16);
     if(age>6)button(tr('서빙하기'),0,m+270,191,39,serveLast)
   }else if(age>.85){
     panel(m+152,241,346);txt(tr('김대리'),0,m+67,16,red);
     fit(tr('거기요. 매일 그쪽에서 손가락으로'),0,m+107,17);
     fit(tr('사장님 앞발 움직여 주시던 분.'),0,m+137,18);
     fit(tr('오늘은 드시고 가세요.'),0,m+177,17,wine);
     if(age>1.7)button(tr('책을 받는다'),0,m+228,223,41,()=>phase('firstLine'))
   }
 }
 function firstLine(m){
   frame(-166,m-242,332,481,paper);
   rect(-143,m-202,286,2,'#daaa78');
   txt(tr('첫 장  ·  김대리'),0,m-172,15,'#914e3c');
   txt(tr('옛날 옛날에'),0,m-114,english?15:20,'#b58564');
   stroke([[-57,m-111],[55,m-119]],3,red);
   stroke([[-52,m-118],[53,m-110]],2,red);
   const q=cl(age/1.2),line=tr('오늘도, 저녁이 되면');
   txt(line.slice(0,floor(q*line.length)),0,m-66,20,ink);
   const b=tr('고양이 한 마리가 문을 엽니다.');
   txt(b.slice(0,floor(cl((age-1.2)/1.38)*b.length)),0,m-31,19,ink);
   const r=list()[0];
   catAt(0,m+44,106,age>2.48?'joy':'blink',[r.suit,r.coat],0,0,true);
   if(age>2.48){
     seal(99,m+77,.83,red);
     button(tr('책을 덮는다'),0,m+174,213,42,()=>{diary.lastGuest=true;saveBook();phase('credits')})
   }
 }
 function credits(m){
   const clean=list().every(r=>r.clean);
   const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1f1d42');g.addColorStop(.6,'#82385888');g.addColorStop(1,'#251732');
   rect(-W/2,0,W,H,g);
   for(let j=0;j<48;j++)star(j*83%404-202,m-285+((j*157+520-t*11)%520+520)%520,1.7+sin(j+t*2),'#ffe8a3');
   txt(tr('꾹꾹초밥'),0,m-254,32,paper,900,4);
   txt(list()[6].day===28?tr('스물여덟 번째 저녁'):tr('제')+list()[6].day+tr('일  ·  마지막 장'),0,m-203,17,gold);
   for(let i=0;i<7;i++){
     const x=-132+44*i;
     draw(faces[pages[i][1]][1],x,m-141+sin(t*3+i)*3,48)
   }
   catAt(0,m-39,138,'blink',[list()[6].suit,list()[6].coat],0,0,true);
   txt(tr('그림  김대리    제본  양사장'),0,m+76,16,paper);
   txt(tr('감수  사장님    앞발 대역  당신'),0,m+104,16,paper);
   txt('Drylife Studio',0,m+142,15,gold);
   if(clean)txt(tr('초판 한정  ·  오탈자 대신 털이 들어 있습니다.'),0,m+180,14,white);
   else txt(tr('초판 한정  ·  실수도 그대로 실었습니다.'),0,m+180,14,white);
   button(from==='close'?(invited()?tr('마감 후 대화'):tr('영업 마감')):from==='title'?tr('가게로'):tr('목록으로'),0,m+252,235,44,finish)
 }
 function screen(){
   const m=H/2;
   surround();
   if(stage==='paint'||stage==='read')pageScreen(m);
   else if(stage==='seal'||stage==='signed'||stage==='bound')binding(m);
   else if(stage==='credits')credits(m);else if(stage==='firstLine')firstLine(m);else lastPlate(m)
 }
 function home(){
   if(!diary.binding||!diary.lastGuest)return;
   let x=min(167,W*.4),y=H*.676;
   c.save();c.translate(x,y);c.rotate(.14);jacket(0,0,55,diary.binding.tone,diary.binding.stamp);c.restore();
   link(tr('내일도 영업합니다'),x,y,66,74,()=>cover('title'))
 }
 function album(top){
   const count=list().length;
   if(count===7)button(diary.binding?tr('내일도 영업합니다'):tr('표지 만들기'),0,top+511,269,43,()=>list()[6].painted?cover('album'):open(6,'album'));
   else txt(tr('마감 후 한 장씩  ·  ')+count+' / 7',0,top+510,15,wine)
 }
 return {pages,list,begin,seats,orderLine,commit,open,cover,screen,home,album,down,move,
   active:()=>shift>=0&&!replay,unfinished:()=>list().length===7&&!diary.lastGuest};
})();
