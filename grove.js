(()=>{
 const $=id=>document.getElementById(id);
 const nav=[...document.querySelectorAll('header nav a')];
 function highlight(){
   const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-3;
   const active=atEnd?nav.at(-1):nav.filter(a=>$(a.hash.slice(1)).getBoundingClientRect().top<innerHeight*.34).at(-1);
   for(const a of nav)if(active===a)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
 }
 addEventListener('scroll',highlight,{passive:true});highlight();
 const slider=$('discharge');
 function dispatch(){
   const now=+slider.value,left=6-now;
   $('allocation').textContent=now+' kWh';
   $('today').textContent='Use now · '+now+' kWh';
   $('later').textContent='Save · '+left+' kWh';
   [...$('battery').children].forEach((v,i)=>v.classList.toggle('now',i<now));
   $('decision').textContent='Grid purchases cost ₹'+(4-now)*5+' now. If the evening shortfall is 5 kWh, you’ll spend another ₹'+Math.max(0,5-left)*10+'. If it’s only 2 kWh, the battery covers it.';
 }
 slider.oninput=dispatch;dispatch();
 const copy=$('copyEmail'),label=copy.querySelector('span');
 let reset;
 copy.onclick=async()=>{
   try{await navigator.clipboard.writeText($('address').textContent);label.textContent='Copied'}
   catch{const range=document.createRange();range.selectNodeContents($('address'));const selection=getSelection();selection.removeAllRanges();selection.addRange(range);label.textContent='Email selected'}
   clearTimeout(reset);reset=setTimeout(()=>label.textContent='Copy email',2300)
 };
 const sound=$('radio'),picture=$('soundPicture'),ctx=picture.getContext('2d'),source=document.querySelector('.hero canvas');
 let capture;
 function updateCover(){
   if(!sound.open||document.hidden)return;
   const width=Math.min(source.width,source.height*1.8);
   if(width)ctx.drawImage(source,source.width-width,source.height*.09,width,source.height*.84,0,0,640,300);
 }
 function watchCover(){
   clearInterval(capture);
   if(sound.open){updateCover();capture=setInterval(updateCover,130)}
 }
 new MutationObserver(watchCover).observe(sound,{attributes:true,attributeFilter:['open']});
 const direct=()=>{const project=$(location.hash.slice(1));if(project?.matches('details'))project.open=true};
 addEventListener('hashchange',direct);direct()
})();
