'use strict';
// Native pixel art. Paint once on integer texels, then sample with nearest neighbour.
const Bits=(()=>{
 const K='#3e2134',B='#773746',W='#fff9e1',G='#ffcc5a',R='#ed4938';
 function tile(w,h,paint){
   return make(w,h,()=>{
     function point(x,y,col){rect(x,y,1,1,col)}
     function line(x,y,X,Y,col){
       let n=max(1,abs(X-x),abs(Y-y));
       for(let i=0;i<=n;i++)point(mix(x,X,i/n),mix(y,Y,i/n),col)
     }
     function disc(x,y,a,b,col){
       for(let i=-b;i<=b;i++){
         let r=floor((a+.33)*sqrt(1-(i/(b+.24))**2));
         rect(x-r,y+i,r*2+1,1,col)
       }
     }
     function mark(x,y,col){
       rect(x-2,y,5,2,col);rect(x-1,y-1,3,3,col);rect(x-4,y-2,2,2,col);
       rect(x+3,y-2,2,2,col);rect(x-1,y-4,2,2,col);point(x+1,y-4,col);point(x+1,y-3,col)
     }
     paint(point,line,disc,mark)
   })
 }
 function put(s,x,y,w,h=w*s.height/s.width){
   c.drawImage(s,round(x-w*.5),round(y-h*.5),round(w),round(h))
 }
 const dye=[
  ['#87374d','#b54260','#e35b72','#fc8390','#ffb1af','#ffe4ce'],
  ['#28504d','#44724d','#72a949','#abcf5a','#d0e478','#fbf69b'],
  ['#953a2d','#c45d24','#ee8b21','#ffb137','#ffdc69','#fff2af'],
  ['#3b3051','#534471','#75649c','#9183ce','#b0ade6','#e0dcff'],
  ['#855965','#bd867d','#e5b88f','#ffe6bf','#fff4de','#fffff7'],
  ['#231d37','#373150','#47476d','#69688e','#9395bc','#cecfed']
 ];
 const suits=[
 ['#242138','#373662','#4e5489','#6979aa','#94b7cf','#3684a8','#73dee1'],
 ['#842348','#b53262','#e25783','#ff83a0','#ffb8b5','#ed8a32','#ffdf72'],
 ['#935566','#d28e78','#ffdcaf','#fff2d1',W,'#293455','#4665a0'],
 ['#2e4e39','#447a3c','#75ac42','#9fd54e','#d3ed77','#ecb444','#fff2a2'],
 ['#7e2534','#ba3035','#e94831','#ff6b37','#ff9b65','#ed9325','#ffdb57'],
 ['#1b304c','#20527a','#258097','#42b4b9','#73e4cf','#e6b871','#fff4dc']
 ];
 const outfits=suits.map(([deep,dark,mid,base,light,trim,edge],id)=>tile(32,30,(p,l,o,m)=>{
   // Kimono shoulders, separate sleeves, piping and folded underlap.
   const spans=[6,9,10,11,11,12,12,13,13,14,14,14,14,13,11,9,9,9,9,9,9,9,8];
   for(let j=0;j<spans.length;j++){
     const r=spans[j],y=j+5;
     rect(15-r,y,2*r+2,1,K);
     if(j===0||j===22)continue;
     for(let a=1-r;a<=r;a++){
       let d=abs(a-.5),s=d>8.5,lit=a>0;
       let col=j<3?light:lit?base:mid;
       if(s)col=(d>r-1||j>9)?dark:lit?base:mid;
       if(d===7.5&&j>5&&j<16)col=deep;
       if(d===6.5&&j>7)col=dark;
       if(j>17)col=(d===5.5||d===1.5)?dark:mid;
       if(j===21)col=dark;
       p(15+a,y,col)
     }
   }
   for(let d of [-1,1]){
     const x=z=>d<0?15-z:16+z;
     for(let n=0;n<6;n++){
       let j=17+floor(n*.5);
       p(x(13-n),j,edge);p(x(13-n),j+1,trim);p(x(13-n),j+2,K)
     }
     l(x(9),10,x(9),14,light);l(x(10),12,x(10),15,base)
   }
   for(let i=0;i<6;i++)rect(10+i,6+i,12-2*i,1,i===0?K:i<3?dark:deep);
   if(id<3){
     for(let i=0;i<8;i++){
       rect(8+i,6+i,4,1,deep);rect(8+i,6+i,3,1,edge);p(8+i,6+i,W)
     }
     for(let i=0;i<(id===2?8:14);i++){
       rect(20-i,6+i,4,1,deep);rect(20-i,6+i,3,1,edge);p(22-i,6+i,id===2?trim:W)
     }
     rect(8,20,16,3,deep);rect(8,20,16,2,trim);rect(11,20,10,1,edge)
   }
   if(id===0){
     rect(17,15,5,4,W);rect(18,14,3,6,W);o(19,17,1,1,R);
     rect(12,21,3,3,edge);l(13,23,11,25,trim);p(14,4,R);rect(11,4,10,2,W);rect(14,4,4,2,R)
   }else if(id===1){
     for(let [x,y] of [[8,9],[22,14],[18,24],[5,15]]){
       o(x,y,2,1,'#ffbcb2');rect(x-1,y-2,2,5,W);p(x,y,G);p(x+1,y+1,'#e05676')
     }
     rect(11,19,4,4,'#a62a53');rect(17,19,4,4,'#a62a53');rect(14,20,4,3,G);
     o(22,6,4,3,K);o(22,6,3,4,K);
     for(let j=0;j<5;j++)o(round(22+2*cos(j*1.26)),round(6+2*sin(j*1.26)),1,1,'#ff97af');
     o(22,6,1,1,G)
   }else if(id===2){
     for(let d of [0,1]){
       l(d?17:14,14,d?20:11,20,B);
       l(d?16:15,14,d?19:12,20,R);l(d?17:14,14,d?20:11,19,R)
     }
     rect(14,12,4,3,B);rect(15,12,3,2,'#ff5942');
     rect(9,24,14,1,edge);rect(10,5,12,2,K);rect(12,4,8,2,W)
   }else if(id===3){
     o(15,20,6,5,trim);o(16,19,6,5,edge);
     o(15,10,10,6,K);o(16,10,10,6,K);o(16,10,9,5,mid);o(15,9,9,5,base);
     for(let x of [10,21]){
       o(x,5,4,4,K);o(x,5,3,3,base);o(x,5,2,2,W);rect(x-1,4,2,3,K);p(x,4,W);
       rect(x-1,11,3,1,'#ee8872')
     }
     l(13,11,18,11,deep);p(12,10,K);p(19,10,K);l(14,13,17,13,light)
   }else if(id===4){
     rect(14,8,4,18,deep);rect(15,10,1,16,trim);rect(16,11,1,15,edge);
     rect(9,18,5,5,dark);rect(9,18,5,2,edge);rect(18,18,5,5,dark);rect(18,18,5,2,edge);
     o(15,6,8,5,K);o(15,6,7,4,mid);o(16,4,5,2,base);rect(9,7,17,3,deep);rect(10,7,16,2,edge);rect(14,3,3,3,edge)
   }else{
     rect(9,12,14,4,trim);rect(9,12,14,3,edge);
     for(let d of [-1,1]){
       let x=d===1?22:9;l(x,6,15,18,K);l(x,7,15,19,K);
       rect(x-2,4,5,8,deep);rect(x-1,5,3,6,light);p(x,7,G)
     }
     rect(11,2,10,2,K);rect(10,3,12,1,base);o(15,21,4,4,deep);o(15,21,3,3,'#d8772c');o(16,20,2,2,G);rect(15,19,2,1,W)
   }
 }));
 const balls=dye.map(d=>tile(35,34,(p,l,o)=>{
   o(17,18,16,15,K);o(17,16,15,15,K);
   for(let y=-14;y<=14;y++)for(let x=-15;x<=15;x++){
     let r=x*x/236+y*y/220;
     if(r>1)continue;
     let q=(x+y*.36<2&&y<x*.67+5?x-y*.61+5*r:x*.58+y+4*r);
     if(x>1&&y<x*.46-3)q=x+.37*y+5*r;
     if(y>7+x*.28)q=y+.24*x+4*r;
     let seam=((floor(q)%4)+4)%4;
     let light=3-.115*(y-x*.65)-r*1.45;
     let v=floor(light+[-1.6,.1,1.2,.4][seam]);
     p(17+x,17+y,d[cl(v,0,5)])
   }
   l(7,15,8,11,d[4]);l(22,6,25,7,d[5]);p(27,8,W);p(4,16,d[3]);
   l(23,29,31,31,d[1]);l(30,31,34,28,d[2])
 }));
 const swatches=new Map();
 function knit(x,y,w,h,tone,fringe=false){
   const key=[w,h,tone,fringe].join('/');
   if(!swatches.has(key)){
     let a=max(6,round(w/1.9)),b=max(6,round(h/1.9)),d=dye[max(0,wool.indexOf(tone))];
     swatches.set(key,tile(a+2,b+6,(p,l,o)=>{
       rect(0,1,a+2,b,K);rect(1,0,a,b+2,K);
       for(let i=1;i<=a;i++)for(let j=1;j<=b;j++){
         const u=(i-1)%5,v=(j-1)%5;
         let z=[0,1,2,1,0][u];
         let n=[4,3,2,1,2][(v+5-z)%5];
         if(u===4)n=max(1,n-1);
         if(j===1||j===b-1)n=4;
         if(j===b||i===1)n=1;
         p(i,j,d[n])
       }
       if(fringe)for(let i=2;i<a;i+=3){
         rect(i-1,b+1,3,3,K);rect(i,b+1,1,4,d[3]);p(i,b+4,d[1])
       }
     }))
   }
   put(swatches.get(key),x+w*.5,y+h*.5+3,w+4,h+12)
 }
 function rope(points,tone,sz=2){
   const d=dye[tone]||dye[0],dots=[];
   for(let j=1;j<points.length;j++){
     const [x,y]=points[j-1],[u,v]=points[j],n=max(1,round(hypot(u-x,v-y)/sz));
     for(let i=0;i<n;i++)dots.push([round(mix(x,u,i/n)/sz)*sz,round(mix(y,v,i/n)/sz)*sz])
   }
   for(let [r,offset,col] of [[2,0,K],[1,0,d[2]],[0,-1,d[4]]]){
     dots.forEach(([x,y],i)=>rect(x-r*sz,y+(offset-r)*sz,(2*r+1)*sz,(2*r+1)*sz,!r&&i%3===0?d[3]:col))
   }
 }
 const whale=tile(81,63,(p,l,o)=>{
   const a='#324575',b='#5278a0',d='#709ec6',e='#8fc9df';
   for(let u of [-1,1]){
     l(40,13,40+u*6,5,'#3679af');l(40,14,40+u*6,6,'#81dfed');
     o(40+u*9,5,4,2,'#499fc6');o(40+u*9,4,4,1,'#b0f3f7');o(40+u*13,7,2,2,'#b0f3f7');
     o(40+u*35,47,5,6,K);o(40+u*35,47,4,5,b)
   }
   for(let [x,y,w,h,col] of [[40,36,34,25,K],[40,36,32,24,a],[41,35,31,22,b],[44,30,27,18,d],[46,25,23,12,e],[41,46,26,13,'#d2ece8'],[42,46,24,11,'#fff0cc']])o(x,y,w,h,col);
   for(let i=-3;i<4;i++)l(41+i*5,47,41+i*6,55-abs(i),'#d2aa92');
   for(let u of [-1,1]){
     let x=40+u*14;o(x,34,2,3,K);p(x-1,33,W);o(x+u*5,39,3,1,'#fa9b95')
   }
   l(34,38,37,40,K);l(37,40,43,40,K);l(43,40,46,38,K);
   o(53,19,5,1,'#c5f8ed');rect(59,21,2,2,W);rect(24,22,3,2,'#a7e7ec')
 });
 const lighthouse=tile(25,39,(p,l,o)=>{
   for(let i=0;i<=21;i++){
     let a=5+floor(i/7);
     rect(12-a,i+15,a*2+1,1,K);rect(13-a,i+15,a*2-1,1,i<8||i>=15?'#dda280':'#af3b40');
     rect(11,i+15,a+1,1,i<8||i>=15?W:'#ff6c4d')
   }
   rect(3,36,19,3,K);rect(3,13,19,4,K);rect(4,13,17,2,'#ed6754');
   rect(5,7,15,7,K);rect(7,8,11,5,G);rect(11,8,5,4,W);
   for(let i=0;i<6;i++){rect(11-i*1.5,2+i,3+i*3,1,K);if(i>0)rect(12-i*1.5,2+i,1+i*3,1,R)}
   rect(12,0,2,4,K);rect(12,26,2,3,K);rect(9,32,4,4,B)
 });
 const map=tile(51,59,(p,l,o)=>{
   rect(1,0,48,58,K);rect(2,1,46,56,'#ca8558');rect(3,2,44,53,'#ffeecc');
   rect(5,5,40,46,'#7ebbd2');rect(6,6,38,44,'#bee6e2');
   for(let i=0;i<4;i++){rect(6,13+10*i,38,1,'#90cad6');rect(10+9*i,6,1,44,'#90cad6')}
   for(let [x,y,r] of [[11,40,6],[17,44,5],[37,13,4],[40,17,3]]){
     o(x,y,r,r-1,'#537680');o(x,y-1,r-1,r-2,'#fee7a9');o(x,y-2,r-2,r-3,'#93bb6d')
   }
   for(let j=0;j<9;j++)rect(12+2*j,38-2*j-round(3*sin(j*.8)),2,1,B);
   o(28,28,11,5,'#365785');o(29,27,9,4,'#537ca4');rect(17,29,23,2,W);
   o(29,19,4,4,B);o(29,18,3,3,R);p(30,17,W);l(29,23,29,25,B)
 });
 const table=tile(154,47,(p,l,o)=>{
   let rnd=seed(2549);
   rect(0,0,154,47,'#bb6241');
   for(let y=0;y<47;y+=12){
     rect(0,y,154,1,'#783745');rect(0,y+1,154,2,'#ec9c62');
     for(let i=0;i<26;i++)rect(rnd()*150,y+3+rnd()*8,2+rnd()*16,1,i%3?'#cc7746':'#9b4939')
   }
 });
 const trophy=tile(49,44,(p,l,o,m)=>{
   const ochre='#b15a26',amber='#ed9124',honey='#ffdf68';
   for(let u of [-1,1]){
     let x=u<0?1:36;
     rect(x,6,12,12,K);rect(x+1,7,10,10,amber);rect(x+2,8,9,2,honey);rect(x+4,10,4,6,K);rect(x+5,11,3,4,'#933e31');
     for(let j=0;j<7;j++){
       let a=24+u*(20-j);
       rect(a-3,16+j,7,1,K);rect(a-2,16+j,5,1,ochre);rect(a-1,16+j,2,1,honey)
     }
   }
   rect(20,22,9,13,K);rect(21,22,7,12,ochre);rect(23,22,4,12,G);rect(25,25,1,9,W);
   o(24,28,6,2,K);o(24,28,5,1,amber);rect(23,27,5,1,honey);
   for(let j=0;j<23;j++){
     let r=j<11?14:round(14*sqrt(1-((j-10)/13)**2));
     rect(24-r,j+3,2*r+1,1,K);rect(26-r,j+3,2*r-3,1,j>19?ochre:amber);
     rect(28-floor(r*.8),j+3,max(2,floor(1.45*r)-3),1,j>17?amber:honey);
     if(j<16)rect(34-floor(j*.23),j+3,2,1,'#fffbb5')
   }
   rect(8,2,33,6,K);rect(9,3,31,4,amber);rect(9,3,31,2,honey);rect(27,3,9,1,W);
   o(24,15,7,7,ochre);o(24,15,6,6,amber);o(24,14,6,5,G);m(24,16,'#923d2d');
   rect(16,32,17,4,K);rect(17,33,15,2,amber);rect(19,33,10,1,G);
   rect(10,39,29,4,K);rect(12,35,25,7,K);rect(13,36,23,5,'#7e3c36');rect(15,36,19,1,'#cd6b37');
   rect(17,37,15,4,G);rect(19,38,11,1,ochre);rect(18,40,11,1,amber);
   rect(11,40,5,1,'#ba6d41');rect(33,40,5,1,'#ba6d41')
 });
 const form=tile(43,55,(p,l,o,m)=>{
   rect(0,1,42,53,K);rect(1,0,40,55,K);rect(1,1,40,52,'#76394b');rect(2,2,38,49,'#bc6a44');
   rect(4,5,34,44,B);rect(4,4,34,43,'#efba80');rect(5,4,32,42,W);
   rect(13,1,16,6,K);rect(14,2,14,4,'#637798');rect(15,2,12,2,'#a8d5cf');
   rect(8,19,26,1,'#a56955');
   for(let i=0;i<3;i++){rect(8,23+i*5,5,3,'#dfa36a');rect(15,24+i*5,17,1,'#bd8491')}
   m(27,40,R);m(17,37,'#bc3b4f');p(20,40,R)
 });
 const pot=tile(53,31,(p,l,o,m)=>{
   rect(0,8,53,8,K);rect(1,9,51,3,'#727197');rect(3,10,47,2,'#f9c27e');
   o(26,20,19,10,K);o(26,19,18,9,'#393450');rect(6,9,41,12,K);rect(7,10,39,11,'#4b4864');
   rect(9,15,4,7,'#686487');rect(10,20,3,4,'#615877');rect(40,16,4,7,'#2e263d');
   o(26,10,22,10,K);o(26,9,21,8,'#9789a1');o(26,9,20,7,K);o(26,10,18,5,'#b46331');
   let r=seed(200);for(let i=0;i<100;i++){
     let q=r()*TAU,h=sqrt(r());rect(25+cos(q)*h*16,9+sin(q)*h*4,2,2,[W,'#ffce74','#ee9648','#ffefad'][i%4])
   }
   m(26,23,G)
 });
 const bucket=[0,1].map(q=>tile(37,21,(p,l,o,m)=>{
   const d=q?['#105054','#158b75','#35cd97','#bbffd4']:['#8a2637','#be413b','#f16040','#ffbf6b'];
   for(let j=0;j<15;j++){
     const r=15-floor(j/5);
     rect(18-r,j+5,2*r+1,1,K);rect(19-r,j+5,2*r-1,1,d[0]);rect(22-r,j+5,2*r-6,1,d[1]);
     rect(23-r,j+5,2,1,d[2]);rect(16+r,j+5,1,1,d[2])
   }
   o(18,18,12,2,K);o(18,17,11,2,d[0]);o(18,5,18,5,K);o(18,5,17,4,d[2]);o(18,4,16,3,d[3]);o(18,4,13,2,K);rect(10,8,17,1,d[3]);m(18,15,W)
 }));
 const rail=tile(10,73,(p,l,o)=>{
   rect(1,0,8,73,K);rect(0,1,10,71,K);rect(1,2,8,69,'#ab5832');rect(2,2,5,68,G);
   for(let j=0;j<6;j++)for(let k=0;k<6;k++)rect(2+k,j*10+11-k,1,4,B);
   rect(1,3,1,66,W);rect(2,2,6,3,'#ffef8c');rect(2,66,6,3,'#ffef8c');
   rect(3,2,2,2,B);rect(3,67,2,2,B)
 });
 const arena=tile(154,43,(p,l,o)=>{
   rect(0,0,154,43,'#8d4543');rect(0,0,154,2,'#ffce79');rect(0,3,154,4,'#673343');
   for(let j=0;j<14;j++){
     let x=j*12;rect(x,8,11,32,'#b45540');rect(x,8,11,2,'#eb8446');rect(x+2,11,1,22,'#cc6244');rect(x+8,11,1,26,'#d5744d')
   }
   for(let j=0;j<3;j++){rect(0,13+j*12,154,1,'#8e433a');rect(0,14+j*12,154,2,'#ffbf7d')}
   for(let j=0;j<19;j++)for(let a=0;a<3;a++)rect(74+a*3,6+j*2,3,2,(j+a)%2?'#f8d386':'#562b41')
 });
 const flag=tile(17,20,(p,l,o,m)=>{
   rect(1,2,2,18,K);rect(2,2,1,17,'#ec9f57');o(2,2,2,2,K);o(2,2,1,1,G);
   rect(3,3,14,11,K);rect(3,4,13,9,'#b92d43');rect(4,4,11,7,R);rect(4,4,10,1,'#ff937b');m(9,10,W)
 });
 const tank=tile(55,87,(p,l,o,m)=>{
   // Glass tube, brass collars, bolts, pressure gauge.
   for(let [x,w,c] of [[1,53,K],[2,51,'#464461'],[3,49,'#36758d'],[5,45,'#62b0ab'],[9,39,'#7bcbb5']]){
     rect(x,10,w,66,c)
   }
   rect(10,12,2,60,'#9adbc5');rect(43,12,5,60,'#69bbb5');rect(45,14,2,55,'#8adac8');
   rect(6,17,2,18,'#e1ffe1');rect(6,37,2,3,'#c8f5cc');
   l(13,29,30,12,'#a5e6cb');l(13,31,31,13,'#a5e6cb');
   for(let j=0;j<8;j++)rect(j%3===0?45:47,20+j*6,j%3===0?5:3,1,'#35617f');
   for(let y of [4,72]){
     rect(3,y-2,49,15,K);rect(0,y,55,11,K);rect(1,y+1,53,9,'#433254');
     rect(2,y+1,51,6,'#64678d');rect(2,y+1,51,1,'#b7dfe0');
     rect(4,y+8,46,1,'#935450');
     for(let x of [7,45]){rect(x-2,y,4,10,'#903847');rect(x-1,y+1,3,7,'#ed9244');rect(x-1,y+2,2,2,'#fff4af')}
     for(let x of [13,39]){p(x,y+3,W);p(x,y+4,K)}
   }
   rect(18,75,19,6,K);for(let x of [20,26,32])rect(x,76,3,3,x===32?'#aaff91':'#fe8470');
   o(27,9,9,9,K);o(27,9,8,8,'#bc6445');o(27,8,7,7,G);o(27,8,6,6,W);
   l(27,9,31,5,B);o(27,9,1,1,R);p(23,7,B);p(27,4,B)
 });
 const camera=tile(59,91,(p,l,o)=>{
   rect(3,0,53,91,K);rect(0,3,59,85,K);rect(1,2,57,85,'#73404d');
   rect(2,1,55,84,'#a9594c');rect(2,2,55,84,'#422537');
   rect(3,6,53,73,'#aa554d');rect(4,7,51,70,'#f29874');
   for(let i=0;i<9;i++)rect(4,7+i*8,51,3,'#e98f73');
   rect(23,3,12,1,'#c57b66');rect(4,79,51,1,'#bf775d');
   o(29,84,4,4,K);o(29,84,3,3,'#fbc592');o(29,84,2,2,'#993c4b');
   for(let d of [-1,1]){
     const x=d===1?52:6;
     for(let y of [10,74]){rect(x,y+(y>40?-4:0),1,5,W);rect(x-(d===1?5:0),y,6,1,W)}
   }
   o(11,15,3,3,B);o(11,15,2,2,R);p(10,14,W);
   rect(9,70,41,2,B);rect(9,70,23,2,W);rect(30,69,3,4,R)
 });
 const boat=tile(34,22,(p,l,o,m)=>{
   rect(15,0,2,12,K);rect(17,1,7,4,'#aa383c');rect(17,1,5,2,'#ff7950');
   rect(9,6,14,10,K);rect(10,7,12,7,W);rect(12,9,3,4,'#528fa3');rect(17,9,3,4,'#528fa3');
   for(let j=0;j<7;j++)rect(j+1,14+j,32-j*2,1,[K,'#ffde9b',R,'#ce4734',B,B,K][j]);
   rect(0,20,7,1,'#cfece3');rect(22,21,12,1,'#cfece3')
 });
 const book=tile(32,19,(p,l,o,m)=>{
   rect(1,0,30,19,K);rect(0,1,32,17,K);rect(1,1,30,16,'#983f39');
   rect(2,14,28,3,'#efb575');rect(3,15,27,1,W);rect(2,1,28,13,'#ce4734');
   rect(5,1,1,13,'#862438');rect(7,2,22,1,G);rect(7,12,22,1,G);m(18,9,W)
 });
 const starlet=tile(9,9,(p,l,o)=>{
   rect(4,0,1,9,G);rect(0,4,9,1,G);rect(3,2,3,5,'#fff8ad');rect(2,3,5,3,'#fff8ad');rect(4,3,1,3,W)
 });
 const spark=(x,y,w)=>put(starlet,x,y,w);
 const yarn=(x,y,w,i)=>put(balls[i%6],x,y,w);
 const cloth=(x,y,w,i)=>put(outfits[i],x,y,w);
 return {put,cloth,yarn,knit,rope,whale,lighthouse,map,table,trophy,form,pot,bucket,rail,arena,flag,spark,boat,book,camera,tank}
})();
