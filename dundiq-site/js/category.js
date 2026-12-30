/* category.js - builds the project grid on ai-video.html, ui-ux.html and websites.html */
(function(){
  const cat=document.body.dataset.category;
  const grid=document.getElementById('pgGrid');
  if(!grid)return;
  const list=(window.PROJECTS&&window.PROJECTS[cat])||[];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  const modal=document.getElementById('pgModal');
  const body=document.getElementById('pgBody');
  const mTitle=document.getElementById('pgTitle'),mTag=document.getElementById('pgTag'),mVisit=document.getElementById('pgVisit');

  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  const img=(src,alt,cls)=>{const i=new Image();i.src=src;i.alt=alt||'';if(cls)i.className=cls;i.loading='lazy';i.decoding='async';return i};
  const hostOf=u=>{try{return new URL(u).host.replace(/^www\./,'')}catch(e){return ''}};

  function openModal(p){
    body.innerHTML='';
    body.className='pg-body '+cat;
    if(p.youtube){
      const f=document.createElement('iframe');
      f.src='https://www.youtube-nocookie.com/embed/'+p.youtube+'?autoplay=1&rel=0';
      f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.title=p.title;
      body.classList.add('embed');body.appendChild(f);
    }else if(p.video){
      const v=document.createElement('video');
      v.src=p.video;if(p.cover)v.poster=p.cover;
      v.controls=true;v.autoplay=true;v.playsInline=true;
      body.classList.add('vid');body.appendChild(v);
    }else if(p.images&&p.images.length){
      body.classList.add('imgs');
      p.images.forEach(s=>body.appendChild(img(s,p.title)));
    }
    mTitle.textContent=p.title;mTag.textContent=p.tag||'';
    if(p.url){mVisit.href=p.url;mVisit.hidden=false}else mVisit.hidden=true;
    document.body.style.overflow='hidden';
    modal.showModal();
  }
  if(modal){
    modal.addEventListener('close',()=>{body.innerHTML='';document.body.style.overflow=''});
    modal.querySelector('.pg-x').addEventListener('click',()=>modal.close());
    modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  }

  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
  }),{threshold:.1});

  if(!list.length){
    grid.appendChild(el('p','pg-empty','New work is on the way. Check back soon.'));
    return;
  }

  list.forEach((p,n)=>{
    const opensModal=!!(p.youtube||p.video||(p.images&&p.images.length));
    const isLink=!opensModal&&!!p.url;
    const card=opensModal?el('button','pc'):isLink?el('a','pc'):el('div','pc static');
    if(opensModal){card.type='button';card.setAttribute('aria-label','Open '+p.title)}
    if(isLink){card.href=p.url;card.target='_blank';card.rel='noopener'}

    const m=el('span','pc-media');
    if(cat==='ui'){
      const bg=img(p.cover,'','pc-bg');bg.setAttribute('aria-hidden','true');
      m.append(bg,img(p.cover,p.title,'pc-fg'));
    }else if(cat==='web'){
      m.appendChild(el('span','pc-bar',hostOf(p.url)||p.title.toLowerCase()));
      const shot=el('span','pc-shot');shot.appendChild(img(p.cover,p.title));m.appendChild(shot);
    }else{
      m.appendChild(img(p.cover,p.title));
    }
    const badge=p.youtube||p.video?'▶ Watch':(p.images&&p.images.length>1)?p.images.length+' screens':(isLink?'Open ↗':'');
    if(badge)m.appendChild(el('span','pc-badge',badge));

    const cap=el('span','pc-cap');
    cap.append(el('b','',p.title),el('small','',p.tag||''));
    card.append(m,cap);
    if(opensModal)card.addEventListener('click',()=>openModal(p));

    grid.appendChild(card);
    if(reduce){card.classList.add('in')}
    else{card.style.transitionDelay=Math.min(n*60,300)+'ms';io.observe(card)}
  });

  const count=document.getElementById('pgCount');
  if(count)count.textContent=list.length+(list.length===1?' project':' projects');
})();
