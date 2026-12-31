'use strict';
// Small bitmap type for the actions. Keep live Korean text as the DOM label.
const Keys=(()=>{
  // A 13-cell Hangul face. Compose each syllable in its own square, then cache
  // the whole label. Native button text remains available to screen readers.
  const initials='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',vowels='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const finals=['','ㄱ','ㄲ','ㄱㅅ','ㄴ','ㄴㅈ','ㄴㅎ','ㄷ','ㄹ','ㄹㄱ','ㄹㅁ','ㄹㅂ','ㄹㅅ','ㄹㅌ','ㄹㅍ','ㄹㅎ','ㅁ','ㅂ','ㅂㅅ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const iconsText={
    '·':'00/00/00/00/11/11/00/00/00/00',
    '?':'011110/100001/100001/000001/000010/001100/001000/000000/001000/001000',
    '/':'00001/00001/00010/00010/00100/00100/00100/01000/01000/10000/10000',
    0:'01110/10001/10001/10001/10001/10001/10001/10001/01110',
    1:'00100/01100/00100/00100/00100/00100/00100/00100/01110',
    2:'01110/10001/00001/00001/00010/00100/01000/10000/11111',
    3:'11110/00001/00001/00001/01110/00001/00001/00001/11110',
    4:'00010/00110/01010/01010/10010/11111/00010/00010/00010',
    5:'11111/10000/10000/11110/00001/00001/00001/10001/01110',
    6:'00111/01000/10000/11110/10001/10001/10001/10001/01110',
    7:'11111/00001/00001/00010/00100/00100/01000/01000/01000',
    8:'01110/10001/10001/10001/01110/10001/10001/10001/01110',
    9:'01110/10001/10001/10001/01111/00001/00001/00010/11100'
  };
  function compose(ch,plot){
    if(latinPixels[ch.toUpperCase()]){
      latinGlyph(ch,(x,y)=>{plot(x,y+2);plot(x,y+3)});
      return 5
    }
    const n=ch.charCodeAt(0)-44032;
    function line(x,y,X,Y){
      const len=max(1,abs(X-x),abs(Y-y));
      for(let i=0;i<=len;i++)plot(round(mix(x,X,i/len)),round(mix(y,Y,i/len)))
    }
    if(n<0||n>=11172){
      const rows=(iconsText[ch]||iconsText['?']).split('/');
      rows.forEach((s,y)=>{for(let x=0;x<s.length;x++)if(s[x]==='1')plot(x,y+round((13-rows.length)/2))});
      return rows[0].length
    }
    const top=initials[floor(n/588)],v=vowels[floor(n/28)%21],bottom=finals[n%28];
    function consonant(k,l,t,r,b){
      const dx=round((l+r)/2),dy=round((t+b)/2),twin={'ㄲ':'ㄱ','ㄸ':'ㄷ','ㅃ':'ㅂ','ㅆ':'ㅅ','ㅉ':'ㅈ'}[k];
      if(twin||k.length>1){
        consonant(twin||k[0],l,t,dx-1,b);consonant(twin||k[1],dx+1,t,r,b);return
      }
      const bar=y=>line(l,y,r,y),post=x=>line(x,t,x,b);
      switch(k){
        case 'ㄱ':case 'ㅋ':bar(t);if(k==='ㅋ')bar(dy);line(r,t,r,dy);line(r,dy,r-min(2,b-dy),b);break;
        case 'ㄴ':post(l);bar(b);break;
        case 'ㄷ':case 'ㅌ':bar(t);post(l);bar(b);if(k==='ㅌ')bar(dy);break;
        case 'ㄹ':bar(t);line(r,t,r,dy);bar(dy);line(l,dy,l,b);bar(b);break;
        case 'ㅁ':bar(t);post(l);post(r);bar(b);break;
        case 'ㅂ':post(l);post(r);bar(dy);bar(b);break;
        case 'ㅍ':bar(t);bar(b);post(l+1);post(r-1);break;
        case 'ㅎ':case 'ㅇ':{
          if(k==='ㅎ'){line(dx-1,t,dx+1,t);bar(t+2);t+=4}
          const cr=min(2,floor((b-t)/2),floor((r-l)/2));
          line(l+cr,t,r-cr,t);line(l+cr,b,r-cr,b);line(l,t+cr,l,b-cr);line(r,t+cr,r,b-cr);
          if(cr===2)for(let x of [l+1,r-1]){plot(x,t+1);plot(x,b-1)}
          break
        }
        case 'ㅅ':case 'ㅈ':case 'ㅊ':
          if(k==='ㅊ'){line(dx-1,t,dx+1,t);t+=2}
          if(k!=='ㅅ')bar(t);
          const fork=t+floor((b-t)*.34);
          line(dx,t,dx,fork);line(dx,fork,l,b);line(dx,fork,r,b);break
      }
    }
    const h=bottom?(bottom==='ㄹ'||bottom==='ㅂ'?6:7):12;
    const horizontal={'ㅘ':'ㅗ','ㅙ':'ㅗ','ㅚ':'ㅗ','ㅝ':'ㅜ','ㅞ':'ㅜ','ㅟ':'ㅜ','ㅢ':'ㅡ'}[v]||('ㅗㅛㅜㅠㅡ'.includes(v)?v:'');
    const vertical={'ㅘ':'ㅏ','ㅙ':'ㅐ','ㅚ':'ㅣ','ㅝ':'ㅓ','ㅞ':'ㅔ','ㅟ':'ㅣ','ㅢ':'ㅣ'}[v]||(!horizontal?v:'');
    const dual='ㅐㅔㅒㅖ'.includes(vertical)&&!!vertical;
    const left='ㅔㅖㅓㅕ'.includes(vertical)&&!!vertical;
    const spine=dual?9:vertical==='ㅣ'||left?11:9;
    const right=vertical?spine-(left?4:2):12;
    if(horizontal){
      const up='ㅗㅛ'.includes(horizontal),down='ㅜㅠ'.includes(horizontal);
      const base=down?h-2:h,end=vertical?right:12,mid=round(end/2);
      let y2=base-(up?3:2);
      if('ㄹㅂㅌㅎ'.includes(top))y2=max(y2,top==='ㅎ'?6:4);
      consonant(top,vertical?0:1,0,end-(vertical?0:1),y2);
      line(0,base,end,base);
      if(up||down)for(let x of 'ㅛㅠ'.includes(horizontal)?[mid-2,mid+2]:[mid])line(x,base,x,base+(up?-2:2))
    }else consonant(top,0,bottom?0:1,right,h-(bottom?0:1));
    if(vertical){
      const cy=floor(h/2);
      line(spine,0,spine,h);
      if(dual)line(12,0,12,h);
      if(vertical!=='ㅣ'){
        const x2=left?spine-2:12;
        for(let y of 'ㅑㅒㅕㅖ'.includes(vertical)?[cy-1,cy+2]:[cy])line(spine,y,x2,y)
      }
    }
    if(bottom)consonant(bottom,1,h+2,11,12);
    return 13
  }
  const glyphCache=new Map();
  function lettering(label,color,shadow){
    const id=label+'|'+color+'|'+shadow;
    if(glyphCache.has(id))return glyphCache.get(id);
    let x=0,pixels=[];
    for(const ch of label){
      if(ch===' '){x+=5;continue}
      const width=compose(ch,(a,b)=>pixels.push([x+a,b]));
      x+=width+2
    }
    const bitmap=make(max(1,(x-2)*3+1),shadow?44:40,()=>{
      if(shadow)for(const [a,b] of pixels)rect(a*3,b*3+4,4,4,'#76272c');
      for(const [a,b] of pixels)rect(a*3,b*3,4,4,color)
    });
    if(glyphCache.size>144)glyphCache.clear();
    glyphCache.set(id,bitmap);return bitmap
  }
  function label(text,x,y,size,color=ink,limit=320,shadow=false,align='center'){
    if(/[a-z]/i.test(text))size*=1.21;
    const art=lettering(text,color,shadow);
    const w=round(min(limit,art.width*size/40)),h=round(art.height*min(size/40,limit/art.width));
    c.drawImage(art,round(align==='left'?x:x-w/2),round(y-h/2),w,h)
  }
  function steps(x,y,w,h,s,f,n=2){
    x=round(x);y=round(y);w=round(w);h=round(h);
    let cut=n*s;
    rect(x,y+cut,w,h-2*cut,f);
    for(let j=0;j<n;j++){
      let d=(n-j)*s;
      rect(x+d,y+j*s,w-2*d,s,f);
      rect(x+d,y+h-(j+1)*s,w-2*d,s,f)
    }
  }
  const icons={
    paw:'...xx.xx.../...xx.xx.../xx.xx.xx.xx/xx.......xx/xx..xxx..xx/...xxxxx.../..xxxxxxx../..xxxxxxx../...xxxxx...',
    pause:'..xxx.xxx../..xxx.xxx../..xxx.xxx../..xxx.xxx../..xxx.xxx../..xxx.xxx../..xxx.xxx../..xxx.xxx../..xxx.xxx..',
    close:'xx.......xx/xxx.....xxx/.xxx...xxx./..xxx.xxx../...xxxxx.../....xxx..../...xxxxx.../..xxx.xxx../.xxx...xxx./xxx.....xxx/xx.......xx',
    hanger:'.....xxx...../....xxxxx..../....x..xx..../......xxx..../.....xxx...../.....xx....../...xxxxxx..../..xx...xxx.../.xx......xxx./xx.........xx/xxxxxxxxxxxxx',
    sound:'....xx...x.../...xxx....x../..xxxx.x...x./xxxxxx..x..x./xxxxxx..x..x./xxxxxx..x..x./..xxxx.x...x./...xxx....x../....xx...x...',
    mute:'....xx......./...xxx......./..xxxx.x...x./xxxxxx..x.x../xxxxxx...x.../xxxxxx..x.x../..xxxx.x...x./...xxx......./....xx.......',
    check:'......xx/.....xx./....xx../xx.xx.../.xxx..../..x.....'
  };
  function symbol(name,x,y,scale,f){
    const a=icons[name].split('/');
    for(let j=0;j<a.length;j++)for(let m of a[j].matchAll(/x+/g)){
      rect(x+scale*(m.index-a[j].length/2),y+scale*(j-a.length/2),scale*m[0].length,scale,f)
    }
  }
  function face(x,y,w,h,style,down){
    const cream=style==='cream',dark=style==='brown',s=h>49?4:3,depth=down?1:5;
    const [bottom,top,mid,shade,bright]=cream?['#b2633b','#fffdf2','#fff0c8','#ffd28b','#fffef3']:
      dark?['#44212a','#bc8362','#713d33','#582a2a','#ffd794']:
      ['#842639','#ffab59','#e84933','#c93430','#fff297'];
    let l=x-w/2,u=y-h/2+(down?4:0);
    steps(l-3,u-3,w+6,h+6+depth,s,ink,3);
    steps(l,u,w,h+depth,s,bottom,3);
    steps(l,u,w,h,s,top,3);
    steps(l+2,u+3,w-4,h-4,s,shade,3);
    steps(l+3,u+4,w-6,h-9,s,mid,2);
    rect(l+3*s,u+1,cream?11:17,3,bright);
    rect(l+3*s+(cream?14:21),u+1,4,3,bright);
    rect(l+w-3*s-6,u+h-5,6,2,top);
    if(!cream){
      rect(l+5,u+h-4*s,s,s,shade);rect(l+5+s,u+h-3*s,s,s,shade);
      rect(l+w-6-s,u+3*s,s,s,top);
    }
  }
  function icon(label,name,x,y,down){
    face(x,y-1,40,40,'cream',down);
    y+=down?3:-1;
    if(name==='log'){
      steps(x-11,y-13,22,26,2,ink,1);rect(x-8,y-10,16,18,red);rect(x-8,y+9,16,2,'#f4ac52');
      rect(x-8,y-10,2,18,'#fd8152');symbol('paw',x,y-1,1,paper)
    }else symbol(name==='sound'&&muted?'mute':name,x,y,2,ink)
  }
  function action(label,x,y,w,h,secondary,down){
    const large=h>49;
    face(x,y,w,h,secondary?'brown':'red',down);
    y+=down?4:0;
    const dense=w<=160&&label.length>=4;
    const inset=large?30:dense?15:23;
    Keys.label(label,x,y,large?24:h<40?18:19,'#fff9df',w-2*inset-(dense?23:34),true);
    for(let d of [-1,1]){
      const X=x+d*(w/2-inset),s=large?2:dense?1:1.5;
      symbol('paw',X,y+2,s,'#842e26');symbol('paw',X,y,s,'#ffe095')
    }
  }
  return {steps,symbol,face,action,icon,label}
})();
