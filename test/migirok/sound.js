import {rate,leaves,crunch,giggles,bark} from './foley.js'
const bank={grass:[],glass:[],laugh:[],bark:[]}
let uiBus
const builders={grass:leaves,glass:crunch,laugh:giggles,bark}
function clip(name,i){
 if(!bank[name][i]){
  const data=builders[name](i),b=ctx.createBuffer(1,data.length,rate)
  b.copyToChannel(data,0);bank[name][i]=b
 }
 return bank[name][i]
}
// Do not synthesize nine field effects in the menu click handler.
function prime(names){
 if(!names?.length)return
 const tasks=names.flatMap(name=>Array.from({length:name==='bark'?4:3},(_,i)=>()=>clip(name,i)))
 const idle=window.requestIdleCallback?fn=>window.requestIdleCallback(fn,{timeout:520}):fn=>setTimeout(fn,64)
 function run(){tasks.shift()();if(tasks.length)idle(run)}
 idle(run)
}
function sample(name,i,v,p,delay=0,speed=1){
 const source=ctx.createBufferSource(),pan=ctx.createStereoPanner()
 source.buffer=clip(name,i);source.playbackRate.value=speed
 pan.pan.value=p
 source.connect(pan);pan.connect(gain(v,send))
 source.start(ctx.currentTime+delay)
}
export function uiClick(action){
 openAudio()
 if(!ctx)return
 const parent=send;send=uiBus
 try{
  const open=action==='menu'||action==='go',close=action==='resume'||action==='quit'
  noise(1250,.092,.042,0,0,1.1)
  tone(open?440:close?380:540,.002,.078,.055,0,0,open?1.27:.61)
  if(open||close)tone(open?690:245,.004,.105,.034,.043,0,.91)
 }finally{send=parent}
}
let ctx,out,air,send,wet,reverb,buf,room=0,hr=16,flip=1
const R=Math.random
function gain(val,dest){let g=ctx.createGain();g.gain.value=val;g.connect(dest);return g}
function openAudio(){
 if(ctx){if(ctx.state==='suspended')ctx.resume();return}
 if(!window.AudioContext&&!window.webkitAudioContext)return
 ctx=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();let c=ctx.createDynamicsCompressor();c.connect(ctx.destination);uiBus=gain(.74,c);out=gain(0,c);send=gain(1,out)
 buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);let a=buf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1
}
export function startSound(samples){
 openAudio()
 if(!ctx||air)return
 prime(samples)
 wet=gain(.25,out);reverb=ctx.createConvolver();reverb.connect(wet);send.connect(reverb)
 let ir=ctx.createBuffer(2,ctx.sampleRate*2,ctx.sampleRate)
 for(let i=0;i<2;i++){let a=ir.getChannelData(i);for(let j=0;j<a.length;j++)a[j]=(R()*2-1)*(1-j/a.length)**5}
 reverb.buffer=ir;
 air=gain(.08,out)
 for(let f of [320,1200,3100]){let b=ctx.createBufferSource(),l=ctx.createBiquadFilter();b.buffer=buf;b.loop=true;l.type="bandpass";l.frequency.value=f;l.Q.value=1;b.connect(l);l.connect(gain(f==320?1:f==1200?.17:.045,air));b.start(0,R()*3)}
 setInterval(()=>{if(ctx.state!='running'||out.gain.value<.01||document.hidden)return;let p=R()*2-1;if(room==0){let f=hr>=19||hr<6?3900:2350+R()*700;for(let j=0;j<(hr>=19?6:2);j++)tone(f+(j%2)*186,.025,hr>=19?.045:.13,.016,j*(hr>=19?.085:.18),p,hr>=19?1:1.22)}
 else if(room==3&&R()<.67)tone(650+185*R(),.002,.16,.045,0,p,2.2)},2550)}
