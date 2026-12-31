'use strict';
// Home interactions stay separate from active kitchen input.
let homeTouch='',homeAt=-99,boops=0,homeSide=1;
function relax(){homeTouch='';homeAt=-99;boops=0}
const bonkLocked=()=>homeTouch==='bonk'&&t-homeAt<1.6;
function tease(action,side=1){
  if(bonkLocked())return;
  wake();
  if(homeTouch==='snack'&&t-homeAt<1.55)return;
  boops=action==='pat'&&homeTouch==='pat'&&t-homeAt<.76?boops+1:1;
  homeSide=side;homeAt=t;homeTouch=boops>=3?'bonk':action;
  if(homeTouch==='pat'){sfx(84,55,.48,.12,'triangle');sfx(110,84,.33,.05,'triangle',.2)}
  if(homeTouch==='bonk'){sfx(0,820,.15,.35);buzz(25)}
  if(homeTouch==='snack'){sfx(305,498,.16,.05,'triangle',.35);sfx(0,1600,.14,.15,'sine',.72)}
}
function homeAct(){
  const d=t-homeAt,live=mode==='title',state=live&&d<2?homeTouch:'';
  const idle=live?min(d,age)%23:0;
  const loaf=cl((idle-8)*1.5)*cl((17-idle)*1.7);
  const pat=state==='pat'?cl((1.5-d)*2):0;
  const bonk=state==='bonk'&&d<.45?sin(PI*d/.45):0;
  const snack=state==='snack'?cl((d-.16)*2.15)*cl((1.25-d)*2.6):0;
  return {state,d,loaf,pat,bonk,snack}
}
function homeEffects(){
  const {state,d,loaf,pat,bonk}=homeAct();
  if(loaf>.68){
    for(let i=0;i<3;i++){
      let f=(t*.54+i/3)%1;
      c.save();c.globalAlpha=sin(PI*f)*loaf;
      txt('Z',105+42*f+sin(7*f)*7,H*.468-f*99,11+12*f,paper,900,3);
      c.restore()
    }
  }
  if(pat){
    for(let i=0;i<3;i++){
      let f=cl(d*.89-i*.11);
      c.save();c.globalAlpha=sin(PI*f);c.translate((i===1?-1:1)*(99+f*37),H*.46-88*f+13*i);
      ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,j)=>[...row].forEach((a,k)=>{if(+a)rect(k*3-10,j*3-9,3,3,i===1?gold:'#ff6585')}));
      c.restore()
    }
  }
  if(bonk>.3)for(let i=0;i<7;i++)star(homeSide*70+cos(i*2.4)*58*bonk,H*.55+sin(i*2.4)*48*bonk,6*bonk,white);
  if(state==='snack'&&d>.76&&d<1.7){
    const a=(d-.76)/.94;
    for(let i=0;i<7;i++)draw(grainSprite,(i-3)*a*35,H*.51+120*a*a-13*sin(i)*a,9*(1-a),i+8*a)
  }
  if(diary.nights?.[4]){
    const x=-min(W*.4,171),y=H*.674;
    c.save();c.translate(x,y);c.rotate(-.17);c.scale(.58,.58);calculator(true);c.restore();
    link(tr('계산기'),x,y,57,69,()=>{if(bonkLocked())return;sfx(812,540,.12);tease('bonk',-1)})
  }
}
function wakeBoss(x,y){
  if(abs(x)<132&&y>H*.31&&y<H*.644)tease('pat',x<0?-1:1);
  else if(abs(x)<150&&abs(y-H*.725)<H*.075)tease('snack')
}

