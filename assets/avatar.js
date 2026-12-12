(() => {
  'use strict';
  const companion = document.querySelector('.avatar-companion');
  const button = companion?.querySelector('[data-avatar]');
  const sprite = button?.querySelector('.avatar-sprite');
  const greeting = companion?.querySelector('.avatar-greeting');
  const dismiss = companion?.querySelector('[data-avatar-dismiss]');
  const restore = document.querySelector('.avatar-restore');
  if (!sprite || !greeting || !dismiss || !restore) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const frames = ['5.9809% 2.0734%', '94.3381% 2.2329%', '5.9809% 98.2456%', '94.3381% 98.2456%'];
  let visible = !('IntersectionObserver' in window);
  let welcomed = false;
  let waveFrame, liftTimer, introTimer, greetingTimer;
  let current = 0;
  const active = () => visible && !companion.hidden && !document.hidden;
  const pose = index => {
    if (current === index) return;
    current = index;
    sprite.style.backgroundPosition = frames[index];
  };

  function finishWave() {
    clearTimeout(liftTimer);
    cancelAnimationFrame(waveFrame);
    pose(0);
    companion.classList.remove('saying-hi');
    button.classList.remove('is-waving', 'is-tweening');
    button.dispatchEvent(new CustomEvent('avatar:greeting', {detail:{active:false}}));
  }

  function wave() {
    if (!active() || reduced.matches || companion.classList.contains('saying-hi')) return;
    companion.classList.add('saying-hi');
    button.dispatchEvent(new CustomEvent('avatar:greeting', {detail:{active:true}}));
    liftTimer = setTimeout(() => {
      button.classList.add('is-waving');
      const start = performance.now();
      function draw(now) {
        const t = now - start;
        if (t >= 2100 || !active() || reduced.matches) return finishWave();
        const waving = t >= 245 && t < 1825;
        button.classList.toggle('is-tweening', waving);
        if (waving) {
          const p = (t - 245) / 1580;
          // Two swings, accelerating from the raised pose and easing into rest.
          const mix = .5 - .5 * Math.cos(4 * Math.PI * (p + .09 * p * (1 - p)));
          pose(mix < .5 ? 2 : 3);
          button.dispatchEvent(new CustomEvent('avatar:wave-pose', {detail:{from:2, to:3, mix}}));
        } else {
          const offset = Math.min(t, 2100 - t);
          pose(offset < 55 ? 0 : offset < 155 ? 1 : 2);
        }
        waveFrame = requestAnimationFrame(draw);
      }
      waveFrame = requestAnimationFrame(draw);
    }, 190);
  }

  document.addEventListener('guide:arrived', () => {
    if (!matchMedia('(min-width:1240px)').matches || companion.hidden) return;
    // The observer may still have the previous (hidden) frame at this point.
    visible = companion.getBoundingClientRect().height > 0;
    welcomed = true;
    refresh();
    wave();
  });

  function hideGreeting() {
    clearTimeout(greetingTimer);
    greeting.hidden = true;
    greeting.textContent = '';
  }

  function refresh() {
    clearTimeout(introTimer);
    companion.classList.toggle('on-screen', active());
    if (!active() || reduced.matches) finishWave();
    if (!active()) hideGreeting();
    if (active() && !welcomed && !reduced.matches) {
      introTimer = setTimeout(() => {
        welcomed = true;
        wave();
      }, 1200);
    }
  }

  button.addEventListener('click', () => {
    clearTimeout(introTimer);
    welcomed = true;
    // A click or keyboard activation can follow scrolling before the observer fires.
    const bounds = button.getBoundingClientRect();
    visible = bounds.bottom > 0 && bounds.top < innerHeight;
    refresh();
    if (!greeting.hidden) return hideGreeting();
    greeting.hidden = false;
    greeting.textContent = 'Hi, I’m Nan. Thanks for stopping by!';
    greetingTimer = setTimeout(hideGreeting, 4100);
    wave();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') hideGreeting();
  });
  document.addEventListener('pointerdown', event => {
    if (!greeting.hidden && !companion.contains(event.target)) hideGreeting();
  });

  function setHidden(hidden) {
    companion.hidden = hidden;
    restore.hidden = !hidden;
    try { sessionStorage.setItem('nan-avatar-hidden', String(hidden)); } catch {}
    if (hidden) welcomed = true;
    refresh();
    (hidden ? restore : button).focus({preventScroll:true});
  }
  dismiss.addEventListener('click', () => setHidden(true));
  restore.addEventListener('click', () => setHidden(false));
  try {
    companion.hidden = sessionStorage.getItem('nan-avatar-hidden') === 'true';
    restore.hidden = !companion.hidden;
  } catch {}
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .4;
      refresh();
    }, {threshold:[0, .4]}).observe(companion);
  }
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('pagehide', () => {
    clearTimeout(introTimer);
    finishWave();
    hideGreeting();
  });
  window.addEventListener('pageshow', refresh);
  reduced.addEventListener('change', refresh);
  refresh();
})();
