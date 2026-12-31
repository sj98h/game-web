'use strict';
// Chapter 3: one special order per shift, always in the third seat.
// Contact with the fixed reflector mirrors the horizontal component.
const meets=[
 [tr('참가 신청서'),tr('근수달'),tr('회만 주세요. 밥은 저 통에!'),tr('손이 떨려서 이름을 못 쓰고 있었는데…'),tr('사장님이 대신 발도장을 찍으셨습니다.'),-71,0],
 [tr('빈 관중석'),tr('양사장'),tr('저기 오른쪽 통까지 가겠어요?'),tr('작년엔 응원 온 사람이 없었다면서요.'),tr('올해는 일곱이에요. 수건도 다 떴어요.'),91,0],
 [tr('비공개 중계'),tr('토끼자'),tr('왼쪽 끝 통으로 쏴 주세요!'),tr('근수달 씨가 카메라는 꺼 달래요.'),tr('그럼 전 오늘 응원에 두 손 다 쓸게요.'),-112,0],
 [tr('쿠션 연습'),tr('박박사'),tr('벽을 맞혀서 반대편 통으로!'),tr('반사판이 어디서 났냐고요?'),tr('폐업한 고양이 당구장에서 얻어 왔죠.'),22,-1],
 [tr('응원단장'),tr('김대리'),tr('오른쪽 판에 한 번 튕겨요!'),tr('한 사람에 한 글자씩 맡기로 했어요.'),tr('사장님은 느낌표예요. 들 수 있죠?'),-26,1],
 [tr('반차 신청서'),tr('백상무'),tr('왼쪽 판 맞고 통 안으로!'),tr('반차 사유에 ‘팅’이라고 썼더니'),tr('인사팀에서 전화가 세 번이나 왔어.'),-45,-1],
 [tr('결승선 너머'),tr('근수달'),tr('오른쪽 판으로 마지막 한 번만!'),tr('‘팅’ 다음에 야옹 소리 들렸습니다.'),tr('일곱 분 다 오셨네요. …같이 밥 먹어요.'),42,1]
];
let meetDay=0,trial=false,shot=null,practice=false;

