(() => {
  'use strict';

  function initializeInteractions() {
    const root = document.documentElement;
    const dialog = document.querySelector('dialog[data-figure-dialog]');
    const dialogImage = dialog?.querySelector('img[data-figure-image]');
    const dialogCaption = dialog?.querySelector('p[data-figure-caption]');
    const closeButton = dialog?.querySelector('button[data-figure-close]');
    const galleryControls = dialog?.querySelector('[data-figure-controls]');
    const previousButton = dialog?.querySelector('[data-figure-prev]');
    const nextButton = dialog?.querySelector('[data-figure-next]');
    const galleryCount = dialog?.querySelector('[data-figure-count]');
    const figureError = dialog?.querySelector('[data-figure-error]');
    const originalLink = dialog?.querySelector('[data-figure-original]');
    let figureOpener = null;
    let galleryLinks = [];
    let galleryIndex = 0;

    // Image links remain usable without JavaScript or native dialog support.
    if (dialog && dialogImage && typeof dialog.showModal === 'function') {
      const viewport = dialog.querySelector('.figure-viewport');
      const zoomSteps = [1, 1.5, 2, 3, 4, 6];
      const zoomOut = dialog.querySelector('[data-zoom="-1"]');
      const zoomIn = dialog.querySelector('[data-zoom="1"]');
      const fit = dialog.querySelector('[data-zoom="0"]');
      let step = 0;
      function zoom(next, point) {
        next = Math.max(0, Math.min(zoomSteps.length - 1, next));
        // Keep the same point in the center when changing the scale.
        const rect = dialogImage.getBoundingClientRect();
        const box = viewport.getBoundingClientRect();
        const fraction = (pos, origin, size) => size ? (pos - origin) / size : .5;
        const x = fraction(point?.clientX ?? box.left + box.width/2, rect.left, rect.width);
        const y = fraction(point?.clientY ?? box.top + box.height/2, rect.top, rect.height);
        const width = rect.width / zoomSteps[step] * zoomSteps[next];
        step = next;
        viewport.classList.toggle('is-zoomed', step > 0);
        dialogImage.style.width = step ? width + 'px' : '';
        viewport.scrollLeft = step ? x * dialogImage.offsetWidth - viewport.clientWidth/2 : 0;
        viewport.scrollTop = step ? y * dialogImage.offsetHeight - viewport.clientHeight/2 : 0;
        fit.firstElementChild.textContent = step ? (zoomSteps[step]*100) + '%' : 'Fit';
        zoomOut.disabled = step === 0;
        zoomIn.disabled = step === zoomSteps.length - 1 || !dialogImage.naturalWidth;
      }
      dialogImage.addEventListener('load', () => {
        dialogImage.hidden = false;
        if (figureError) figureError.hidden = true;
        viewport.style.setProperty('--image-ratio',dialogImage.naturalHeight / dialogImage.naturalWidth);
        zoom(0);
      });
      zoomOut.addEventListener('click', () => zoom(step-1));
      zoomIn.addEventListener('click', () => zoom(step+1));
      fit.addEventListener('click', () => zoom(0));
      dialogImage.addEventListener('click', event => {
        if (!step) zoom(2,event);
      });
      // Native touch scrolling remains available when a figure exceeds the viewport.
      let drag;
      viewport.addEventListener('pointerdown', event => {
        if (!step || event.pointerType !== 'mouse' || event.button !== 0 || event.target !== dialogImage) return;
        viewport.setPointerCapture(event.pointerId);
        viewport.classList.add('dragging');
        drag = {x:event.clientX+viewport.scrollLeft,y:event.clientY+viewport.scrollTop};
      });
      viewport.addEventListener('pointermove', event => {
        if (!drag || !viewport.hasPointerCapture(event.pointerId)) return;
        viewport.scrollLeft = drag.x - event.clientX;
        viewport.scrollTop = drag.y - event.clientY;
      });
      viewport.addEventListener('lostpointercapture', () => {
        drag = null;
        viewport.classList.remove('dragging');
      });
      window.addEventListener('resize', () => { if (dialog.open) zoom(0); });
      dialogImage.addEventListener('error', () => {
        dialogImage.hidden = true;
        if (figureError) {
          figureError.hidden = false;
          figureError.textContent = 'The preview could not load. Open the original file to view it.';
        }
      });
      const showFigure = index => {
        galleryIndex = (index + galleryLinks.length) % galleryLinks.length;
        const link = galleryLinks[galleryIndex];
        const sourceImage = link.querySelector('img');
        
        dialogImage.hidden = false;
        if (figureError) figureError.hidden = true;
        // Hidden lazy thumbnails may retain stale currentSrc values; the link is the canonical gallery resource.
        dialogImage.src = link.href;
        zoom(0);
        if (originalLink) {
          const pdf = link.dataset.figurePdf;
          originalLink.href = pdf || link.href;
          originalLink.hidden = false;
          originalLink.textContent = pdf ? 'Open vector PDF ↗' : 'Open full image ↗';
        }
        dialogImage.alt = sourceImage.alt;
        if (dialogCaption) {
          dialogCaption.textContent = link.getAttribute('data-caption-en') || sourceImage.alt;
        }
        const hasGallery = galleryLinks.length > 1;
        dialog.toggleAttribute('data-gallery-active', hasGallery);
        if (galleryControls) galleryControls.hidden = !hasGallery;
        if (galleryCount) galleryCount.textContent = `${galleryIndex + 1} / ${galleryLinks.length}`;
        if (previousButton) previousButton.setAttribute('aria-label', 'Previous image');
        if (nextButton) nextButton.setAttribute('aria-label', 'Next image');
      };

      document.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target instanceof Element ? event.target.closest('a[data-figure]') : null;
        if (!link?.querySelector('img') || dialog.open) return;
        event.preventDefault();
        figureOpener = link;
        const group = link.dataset.figureGroup;
        galleryLinks = group
          ? [...document.querySelectorAll('a[data-figure]')].filter(item => item.dataset.figureGroup === group && item.querySelector('img'))
          : [link];
        showFigure(galleryLinks.indexOf(link));
        dialog.showModal();
        closeButton?.focus({ preventScroll: true });
      });

      previousButton?.addEventListener('click', () => showFigure(galleryIndex - 1));
      nextButton?.addEventListener('click', () => showFigure(galleryIndex + 1));
      dialog.addEventListener('keydown', event => {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        if (['+','=','-','0'].includes(event.key) && dialogImage.naturalWidth) {
          event.preventDefault();
          zoom(event.key === '0' ? 0 : step + (event.key === '-' ? -1 : 1));
          return;
        }
        if (step && event.key.startsWith('Arrow')) {
          event.preventDefault();
          const delta = {ArrowUp:[0,-65],ArrowDown:[0,65],ArrowLeft:[-65,0],ArrowRight:[65,0]};
          viewport.scrollBy(...delta[event.key]);
          return;
        }
        if (galleryLinks.length < 2) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          showFigure(galleryIndex + (event.key === 'ArrowRight' ? 1 : -1));
        }
      });
      closeButton?.addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener('close', () => {
        const opener = figureOpener;
        figureOpener = null;
        galleryLinks = [];
        galleryIndex = 0;
        if (opener?.isConnected) opener.focus({ preventScroll: true });
      });
    }

    const revealElements = [...document.querySelectorAll('.reveal')];
    const motionPreference = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    let revealObserver;
    const showAllReveals = () => {
      root.classList.remove('motion-ready');
      revealObserver?.disconnect();
      revealElements.forEach(element => element.classList.add('is-visible'));
    };

    if (typeof window.IntersectionObserver === 'function' && !motionPreference?.matches) {
      try {
        revealObserver = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          });
        }, { threshold: 0, rootMargin: '0px 0px 10px 0px' });
        root.classList.add('motion-ready');
        // Never hide content while waiting for JS. Animate only on first entry.
        revealElements.forEach(element => {
          if (element.getBoundingClientRect().top > innerHeight) revealObserver.observe(element);
        });
      } catch {
        showAllReveals();
      }
    } else {
      showAllReveals();
    }
    motionPreference?.addEventListener?.('change', event => {
      if (event.matches) showAllReveals();
    });

    const progressBar = document.querySelector('.reading-progress span');
    if (progressBar) {
      let progressFrame = null;
      const updateProgress = () => {
        progressFrame = null;
        const scrollableHeight = root.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 1;
        progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
      };
      const scheduleProgress = () => {
        if (progressFrame === null) progressFrame = window.requestAnimationFrame(updateProgress);
      };
      window.addEventListener('scroll', scheduleProgress, { passive: true });
      window.addEventListener('resize', scheduleProgress, { passive: true });
      window.addEventListener('load', scheduleProgress, { once: true });
      document.addEventListener('toggle', scheduleProgress, { capture: true, passive: true });
      // Recalculate after language changes, filters, and expanded research details.
      if (typeof window.ResizeObserver === 'function' && document.body) {
        const resizeObserver = new ResizeObserver(scheduleProgress);
        resizeObserver.observe(document.body);
      }
      updateProgress();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeInteractions, { once: true });
  } else {
    initializeInteractions();
  }
})();
