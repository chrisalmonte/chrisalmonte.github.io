const navPanel = document.getElementById('nav');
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