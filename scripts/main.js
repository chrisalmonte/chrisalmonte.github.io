/* Mobile offcanvas behaviour */
(() => {
  const navPanel = document.getElementById('nav');
  if (!navPanel) return;

  const navOffcanvas = bootstrap.Offcanvas.getOrCreateInstance(navPanel);

  document.querySelectorAll('#nav .nav-link').forEach(link => {
    link.addEventListener('click', event => {
      if (!navPanel.classList.contains('show')) return;

      event.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));

      navPanel.addEventListener('hidden.bs.offcanvas', () => {
        target?.scrollIntoView();
      }, { once: true });

      navOffcanvas.hide();
    });
  });
})();

/* Portfolio filter */
(() => {
  const grid = document.getElementById('projects-grid');
  const buttons = document.querySelectorAll('#filters button');
  const moreBtn = document.getElementById('show-more');
  if (!grid || !moreBtn) return;

  const cards = [...grid.querySelectorAll('.project')];
  const FADE = 200; //Same as CSS transition
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let filter = 'all';
  let expanded = false;
  let pending = null;

  const PREVIEW_ROWS = { mobile: 4, tablet: 3, desktop: 3 };

  // Same as row-cols-1 row-cols-md-2 row-cols-lg-3
  function getLimit() {
    if (window.matchMedia('(min-width: 992px)').matches) return 3 * PREVIEW_ROWS.desktop;
    if (window.matchMedia('(min-width: 768px)').matches) return 2 * PREVIEW_ROWS.tablet;
    return 1 * PREVIEW_ROWS.mobile;
  }

  function update(immediate = false) {
    clearTimeout(pending);

    const limit = getLimit();
    const matching = cards.filter(card =>
      filter === 'all' || card.dataset.category.split(' ').includes(filter)
    );
    const visible = new Set(expanded ? matching : matching.slice(0, limit));

    moreBtn.classList.toggle('d-none', matching.length <= limit);
    moreBtn.textContent = expanded ? 'Show less' : 'Show more';
    moreBtn.setAttribute('aria-expanded', String(expanded));

    const apply = () => {
      cards.forEach(card => {
        card.classList.toggle('d-none', !visible.has(card));
        card.classList.add('is-hidden');
      });
      void grid.offsetWidth;
      // Fade in
      visible.forEach(card => card.classList.remove('is-hidden'));
    };

    if (immediate || reduceMotion.matches) {
      cards.forEach(card => {
        card.classList.toggle('d-none', !visible.has(card));
        card.classList.remove('is-hidden');
      });
      return;
    }

    // Fade out
    const shown = cards.filter(card => !card.classList.contains('d-none'));
    shown.forEach(card => card.classList.add('is-hidden'));

    // Swap layout and fade in
    pending = setTimeout(apply, shown.length ? FADE : 0);
  }

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      filter = button.dataset.filter;
      // Collapse filter
      expanded = false;

      buttons.forEach(b => {
        const isActive = b === button;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      update();
    });
  });

  moreBtn.addEventListener('click', () => {
    expanded = !expanded;
    update(true);
  });

  // Recalculate when grid changes
  ['(min-width: 768px)', '(min-width: 992px)'].forEach(query => {
    window.matchMedia(query).addEventListener('change', () => update(true));
  });

  update(true);
})();

/* Project modal */
(() => {
  const modalEl = document.getElementById('projectModal');
  if (!modalEl) return;

  const titleEl = modalEl.querySelector('#projectModalTitle');
  const bodyEl = modalEl.querySelector('#projectModalBody');
  const scrollEl = modalEl.querySelector('.modal-body');

  let controller = null;

  modalEl.addEventListener('show.bs.modal', async event => {
    const trigger = event.relatedTarget;
    if (!trigger) return;

    const card = trigger.closest('.project');
    const openEl = modalEl.querySelector('[data-modal-action="open"]');

    titleEl.textContent = card.querySelector('.card-title').textContent.trim();
    bodyEl.innerHTML = '<p class="text-body-secondary">Loading…</p>';
    scrollEl.scrollTop = 0;
    openEl.href = trigger.href;

    controller?.abort();
    controller = new AbortController();

    try {
      const response = await fetch(trigger.href, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      const content = doc.querySelector('.project-content');
      if (!content) throw new Error('No .project-content found');

      bodyEl.innerHTML = content.innerHTML;
      bodyEl.querySelectorAll('.carousel').forEach(el => bootstrap.Carousel.getOrCreateInstance(el));
    } catch (error) {
      if (error.name === 'AbortError') return;
      bodyEl.innerHTML = '<p>Error retrieving project information.</p>';
      console.error('Project load failed:', error);
    }
  });

  modalEl.addEventListener('hidden.bs.modal', () => {
    controller?.abort();
    bodyEl.innerHTML = '';
  });

  // scroll to top
  modalEl.querySelector('[data-modal-action="top"]').addEventListener('click', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollEl.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
})();

/* Category badges */
(() => {
  const specialLabels = { cg: 'CG' };
  
  document.querySelectorAll('#portfolio .project').forEach(card => {
    const footer = card.querySelector('.card-footer');
    if (!footer) return;

    card.dataset.category.split(' ').reverse().forEach(category => {
      const badge = document.createElement('span');
      badge.className = 'badge badge-category';
      badge.textContent = specialLabels[category] ?? category;
      footer.prepend(badge);
    });
  });
})();
