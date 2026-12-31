'use strict';
const nav=document.querySelector('nav'),music=new Audio('dusk.mp3');
music.preload='auto';music.loop=true;music.volume=0;
let ac,noise,muted=false,log=[],resumeState,mode='title',age=0,order=0,k=0,day=1,stars=0,served=0,self=0,boom=0,good=0,neat=0,press=0,botch=0,ok=0,cut=0,swipeX=0,fur=false,furCount=0,row=[],drag=null,particles=[],grains=[],shake=0,glow=0,toast='',timer=0,freeze=0,buttons=[],key='',arm=1,dir=1,release=0,feedback='',feedbackAge=0,burstP=0,X=0,Y=0,off=0,catY,matY,tipY,headerY;
const random=Math.random;
const cutLimit=6;
// Hold duration in ms. Both input judgement and the chef use the same limits.
const squeezeMs=1170,smileFrom=450/squeezeMs,smileUntil=730/squeezeMs;
const swingTime=.22;
let tuftDir=1;
function expression(p){
  return p<smileFrom?'':p<smileUntil?'joy':'mad'
}
let giant=false,mastery=0,alarm=0,landed=false;
let bare=false,hairball=false,pressedForce=0;
let strokesDone=[],cutPlan=[],lastSlash=-5,cutScore=0,attempts=0,orderAttempts=0,riceDrops=[],servePull=0;
function resetCuts(){
  strokesDone=[];orderAttempts=0;lastSlash=-5;
  const count=3+order, spacing=286/(count+1);
  const tilt=[0,.16,-.25][order];
  cutPlan=Array.from({length:count},(_,i)=>({x:-143+(i+1)*spacing,tilt}));
}
const targetX=(line,dy)=>line.x+line.tilt*dy;
function precision(){
  return strokesDone.reduce((sum,a)=>sum+a.score,0)/max(orderAttempts,cutPlan.length);
}
function dish(){
  if(giant)return bare?tr('대왕 필렛 스테이크'):tr('대왕초밥');
  return bare?tr('특선 사시미'):fur&&yarnNeed?tr('털실 ')+yarnGot+tr('코 초밥'):hairball?tr('헤어볼 초밥'):fur?tr('털 한 올 초밥'):cuts[k]+tr('초밥')
}
function plateOrder(){
  mastery=round(precision()*.55+ok*15);
  hairball=fur=false;
  goto('plate')
}
function motion(dx,dy){
  const x=abs(dx),y=abs(dy);
  if(hypot(x,y)<15)return 'plain';
  if(x>=42&&x>1.25*y)return 'strand';
  if(y>=42&&y>1.25*x)return 'ball';
  return ''
}
function finishDish(){
  if(yarnNeed){pullThread();return}
  let dx=drag.X-drag.x,dy=drag.Y-drag.y,choice=motion(dx,dy);
  if(!choice||choice==='plain'&&drag.travel>=15){
    feedback=tr('가로나 세로로 조금 더 길게!');feedbackAge=.9;
    return
  }
  tuftDir=dx<0?-1:1;
  fur=choice==='strand';hairball=choice==='ball';
  goto('dress');
  if(hairball){
    Juice.hit('spit');sfx(0,3300,.15,.085,'sine',.3);
    for(let n of [0,.14]){sfx(0,750,.13,.2,'sine',n);sfx(232,75,.116,.1,'triangle',n)}
    sfx(136,59,.12,.16,'triangle',.55);buzz(14)
  }else if(fur){Juice.hit('shed',0,0,tuftDir);sfx(0,3800,.22,.15);sfx(1040,464,.27,.09,'triangle');buzz(9)}
  else{sparkle(0,matY-48,7);pop()}
}
function outOfTime(){
  if(mode!=='slice')return;
  giant=true;
  attempts+=cutPlan.length-strokesDone.length;
  goto('sliced');lastSlash=-5;
  sfx(435,82,.32,.16,'triangle');buzz([38,32,40]);
  toast=tr('시간 초과!');timer=1.2;
}
function knifeAverage(){return attempts?round(cutScore/attempts):0}
// Sound is optional. A suspended or denied audio device must not stop input or drawing.
function resumeSound(){
  if(!ac||muted||sleeping||document.hidden||mode==='pause')return;
  if(ac.state==='suspended'||ac.state==='interrupted'){
    try{ac.resume()?.catch(()=>{})}catch{}
  }
}
function wake(){
  if(muted||sleeping||document.hidden)return;
  tryMusic();
  const Device=window.AudioContext||window.webkitAudioContext;
  if(!Device)return;
  try{
    if(!ac||ac.state==='closed'){
      ac=new Device();noise=null;
      noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
      let data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=random()*2-1
    }
    resumeSound()
  }catch{}
}
function sfx(a,b,d,v=.07,type='sine',delay=0){
  if(!ac||muted||sleeping||document.hidden||ac.state!=='running')return;
  try{
    let n=a?ac.createOscillator():ac.createBufferSource(),vol=ac.createGain(),z=ac.currentTime+delay;
    if(a){
      n.type=type;n.frequency.setValueAtTime(a,z);n.frequency.exponentialRampToValueAtTime(b,z+d);n.connect(vol)
    }else{
      if(!noise)return;
      n.buffer=noise;let filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=b;n.connect(filter).connect(vol)
    }
    vol.gain.setValueAtTime(.0001,z);vol.gain.exponentialRampToValueAtTime(v,z+.009);vol.gain.exponentialRampToValueAtTime(.0001,z+d);
    vol.connect(ac.destination);n.start(z);n.stop(z+d)
  }catch{}
}
function buzz(n){if(!muted)try{navigator.vibrate?.(n)}catch{}}
function bell(){sfx(955,962,.39,.08);sfx(1910,1924,.29,.035,'sine',.05)}
function pop(){sfx(460,190,.12,.14,'triangle')}
function resize(){
let w=innerWidth,h=innerHeight,d=min(2.5,devicePixelRatio||1);
H=cl(h/w*400,690,912);S=min(w/400,h/H);W=w/S;off=(h-H*S)/2;cv.width=w*d;cv.height=h*d;g.setTransform(d*S,0,0,d*S,w*d/2,off*d);g.imageSmoothingEnabled=false;
catY=H*.397;matY=H*.666;tipY=H*.89;headerY=max(41,H*.063);drag=null}
let held='';
function button(label,x,y,w,h,fn,icon=false,secondary=false){
  const down=held===label;
  buttons.push({label,x,y,w:w+6,h:max(50,h+9),fn});
  if(icon)Keys.icon(label,icon,x,y,down);
  else Keys.action(label,x,y,w,h,secondary,down)
}
function ui(){
  let now=buttons.map(o=>o.label+o.x+o.y+o.w+o.h).join('/')+S+off+W;
  if(now===key)return;
  held='';key=now;
  nav.replaceChildren(...buttons.map((o,i)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label',o.label);
    Object.assign(b.style,{left:innerWidth/2+(o.x-o.w/2)*S+'px',top:off+(o.y-o.h/2)*S+'px',width:o.w*S+'px',height:o.h*S+'px'});
    const release=()=>{if(held===o.label)held=''};
    b.onpointerdown=e=>{if(e.isPrimary&&e.button===0)held=o.label};
    b.onkeydown=e=>{if(e.key===' '||e.key==='Enter')held=o.label};
    b.onpointerleave=b.onpointerup=b.onpointercancel=b.onblur=b.onkeyup=release;
    b.onclick=()=>{
      release();if(buttons[i]?.label!==o.label)return;
      drag=null;pop();buttons[i].fn();wake();key='';nav.replaceChildren()
    };
    return b
  }))
}
function speaker(x,y){button(muted?tr('소리 켜기'):tr('소리 끄기'),x,y,49,49,()=>{muted=!muted;writeSave('kkukOff',String(+muted));if(muted)music.pause()},'sound')}
function goto(m){if(m==='title')relax();if(m==='title'||m==='book'||m==='album')leaveShift();age=0;mode=m;drag=null;timer=feedbackAge=0;toast=''}
function pause(){if(!['groom','slice','knead','finish','serve'].includes(mode))return;resumeState=mode;mode='pause';drag=null;music.pause()}
function start(){enterShift();Folio.begin();chapter=diary.winter+1;meetDay=diary.winter===7?diary.games.length+1:0;practice=replay=false;episode=diary.days+1;day=(log[0]?.day||0)+1;order=stars=served=self=boom=good=neat=furCount=0;row=[];particles=[];riceDrops=[];attempts=cutScore=0;prepare()}
function prepare(){Juice.reset();newTicket();verdict=null;bare=giant=landed=hairball=false;alarm=mastery=0;pressedForce=0;resetCuts();k=(day-1+order)%3;arm=-1;press=botch=ok=cut=burstP=release=swipeX=0;fur=false;goto('groom')}
function announce(s){toast=s;timer=1.6;bell()}
function sparkle(x,y,n=15){for(let i=0;i<n;i++){let a=random()*TAU,r=25+random()*65;particles.push({x:x+r*cos(a),y:y+r*.6*sin(a),v:30+random()*58,life:.42+random()*.64})}}
function readyRice(){
let r=seed(349),a=[];for(let i=0;i<238;i++){
let angle=i*2.4,rho=sqrt((i+.4)/238);a.push({x:cos(angle)*rho,y:sin(angle)*rho,a:r()*PI,f:['#fffdf4','#fff9e6','#ffedc9','#fff6e2'][i%4],vx:(r()-.5)*1400,vy:-250-r()*870,v:16*r()-8})}grains=a.sort((a,b)=>a.y-b.y);goto('knead')}
function force(){return drag?cl((performance.now()-drag.start)/(trial?1850:squeezeMs)):0}
function punch(){
  if(trial)takeShot();
  goto('punch');sfx(0,3200,.19,.18);sfx(152,640,.12,.13,'triangle')
}
function explode(){bare=true;fur=hairball=false;boom++;splash();stars-=100*ok;good-=ok;goto('boom');shake=19;glow=.52;sfx(160,28,.9,.38,'triangle');sfx(0,1700,.75,.61);sfx(0,430,.95,.8,'sine',.18);sfx(0,1200,.22,.18,'sine',1.5);buzz([35,60,65])}
function knead(){
const p=force();
if(p===1){punch();return}drag=null; if(p<.12){feedback=tr('조금 더 오래 눌러 주세요');feedbackAge=.8;return;}
if(p<smileFrom){feedback=tr('조금만 더 꾹');sfx(210,300,.15)}
else{pressedForce=p;arm*=-1;release=1;press++;
if(expression(p)==='joy'){ok++;good++;stars+=100;feedback=tr('딱 좋아요  +100');Juice.hit('ripple',0,0,1,ok);shake=ok===3?6:3;
sfx(205,77,.115,.15,'triangle');sfx(435+press*120,820+press*100,.18,.1);
sfx(1360+press*120,1690+press*120,.23,.046,'sine',.042)}
else{botch++;feedback=tr('너무 셌어요!');sfx(190,46,.27,.14,'triangle')}
sfx(0,870,.13,.13);buzz(12)}
feedbackAge=.65;if(press===3){plateOrder();if(expression(p)==='joy')announce(ok===3?tr('밥알이 살아 있어요!'):tr('딱 좋아요  +100'));else announce(tr('밥이 납작해졌어요'))}}
// Sample across the fillet at fixed distances, independent of event frequency.
function slice(){
  let {X,Y,path,samples}=drag, [x0,y0]=path[path.length-1];
  if(X===x0&&Y===y0)return;
  path.push([X,Y]);
  let line=cutPlan[strokesDone.length];
  if(!drag.sign){
    if(y0<=matY-40&&Y>y0)drag.sign=1;
    else if(y0>=matY+40&&Y<y0)drag.sign=-1;
    else return;
  }
  let sign=drag.sign;
  if((Y-y0)*sign<=0)return;
  while(samples.length<9){
    let dy=(samples.length-4)*10*sign,py=matY+dy;
    if((Y-py)*sign<0)return;
    let px=mix(x0,X,(py-y0)/(Y-y0));
    samples.push(px-targetX(line,dy));
  }
  let rms=sqrt(samples.reduce((s,x)=>s+x*x,0)/9),peak=max(...samples.map(abs));
  let bias=samples.reduce((s,x)=>s+x,0)/9;
  let tolerance=25-order*3;
  attempts++;orderAttempts++;
  if(rms>tolerance||peak>tolerance*1.52){
    feedback=abs(bias)>tolerance*.75?(bias>0?tr('조금 더 왼쪽으로'):tr('조금 더 오른쪽으로')):tr('점선의 기울기를 맞춰 주세요');
    feedbackAge=.95;timer=0;drag=null;buzz([12,30,12]);sfx(199,100,.13,.08,'triangle');return
  }
  let score=round(100-58*cl((rms*.8+peak*.2-2)/tolerance));
  let fine=score>=90;
  cut=line.x+cl(bias,-13,13);dir=sign;
  cutScore+=score;stars+=score;if(fine)neat++;
  lastSlash=t;
  strokesDone.push({x:cut,tilt:line.tilt,score});
  let final=strokesDone.length===cutPlan.length;
  if(final)goto('sliced');else drag=null;
  feedbackAge=0;shake=fine?(final?7:4):2;glow=fine?.105:.045;buzz(fine?18:9);
  sfx(0,6400,.16,.26);sfx(1400+strokesDone.length*175,165,.14,.07,'triangle');
  if(fine){
    Juice.hit('blade',cut,line.tilt,sign,final?1:0);
    sfx(320,65,.13,.14,'triangle');sfx(3130,1810,.23,.052,'sine',.026);
    sfx(620+strokesDone.length*120,860+strokesDone.length*120,.14,.06,'sine',.065)}
  toast=(fine?tr('정갈한 칼질'):tr('칼질 정확도'))+'  '+score+'%   +'+score;
  timer=final?1.3:.84
}
function splash(){
  // Drops hit the glass in waves and briefly cling before sliding.
  riceDrops=[];const rnd=seed(1541+boom*119);
  for(let i=0;i<22;i++){
    const side=i%2?-1:1;
    let x=side*(i<12?112+76*rnd():15+164*rnd()),y=.06+.59*rnd();
    if(abs(x)<98&&y>.2&&y<.53)y=.54+.14*rnd();
    riceDrops.push({x,y,hit:t+.13+.37*rnd(),hold:.24+.8*rnd(),size:i%4===1?1.34+rnd()*.4:.61+.54*rnd(),
      angle:PI*rnd(),drift:side*(rnd()*11-3),speed:.62+.71*rnd()});
  }
  for(let i=0;i<4;i++){sfx(0,1300,.125,.22,'sine',.2+.09*i);sfx(310+i*31,80,.106,.115,'triangle',.2+.09*i)}
}
const grainSprite=make(24,32,()=>{
  for(let [x,y,w,h,col] of [[13,18,9,13,'#43172d49'],[11,15,9,13,'#93583c'],[11,14,8,12,'#efb77a'],[11,13,8,11,'#ffe6b4'],[10,12,7,10,'#fff8dc'],[8,10,4,7,'#fffffc']]){
    for(let j=-h;j<=h;j++){let a=round(w*sqrt(1-(j/h)**2)),shift=round(1.6*sin(j*.19));rect(x-a+shift,y+j,2*a+1,1,col)}
  }
  rect(6,21,6,2,'#f4d098');rect(15,17,2,3,'#fff');
});
function glass(){
  if(!riceDrops.length||!['boom','plate','finish','dress','serve'].includes(mode))return;
  for(let d of riceDrops){
    let age=t-d.hit,fall=max(0,age-d.hold)*d.speed;
    if(age<-.14||age>4.4)continue;
    let distance=fall*24+fall*fall*77,anchor=d.y*H, x=d.x+sin(fall*3)*d.drift, y=anchor+distance;
    if(y>H+110)continue;
    let opacity=cl((4.3-age)*1.6)*(mode==='boom'?1:.58);
    if(abs(d.x)<100&&y>catY-22&&y<catY+109)opacity*=.08;
    if(abs(y-tipY)<72||y<headerY+40)opacity*=.16;

    if(y<headerY+H*.086+42&&abs(x)<182)opacity*=.12;
    if(age<0){let progress=cl(1+age/.14);x*=progress;y=mix(matY,anchor,progress)}
    c.save();c.globalAlpha=opacity;
    if(distance>4){
      let length=min(distance,90),pts=[];
      for(let j=0;j<=8;j++)pts.push([x-d.drift*.37*sin(j*.4),y-j*length/8]);
      stroke(pts,10*d.size,'#fff3c242');stroke(pts,3*d.size,'#fffbe159')
    }
    let pulse=age<0?cl(1+age/.14):1+.32*Math.exp(-19*age)*sin(40*age);
    if(age>=0&&age<.24){
      c.globalAlpha=opacity*(1-age/.24);
      for(let j=0;j<6;j++){let a=j*TAU/6+d.angle,r=d.size*(15+age*73);oval(x+cos(a)*r,y+sin(a)*r,2.3,3.1,white)}
      c.globalAlpha=opacity;
    }
    draw(grainSprite,x,y,23*d.size*pulse,d.angle*max(0,1-fall*.43)+min(0,age)*13);
    c.restore()
  }
}
function deliver(eaten){
let hit=trial?!!shot?.hit&&bare&&!giant&&!eaten:yarnNeed?yarnGot===yarnNeed&&!giant&&!bare&&!eaten:duel?aim===0:meetsOrder(recipe,eaten);
// A steak skips every rice point and at least one cut. Pay the difference.
let tip=0;
if(hit){
 if(wantsFillet())tip+=100*cutPlan.length-strokesDone.reduce((total,line)=>total+line.score,0);
 if(bare)tip+=300;

}
secretHere=!trial&&secretTest(eaten);
verdict={hit,tip,text:trial?(hit?tr('공식 기록 ')+shot.distance.toFixed(1)+' m!':eaten?tr('선수 식단까지 드셨네요.'):!bare?tr('밥알을 끝까지 꾹 눌러 주세요.'):giant?tr('필렛도 썰어 주세요.'):tr('다시 던져 봐요!')):secretHere?tr('취향 발견!  ')+secrets[guest][0]:yarnNeed?(hit?tr('올 풀리지 않게 묶어 갈게요.'):eaten?tr('뜨개실까지 드셨네요…'):giant?tr('통필렛은 너무 무거워요.'):bare?tr('밥에 실을 고정해야 해요.'):yarnGot+tr('코네요. ')+yarnNeed+tr('코로 다시 뜰게요.')):reply(eaten,hit)};
if(hit){
 stars+=300+tip;bell();sparkle(0,matY);
 if(guest===2){sfx(0,3900,.07,.2,'sine',.32);sfx(0,3200,.08,.15,'sine',.44)}
}else sfx(320,130,.29,.09,'triangle',.32);
servePull=drag?cl((drag.Y-drag.y)/75,eaten?-1:0,eaten?0:1):0;goto(eaten?'gulp':'sent');
if(eaten){self++;sfx(0,1620,.22,.36);sfx(270,58,.19,.2,'triangle');sfx(0,2200,.13,.17,'sine',.23)}
else{served++;if(fur||hairball)furCount++}
row.push({guest,hit,k,yarnGot,yarnNeed,secretHere,dusted,coat:coatId,eaten,botch,ok,bare,hairball,giant,mastery,fur:fur&&!eaten})}
function closing(){
let review=self===3?tr('“오늘도 사장님이 잘 드시는 걸 보고 갑니다.”'):furCount?tr('“지난번보다 털이 적게 들어갔어요.”'):boom?tr('“밥알이 이렇게 가벼울 수가 있나요?”'):self?tr('“사장님이 먼저 맛을 보시니 안심이 돼요.”'):good>=8?tr('“이 집은 밥알이 살아 있어요.”'):tr('“정말이지, 손맛 하나는 일품입니다.”');
if(served===3&&furCount&&day%3===2)review=tr('“저번에 먹은 털이랑 결이 달라요.”');if(boom>1&&served)review=tr('“천장에 붙은 것도 제 건가요?”');
if(row.some(o=>o.hairball&&!o.eaten))review=tr('“와사비가 골골거려요.”');
if(row.some(o=>o.bare&&!o.eaten))review=tr('“밥은 따로 오나요?”');
if(row.some(o=>o.giant&&!o.eaten))review=tr('“젓가락 두 벌로 들었습니다.”');
if(row.some(o=>o.giant&&o.bare&&!o.eaten))review=tr('“포크랑 빗 좀 주세요.”');
let satisfied=row.filter(a=>a.hit).length;
if(satisfied===3)review=tr('“뭐야, 여기 주문대로도 해 주잖아.”');
if(!satisfied)review=tr('“주문은 왜 받으신 거예요?”');
log.unshift({day,stars,satisfied,served,self,boom,review,accuracy:knifeAverage()});log=log.slice(0,30);
rememberShift();afterClose();bell()}
function update(dt){
if(mode==='pause'||document.hidden||sleeping||saveWarning)return;
age+=dt;timer-=dt;feedbackAge-=dt;shake=max(0,shake-dt*34);glow=max(0,glow-dt*3.7);release=max(0,release-dt*3);
for(let a of particles){a.life-=dt;a.y-=dt*a.v}particles=particles.filter(a=>a.life>0);
if(mode==='lick'&&age>=1.07&&!toast){stars+=150;announce(tr('위생 +50점!   손맛 +100점!'));sparkle(0,catY+55,27)}
if(mode==='lick'&&age>=2.57)goto('slice')
else if(mode==='slice'){
  let left=cutLimit-age;
  if(left<=0)outOfTime();
  else if(left<=2&&alarm!==Math.ceil(left)){
    alarm=Math.ceil(left);sfx(800,680,.096,.055)
  }
}
else if(mode==='sliced'&&slide&&!dusted&&age>=.71){
  dusted=true;stars+=30;shake=9;glow=.12;toast=tr('모래 튀김옷 +30점!');timer=1.4;
  buzz([25,45,15]);sfx(130,35,.22,.21,'triangle');sfx(0,3300,.39,.29);bell()
}
else if(mode==='sliced'&&age>(slide?1.95:giant?1.25:.88)){arm=-1;readyRice()}
else if(mode==='knead'&&drag&&force()>=1)punch()
else if(mode==='punch'&&age>=swingTime)explode()
else if(mode==='boom'){if(age>.57&&toast===''){
  if(trial){
    announce(giant?tr('필렛은 썰어 주세요!'):shot.hit?tr('밥알 착지 성공!'):shot.wall&&!shot.flank?tr('반사판을 거쳐 주세요!'):tr('밥알 장외 이탈!'));
    if(shot.hit&&!giant){sparkle(shot.target,matY-151);buzz(48)}
  }else announce(tr('공기 함유량 100%'))
}
if(age>=2.18){press=botch=release=0;plateOrder()}}
else if(mode==='plate'){
 if(giant&&!landed&&age>=(bare?.93:.72)){
    if(bare)sfx(0,4650,.83,.14);landed=true;shake=10;buzz(36);sfx(113,31,.43,.28,'triangle');sfx(0,470,.18,.36)
  }
 if(age>(bare?1.23:1.02))goto('finish')
}
else if(mode==='dress'&&age>(hairball?1.12:fur?.68:.29))goto('serve')
else if(mode==='serve'&&!duel&&age>5.1)deliver(true)
else if((mode==='sent'||mode==='gulp')&&age>2.64){if(practice){endPractice();return}if(replay){replayEnd();return}order++;if(order===3)closing();else prepare()}}
function pos(e){return [(e.clientX-innerWidth/2)/S,(e.clientY-off)/S]}
cv.onpointerdown=e=>{
if(!e.isPrimary||e.button!==0||sleeping||document.hidden||saveWarning)return;
if(mode==='title')return wakeBoss(...pos(e));
if(mode==='night')return nightInput(e);
if(mode==='folio')return Folio.down(e);
if(!e.isPrimary||e.button!==0||drag||!['groom','slice','knead','finish','serve'].includes(mode))return;
wake();let [x,y]=pos(e);cv.setPointerCapture(e.pointerId);
drag={x,y,X:x,Y:y,travel:0,id:e.pointerId,start:performance.now()};
if(mode==='groom'){arm=x>0?1:-1}
if(mode==='slice'){arm=x<0?-1:1;drag.path=[[x,y]];drag.samples=[];feedbackAge=0}
if(mode==='knead')feedbackAge=0};
cv.onpointermove=e=>{
if(!drag||drag.id!==e.pointerId)return;let [x,y]=pos(e);drag.X=x;drag.Y=y;if(mode==='night')return nightMove(x,y);if(mode==='folio')return Folio.move(x,y);
if(mode==='finish')drag.travel=max(drag.travel,hypot(x-drag.x,y-drag.y));
if(mode==='groom'&&(drag.y-y>90||drag.y-y>25&&hypot(x,y-catY-45)<52)){
goto('lick');for(let j=0;j<3;j++){sfx(0,1450,.18,.11,'sine',.17+j*.28);sfx(296,680,.122,.065,'triangle',.15+j*.28)}}
if(mode==='slice'){
  const push=pushFish();
  if(abs(push)>=1){
    slide=push;arm=push;giant=true;goto('sliced');lastSlash=-5;shake=5;toast=tr('…툭.');timer=.7;
    buzz(23);sfx(340,82,.26,.2,'triangle');sfx(0,1200,.16,.25);return
  }
  if(!push)slice()
}
if(mode==='serve'&&!duel&&abs(y-drag.y)>72&&abs(y-drag.y)>abs(x-drag.x)*.65)deliver(y<drag.y)};
cv.onpointerup=e=>{if(drag?.id!==e.pointerId)return;cv.onpointermove(e);if(!drag)return;
if(duel&&mode==='serve'){
 if(drag.y-drag.Y>=64){aim=aimAt();deliver(true)}else{feedbackAge=1;feedback=tr('위로 조금 더 길게 밀어요')}
}else if(mode==='finish')finishDish();else if(mode==='knead'){if(trial&&force()<1){drag=null;feedbackAge=.7}else knead()}else if(mode==='slice'){feedbackAge=.94;feedback=tr('점선 양 끝을 지나도록 길게!')}drag=null};
cv.onlostpointercapture=cv.onpointercancel=e=>{if(e.pointerId===drag?.id)drag=null};
window.onresize=resize;window.oncontextmenu=e=>e.preventDefault();

