(() => {
  'use strict';
  const $ = (q) => document.querySelector(q);
  const video = $('#hero-video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [
    {label:'A home, beautifully imagined', title:'Extraordinary spaces.<br><em>Everyday living.</em>', description:'A little more warmth. A little more you.<br> Interiors that turn a house into your favourite place.', start:0.12, end:2.2},
    {label:'Your own quiet world', title:'A softer end to the day.<br><em>A beautiful new beginning.</em>', description:'Layered textures. Gentle light. Thoughtful details.<br> A bedroom made for your slower moments.', start:4.1, end:6.1},
    {label:'The heart of your home', title:'More than a kitchen.<br><em>A place to connect.</em>', description:'For the first coffee and the longest conversations.<br> Beautifully considered. Made for everyday life.', start:6.9, end:8.1},
    {label:'Room for your best ideas', title:'A quieter corner.<br><em>A clearer mind.</em>', description:'Natural light. Thoughtful storage. Space to think.<br> A workspace that makes room for possibility.', start:12, end:14.4},
    {label:'Your personal retreat', title:'Leave the world behind.<br><em>Come home to calm.</em>', description:'Warm lighting, tactile finishes and a slower rhythm.<br> A private sanctuary, beautifully imagined.', start:16.1, end:19.5}
  ];
  const film = $('.film-scroll'), layer = $('.film-layer'), copy = $('#hero-copy');
  const buttons = [...document.querySelectorAll('[data-chapter]')];
  let motion = !reduced.matches, currentChapter = -1, frame = 0, desiredTime = .12, seeking = false, previousTime = -1;
  function displayChapter(index) {
    if(index === currentChapter) return;
    currentChapter = index;
    const c = chapters[index];
    $('#scene-label').textContent = c.label;
    $('#scene-title').innerHTML = c.title;
    $('#scene-description').innerHTML = c.description;
    $('#scene-number').textContent = String(index + 1).padStart(2,'0');
    buttons.forEach((b,i) => { b.classList.toggle('active', i===index); if(i===index)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current'); });
  }
  function seek() {
    if(!video.duration || video.readyState < 2 || seeking || Math.abs(video.currentTime-desiredTime)<.035) return;
    seeking = true;
    video.currentTime = Math.min(desiredTime,video.duration-.1);
  }
  video.addEventListener('seeked', () => {seeking=false;if(motion)seek();});
  video.addEventListener('loadeddata', () => {seeking=false;seek();});
  video.addEventListener('error', () => {$('#film-error').hidden = false;});
  function update() {
    frame = 0;
    const rect = film.getBoundingClientRect();
    const travel = Math.max(1,film.offsetHeight-innerHeight);
    const progress = Math.max(0,Math.min(1,-rect.top/travel));
    $('#site-header').classList.toggle('solid',scrollY>70);
    $('#film-progress').style.width = `${progress*100}%`;
    if(motion) {
      const index = Math.min(chapters.length-1,Math.floor(progress*chapters.length));
      const local = Math.min(1,progress*chapters.length-index);
      displayChapter(index);
      desiredTime = chapters[index].start+(chapters[index].end-chapters[index].start)*local;
      if(Math.abs(desiredTime-previousTime)>.02){seek();previousTime=desiredTime;}
      copy.style.opacity = 1;
      copy.style.transform = `translateY(calc(-43% - ${local*12}px))`;
      layer.style.transform = `scale(${1.025+progress*.065}) rotateX(${progress*1.3}deg) translateY(${-progress*1.4}%)`;
    }
  }
  function schedule(){if(!frame) frame=requestAnimationFrame(update);}
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule, {passive:true});
  function syncMotion(){
    document.body.classList.toggle('motion-off',!motion);
    $('#motion-toggle').setAttribute('aria-pressed', String(!motion));
    $('#motion-toggle').innerHTML = motion?'Motion on <span aria-hidden="true">Ⅱ</span>':'Motion off <span aria-hidden="true">▷</span>';
    if(!motion){copy.style.opacity=1;copy.style.transform='';layer.style.transform='';}
    schedule();
  }
  $('#motion-toggle').addEventListener('click',()=>{motion=!motion;syncMotion();});
  reduced.addEventListener('change',()=>{motion=!reduced.matches;syncMotion();});
  buttons.forEach((b,index) => b.addEventListener('click',()=>{
    displayChapter(index);
    desiredTime=chapters[index].start;
    seek();
    if(motion&&!reduced.matches){const top=scrollY+film.getBoundingClientRect().top;scrollTo({top:top+(film.offsetHeight-innerHeight)*(index/chapters.length+.01),behavior:'smooth'});}
  }));
  document.querySelectorAll('video[data-still]').forEach(v=>{
    const setStill=()=>{v.pause();v.currentTime=Number(v.dataset.still);};
    if(v.readyState>=1)setStill();
    else v.addEventListener('loadedmetadata',setStill,{once:true});
  });
  const menu=$('.menu-toggle'), mobile=$('#mobile-nav');
  function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');mobile.hidden=true;}
  menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');mobile.hidden=!open;});
  mobile.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  const dialog=$('#brief-dialog'), form=$('#brief-form');
  let lastTrigger=null, briefUrl=null;
  function openBrief(trigger,space){lastTrigger=trigger;closeMenu();$('#brief-form-panel').hidden=false;$('#brief-success').hidden=true;if(space)form.elements.space.value=space;dialog.showModal();document.body.classList.add('dialog-open');}
  document.querySelectorAll('[data-brief]').forEach(b=>b.addEventListener('click',()=>openBrief(b)));
  document.querySelectorAll('[data-space]').forEach(b=>b.addEventListener('click',()=>openBrief(b,b.dataset.space)));
  $('.dialog-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');lastTrigger?.focus();});
  form.addEventListener('submit',e=>{
    e.preventDefault();if(!form.reportValidity())return;
    const data=Object.fromEntries(new FormData(form));
    const text=`GALAXY INTERIORS\nLuxury Lives Here\n\nYOUR PROJECT BRIEF\n\nName: ${data.name.trim()}\nSpace: ${data.space}\nPreferred style: ${data.style}\n\nYour ideas:\n${data.ideas.trim()||'To explore together.'}\n\nPrepared on ${new Date().toLocaleDateString('en-IN')}.\nThis brief was created on your device and has not been sent to Galaxy Interiors.\n`;
    if(briefUrl)URL.revokeObjectURL(briefUrl);
    briefUrl=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    $('#download-brief').href=briefUrl;
    $('#brief-form-panel').hidden=true;$('#brief-success').hidden=false;$('#download-brief').focus();
  });
  $('#edit-brief').addEventListener('click',()=>{$('#brief-form-panel').hidden=false;$('#brief-success').hidden=true;form.elements.name.focus();});
  $('#year').textContent=new Date().getFullYear();
  displayChapter(0);syncMotion();
})();
