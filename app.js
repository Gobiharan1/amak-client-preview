// Content-first enhancements only. All tour links and source information are server-rendered.
const params=new URLSearchParams(location.search);
document.querySelectorAll('[data-enquiry]').forEach(form=>{
 const today=new Date(),iso=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
 const arrival=form.elements.arrival,departure=form.elements.departure;arrival.min=iso;departure.min=iso;
 if(params.get('date')&&params.get('date')>=iso)arrival.value=params.get('date');
 arrival.addEventListener('change',()=>{departure.min=arrival.value||iso;if(departure.value&&departure.value<arrival.value)departure.value=''});
 if(params.get('interest')&&form.elements.notes&&!form.elements.notes.value)form.elements.notes.value='I am interested in: '+params.get('interest')+'.';
 const review=form.querySelector('.enquiry-review');form.addEventListener('input',()=>review.hidden=true);
 form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const d=new FormData(form),message=form.querySelector('.form-message');if(d.get('departure')&&d.get('departure')<d.get('arrival')){message.textContent='Departure must be on or after arrival.';return}message.textContent='';
 const text=`Hello AMAK Travels, please prepare a Sri Lanka tour quote.\n\nTour: ${d.get('tour')||'Tailor-made itinerary'}\nName: ${d.get('name')}\nEmail: ${d.get('email')}\nArrival: ${d.get('arrival')}\nDeparture: ${d.get('departure')||'To discuss'}\nDuration: ${d.get('duration')?d.get('duration')+' days':'To discuss'}\nAdults: ${d.get('adults')}\nChildren: ${d.get('children')}\nHotel preference: ${d.get('hotel')}\nInterests: ${d.getAll('interest').join(', ')||'To discuss'}\nBudget: ${d.get('budget')||'To discuss'}\nNotes: ${d.get('notes')||'None'}${d.get('journeyPreferences')?'\n\nJourney preferences:\n'+d.get('journeyPreferences'):''}`;
 review.querySelector('pre').textContent=text;review.querySelector('a').href='https://wa.me/94778711641?text='+encodeURIComponent(text);review.hidden=false;review.scrollIntoView({block:'nearest',behavior:'auto'});
 });
});
document.querySelectorAll('[data-tour-filter]').forEach(form=>{const rows=[...document.querySelectorAll('[data-tour]')];if(params.get('type'))form.elements.kind.value=params.get('type');if(params.get('destination'))form.elements.query.value=params.get('destination');const run=()=>{const query=form.elements.query.value.trim().toLowerCase(),kind=form.elements.kind.value;let count=0;rows.forEach(row=>{row.hidden=!!((query&&!row.dataset.text.includes(query))||(kind&&row.dataset.kind!==kind));if(!row.hidden)count++});form.querySelector('[data-filter-result]').textContent=`${count} matching ${count===1?'tour':'tours'}.`};form.addEventListener('submit',e=>{e.preventDefault();run()});form.addEventListener('reset',()=>setTimeout(run,0));run()});
