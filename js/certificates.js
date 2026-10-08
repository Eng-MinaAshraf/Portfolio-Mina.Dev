    // ═══ CERTIFICATE CAROUSEL ═══
    window.initCertificateCarousel = function initCertificateCarousel() {
      const carousel = document.getElementById('certCarousel');
      if (!carousel) return;

      if (typeof carousel._certCleanup === 'function') {
        carousel._certCleanup();
      }

      const viewport = carousel.querySelector('.cert-viewport');
      const track = carousel.querySelector('.cert-track');
      const cards = Array.from(carousel.querySelectorAll('.cert-card'));
      const dots = Array.from(carousel.querySelectorAll('[data-cert-dot]'));
      const previous = carousel.querySelector('[data-cert-prev]');
      const next = carousel.querySelector('[data-cert-next]');
      if (!viewport || !track || !previous || !next) return;

      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const abort = new AbortController();
      const signal = abort.signal;
      let index = 0;
      let autoplayTimer;
      let touchStartX = 0;

      function updateCarousel(animate) {
        const activeCard = cards[index];
        if (!activeCard) return;

        cards.forEach((card, cardIndex) => {
          const isActive = cardIndex === index;
          card.classList.toggle('is-active', isActive);
          card.setAttribute('aria-current', isActive ? 'true' : 'false');
        });
        dots.forEach((dot, dotIndex) => {
          const isActive = dotIndex === index;
          dot.classList.toggle('is-active', isActive);
          dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        track.style.transition = animate === false ? 'none' : '';
        const centeredOffset = activeCard.offsetLeft - ((viewport.clientWidth - activeCard.clientWidth) / 2);
        track.style.transform = `translate3d(${-centeredOffset}px, 0, 0)`;
        if (animate === false) {
          requestAnimationFrame(() => { track.style.transition = ''; });
        }
      }

      function goTo(nextIndex, animate) {
        if (cards.length === 0) return;
        index = (nextIndex + cards.length) % cards.length;
        updateCarousel(animate);
      }

      function stopAutoplay() {
        if (autoplayTimer) window.clearInterval(autoplayTimer);
        autoplayTimer = undefined;
      }

      function startAutoplay() {
        stopAutoplay();
        if (!reduceMotion && cards.length > 1) {
          autoplayTimer = window.setInterval(() => goTo(index + 1), 3800);
        }
      }

      previous.addEventListener('click', () => {
        stopAutoplay();
        goTo(index - 1);
        startAutoplay();
      }, { signal });
      next.addEventListener('click', () => {
        stopAutoplay();
        goTo(index + 1);
        startAutoplay();
      }, { signal });
      dots.forEach((dot, dotIndex) => {
        dot.addEventListener('click', () => {
          stopAutoplay();
          goTo(dotIndex);
          startAutoplay();
        }, { signal });
      });

      carousel.addEventListener('mouseenter', stopAutoplay, { signal });
      carousel.addEventListener('mouseleave', startAutoplay, { signal });
      carousel.addEventListener('focusin', stopAutoplay, { signal });
      carousel.addEventListener('focusout', () => {
        requestAnimationFrame(() => {
          if (!carousel.contains(document.activeElement)) startAutoplay();
        });
      }, { signal });
      carousel.addEventListener('touchstart', event => {
        touchStartX = event.changedTouches[0].clientX;
      }, { passive: true, signal });
      carousel.addEventListener('touchend', event => {
        const distance = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(distance) < 44) return;
        const isRtl = document.documentElement.dir === 'rtl';
        const direction = distance < 0 ? (isRtl ? -1 : 1) : (isRtl ? 1 : -1);
        stopAutoplay();
        goTo(index + direction);
        startAutoplay();
      }, { passive: true, signal });

      window.addEventListener('resize', () => updateCarousel(false), { passive: true, signal });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopAutoplay();
        else startAutoplay();
      }, { signal });

      carousel._certCleanup = function () {
        stopAutoplay();
        abort.abort();
      };

      updateCarousel(false);
      startAutoplay();
      if (window.lucide) window.lucide.createIcons();
    };
    window.initCertificateCarousel();