function meetGuest(){
  const special=guests.findIndex(v=>v.name===meets[meetDay-1][1]);
  if(order===2)return special;
  const seats=regulars.filter(id=>id!==special);
  return seats[((meetDay-1)*2+order)%seats.length]
}
function newMeet(){
  trial=meetDay>0&&meetDay<=7&&order===2;shot=null;
  if(!trial){
    if(meetDay>7&&diary.podium!=null&&(guest===3||guest===4)){
      const lines=[
        [tr('대왕 한 점이요. 반은 근수달 씨 거예요.'),tr('회만 주세요. 반은 나눠 먹을 겁니다.')],
        [tr('대왕 한 점 먹고 누룽지 먹을래요.'),tr('회만 주세요. 누룽지는 이따가…')],
        [tr('한 점 크게요. 지느러미 핥고 올게요.'),tr('회만 주세요. 앞발은 제가 핥습니다.')]
      ];
      ticket.line=lines[diary.podium][guest-3]
    }
    return
  }
  const r=meets[meetDay-1];
  recipe=4;ticket={...guests[guest],title:tr('탄수화물 멀리뛰기'),line:r[2],goal:tr('다 썰고 꾹 누른 채 좌우 조준')}
}
function pathFor(x){
  const [, , , , , target,wall]=meets[meetDay-1];
  const rail=137,end=cl(x,wall===-1?-360:-rail,wall===1?360:rail);
  const flank=abs(end)>rail?Math.sign(end):0;
  const finalX=flank?2*rail*flank-end:end;
  const error=abs(target-finalX),hit=flank===wall&&error<=(meetDay<4?27:22);
  const distance=hit?round((100+meetDay*14-error*1.45)*10)/10:0;
  return {end,flank,finalX,target,wall,hit,error,distance}
}
function aimRice(){
  return pathFor(drag?(drag.X-drag.x)*2.68:0)
}
function takeShot(){
  shot=aimRice();
  arm=shot.end<0?-1:1
}
function flying(p,f){
  let x=p.end*f;
  if(abs(x)>137)x=274*Math.sign(x)-x;
  return [x,matY-15-136*f-64*f*(1-f)]
}
function riceTrack(){
  const p=shot||aimRice(),y=matY-151,launch=mode==='boom',f=launch?cl(age/.66):0;
  const x=p.target,landed=f>=1;
  if(p.wall){
    const xx=137*p.wall;
    Bits.put(Bits.rail,xx,y+55,19,148)
  }
  const hot=p.hit&&(drag||shot);
  Bits.put(Bits.bucket[hot?1:0],x,y+10,72);
  if(!landed){
    for(let i=1;i<18;i++){
      const [px,py]=flying(p,i/18);
      Keys.steps(px-4,py-4,8,8,2,ink,1);rect(px-2,py-2,4,4,p.hit?mint:white)
    }
    let [u,v]=flying(p,1);arc(u,v,10,0,1,ink,6);arc(u,v,10,0,1,p.hit?mint:gold,3)
  }
  if(launch){
    for(let i=0;i<32;i++){
      const a=i*2.4,z=cl((age-i*.004)/.61),[px,py]=flying(p,z);
      const r=7+15*sin(z*PI);
      if(z<1)draw(grainSprite,px+cos(a)*r,py+sin(a)*r,13,age*13+i)
    }
    if(landed&&p.hit){
      for(let j=0;j<9;j++)star(x+cos(j*2.4)*44,y+sin(j*2.4)*25,4+sin(age*8+j),gold)
    }
    if(landed)tag(giant?tr('실격  ·  통필렛!'):p.hit?tr('명중!  ')+p.distance.toFixed(1)+' m':tr('아깝다!'),0,matY-59,181,35,p.hit&&!giant?mint:paper,17)
  }
}
function meetHint(){
  const p=shot||aimRice();
  if(mode==='boom'&&giant)hint(tr('필렛이 통째로 남았어요'),tr('기록은 회를 다 썰어야 인정돼요'));
  else if(mode==='boom')hint(p.hit?tr('밥알 착지 성공!'):p.wall&&!p.flank?tr('반사판을 거쳐야 해요'):tr('통 밖으로 나갔어요'),p.hit?tr('접시는 아래로 서빙해 주세요'):tr('괜찮아요. 앨범에서 다시 던질 수 있어요'));
  else hint(feedbackAge>0?tr('터질 때까지 꾹 눌러요'):p.hit?tr('그대로 끝까지 꾹!'):p.wall?(p.wall<0?tr('왼쪽 반사판 맞히기'):tr('오른쪽 반사판 맞히기')):tr('빨간 통에 밥알 넣기'),tr('꾹 누른 채 좌우로 조준  ·  초록색이면 명중'))
}
function meetRecord(){
  const success=verdict.hit, value=success?shot.distance:0;
  return {success,value,score:stars,coat:coatId,suit:suitId}
}
function updateBest(rec){
  const i=meetDay-1;
  if(!diary.best[i]||diary.best[i].value<rec.value)diary.best[i]=rec
}
function closeMeet(){
  if(!trial)return;
  const rec=meetRecord();diary.games.push(rec);updateBest(rec);
}
function tryMeet(n){
  enterShift();replay=practice=true;meetDay=n;episode=14+n;chapter=8;
  order=2;stars=served=self=boom=good=neat=furCount=attempts=cutScore=0;
  row=[];particles=[];riceDrops=[];prepare()
}
function endPractice(){
  updateBest(meetRecord());saveBook();replay=practice=false;albumPage=2;
  openScene(14+meetDay,'album')
}
function cup(x,y,s){
  Bits.put(Bits.trophy,x,y,95*s);
  Bits.spark(x+21*s,y-34*s,(12+5*sin(4*t))*s)
}
function gamesPage(i){
  const m=H/2,y=m-81,[name,who,,a,b]=meets[i],record=diary.best[i];
  panel(m,544);ribbon(tr('제')+(i+15)+tr('일  ·  ')+name,m-234,288);
  c.save();c.beginPath();c.rect(-154,y-119,308,219);c.clip();
  c.drawImage(harbor,harbor.width*.28,harbor.height*.21,harbor.width*.5,harbor.height*.45,-154,y-119,308,219);
  const crowd=[6,2,5,0,3,1];
  const cast=guests.findIndex(v=>v.name===who);
  const bench=crowd.slice(0,i).filter(v=>v!==cast);
  Bits.put(Bits.arena,0,y+71,308,77);
  rect(-154,y-56,308,33,'#51314a');rect(-154,y-56,308,3,'#ffe5a1');
  for(let j=0;j<7;j++){
    const x=-132+j*44;
    if(j===6&&i===6)catAt(x,y-77,42,'joy',[record.suit,record.coat]);
    else if(bench[j]!=null)draw(faces[bench[j]][1],x,y-78+3*sin(t*5+j),44);
    else if(j===6||j===0)Bits.put(Bits.flag,x,y-77,28);
    if(i<4){
      const col=['#b44249','#3f9691','#df8e37'][(j+i)%3];
      for(let r=0;r<7;r++)rect(x-16+r*2,y-53+r*3,32-r*4,3,col);
      rect(x-16,y-53,32,2,'#ffd084');continue
    }
    rect(x-21,y-53,42,27,j%2?'#c34339':'#8d3046');
    rect(x-21,y-52,42,2,j%2?'#ff9370':'#cc5e6e');
    txt(tr('근수달파이팅!')[j],x,y-40,15,white)
  }
  draw(faces[4][record.success?1:0],-76,y+24+sin(t*4)*3,113);
  if(i===6)cup(74,y+29,1.31);
  else if(!i)Bits.put(Bits.form,73,y+32,87);
  else{
    draw(faces[cast][1],75,y+24,112);
    if(i===1)knit(-29,y+26,65,32,'#ed747c',true);
    if(i===2)Bits.put(Bits.flag,0,y+49,45);
    if(i===3)Bits.put(Bits.rail,0,y+38,12,93);
    if(i===4)Bits.put(Bits.flag,0,y+34,57);
    if(i===5)Bits.put(Bits.form,0,y+46,47)
  }
  if(record.success)for(let j=0;j<26;j++)rect((j*79)%300-150,y-118+((j*61+t*41)%214),5,8,[white,gold,mint,pink][j%4]);
  c.restore();
  txt(who,0,m+46,15,red);fit(a,0,m+75,17);fit(b,0,m+102,17);
  fit(i===6?tr('감독 의상 획득  ·  옷장에서 입어 보세요'):record.success?tr('개인 최고  ')+record.value.toFixed(1)+' m':tr('기록 없음  ·  사건 앨범에서 재도전'),0,m+141,14,wine);
  if(sceneReturn==='close')button(invited()?tr('마감 후 대화'):tr('영업 마감'),0,m+208,244,43,nextScene);
  else{
    button(tr('다시 던지기'),-76,m+208,144,43,()=>tryMeet(i+1));
    button(tr('목록으로'),76,m+208,144,43,()=>goto('album'),false,true)
  }
}
function podiumReady(){return diary.games.length===7&&seen(4)&&seen(3)}
function podium(){
  const m=H*.5,all=diary.best.filter(r=>r.success).length===7;
  ribbon(tr('둘만의 시상식'),m-276,210);
  for(let i=0;i<2;i++){
    draw(faces[4-i][talk>3?1:t%4<.15?3:0],i?84:-84,m-139+sin(2*t+i)*3,164);
    if(talk===i||talk===2+i)star(i?84:-84,m-230,8,gold)
  }
  if(talk<5)cup(0,m-54,.76);
  else if(choice===2)catAt(0,m-65,96,'lick',null,0,abs(sin(age*9)));
  else if(choice===1){
    Bits.put(Bits.pot,0,m-62,111);
    for(let j=0;j<3;j++)for(let q=0;q<9;q++)rect((j-1)*20+sin(j+t*4+q*.4)*3,m-82-q*4,4,4,'#fff8d695')
  }else for(let d of [-1,1])miniBite(d*51,m-46,70,0);
  const seq=[
    [tr('근수달'),tr('제가 관중석에 대고 외쳤거든요.'),tr('탄수화물은 멀리할수록 좋다고…')],
    [tr('고래씨'),tr('아, 그래서 아까부터 밥솥이랑'),tr('그렇게 멀찍이 떨어져 계신 거예요?')],
    [tr('근수달'),diary.hidden[4]?tr('그날 밥 한 톨 안 남긴 거 보셨죠?'):tr('실은 밥이 제일 맛있습니다.'),tr('체면이 있지, 먼저 뜰 수도 없고…')],
    [tr('고래씨'),tr('그럼 제가 먼저 먹을게요. 사장님!'),tr('저희 둘이서 한 점만 주세요.')],
    [tr('사장님의 대답'),tr('트로피를 밥솥 옆으로 슬쩍 밀어 둔다.'),''],
    [tr('근수달'),[tr('정확히 반씩… 저울도 없이요?'),tr('누룽지다! 솥까지 들고 오셨군요.'),tr('저도 일단 앞발부터 핥겠습니다.')][choice],tr('…잘 먹겠습니다.')],
    [tr('그날 밤'),all?tr('일곱 번 다 명중한 선수의 여덟 번째 기록.'):tr('근수달의 마지막 기록은 밥솥에 남았다.'),choice===1?tr('누룽지 한 솥. 고래씨와 공동 신기록.'):tr('밥솥까지의 거리 0cm. 고래씨와 공동 1위.')]
  ][talk];
  panel(m+125,280);txt(seq[0],0,m+18,17,red);fit(seq[1],0,m+58,17);fit(seq[2],0,m+94,17);
  if(talk===4)[tr('한 점을 반으로'),tr('솥을 긁는다'),tr('그루밍한다')].forEach((s,i)=>button(s,0,m+103+57*i,237,38,()=>{choice=i;talk++;age=0},false,i!==0));
  else button(talk===6?tr('앨범으로'):tr('다음'),0,m+201,213,42,()=>{
    if(talk===6){goto('album');return}
    if(++talk===6){diary.podium=choice;saveBook();bell()}
  })
}
