(() => {
  const root = document.querySelector('.amak-album');
  if (!root) return;
  const dialog = root.querySelector('.album-viewer');
  const links = [...root.querySelectorAll('[data-gallery-photo]')];
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const image = dialog.querySelector('[data-album-image]');
  const caption = dialog.querySelector('[data-album-caption]');
  const status = dialog.querySelector('[data-album-status]');
  let current = 0, opener;
  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    caption.textContent = link.dataset.caption;
    status.textContent = `Photo ${current + 1} of ${links.length}`;
  }
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    show(index);
    dialog.showModal();
  }));
  dialog.querySelector('[data-album-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-album-previous]').addEventListener('click', () => show(current - 1));
  dialog.querySelector('[data-album-next]').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      const controls = [...dialog.querySelectorAll('button:not([disabled])')];
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
  });
  dialog.addEventListener('close', () => opener?.focus());
})();
