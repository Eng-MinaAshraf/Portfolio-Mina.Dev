    // ══ SMOOTH SCROLL ══
    window.goTo = function (id) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); };

    // ══ MOBILE NAV (Hamburger Menu) ══
    const navBurger = document.getElementById('navBurger');
    const navMobile = document.getElementById('navMobile');
    const navBackdrop = document.getElementById('navBackdrop');

    function setMobileNav(open, options) {
      const isOpen = !!open;
      const shouldRestoreFocus = options && options.restoreFocus;
      if (!navMobile) return;
      navMobile.classList.toggle('open', isOpen);
      navMobile.setAttribute('aria-hidden', String(!isOpen));
      if (navBackdrop) navBackdrop.classList.toggle('open', isOpen);
      if (navBurger) {
        navBurger.classList.toggle('open', isOpen);
        navBurger.setAttribute('aria-expanded', String(isOpen));
        navBurger.setAttribute('aria-label', isOpen ? (document.documentElement.lang === 'ar' ? 'إغلاق القائمة' : 'Close menu') : (document.documentElement.lang === 'ar' ? 'فتح القائمة' : 'Open menu'));
      }
      if (isOpen) {
        window.requestAnimationFrame(function () {
          const firstLink = navMobile.querySelector('a[href]');
          if (firstLink) firstLink.focus();
        });
      } else if (shouldRestoreFocus && navBurger) {
        navBurger.focus();
      }
    }

    if (navBurger && navMobile) {
      navBurger.addEventListener('click', function (e) {
        e.stopPropagation();
        setMobileNav(!navMobile.classList.contains('open'));
      });
      navMobile.querySelectorAll('.nl').forEach(function (link) {
        link.addEventListener('click', function () { setMobileNav(false); });
      });
      if (navBackdrop) {
        navBackdrop.addEventListener('click', function () { setMobileNav(false, { restoreFocus: true }); });
      }
      window.addEventListener('resize', function () {
        if (window.innerWidth > 768) setMobileNav(false);
      });
      document.addEventListener('keydown', function (e) {
        if (!navMobile.classList.contains('open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          setMobileNav(false, { restoreFocus: true });
          return;
        }
        if (e.key === 'Tab') {
          const focusable = [navBurger].concat(Array.from(navMobile.querySelectorAll('a[href]'))).filter(Boolean);
          const currentIndex = focusable.indexOf(document.activeElement);
          if (focusable.length === 0) return;
          if (e.shiftKey && currentIndex <= 0) {
            e.preventDefault();
            focusable[focusable.length - 1].focus();
          } else if (!e.shiftKey && currentIndex === focusable.length - 1) {
            e.preventDefault();
            focusable[0].focus();
          }
        }
      });
    }

    // Scroll indicator is keyboard-operable (role="button" + tabindex="0")
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
      scrollIndicator.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.goTo('about');
        }
      });
    }

    window.goToContact = function () {
      const el = document.getElementById('contact');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          const nameInput = document.querySelector('#contact input[type="text"]');
          if (nameInput) nameInput.focus();
        }, 800);
      }
    };

    // ══ SMART SCROLL NAV BUTTON ══
    const scrollTopBtn = document.getElementById('scrollToTopBtn');
    const footerEl = document.querySelector('footer');
    const ctaSection = document.getElementById('cta');
    let scrollBtnMode = 'up'; // 'up' or 'down'

    function updateScrollBtnState() {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const isNearBottom = (scrollY + winHeight) >= (docHeight - 200);
      const ctaRect = ctaSection ? ctaSection.getBoundingClientRect() : null;
      const ctaVisible = ctaRect && ctaRect.top < winHeight * 0.5;

      // Show/hide button
      if (scrollY > 300) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }

      // Determine mode: if at/near the last section or bottom → scroll up, otherwise → scroll down
      if (isNearBottom || ctaVisible) {
        if (scrollBtnMode !== 'up') {
          scrollBtnMode = 'up';
          scrollTopBtn.classList.remove('scroll-down');
          scrollTopBtn.setAttribute('aria-label', 'Scroll to top');
          scrollTopBtn.setAttribute('title', 'Go to Top');
        }
      } else {
        if (scrollBtnMode !== 'down') {
          scrollBtnMode = 'down';
          scrollTopBtn.classList.add('scroll-down');
          scrollTopBtn.setAttribute('aria-label', 'Scroll to bottom');
          scrollTopBtn.setAttribute('title', 'Go to Bottom');
        }
      }

      // Push button up dynamically to prevent overlapping with the footer
      if (footerEl && scrollTopBtn) {
        const footerRect = footerEl.getBoundingClientRect();
        if (footerRect.top < winHeight) {
          const overlap = winHeight - footerRect.top;
          scrollTopBtn.style.bottom = (24 + overlap) + 'px';
        } else {
          scrollTopBtn.style.bottom = '24px';
        }
      }
    }


    /* 
      -- TEMPORARILY DISABLED (Replaced by Batching System) --
      window.addEventListener('scroll', updateScrollBtnState, { passive: true });
    */
    window.ScrollReads = window.ScrollReads || [];
    window.ScrollWrites = window.ScrollWrites || [];
    let isGlobalScrollTicking = false;

    /*
      IMPORTANT NOTE FOR FUTURE DEVS: 
      This batching system matches Reads and Writes purely by index. 
      Every push to window.ScrollReads MUST have a corresponding push to window.ScrollWrites in the exact same order.
      Do not push a Read without a matching Write or vice versa.
    */
    window.addEventListener('scroll', () => {
      if (!isGlobalScrollTicking) {
        window.requestAnimationFrame(() => {
          const results = window.ScrollReads.map(fn => fn());
          window.ScrollWrites.forEach((fn, idx) => fn(results[idx]));
          isGlobalScrollTicking = false;
        });
        isGlobalScrollTicking = true;
      }
    }, { passive: true });

    window.runGlobalScroll = () => {
      const results = window.ScrollReads.map(fn => fn());
      window.ScrollWrites.forEach((fn, idx) => fn(results[idx]));
    };

    window.ScrollReads.push(() => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const isNearBottom = (scrollY + winHeight) >= (docHeight - 200);
      const ctaRect = ctaSection ? ctaSection.getBoundingClientRect() : null;
      const ctaVisible = ctaRect && ctaRect.top < winHeight * 0.5;
      let overlap = 0;
      let hasFooterOverlap = false;

      if (footerEl && scrollTopBtn) {
        const footerRect = footerEl.getBoundingClientRect();
        if (footerRect.top < winHeight) {
          overlap = winHeight - footerRect.top;
          hasFooterOverlap = true;
        }
      }
      return { scrollY, isNearBottom, ctaVisible, hasFooterOverlap, overlap };
    });

    window.ScrollWrites.push((state) => {
      if (!state) return;
      if (state.scrollY > 300) scrollTopBtn.classList.add('visible');
      else scrollTopBtn.classList.remove('visible');

      if (state.isNearBottom || state.ctaVisible) {
        if (scrollBtnMode !== 'up') {
          scrollBtnMode = 'up';
          scrollTopBtn.classList.remove('scroll-down');
          scrollTopBtn.setAttribute('aria-label', 'Scroll to top');
          scrollTopBtn.setAttribute('title', 'Go to Top');
        }
      } else {
        if (scrollBtnMode !== 'down') {
          scrollBtnMode = 'down';
          scrollTopBtn.classList.add('scroll-down');
          scrollTopBtn.setAttribute('aria-label', 'Scroll to bottom');
          scrollTopBtn.setAttribute('title', 'Go to Bottom');
        }
      }

      if (state.hasFooterOverlap) {
        scrollTopBtn.style.bottom = (24 + state.overlap) + 'px';
      } else {
        scrollTopBtn.style.bottom = '24px';
      }
    });


    // Click handler — smart direction
    scrollTopBtn.addEventListener('click', function () {
      if (scrollBtnMode === 'down') {
        // Scroll to last section (cta)
        const target = ctaSection || footerEl;
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
      } else {
        // Scroll to top with reveal reset
        document.querySelectorAll('.reveal').forEach(el => {
          el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
          el.classList.remove('visible');
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => {
          document.querySelectorAll('.reveal').forEach(el => {
            el.style.transition = '';
            obs.observe(el);
          });
        }, 800);
      }
    });

    // ══ TOP SCROLL PROGRESS LOGIC ══
    const updateScrollProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      let scrollPercent = 0;
      if (docHeight > 0) {
        scrollPercent = Math.round((scrollTop / docHeight) * 100);
      }

      const bar = document.getElementById('scrollProgressBar');
      if (bar) {
        bar.style.width = scrollPercent + '%';
      }
    };


    /* 
      -- TEMPORARILY DISABLED (Replaced by Batching System) --
      window.addEventListener('scroll', updateScrollProgress, { passive: true });
    */
    window.ScrollReads.push(() => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      let scrollPercent = 0;
      if (docHeight > 0) {
        scrollPercent = Math.round((scrollTop / docHeight) * 100);
      }
      return scrollPercent;
    });

    window.ScrollWrites.push((percent) => {
      const bar = document.getElementById('scrollProgressBar');
      if (bar) {
        bar.style.width = percent + '%';
      }
    });

    window.addEventListener('resize', () => {
      if(window.runGlobalScroll) window.requestAnimationFrame(window.runGlobalScroll);
    }, { passive: true });
    
    // Initial run
    if(window.runGlobalScroll) window.runGlobalScroll();


    // 1.1 Active Navigation Link Indicator (Intersection Observer)
    const activeSections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nl.mono:not(.nav-cta)');
    if (activeSections.length > 0 && navLinks.length > 0) {
      const activeObserverOptions = {
        root: null,
        rootMargin: '-40% 0px -50% 0px',
        threshold: 0
      };

      const activeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(link => {
              const targetSection = link.getAttribute('data-section');
              if (targetSection === id) {
                link.classList.add('act');
                link.setAttribute('aria-current', 'location');
              } else {
                link.classList.remove('act');
                link.removeAttribute('aria-current');
              }
            });
          }
        });
      }, activeObserverOptions);

      activeSections.forEach(section => {
        activeObserver.observe(section);
      });
    }

