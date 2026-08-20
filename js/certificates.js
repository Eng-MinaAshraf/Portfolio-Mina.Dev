    // ═══ CERTIFICATE CAROUSEL ═══
    window.initCertificateCarousel = function initCertificateCarousel() {
      const carousel = document.getElementById('certCarousel');
      if (!carousel) return;

      const viewport = carousel.querySelector('.cert-viewport');
      const track = carousel.querySelector('.cert-track');
      const cards = Array.from(carousel.querySelectorAll('.cert-card'));
      const dots = Array.from(carousel.querySelectorAll('[data-cert-dot]'));
      const previous = carousel.querySelector('[data-cert-prev]');
      const next = carousel.querySelector('[data-cert-next]');
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      });
      next.addEventListener('click', () => {
        stopAutoplay();
        goTo(index + 1);
        startAutoplay();
      });
      dots.forEach((dot, dotIndex) => {
        dot.addEventListener('click', () => {
          stopAutoplay();
          goTo(dotIndex);
          startAutoplay();
        });
      });

      carousel.addEventListener('mouseenter', stopAutoplay);
      carousel.addEventListener('mouseleave', startAutoplay);
      carousel.addEventListener('focusin', stopAutoplay);
      carousel.addEventListener('focusout', () => {
        requestAnimationFrame(() => {
          if (!carousel.contains(document.activeElement)) startAutoplay();
        });
      });
      carousel.addEventListener('touchstart', event => {
        touchStartX = event.changedTouches[0].clientX;
      }, { passive: true });
      carousel.addEventListener('touchend', event => {
        const distance = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(distance) < 44) return;
        const isRtl = document.documentElement.dir === 'rtl';
        const direction = distance < 0 ? (isRtl ? -1 : 1) : (isRtl ? 1 : -1);
        stopAutoplay();
        goTo(index + direction);
        startAutoplay();
      }, { passive: true });

      window.addEventListener('resize', () => updateCarousel(false), { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopAutoplay();
        else startAutoplay();
      });

      updateCarousel(false);
      startAutoplay();
      if (window.lucide) window.lucide.createIcons();
    }; window.initCertificateCarousel();
