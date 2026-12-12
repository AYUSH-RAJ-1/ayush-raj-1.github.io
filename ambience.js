// Original instrumental tracks rendered from synthesized notes and percussion.
(()=>{
const theme=document.querySelector('#theme'), system=matchMedia('(prefers-color-scheme:dark)');
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
function setTheme(dark){
 document.documentElement.classList.toggle('night',dark);
 theme.title=dark?'Switch to light mode':'Switch to dark mode';
 theme.setAttribute('aria-label',theme.title);
 theme.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>':'<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>')+'</svg>';
}
const night=()=>document.documentElement.classList.contains('night');
setTheme(night());
theme.onclick=()=>{setTheme(!night());save('theme',night()?'dark':'light');build()};
system.onchange=()=>{if(!read('theme')){setTheme(system.matches);build()}};
const $=id=>document.getElementById(id);
const radio=$('radio'),audio=radio.querySelector('audio'),launcher=$('listen'),toggle=$('toggle'),seek=$('seek'),volume=$('volume');
const tracks=[
 ['Lake at Dusk','Warm keys','dusk',68,['#8599dd','#ffb294','#ffe8ad','#79588c','#3e4979','#182e56']],
 ['Rain on Glass','Lo-fi beats','rain',53.33,['#153453','#4a899d','#c4f5ea','#315574','#183850','#0c203b']],
 ['Aurora Drift','Ambient bells','aurora',77.85,['#161d54','#7b75cb','#e1faff','#514786','#272460','#101634']],
 ['Morning Trail','Acoustic plucks','meadow',46.67,['#82c6c9','#ffda84','#ffffda','#739486','#366a65','#143f46']]
];
const glyphs={closeRadio:'M6 6l12 12M6 18 18 6',previous:'M5 5v14M19 5 8 12l11 7Z',next:'M19 5v14M5 5l11 7-11 7Z',shuffle:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',repeat:'M5 17q-2-1-2-5t4-5h13l-3-3m3 3-3 3M19 7q2 1 2 5t-4 5H4l3-3m-3 3 3 3',play:'M7 4l13 8-13 8Z',pause:'M6 5h4v14H6zM14 5h4v14h-4z'};
function icon(el,path,fill=false){
 el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'" fill="'+(fill?'currentColor':'none')+'"/></svg>';
 el.title=el.getAttribute('aria-label');
}
for(const key of ['closeRadio','previous','next','repeat','shuffle'])icon($(key),glyphs[key]);
let index=Math.max(0,tracks.findIndex(t=>t[2]===read('track'))),ac,analyser,bins,raf,phase=0,last=0;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const poster=$('cover').firstElementChild,eq=$('spectrum').getContext('2d');
function landscape(canvas,id,t){
 const c=canvas.getContext('2d'),colors=tracks[id][4],{sin,cos,PI}=Math;
 c.setTransform(canvas.width/720,0,0,canvas.height/252,0,0);
 const g=c.createLinearGradient(0,0,0,234);g.addColorStop(0,colors[0]);g.addColorStop(.78,colors[1]);c.fillStyle=g;c.fillRect(0,0,720,252);
 if(id===2){
  for(let j=0;j<170;j++){c.fillStyle='rgba(236,255,255,'+(.45+.4*sin(t+j))+')';c.fillRect((j*173)%720,(j*j*11)%155,2,2)}
  for(let i=0;i<720;i+=3){let y=55+28*sin(i*.016+t*.4)+22*cos(i*.023);let glow=c.createLinearGradient(0,y-90,0,y+26);glow.addColorStop(0,'#46ffd400');glow.addColorStop(.78,'#63ffce80');glow.addColorStop(1,'#43edff00');c.fillStyle=glow;c.fillRect(i,y-90,3,116)}
 }
 c.beginPath();c.arc([480,200,544,315][id],94+6*sin(t*.35),id===2?32:52,0,2*PI);c.fillStyle=colors[2];c.shadowBlur=30;c.shadowColor=colors[2];c.fill();c.shadowBlur=0;
 for(let k=0;k<3;k++){
  c.fillStyle=colors[k+3];c.beginPath();c.moveTo(0,252);
  for(let x=0;x<=720;x+=2){
   let u=x+sin(t*.27)*12*(k+1);
   let y=131+k*34+27*sin(u*.011+id+k*2)+12*cos(u*.027+k)+4*sin(u*.08+id);
   c.lineTo(x,y);
   if(k===1&&id!==0&&x%8===0){let h=9+13*cos(x*8)**2;c.lineTo(x+4,y-h);c.lineTo(x+8,y)}
  }c.lineTo(720,252);c.fill();
 }
 if(id===1){c.strokeStyle='#c2f6ff66';c.beginPath();for(let j=0;j<90;j++){let y=(j*37+t*115)%276-14,x=(j*213-y*.3+750)%744;c.moveTo(x,y);c.lineTo(x-4,y+14)}c.stroke()}
 else{for(let j=0;j<26;j++){c.fillStyle='rgba(255,255,210,'+(.5+.38*sin(t+j))+')';c.beginPath();c.arc((j*173+8*t)%720,138+58*sin(j+t*.3),1.8,0,7);c.fill()}}
}
function paint(){
 landscape(poster,index,phase);eq.clearRect(0,0,640,84);
 if(analyser)analyser.getByteFrequencyData(bins);
 eq.fillStyle='#ffffffdd';
 for(let i=0;i<64;i++){
  const energy=audio.paused||!bins?0:bins[Math.round(2*Math.pow(90,Math.abs(i-31.5)/32))]/255;
  const h=4+6*(1+Math.sin(i*.7))+60*energy**2;
  eq.beginPath();eq.roundRect(i*10+2,42-h/2,5,h,2.5);eq.fill()
 }
}
function animate(now){
 if(now-last>36){phase+=Math.min(.08,(now-last)/1000);last=now;paint()}
 raf=requestAnimationFrame(animate)
}
function refresh(){
 cancelAnimationFrame(raf);
 if(!radio.open)return;
 paint();if(!audio.paused&&!reduced.matches&&!document.hidden){last=performance.now();raf=requestAnimationFrame(animate)}
}
reduced.onchange=refresh;document.addEventListener('visibilitychange',refresh);
function openPlayer(){
 radio.showModal();launcher.setAttribute('aria-expanded','true');refresh()
}
launcher.onclick=openPlayer;
$('closeRadio').onclick=()=>radio.close();
radio.onclose=()=>{launcher.setAttribute('aria-expanded','false');cancelAnimationFrame(raf)};
radio.onclick=e=>{if(e.target===radio){let b=radio.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)radio.close()}};
function sync(){
 const on=!audio.paused;
 toggle.setAttribute('aria-label',on?'Pause music':'Play music');icon(toggle,on?glyphs.pause:glyphs.play,true);
 launcher.classList.toggle('playing',on);launcher.lastElementChild.textContent=on?tracks[index][0]:'Music';
 document.body.classList.toggle('listening',on);refresh()
}
audio.onplay=audio.onpause=sync;
async function play(){
 try{
  if(!ac&&window.AudioContext){
   ac=new AudioContext();analyser=ac.createAnalyser();analyser.fftSize=2048;bins=new Uint8Array(analyser.frequencyBinCount);
   ac.createMediaElementSource(audio).connect(analyser).connect(ac.destination)
  }
  if(ac)ac.resume();
  await audio.play()
 }catch(e){if(e.name!=='AbortError')$('song').textContent='Playback unavailable. Try another track.'}
}
function progress(){
 const total=audio.duration||tracks[index][3];seek.max=total;seek.value=audio.currentTime;
 $('elapsed').textContent=clock(audio.currentTime);$('duration').textContent=clock(total);
 seek.setAttribute('aria-valuetext',clock(audio.currentTime)+' of '+clock(total))
}
audio.ontimeupdate=audio.onloadedmetadata=progress;
seek.oninput=()=>{if(audio.readyState)audio.currentTime=Number(seek.value)};
function loadTrack(i,start=true){
 index=(i+tracks.length)%tracks.length;
 const [name,mood,file]=tracks[index];save('track',file);audio.src=file+'.mp3';
 $('song').textContent=name;radio.style.setProperty('--tint',tracks[index][4][1]);
 Array.from($('tracks').children).forEach((row,n)=>row.setAttribute('aria-current',n===index));
 poster.getAnimations().forEach(a=>a.cancel());
 if(!reduced.matches)poster.animate([{opacity:.55,transform:'scale(1.08)'},{opacity:1,transform:'scale(1)'}],{duration:540,easing:'ease-out'});
 sync();progress();if(start)play()
}
tracks.forEach(([name,mood,file,length],i)=>{
 const row=document.createElement('button');
 row.innerHTML='<canvas width="110" height="78" aria-hidden="true"></canvas><span>'+name+'<em>'+mood+'</em></span><span>'+clock(length)+'</span>';
 landscape(row.firstChild,i,0);
 row.onclick=()=>i!==index?loadTrack(i):audio.paused?play():audio.pause();
 $('tracks').append(row)
});
const enabled=id=>$(id).getAttribute('aria-pressed')==='true';
for(const id of ['repeat','shuffle'])$(id).onclick=()=>$(id).setAttribute('aria-pressed',!enabled(id));
toggle.onclick=()=>audio.paused?play():audio.pause();
$('previous').onclick=()=>loadTrack(index-1);
$('next').onclick=()=>loadTrack(index+1+(enabled('shuffle')?Math.floor(Math.random()*(tracks.length-1)):0));
audio.onended=()=>enabled('repeat')?loadTrack(index):$('next').click();
function sound(){
 const silent=audio.muted||volume.value==='0';
 $('mute').setAttribute('aria-label',silent?'Unmute music':'Mute music');
 icon($('mute'),'M3 9h4l5-4v14l-5-4H3z'+(silent?'M16 10l5 5m0-5-5 5':'M16 9q3 3 0 6m3-9q6 6 0 12'));
 audio.volume=Number(volume.value)/100;save('volume',volume.value)
}
volume.value=read('volume')||36;volume.oninput=()=>{audio.muted=false;sound()};
$('mute').onclick=()=>{if(+volume.value===0){volume.value=36;audio.muted=false}else audio.muted=!audio.muted;sound()};
new IntersectionObserver(([entry])=>document.body.classList.toggle('away',!entry.isIntersecting)).observe(document.querySelector('.hero'));
sound();loadTrack(index,false)
})();