export function mute(v){if(ctx)out.gain.setTargetAtTime(v?0:.69,ctx.currentTime,.04)}
export function ambient(a,t){room=a;hr=t;if(!air)return;weatherAudio(rainLevel);air.gain.setTargetAtTime([.115,.034,.055,.018,.021,0][a],ctx.currentTime,.29);wet.gain.setTargetAtTime([.015,.35,.55,.62,.48,.012][a],ctx.currentTime,.22)}
function play(source,target,attack,len,v,delay,p){let t=ctx.currentTime+delay,g=ctx.createGain(),pan=ctx.createStereoPanner();pan.pan.value=p;target.connect(g);g.connect(pan);pan.connect(send);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+attack+len);source.start(t);source.stop(t+attack+len+.01)}
function tone(f,att,len,v,d,p,end=.78){if(!ctx)return;let b=ctx.createOscillator();b.frequency.setValueAtTime(f,ctx.currentTime+d);b.frequency.exponentialRampToValueAtTime(f*end,ctx.currentTime+d+len*.62);play(b,b,att,len,v,d,p)}
function noise(f,v,l,d,p,q=.78){if(!ctx)return;let b=ctx.createBufferSource(),filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f*(.86+R()*.28);filter.Q.value=q;b.buffer=buf;b.playbackRate.value=.85+R()*.3;b.connect(filter);play(b,filter,.005,l,v,d,p)}
export function tick(){noise(2300,.18,.07,0,0);tone(630,.002,.066,.08,.04,0)}
export function step(m,speed){
 if(!ctx)return;let p=(flip*=-1)*.18,v=.68*speed+.29,f=115+R()*32;
 if(m==='damp'){noise(228,.25*v,.18,0,p);splash(.026,p,v*.49);return}
 if(m==='water'){splash(0,p,v);return}
 if(m==='grass'||m==='glass'){
   let g=m==='grass'
   sample(m,Math.floor(R()*3),v*(g?.31:.47),g?flip*.42:p,0,.88+R()*.22)
   if(g)sample(m,Math.floor(R()*3),v*.126,-flip*.55,.093,.68+R()*.12)
   else noise(225,.49*v,.18,.002,p,.57)
   return
 }
 if(m==='gravel')v*=.56
 tone(f,.005,.17,.17*v,0,p,.38);noise(280,.42*v,.19,0,p);noise(550,.19*v,.14,.09,p)
 if(m=='gravel'){for(let j=0;j<11;j++)noise(900+R()*3900,(.03+R()*.065)*v,.07,R()*.18,p+R()*.6-.3)}
 else if(m=='metal'){for(let h of [260,575,1220,1630])tone(h,.002,.46,.052*v,0,p,.993);noise(2100,.15,.13,0,p)}
 else if(m=='wood'){tone(182,.004,.22,.095*v,.015,p,.84);if(R()<.29)tone(360+R()*150,.04,.28,.024,.07,p,1.38)}
 else {noise(m=='tile'?2400:1450,.14*v,.13,.016,p);noise(3300,.043*v,.19,.098,p)}
}

