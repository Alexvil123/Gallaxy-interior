(() => {
'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let motion=!reduced.matches, animation=0, smoothY=scrollY, lastRoom=-1, lastTrigger=null, briefUrl=null;
const hero=$('.hero-scroll'), video=$('#hero-video'), marquee=$('.marquee-scroll'), spaces=$('.spaces-scroll');
const header=$('#site-header'), roomImages=$$('[data-room-image]'), roomButtons=$$('[data-room]');
const rooms=[
{label:'THE LIVING ROOM',title:'Room for<br><em>real living.</em>',description:'Soft silhouettes. Natural light. Conversations that go on a little longer. A beautiful backdrop to everyday life.',space:'Living room'},
{label:'KITCHEN & DINING',title:'Made for<br><em>coming together.</em>',description:'Warm timber, tactile stone and purposeful details. A kitchen that feels just as good over morning coffee as it does over dinner.',space:'Kitchen'},
{label:'THE BEDROOM',title:'A softer place<br><em>to land.</em>',description:'Quiet tones, natural textures and light that falls just right. Your own peaceful corner of the world.',space:'Bedroom'}
];
const words=$$('[data-word-reveal]');
words.forEach(el=>{const text=el.textContent.trim();el.setAttribute('aria-label',text);el.textContent='';text.split(/\s+/).forEach((word,i)=>{const s=document.createElement('span');s.textContent=word+' ';s.setAttribute('aria-hidden','true');el.append(s);});});
const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target);}});},{threshold:.12});
$$('.reveal,.reveal-image').forEach(el=>observer.observe(el));
function sectionProgress(el,y=smoothY){return clamp((y-el.offsetTop)/Math.max(1,el.offsetHeight-innerHeight));}
function setRoom(index){
 if(index===lastRoom)return;lastRoom=index;const r=rooms[index];
 $('#room-label').textContent=r.label;$('#room-title').innerHTML=r.title;$('#room-description').textContent=r.description;$('#room-number').textContent=String(index+1).padStart(2,'0');$('#room-brief').dataset.space=r.space;
 roomButtons.forEach((b,i)=>{b.classList.toggle('active',i===index);if(i===index)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});
}
const playback=$('#hero-playback');
let userPaused=false,heroVisible=true;
video.muted=true;
function syncPlaybackButton(){
 const paused=video.paused;
 playback.classList.toggle('paused',paused);
 playback.setAttribute('aria-label',paused?'Play video':'Pause video');
 playback.querySelector('.playback-label').textContent=paused?'Play film':'Pause film';
}
function updatePlayback(){
 if(!motion||userPaused||!heroVisible||document.hidden){video.pause();syncPlaybackButton();return;}
 video.play().then(syncPlaybackButton).catch(syncPlaybackButton);
}
playback.addEventListener('click',()=>{
 if(video.paused){userPaused=false;if(!motion){motion=true;syncMotion();}else updatePlayback();}
 else{userPaused=true;video.pause();}
 syncPlaybackButton();
});
video.addEventListener('play',syncPlaybackButton);
video.addEventListener('pause',syncPlaybackButton);
video.addEventListener('loadeddata',updatePlayback);
document.addEventListener('visibilitychange',updatePlayback);
new IntersectionObserver(entries=>{heroVisible=entries[0].isIntersecting;updatePlayback();},{threshold:0}).observe(hero);
video.addEventListener('error',()=>{$('#film-error').hidden=false;});
function setHeader(){
 header.classList.toggle('scrolled',scrollY>60);
 const line=scrollY+90;let light=false;
 $$('main>section[data-theme]').forEach(s=>{if(line>=s.offsetTop&&line<s.offsetTop+s.offsetHeight)light=s.dataset.theme==='light';});
 const marqueeTravel=Math.max(1,marquee.offsetHeight-innerHeight);
 if(scrollY>=marquee.offsetTop+marqueeTravel*.54&&scrollY<marquee.offsetTop+marquee.offsetHeight)light=false;
 if(scrollY>$('.site-footer').offsetTop-90)light=false;
 header.classList.toggle('light',light);
}
function render(){
 animation=0;
 smoothY=motion?smoothY+(scrollY-smoothY)*.14:scrollY;
 if(Math.abs(scrollY-smoothY)<.1)smoothY=scrollY;
 const documentProgress=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
 $('.reading-progress span').style.transform=`scaleX(${clamp(documentProgress)})`;
 setHeader();
 if(motion){
  const hp=sectionProgress(hero);
  const expansion=clamp(hp/.8),eased=expansion*expansion*(3-2*expansion);
  const mobile=innerWidth<=700;
  const windowEl=$('.hero-window');
  windowEl.style.setProperty('--frame-top',`${(mobile?88:110)*(1-eased)}px`);
  windowEl.style.setProperty('--frame-side',`${(mobile?12:28)*(1-eased)}px`);
  windowEl.style.setProperty('--frame-bottom',`${(mobile?12:28)*(1-eased)}px`);
  windowEl.style.setProperty('--frame-radius',`${(mobile?8:12)*(1-eased)}px`);
  $('.hero-content').style.transform=`translateY(calc(-40% - ${hp*48}px))`;
  $('.hero-content').style.opacity=1-clamp((hp-.15)/.5);
  $('.hero-content').style.visibility=hp>.7?'hidden':'visible';
  $('.hero-scroll-cue').style.opacity=1-clamp(hp/.35);
  words.forEach(el=>{const top=el.getBoundingClientRect().top;const p=clamp((innerHeight*.84-top)/(innerHeight*.58));const spans=[...el.children];spans.forEach((s,i)=>s.style.opacity=String(.17+clamp((p-i/spans.length)*5)*.83));});
  $$('[data-parallax]').forEach(img=>{const rect=img.parentElement.getBoundingClientRect();if(rect.bottom<0||rect.top>innerHeight)return;const travel=(innerHeight*.5-(rect.top+rect.height*.5))*Number(img.dataset.parallax);img.style.transform=`translateY(${clamp(travel,-rect.height*.10,0)}px) scale(1.025)`;});
  const mp=sectionProgress(marquee);const growth=clamp((mp-.12)/.65);const ease=growth*growth*(3-2*growth);
  const baseWidth=mobile?65:42,baseHeight=mobile?34:42;
  const image=$('.expanding-image');image.style.width=`${baseWidth+(100-baseWidth)*ease}vw`;image.style.height=`${baseHeight+(100-baseHeight)*ease}svh`;image.style.borderRadius=`${(1-ease)*3}px`;
  image.querySelector('img').style.transform=`scale(${1.08-ease*.08})`;
  $('.line-one').style.transform=`translateX(${-12-mp*40}%)`;$('.line-two').style.transform=`translateX(${-38+mp*35}%)`;
  $('.marquee-caption').style.opacity=1-clamp(mp*3);$('.marquee-bottom').style.opacity=1-clamp(mp*3);
  const show=clamp((mp-.65)/.18);$('.expansion-copy').style.opacity=show;$('.expansion-copy').style.transform=`translateY(${(1-show)*30}px)`;$('.expansion-shade').style.opacity=show;
  const sp=sectionProgress(spaces),phase=sp*2.5;
  roomImages.forEach((el,i)=>{const amount=i===0?1:clamp((phase-(i-.6))/.6);el.style.clipPath=`inset(${(1-amount)*100}% 0 0 0)`;el.querySelector('img').style.transform=`scale(${1.08-clamp(phase-i+.6)*.08})`;});
  setRoom(Math.min(rooms.length-1,Math.max(0,Math.floor(phase+.3))));
 }
 if(motion&&smoothY!==scrollY)animation=requestAnimationFrame(render);
}
function schedule(){if(!animation)animation=requestAnimationFrame(render);}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
function syncMotion(){
 document.body.classList.toggle('motion-off',!motion);
 $('#motion-toggle').setAttribute('aria-pressed',String(!motion));
 $('#motion-toggle').innerHTML=motion?'Motion on <span aria-hidden="true">Ⅱ</span>':'Motion off <span aria-hidden="true">▷</span>';
 if(!motion){$('.hero-content').style.transform='';$('.hero-content').style.opacity=1;$('.hero-content').style.visibility='visible';$('.hero-scroll-cue').style.opacity=1;$('.hero-window').removeAttribute('style');$$('[data-parallax]').forEach(el=>el.style.transform='');}
 updatePlayback();
 schedule();
}
$('#motion-toggle').addEventListener('click',()=>{motion=!motion;syncMotion();});
reduced.addEventListener('change',()=>{motion=!reduced.matches;syncMotion();});
roomButtons.forEach((b,index)=>b.addEventListener('click',()=>{
 setRoom(index);
 if(motion&&!reduced.matches){scrollTo({top:spaces.offsetTop+(spaces.offsetHeight-innerHeight)*(index/2.5+.015),behavior:'smooth'});}
 else roomImages.forEach((el,i)=>el.style.clipPath=i<=index?'inset(0)':'inset(100% 0 0 0)');
}));
const menu=$('#main-menu'),menuToggle=$('#menu-toggle');
function closeMenu(){menu.hidden=true;menuToggle.setAttribute('aria-expanded','false');$('.menu-label').textContent='Menu';document.body.classList.remove('menu-open');}
menuToggle.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;menuToggle.setAttribute('aria-expanded',String(open));$('.menu-label').textContent=open?'Close':'Menu';document.body.classList.toggle('menu-open',open);if(open)menu.querySelector('a').focus();});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();menuToggle.focus();}if(e.key==='Tab'&&!menu.hidden){const focusable=[menuToggle,...menu.querySelectorAll('a,button')];const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
const dialog=$('#brief-dialog'),form=$('#brief-form');
function openBrief(trigger,space){lastTrigger=trigger;closeMenu();$('#brief-form-panel').hidden=false;$('#brief-success').hidden=true;if(space)form.elements.space.value=space;dialog.showModal();document.body.classList.add('dialog-open');}
$$('[data-brief]').forEach(b=>b.addEventListener('click',()=>openBrief(b)));
$$('[data-space]').forEach(b=>b.addEventListener('click',()=>openBrief(b,b.dataset.space)));
$('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');lastTrigger?.focus();});
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const data=Object.fromEntries(new FormData(form));const text=`GALAXY INTERIORS\nLuxury Lives Here\n\nYOUR PROJECT BRIEF\n\nName: ${data.name.trim()}\nSpace: ${data.space}\nPreferred style: ${data.style}\n\nYour ideas:\n${data.ideas.trim()||'To explore together.'}\n\nPrepared on ${new Date().toLocaleDateString('en-IN')}.\nThis brief was created on your device and has not been sent to Galaxy Interiors.\n`;if(briefUrl)URL.revokeObjectURL(briefUrl);briefUrl=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));$('#download-brief').href=briefUrl;$('#brief-form-panel').hidden=true;$('#brief-success').hidden=false;$('#download-brief').focus();});
$('#edit-brief').addEventListener('click',()=>{$('#brief-form-panel').hidden=false;$('#brief-success').hidden=true;form.elements.name.focus();});
$('#year').textContent=new Date().getFullYear();setRoom(0);syncMotion();
})();
