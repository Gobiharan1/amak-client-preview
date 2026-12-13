// Progressive enhancement: all route anchors and itinerary text work without this script.
document.querySelectorAll('.amak-itinerary-layout').forEach(layout=>{
 const stops=[...layout.querySelectorAll('[data-route-stop]')],days=[...layout.querySelectorAll('[data-itinerary-day]')],name=layout.querySelector('[data-selected-stop]'),note=layout.querySelector('[data-selected-note]');
 let activeDay='';
 function activate(stop){activeDay=stop.dataset.dayTarget;stops.forEach(s=>{if(s===stop)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current')});days.forEach(d=>d.classList.toggle('is-route-active',d.dataset.itineraryDay===stop.dataset.dayTarget));name.textContent=stop.textContent.replace(/^\d+\s*/,'').trim();const day=days.find(d=>d.dataset.itineraryDay===stop.dataset.dayTarget);note.textContent=day?day.querySelector('h3').textContent:'This stop is in the published route, but a specific day or exact location is not confirmed. Read the full itinerary and discuss it with AMAK.';}
 stops.forEach(stop=>stop.addEventListener('click',()=>activate(stop)));
 // Reading an itinerary entry updates the map; it does not move focus or scroll the page.
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(!visible||visible.target.dataset.itineraryDay===activeDay)return;const stop=stops.find(s=>s.dataset.dayTarget===visible.target.dataset.itineraryDay);if(stop)activate(stop)},{rootMargin:'-15% 0px -50% 0px',threshold:[0,.2,.5]});days.forEach(d=>observer.observe(d));}
});
