'use strict';
// Short, deterministic bursts on a transparent pixel layer. Their lifetime uses
// game time, so pausing and resizing never advances a particle or a gesture.
const Juice=(()=>{
  const px=.78,layer=make(360,760,()=>{}),fx=layer.getContext('2d');
  const ice='#93efff',sun='#ffb134',snow='#ffffff';
  const coats=[['#fff1c5','#ff9e46','#665064'],['#ffca62','#ff903c','#fff1be'],
    ['#a8c1cf','#645467','#fff1ca'],['#50445f','#fff3e1','#7b6470'],
    ['#fffdf5','#ffefd7','#645567'],['#585182','#ffe195','#927fae']];
  let events=[];
  function hit(kind,x=0,tilt=0,sign=1,level=0){
    let life={blade:.49,ripple:.55,spit:1.07,shed:1.42}[kind];
    let rnd=seed(round(t*14731)+level*621+28);
    const specs=Array.from({length:32},(_,i)=>[rnd(),rnd(),rnd(),rnd(),rnd()]);
    events.push({kind,x,tilt,sign,life,level,specs,start:t,fresh:true});
    if(events.length>8)events.shift();
  }
  function polygon(points,f){
    c.fillStyle=f;c.beginPath();
    for(let [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fill()
  }
  function flash(x,y,r,clr){
    star(x,y,r,clr);star(x,y,r*.65,snow);
    rect(x-1,y-r*1.8,2,r*3.6,snow)
  }
  function spark(x,y,a,L,w,col){
    let X=cos(a),Y=sin(a);
    polygon([[x+X*L,y+Y*L],[x-Y*w,y+X*w],[x-X*L*.27,y-Y*L*.27],[x+Y*w,y-X*w]],col)
  }
  function blade(e,u){
    c.translate(e.x,matY);c.rotate(-Math.atan(e.tilt));c.scale(e.sign,e.sign);
    const fade=cl((.72-u)*2),reach=ease(u/.44),edge=-68+216*reach;
    const width=(1-.79*u)*(e.level?1.16:1);
    if(fade>0){
      c.globalAlpha=fade;
      // A broad blue bevel leads into the narrow white edge of the blade.
      const base=-126+131*cl((u-.23)*2.7);
      for(let [s,f] of [[2.05,'#38e0ff51'],[1.32,'#3193ca'],[1,'#8dfbff'],[.56,snow]]){
        const k=width*s;
        polygon([[0,base],[-9*k,mix(base,edge,.23)],[-14*k,mix(base,edge,.46)],[-11*k,mix(base,edge,.68)],[-2*k,edge],[5*k,mix(base,edge,.84)],[5*k,mix(base,edge,.54)],[3*k,mix(base,edge,.31)]],f)
      }
      stroke([[1,base],[2,edge]],3.6,snow);
      for(let d of [-1,1]){
        let x=d*(10+24*u);
        spark(x,10-18*d,PI/2,86*fade,1.8,ice);
        spark(x+7*d,12+40*d,PI/2,56*fade,1.4,snow)
      }
      flash(0,edge-22,19*fade,ice);
      let r=cl(1-u*2.5);
      spark(1,0,-.12,87*r,6*r,snow);spark(1,0,PI-.12,87*r,6*r,snow);
      flash(1,0,23*r,ice)
    }
    for(let i=0;i<24;i++){
      let [a,b,d,z]=e.specs[i],v=cl((u-z*.12)/(b*.4+.5));if(!v||v>=1)continue;
      let ang=(i%2?0:PI)+(a-.5)*2.22;
      let range=14+(29+79*d)*(1-(1-v)**2);
      let x=range*cos(ang),y=range*sin(ang)+36*v*v+48*(z-.5);
      c.globalAlpha=cl(2.6*(1-v));
      let col=i%3===0?gold:i%3===1?ice:snow;
      if(i%5===0)flash(x,y,7*(1-v),col);
      else spark(x,y,ang+v*.3,5+(1-v)*17*b,1.8+2*d,col)
    }
  }
  function ripple(e,u){
    c.translate(0,matY-1);
    const big=e.level===3;
    const R=big?223:196;
    let v=1-(1-u)**2.25,r=11+R*v;
    const opacity=cl((1-u)*1.6);
    c.globalAlpha=.42*cl(1-u*3);oval(0,0,r,r,snow);
    c.globalAlpha=opacity;
    for(let [w,f] of [[24,'#ffcf6940'],[16,'#fff6ca80'],[8,snow]])
      arc(0,0,r,0,1,f,w*(1-u*.88));
    if(u>.092){
      let ri=R*(1-(1-(u-.092))**2);
      arc(0,0,ri,0,1,'#fffcde',3.2*(1-u)+.6);
      if(ri>2)for(let i=0;i<5;i++)arc(0,0,ri-2,i*.2+u*.1,i*.2+u*.1+.09,gold,2.6)
    }
    for(let i=0;i<(big?32:23);i++){
      const [a,b,d,z]=e.specs[i],ang=TAU*(i+a*.62)/(big?32:23);
      const rad=(.48+.67*b)*r+8, x=cos(ang)*rad,y=sin(ang)*rad+u*u*24;
      const col=i%3===0?snow:i%3===1?gold:'#ffde87';
      c.globalAlpha=opacity*cl(7*u);
      if(i%6===0&&big)pad(x,y,2.12*(1-u),snow);
      else if(i%3===0)flash(x,y,4+7*(1-u)*d,sun);
      else spark(x,y,ang,(7+23*z)*(1-u),1.6+d*2,col)
    }
  }
  function spit(e,dt){
    const h=min(H/800,1.06);
    // Two coughs followed by the larger spray around the hairball.
    for(let i=0;i<32;i++){
      const [a,b,d,z,r]=e.specs[i];
      let delay=i<6?.04:i<13?.17:.27;
      let sec=dt-delay-.047*z,life=.37+a*.36;
      if(sec<0||sec>life)continue;
      const side=i%2===0?1:-1;
      let vx=side*(106+297*b),vy=(i<13?-126:22)+d*215;
      let x=vx*sec,y=catY+(42+8*sin(PI*delay/.33))*h+vy*sec+435*sec*sec;
      let size=(2.4+r*3.5)*(1-.55*sec/life);
      c.globalAlpha=cl((life-sec)*6);
      c.save();c.translate(x,y);c.rotate(atan2(vy+870*sec,vx));
      const L=size*(1+1.6*cl(1-sec*4));
      oval(0,0,L+1.1,size+1.1,'#72658ca6');
      oval(0,0,L,size,'#ccecff');
      oval(.4,-.7,L*.9,size*.79,snow);
      c.restore()
    }
  }
  function shed(e,dt){
    const colors=coats[coatId]||coats[0];
    for(let i=0;i<22;i++){
      let [a,b,d,z,f]=e.specs[i],sec=dt-.04-z*.18,life=.79+.41*a;
      if(sec<=0||sec>life)continue;
      let v=sec/life,dir=(i%2?1:-1);
      const x=dir*(40+12*d+(54+b*102)*ease(v))+(24*e.sign+13*sin(10*sec+i))*sin(PI*v);
      const y=catY+min(1.06,H/800)*(48+z*26)+(f*215-138)*sec+134*sec*sec+sin(sec*10+4*d)*13;
      c.globalAlpha=cl((1-v)*3)*cl(sec*14);
      const angle=5*d+sec*(1.4+5*z)*dir;
      c.save();c.translate(x,y);c.rotate(angle);
      let curve=[];
      for(let j=0;j<=8;j++){
        let s=j/8;
        curve.push([(s-.5)*(15+b*18),sin(s*4.5+sec*6+i)*4+sin(s*PI)*3])
      }
      stroke(curve,3.7,'#57204099');stroke(curve,2.2,colors[i%3]);
      if(i%3===2)stroke(curve.slice(2,6),1.15,'#ffe6ad');
      c.restore()
    }
  }
  function paint(){
    if(!events.length)return;
    events=events.filter(e=>t-e.start<e.life);
    if(!events.length)return;
    let target=c;c=fx;
    c.clearRect(0,0,layer.width,layer.height);c.save();
    c.translate(layer.width/2,0);c.scale(px,px);
    c.beginPath();c.rect(-230,0,460,tipY-41);c.clip();
    try{
      for(let e of events){
        // At low frame rates, still draw the contact flash on the first visible frame.
        if(e.fresh&&(e.kind==='blade'||e.kind==='ripple'))e.start=max(e.start,t-.045);
        e.fresh=false;
        const dt=t-e.start,u=dt/e.life;
        c.save();
        try{
          if(e.kind==='blade')blade(e,u);
          if(e.kind==='ripple')ripple(e,u);
          if(e.kind==='spit')spit(e,dt);
          if(e.kind==='shed')shed(e,dt)
        }finally{c.restore()}
      }
    }finally{c.restore();c=target}
    c.drawImage(layer,-layer.width/(2*px),0,layer.width/px,layer.height/px)
  }
  function guide(){
    let v=(age*.95)%1,y=matY+19;
    c.save();c.translate(0,y);
    let slide=cl(v/.79),rise=slide*slide*(3-2*slide);
    const handY=53-rise*60,fade=.74+.26*sin(PI*v);
    c.globalAlpha=fade;
    box(-5,-47,10,101,5,'#9c462a68');
    box(-2,-47,4,100,2,'#fff4c0');
    for(let i=0;i<2;i++){
      let y=-54-i*16-4*sin(v*TAU);
      for(let [w,col] of [[11,wine],[6,white]])stroke([[-21,y+12],[0,y-4],[21,y+12]],w,col)
    }
    c.globalAlpha=cl((1-v)*5)*cl(v*11+.4);
    for(let [r,f] of [[20,ink],[17,white],[14,'#e66643']])oval(0,handY,r,r,f);
    pad(0,handY,1.84,white);c.restore()
  }
  return {hit,paint,guide,reset(){events.length=0}}
})();
