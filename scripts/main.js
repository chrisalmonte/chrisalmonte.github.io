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
  const buttons = document.querySelectorAll('#filters button');
  const cards = document.querySelectorAll('#portfolio .project');

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;

      buttons.forEach(b => {
        const isActive = b === button;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      cards.forEach(card => {
        const categories = card.dataset.category.split(' ');
        card.classList.toggle('d-none', filter !== 'all' && !categories.includes(filter));
      });
    });
  });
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

  /* Modal scroll-to-top button */
  modalEl.querySelector('[data-modal-action="top"]').addEventListener('click', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollEl.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
})();

/* Category badges */
(() => {
  document.querySelectorAll('#portfolio .project').forEach(card => {
    const footer = card.querySelector('.card-footer');
    if (!footer) return;

    card.dataset.category.split(' ').reverse().forEach(category => {
      const specialLabels = { cg: 'CG' };
      const badge = document.createElement('span');
      badge.className = 'badge badge-category';
      badge.textContent = specialLabels[category] ?? category;
      footer.prepend(badge);
    });
  });
})();