function tag(label,x,y,w,h=38,f=paper,n=16){
box(x-w/2-2,y-h/2,w+4,h+5,12,ink);box(x-w/2,y-h/2,w,h,10,f);english?fit(label,x,y,n,ink,w-12):txt(label,x,y,n,ink)}
function arc(x,y,r,a,b,f,w){if(!(r>0))return;c.strokeStyle=f;c.beginPath();c.arc(x,y,r,a*TAU-PI/2,b*TAU-PI/2);c.lineWidth=w;c.lineCap='round';c.stroke()}

function title(){
const language=english?'Korean':'English',ly=H*.954;
const selected=link(language,0,ly,120,44,changeLanguage);
Keys.steps(-55,ly-14,110,30,3,ink);
Keys.steps(-53,ly-12,106,25,3,selected?'#9e513e':wine);
Keys.label(language,0,ly,15,paper,90);
let b=H*.211;
c.save();c.translate(0,b);c.rotate(-.039);draw(titleArt,0,0,363);
for(let s of [-1,1]){star(s*168,-47+2*sin(t*2),8,ink);star(s*168,-47+2*sin(t*2),6,'#fff4a3')}
c.restore();
Studio.setTable(true);homeEffects();Folio.home();
for(let i=0;i<5;i++){let a=t*.55+i*.19,p=a%1;c.globalAlpha=.6*sin(p*PI);star(-110+i*55+sin(t+i)*5,H*.692-p*42,5,white)}c.globalAlpha=1;
if(Folio.unfinished())button(tr('마지막 장 이어보기'),0,H*.867,267,54,()=>{enterShift();Folio.open(6,'title')});
else button(day===1?tr('영업 시작'):dayLabel(day)+tr('일차 영업 시작'),0,H*.867,day===1?218:263,56,start);
button(tr('사장님 옷장'),min(W/2-34,286),headerY,50,50,openCloset,'hanger');
button(tr('단골수첩'),0,headerY,128,36,()=>goto('book'),false,true);
if(invited()||podiumReady()&&diary.podium==null)star(61,headerY-15,9,gold);
button(tr('영업 일지'),-min(W/2-34,286),headerY,50,50,()=>goto('log'),'log');
if(newNight()>=0)star(-min(W/2-34,286)+19,headerY-17,8+sin(4*t),gold)
}
function hint(s,subtitle){
let y=tipY;
box(-170,y-36,340,77,17,'#461c23b5');box(-170,y-39,340,75,17,'#422236');box(-167,y-36,334,69,15,'#62333a');box(-165,y-34,330,65,14,'#412035');
if(english){fit(s,0,y-13,19,white,313);fit(subtitle,0,y+13,14,'#ffda9e',312);return}
txt(s,0,y-13,19,white);txt(subtitle,0,y+13,14,'#ffda9e',700)}
function handArrow(x,y,up=true){
let a=(t*1.2)%1;c.globalAlpha=.35+.65*sin(PI*a);
let s=up?-1:1;for(let i=0;i<2;i++){let Y=y+s*(30*a+11*i);stroke([[x-8,Y],[x,Y+s*7],[x+8,Y]],7,wine);stroke([[x-8,Y],[x,Y+s*7],[x+8,Y]],3.5,white)}c.globalAlpha=1}
function foodCut(){
  let y=matY,n=strokesDone.length,line=cutPlan[n],dt=t-lastSlash;
  if(slide&&mode==='sliced'){floorShow();return}
  if(giant){
    hint(tr('통째로 갑니다'),tr('칼질은 여기까지  ·  필렛 한 판 준비 완료'));
    return
  }
  if(wantsFillet()&&!n){fishCue();return}
  if(line){
    let X=d=>targetX(line,d);
    let guide=[[X(-61),y-61],[X(60),y+60]];
    stroke(guide,7,'#52243c9c');c.setLineDash([7,6]);stroke(guide,3,'#fffbd6');c.setLineDash([]);
    for(let a of [-61,60]){oval(X(a),y+a,6,6,ink);oval(X(a),y+a,4,4,mint)}
    if(!drag){if(!wantsFillet())handArrow(line.x,y-25,false)}
    else {
      let trail=drag.path;
      if(trail.length>1){stroke(trail,6,'#411733ad');stroke(trail,3,abs(drag.X-X(drag.Y-y))<20?mint:white)}
    }
  }
  if(dt<.25&&n&&strokesDone[n-1].score<90){let mark=strokesDone[n-1];
    c.globalAlpha=cl(1-dt/.25);
    for(let j of [-1,0,1])stroke([-94,94].map(a=>[targetX(mark,a)+j*10,y+a]),j?2:5,white);
    c.globalAlpha=1}
  let title=mode==='sliced'?tr('회 손질 완료'):feedbackAge>0?feedback:cuts[k]+tr(' 썰기   ')+n+' / '+cutPlan.length;
  if(mode==='sliced')hint(title,tr('평균 정확도  ')+round(precision())+'%');
  else{
    let left=max(0,cutLimit-age),clr=left>2?mint:'#ff9968';
    hint(title,'');
    txt(wantsFillet()?tr('칼질을 멈추고 기다려요'):tr('두 점을 이어 슥!'),-68,tipY+10,14,'#ffda9e',700);
    txt((Math.ceil(left*10)/10).toFixed(1)+tr('초'),108,tipY+10,15,clr);
    box(-131,tipY+23,262,5,3,'#805062');box(-131,tipY+23,262*left/cutLimit,5,3,clr)
  }
}
function garnishPrompt(){
  const dx=drag?drag.X-drag.x:0,dy=drag?drag.Y-drag.y:0;
  const pick=drag?motion(dx,dy):'';
  const title=feedbackAge>0&&!drag?feedback:pick==='ball'?tr('수제 헤어볼 한 알'):pick==='strand'?tr('털 한 올'):pick==='plain'?tr('고명 없이 마무리'):tr('고명을 올릴까요?');
  hint(title,'');
  for(let [j,label,id] of [[-1,tr('털 한 올'),'strand'],[0,tr('생략'),'plain'],[1,tr('헤어볼'),'ball']]){
    const x=j*107,Y=tipY+14,C=pick===id?mint:'#ffda9e',u=x-30;
    if(j===0){oval(u+6,Y,8,8,C);oval(u+6,Y,6,6,wine);oval(u+6,Y,3,3,C)}
    else{
      c.save();c.translate(u,Y);if(j===1)c.rotate(PI/2);
      const a=10+1.7*sin(6*t);
      stroke([[-a,0],[a,0]],2.3,C);
      for(let d of [-1,1])stroke([[(a-4)*d,-4],[a*d,0],[(a-4)*d,4]],2.3,C);
      c.restore()
    }
    txt(j?label:tr('톡 · 생략'),x+12,Y,14,C)
  }
  if(drag&&hypot(dx,dy)>9){
    stroke([[drag.x,drag.y],[drag.X,drag.Y]],7,wine);
    stroke([[drag.x,drag.y],[drag.X,drag.Y]],3,pick?mint:paper);
    oval(drag.X,drag.Y,5,5,white)
  }
}
function work(){
let y=matY;
if(duel&&['serve','gulp'].includes(mode))twins();
Studio.setTable();
Juice.paint();
let kneading=mode==='knead',washing=mode==='groom'||mode==='lick',plating=mode==='plate';
if(washing){
if(mode==='groom'){if(!drag){Juice.guide();firstReceipt()}hint(tr('요리 전에는 손을 깨끗이'),tr('도마에서 위로 쓸어 올려 주세요'))}
else hint(tr('꼼꼼하게, 발가락 사이까지'),tr('오늘도 정성을 다해 준비해요'))
}else if(mode==='slice'||mode==='sliced'){
foodCut()}
else if(kneading||mode==='punch'){
  const smash=(recipe===1&&giant)||(recipe===4&&!giant);
  if(!trial)hint(smash?tr('밥알이 사라질 때까지'):tr('꾹꾹이  ')+press+' / 3',
       smash?tr('앞발에 힘을 끝까지 주세요'):tr('꾹 누르다가 사장님이 웃으면 떼세요'));
  if(trial){riceTrack();meetHint()}
  if(mode==='knead'&&!drag&&!trial&&feedbackAge>0)txt(feedback,0,y-124,18,white,800,5)
}else if(mode==='boom'){
let a=cl(age*2.3);
if(a<1){
for(let i=0;i<34;i++){let r=TAU*i/34,b=83+300*a;
stroke([[cos(r)*b,y+sin(r)*b],[cos(r)*750,y+sin(r)*750]],i%2?2:7,'#fff5cbce')}
arc(0,y,10+420*a,0,1,white,12*(1-a)+1)}

if(trial){riceTrack();meetHint()}else hint(tr('밥알 사이에 공기를 넣었어요'),tr('밥알이 전부 빠져나갔어요'))
}else{
let eaten=mode==='gulp',sent=mode==='sent';
if(plating){
 if(giant)hint(dish()+'!',bare?tr('밥은 따로 흩어 드렸어요'):tr('한 점으로 배불리 드세요'));
 else if(bare)hint(tr('오늘의 특선 사시미'),tr('밥은 따로 흩어 드렸어요'));
 else hint(tr('마지막 한 점까지 정성껏'),tr('결을 살려 사뿐히 올려요'))
}
if(mode==='finish'){if(yarnNeed)yarnGuide();else garnishPrompt()}
if(mode==='dress'&&yarnNeed)hint(yarnGot===yarnNeed?tr('딱 맞는 길이!'):tr('실 길이가 달라요'),yarnGot+tr('코  ·  주문은 ')+yarnNeed+tr('코'));else if(mode==='dress')hint(hairball?(age<.34?tr('케헥, 켁…'):tr('수제 헤어볼 한 알')):fur?tr('털 한 올, 살포시'):tr('깔끔하게 완성!'),
   hairball?tr('오늘 아침부터 준비했어요'):fur?tr('사장님이 직접 뽑았습니다'):tr('털 한 올도 허락하지 않아요'));
if(duel&&(mode==='serve'||eaten))duoHint();
else if(mode==='serve'){if(!drag)handArrow(0,recipe===2?y-(giant?92:67):y+(giant?47:22),recipe===2);c.save();if(drag)c.globalAlpha=cl(1-(drag.Y-drag.y)/65,.08,1);hint(dish()+tr('  ·  숙련도 ')+mastery+tr('점'),recipe===2?tr('위로 밀거나 기다리면 사장님이 냠!'):tr('아래로 밀어 서빙  ·  위로 밀어 시식'));box(-140,tipY+22,280*(1-age/5.1),4,2,gold);c.restore()}
if(!duel&&(sent||eaten)){
 let title=eaten?tr('사장님이 드셨어요'):dish()+tr(' 서빙');
 hint(title,trial?(verdict.hit?tr('탄수화물 멀리뛰기  ·  명중!'):tr('사건 앨범에서 재도전 가능')):secretHere?tr('숨은 취향 발견  ·  호감도 +½'):yarnNeed?(verdict.hit?tr('목도리에 ')+yarnGot+tr('코 추가!'):ticket.goal):verdict.hit?[tr('털 한 올 없는 완벽한 한 점!'),tr('백상무의 특별 팁  +')+verdict.tip+tr('점'),tr('오늘도 먹방 직관 성공!'),tr('대왕 한 점  ·  특별 팁 +')+verdict.tip+tr('점'),tr('밥알 장외 홈런  ·  팁 +')+verdict.tip+tr('점'),tr('털 한 올 채취 완료'),tr('수제 실타래 한 뭉치 완성!')][recipe]:ticket.goal)
}}
if(glow>0){rect(-W/2,0,W,H,'rgba(255,250,221,'+glow*.85+')')}
if(mode==='boom'&&age<.1){c.save();c.globalCompositeOperation='saturation';rect(-W/2,catY+80,W,H,'#888');c.restore()}
for(let a of particles)star(a.x,a.y,6*cl(a.life*4),white);
guestBar();
let hx=headerY;
tag((replay?tr('다시'):dayLabel(day)+tr('일차'))+'   ·   '+cuts[k]+'   '+(order+1)+'/3',-95,hx,164,38,paper,15);tag(stars+tr(' 점'),53,hx,114,38,paper,16);
if(['groom','slice','knead','finish','serve'].includes(mode))button(tr('일시정지'),150,hx,50,50,pause,'pause')}
function menu(){
let y=H*.5;
rect(-W/2,0,W,H,'#241124ad');
let h=mode==='pause'?328:508;
box(-176,y-h/2-4,352,h+13,24,ink);box(-172,y-h/2,344,h+5,21,'#da9457');box(-172,y-h/2,344,h,21,paper);
c.save();c.translate(0,y);
if(mode==='pause'){
Studio.portrait(0,-89,115,'blink');speaker(117,-112);
txt(tr('잠시 쉬는 중'),0,-17,22);
button(tr('계속하기'),0,43,198,37,()=>{mode=resumeState;last=performance.now()});
button(tr('영업 중단'),0,101,198,37,()=>{replay=false;goto('title')},false,true)}
else if(mode==='log'){
txt(tr('영업 일지'),0,-205,25);button(tr('닫기'),126,-209,50,50,()=>goto('title'),'close');
if(!log.length){Studio.portrait(0,-44,155,'wink');txt(tr('아직 첫 손님을 기다리고 있어요.'),0,58,16);button(tr('영업 시작'),0,172,235,51,start)}
else{
txt(tr('최근 ')+min(log.length,6)+tr('일의 기록'),0,-167,15,wine);
log.slice(0,6).forEach((l,i)=>{let y=-124+i*50;rect(-144,y-25,288,1,'#d8ac7c');txt(dayLabel(l.day)+tr('일'),-117,y,16);txt(l.satisfied==null?tr('판매 ')+l.served+tr('  시식 ')+l.self:tr('주문 성공 ')+l.satisfied+' / 3',-15,y,15);txt(l.stars+tr('점'),137,y,16,red,700,0,'right')});
button(tr('마감 뒤 한 컷'),0,191,248,44,()=>openNights('log'));
if(newNight()>=0)star(113,168,10,red)}}
else{
let l=log[0];txt(dayLabel(day)+tr('일차 영업 마감'),0,-209,24);row.forEach((r,i)=>{
 const x=(i-1)*96;
 draw(faces[r.guest][r.hit?1:2],x,-151,74);
 box(x-37,-119,74,23,9,r.hit?'#287462':wine);
 txt(guests[r.guest].name+(r.hit?' ♥':' …'),x,-108,13,white)
});
txt(stars+tr(' 점'),0,-69,26,red);
txt(tr('주문 성공 ')+l.satisfied+tr(' / 3     ·     사장님 시식 ')+self+tr('접시'),0,-30,16);
txt(tr('칼질 ')+knifeAverage()+tr('%   ·   꾹꾹이 ')+good+tr('회   ·   폭발 ')+boom+tr('회'),0,11,15,wine);
rect(-136,38,272,1,'#dbad7a');txt(tr('단골손님의 한마디'),0,63,15,red);
if(english)fit(l.review,0,90,15,wine,298);else txt(l.review,0,90,l.review.length>22?13:15,wine,700,0,'center','serif');
if(newNight()>=0){
 button(tr('마감 뒤 한 컷'),0,139,230,39,()=>openNights('close'));star(108,112,9,gold);
 button(tr('다음 날 영업'),-78,205,144,38,start);button(tr('처음으로'),78,205,144,38,()=>{day=log[0].day+1;goto('title')},false,true)
}else{button(tr('다음 날 영업'),0,153,198,37,start);button(tr('처음으로'),0,211,198,37,()=>{day=log[0].day+1;goto('title')},false,true)}}
c.restore();for(const b of buttons)b.y+=y}
let last=0;
function loop(now){
if(sleeping||document.hidden){last=now;requestAnimationFrame(loop);return}
let dt=cl((now-last)/1000,0,.18);last=now;
if(mode!=='pause'&&!saveWarning)t+=dt;
update(dt);buttons=[];c.save();if(shake)c.translate((random()-.5)*shake,(random()-.5)*shake);
scenery();if(mode==='folio')Folio.screen();else if(mode==='night')nightPlay();else if(mode==='nights')nightShelf();else if(['book','profile','scene','talk','album'].includes(mode))storyScreen();else if(mode==='title')title();else if(mode==='closet')wardrobe();else if(['log','pause','close'].includes(mode))menu();else work();c.restore();glass();
if(saveWarning)saveNotice();
ui();mixBGM(dt);requestAnimationFrame(loop)}
resize();bg.onload=loadGame;bg.src='port.png'
