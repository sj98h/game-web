'use strict';
// A shift commits once, after all three customers. Legacy days don't skip episodes.
const diary={days:0,bonds:Array(7).fill(0),photos:[],choice:-1};
try{let old=JSON.parse(localStorage.kkukStory||'null');if(old?.bonds?.length===7)Object.assign(diary,old)}catch{}
let episode=1,recipe=0,ticket,duel=false,replay=false,aim=0,slide=0,profile=0,page=0,sceneReturn='close',talk=0,choice=-1;
function hearts(i){return min(5,Math.floor(diary.bonds[i]/2))}
function newTicket(){
  guest=meetDay>0&&meetDay<=7?meetGuest():regulars[(((episode>7&&chapter<=7?chapter:episode)-1)*3+order)%7];yarnNeed=yarnGot=0;dusted=secretHere=false;
  Folio.seats();
  duel=episode===7&&order===2;
  recipe=guest;slide=aim=0;
  let line,yes,no;
  if(episode===3&&guest===0){
    recipe=diary.first?.hit?4:0;
    line=recipe?tr('그림은 다 그렸어요. 오늘은 회만!'):diary.first?.eaten?tr('오늘은 제가 좀 먹어도 될까요?'):diary.first?.bare?tr('그날 날아간 밥도 같이 주세요.'):tr('이번엔 평범한 한 점만요.');
    yes=recipe?tr('오늘은 회가 더 당기더라고요.'):tr('이게 그렇게 먹고 싶었어요.');
    no=diary.first?.hit?tr('첫날처럼 해 주셔도 됐는데…'):tr('오늘 것도 그려 둬야겠네요.')
  }
  if(episode===4&&guest===5){
    recipe=3;line=tr('신입 몫까지 대왕 한 점이요.');yes=tr('두 분이 딱 반씩 나눠 드세요.');no=tr('일단 두 분한테 보여 드릴게요.')
  }
  if(episode===5&&guest===2)line=tr('오늘도 한입만 찍을게요!');
  if(episode===6&&guest===5){
    line=tr('신입 명찰에 붙일 털 한 올만요.');
    yes=tr('이제야 누가 누군지 알겠네요.');no=tr('그냥 이름을 물어볼 걸 그랬군요.')
  }
  if(duel)line=tr('두 분이 한 점 나눠 드세요!');
  ticket={...guests[guest],goal:guests[recipe].goal,line:line||guests[guest].line,yes,no};
  winterOrder();newMeet();
  if(guest===0&&!trial&&!yarnNeed&&recipe===0){
    if(finishedNight(3)){
      ticket.title=finishedNight(4)||episode>=22?tr('삽화가'):tr('첫 삽화 작업 중');
      if(finishedNight(4))ticket.line=[tr('기본 한 점이요. 탁자는 밀지 마세요.'),tr('오늘도 창가에 기본 한 점만요.'),tr('그림처럼 예쁘게, 털은 빼고요.')][episode%3];
      else ticket.line=tr('기본 한 점이요. 오늘은 제가 낼게요.')
    }else if(episode>=22)ticket.title=tr('그림책 작업 중')
  }
  Folio.orderLine();
  if(duel)ticket.goal=tr('한 점을 두 사장님 사이로 올리기');
}
function rememberShift(){
  const before=hearts(0);
  winterClose();closeMeet();Folio.commit();
  const likes=row.find(r=>r.guest===4&&!r.eaten&&!r.bare&&!r.giant);
  if(likes)diary.rice=true;
  for(const r of row)diary.bonds[r.guest]=min(10,diary.bonds[r.guest]+1+Number(r.hit));
  if(episode===1)diary.first={...row[0],coat:coatId};
  if(episode===2){diary.look=[suitId,coatId];diary.sample=row[0].hit}
  if(episode===6)diary.sixLook=[suitId,coatId];
  if(episode===7){diary.finalLook=[suitId,coatId];diary.finalType=k;recordPhoto()}
  if(before<3&&hearts(0)>=3)diary.invite=true;
  diary.days=episode;
  saveBook()
}
function recordPhoto(){
  let id=aim===0?0:1;
  if(!diary.photos.includes(id))diary.photos.push(id);
  diary.last=id;if(aim)diary.side=aim
}
function invited(){return pending()>=0}
function afterClose(){
  if(episode<=7)openScene(episode,'close');
  else if(chapter<=7)openScene(7+chapter,'close');
  else if(trial)openScene(meetDay+14,'close');
  else if(Folio.active())Folio.open(Folio.list().length-1,'close');
  else if(invited())openTalk('close',pending());
  else goto('close')
}
function openScene(n,from){page=n;photoPick=diary.last||0;sceneReturn=from;goto('scene')}
function openTalk(from,id=0){visitor=id;sceneReturn=from;talk=0;choice=-1;goto('talk')}
function nextScene(){if(sceneReturn==='close'&&invited())openTalk('close',pending());else goto(sceneReturn)}
function replayLast(){
  enterShift();practice=false;meetDay=0;replay=true;episode=7;chapter=0;order=2;stars=0;row=[];particles=[];riceDrops=[];prepare();k=diary.finalType||0;
}
function replayEnd(){recordPhoto();saveBook();replay=false;openScene(7,'book')}
function aimAt(){
  if(!drag)return 0;
  let x=drag.X-drag.x,up=drag.y-drag.Y;
  return abs(x)<=max(16,up*.29)?0:Math.sign(x)
}
function pushFish(){
  if(!drag||strokesDone.length)return 0;
  let x=drag.X-drag.x,y=drag.Y-drag.y;
  return abs(x)>abs(y)*1.8?cl(x/100,-1,1):0
}
function fishCue(){
  const p=pushFish(),y=matY;
  const cycle=age/.93,v=cycle%1,d=p?Math.sign(p):floor(cycle)%2?1:-1;
  c.save();c.translate(0,y);c.scale(d,1);
  c.globalAlpha=p?1:cl((1-v)*6)*cl(v*7+.3);
  const x=p?abs(p)*99-24:mix(-72,61,ease(v*.96));
  stroke([[-80,0],[114,0]],10,wine);stroke([[-80,0],[114,0]],4,white);
  for(let n of [103,124]){
    const pts=[[n-13,-15],[n+2,0],[n-13,15]];
    stroke(pts,11,wine);stroke(pts,5,p?mint:white)
  }
  for(const [r,f] of [[19,ink],[16,white],[13,'#e66643']])oval(x,0,r,r,f);
  pad(x,0,1.75,white);c.restore();
  hint(tr('필렛 통째로 밀기'),tr('도마 끝까지 가로로 쭉!   ·   ')+Math.ceil(cutLimit-age)+tr('초'));
  box(-132,tipY+25,264*(1-age/cutLimit),4,2,gold)
}

