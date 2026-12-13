// The ordered HTML links provide the complete route, even with scripting disabled.
for (const layout of document.querySelectorAll('.amak-itinerary-layout')) {
  const stops = [...layout.querySelectorAll('a[data-route-stop]')];
  const days = [...layout.querySelectorAll('[data-itinerary-day]')];
  const pins = [...layout.querySelectorAll('[data-route-pin]')];
  const name = layout.querySelector('[data-selected-stop]');
  const note = layout.querySelector('[data-selected-note]');
  const schematic = layout.querySelector('.amak-route-map');
  const title = stop => stop.textContent.replace(/^\d+\s*/, '').trim();
  // These short route labels also occur in the source schedules in their longer forms.
  const equivalents = {
    'Temple of the Tooth': 'temple of the sacred tooth relic',
    'cultural show': 'kandyan cultural dance show',
    'Sari Ella': 'sari (saree) ella'
  };
  function dayFor(stop) {
    const day = days.find(d => d.dataset.itineraryDay === stop.dataset.dayTarget);
    return day || (activityFor(stop) ? days[0] : undefined);
  }
  const firstFor = day => stops.find(stop => dayFor(stop) === day);
  const items = [...layout.querySelectorAll('.amak-day-heading li:not([hidden])')];
  const active = () => stops.find(stop => stop.hasAttribute('aria-current'));
  if (!stops.length) continue;

  // Only match an actual line from a single-day itinerary. Broad or unplaced
  // stops retain their existing day / itinerary link without a fabricated time.
  function activityFor(stop) {
    if (days.length !== 1 || (!stop.dataset.dayTarget && !equivalents[title(stop)])) return;
    const place = title(stop).toLowerCase();
    if (stops.filter(s => title(s).toLowerCase() === place).length > 1) return;
    const alternative = equivalents[title(stop)];
    return items.find(li => {
      const text = li.textContent.toLowerCase();
      return text.includes(place) || (alternative && text.includes(alternative));
    });
  }

  function select(stop) {
    const day = dayFor(stop);
    const item = activityFor(stop);
    stops.forEach(s => s === stop ? s.setAttribute('aria-current','step') : s.removeAttribute('aria-current'));
    pins.forEach(pin => pin.classList.toggle('is-active', pin.dataset.routePin === stop.dataset.routeStop));
    days.forEach(d => d.classList.toggle('is-route-active', d === day));
    items.forEach(li => li.classList.toggle('active-activity', li === item));
    name.textContent = title(stop);
    note.textContent = item ? item.textContent : day ? day.querySelector('h3').textContent :
      'This stop appears in the route. Ask AMAK where it fits into the itinerary.';
  }

  // Visible map nodes are a pointer shortcut to the same native, keyboard-accessible links.
  pins.forEach(pin => {
    const stop = stops[Number(pin.dataset.routePin)];
    pin.addEventListener('click', () => stop.click());
    pin.classList.add('selectable');
  });
  stops.forEach(stop => stop.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    select(stop);
    if (!dayFor(stop)) {
      event.preventDefault();
      schematic.querySelector('.amak-route-selected').scrollIntoView({block:'nearest'});
      return;
    }
    const item = activityFor(stop);
    if (item) {
      event.preventDefault();
      item.tabIndex = -1;
      item.focus({preventScroll:true});
      const previous = item.previousElementSibling;
      const start = previous?.classList.contains('time-slot') ? previous : item;
      start.scrollIntoView({block:'start'});
    }
  }));
  select(stops[0]);
  // Keep the highlight in sync while reading, preserving a more specific selection
  // when multiple stops share a day. Scrolling never changes focus.
  let pending = false;
  function update() {
    pending = false;
    const at = Math.min(240, innerHeight * .34);
    const entry = days.find(day => {
      const box = day.getBoundingClientRect();
      return box.top <= at && box.bottom > at;
    });
    if (!entry || dayFor(active()) === entry) return;
    const stop = firstFor(entry);
    if (stop) select(stop);
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }
  if (days.length > 1) {
    addEventListener('scroll',schedule,{passive:true});
    addEventListener('resize',schedule);
    addEventListener('pageshow',schedule);
    schedule();
  }
}
