const [hero,...arts]=document.querySelectorAll('main canvas');
function context(el){let d=Math.min(2,devicePixelRatio),w=el.clientWidth,h=el.clientHeight;el.width=w*d;el.height=h*d;let c=el.getContext('2d');c.scale(d,d);return [c,w,h]}
// The landscape is rendered once per resize. Only the camera, water and birds move.
const style=document.createElement('style');
style.textContent=`
.hero{background:#fff}
.hero canvas{width:70%;mask-image:linear-gradient(90deg,transparent,#0003 18%,#000 52%)}
.motion{position:absolute;bottom:20px;right:3%;display:grid;place-items:center;width:40px;height:40px;border:1px solid #ffffffaa;background:#ffffffbb;color:#163860;border-radius:50%;cursor:pointer;backdrop-filter:blur(8px)}
.motion:hover{background:white}
.motion svg{width:16px;fill:currentColor;stroke:none}
@media(max-width:850px){.hero canvas{width:59%}}
@media(max-width:680px){.hero canvas{width:100%;height:260px;bottom:0;mask-image:linear-gradient(transparent,black 34%)}.intro{padding-bottom:270px}.motion{bottom:12px}}
`;
document.head.append(style);
const button=document.createElement('button');
button.className='motion';hero.parentNode.append(button);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let playing=!reduce.matches, visible=true, time=0, last=0, frame=0, scene;
const {PI,sin,cos,exp}=Math;
function simpleView(){return document.documentElement.classList.contains("simple")}
function build(){
  if(simpleView()||!hero.clientWidth)return;
  const dark=document.documentElement.classList.contains("night");
  const [ctx,w,h]=context(hero),d=hero.width/w;
  const layers=[],water=h*.643,sx=w*(w<600?.57:.64),sy=h*.337;
  let seed=312;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  function layer(depth){
    const el=document.createElement('canvas');el.width=hero.width+Math.ceil(64*d);el.height=hero.height;
    const p=el.getContext('2d');p.scale(d,d);p.translate(32,0);layers.push({el,depth});return p
  }
  function gradient(p,y,end,...colors){
    const g=p.createLinearGradient(0,y,0,end);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  }
  function disc(p,x,y,r,fill){p.fillStyle=fill;p.beginPath();p.arc(x,y,r,0,2*PI);p.fill()}
  const sky=layer(0);
  sky.fillStyle=dark?gradient(sky,0,water,"#071329","#203967","#645884","#dd96a1"):gradient(sky,0,water,'#92b9eb','#cedcf8','#ffdbcc','#ffcb99');sky.fillRect(-32,0,w+64,h);
  const glow=sky.createRadialGradient(sx,sy,0,sx,sy,.47*h);
  glow.addColorStop(0,dark?'#adcfff':'#fff6ca');glow.addColorStop(.42,dark?'#789bfa44':'#ffe3b785');glow.addColorStop(1,'#ffeedd00');
  disc(sky,sx,sy,h*.47,glow);disc(sky,sx,sy,h*.072,dark?'#eff8ff':'#fffde5');
  if(dark){
    let star=83;const pick=()=> (star=star*16807%2147483647)/2147483647;
    for(let i=0;i<180;i++){
      const x=pick()*w,y=pick()*.45*h;
      if(Math.hypot(x-sx,y-sy)>.1*h)disc(sky,x,y,.25+pick()*.9,'rgba(233,245,255,'+(.22+.7*pick())+')')
    }
  }
  for(let i=0;i<45;i++){
    sky.fillStyle='#fff8e425';sky.beginPath();sky.ellipse(random()*w,random()*sy*1.3,random()*w*.12,random()*h*.003,0,0,PI*2);sky.fill()
  }
  function pine(p,x,y,size,color){
    p.fillStyle=color;p.fillRect(x-size*.012,y-size,size*.024,size);
    p.beginPath();
    for(let j=0;j<16;j++){
      const f=j/16,Y=y-size+size*f*.84,b=size*(.018+f*.16)*(.63+random()*.43);
      p.moveTo(x,Y-size*.06);p.lineTo(x-b,Y+size*.1);p.lineTo(x,Y+size*.073);p.lineTo(x+b,Y+size*.11)
    }p.fill()
  }
  // Distant ridges fade into the sunset. Successive headlands frame the lake.
  const colors=dark?[['#534f87','#9b789f'],['#3c4679','#806b98'],['#273962','#645c89'],['#1a3056','#474d75'],['#102545','#243960']]:[['#a699c4','#fac6b6'],['#868aba','#e8b9bc'],['#676fa8','#cbaec7'],['#445f98','#9ca1c2'],['#2c507e','#7288ab']];
  colors.forEach(([top,base],k)=>{
    let p=layer(1+k*1.8),y0=[.465,.51,.57,.626,.695][k],phase=1.7*k;
    const ridge=x=>{
      const u=x/w;
      let a=.098*sin(u*8+phase)+.049*sin(u*18+phase)+.018*cos(u*43-k)+.008*sin(u*96+phase)+.004*cos(u*190+k);
      return h*(y0+a*(1-.82*exp(-((u-sx/w)**2)*52))-.10*exp(-((u-.99)**2)*42)+random()*.004);
    };
    p.fillStyle=gradient(p,h*(y0-.18),water,top,base);
    p.beginPath();p.moveTo(-32,water);
    let forest=[];
    for(let x=-32;x<=w+32;x+=1){let y=Math.min(water,ridge(x));p.lineTo(x,y);if(k>2&&y<water-2)forest.push([x,y])}
    p.lineTo(w+32,water);p.closePath();p.fill();
    for(const [x,y] of forest)if(random()<.55)pine(p,x,y+3,h*(.008+random()**2*.031)*(k-2),base+'aa')
  });
  let fg=layer(19); // nearest shore
  for(let side of [1,-1]){
    let bank=x=>h*(.99-.22*Math.pow(Math.max(0,1-x/(w*.21)),1.3))+(side===1?0:h*.08);
    fg.save();if(side===1){fg.translate(w,0);fg.scale(-1,1)}
    for(let j=0;j<2;j++){
      let color=dark?(j?'#050f21':'#0b1c32'):j?'#102e50':'#214774';
      fg.fillStyle=color;fg.beginPath();fg.moveTo(-32,h);
      for(let x=-32;x<w*.26;x++)fg.lineTo(x,bank(x)+j*.05*h+random()*4);
      fg.lineTo(w*.26,h+10);fg.fill();
      for(let x=-30;x<w*.23;x+=1+random()*5){
        let size=h*(.024+(.08+random()**3*.37)*Math.max(0,1-x/(w*.20)));
        pine(fg,x,bank(x)+j*.05*h+5,size,color)
      }
    }fg.restore()
  }
  layers.pop();
  const lake=dark?gradient(ctx,water,h,"#796daf77","#243e6899","#08182dfa"):gradient(ctx,water,h,'#ffddc988','#8ba2c3b0','#305788e8');
  const shimmer=Array.from({length:250},()=>[random(),random(),random()]);
  const reflection=document.createElement("canvas");reflection.width=hero.width;reflection.height=hero.height;const mirror=reflection.getContext("2d");
  const motes=Array.from({length:44},()=>[random(),random(),random()]);
  const sprite=document.createElement('canvas');sprite.width=sprite.height=48;
  const glowCtx=sprite.getContext('2d'),halo=glowCtx.createRadialGradient(24,24,0,24,24,24);
  halo.addColorStop(0,'#fffde3');halo.addColorStop(.115,'#fff6ac');halo.addColorStop(.2,'#ffd57399');halo.addColorStop(1,'#ffc46400');
  glowCtx.fillStyle=halo;glowCtx.fillRect(0,0,48,48);
  function atmosphere(t){
    ctx.save();
    if(dark){
      ctx.globalCompositeOperation='screen';
      const wash=ctx.createLinearGradient(0,0,0,h*.38);
      wash.addColorStop(0,'#67eaf800');wash.addColorStop(.68,'#48e7d53d');wash.addColorStop(.9,'#85d1ff50');wash.addColorStop(1,'#ae92ff00');
      ctx.fillStyle=wash;
      for(let x=0;x<w;x+=3){
        const u=x/w;
        const height=.64+.18*sin(u*9+t*.45)+.105*cos(u*17-t*.35)+.02*sin(u*95+t);
        ctx.globalAlpha=(.78+.19*cos(120*u+t*.8))*(.68+.32*sin(7*u+t*.36));
        ctx.setTransform(d,0,0,d*height,0,-.035*h*d);
        ctx.fillRect(x,0,3,h*.38)
      }
      ctx.setTransform(d,0,0,d,0,0);ctx.globalAlpha=1;
      for(const [a,b,c] of motes){
        const x=a*w,y=b*h*.3,f=(1+sin(t*(1+c)+a*144))/2;
        if(Math.hypot(x-sx,y-sy)<h*.1)continue;
        ctx.globalAlpha=f*.85;disc(ctx,x,y,.65+f,'#edfcff');
        if(c>.7){ctx.fillStyle='#dfedff';ctx.fillRect(x-.5,y-4*f,1,8*f);ctx.fillRect(x-4*f,y-.5,8*f,1)}
      }
      const flight=(t+9)%13;
      if(flight<1.7){
        const u=flight/1.7,X=w*(.94-.46*u),Y=h*(.028+.235*u);
        ctx.globalAlpha=sin(PI*u);const streak=ctx.createLinearGradient(X,Y,X+w*.135,Y-h*.069);
        streak.addColorStop(0,'white');streak.addColorStop(1,'#bbdfff00');
        ctx.strokeStyle=streak;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+w*.135,Y-h*.069);ctx.stroke();disc(ctx,X,Y,1.9,'white')
      }
    }else{
      for(const [a,b,c] of motes.slice(0,12)){
        const x=((a+t*.016*(.5+c))%1.5-.25)*w,y=(.04+.25*b)*h;
        ctx.save();ctx.translate(x,y);ctx.scale(w*(.12+.09*c),h*.021);
        const cloud=ctx.createRadialGradient(0,0,0,0,0,1);
        cloud.addColorStop(0,'#fffdf170');cloud.addColorStop(1,'#ffffff00');disc(ctx,0,0,1,cloud);ctx.restore()
      }
    }
    ctx.restore()
  }
  const drops=Array.from({length:Math.round(w*.44)},()=>[random(),random(),random()]);
  function drizzle(t){
    ctx.save();
    ctx.strokeStyle=dark?'#e6f1ff':'#f5fcff';ctx.lineWidth=1;
    for(let band=0;band<3;band++){
      ctx.globalAlpha=.19+band*.08;ctx.beginPath();
      for(const [a,b,c] of drops){
        if(Math.floor(c*3)!==band)continue;
        const span=h*(.65+.35*b),speed=210+260*c;
        const y=(b*h+t*speed)%span;
        const x=((a*w*1.3-y*.2+w*1.3)%(w*1.3)),len=5+12*c;
        ctx.moveTo(x,y);ctx.lineTo(x-len*.2,y+len);
        if(y<speed*.15&&span>water){
          ctx.moveTo(x-span*.2+5,span);ctx.ellipse(x-span*.2,span,5,1,0,0,PI*2)
        }
      }
      ctx.stroke()
    }
    ctx.restore()
  }
  const touches=[];
  hero.onpointerdown=e=>{
    if(simpleView()||!playing||e.offsetY<water)return;
    touches.push([e.offsetX,e.offsetY,time]);
    if(touches.length>6)touches.shift()
  };
  function ripple(x,y,age,size){
    if(age<0||age>3.6)return;
    const r=age*size;
    ctx.globalAlpha=.62*sin(PI*age/3.6)*(1-age/4);
    ctx.strokeStyle=dark?'#c4e6ff':'#fffce7';ctx.lineWidth=1.15;
    ctx.beginPath();ctx.ellipse(x,y,r,r*.18,0,0,2*PI);ctx.stroke()
  }
  function waterLife(t){
    ctx.save();
    for(const [a,b,c] of motes.slice(0,7)){
      const age=(t+a*9)%7.3,X=w*(.23+.65*b),Y=water+h*(.04+.22*c);
      ripple(X,Y,age,11);ripple(X,Y,age-.65,10);
    }
    for(const [x,y,start] of touches)for(let j=0;j<3;j++)ripple(x,y,t-start-j*.42,24);
    ctx.restore()
  }
  function fireflies(t){
    ctx.save();ctx.globalCompositeOperation='screen';
    for(const [a,b,c] of motes){
      const x=w*(.13+.9*a)+18*sin(t*.55+30*b)+8*sin(t*1.15+c*10);
      const y=h*(.56+.4*b)+12*cos(t*.67+a*22)+5*sin(t*1.43+a*8);
      const f=.5+.5*sin(t*(1.1+c)+82*b);
      const size=(10+21*c)*(.68+f*.32);
      ctx.globalAlpha=(dark?.95:.66)*f*f;
      ctx.drawImage(sprite,x-size/2,y-size/2,size,size)
    }ctx.restore()
  }
  scene=t=>{
    const drift=sin(t*.18), raining=document.documentElement.classList.contains("rainy");
    for(let {el,depth} of layers){ctx.drawImage(el,-32+drift*depth,0,el.width/d,h);if(depth===0&&!raining)atmosphere(t)}
    const shore=water*d;mirror.drawImage(hero,0,0);
    // Reflect the sky and mountains in narrow strips, with stronger ripples close to the camera.
    for(let y=0;y<h-water;y+=1.5){
      const z=y/(h-water),shift=(sin(y*2+t*1.4)+sin(y*.67-t*1.9)+cos(y*4.2+t))*(1+z*4);
      ctx.drawImage(reflection,0,Math.max(0,shore-(y*1.22+2)*d),hero.width,1.6*d,shift-14,water+y,w+28,2)
    }
    ctx.fillStyle=lake;ctx.fillRect(0,water,w,h-water);
    for(let [a,b,c] of shimmer){
      let x=sx+(a-.5)*h*(.16+b*.35)+sin(t*.72+c*48)*5;
      ctx.fillStyle=(dark?'rgba(201,227,255,':'rgba(255,246,204,')+((.27+.22*sin(t*1.4+c*200))*(1-b))+')';
      ctx.fillRect(x,water+b*(h-water),h*(.004+.033*c),.6+b)
    }
    waterLife(t);
    ctx.strokeStyle=dark?'#111c36':'#384769';ctx.lineWidth=Math.max(1,h*.0025);ctx.lineCap='round';
    if(!raining)for(let [x,y,s] of [[0,0,1],[.037,-.025,.76],[.071,.014,.63],[-.053,.033,.69],[-.083,.023,.52]]){
      let X=w*(1.16-(t*.029+.32)%1.38+x),Y=h*(.23+y+.013*cos(t*.27+s*5)),r=h*.012*s,lift=r*(.46+.28*sin(t*4+s*19));
      ctx.beginPath();ctx.moveTo(X-r,Y-lift);ctx.quadraticCurveTo(X-r*.35,Y-lift,X,Y);ctx.quadraticCurveTo(X+r*.35,Y-lift,X+r,Y-lift);ctx.stroke()
    }
    ctx.drawImage(fg.canvas,-32+drift*19,0,fg.canvas.width/d,h);if(raining){ctx.fillStyle="#18365355";ctx.fillRect(0,0,w,h);drizzle(t)}else fireflies(t)
  };scene(time)
}
function tick(now){
  if(simpleView()||!playing||!visible||document.hidden)return;
  if(now-last>=40){time+=Math.min(.08,(now-last)/1000);last=now;scene(time)}
  frame=requestAnimationFrame(tick)
}
function sync(){
  document.documentElement.classList.toggle("still",!playing);cancelAnimationFrame(frame);last=performance.now();
  button.setAttribute('aria-label',playing?'Pause landscape animation':'Play landscape animation');
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(playing?'M5 3h5v18H5zM14 3h5v18h-5z':'M6 3v18l15-9z')+'"/></svg>';
  button.title=button.getAttribute("aria-label");button.append(playing?"Pause scene":"Play scene");
  if(!simpleView()&&playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
}
button.onclick=()=>{playing=!playing;sync()};
reduce.onchange=()=>{playing=!reduce.matches;sync()};
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero);
build();sync();new ResizeObserver(build).observe(hero);
function draw(){if(simpleView())return;arts.forEach((el,k)=>{let [c,w,h]=context(el);c.fillStyle=['#0f1b35','#e5f2ed','#ebeaff'][k];c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.scale(h/120,h/120)
if(!k){let g=c.createRadialGradient(-28,0,2,0,0,65);['#fff4ab','#f8914a','#d64a2e','#822336','#231332'].forEach((v,i)=>g.addColorStop(i/4,v));c.fillStyle=g;c.beginPath();c.arc(0,0,55,0,7);c.fill();c.clip();let seed=732;function branch(x,y,a,r,b){if(!b)return;let rand=()=>((seed=seed*16807%2147483647)/2147483647-.5);let X=x+r*Math.cos(a),Y=y+r*Math.sin(a);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((X+x)/2+rand()*6,(Y+y)/2+rand()*6,X,Y);c.strokeStyle='#781931ac';c.lineWidth=b*.21;c.stroke();branch(X,Y,a+rand()*.9,r*.88,b-1);branch(X,Y,a+rand()*2,r*.65,b-1)}for(let i=0;i<9;i++)branch(-27,0,i*.7,14,7)}
else if(k===1){
 c.fillStyle='#102e33';c.fillRect(-w,-h,w*2,h*2);
 c.lineWidth=1.8;c.strokeStyle='#8fead8';c.beginPath();c.roundRect(-53,-25,101,50,6);c.stroke();
 c.fillStyle='#8fead8';c.fillRect(51,-9,5,18);
 for(let j=0;j<6;j++){c.fillStyle=j<4?'#5cd4b2':'#285253';c.fillRect(j*15-46,-18,12,36)}
 c.strokeStyle='#95e2d460';c.lineWidth=1;c.beginPath();
 for(let x=-180;x<180;x++)c.lineTo(x,41+5*Math.sin(x*.09)+3*Math.cos(x*.16));c.stroke()
}else{
 c.fillStyle='#241c46';c.fillRect(-w,-h,w*2,h*2);
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){
  const x=-68+i*34,y=-32+j*16;
  c.fillStyle=i<3?'hsl('+(248+j*8)+' 80% '+(63+12*Math.sin(i*7+j*3))+'%)':'#423864';
  c.beginPath();c.roundRect(x-14,y-5,28,10,3);c.fill();
  if(i>=3){c.strokeStyle='#b6a4f9';c.setLineDash([3,3]);c.stroke()}
 }
}})}
let prevWidth=0;
new ResizeObserver(()=>{if(prevWidth!==document.body.clientWidth){prevWidth=document.body.clientWidth;draw()}}).observe(document.body);draw()

window.addEventListener('portfolio-mode',()=>{build();draw();sync()});
