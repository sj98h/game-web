// Build short, dry mono sources once. Reverb and stereo placement are handled by the scene.
export const rate=24000
const tau=2*Math.PI,R=Math.random,noise=()=>R()*2-1
function resonator(freq,width){
 const r=Math.exp(-Math.PI*width/rate),a=2*r*Math.cos(tau*freq/rate)
 let y1=0,y2=0
 return x=>{let y=(1-r)*x+a*y1-r*r*y2;y2=y1;y1=y;return y}
}
function mix(a,start,len,fn){
 let offset=Math.round(start*rate),n=Math.round(len*rate)
 for(let i=0;i<n&&i+offset<a.length;i++)a[i+offset]+=fn(i/n,i/rate)
}
function finish(a){
 let peak=.001
 for(let x of a)peak=Math.max(peak,Math.abs(x))
 for(let i=0;i<a.length;i++)a[i]=Math.tanh(1.5*a[i]/peak)*Math.min(1,i/48,(a.length-i)/80)
 return a
}
export function leaves(){
 const a=new Float32Array(rate*.68)
 // Bending stalks and two softer sweeps past clothing.
 for(let [at,len,freq,vol] of [[0,.18,225,.68],[.018,.39,1900,.78],[.16,.49,3550,.61]]){
  let bp=resonator(freq, .93*freq),p=R()*5
  mix(a,at,len,(u,t)=>bp(noise())*Math.sin(Math.PI*u)**1.65*vol*(.76+.15*Math.sin(73*t+p)+.09*Math.sin(168*t+p)))
 }
 for(let i=0;i<126;i++){
  let t=.015+.56*(R()+R())*.5,k=resonator(1400+R()*6250,1600+R()*2400),v=.22+R()*.62
  mix(a,t,.009+R()*.036,u=>v*k(noise())*Math.sin(Math.PI*u)*Math.exp(-3*u))
 }
 return finish(a)
}
export function crunch(){
 const a=new Float32Array(rate*.45)
 const low=resonator(178,230),body=resonator(570,420)
 mix(a,0,.19,u=>(2.3*low(noise())+body(noise()))*Math.exp(-6*u)*Math.min(1,60*u))
 // Fracture in two bursts, then grit dragged by the sole.
 for(let j=0;j<58;j++){
  let at=.004+(j<35?0:.081)+R()**2*.108,band=resonator(650+4200*R(),460+R()*1450),v=.36+R()*.68
  mix(a,at,.014+.03*R(),u=>band(noise())*v*Math.exp(-5*u))
 }
 for(let i=0;i<3;i++){
  let scrape=resonator([860,1850,3310][i],740+R()*460)
  mix(a,.09,.34,(u,t)=>scrape(noise())*Math.sin(Math.PI*u)**1.5*(.36+.22*Math.cos(115*t+4*Math.sin(54*t))+.09*noise()))
 }
 return finish(a)
}
export function giggles(k){
 const a=new Float32Array(Math.ceil(rate*1.87))
 const seq=[
 [[.01,.23,394],[.24,.166,468],[.409,.165,451],[.625,.196,383],[1.05,.24,482],[1.278,.19,462],[1.469,.179,405]],
 [[.19,.212,327],[.4,.166,382],[.56,.19,363],[.79,.245,315],[1.1,.17,399],[1.28,.157,408],[1.45,.23,347]],
 [[.55,.265,525],[.81,.16,558],[.98,.14,494],[1.13,.176,451],[1.37,.25,499],[1.63,.25,440]]
 ][k]
 for(let [at,dur,pitch] of seq){
  let open=k===1||R()>.54,phase=0,prev=0
  const formants=[resonator(open?1020:590,225),resonator(open?1650:2620,300),resonator(3510,390),resonator(4750,570)]
  mix(a,at,dur,(u,t)=>{
   const f=pitch*(.89+.26*Math.sin(Math.PI*Math.min(1,u*1.45))-.19*u+.014*Math.sin(61*t)+.012*noise())
   phase=(phase+f/rate)%1
   const pulse=phase<.63?Math.sin(Math.PI*phase/.63)**2:0
   const breath=noise()*(.04+.29*Math.exp(-(((u-.10)*10)**2))+.14*u*u)
   const src=breath+(pulse-prev)*10*Math.min(1,Math.max(0,u-.085)*11)
   prev=pulse
   const voice=formants[0](src)+.77*formants[1](src)+.46*formants[2](src)+.23*formants[3](src)
   return voice*Math.sin(Math.PI*u)**.8*(1.18-.6*u)
  })
 }
 return finish(a)
}

// Short voiced burst with rough, alternating pulses and an aspirated tail.
export function bark(k){
 const len=[.31,.245,.39,.29][k],a=new Float32Array(Math.ceil(rate*len))
 const f0=[201,237,189,218][k],open=resonator(755,335),chest=resonator(420,228)
 const snarl=resonator(1450,490),air=resonator(2490,1380),rumble=resonator(276,133)
 let phase=0,prev=0,jitter=0,breathe=0
 mix(a,0,len,(u,t)=>{
  const mouth=Math.exp(-((u-.19)**2)*17)
  const f=f0*(.93+mouth*.62-.43*u+.077*Math.sin(154*t)+.037*Math.sin(238*t)+.052*jitter)
  const p=phase%1
  phase+=f/rate
  if(phase%1<p)jitter=noise()
  const pulse=p<.54?Math.max(0,Math.sin(p*Math.PI/.54))**1.75:0
  breathe=.83*breathe+.17*noise()
  const src=(pulse-prev)*11*(Math.floor(phase)%2?.54:1.22)*(1+1.4*breathe)*(1-.89*u)+noise()*(.26+.34*mouth+u*.45)
  prev=pulse
  const body=(.63+.28*mouth)*open(src)+(.93-.29*mouth)*chest(src)+.48*rumble(src)
  const y=body+.73*snarl(src)*mouth+.44*air(src)*(.83*mouth+.16)
  const env=Math.min(1,(u*13)**1.44)*Math.exp(-3.8*Math.max(0,u-.2))*(1-u**3)
  return Math.tanh(y*1.55)*env
 })
 return finish(a)
}
