'use strict';
// Portraits are drawn on a small pixel grid with separate reaction frames.
const guests=[
 {name:tr('김대리'),color:'#ffdc72',title:tr('야근 중'),line:tr('제발 멀쩡하게 주세요'),goal:tr('기본 초밥  ·  고명 없이'),
  yes:tr('살았다… 이번엔 밥도 있어요.'),no:tr('저… 멀쩡한 쪽이 어디죠?')},
 {name:tr('백상무'),color:'#93e2ee',title:tr('육식파'),line:tr('스테이크 하나요'),goal:tr('통째로 밀고 밥 터뜨리기'),
  yes:tr('역시 여긴 고기가 맛있어.'),no:tr('제 거 아직 굽고 계시죠?')},
 {name:tr('토끼자'),color:'#ffadc3',title:tr('사장님 팬클럽 1호'),line:tr('배가 안 고파요'),goal:tr('사장님이 드시는 걸 보러 왔어요'),
  yes:tr('하… 씹을 때 귀 움직이는 거 봐.'),no:tr('제가 먹는 건 조회수가 안 나와요.')},
 {name:tr('고래씨'),title:tr('소식하는 중'),line:tr('딱 한 점만 먹을게요'),goal:tr('대왕초밥  ·  필렛 통째로 밥 위에'),
  yes:tr('다이어트 일지에 한 점 적었어요.'),no:tr('한 점이 이렇게 작아도 돼요?')},
 {name:tr('근수달'),title:tr('체지방 3%'),line:tr('탄수화물은 멀리 보내 주세요'),goal:tr('특선 사시미  ·  다 썰고 밥 터뜨리기'),
  yes:tr('탄수화물 비거리가 좋네요.'),no:tr('탄수화물이 너무 가깝습니다.')},
 {name:tr('박박사'),title:tr('유전자 연구소'),line:tr('모근 붙은 걸로 딱 한 올만'),goal:tr('털 한 올 초밥  ·  고명은 가로로 슥'),
  yes:tr('복제되면 한 분 더 출근시키죠.'),no:tr('샘플은 딱 한 올이면 되는데…')},
 {name:tr('양사장'),title:tr('뜨개방 운영'),line:tr('실 한 뭉치 얹어 주세요'),goal:tr('헤어볼 초밥  ·  고명은 세로로 슥'),
  yes:tr('이제 목도리 한 코 남았어요.'),no:tr('이래서야 겨울을 못 나요.')}
];
let guest=0,verdict=null;
const regulars=[0,3,4,5,1,6,2];
const wantsFillet=()=>recipe===1||recipe===3;
function meetsOrder(id,ate){
  if(id===2)return ate;
  if(ate)return false;
  if(giant)return bare?id===1:id===3;
  if(bare)return id===4;
  return id===(hairball?6:fur?5:0)
}
function reply(ate,success){

  if(duel)return success?tr('저 지금 양쪽에서 심장이 뛰어요.'):tr('한 분은 접시만 핥고 계시는데요.');
  if(ticket.yes)return success?ticket.yes:ticket.no;
  const person=guests[guest];
  if(success&&guest===5&&episode>7)return tr('이번 건 논문에 붙여 둘게요.');
  if(success&&guest===6&&diary.winter===7)return tr('이번엔 장갑을 떠 볼까 봐요.');
  if(success)return person.yes;
  if(guest===2)return person.no;
  if(guest>=3){
    if(ate)return tr('그거 제 거 아니었나요?');
    if(guest===3&&giant&&bare)return tr('밥도 한 덩이 있어야죠.');
    if(guest===3&&bare)return tr('한 점에 밥도 포함인데요…');
    if(guest===4&&giant&&bare)return tr('벌크업은 다음 달부터예요.');
    if(guest===5&&hairball)return tr('이 정도면 한 마리 분량인데요.');
    if(guest===6&&fur)return tr('이 한 올로 뭘 뜨라고요.');
    return person.no
  }
  if(ate)return guest?tr('제 스테이크 드셨어요?'):tr('제 저녁이 방금 사라졌어요.');
  if(!guest){
    if(giant&&bare)return tr('회식 예약 안 했는데요…');
    if(giant)return tr('이걸 오늘 안에 다 먹으라고요?');
    if(bare)return tr('밥은 다음 접시에 나오나요?');
    if(hairball||fur)return tr('또 털이야… 또…')
  }
  if(guest===1&&giant)return tr('밥 빼고 구워 주셔야죠.');
  return person.no
}
const faces=guests.map((_,id)=>[0,1,2,3].map(frame=>make(52,52,()=>{
  const happy=frame===1,sad=frame===2,blink=frame===3;
  const D='#3d2135',B='#673547',W='#fff9db',P='#f97887',N='#3f4467';
  function e(x,y,a,b,col){
    for(let v=-b;v<=b;v++){
      let w=round(a*sqrt(1-v*v/(b+.35)**2));rect(x-w,y+v,w*2+1,1,col)
    }
  }
  function bead(x,y,r,col){e(x,y,r,r,col)}
  function shell(x,y,w,h,shade,fill,glow){
    e(x,y,w+1,h+1,D);e(x,y,w,h,shade);e(x,y-1,w-1,h-2,fill);e(x-2,y-3,w-4,h-5,glow)
  }
  function lines(points,f,n=1){
    let [x,y]=points[0];
    for(let [u,v] of points.slice(1)){
      let steps=max(abs(u-x),abs(v-y));
      for(let i=0;i<=steps;i++)rect(mix(x,u,i/steps),mix(y,v,i/steps),n,n,f);
      x=u;y=v
    }
  }
  function eye(x,y){
    if(blink){rect(x-3,y,7,2,D);return}
    if(happy){lines([[x-3,y+1],[x-1,y-2],[x+1,y-2],[x+3,y+1]],D,2);return}
    e(x,y,2,3,D);rect(x-1,y-2,2,2,W)
  }
  function suit(tie){
    shell(26,46,15,5,'#383450',N,'#646389');
    for(let i=0;i<8;i++)rect(18+i,43+i,17-2*i,1,W);
    rect(24,44,5,3,tie);rect(25,47,3,4,tie)
  }
  function blush(y){for(let x of [12,40]){e(x,y,3,1,P);rect(x-2,y,2,1,'#ffbe9d')}}
  if(id===0){
    suit('#bc3b48');
    for(let s of [-1,1]){let x=26+17*s;shell(x,36,5,6,'#ca723b','#fca544','#ffda67')}
    e(22,9,4,5,D);e(23,10,3,5,'#ffcd52');e(29,10,4,4,D);e(29,11,3,4,'#ffdf6a');
    shell(26,27,19,17,'#d17a44','#ffb446','#ffdd65');
    e(21,15,6,2,'#ffefa4');e(14,18,2,1,W);blush(34);
    rect(5,24,43,3,D);
    for(let x of [16,36]){
      e(x,27,8,7,D);e(x,27,6,5,'#ffedaf');rect(x-4,24,3,1,W);
      rect(x-3,30,7,1,'#dc8961');eye(x,27);
      if(sad){rect(x-1,31,3,9,'#69cded');rect(x,33,1,6,W)}
    }
    e(26,35,6,happy?4:3,D);e(26,36,4,happy?2:1,happy?P:'#dd5438');e(26,34,5,1,'#ff8a32');
    if(!happy){lines([[14,19],[19,17]],B,2);lines([[31,17],[36,19]],B,2);e(43,18,2,3,'#6adbea');rect(42,17,2,2,W)}
  }else if(id===1){
    suit('#da8938');
    for(let s of [-1,1]){
      let x=26+s*17;
      lines([[x-2*s,29],[x+6*s,37],[x-4*s,36]],D,3);
      lines([[x-1*s,30],[x+4*s,36],[x-1*s,35]],'#60a1bc',2)
    }
    for(let i=0;i<14;i++){
      let left=31-round(i*1.05),w=2+round(i*1.16);
      rect(left-1,i+2,w+3,1,D);if(i>0)rect(left,i+2,w,1,'#4586a5');if(i>1)rect(left,i+2,3,1,'#93cfd2')
    }
    shell(26,27,20,17,'#386088','#579ab6','#84c2cf');
    e(19,15,5,1,'#c0eae1');e(14,17,2,1,W);
    e(26,34,17,9,'#f5c796');e(26,33,16,8,W);
    for(let i of [-1,1]){let x=26+i*12;eye(x,24);lines([[x-3*i,20],[x+2*i,sad?22:17]],N,2)}
    for(let i of [23,29])rect(i,24,1,2,N);
    if(!sad){
      e(26,33,12,happy?6:4,D);e(26,36,6,happy?2:1,'#dc6270');
      for(let x=16;x<=36;x+=4){let y=happy?29:30;rect(x-1,y,3,2,W);rect(x,y+2,1,2,W);rect(x,y+(happy?6:5),2,2,W)}
    }else lines([[18,36],[23,32],[30,32],[34,36]],D,2);
    rect(40,22,4,1,'#ffdc84');rect(42,23,2,12,'#e69253');
    for(let r of [7,6,5]){c.beginPath();c.arc(38,24,r,0,TAU);c.lineWidth=1;c.strokeStyle=r===6?gold:D;c.stroke()}
    rect(34,20,3,1,W);rect(33,21,1,2,W)
  }else if(id===2){
    shell(26,45,15,6,'#a8466a','#ef7894','#ff9a9b');
    for(let i of [-1,1]){
      let x=26+i*10;
      shell(x,14,6,12,'#d68f92','#ffe9cc',W);e(x,14,3,9,'#f68d9c');e(x,13,2,7,'#ffb7aa')
    }
    shell(26,30,18,14,'#de9396','#ffdebc',W);blush(33);
    for(let x of [17,35]){
      if(happy){
        e(x,27,4,3,D);e(x-2,26,2,2,'#fa3568');e(x+2,26,2,2,'#fa3568');
        for(let n=0;n<=3;n++)rect(x-3+n,27+n,7-n*2,1,'#f44677')
      }else {eye(x,27);if(sad){rect(x-1,29,3,9,'#79d8ff');rect(x,31,1,5,W)}}
    }
    rect(24,30,5,2,B);rect(25,32,3,1,B);
    if(!sad)lines([[22,33],[24,34],[26,32],[28,34],[30,33]],B);
    else rect(24,35,5,1,B);
    rect(15,39,23,12,D);rect(20,36,10,4,D);rect(16,40,21,3,'#867591');rect(31,40,4,2,'#fff8bb');
    for(let [r,col] of [[7,D],[5,'#c4e2db'],[4,'#655778'],[3,'#263252']])bead(26,45,r,col);
    rect(24,42,3,2,W);rect(27,46,2,2,'#7ccde5');
    for(let x of [14,38]){bead(x,45,4,D);bead(x,45,3,W)}
  }else if(id===3){
    // Whale in a tiny diet headband, with a spout.
    for(let side of [-1,1]){
      lines([[26,16],[26+side*2,8],[26+side*7,5],[26+side*10,6]],'#3673af',3);
      bead(26+side*11,7,3,'#5fcbe4');bead(26+side*11,6,1,W);
      e(26+side*20,39,5,5,D);e(26+side*20,38,4,4,'#639fde')
    }
    shell(26,31,22,18,'#415585','#6285ca','#81c1eb');
    e(26,40,18,9,'#b1dfe9');e(26,40,16,8,W);
    for(let x of [18,22,26,30,34])rect(x,41,1,6,'#dca387');
    rect(6,21,41,5,'#b52c4e');rect(6,21,41,3,'#f95754');
    e(26,23,6,4,W);bead(26,23,2,red);
    for(let x of [14,38]){eye(x,31);e(x,36,3,1,P)}
    if(sad)lines([[20,40],[25,36],[31,40]],D,2);
    else if(happy){e(26,38,9,5,D);e(26,40,6,2,P)}
    else lines([[20,36],[23,38],[29,38],[32,36]],D,2);
  }else if(id===4){
    // Otter with a sweatband and dumbbell.
    for(let x of [10,42]){bead(x,16,6,D);bead(x,16,5,'#bc7345');bead(x,16,3,'#714046')}
    shell(26,26,19,18,'#894334','#ba7044','#e8a363');
    rect(8,15,37,6,N);rect(8,16,37,3,'#61dfbf');rect(21,16,4,3,W);
    e(26,34,14,9,'#fff0bf');
    for(let x of [16,36])eye(x,27);
    for(let s of [-1,1])lines([[25+s*6,sad?21:24],[25+s*12,sad?24:21]],D,2);
    e(26,31,5,2,D);rect(25,30,3,1,W);
    if(happy)e(26,36,4,3,D);else lines([[20,36],[23,37],[26,35],[29,37],[32,36]],D);
    rect(8,42,36,4,D);rect(8,43,36,1,W);
    for(let s of [-1,1]){
      let x=s<0?3:42;rect(x,37,7,14,D);rect(x+1,38,5,11,N);rect(x+1,39,5,2,'#9ca8cf');
      bead(26+s*10,45,5,D);bead(26+s*10,45,4,'#e39b59')
    }
  }else if(id===5){
    suit('#40b4ad');
    for(let i=0;i<13;i++){
      let a=PI*(.91+i*.098),x=26+20*cos(a),y=26+19*sin(a);
      bead(round(x),round(y),5,D);bead(round(x),round(y),4,'#985550')
    }
    shell(26,29,18,16,'#b65e48','#f4ba79','#ffe2a9');
    rect(4,25,44,3,N);
    for(let x of [15,37]){
      bead(x,27,10,D);bead(x,27,8,'#7dc8c6');bead(x,26,7,'#defcec');
      eye(x,28);lines([[x-5,24],[x-2,21]],W,2)
    }
    e(26,34,4,3,D);rect(25,32,2,1,W);if(happy)e(26,39,3,2,D);else rect(23,39,7,1,D);
    for(let x of [13,39]){rect(x-3,42,7,9,W);rect(x,46,1,5,'#8ebcbc')}
  }else{
    for(let s of [-1,1]){
      e(26+s*18,28,7,5,D);e(26+s*18,28,6,4,'#f19799')
    }
    for(let i=0;i<12;i++){
      let x=26+round(15*sin(i*PI/6)),y=25+round(16*cos(i*PI/6));
      bead(x,y,8,D);bead(x,y,7,'#f3b6bb');bead(x,y-1,6,W)
    }
    shell(26,30,15,13,'#613953','#8b5068','#aa686d');
    for(let x of [16,22,28,34]){bead(x,15,6,'#ffccbd');bead(x,14,5,W)}
    for(let x of [19,33])eye(x,28);
    e(26,35,7,5,'#ffdea9');e(26,33,3,1,D);
    if(happy)e(26,37,3,2,D);else rect(25,34,2,3,B);
    for(let s of [-1,1])lines([[26,51],[26+16*s,37]],'#914535',2);
    bead(26,46,6,D);bead(26,46,5,'#eb476d');
    for(let y of [45,48])lines([[23,y+1],[29,y-2]],'#ffaba1')
  }
  if(id>=3&&sad)for(let x of [15,37]){e(x,35,2,4,'#80deff');rect(x,33,1,3,W)}
})));
function guestBar(){
  const who=ticket,done=mode==='sent'||mode==='gulp';
  let answer=done&&age>.31,peek=mode==='groom'||mode==='lick';
  let frame=answer?(verdict.hit?1:2):((t+.79*guest)%3.36<.133?3:0);
  let y=headerY+cl(H*.086,57,78),jump=mode==='groom'?cl(age/.32):1;
  let sx=-131,sy=y+sin(t*3)*2-(answer?7*sin(cl((age-.31)/.39)*PI):0);
  c.save();
  c.translate(-32*(1-ease(jump)),0);c.globalAlpha=cl(jump*2+.1);
  let accent=answer?(verdict.hit?'#34896b':red):['#d88528','#3c839c','#e95979','#4e71ac','#23957e','#905169','#db5682'][guest];
  let label=who.name+'  ·  '+who.title,main=who.line;
  if(answer){label=who.name+(verdict.hit?tr('  ♥  주문 성공  +300'):tr('  ·  주문 실패'));main=verdict.text}
  else if(mode==='finish'){
    label=who.name+'  ·  '+who.line;
    main=[tr('털 한 올도 넣지 말아 주세요'),tr('고명은 사장님 마음대로요'),tr('뭘 얹든 사장님이 드세요'),tr('한 점이면 고명은 아무거나요'),tr('밥만 없으면 다 괜찮아요'),tr('털은 딱 한 올만 부탁해요'),tr('동그랗게 뭉쳐 주세요')][recipe]
  }
  else if(mode==='serve'){label=who.name+'  ·  '+who.title;main=who.line}
  else if(timer>0){label=who.name+'  ·  '+who.line;main=toast}
  else if(!peek){label=who.name+'  ·  '+who.line;main=who.goal}
  if(yarnNeed&&mode==='finish')main=tr('가로로 ')+yarnNeed+tr('코만큼 당겨 주세요');
  let x=-86,w=263,h=58;
  box(x-2,y-h/2-2,w+4,h+6,15,ink);box(x,y-h/2,w,h,13,'#ffdf9c');box(x,y-h/2,w,h-3,13,'#fff4d6');
  for(let j=0;j<11;j++){rect(x-j-1,y+1+j,3+j,21-j*2,ink)}
  for(let j=0;j<9;j++)rect(x-j+2,y+3+j,2+j,17-2*j,'#fff4d6');
  box(x+12,y-21,5,13,2,accent);
  if(english){
    c.font='700 13px sans-serif';
    if(c.measureText(label).width>224)label=who.name+'  ·  '+who.title
  }
  txt(label,x+23,y-15,english?min(13,13*224/max(1,c.measureText(label).width)):min(13,218/label.length),wine,700,0,'left');
  c.font='800 18px sans-serif';
  let size=min(peek||timer>0?19:17,18*235/max(1,c.measureText(main).width));
  txt(main,x+12,y+9,size,answer&&!verdict.hit?red:ink,800,0,'left');
  let sz=cl(.1*H,72,91)*(1+.08*sin(jump*PI));
  oval(sx,sy+sz*.42,sz*.39,5,'#51253772');
  draw(faces[guest][frame],sx,sy,sz,answer&&!verdict.hit?.06*sin(age*22):0);
  if(answer&&verdict.hit){
    for(let d of [-1,1])star(sx+d*34,sy-20+5*sin(t*6+d),5+sin(t*7),white);
    if(guest===2&&age<.84)star(sx+9,sy+24,23*sin((age-.31)*5.9),white)
  }
  c.restore()
}
