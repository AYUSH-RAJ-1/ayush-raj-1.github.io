// Lake at Dusk — original score. All sounds are synthesized locally.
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
const play=document.querySelector('#listen'),level=document.querySelector('#volume'),mute=document.querySelector('#mute');
level.value=read('volume')||36;
let ac,bus,timer,next,bar=0,active=false,muted=false,busy=false;
const score=[
 [[38,45,52,57,61],[69,76,73,71]],[[33,40,47,52,56],[68,71,76]],
 [[35,42,49,50,57],[73,69,66,64]],[[31,38,45,54,59],[62,69,71]],
 [[38,45,49,52,57],[66,73,76,81]],[[37,45,52,56,59],[76,71,69]],
 [[35,42,50,54,61],[73,78,76,69]],[[31,38,45,50,57],[71,69,64]]
];
function note(n,t,pad,pan){
 const gain=ac.createGain(),stereo=ac.createStereoPanner(),env=gain.gain;
 stereo.pan.value=pan;gain.connect(stereo).connect(bus);
 env.setValueAtTime(0,t);env.linearRampToValueAtTime(pad?.063:.095,t+(pad?1.9:.024));
 if(pad)env.linearRampToValueAtTime(.045,t+4.1);
 env.exponentialRampToValueAtTime(.0001,t+(pad?8:4.7));
 for(const [ratio,amp] of (pad?[[1,.68],[1.002,.32]]:[[1,.8],[2,.15],[3,.05]])){
   const osc=ac.createOscillator(),g=ac.createGain();osc.frequency.value=440*2**((n-69)/12)*ratio;
   g.gain.value=amp;osc.connect(g).connect(gain);osc.start(t);osc.stop(t+(pad?8.1:4.8));
 }
}
function schedule(){
 if(next<ac.currentTime)next=ac.currentTime+.05;
 while(next<ac.currentTime+1.2){
  const [chord,melody]=score[bar++%score.length];
  chord.forEach((n,i)=>note(n,next+i*.065,true,(i-2)*.19));
  melody.forEach((n,i)=>note(n,next+[.08,1.58,2.35,3.83][i],false,.26*Math.sin(bar+i)));
  next+=6;
 }
}
function volume(){
 if(bus)bus.gain.setTargetAtTime(muted||!active?0:Number(level.value)/100,ac.currentTime,.06);
 const silent=muted||level.value==='0';
 mute.setAttribute('aria-label',silent?'Unmute music':'Mute music');
 mute.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="'+(silent?'M16 10l5 5m0-5-5 5':'M16 9q3 3 0 6m3-9q6 6 0 12')+'"/></svg>';
}
level.oninput=()=>{muted=false;save('volume',level.value);volume()};
mute.onclick=()=>{if(+level.value===0){level.value=36;muted=false}else muted=!muted;volume()};
play.onclick=async()=>{
 if(busy)return;busy=true;
 try{
  if(!ac){
   ac=new AudioContext();bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination);
   const delay=ac.createDelay(),echo=ac.createGain();delay.delayTime.value=.56;echo.gain.value=.22;
   bus.connect(delay).connect(echo).connect(ac.destination);echo.connect(delay);next=ac.currentTime+.05;
  }
  if(active){active=false;volume();clearInterval(timer);await new Promise(done=>setTimeout(done,350));await ac.suspend()}
  else{await ac.resume();active=true;volume();schedule();timer=setInterval(schedule,400)}
  play.parentElement.classList.toggle('on',active);play.setAttribute('aria-label',active?'Pause music':'Play music');
  play.querySelector('span').textContent=active?'Pause music':'Play music';
 }catch{play.querySelector('span').textContent='Audio unavailable'}finally{busy=false}
};
volume()
})();
