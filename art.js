const [hero,...arts]=document.querySelectorAll('canvas');
function context(el){let d=Math.min(2,devicePixelRatio),w=el.clientWidth,h=el.clientHeight;el.width=w*d;el.height=h*d;let c=el.getContext('2d');c.scale(d,d);return [c,w,h]}
function wave(t=0){const [c,w,h]=context(hero),{sin,cos,exp}=Math;let n=Math.ceil(w/8);
for(let j=0;j<82;j++){let z=j/81;c.fillStyle='rgb('+Math.floor(12+60*(1-z))+',85,240)';
for(let i=0;i<n;i++){let x=i/n,u=x-.15*z+.06;let y=.35+.42*z-.31*exp(-((u-.6)**2)*26)*cos(z*3.6-1.1+t)+.117*sin(u*10+z*4+t)-.16*exp(-((u-.98)**2)*50);
c.globalAlpha=Math.min(1,x**2*7)*(.25+.7*z);c.beginPath();c.arc(w*x,h*(.045+.83*y),(.8+z*.86)*Math.min(1,w/510+.32),0,7);c.fill()}}}
let frame;hero.onpointermove=e=>{if(!matchMedia('(prefers-reduced-motion:reduce)').matches){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>wave((e.offsetY/hero.clientHeight-.5)*.7))}};
function draw(){wave();arts.forEach((el,k)=>{let [c,w,h]=context(el);c.fillStyle=['#0f1b35','#e5f2ed','#ebeaff'][k];c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.scale(h/120,h/120)
if(!k){let g=c.createRadialGradient(-28,0,2,0,0,65);['#fff4ab','#f8914a','#d64a2e','#822336','#231332'].forEach((v,i)=>g.addColorStop(i/4,v));c.fillStyle=g;c.beginPath();c.arc(0,0,55,0,7);c.fill();c.clip();let seed=732;function branch(x,y,a,r,b){if(!b)return;let rand=()=>((seed=seed*16807%2147483647)/2147483647-.5);let X=x+r*Math.cos(a),Y=y+r*Math.sin(a);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((X+x)/2+rand()*6,(Y+y)/2+rand()*6,X,Y);c.strokeStyle='#781931ac';c.lineWidth=b*.21;c.stroke();branch(X,Y,a+rand()*.9,r*.88,b-1);branch(X,Y,a+rand()*2,r*.65,b-1)}for(let i=0;i<9;i++)branch(-27,0,i*.7,14,7)}
else if(k==1){for(let i=-18;i<=18;i++){let y=Math.sin(i*.35)*18;c.fillStyle=i%4?'#188378':'#74b597';c.fillRect(i*10,y-14,6,32+10*Math.cos(i*.45))}}
else{for(let i=-6;i<=6;i++)for(let j=-2;j<=2;j++){c.fillStyle='rgba(72,57,205,'+(.16+.8*(Math.cos(i*2+j*3)+1)/2)+')';c.beginPath();c.roundRect(i*27-11,j*23-9,22,18,4);c.fill()}}})}
new ResizeObserver(draw).observe(document.body);draw()
