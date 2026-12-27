    // ═══ SHARED MODAL ACCESSIBILITY HELPER (focus trap + Escape + focus restore) ═══
    const ModalA11y = (function () {
      const stack = [];
      let bodyLockCount = 0;

      function lockBody() {
        bodyLockCount += 1;
        document.documentElement.classList.add('scroll-locked');
      }

      function unlockBody() {
        bodyLockCount = Math.max(0, bodyLockCount - 1);
        if (bodyLockCount === 0) document.documentElement.classList.remove('scroll-locked');
      }

      function getFocusable(container) {
        return Array.from(container.querySelectorAll(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter(el => el.offsetParent !== null);
      }

      function handleKeydown(e, overlay, onClose) {
        // Only the top-most (most recently opened) modal should react —
        // stacked modals (e.g. video modal opened from inside the project modal)
        // must not both respond to the same Escape/Tab press.
        if (stack.length === 0 || stack[stack.length - 1].overlay !== overlay) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
          return;
        }
        if (e.key !== 'Tab') return;
        const focusable = getFocusable(overlay);
        if (focusable.length === 0) { e.preventDefault(); return; }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !overlay.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !overlay.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }

      // Call when a modal/overlay becomes visible.
      // overlay: the dialog root element. onClose: function that fully closes it (used by Escape).
      // initialFocusSelector: optional CSS selector (relative to overlay) for what should receive focus first.
      function open(overlay, onClose, initialFocusSelector) {
        if (stack.some(s => s.overlay === overlay)) return; // already tracked
        const trigger = document.activeElement;
        const handler = (e) => handleKeydown(e, overlay, onClose);
        document.addEventListener('keydown', handler, true);
        stack.push({ overlay, trigger, handler });
        lockBody();

        setTimeout(() => {
          const preferred = initialFocusSelector ? overlay.querySelector(initialFocusSelector) : null;
          const target = preferred || getFocusable(overlay)[0];
          if (target && typeof target.focus === 'function') {
            target.focus();
          } else {
            if (!overlay.hasAttribute('tabindex')) overlay.setAttribute('tabindex', '-1');
            overlay.focus();
          }
        }, 60);
      }

      // Call when a modal/overlay finishes closing (after the CSS class toggle).
      function close(overlay) {
        const idx = stack.findIndex(s => s.overlay === overlay);
        if (idx === -1) return;
        const state = stack[idx];
        document.removeEventListener('keydown', state.handler, true);
        stack.splice(idx, 1);
        unlockBody();
        if (state.trigger && typeof state.trigger.focus === 'function' && document.contains(state.trigger)) {
          setTimeout(() => state.trigger.focus(), 0);
        }
      }

      return { open, close };
    })();

    let modalTimer = null;
    let currentSlideIdx = 0;
    let modalImgs = [];

    function escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, function (ch) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
      });
    }

    function safeHttpUrl(url) {
      if (!url) return '';
      try {
        var parsed = new URL(url, window.location.href);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.href;
      } catch (error) { /* ignore: storage or parsing unavailable */ }
      return '';
    }

    window.openProjModal = function (id) {
      const proj = projectData[id];
      if (!proj) return;
      window.activeProjId = id;

      const isAr = document.documentElement.lang === 'ar';

      // Populate Details
      document.getElementById('modal-cat').textContent = window.translateNum(isAr ? proj.cat.ar : proj.cat.en, isAr);
      document.getElementById('modal-title').textContent = window.translateNum(isAr ? proj.title.ar : proj.title.en, isAr);
      document.getElementById('modal-desc').textContent = window.translateNum(isAr ? proj.desc.ar : proj.desc.en, isAr);

      // Populate Features
      const featList = document.getElementById('modal-features');
      featList.innerHTML = '';
      const feats = isAr ? proj.features.ar : proj.features.en;
      feats.forEach(f => {
        const li = document.createElement('li');
        li.className = 'modal-feature-item';
        li.innerHTML = `<i data-lucide="check" class="modal-feature-icon"></i> <span>${escapeHtml(window.translateNum(f, isAr))}</span>`;
        featList.appendChild(li);
      });

      // Populate Tags
      const tagsContainer = document.getElementById('modal-tags');
      tagsContainer.innerHTML = '';
      proj.tags.forEach(t => {
        const span = document.createElement('span');
        span.className = 'modal-tag';
        span.textContent = t;
        tagsContainer.appendChild(span);
      });

      // Populate CTAs
      const btnGit = document.getElementById('modal-btn-git');
      const safeGit = safeHttpUrl(proj.github);
      btnGit.href = safeGit || '#';
      btnGit.rel = 'noopener noreferrer';
      btnGit.style.display = safeGit ? '' : 'none';

      const btnDemo = document.getElementById('modal-btn-demo');
      const btnVideo = document.getElementById('modal-btn-video');

      btnDemo.rel = 'noopener noreferrer';
      if (proj.demo && !proj.video) {
        const safeDemo = safeHttpUrl(proj.demo);
        btnDemo.style.display = safeDemo ? 'inline-flex' : 'none';
        btnDemo.href = safeDemo || '#';
        if (btnVideo) btnVideo.style.display = 'none';
      } else if (proj.video && !proj.demo) {
        btnDemo.style.display = 'none';
        if (btnVideo) {
          btnVideo.style.display = 'inline-flex';
          btnVideo.onclick = () => window.openVideoModal(proj.video);
        }
      } else if (proj.demo && proj.video) {
        const safeDemo = safeHttpUrl(proj.demo);
        btnDemo.style.display = safeDemo ? 'inline-flex' : 'none';
        btnDemo.href = safeDemo || '#';
        if (btnVideo) btnVideo.style.display = 'none';
      } else {
        btnDemo.style.display = 'none';
        if (btnVideo) btnVideo.style.display = 'none';
      }

      // Populate Slideshow Visuals
      modalImgs = proj.imgs || [];
      const track = document.getElementById('modal-slideshow-track');
      track.innerHTML = '';

      modalImgs.forEach(imgUrl => {
        const safeSrc = safeHttpUrl(imgUrl);
        if (!safeSrc) return;
        const slide = document.createElement('div');
        slide.className = 'modal-slide';
        const img = document.createElement('img');
        img.src = safeSrc;
        img.alt = 'Project slide';
        img.loading = 'lazy';
        slide.appendChild(img);
        track.appendChild(slide);
      });

      // Generate slide dots
      const dotsContainer = document.getElementById('modal-dots');
      dotsContainer.innerHTML = '';
      modalImgs.forEach((_, idx) => {
        const dot = document.createElement('span');
        dot.className = `modal-slide-dot ${idx === 0 ? 'active' : ''}`;
        dot.setAttribute('role', 'button');
        dot.setAttribute('tabindex', '0');
        dot.setAttribute('aria-label', 'Slide ' + (idx + 1));
        dot.onclick = () => goToModalSlide(idx);
        dot.onkeydown = (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            goToModalSlide(idx);
          }
        };
        dotsContainer.appendChild(dot);
      });

      // Reset slideshow state
      currentSlideIdx = 0;
      updateModalSlideshow();
      startModalSlideshowTimer();

      // Refresh Lucide Icons inside modal
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }

      // Add cursor listeners inside modal for premium hover effects.
      if (window.applyCursorHover) {
        setTimeout(() => {
          document.querySelectorAll('#project-modal a, #project-modal button, #project-modal .modal-slide-dot').forEach(window.applyCursorHover);
        }, 100);
      }

      // Show Modal
      const modal = document.getElementById('project-modal');
      modal.classList.add('active');
      ModalA11y.open(modal, closeProjModal, '.modal-close-btn');
    };

    window.closeProjModal = function () {
      const modal = document.getElementById('project-modal');
      modal.classList.remove('active');
      window.activeProjId = null;

      // Stop slideshow timer
      clearInterval(modalTimer);
      ModalA11y.close(modal);
    };

    function updateModalSlideshow() {
      const track = document.getElementById('modal-slideshow-track');
      track.style.transform = `translateX(-${currentSlideIdx * 100}%)`;

      // Update dots
      const dots = document.querySelectorAll('.modal-slide-dot');
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlideIdx);
      });
    }

    window.goToModalSlide = function (idx) {
      if (modalImgs.length === 0) return;
      currentSlideIdx = (idx + modalImgs.length) % modalImgs.length;
      updateModalSlideshow();
      startModalSlideshowTimer();
    };

    window.nextModalSlide = function () {
      goToModalSlide(currentSlideIdx + 1);
    };

    window.prevModalSlide = function () {
      goToModalSlide(currentSlideIdx - 1);
    };

    function startModalSlideshowTimer() {
      clearInterval(modalTimer);
      if (modalImgs.length < 2) return;
      if (window.prefersReducedMotion && window.prefersReducedMotion()) return;
      modalTimer = setInterval(() => {
        nextModalSlide();
      }, 4000);
    }

