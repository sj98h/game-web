'use strict';
let chapter=0,visitor=0,yarnNeed=0,yarnGot=0,dusted=false,secretHere=false,albumPage=0;
function migrateStory(){
  diary.winter??=0;diary.threads??=[];diary.hidden??={};diary.answers??={};
  if(diary.choice>=0)diary.answers[0]=diary.choice;
  if(diary.rice)diary.hidden[4]=true
}
const sideNames=[tr('오늘도 막차'),tr('첫 점'),tr('녹화 종료'),tr('두 번째 접시'),tr('치팅 데이'),tr('이름표'),tr('한 코 남은 밤')];
const seen=id=>Number.isInteger(diary.answers[id]);
const available=id=>hearts(id)>=3&&(id!==5||diary.days>=7);
function pending(){
  return [0,6,3,4,2,5,1].find(i=>available(i)&&!seen(i))??-1
}
const secrets=[
  [tr('저녁 친구'),tr('창가에서 같이 한입?')],
  [tr('스테이크 위 털 한 올'),tr('고기는 실처럼 가는 결이 좋다')],
  [tr('헤어볼 먹방'),tr('카메라는 털 뭉치를 따라간다')],
  [tr('바삭한 모래 한 점'),tr('도마 아래까지가 한 접시')],
  [tr('밥 한 톨도 안 남겼다'),tr('탄수화물을 정말 싫어할까?')],
  [tr('배양용 솜뭉치'),tr('샘플을 통째로 주면?')],
  [tr('단발 실뜨기'),tr('뭉치기 전에 한 가닥만')]
];
function secretTest(eaten){
  if(replay||diary.hidden[guest])return false;
  return [eaten&&!giant&&!bare,!eaten&&giant&&bare&&fur,eaten&&hairball,!eaten&&dusted&&!bare&&!yarnNeed,
    !eaten&&!bare&&!giant,!eaten&&hairball,!eaten&&fur&&!yarnNeed][guest]
}
const sideScripts=[null,
 [
 [tr('회식 땐 늘 내가 고기를 굽거든요.'),tr('이상하게 집게가 내 앞에만 있어요.')],
 [tr('한 점씩 돌리고 내 차례가 오면'),tr('꼭 누가 건배를 하재요.')],
 [tr('그렇게 식은 고기만 먹다가 여기 왔더니'),tr('첫 점부터 내 앞으로 오더라고요.')],
 [[tr('사장님도 아직 못 드셨죠?'),tr('오늘 첫 점은 내가 드릴게요.')],[tr('이거 내 몫이에요?'),tr('따뜻할 때 얼른 먹어야지.')],[tr('그루밍 끝나면 드실 거죠?'),tr('그럼 딱 한 점만 남겨 둘게요.')]],
 [tr('다음 회식 사진이 수첩에 붙었다.'),tr('백상무는 집게 대신 젓가락을 들고 있다.')]
 ],
 [
 [tr('이 사진 좀 보세요. 개업하기 전이에요.'),tr('여기 빈 상자에서 주무시던 거 기억나요?')],
 [tr('막차를 놓쳐서 저도 거기서 잤어요.'),tr('혼자 첫차를 기다리기엔 좀 무서워서요.')],
 [tr('그날 밤 영상은 한 번도 안 올렸어요.'),tr('우리 둘 다 코를 너무 골아서.')],
 [[tr('또 옆에 와 주시게요?'),tr('오늘은 막차 안 놓쳤는데.')],[tr('제 몫이에요? 잠시만요.'),tr('오늘은 카메라부터 끌게요.')],[tr('그때도 딱 이 소리였어요.'),tr('들으니까… 또 잠 온다.')]],
 [tr('토끼자가 휴대폰에 새 폴더를 만들었다.'),tr('밤새 코 고는 영상 한 편. 「둘만 보기」.')]
 ],
 [
 [tr('한 점만 달라는 데는 이유가 있어요.'),tr('어릴 땐 엄마랑 반씩 나눠 먹었거든요.')],
 [tr('엄마가 항상 큰 쪽을 줬어요.'),tr('몰래 바꿔 놔도 귀신같이 알아채요.')],
 [tr('언제부턴가 그냥 한 점 다 먹게 됐어요.'),tr('엄마가 멀리서 일을 하셔서요.')],
 [[tr('오늘은 반씩 먹을까요?'),tr('그쪽이 큰 쪽인데… 뭐, 괜찮아요.')],[tr('제 거 옆에 한 점 더 놓으셨네요.'),tr('이건 엄마 퇴근하면 드릴래요.')],[tr('그러고 보니 엄마도 식사 전에'),tr('바닷물을 한 바가지씩 뿜으세요.')]],
 [tr('고래씨의 식사 일지에 한 줄이 늘었다.'),tr('“다음엔 엄마랑 같이 올 것.”')]
 ],
 [
 [tr('사장님, 문 잠깐만 잠가 주십쇼.'),tr('오늘 훈련은 다 끝났습니다.')],
 [tr('현미밥도 닭가슴살도 다 좋아합니다.'),tr('근데 딱 한 번만…')],
 [tr('솥 바닥에 눌어붙은 그거 있잖습니까.'),tr('박박 긁어 먹어도 됩니까?')],
 [[tr('같이 긁어 주시는 겁니까?'),tr('선수보다 전완근이 좋으십니다.')],[tr('이 뜨끈한 탄수화물…'),tr('내일 등 운동 두 배로 갑니다.')],[tr('그 앞발로 솥을 긁으시려고요?'),tr('…저도 장갑 벗겠습니다.')]],
 [tr('다음 날 돌솥이 도착했다.'),tr('뚜껑엔 “근수달 전용”이라고 쓰여 있다.')]
 ],
 [
 [tr('신입이 자꾸 이름표를 물어뜯어요.'),tr('똑같이 ‘사장님’이라고 써 줬는데.')],
 [tr('가만 보니 꾹꾹이도 다르네요.'),tr('원조는 왼발부터, 신입은 오른발부터.')],
 [tr('혹시 제가 하나를 더 만든 게 아니라…'),tr('한 명을 처음 만난 걸까요?')],
 [[tr('옆에 앉아서 다시 보라고요?'),tr('…정말 귀 끝이 다르네요.')],[tr('두 분이 좋아하는 생선부터'),tr('따로 적어 놔야겠어요.')],[tr('그러고 보니 그쪽은 세 번 핥고'),tr('저쪽은 네 번씩 핥아요.')]],
 [tr('연구 일지 첫 장에 줄이 그어졌다.'),tr('‘복제 성공일’ 옆에 ‘생일’이라고 썼다.')]
 ],
 [
 [tr('뜨개질은 끝내는 게 제일 어려워요.'),tr('마지막 실은 결국 잘라야 하거든요.')],
 [tr('떠나는 배마다 목도리를 하나씩 떠 줬죠.'),tr('몇 달씩 안 들어오는 배도 있어요.')],
 [tr('그래도 저기 멀리 색 하나 보이면요.'),tr('누구 배인지 금방 알아봐요.')],
 [[tr('여기서 같이 기다려 줄래요?'),tr('저 빨간 줄, 우리 집 배 같거든요.')],[tr('한 점만 남겨 둘까요?'),tr('돌아온 사람은 배부터 고프니까.')],[tr('아이고, 또 한 올 주게요?'),tr('그럼 딱 한 코만 더 뜰까.')]],
 [tr('사장님이 문고리에 빨간 실을 감아 놨다.'),tr('양사장이 눈을 가늘게 뜨고 웃었다.')]
 ]
];
const winter=[
 [tr('수상한 치수'),tr('고래씨'),tr('엄마 목둘레를 재러 갔어요.'),tr('줄자가 모자라서 배로 한 바퀴 돌았죠.'),3,2,tr('우리 엄마 목도리, 두 코만요.')],
 [tr('일곱 매듭'),tr('양사장'),tr('저 혼자 뜨다간 여름이 오겠어요.'),tr('다들 실 좀 모아 줘요. 제가 이을게요.'),6,3,tr('오늘은 세 코만 보태 줘요.')],
 [tr('냅킨 위의 지도'),tr('김대리'),tr('어제 저기 섬 하나 그려 놨거든요.'),tr('오늘 보니까 두 칸이나 움직였어요.'),0,1,tr('저도 목도리에 한 코 보탤게요.')],
 [tr('섬의 체온'),tr('박박사'),tr('그 섬에 청진기를 대 봤습니다.'),tr('“고래 엄만데요. 그거 좀 차갑네요.”'),5,4,tr('제 몫은 길게, 네 코로 하죠.')],
 [tr('등대 불빛'),tr('양사장'),tr('등대가 비추지 못하는 데가 있대요.'),tr('거기서 고래씨 엄마가 뱃길을 알려 줘요.'),6,2,tr('바닷바람 막게 두 코 보태 줘요.')],
 [tr('퇴근 시간'),tr('고래씨'),tr('저기, 마지막 배가 들어와요.'),tr('저 배만 오면 우리 엄마도 퇴근이에요!'),3,3,tr('엄마 퇴근 선물이에요. 세 코만!')],
 [tr('한 바퀴 반'),tr('양사장'),tr('한 바퀴 반 감고도 실이 좀 남았어요.'),tr('사장님, 잠깐 턱 좀 들어 봐요.'),6,4,tr('마지막 네 코, 부탁해요.')]
];
function winterOrder(){
  if(episode<=7||chapter<1||chapter>7)return;
  const [,,,,id,len,line]=winter[chapter-1];
  if(id!==guest){
    if(guest===0&&seen(0))ticket.line=[tr('창가에 기본 한 점 부탁해요.'),tr('기본 초밥 한 점만요. 그려 보려고요.'),tr('털은 빼고 평범하게 주세요!')][diary.answers[0]];
    if(guest===1&&seen(1))ticket.line=[tr('스테이크, 둘이 나눠 먹을까요?'),tr('스테이크 한 점, 식기 전에 줘요.'),tr('스테이크 하나. 한 점 남겨 줄게요.')][diary.answers[1]];
    return
  }
  yarnNeed=len;recipe=5;
  Object.assign(ticket,{title:tr('겨울 준비  ·  ')+len+tr('코'),line,goal:tr('칼질과 꾹꾹이 후 실 ')+len+tr('코 뽑기')})
}
function winterClose(){
  for(const r of row)if(r.secretHere&&!diary.hidden[r.guest]){
    diary.hidden[r.guest]=true;diary.bonds[r.guest]=min(10,diary.bonds[r.guest]+1)
  }
  if(episode<8||chapter>7)return;
  const r=row.find(o=>o.yarnNeed);
  diary.threads.push({color:r?.coat??coatId,len:r?.yarnGot||0,hit:!!r?.hit});
  diary.winter=chapter;
  if(chapter===7){
    diary.scarf=coatId;diary.wear=true;
    diary.perfect=diary.threads.every(o=>o.hit)
  }
}
function threadLength(){
  if(!drag)return 0;
  const dx=abs(drag.X-drag.x),dy=abs(drag.Y-drag.y);
  return dx<26||dy>dx*.8?0:min(4,1+floor((dx-26)/38))
}
function pullThread(){
  yarnGot=threadLength();
  if(!yarnGot){feedbackAge=1;feedback=tr('가로로 당겨 주세요');return}
  tuftDir=drag.X<drag.x?-1:1;fur=true;hairball=false;goto('dress');
  Juice.hit('shed',0,0,tuftDir);buzz(13);sfx(330,920,.13,.16,'triangle')
}
const wool=['#ed747c','#8eb956','#ffa92c','#7776ae','#faf1dc','#54607d'];
const knit=Bits.knit;
function yarnGuide(){
  const len=threadLength(),y=matY-97;
  if(drag&&len){
    const d=Math.sign(drag.X-drag.x),x=d*min(153,abs(drag.X-drag.x));
    let path=[];
    for(let i=0;i<=28;i++)path.push([x*i/28,matY-33+sin(i*.58)*6]);
    Bits.rope(path,coatId);
    Bits.yarn(x,matY-33,38,coatId)
  }
  Keys.steps(-116,y-25,232,52,5,ink);
  for(let i=1;i<=4;i++){
    let x=(i-2.5)*53;
    if(i<=len)knit(x-22,y-14,44,29,wool[coatId]);
    else Keys.steps(x-22,y-14,44,29,3,'#774458');
    txt(i+tr('코'),x,y,15,white,800,3);
    if(i===yarnNeed){Bits.spark(x,y-24,21);rect(x-19,y+18,38,3,gold)}
  }
  hint(len?len===yarnNeed?tr('지금 놓으면 딱 맞아요!'):len>yarnNeed?tr('조금 되감아요'):tr('조금 더 당겨요'):feedbackAge>0?feedback:tr('실 ')+yarnNeed+tr('코 뽑기'),tr('가로로 당겨 별에 맞추고 손을 떼세요'))
}
function floorShow(){
  const d=slide,dy=age-.71,x=d*104,y=H-62;
  if(dy<0)return;
  c.save();
  const p=cl(dy/.86);
  for(let i=0;i<64;i++){
    const a=PI*(.09+.82*((i*31)%67)/67),sp=120+(i*37%230),z=3+i%5;
    let xx=x+cos(a)*sp*p,yy=y-sin(a)*sp*p+290*p*p;
    rect(xx,yy,z+2,z+2,'#67382e');rect(xx,yy,z,z,['#ffdaa0','#da944a','#fbeac7'][i%3])
  }
  c.translate(0,matY+72-21*ease(dy/.32)+3*sin(t*7));c.rotate(-.049);
  Keys.steps(-142,-27,284,58,5,ink);Keys.steps(-138,-24,276,50,4,'#b04830');
  fit(tr('모래 튀김옷 +30점!'),0,0,25,white);c.restore()
}
// Pixel postcards, using the same harbor and guest sprites as the kitchen.
function seaMother(x,y,scale,wrapped){
  c.save();c.translate(x,y);c.scale(scale,scale);
  let bob=sin(t*2)*3;c.translate(0,bob);
  Bits.put(Bits.whale,0,-5,221);
  if(t%4.8>4.6)for(let d of [-1,1]){
    rect(d*38-6,-4,13,14,'#709ec6');rect(d*38-7,4,15,4,ink)
  }
  if(wrapped){
    for(let j=0;j<7;j++)knit(-88+j*25,35-abs(j-3)*3,26,18,wool[diary.threads[j]?.color||0]);
    knit(37,44,22,26,wool[diary.scarf||0],true)
  }
  c.restore()
}
function winterPage(i){
  const m=H/2,y=m-78,[name,who,a,b,id]=winter[i],th=diary.threads[i];
  panel(m,526);ribbon(tr('제')+(8+i)+tr('일  ·  ')+name,m-223,270);
  c.save();c.beginPath();c.rect(-154,y-112,308,223);c.clip();
  c.drawImage(harbor,harbor.width*.38,harbor.height*.16,harbor.width*.56,harbor.height*.48,-154,y-112,308,223);
  rect(-155,y-112,310,224,'#54468240');
  for(let j=0;j<52;j++){
    let p=seed(j+137);rect(-151+p()*300+sin(t+j)*7,y-112+(p()*224+t*18)%224,3,3,white)
  }
  if(i===1||i===2){
    Bits.put(Bits.table,0,y+77,309,91);
    if(i===1){
      Bits.rope([[58,y+25],[78,y+57],[113,y+57],[141,y+44]],0);
      Bits.yarn(76,y-13,87,2);
      Bits.yarn(110,y+28,76,1);
      Bits.yarn(44,y+23,91,0)
    }else{
      Bits.put(Bits.map,64,y-4,121);
      Bits.spark(71,y-31,17+sin(t*5)*3)
    }
  }else{
    rect(-154,y+9,309,103,'#507ea0');
    for(let j=0;j<68;j++){
      let x=-154+(j*43+floor(t*3)*2)%306,Y=y+9+j*17%75;
      rect(x,Y,6+j%4*4,2+j%2,j%4?'#74adc1':'#f6dab6')
    }
    if(i===4||i===5){
      Bits.put(Bits.lighthouse,113,y-47,54);
      Bits.spark(112,y-65,18+sin(t*4)*6)
    }
    const rising=i===0||i===3;
    seaMother(i===4||i===5?24:42,y+(rising?(i===0?67:10):-6),i===6?.99:.86,i===6);
    if(rising){
      rect(-154,y+37,308,76,'#436a91');
      for(let j=0;j<25;j++)rect(-154+(j*37+floor(t*4)*2)%304,y+35+j*9%62,12+j%3*3,3,j%3?'#70b4ca':paper)
    }
  }
  if(i===5)Bits.put(Bits.boat,97+8*sin(t*.7),y+41+2*sin(t*2),79);
  draw(faces[id][th?.hit?1:0],-91,y+8+sin(t*2)*3,121);
  for(let n=0;n<=i;n++)knit(-146+42*n,y+74,42,24,wool[diary.threads[n].color],n===i);
  c.restore();
  rect(-36,y-118,72,15,'#f1c067cc');
  txt(who,0,m+61,16,red);fit(a,0,m+94,18);fit(b,0,m+122,17);
  fit(i===6?(diary.perfect?tr('완벽한 일곱 매듭  ·  목도리 획득!'):tr('목도리 획득  ·  사건 앨범에서 착용 설정')):th?.hit?tr('목도리 ')+(i+1)+'/7  ·  '+th.len+tr('코 성공'):tr('양사장이 풀어서 다시 떠 줬어요.'),0,m+164,14,'#93402f');
  button(sceneReturn==='close'?(invited()?tr('마감 후 대화'):tr('영업 마감')):tr('목록으로'),0,m+211,226,41,nextScene)
}
