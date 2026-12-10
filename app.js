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

  // 2. Film-develop moment, scroll-reveal choreography (<Series> stagger) + tabular metric count-up
  const developEls = document.querySelectorAll('[data-develop]');
  const countEls = document.querySelectorAll('[data-count-to]');

  // Assign deterministic stagger delays to grids for Remotion-style sequenced entrance
  const staggerGroups = [
    ['.brand-item', 22, 220],
    ['.tool-card', 30, 210],
    ['.service-card', 55, 165],
    ['.phone-card', 40, 280],
    ['.cred-item', 45, 180]
  ];
  staggerGroups.forEach(([selector, stepMs, maxMs]) => {
    document.querySelectorAll(selector).forEach((el, idx) => {
      if (!el.hasAttribute('data-reveal')) {
        el.setAttribute('data-reveal', '');
      }
      el.style.setProperty('--reveal-delay', `${Math.min(idx * stepMs, maxMs)}ms`);
    });
  });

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
      { threshold: 0.06, rootMargin: '0px 0px -16px 0px' }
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

  // 2b. Subtle hero portrait micro-parallax & navigation scroll-spy
  const heroPortraitImg = document.querySelector('.hero-portrait-wrap img');
  if (heroPortraitImg && !prefersReduced) {
    let parallaxTick = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!parallaxTick) {
          parallaxTick = true;
          requestAnimationFrame(() => {
            parallaxTick = false;
            const y = window.scrollY || 0;
            if (y < 700) {
              const offset = Math.min(10, y * 0.02);
              heroPortraitImg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.02)`;
            }
          });
        }
      },
      { passive: true }
    );
  }

  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
  const spySections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && spySections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              const active = link.getAttribute('href') === id;
              link.classList.toggle('is-active', active);
              if (active) {
                link.setAttribute('aria-current', 'location');
              } else {
                link.removeAttribute('aria-current');
              }
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    spySections.forEach((sec) => spyObserver.observe(sec));
  }

  // 2c. Exact sticky-header offset scrolling for anchor links
  const masthead = document.querySelector('.masthead');
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      const headerHeight = masthead ? masthead.getBoundingClientRect().height : 0;
      const top =
        hash === '#top'
          ? 0
          : Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight);
      window.scrollTo({
        top,
        behavior: prefersReduced ? 'auto' : 'smooth'
      });
      if (history.replaceState) {
        history.replaceState(null, '', hash);
      }
    });
  });

  // 3. Showcase category filtering with spring card transition
  const filterTabs = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.phone-card');

  function syncAudioState(card, isActive) {
    card.classList.toggle('is-audio-active', isActive);
    const caption = card.querySelector('.phone-caption');
    if (!caption) return;
    let badge = caption.querySelector('.phone-audio-state');
    if (isActive) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'phone-audio-state';
        badge.textContent = 'Audio Aktif';
        caption.appendChild(badge);
      }
    } else if (badge) {
      badge.remove();
    }
  }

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
        if (show) {
          card.classList.add('is-revealed');
          card.classList.remove('is-filtering');
          void card.offsetWidth;
          card.classList.add('is-filtering');
        }
        const vid = card.querySelector('video');
        if (vid) {
          if (!show) {
            vid.pause();
            vid.muted = true;
            syncAudioState(card, false);
          } else if (vid.autoplay) {
            vid.play().catch(() => {});
          }
        }
      });
    });
  });

  // 4. Keep only one unmuted video playing audio at a time + real audio state indicator
  const videos = document.querySelectorAll('.phone-screen video');
  videos.forEach((vid) => {
    vid.addEventListener('volumechange', () => {
      const parentCard = vid.closest('.phone-card');
      if (!vid.muted) {
        videos.forEach((other) => {
          if (other !== vid) {
            other.muted = true;
            const otherCard = other.closest('.phone-card');
            if (otherCard) syncAudioState(otherCard, false);
          }
        });
        if (parentCard) syncAudioState(parentCard, true);
      } else if (parentCard) {
        syncAudioState(parentCard, false);
      }
    });
  });

  // 4b. Copy email button with live feedback
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copyEmail || '';
      const defaultLabel = btn.dataset.copyDefault || btn.textContent;
      if (!email) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const ta = document.createElement('textarea');
          ta.value = email;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        btn.textContent = 'Email Disalin';
      } catch (_) {
        window.location.href = `mailto:${email}`;
      }
      setTimeout(() => {
        btn.textContent = defaultLabel;
      }, 2200);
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
