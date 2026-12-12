(() => {
  'use strict';
  // Native fragment navigation can now transfer keyboard focus to each target.
  document.querySelectorAll('main section[id], main article[id]').forEach(target => {
    target.tabIndex = -1;
  });
  document.querySelectorAll('.project').forEach(project => {
    const heading = project.querySelector('h3');
    if (!heading) return;
    const summary = project.querySelector('summary');
    if (summary) summary.setAttribute('aria-label', summary.textContent.trim() + ' for ' + heading.textContent.trim());
    project.querySelectorAll('[data-figure]').forEach(a => a.setAttribute('aria-haspopup', 'dialog'));
  });
  // Compact, accessible navigation on small screens.
  const header = document.querySelector('.site-header');
  const menu = document.querySelector('.menu-toggle');
  const closeMenu = () => { header?.classList.remove('is-menu-open'); menu?.setAttribute('aria-expanded','false'); };
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded',String(open));
    header?.classList.toggle('is-menu-open',open);
    if (open) header.querySelector('nav a')?.focus({preventScroll:true});
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target) || event.target.closest('#contrast,#theme,.wordmark')) closeMenu();
  });
  matchMedia('(max-width:840px)').addEventListener?.('change', closeMenu);
  document.addEventListener('keydown',event => { if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {closeMenu();menu.focus();} });
  document.addEventListener('click',event => { if (header && (!header.contains(event.target) || event.target.closest("a"))) closeMenu(); });
})();
