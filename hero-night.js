// A decorative window over the existing slideshow. The carousel owns timing and focus.
(() => {
  const hero = document.querySelector('.island-hero');
  const scenes = hero?.querySelector('.island-hero-scenes');
  if (!scenes || !window.ResizeObserver || !HTMLImageElement.prototype.decode ||
      !CSS.supports('clip-path', 'inset(0 round 4px)')) return;

  const lens = document.createElement('div');
  lens.className = 'night-window';
  lens.setAttribute('aria-hidden', 'true');
  const panorama = document.createElement('div');
  panorama.className = 'night-panorama';
  lens.append(panorama);

  let source, point, frame;
  const close = () => {
    point = null;
    lens.classList.remove('is-open');
  };

  function draw() {
    frame = 0;
    if (!point || !panorama.firstChild) return;
    // A fast move away from Next or Previous can beat the daytime crossfade.
    if (!lens.classList.contains('is-open') && Number(getComputedStyle(source).opacity) < .99) return;
    // Narrow layouts reserve space below the photograph for the copy.
    const bounds = source.getBoundingClientRect();
    const x = point.x - bounds.left;
    const y = point.y - bounds.top;
    if (x < 0 || y < 0 || x > bounds.width || y > bounds.height) return close();
    lens.style.setProperty('--night-x', x + 'px');
    lens.style.setProperty('--night-y', y + 'px');
    lens.classList.add('is-open');
  }
  const requestDraw = () => {
    if (point && !frame) frame = requestAnimationFrame(draw);
  };

  function prepare() {
    const active = scenes.querySelector('.island-hero-scene.is-active');
    if (!active || active === source) return;
    source = active;
    lens.classList.remove('is-open');
    panorama.replaceChildren();
    const url = active.getAttribute('src');
    if (!url.endsWith('-1920.jpg')) return;
    if (!lens.isConnected) scenes.append(lens);

    const night = new Image();
    night.className = 'night-photo';
    night.alt = '';
    night.style.objectPosition = active.style.objectPosition;
    night.src = url.replace('-1920.jpg', '-night.webp');
    night.decode().then(() => {
      if (source !== active) return;
      panorama.replaceChildren(night);
      requestDraw();
    }).catch(() => {
      // Leave the original visible and avoid retrying on every pointer move.
      // Switching slides and coming back will retry this image.
      if (source === active) close();
    });
  }

  // Wait for a real mouse or trackpad. Touch scrolling never loads an alternate.
  hero.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') prepare();
  });
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || event.buttons ||
        event.target.closest('a,button,.island-slideshow-controls')) return close();
    point = {x:event.clientX, y:event.clientY};
    prepare();
    requestDraw();
  }, {passive:true});
  const change = new MutationObserver(() => {
    if (point) prepare();
  });
  scenes.querySelectorAll('.island-hero-scene').forEach(slide => {
    change.observe(slide, {attributeFilter:['class']});
  });
  scenes.addEventListener('transitionend', event => {
    if (event.target === source) requestDraw();
  });
  const resize = new ResizeObserver(([entry]) => {
    panorama.style.width = entry.contentRect.width + 'px';
    panorama.style.height = entry.contentRect.height + 'px';
    requestDraw();
  });
  resize.observe(scenes);
  for (const type of ['pointerleave', 'pointercancel', 'pointerdown']) hero.addEventListener(type, close);
  window.addEventListener('scroll', close, {passive:true});
  window.addEventListener('blur', close);
  document.addEventListener('keydown', close);
  document.addEventListener('visibilitychange', close);
})();
