 // DOM references
    const gallery = document.getElementById('gallery');
    const cards = Array.from(gallery.querySelectorAll('figure.card'));
    const filterBtns = Array.from(document.querySelectorAll('.categories .btn'));
    const effectBtns = Array.from(document.querySelectorAll('.filters .btn'));
    const lightbox = document.getElementById('lightbox');
    const lbImage = document.getElementById('lbImage');
    const lbCaption = document.getElementById('lbCaption');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const closeBtn = document.getElementById('closeBtn');
    const downloadBtn = document.getElementById('downloadBtn');

    // State
    let activeFilter = 'all';
    let activeEffect = 'none';
    let openIndex = -1; // index into filtered list

    function applyEffect(cssFilter) {
      // set CSS variable for all card images
      document.documentElement.style.setProperty('--filter', cssFilter || 'none');
    }

    // Category filtering
    function applyFilter(category) {
      activeFilter = category;
      filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === category));

      cards.forEach(card => {
        const cat = card.dataset.category;
        if (category === 'all' || cat === category) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    }

    // Get currently visible cards (after filter)
    function getVisibleCards() {
      return cards.filter(c => !c.classList.contains('hidden'));
    }

    // Open lightbox for a particular card index in visible set
    function openLightboxByVisibleIndex(i) {
      const vis = getVisibleCards();
      if (vis.length === 0) return;
      openIndex = ((i % vis.length) + vis.length) % vis.length; // wrap
      const card = vis[openIndex];
      const img = card.querySelector('img');
      lbImage.src = img.src;
      lbImage.alt = img.alt || card.dataset.title || '';
      lbCaption.textContent = card.dataset.title || img.alt || '';
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      // focus for accessibility
      closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      openIndex = -1;
    }

    // Next / Prev
    function nextImage() { openLightboxByVisibleIndex(openIndex + 1); }
    function prevImage() { openLightboxByVisibleIndex(openIndex - 1); }

    // Click handlers for cards
    cards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        // find index within visible list
        const vis = getVisibleCards();
        const visibleIndex = vis.indexOf(card);
        openLightboxByVisibleIndex(visibleIndex);
      });

      // keyboard support: Enter to open
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });
    });

    // Wire up filter buttons
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });

    // Wire up effect buttons
    effectBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        effectBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeEffect = btn.dataset.effect;
        applyEffect(activeEffect);
      });
    });

    // Lightbox controls
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); nextImage(); });
    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); prevImage(); });
    closeBtn.addEventListener('click', closeLightbox);

    // click outside to close
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

    // keyboard
    document.addEventListener('keydown', (e) => {
      if (lightbox.classList.contains('open')) {
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'ArrowLeft') prevImage();
        if (e.key === 'Escape') closeLightbox();
      }
    });

    // Download current image
    downloadBtn.addEventListener('click', () => {
      if (!lbImage.src) return;
      const a = document.createElement('a');
      a.href = lbImage.src;
      a.download = (lbImage.alt || 'image') + '.jpg';
      document.body.appendChild(a);
      a.click();
      a.remove();
    });

    // Initialize
    applyFilter('all');
    applyEffect('none');

    // Accessibility: trap focus inside lightbox when open (simple approach)
    document.addEventListener('focusin', (e) => {
      if (lightbox.classList.contains('open')) {
        if (!lightbox.contains(e.target)) {
          // redirect focus to close button
          closeBtn.focus();
        }
      }
    });

    // Optional: lazy-load images for performance
    if ('loading' in HTMLImageElement.prototype) {
      document.querySelectorAll('img').forEach(img => img.loading = 'lazy');
    }
