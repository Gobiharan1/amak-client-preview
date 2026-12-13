const filterButtons=[...document.querySelectorAll('[data-tn-intent]')],tourCards=[...document.querySelectorAll('[data-tn-intents]')],finder=document.querySelector('[data-tn-finder]');
function filterTours(interest,style='all'){
 let count=0;filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tnIntent===interest)));
 tourCards.forEach(card=>{const match=(interest==='all'||card.dataset.tnIntents.split(' ').includes(interest))&&(style==='all'||card.dataset.tourStyle===style);card.hidden=!match;if(match)count++});
 const status=document.querySelector('[data-tn-status]');if(status)status.textContent=`${count} featured tour ${count===1?'package':'packages'}`;
 const empty=document.querySelector('[data-tour-empty]');if(empty)empty.hidden=count!==0;
 if(finder){finder.elements.interest.value=interest;finder.elements.tourStyle.value=style;}
}
filterButtons.forEach(b=>b.addEventListener('click',()=>filterTours(b.dataset.tnIntent)));
finder?.addEventListener('submit',event=>{event.preventDefault();filterTours(finder.elements.interest.value,finder.elements.tourStyle.value);const arrival=finder.elements.arrival.value,adults=finder.elements.adults.value;const message=finder.querySelector('[data-finder-message]');message.replaceChildren();if(arrival){message.append(document.createTextNode(`Planning for ${arrival}, ${adults} travellers? `));const a=document.createElement('a');const params=new URLSearchParams({arrival,adults,interest:finder.elements.interest.selectedOptions[0].textContent});a.href='/tailor-made-tours-2/?'+params;a.textContent='Request a quote for these dates';message.append(a);}document.getElementById('featured-tours').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
const hero=document.querySelector('.island-hero');
if(hero){const slides=[...hero.querySelectorAll('.island-hero-scene')],pause=hero.querySelector('[data-slide-toggle]'),reduced=matchMedia('(prefers-reduced-motion: reduce)');let active=0,timer,paused=reduced.matches,hover=false,focus=false,visible=true;
 const show=index=>{active=(index+slides.length)%slides.length;slides.forEach((slide,i)=>slide.classList.toggle('is-active',i===active));hero.querySelector('[data-slide-status]').textContent=`${active+1} / ${slides.length}`;};
 const schedule=()=>{clearTimeout(timer);if(!paused&&!hover&&!focus&&visible&&!document.hidden)timer=setTimeout(()=>{show(active+1);schedule()},6500)};
 const update=()=>{pause.textContent=paused?'Play':'Pause';pause.setAttribute('aria-label',paused?'Resume slideshow':'Pause slideshow');schedule()};
 hero.querySelector('[data-slide-prev]').addEventListener('click',()=>{show(active-1);schedule()});hero.querySelector('[data-slide-next]').addEventListener('click',()=>{show(active+1);schedule()});pause.addEventListener('click',()=>{paused=!paused;focus=false;update()});
 hero.addEventListener('mouseenter',()=>{hover=true;schedule()});hero.addEventListener('mouseleave',()=>{hover=false;schedule()});hero.addEventListener('focusin',e=>{focus=e.target!==pause;schedule()});hero.addEventListener('focusout',e=>{focus=hero.contains(e.relatedTarget)&&e.relatedTarget!==pause;schedule()});document.addEventListener('visibilitychange',schedule);new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule()},{threshold:.15}).observe(hero);reduced.addEventListener('change',()=>{if(reduced.matches)paused=true;update()});update();
}
const quoteParams=new URLSearchParams(location.search);document.querySelectorAll('[data-enquiry]').forEach(form=>{for(const key of ['arrival','adults']){const value=quoteParams.get(key);if(value&&form.elements[key]&&((key==='arrival'&&/^\d{4}-\d{2}-\d{2}$/.test(value))||(key==='adults'&&Number(value)>=1&&Number(value)<=50)))form.elements[key].value=value;}});

// Geometry follows scroll position in both directions, with no accumulated state.
(()=>{const stage=document.querySelector('[data-scroll-bend]'),path=stage?.querySelector('[data-bend-path]');if(!path)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0;
 const draw=()=>{frame=0;const rect=stage.getBoundingClientRect(),height=window.innerHeight;const progress=reduced.matches?0:Math.max(0,Math.min(1,(height-rect.bottom)/(height*.8)));const edge=180-155*progress;path.setAttribute('d',`M0 0H1440V${edge.toFixed(2)}Q720 ${(360-edge).toFixed(2)} 0 ${edge.toFixed(2)}Z`);stage.style.setProperty('--bend-progress',progress.toFixed(3));};
 const request=()=>{if(!frame)frame=requestAnimationFrame(draw)};addEventListener('scroll',request,{passive:true});addEventListener('resize',request);reduced.addEventListener('change',request);draw();
})();