let rainBus,rainLevel=0,eventsBus
export function weatherAudio(value){
 rainLevel=value
 if(!ctx)return
 if(!rainBus){
  rainBus=gain(0,out)
  for(let f of [720,3400,6600]){
   let b=ctx.createBufferSource(),s=ctx.createBiquadFilter()
   s.type='bandpass';s.frequency.value=f;s.Q.value=.58;b.buffer=buf;b.loop=true
   b.connect(s);s.connect(gain(f==720?.75:.38,rainBus));b.start(0,R()*3)
  }
 }
 rainBus.gain.setTargetAtTime(value*(room===5?0:room===0?.17:room===3?.04:.062),ctx.currentTime,.2)
}
export function stopEvent(){
 if(!ctx||!eventsBus)return
 let old=eventsBus;eventsBus=null
 old.gain.setTargetAtTime(0,ctx.currentTime,.012)
 setTimeout(()=>old.disconnect(),110)
}
export function incident(id){
 if(!ctx)return
 stopEvent()
 let parent=send
 eventsBus=gain(.54,(id==="relief"||id==="rescue"||id==="lastcall"||id==="homeward")?uiBus:parent);send=eventsBus
 try{
 signals(id)
 if(id==='tether'||id==='lead'||id==='latch'){
  for(let j=0;j<5;j++)noise(1860+j*310,.12,.14,j*.104,-.38+j*.15,4)
  tone(id==='latch'?310:1180,.01,.49,.058,.46,.24,.8)
  if(id==='lead')callDog(3,.32,-.47,.89,.91,send,1480)
 }
 if(id==='china'||id==='homeward'){
  for(const d of [.05,.46,.87])for(const f of [873,1541,2322])tone(f,.002,.43,.048,d,-.22,.998)
  for(let j=0;j<4;j++){noise(611,.07+.024*j,.15,1.38+j*.51,.66-.14*j);tone(175,.003,.12,.082,1.38+j*.51,.66-.14*j,.61)}
 }
 if(id==='canvas'||id==='october'){
  for(let j=0;j<6;j++)noise(id==='canvas'?570:2400,.1,.34,j*.126,-.45+.15*j)
  if(id==='canvas')callDog(1,.25,.04,1.33,.87,send,1200)
 }
 if(id==='receiver'||id==='lastcall'){
  for(const f of [439,487])tone(f,.04,.81,.076,.06,-.13,1)
  noise(1470,.078,1.85,.68,.04,1.4)
  noise(477,.24,.11,.77,.04)
 }
 if(id==='june')for(let j=0;j<3;j++)noise(2860,.108,.28,.19*j,.12,.86)
 if(id==='shoes'||id==='scrub'){splash(.09,-.52,.54);splash(.54,.52,.48)}
 if(id==='barber'){noise(780,.18,.77,.06,.3);tone(434,.12,.46,.046,.13,.31,.52)}
 if(id==='pump'){noise(170,.27,1.4,.08,-.2);tone(94,.03,1.91,.19,.19,.04,.41)}
 if(id==='relief'){
  for(const d of [.25,1.05])for(const [f,v] of [[403,.11],[982,.048],[1381,.027]])tone(f,.003,2.2,v,d,.19,.998)
  for(let n=0;n<2;n++)for(let i=0;i<9;i++)tone(i%2?851:677,.003,.165,.034,3.55+n*.79+i*.056,-.38,.996)
 }
 if(id==='bell')for(let d of [0,.53,1.07,1.62]){noise(975,.12,.31,d,.35);tone(681,.028,.25,.032,d,.3,1.46)}
 if(id==='bridge'){
  noise(355,.3,.36,.04,-.24)
  for(const [freq,vol] of [[403,.17],[982,.073],[1381,.046],[2127,.034]])tone(freq,.003,2.3,vol,.2,-.33,.998)
  noise(1190,.11,1.38,.93,.58)
 }
 if(id==='line')for(let i=0;i<26;i++){
  const d=.076*i,p=Math.sin(i*.39)*.55
  noise(210+i*26,.127,.54,d,p);tone(142+R()*280,.017,.136,.023,d,p,2.13)
 }
 if(id==='hatch'){
  tone(232,.26,.76,.088,0,.22,2.47);noise(1800,.14,.41,.14,.26)
  noise(230,.78,.77,.96,0);noise(1700,.37,.31,.966,.13)
  for(let f of [87,173,395])tone(f,.002,.94,.16,.96,0,.77)
 }
 if(id==='boots')for(let i=0;i<6;i++){
  let d=i*.344,p=i*.24-.47
  noise(254,.47-i*.046,.21,d,p);noise(1800,.154,.17,d+.087,p);tone(114,.02,.125,.11,d,p,.58)
 }
 if(id==='clock')for(let d of [.12,.85,1.03]){noise(1480,.36,.12,d,-.32);tone(233,.006,.17,.158,d,.06,.49);noise(2337,.11,.42,d+.065,.21)}
 if(id==='date'){
  for(let j=0;j<7;j++)noise(1800+j*165,.14,.21,.08+j*.17,-.6+j*.05)
  tone(832,.005,.89,.065,1.33,.3,.997)
 }
 if(id==='laugh'){
  for(let i=0;i<3;i++)sample('laugh',i,[.40,.32,.26][i],(i-1)*.61)
  for(let d of [1.88,2.08]){noise(1800,.32,.10,d,.25);noise(770,.28,.16,d+.013,.1)}
 }
 if(id==='prayer')for(let j=0;j<4;j++){let f=[196,246.94,293.66,392.5][j];tone(f,.29,1.9,.062,j*.14,j*.4-.6,.985);tone(2.01*f,.35,1.6,.018,j*.18,j*.4-.58,1.01)}
 if(id==='heel')for(let i=0;i<8;i++){let j=i<4?i:7-i,d=i*.275;noise(1600,.26,.116,d,(j-1.5)*.45);tone(229-j*22,.004,.26,.13,d,(j-1.5)*.45,.6)}
 if(id==='keys')for(let j=0;j<3;j++){let f=[110,146.8,103.82][j],d=.42*j;for(let h of [1,2,3.01,5.04])tone(f*h,.005,2.35/h,.12/h,d,-.45,.997);noise(650,.09,.17,d,-.45)}
 if(id==='loop'){noise(380,.29,1.2,0,0);tone(664,.25,1.65,.034,0,-.4,.26);for(let j=0;j<5;j++)noise(3600,.079,.18,1.35+j*.13,.3)}
 }finally{send=parent}
}

