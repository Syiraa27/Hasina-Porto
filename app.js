(() => {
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
      });
    });
  });

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  let lastTrigger = null;

  function openLightbox(src, title, caption, triggerEl) {
    lastTrigger = triggerEl || null;
    lightboxImg.src = src;
    lightboxImg.alt = title;
    lightboxTitle.textContent = title;
    lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      openLightbox(
        el.dataset.lightboxSrc,
        el.dataset.lightboxTitle || 'Pratinjau Karya',
        el.dataset.lightboxCaption || '',
        el
      );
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

  // Keep only one unmuted video playing audio at a time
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
})();
