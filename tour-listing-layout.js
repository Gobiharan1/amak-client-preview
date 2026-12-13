(() => {
  const root = document.querySelector('.amak-listing-layout');
  if (!root) return;
  const track = root.querySelector('[data-listing-track]');
  const progress = root.querySelector('[data-listing-progress]');
  const arrival = root.querySelector('.listing-arrival');
  const hero = root.querySelector('.premium-hero');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  function updateProgress() {
    const length = Math.max(0, track.scrollWidth - track.clientWidth);
    progress.value = length ? track.scrollLeft / length * 100 : 0;
  }
  track.addEventListener('scroll', updateProgress, { passive: true });
  track.addEventListener('keydown', event => {
    if (event.target !== track || window.innerWidth <= 760) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      track.scrollBy({ left: (event.key === 'ArrowRight' ? 1 : -1) * track.clientWidth * .7, behavior: still.matches ? 'auto' : 'smooth' });
    }
  });
  const filter = root.querySelector('[data-tour-filter]');
  function resetTrack() { track.scrollLeft = 0; requestAnimationFrame(updateProgress); }
  filter.addEventListener('submit', resetTrack);
  filter.addEventListener('reset', resetTrack);
  let pending = false;
  function updateArrival() {
    pending = false;
    if (still.matches || window.innerWidth <= 760) { hero.style.removeProperty('--listing-scale'); return; }
    const rect = arrival.getBoundingClientRect();
    const amount = Math.max(0, Math.min(1, -rect.top / Math.max(1, arrival.offsetHeight - hero.offsetHeight)));
    hero.style.setProperty('--listing-scale', String(1 + amount * .075));
  }
  function onScroll() { if (!pending) { pending = true; requestAnimationFrame(updateArrival); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { updateProgress(); onScroll(); });
  still.addEventListener('change', onScroll);
  new MutationObserver(updateProgress).observe(track, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  updateProgress(); updateArrival();
})();
