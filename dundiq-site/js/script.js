/* ---- Home page only: hero stage + interface slideshow (skipped on other pages) ---- */
(function(){
  if(!document.getElementById('stage'))return;
const tabs=[...document.querySelectorAll('.tabs button')];
const panes={film:document.getElementById('film'),ui:document.getElementById('ui'),code:document.getElementById('code')};
const scrubRow=document.getElementById('scrubRow');
const reel=document.getElementById('reel');
const scrub=document.getElementById('scrub'),sun=document.getElementById('sun'),tc=document.getElementById('tc'),recLabel=document.getElementById('recLabel');
let hasVideo=false;

const pad=n=>String(n).padStart(2,'0');
const fmt=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t)%60)+':'+pad(Math.floor((t%1)*24));

/* tabs */
tabs.forEach(b=>b.addEventListener('click',()=>{
  tabs.forEach(t=>t.setAttribute('aria-selected',t===b));
  Object.entries(panes).forEach(([k,el])=>el.hidden=(k!==b.dataset.p));
  scrubRow.hidden=(b.dataset.p!=='film');
  if(hasVideo){ b.dataset.p==='film' ? reel.play().catch(()=>{}) : reel.pause(); }
}));

/* real video */
reel.addEventListener('loadedmetadata',()=>{
  hasVideo=true;
  recLabel.textContent='Ad, '+Math.round(reel.duration)+' sec';
});
reel.querySelector('source').addEventListener('error',()=>{
  hasVideo=false; reel.hidden=true;   /* no file yet: show the placeholder art */
  recLabel.textContent='Ad, 24 sec';
});

function tick(){
  if(hasVideo && !reel.paused && reel.duration){
    scrub.value=(reel.currentTime/reel.duration)*100;
    tc.textContent=fmt(reel.currentTime);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* scrubber */
function placeholderUpdate(){
  const v=+scrub.value/100;
  sun.style.left=(10+v*58)+'%';
  sun.style.top=(40-Math.sin(v*Math.PI)*26)+'%';
  tc.textContent=fmt(v*24);
}
scrub.addEventListener('input',()=>{
  if(hasVideo){
    reel.pause();
    reel.currentTime=(scrub.value/100)*reel.duration;
    tc.textContent=fmt(reel.currentTime);
  } else placeholderUpdate();
});
scrub.addEventListener('change',()=>{ if(hasVideo) reel.play().catch(()=>{}); });
placeholderUpdate();

/* interface auto-slide */
const shots=['assets/interface/screen-1.png','assets/interface/screen-2.png','assets/interface/screen-3.png'];
const slidesEl=document.getElementById('slides'),dotsEl=document.getElementById('dots');
let si=0,timer=null;

shots.forEach((src,i)=>{
  const slide=document.createElement('div');
  slide.className='slide';
  slide.innerHTML='<img class="bg" src="'+src+'" alt="" aria-hidden="true"><img class="fg" src="'+src+'" alt="Dundiq app design, screen '+(i+1)+'" decoding="async">';
  slidesEl.appendChild(slide);
  dotsEl.appendChild(document.createElement('span'));
});

function showSlide(i){
  si=i;
  [...slidesEl.children].forEach((im,k)=>im.classList.toggle('on',k===i));
  [...dotsEl.children].forEach((d,k)=>d.setAttribute('aria-current',k===i));
}
function stopSlides(){clearInterval(timer);}
function startSlides(){
  stopSlides();
  if(shots.length>1 && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    timer=setInterval(()=>showSlide((si+1)%shots.length),4000);
  }
}
tabs.forEach(b=>b.addEventListener('click',()=>{ b.dataset.p==='ui' ? startSlides() : stopSlides(); }));
dotsEl.hidden=shots.length<2;
showSlide(0);

})();

/* ---- Shared on every page: menu, dark mode, reveal, readers ---- */
/* services overlay */
function openMenu(){
  const menuBtn=document.getElementById('menuBtn'),overlay=document.getElementById('overlay');
  if(!overlay)return;
  const r=menuBtn.getBoundingClientRect();
  overlay.style.setProperty('--x',(r.left+r.width/2)+'px');
  overlay.style.setProperty('--y',(r.top+r.height/2)+'px');
  overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');
  menuBtn.setAttribute('aria-expanded','true');
  document.body.style.overflow='hidden';
  const c=document.getElementById('closeMenu');if(c)c.focus({preventScroll:true});
}
function closeMenu(){
  const menuBtn=document.getElementById('menuBtn'),overlay=document.getElementById('overlay');
  if(!overlay)return;
  overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');
  menuBtn.setAttribute('aria-expanded','false');
  document.body.style.overflow='';
}
document.addEventListener('click',e=>{
  if(e.target.closest('#menuBtn'))openMenu();
  else if(e.target.closest('#closeMenu')||e.target.closest('#overlay a'))closeMenu();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});

/* light / dark switch */
const themeBtn=document.getElementById('theme');
function labelTheme(){
  themeBtn.setAttribute('aria-label',document.documentElement.dataset.theme==='dark'?'Switch to light mode':'Switch to dark mode');
}
themeBtn.addEventListener('click',()=>{
  const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme',next);
  try{localStorage.setItem('theme',next)}catch(e){}
  labelTheme();
});
labelTheme();

/* scroll reveal for Three crafts cards */
const craftCards=[...document.querySelectorAll('.craft-card')];
if(craftCards.length){
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const io=new IntersectionObserver(entries=>{
      entries.forEach(en=>{
        if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}
      });
    },{threshold:.12});
    craftCards.forEach(el=>io.observe(el));
  } else {
    craftCards.forEach(el=>el.classList.add('in'));
  }
}