// Models use the central raster area. Translate the output to position a cast member.
function catAt(x,y,w,mood,look,glance=0,tongue=0,body=false){
  const a=suitId,b=coatId;
  if(look)[suitId,coatId]=look;
  c.save();c.translate(x,y);Studio.portrait(0,0,w,mood,glance,tongue,body);c.restore();
  suitId=a;coatId=b
}
function twins(){
  const eating=mode==='gulp',target=eating?aim:aimAt(),up=drag&&drag.y-drag.Y>=64;
  for(let d of [-1,1]){
    let gets=!target||target===d;
    let mood=eating?(gets?(age<.46?'bite':'joy'):'lick'):drag&&gets&&up?'bite':t%4>3.84?'blink':'';
    let y=catY+(eating?(gets?20*sin(PI*cl(age/.52)):ease(age/.75)*H*.134):0);
    let x=d*(93-(eating&&gets?23*sin(PI*cl(age/.57)):0));
    catAt(x,y,174,mood,d===1?diary.look:replay?diary.finalLook:null,cl(-d*.8+(drag?(drag.X-drag.x)/160:0),-1,1),!gets&&eating?abs(sin(age*10)):0,true);
    if(!eating)tag(d===1?tr('신입'):tr('원조'),x,catY+83,57,24,d===1?gold:paper,13)
  }
}
function duoHint(){
  if(mode==='gulp'){
    if(age<.56&&!aim){
      for(let d of [-1,1])miniBite(d*ease(age/.4)*75,catY+93-ease(age/.45)*49,47*(1-ease((age-.32)/.24)),k)
    }
    hint(aim?tr('한입에 꿀꺽!'):tr('반씩 나눠 먹었어요!'),aim?tr('남은 한 분은 접시 담당'):tr('씹는 소리도 두 배'));return
  }
  const y=matY+6,active=drag&&drag.y-drag.Y>=64,hit=active&&!aimAt();
  for(let d of [-1,1])stroke([[0,y],[d*44,y-152]],3,hit?mint:'#fff8d28c');
  if(drag){
    const x=cl(drag.X-drag.x,-155,155),dy=cl(drag.Y-drag.y,-190,45);
    stroke([[0,y],[x,y+dy]],9,ink);stroke([[0,y],[x,y+dy]],4,hit?mint:gold);oval(x,y+dy,7,7,white)
  }else handArrow(0,y-103);
  hint(hit?tr('지금 놓으면 반반!'):active?tr('한쪽이 독식합니다!'):tr('두 입 사이로 조준'),feedbackAge>0?feedback:tr('위로 밀고 방향을 맞춘 뒤 손을 떼세요'))
}
function miniBite(x,y,w,type,food){
  if(w<1)return;
  c.save();c.translate(x,y-H*.5);Studio.begin();Studio.sample(type,w,food);Studio.end();c.restore()
}
const visits=[
  ['','','',''],
  [tr('첫 영업'),tr('김대리'),tr('영수증 한 장만 주실래요?'),tr('뒷면에 오늘 먹은 걸 그려 두려고요.')],
  [tr('샘플 채취'),tr('박박사'),tr('이 한 올이면 충분합니다.'),tr('내일부턴 혼자 일하실 필요 없어요.')],
  [tr('발밑의 인기척'),tr('김대리'),tr('사장님, 꼬리가 원래 두 개였나요?'),tr('…저 오늘은 좀 일찍 자야겠어요.')],
  [tr('배양 일지'),tr('박박사'),tr('어젯밤에 배양기 문을 열고 나왔어요.'),tr('오늘은 따뜻하다고 도로 들어갔고요.')],
  [tr('먹방 재생 중'),tr('토끼자'),tr('영상 속에 귀가 네 개예요.'),tr('재생 속도 반으로 줄여도 네 개인데요.')],
  [tr('마감 기념사진'),tr('박박사'),tr('왼쪽 분이 원조고 오른쪽 분이…'),tr('어? 잠깐만요. 자리 바꾸지 마세요.')],
  [tr('신입 첫 출근'),tr('토끼자'),tr('반씩 나눠 드시는 건 좋은데요.'),tr('왜 두 분 다 제 접시까지 핥으세요?')]
];
const bios=[
 [tr('퇴근길엔 늘 창가 자리.'),tr('엑셀에 색을 칠하는 직장인.'),tr('막차까지 딱 한 접시만큼 남았다.'),tr('수첩 귀퉁이에 그림이 가득하다.'),tr('단골 메모  ·  다음엔 색연필 챙기기')],
 [tr('회식 장소를 정하는 사람.'),tr('스테이크에 진심이다.'),tr('집게를 잡으면 절대 놓지 않는다.'),tr('늘 식은 고기만 먹었다.'),tr('여기서는 첫 점부터 자기 몫이다.')],
 [tr('사장님 팬클럽 1호.'),tr('시식 장면만 따로 모은다.'),tr('카메라에 사장님 사진이 999장.'),tr('가장 오래된 사진은 개업 전이다.'),tr('첫 사진 뒷면에 이 가게 주소가 있다.')],
 [tr('다이어트 중.'),tr('모든 식사는 한 점으로 기록한다.'),tr('어제는 수박 한 통을 한 점으로 쳤다.'),tr('저울은 가방 깊숙이 숨겨 두었다.'),tr('가끔은 둘이서 한 점을 나누고 싶다.')],
 [tr('체지방 3%의 단골.'),tr('밥알이 멀리 날아갈수록 좋아한다.'),tr('전기밥솥 멜로디를 따라 부른다.'),tr('대회 전날엔 쌀밥 꿈을 꾼다.'),tr('최애 음식은 누룽지. 비밀이다.')],
 [tr('유전자 연구소 소속.'),tr('젓가락 대신 핀셋을 쓴다.'),tr('털 한 올로 인력난을 해결할 계획.'),tr('실험실에 모래 화장실이 두 개다.'),tr('다음 논문은 꾹꾹이 발전 효율에 관한 것.')],
 [tr('항구 건너 뜨개방 주인.'),tr('실 한 뭉치에 한 코씩 뜬다.'),tr('목도리가 이미 가게보다 길다.'),tr('치수를 잴 때 배를 빌렸다.'),tr('받는 이의 목둘레는 아직도 자란다.')]
];
function panel(y,h,w=352){
  Keys.steps(-w/2-4,y-h/2-4,w+8,h+14,5,ink,3);
  Keys.steps(-w/2,y-h/2,w,h+6,5,'#bd7044',3);
  Keys.steps(-w/2,y-h/2,w,h,5,paper,3)
}
function link(label,x,y,w,h,fn){
  buttons.push({label,x,y,w,h,fn});
  return held===label
}
function fit(s,x,y,n,color=ink,width=302){
  c.font='800 '+n+'px sans-serif';
  txt(s,x,y,min(n,n*width/max(1,c.measureText(s).width)),color)
}
function ribbon(s,y,w=185){
  Keys.steps(-w/2-2,y-19,w+4,42,4,ink);
  Keys.steps(-w/2,y-18,w,36,4,'#974138');
  fit(s,0,y,17,white,w-16)
}
function bond(i,x,y){
  const n=hearts(i);
  for(let j=0;j<5;j++){
    let a=x+(j-2)*20;
    ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,u)=>{
      for(let v=0;v<7;v++)if(+row[v])rect(a-7+v*2,y-6+u*2,2,2,j<n||j===n&&diary.bonds[i]%2&&v<4?'#d94940':'#d6b099')
    })
  }
}
function bioLine(id,j){
  if(id===0&&finishedNight(3)){
    const artist=finishedNight(4);
    return [tr('여전히 창가 자리를 좋아한다.'),artist?tr('삽화 두 장으로 첫 원고료를 받았다.'):tr('첫 삽화에 쓸 연필을 깎고 있다.'),tr('퇴사한 뒤에도 별명은 김대리.'),diary.leaves?.length?tr('사장님을 주인공으로 그림책을 그렸다.'):tr('맨 처음 그린 건 분홍색 발바닥.'),artist?tr('새 계산기는 탁자에 단단히 붙였다.'):tr('원고료를 받으면 계산기부터 살 생각이다.')][j]
  }
  return bios[id][j]
}
function storyScreen(){
  const m=H*.5;
  rect(-W/2,0,W,H,'#291536a6');
  if(mode==='talk')return conversation();
  if(mode==='scene')return postcard();
  panel(m,566);const top=m-283;
  const back=mode==='book'?'title':'book';
  button(tr('닫기'),135,top+38,48,48,()=>goto(back),'close');
  if(mode==='book'){
    ribbon(tr('단골수첩'),top+37,156);
    fit(tr('주문 성공은 하트 하나  ·  방문만 해도 반 칸'),0,top+80,14,wine,322);
    regulars.forEach((id,i)=>{
      let y=top+120+i*53,n=hearts(id),known=diary.bonds[id]>0;
      let selected=link(known?guests[id].name:tr('손님 ')+(i+1),0,y,308,51,()=>{profile=id;goto('profile')});
      if(selected)box(-156,y-25,312,50,7,'#ffd18b');
      rect(-150,y+25,300,1,'#deb783');
      if(known)draw(faces[id][n>=3?1:0],-125,y,47);else pad(-125,y,2.5,'#d3ac83');
      Keys.label(known?guests[id].name:'???',-60,y,16,ink,71);
      bond(id,52,y);
      if(available(id)&&!seen(id))star(116,y,8,red);
      stroke([[133,y-5],[138,y],[133,y+5]],3,wine)
    });
    button(tr('사건 앨범  ')+(min(7,diary.days)+diary.winter+diary.games.length+Folio.list().length)+'/28',0,top+508,252,44,()=>{albumPage=podiumReady()&&diary.podium==null?2:Folio.list().length?3:diary.games.length?2:diary.winter?1:0;goto('album')});
    if(podiumReady()&&diary.podium==null)star(117,top+487,9,red)
  }else if(mode==='profile'){
    const n=hearts(profile),person=guests[profile];
    ribbon(tr('단골 기록'),top+36,152);
    draw(faces[profile][n>=3?1:0],0,top+133+sin(t*3)*3,117);
    txt(diary.bonds[profile]?person.name:tr('아직 낯선 손님'),0,top+207,24);
    bond(profile,0,top+240);
    for(let j=0;j<5;j++){
      let y=top+282+j*39;
      rect(-143,y-20,286,1,'#e3bc89');
      fit(j<n?bioLine(profile,j):tr('하트 ')+(j+1)+tr('개에 공개'),0,y,16,j<n?wine:'#956c5a')
    }
    if(n)fit(diary.hidden[profile]?tr('발견  ·  ')+secrets[profile][0]:tr('단서  ·  ')+secrets[profile][1],0,top+463,14,diary.hidden[profile]?red:wine);
    if(available(profile))button((seen(profile)?tr('다시  '):'')+sideNames[profile],0,top+514,278,42,()=>openTalk('profile',profile));
    else txt(n<3?tr('하트 셋에 마감 후 대화가 열려요'):tr('7일차 마감 뒤에 열려요'),0,top+511,15,wine)
  }else{
    ribbon(tr('사건 앨범'),top+37,160);
    for(let a of [0,1,2,3]){
      let x=(a-1.5)*80;link(tr('이야기 ')+(a+1),x,top+83,78,42,()=>albumPage=a);
      box(x-38,top+66,76,34,7,a===albumPage?wine:'#efc485');
      Keys.label([tr('신입 사원'),tr('겨울 준비'),tr('운동회'),tr('그림책')][a],x,top+83,15,a===albumPage?white:wine,70)
    }
    (albumPage===3?Folio.pages:albumPage===2?meets:albumPage?winter:visits.slice(1)).forEach(([name],i)=>{
      let y=top+125+i*52,active=(albumPage===3?Folio.list().length:albumPage===2?diary.games.length:albumPage?diary.winter:diary.days)>i;
      if(active&&link(name,0,y,300,50,()=>albumPage===3?Folio.open(i,'album'):openScene(i+1+7*albumPage,'album')))box(-151,y-23,302,46,5,gold);
      rect(-144,y+25,288,1,'#deba8f');
      txt(String(albumPage===3&&active?Folio.list()[i].day:i+1+7*albumPage).padStart(2,'0'),-117,y,16,active?red:wine);
      Keys.label(active?name:tr('아직 열리지 않은 날'),0,y,16,active?ink:'#987562',179);
      if(active&&albumPage===3&&!Folio.list()[i].painted)star(118,y,8,red);else if(active&&albumPage===2)txt(diary.best[i].success?diary.best[i].value+'m':tr('재도전'),118,y,12,red);else if(active)Keys.symbol('paw',118,y,2,'#c95740')
    });
    if(albumPage===3)Folio.album(top);
    else if(albumPage===2){
      const count=diary.best.filter(z=>z.success).length;
      if(podiumReady()){
        button(tr('둘만의 시상식'),0,top+510,238,43,()=>openTalk('album',8));
        if(diary.podium==null)star(110,top+489,9,gold)
      }
      else txt(diary.games.length===7?tr('단서  ·  근수달과 고래씨의 사연을 들어 보세요'):tr('명중 ')+count+tr(' / 7   ·   기록을 눌러 다시 던지기'),0,top+510,14,wine)
    }
    else if(albumPage&&diary.winter===7)button(diary.wear?tr('목도리 벗기'):tr('목도리 두르기'),0,top+510,247,41,()=>{diary.wear=!diary.wear;saveBook()});
    else if(!albumPage&&diary.days>=7)button(tr('마지막 주문 다시'),0,top+510,246,43,replayLast);
    else txt(tr('영업을 마칠 때마다 한 장씩 모여요.'),0,top+510,15,wine)
  }
}
let photoPick=0;
function postcard(){
  if(page>14)return gamesPage(page-15);
  if(page>7)return winterPage(page-8);
  const m=H*.5, y=m-78, n=page;
  let [title,who,a,b]=visits[n];
  let id=[0,0,5,0,5,2,5,2][n];
  if(n===1&&!diary.first.hit){a=diary.first.eaten?tr('제 저녁을 아주 맛있게 드시네요.'):tr('영수증 한 장만 주실래요?');b=diary.first.eaten?tr('…그 표정 좀 그려 둬야겠어요.'):tr('뒷면에 원래 시킨 걸 그려 드릴게요.')}
  if(n===2&&!diary.sample){a=tr('샘플은 제가 직접 채취할게요.');b=tr('잠시만요. 테이프 좀 뜯고요.')}
  if(n===4&&!diary.sample){a=tr('어제 보신 꼬리요? 제 실험 맞아요.');b=tr('테이프 한 칸에 22가닥이나 붙더군요.')}
  if(n===7&&photoPick){a=tr('한 분이 다 드셨네요.');b=tr('다른 한 분은 접시만 핥고 계시고요.')}
  panel(m,526);
  ribbon(tr('제')+n+tr('일  ·  ')+title,m-223,254);
  // A snapshot of the port with the figures drawn at game resolution.
  c.save();c.beginPath();c.rect(-154,y-112,308,223);c.clip();
  c.drawImage(harbor,harbor.width*.44,harbor.height*.19,harbor.width*.54,harbor.height*.48,-154,y-112,308,223);
  rect(-154,y+67,308,45,'#b6603f');rect(-154,y+67,308,5,'#ffcc88');
  if(n===3){
    for(let d of [-1,1]){
      let coat=coatId;
      if(d===1)coatId=diary.look[1];
      c.save();c.translate(-115*d,y-H*.5+17+9*sin(t*2+d));c.scale(d,1);Studio.tails();c.restore();coatId=coat
    }
    txt('?',0,y-57,42,white,800,5)
  }else if(n>=6){
    for(let d of [-1,1]){
      let miss=n===7&&photoPick&&diary.side!==d;
      catAt(75*d,y-8,142,miss?'lick':n===6?'':'joy',d===1?diary.look:n===6?diary.sixLook:diary.finalLook,-d*.5,miss?.75:0,true);
      tag(d===1?tr('신입'):tr('원조'),d*86,y+80,60,24,d===1?gold:paper,13)
    }
    if(n===7)miniBite(0,y+78,78,diary.finalType);
  }else{
    draw(faces[id][n===1&&!diary.first.hit?2:1],-65,y+5,148);
    if(n===1){
      oval(76,y+50,69,19,ink);oval(76,y+46,67,18,paper);
      if(!diary.first.eaten)miniBite(76,y+27,diary.first.giant?130:87,diary.first.k,diary.first);
      tag(diary.first.eaten?tr('사장님 시식'):diary.first.bare?tr('밥알 실종'):diary.first.giant?tr('대왕 한 점'):diary.first.hit?tr('정상 초밥'):tr('특제 고명'),76,y-58,124,28,paper,14)
    }else if(n===2){
      catAt(80,y+4,112,'wink',diary.look);
      tag(coats[diary.look[1]]+' · '+clothes[diary.look[0]],76,y+80,132,27,gold,13);
      stroke([[0,y-12],[7,y-23],[5,y-36],[15,y-43]],3,white)
    }else if(n===4){
      Bits.put(Bits.tank,78,y,111);
      for(let j=0;j<10;j++){
        let x=42+(j*13)%71,dy=y+53-((j*35+t*28)%105);
        rect(x-3,dy-3,6,6,'#c5ffdb');rect(x-1,dy-1,4,4,'#5daaa4')
      }
      catAt(78,y+sin(t*2)*6,83,'blink',diary.look);
    }else{
      Bits.put(Bits.camera,76,y,118);
      catAt(80,y-39,74,'joy',diary.look);catAt(76,y+14,82,'bite');
      if(t%1<.65)rect(37,y-63,4,4,white)
    }
  }
  c.restore();
  rect(-36,y-118,72,15,'#f1c067cc');
  txt(who,0,m+61,16,red);
  fit(a,0,m+94,18);fit(b,0,m+122,17);
  if(n===7){
    for(let i=0;i<2;i++){
      const x=i?73:-73,ok=diary.photos.includes(i);
      if(ok)link(i?tr('독식 사진'):tr('반반 사진'),x,m+160,138,40,()=>photoPick=i);
      box(x-64,m+146,128,30,8,photoPick===i?wine:'#f0cd99');
      Keys.label(ok?(i?tr('독식 사진'):tr('반반 사진')):tr('미발견'),x,m+161,15,photoPick===i?white:ink)
    }
  }else if(sceneReturn==='close'&&invited())txt(guests[pending()].name+tr(' · 아직 자리에 남아 있어요.'),0,m+166,14,wine);
  button(sceneReturn==='close'?(invited()?tr('마감 후 대화'):tr('영업 마감')):tr('목록으로'),0,m+211,226,41,nextScene)
}
function conversation(){
  if(visitor===8)return podium();
  const y=H*.5;
  rect(-W/2,0,W,H,'#32244a56');
  const sc=sideScripts[visitor];
  ribbon(guests[visitor].name+'  ·  '+sideNames[visitor],y-274,248);
  const groom=talk===4&&choice===2;
  draw(faces[visitor][talk===4||talk===5?1:talk===2?2:t%3.6<.14?3:0],-67,y-127+sin(t*3)*3,193);
  catAt(93,y-97,146,groom?'lick':talk===4?'joy':'',null,-.8,groom?abs(sin(age*12)):0,true);
  if(talk===4&&choice===1)miniBite(0,y-25,105,0);
  panel(y+125,280);
  let lines=[
    [tr('사장님은 좋겠어요.'),tr('하고 싶은 일을 하면서 사시잖아요.')],
    [tr('저는 어릴 때 화가가 되고 싶었거든요.'),tr('매일 그림 그리다 막차를 놓쳤어요.')],
    [tr('근데 어쩌다 보니까…'),tr('엑셀에 색칠하고 있네요.')],
    [tr('김대리가 빈 접시를 바라본다.'),''],
    [[tr('…옆에 있어 주시는 거예요?'),tr('막차 오기 전에 한 장만 그릴게요.')],[tr('아, 잠깐! 드시지 말고요.'),tr('이거 한 번 그려 봐도 돼요?')],[age<1.65?'……':tr('저도 그렇게 살고 싶네요.'),age<1.65?'':tr('일단 내일 연차부터 써야겠다.')]][choice],
    [tr('김대리가 분홍색 펜을 빌려 갔다.'),tr('냅킨 귀퉁이에 작은 발바닥이 생겼다.')]
  ][talk];
  if(visitor)lines=talk===4?sc[3][choice]:sc[talk===5?4:talk];
  if(visitor&&talk===3)lines=[tr('사장님을 물끄러미 바라본다.'),''];
  txt(talk===3?tr('사장님의 대답'):talk===5?tr('단골수첩에 기록했어요'):guests[visitor].name,0,y+17,16,red);
  fit(lines[0],0,y+60,18);fit(lines[1],0,y+94,18);
  if(talk===3){
    [tr('옆에 앉는다'),tr('초밥을 건넨다'),tr('그루밍한다')].forEach((s,i)=>button(s,0,y+104+i*57,235,38,()=>{choice=i;talk++;age=0},false,i!==2))
  }else if(!groom||age>2.65){
    if(talk===5){bond(visitor,0,y+142);c.save();c.translate(5,y-52);c.rotate(-.2);rect(-24,-19,48,40,white);pad(0,0,2.6,wine);c.restore()}
    button(talk===5?tr('돌아가기'):tr('다음'),0,y+200,196,42,()=>{
      if(talk===5){goto(sceneReturn);return}
      if(++talk===5&&!seen(visitor)){
        if(!visitor){diary.choice=choice;diary.invite=false}
        diary.answers[visitor]=choice;
        diary.bonds[visitor]=min(10,diary.bonds[visitor]+2);saveBook();bell()
      }
      age=0
    })
  }
}

function firstReceipt(){
  if(episode!==3||guest!==0||mode!=='groom'||!diary.first)return;
  c.save();c.translate(128,matY+6);c.rotate(.12);
  rect(-43,-42,86,95,ink);rect(-40,-39,80,89,white);rect(-36,-35,72,57,'#dba165');
  oval(0,2,32,12,navy);oval(0,0,31,12,paper);
  if(!diary.first.eaten)miniBite(0,-2,53,diary.first.k,diary.first);
  txt(tr('첫 주문'),0,35,13,wine);c.restore()
}
