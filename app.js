(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll progress hairline indicator
  const progressBar = document.getElementById('scroll-progress');
  let ticking = false;

  function updateScrollProgress() {
    ticking = false;
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollProgress);
      }
    },
    { passive: true }
  );
  updateScrollProgress();

  // 2. Film-develop moment, scroll-reveal choreography + tabular metric count-up
  const developEls = document.querySelectorAll('[data-develop]');
  const countEls = document.querySelectorAll('[data-count-to]');
  const revealEls = document.querySelectorAll('[data-reveal]');

  function animateCounter(el) {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';

    const target = parseFloat(el.dataset.countTo || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const useComma = el.dataset.comma === '1';

    if (prefersReduced) {
      const formatted = target.toFixed(decimals);
      el.textContent = (useComma ? formatted.replace('.', ',') : formatted) + suffix;
      return;
    }

    const duration = 900;
    const start = performance.now();

    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      const formatted = current.toFixed(decimals);
      el.textContent = (useComma ? formatted.replace('.', ',') : formatted) + suffix;
      if (t < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && !prefersReduced) {
    document.documentElement.classList.add('has-reveal');

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));

    const developObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-developed');
            developObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    developEls.forEach((el) => developObserver.observe(el));

    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    countEls.forEach((el) => countObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
    developEls.forEach((el) => el.classList.add('is-developed'));
    countEls.forEach((el) => animateCounter(el));
  }

  // 3. Showcase category filtering
  const filterTabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.phone-card');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.filter;

      filterTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      cards.forEach((card) => {
        const cats = (card.dataset.category || '').split(' ');
        const show = target === 'all' || cats.includes(target);
        card.hidden = !show;
        const vid = card.querySelector('video');
        if (vid) {
          if (!show) {
            vid.pause();
          } else if (vid.autoplay) {
            vid.play().catch(() => {});
          }
        }
      });
    });
  });

  // 4. Keep only one unmuted video playing audio at a time
  const videos = document.querySelectorAll('.phone-screen video');
  videos.forEach((vid) => {
    vid.addEventListener('volumechange', () => {
      if (!vid.muted) {
        videos.forEach((other) => {
          if (other !== vid) {
            other.muted = true;
          }
        });
      }
    });
  });

  // 5. Responsive Bottom Sheet / Lightbox modal (Images & ATS CV Sheet)
  const lightbox = document.getElementById('lightbox');
  const lightboxDialog = document.getElementById('lightbox-dialog');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCv = document.getElementById('lightbox-cv');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxExternal = document.getElementById('lightbox-external');
  const closeBtn = document.getElementById('lightbox-close');
  let lastTrigger = null;

  function openLightbox({ type, src, title, caption, triggerEl }) {
    lastTrigger = triggerEl || null;
    lightboxTitle.textContent = title;
    lightboxCaption.textContent = caption;

    if (type === 'cv') {
      lightboxDialog.classList.add('is-doc');
      lightboxImg.hidden = true;
      lightboxImg.src = '';
      lightboxCv.hidden = false;
      lightboxExternal.hidden = false;
    } else {
      lightboxDialog.classList.remove('is-doc');
      lightboxCv.hidden = true;
      lightboxExternal.hidden = true;
      lightboxImg.onload = () => {
        if (lightboxImg.naturalWidth > lightboxImg.naturalHeight) {
          lightboxDialog.classList.add('is-doc');
        } else {
          lightboxDialog.classList.remove('is-doc');
        }
      };
      lightboxImg.src = src;
      lightboxImg.alt = title;
      lightboxImg.hidden = false;
      if (lightboxImg.complete && lightboxImg.naturalWidth > lightboxImg.naturalHeight) {
        lightboxDialog.classList.add('is-doc');
      }
    }

    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxDialog.classList.remove('is-doc');
    lightboxImg.src = '';
    lightboxImg.hidden = true;
    lightboxCv.hidden = true;
    lightboxExternal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      openLightbox({
        type: 'image',
        src: el.dataset.lightboxSrc,
        title: el.dataset.lightboxTitle || 'Pratinjau Karya',
        caption: el.dataset.lightboxCaption || '',
        triggerEl: el
      });
    });
  });

  document.querySelectorAll('[data-cv-trigger]').forEach((el) => {
    el.addEventListener('click', () => {
      openLightbox({
        type: 'cv',
        title: 'CV ATS — Hasina Aldhea Hikmatul Islam',
        caption: 'Format ATS-friendly 1 halaman A4 (bebas watermark).',
        triggerEl: el
      });
    });
  });

  closeBtn.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