// The valley stays audible in free exploration. Story signals duck it briefly.
let villageBus,nextBark,quietUntil=0
function voice(i,vol,pan,d,speed,dest,cutoff){
 const source=ctx.createBufferSource(),position=ctx.createStereoPanner(),low=ctx.createBiquadFilter()
 source.buffer=clip('bark',i);source.playbackRate.value=speed
 low.type='lowpass';low.frequency.value=cutoff;low.Q.value=.52
 position.pan.value=pan
 source.connect(low);low.connect(position);position.connect(gain(vol,dest))
 source.start(ctx.currentTime+d)
}
function callDog(i,vol,pan,d,speed,dest,cutoff=4100){
 voice(i,vol,pan,d,speed,dest,cutoff)
 voice(i,vol*.168,-pan*.69,d+.163,speed*.989,dest,1200)
 voice(i,vol*.059,pan*.59,d+.298,speed*1.014,dest,845)
}
export function dogPlacement(p,source,inside){
 const dx=source[0]-p.x,dz=source[1]-p.z,dist=Math.hypot(dx,dz)
 const pan=.91*(dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw))/Math.max(2,dist)
 const vol=(inside?.54:1)*(.049+.145/(1+.074*dist))
 return {pan,vol,cutoff:inside?1020:1420+2350/(1+dist*.073)}
}
export function villageAmbience(p,on){
 if(!ctx)return
 if(!on){
  if(villageBus){
   const old=villageBus
   old.gain.cancelScheduledValues(ctx.currentTime)
   old.gain.setTargetAtTime(0,ctx.currentTime,.04);setTimeout(()=>old.disconnect(),205)
   villageBus=null
  }
  return
 }
 let now=ctx.currentTime
 if(!villageBus){
  villageBus=gain(1,out);villageBus.connect(reverb)
  nextBark=now+1.23
 }
 if(now<nextBark||now<quietUntil||ctx.state!=='running')return
 const {vol,pan,cutoff}=dogPlacement(p,p.z>7?[-12,-4]:R()<.5?[-21,-12]:[9,-29],!!room)
 const speed=.88+R()*.16,i=Math.floor(R()*4)
 callDog(i,vol,pan,0,speed,villageBus,cutoff)
 if(R()<.75)callDog((i+1)%4,vol*.83,pan,.36+R()*.18,speed*.99,villageBus,cutoff)
 if(R()<.23)callDog((i+2)%4,vol*.62,pan,1.11+R()*.26,speed*.96,villageBus,cutoff)
 nextBark=now+7.9+R()*9.1
}
function splash(d,p,v){
 noise(326,.29*v,.36,d,p,.61)
 noise(1430,.143*v,.31,d+.043,p,.49)
 for(let j=0;j<10;j++)tone(250+R()*714,.005,.066,.017*v,d+.01+R()*.17,p+.19*(R()-.5),1.65)
}
function signals(id){
 if(villageBus){
  const t=ctx.currentTime
  villageBus.gain.cancelScheduledValues(t)
  villageBus.gain.setTargetAtTime(0,t,.016)
  villageBus.gain.setTargetAtTime(1,t+3.2,.21)
  quietUntil=t+4.65
 }
 if(id==='rag'||id==='rescue'){
  const d=id==='rescue'?1.2:0
  if(d){noise(1600,.082,.79,0,.4,.49);noise(416,.145,.69,.28,.2)}
  tone(1820,.033,.46,.064,d+.066,-.21,1.073)
  tone(1905,.049,.44,.026,d+.084,.1,1.064)
  noise(2120,.082,.53,d+.076,-.1,2.4)
  callDog(0,.37,-.41,d+.84,.96,send)
  callDog(1,.35,-.33,d+1.36,.94,send)
 }
 if(id==='gate'){
  for(let t of [.05,.61,1.19,1.65]){
   noise(1420,.32,.24,t,-.44)
   for(let f of [422,813,1742])tone(f,.003,.38,.051,t+.018,-.45,.965)
  }
 }
 if(id==='tin'){
  noise(550,.19,.44,.04,-.09)
  tone(194,.07,.39,.055,0,-.25,2.6)
  for(let t of [.49,.568]){
   noise(220,.58,.74,t,0);noise(1630,.27,.33,t,.19)
   tone(106,.004,.73,.195,t,-.23,.45)
  }
  tone(432,.17,.92,.042,.75,-.21,.54)
 }
 if(id==='radio'){
  noise(1750,.39,2.42,0,.21,2);noise(682,.37,2.16,.06,.07)
  for(let i=0;i<4;i++){
   noise(349,.48,.26,.11+i*.431,-.3+i*.18)
   tone(138,.009,.197,.18,.13+i*.431,-.28+i*.18,.53)
  }
  tone(928,.003,.164,.062,1.91,.13,.962)
 }
 if(id==='spring')for(let i=0;i<4;i++)splash(.011+i*.45,i*.34-.54,1.13)
 if(id==='cellar'){
  noise(108,.96,1.97,.17,.13,.52)
  noise(684,.54,.51,.171,.2)
  for(let f of [62,91,138])tone(f,.014,1.41,.153,.175,-.31,.43)
  callDog(2,.46,.02,1.03,.95,send,1620);callDog(0,.47,-.12,1.57,.91,send,1820)
 }
}

