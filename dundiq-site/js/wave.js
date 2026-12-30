/* Wave headline: letters rise and fall in a travelling wave */
(function(){
  const h=document.querySelector('.hero h1');
  if(!h||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const text=h.textContent.trim().replace(/\s+/g,' ');
  h.setAttribute('aria-label',text);
  h.textContent='';
  const words=text.split(' ');
  let i=0;
  words.forEach((word,wi)=>{
    const w=document.createElement('span');
    w.className='wave-w';w.setAttribute('aria-hidden','true');
    for(const ch of word){
      const l=document.createElement('span');
      l.className='wave-l';l.textContent=ch;
      l.style.animationDelay=(i*0.07-6)+'s';
      w.appendChild(l);i++;
    }
    h.appendChild(w);
    if(wi<words.length-1)h.appendChild(document.createTextNode(' '));
  });
})();