// Five short scenes played on the same counter, after the last order.
const nights=[
 [tr('비싼 장난감'),1,0,tr('잠깐만요. 그거 제가 사 드린 건데.'),tr('설마 또 미시게요?'),'……',tr('오늘만 벌써 세 번째예요.'),tr('잠시 후'),tr('김대리가 계산기를 제자리에 올려놓았다.'),tr('조금 더 안쪽에.')],
 [tr('한 입만'),3,2,tr('오늘은 진짜 먹으려고 왔어요.'),tr('그래서 카메라도 안 켰어요.'),tr('사장님도 한 입 드실래요?'),tr('잠깐, 거기 밥풀 묻었어요.'),tr('토끼자'),tr('웃지 마세요. 저 지금 심각해요.'),tr('이걸 왜 안 찍었지.')],
 [tr('한 칸 옆'),5,6,tr('오늘은 아무 얘기도 못 하겠어요.'),tr('옆에 좀 앉아 있어도 될까요?'),'……',tr('따뜻하네요.'),tr('양사장'),tr('실 한 타래만큼만 있다 갈게요.'),tr('…이거 많이 긴 건데.')],
 [tr('그냥 얼굴만'),7,0,tr('저 오늘 회사 그만뒀어요.'),tr('그냥 얼굴만 보고 가려고 했는데.'),tr('아뇨, 저 지금 돈이…'),tr('…푸핫. 뭐예요, 진짜.'),tr('오늘의 장부'),tr('매출 0원  ·  계산기 파손 1건'),tr('단골손님 1명')],
 [tr('새 계산기'),8,0,tr('삽화 두 장 그려서 첫 원고료 받았어요.'),tr('그래서 계산기도 새로 샀어요.'),tr('이번엔 밀어도 소용없어요.'),tr('바닥에 딱 붙여 놨거든요.'),tr('김대리'),tr('그거 말고요. 잠깐만요.'),tr('테이블을 밀면 어떡해요.')]
];
let tale=0,beat=0,nightOrigin='log',turn=1;
const finishedNight=i=>!!diary.nights?.[i];
const canVisit=i=>diary.days>=nights[i][1]&&(i!==3||finishedNight(0)&&seen(0))&&(i!==4||finishedNight(3)&&diary.days>diary.nights[3]);
const newNight=()=>nights.findIndex((_,i)=>canVisit(i)&&!finishedNight(i));
function openNights(from){nightOrigin=from;goto('nights')}
function nightShelf(){
  const m=H*.5;
  rect(-W/2,0,W,H,'#2b163abb');panel(m,550);
  ribbon(tr('마감 뒤 한 컷'),m-232,190);
  button(tr('닫기'),136,m-233,43,43,()=>goto(nightOrigin),'close');
  txt(tr('단골들이 몰래 적어 둔 사장님 관찰기'),0,m-181,15,wine);
  nights.forEach(([name,dayNo,id],i)=>{
    let y=m-118+i*78,seenIt=finishedNight(i),active=canVisit(i);
    let down=active&&link(name,0,y,310,70,()=>{tale=i;beat=0;turn=1;goto('night')});
    Keys.steps(-154,y-34,308,68,4,down?'#ffc36a':active?'#ffdd9f':'#e9c992');
    if(active)draw(faces[id][seenIt?1:0],-115,y,59);
    else pad(-115,y,3.4,'#b98865');
    Keys.label(active?name:tr('접힌 페이지'),-70,y-11,17,wine,188,false,'left');
    const note=active?guests[id].name+(seenIt?tr('  ·  다시 보기'):tr('  ·  새 이야기')):diary.days<dayNo?tr('{day}일차 마감 후').replace('{day}',dayNo):i===3?(!finishedNight(0)?tr('첫 번째 이야기 읽기'):tr('김대리의 「오늘도 막차」 읽기')):!finishedNight(3)?tr('네 번째 이야기 읽기'):tr('다음 영업을 마치면 열려요');
    txt(note,-70,y+13,13,'#824a3b',700,0,'left');
    if(active&&!seenIt)star(125,y,9,red);
    else if(active)Keys.symbol('check',126,y,2,wine)
  });
  txt(nights.filter((_,i)=>finishedNight(i)).length+' / 5',0,m+245,15,wine)
}
function calculator(tape){
  const step=Keys.steps;
  step(-40,-51,80,107,4,ink);step(-36,-47,72,99,4,'#945048');
  step(-36,-48,72,94,4,'#ffb86c');step(-33,-48,66,89,3,'#ffe7ae');
  rect(-29,-39,58,23,wine);rect(-26,-36,52,17,'#95c8ae');
  txt('8,000',0,-28,14,'#294344');
  for(let i=0;i<12;i++){
    let x=(i%4)*14-26,y=floor(i/4)*16-9;
    rect(x,y,11,13,wine);rect(x,y,11,10,i%4===3?red:'#626081');rect(x+2,y+1,7,2,i%4===3?pink:'#a0bed0')
  }
  if(tape)for(let d of [-1,1]){
    c.save();c.translate(36*d,26);c.rotate(-d*.22);rect(-19,-9,38,18,'#fbe89ad9');
    for(let j=-16;j<16;j+=6)rect(j,-9,2,18,'#e8b26397');c.restore()
  }
}
function nightInput(e){
  if(beat!==2||drag)return;
  const [x,y]=pos(e);
  if(abs(y-H*.53)>142)return;
  wake();cv.setPointerCapture(e.pointerId);drag={x,y,X:x,Y:y,id:e.pointerId}
}
function nightMove(x,y){
  let dx=x-drag.x,dy=y-drag.y;
  if(tale===1?dy<-56&&-dy>abs(dx):tale===2?dx<-58&&-dx>abs(dy):abs(dx)>63&&abs(dx)>abs(dy))actNight(dx<0?-1:1)
}
function actNight(side){
  if(beat!==2)return;
  turn=side;drag=null;beat=3;age=0;
  if(tale===2){sfx(83,47,.97,.1,'triangle');return}
  if(tale===1){sfx(0,1700,.18,.21,'sine',.39);buzz(18);return}
  sfx(670,445,.14,.08,'triangle',.31);
  sfx(0,tale===4?320:1800,.28,.23,'sine',.73);buzz(22)
}
function nightNext(){
  if(beat===5){goto('nights');return}
  beat++;age=0;
  if(beat===5&&tale===4)sfx(0,230,.5,.25);
  if(beat===5&&!finishedNight(tale)){
    diary.nights??={};diary.nights[tale]=diary.days;saveBook()
  }
}
function nightPlay(){
  const m=H*.5,y=m+34,n=nights[tale],id=n[2],calc=tale===0||tale>=3;
  const acting=beat===3,f=acting?age:beat>3?3:0,late=beat>3;
  const p=cl((f-.27)/.45)**1.7,drop=cl((f-.45)/.37),sit=tale===2||tale===3;
  const slide=beat===2&&drag?cl((drag.X-drag.x)/64,-1,1):0;
  const push=acting?sin(PI*cl(f/.78)):0;
  const walk=sit?ease((f-(calc?.94:0))/.74):0;
  const shakeTable=tale===4&&beat===5?turn*24*ease(age/.8)+sin(age*28)*cl(1-age):0;
  const sky=c.createLinearGradient(0,0,0,H*.55);
  sky.addColorStop(0,'#181637ee');sky.addColorStop(.63,'#49326d92');sky.addColorStop(1,'#76456344');
  rect(-W/2,0,W,H,sky);
  oval(-113,m-200,36,36,'#fff4ad16');oval(-113,m-200,28,28,'#fff4ad27');
  oval(-113,m-200,22,22,'#ffe9ad');oval(-105,m-206,19,19,'#684677');
  c.save();c.translate(shakeTable,0);
  c.drawImage(harbor,0,harbor.height*.607,harbor.width,harbor.height*.39,-W*.6,m-17,W*1.2,H-m+17);
  rect(-W*.6,m-17,W*1.2,H-m+17,'#712c493b');
  rect(-W*.6,m-22,W*1.2,6,ink);rect(-W*.6,m-17,W*1.2,5,'#ffd688');
  for(let k=0;k<4;k++)rect(-W*.55,m+40+k*62,W*1.1,2,'#6f302826');
  c.restore();
  for(let i=0;i<21;i++)star((i*43%382)-191,m-246+i*29%147,1.6+sin(t*2+i),'#ffe8ab');
  ribbon(tr('마감 뒤  ·  ')+n[0],m-277,240);
  button(tr('닫기'),153,m-277,46,46,()=>goto('nights'),'close');
  draw(faces[id][late?(tale===2?3:1):t%4<.2?3:0],-103,m-72+sin(t*3)*2-(late&&tale===3?abs(sin(age*11))*5:0),146);
  const cx=87-71*walk,cy=m-109+36*walk;
  const mood=walk>.67?'blink':tale===1&&f>.35&&f<1?'bite':push>.52?'feral':beat===2&&age%4<1.25?'':t%4<.15?'blink':late&&tale===1?'joy':'';
  const reach=calc?turn*push:0;
  Studio.portrait(cx,cy,153,mood,beat===2&&age%4<1.25?0:-1,0,true,reach);
  c.save();c.translate(shakeTable,0);

  if(tale!==2){
    const eat=tale===1?ease(f/.49):0;
    const a=tale===1?0:-97;
    oval(a,y+15,64,18,ink);oval(a,y+12,61,17,white);oval(a,y+12,53,14,'#548192');oval(a,y+12,49,12,paper);
    const serve=tale===3?(beat===0?0:beat===1?ease(age/.5):1):1;
    if(serve&&eat<1)miniBite(mix(a,cx,eat),y-3-112*eat,88*(1-eat**6)*serve,1)
  }else{
    Bits.rope([[-78,y+15],[-55,y+26],[-29,y+26],[-6,y+16],[32,y+21]],0,1.5);
    Bits.yarn(-91,y+5,61,0)
  }
  if(calc){
    let stuck=tale===4,back=tale===0&&beat===5;
    let x=back?0:53+(stuck?0:turn*p*(turn>0?192:290)+slide*18);
    let height=y+(back?-2:stuck?0:drop*drop*220);
    if(back||stuck||drop<1){
      oval(x,height+33,49,11,'#55243670');
      c.save();c.translate(x,height);c.rotate((stuck?0:turn*drop*2.7)+.07);c.scale(.86,.86);calculator(stuck);c.restore()
    }
    if(f>.74&&f<1.35&&tale!==4)txt(tale?tr('와장창'):tr('툭'),turn*123,y+30,21,paper,900,4)
  }
  c.restore();

  if(tale===1&&f>.45)draw(grainSprite,cx+26,cy+35,12,.62);
  if(beat===2)nightCue(y,calc);
  panel(m+201,202,350);
  const prompt=tale===1?tr('초밥을 위로 밀어 주세요'):tale===2?tr('사장님을 왼쪽으로 밀어 주세요'):tr('계산기를 옆으로 밀어 주세요');
  const line=beat===0?n[3]:beat===1?n[4]:beat===2?prompt:beat===3?'……':beat===4?n[6]:n[8];
  txt(beat===5?n[7]:beat===2?tr('사장님의 차례'):guests[id].name,0,m+130,16,red);
  fit(line,0,m+165,18);
  if(beat===5&&(tale!==4||age>.55))fit(n[9],0,m+198,17);
  if(beat===1&&(tale===3||tale===1||tale===4)&&age>.72)fit(n[5],0,m+198,17);
  if(beat===2){
    if(age<=5)txt(tr('한 손가락으로 슥'),0,m+241,15,wine);
    if(age>5)button(tr('대신 해주기'),0,m+252,191,39,()=>actNight(tale===2?-1:1),false,true)
  }else if(acting){
    if(age>(tale===3?2.58:tale===2?2:1.48)){beat=4;age=0}
  }else if((beat!==1||tale!==3&&tale!==1&&tale!==4||age>1)&&(beat!==5||tale!==4||age>.7))button(beat===5?tr('일지로'):tr('다음'),0,m+249,192,40,nightNext)
}
function nightCue(y,calc){
  let u=(t*1.17)%1;
  c.save();c.globalAlpha=.4+.6*sin(PI*u);
  c.translate(calc?124+u*31:tale===1?0:37-u*38,calc?y:tale===1?y-45-36*u:y-18);
  c.rotate(calc?0:tale===1?-PI/2:PI);
  for(let [width,tone] of [[10,ink],[5,white]]){
    stroke([[-18,0],[12,0]],width,tone);stroke([[1,-11],[12,0],[1,11]],width,tone)
  }
  c.restore()
}