export function officeSound(kind){
 openAudio()
 if(!ctx)return
 const parent=send
 send=uiBus
 try{
  if(kind==='desk'){
   noise(1300,.08,.11,0,-.3)
   for(let i=0;i<11;i++)noise(2800,.048,.044,.32+i*.154+R()*.075,.45)
   tone(120,.13,2.4,.028,.11,0,1)
  }else if(kind==='message'){tone(615,.008,.105,.049,0,.05,1.11);noise(750,.05,.086,0,0)}else if(kind==='phone'){
   // Single, soft bell with a short metallic decay.
   tone(784,.012,.84,.073,0,.07,1)
   tone(1569,.008,.52,.023,0,.07,1)
   tone(2187,.006,.21,.009,0,.07,1)
  }else if(kind==='cup'){
   for(let d of [0,.38]){noise(480,.13,.13,d,d-.2);tone(315,.004,.081,.046,d,0)}
  }else noise(kind==='word'?1950:750,.092,kind==='word'?.36:.13,0,0)
 }finally{send=parent}
}

// A pair of steps crosses the landing only after sustained walking, once per return.
let humLevel,previousBath,walked=0,still=0,echoed=false,nextDrip=0,hum
export function saunaAmbience(p,sector,phase,on){
 const last=previousBath;previousBath=p
 if(!ctx)return
 const t=ctx.currentTime
 if(!hum&&on){
  hum=gain(0,out)
  for(let f of [63,95,126.4]){
   const motor=ctx.createOscillator();motor.frequency.value=f
   motor.connect(gain(f===63?1:.34,hum));motor.start()
  }
 }
 const distance=Math.hypot(p.x-22,p.z-10)
 const level=on&&phase<2?.064*Math.max(0,1-distance/8):0
 if(hum&&humLevel!==level){hum.gain.setTargetAtTime(level,t,.24);humLevel=level}
 if(!on){walked=still=0;return}
 if(phase<2&&[3,5,8,9].includes(sector)&&t>=nextDrip){
  const pan=R()*1.42-.71
  tone(694+R()*330,.004,.27,.028,0,pan,1.86)
  noise(1400,.043,.13,.011,pan)
  nextDrip=t+1.83+R()*4.5
 }
 if(!last||echoed||phase<1||sector!==3){walked=still=0;return}
 const dl=Math.hypot(last.x-p.x,last.z-p.z)
 if(dl>.001){walked+=dl;still=0}
 else if(walked>2.1){
  if(!still)still=t
  if(t-still>.38){echoed=true;splash(0,-.41,.38);splash(.48,.32,.29)}
 }
}

globalThis.document?.addEventListener?.('hostaudio',e=>{
 if(!ctx)return
 if(e.detail)ctx.suspend().catch(()=>{})
 else if(!document.hidden&&ctx.state==='suspended')ctx.resume().catch(()=>{})
})
