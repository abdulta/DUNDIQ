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

/* seamless continuous marquee cloning + staggered scroll reveal */
document.querySelectorAll('.marquee-track').forEach(track=>{
  if(track.dataset.cloned)return;
  const clone=[...track.children].map(el=>{
    const copy=el.cloneNode(true);
    copy.setAttribute('aria-hidden','true');
    return copy;
  });
  clone.forEach(el=>track.appendChild(el));
  track.dataset.cloned='1';
});

const craftBands=[...document.querySelectorAll('.craft-band')];
if(craftBands.length){
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const io=new IntersectionObserver(entries=>{
      entries.forEach(en=>{
        if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}
      });
    },{threshold:.12});
    craftBands.forEach(el=>io.observe(el));
  } else {
    craftBands.forEach(el=>el.classList.add('in'));
  }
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