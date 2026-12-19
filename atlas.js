// Optional display controls only. All itineraries, links and filter data are in the HTML.
(() => {
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const frames = [...document.querySelectorAll('.cover-frame')];
  if (scenes.length && scenes.length === frames.length) {
    const choose = index => {
      frames.forEach((frame,i) => frame.classList.toggle('is-current',i === index));
      scenes.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
    };
    scenes.forEach((button,i) => {
      button.addEventListener('click', () => choose(i));
      button.addEventListener('keydown',event => {
        const delta = {ArrowUp:-1, ArrowLeft:-1, ArrowRight:1, ArrowDown:1}[event.key];
        if (!delta) return;
        event.preventDefault();
        const index = (i + delta + scenes.length) % scenes.length;
        scenes[index].focus();
        choose(index);
      });
    });
    document.querySelector('.scene-select').hidden = false;
  }

  for (const collection of document.querySelectorAll('[data-collection]')) {
    const display = collection.querySelector('.atlas-view');
    const layouts = display.querySelectorAll('button');
    display.hidden = false;
    layouts.forEach(button => button.addEventListener('click', () => {
      collection.dataset.view = button.dataset.layout;
      layouts.forEach(other => other.setAttribute('aria-pressed',String(button === other)));
    }));

    const filter = collection.querySelector('[data-tour-filter]');
    if (!filter) continue;
    const empty = collection.querySelector('.no-tours');
    const showEmpty = () => {
      empty.hidden = !!collection.querySelector('[data-tour]:not([hidden])');
    };
    // app.js owns both the matching rules and the shareable query parameters.
    new MutationObserver(showEmpty).observe(filter.querySelector('[data-filter-result]'),{childList:true});
    showEmpty();
    empty.querySelector('button').addEventListener('click', () => {
      filter.reset();
      filter.elements.query.focus();
    });
  }

  const menus = [...document.querySelectorAll('.atlas-menu,.quick-directory,.chapter-menu')];
  for (const menu of menus) {
    const trigger = menu.querySelector(':scope > summary');
    if (!trigger) continue;
    // Keep the inner-page trigger in charge of both opening and closing.
    if (menu.matches('.atlas-menu')) {
      trigger.addEventListener('click', event => {
        event.preventDefault();
        menu.open = !menu.open;
      });
    }
    menu.addEventListener('toggle', () => {
      if (menu.open) menus.filter(other => other !== menu).forEach(other => other.open = false);
    });
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        event.preventDefault();
        menu.open = false;
        trigger.focus();
      }
    });
    menu.addEventListener('click', event => {
      if (event.target.closest('a')) menu.open = false;
    });
  }
  if (menus.length) {
    const closeOthers = event => menus.forEach(menu => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
    document.addEventListener('click',closeOthers);
    document.addEventListener('focusin',closeOthers);
  }
})();
