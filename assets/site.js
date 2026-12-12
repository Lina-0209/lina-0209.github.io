(() => {
  const root = document.documentElement;
  const theme = document.getElementById('theme');
  function updateTheme() {
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-pressed', String(dark));
    document.querySelector('meta[name=theme-color]').content = dark ? '#101c2b' : '#ffffff';
  }
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('nan-theme', root.dataset.theme); } catch {}
    updateTheme();
  });
  updateTheme();

  const links = [...document.querySelectorAll('#site-navigation a')];
  const sections = links.map(link => document.querySelector(link.hash));
  let current, pending = false;
  function syncNav() {
    pending = false;
    const index = sections.reduce((last, section, i) =>
      section.getBoundingClientRect().top <= 125 ? i : last, 0);
    if (index === current) return;
    current = index;
    links.forEach((link, i) => {
      link.classList.toggle('current', i === current);
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleNav() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(syncNav);
  }
  window.addEventListener('scroll', scheduleNav, {passive: true});
  window.addEventListener('resize', scheduleNav);
  window.addEventListener('pageshow', scheduleNav);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleNav).observe(document.body);
  syncNav();

  const example = document.querySelector('.pave-example');
  if (example) {
    const questions = example.querySelectorAll('[data-object]');
    const answer = example.querySelector('.example-answer');
    questions.forEach(button => button.addEventListener('click', () => {
      example.dataset.target = button.dataset.object;
      questions.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      answer.textContent = button.dataset.answer;
    }));
    example.classList.add('interactive');
  }

  let toastTimer;
  function showToast(message) {
    const toast = document.querySelector('.toast');
    if (!toast) return;
    toast.textContent = message;toast.hidden = false;
    clearTimeout(toastTimer);toastTimer = setTimeout(() => {toast.hidden = true;},3000);
  }
  function updateCopyLabels() {
    document.querySelectorAll('[data-copy-email]').forEach(button => {
      const copied = button.dataset.copied === 'true';
      const label = (copied ? 'Email copied' : 'Copy email');
      button.setAttribute('aria-label',label);
      button.title = label;
    });
  }
  const copyFeedbackTimers = new WeakMap();
  document.querySelectorAll('[data-copy-email]').forEach(button => button.addEventListener('click',async () => {
    const address = 'nli841@connect.hkust-gz.edu.cn';
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(address);
      button.dataset.copied = 'true';
      clearTimeout(copyFeedbackTimers.get(button));
      copyFeedbackTimers.set(button,setTimeout(() => {
        delete button.dataset.copied;
        updateCopyLabels();
      },2200));
      updateCopyLabels();
      showToast('Email copied');
    } catch {
      showToast('Please select the email address to copy it');
    }
  }));
  updateCopyLabels();
})();