/* 3-second auto-swiping work thumbnail carousels */
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.reel-carousel').forEach(carousel=>{
  const slides=[...carousel.querySelectorAll('.reel-slide')];
  const progressWrap=carousel.querySelector('.reel-progress');
  const interval=+(carousel.dataset.interval||3000);
  const offset=+(carousel.dataset.offset||0);
  if(slides.length<2)return;

  carousel.style.setProperty('--slide-ms',interval+'ms');
  let index=0;
  let timer=null;
  let paused=false;
  let startX=0;

  /* Build clickable segmented progress bars */
  const bars=slides.map((_,i)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='reel-bar';
    btn.setAttribute('aria-label','Show slide '+(i+1));
    btn.innerHTML='<i></i>';
    btn.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      goTo(i);
      restartTimer();
    });
    progressWrap?.appendChild(btn);
    return btn;
  });

  function updateBars(){
    bars.forEach((b,i)=>{
      b.classList.remove('is-active','is-done');
      void b.offsetWidth; /* restart fill animation cleanly */
      if(i<index)b.classList.add('is-done');
      else if(i===index)b.classList.add('is-active');
    });
  }

  function goTo(next){
    if(next===index)return;
    const prev=index;
    index=(next+slides.length)%slides.length;
    slides.forEach((s,i)=>{
      s.classList.remove('is-prev','is-active','is-instant');
      if(i===prev)s.classList.add('is-prev');
      else if(i===index)s.classList.add('is-active');
      else{s.classList.add('is-instant');}
    });
    updateBars();
  }

  function stopTimer(){if(timer){clearInterval(timer);timer=null;}}
  function restartTimer(){
    stopTimer();
    if(reduceMotion||paused)return;
    timer=setInterval(()=>goTo(index+1),interval);
  }

  updateBars();
  if(!reduceMotion){
    setTimeout(()=>restartTimer(),offset);
  }

  carousel.addEventListener('mouseenter',()=>{paused=true;carousel.classList.add('is-paused');stopTimer();});
  carousel.addEventListener('mouseleave',()=>{paused=false;carousel.classList.remove('is-paused');restartTimer();});
  carousel.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;},{passive:true});
  carousel.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-startX;
    if(Math.abs(dx)>36){
      goTo(dx<0?index+1:index-1);
      restartTimer();
    }
  },{passive:true});
});

/* bidirectional scroll-scrubbed reading highlight */
const readEls=[...document.querySelectorAll('.scroll-read')].map(el=>{
  const text=el.textContent.trim();
  const words=text.split(/\s+/);
  el.textContent='';
  const spans=words.map((w,i)=>{
    const span=document.createElement('span');
    span.className='rw';
    span.textContent=w;
    el.appendChild(span);
    if(i<words.length-1)el.appendChild(document.createTextNode(' '));
    return span;
  });
  return {el,spans};
});

function updateScrollRead(){
  const vh=window.innerHeight||800;
  const startY=vh*0.94;
  const endY=vh*0.60;
  readEls.forEach(({el,spans})=>{
    const r=el.getBoundingClientRect();
    const total=spans.length;
    if(reduceMotion){
      spans.forEach(s=>{s.classList.add('read');s.classList.remove('reading');});
      return;
    }
    const progress=Math.max(0,Math.min(1,(startY-r.top)/(startY-endY+r.height*0.25)));
    if(progress>=0.98){
      spans.forEach(s=>{s.classList.add('read');s.classList.remove('reading');});
      return;
    }
    const activeCount=Math.floor(progress*(total+0.99));
    spans.forEach((s,i)=>{
      if(i<activeCount-1){s.classList.add('read');s.classList.remove('reading');}
      else if(i===activeCount-1){s.classList.add('reading');s.classList.remove('read');}
      else{s.classList.remove('read','reading');}
    });
  });
}
if(readEls.length){
  let readTick=false;
  const onScrollRead=()=>{
    if(!readTick){
      readTick=true;
      requestAnimationFrame(()=>{updateScrollRead();readTick=false;});
    }
  };
  window.addEventListener('scroll',onScrollRead,{passive:true});
  window.addEventListener('resize',onScrollRead,{passive:true});
  updateScrollRead();
}

/* hover preview + native modal player for video tiles */
const videoModal=document.getElementById('videoModal');
const modalVideo=document.getElementById('modalVideo');
const modalCaption=document.getElementById('modalCaption');
document.querySelectorAll('.tile[data-video]').forEach(tile=>{
  const v=tile.querySelector('video');
  tile.addEventListener('mouseenter',()=>v?.play().catch(()=>{}));
  tile.addEventListener('mouseleave',()=>{if(v){v.pause();v.currentTime=0;}});
  tile.addEventListener('click',e=>{
    if(!videoModal||!modalVideo)return;
    e.preventDefault();
    modalVideo.poster=tile.dataset.poster||'';
    modalVideo.src=tile.dataset.video;
    if(modalCaption)modalCaption.textContent=tile.dataset.title||'';
    videoModal.showModal();
    modalVideo.play().catch(()=>{});
  });
});
if(videoModal&&modalVideo){
  videoModal.querySelector('.modal-close')?.addEventListener('click',()=>videoModal.close());
  videoModal.addEventListener('click',e=>{if(e.target===videoModal)videoModal.close();});
  videoModal.addEventListener('close',()=>{modalVideo.pause();modalVideo.removeAttribute('src');modalVideo.load();});
}