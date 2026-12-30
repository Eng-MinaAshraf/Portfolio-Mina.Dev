    // ══ SCROLL REVEAL ══
    const obs = new IntersectionObserver(entries => {
      const projCardsToReveal = [];

      entries.forEach(e => {
        if (e.isIntersecting) {
          if (e.target.classList.contains('proj-card')) {
            projCardsToReveal.push(e.target);
          } else {
            e.target.classList.add('visible');
            obs.unobserve(e.target);
          }
        }
      });

      if (projCardsToReveal.length > 0) {
        projCardsToReveal.forEach((card, idx) => {
          setTimeout(() => {
            card.classList.add('visible');
          }, idx * 180); // 180ms stagger delay
          obs.unobserve(card);
        });
      }
    }, { threshold: .1 });
    document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

    // ═══ CUSTOM HERO ANIMATIONS & EFFECTS ═══

    // 1. Curvy Scale-Down Scroll Effect & Navbar Glassmorphism
    const sectionsToScale = [
      'hero',
      'about',
      'skills',
      'experience',
      'education',
      'certifications',
      'projects',
      'services',
      'freelance',
      'testimonials',
      'contact',
      'cta'
    ].map(id => document.getElementById(id)).filter(Boolean);

    const navEl = document.querySelector('nav');
    const compactScreenQuery = window.matchMedia('(max-width: 1024px), (pointer: coarse)');


    /* 
      -- TEMPORARILY DISABLED (Replaced by Batching System in nav.js) --
    */
    window.ScrollReads = window.ScrollReads || [];
    window.ScrollWrites = window.ScrollWrites || [];

    const sectionScaleState = new WeakMap();

    window.ScrollReads.push(() => {
      const scrollY = window.scrollY;
      const vh = window.innerHeight;
      let navScrolled = false;
      let navFloating = false;
      if (navEl) {
        if (scrollY > vh * 0.75) {
          navFloating = true;
          navScrolled = true;
        } else if (scrollY > 20) {
          navScrolled = true;
        }
      }

      // The scale/shadow/border-radius effect repaints large sections on every scroll frame,
      // which makes scrolling visibly heavy on phones/tablets. Keep it for desktop pointers only.
      const skipScale = (window.prefersReducedMotion && window.prefersReducedMotion()) || compactScreenQuery.matches;
      const sectionsData = skipScale ? [] : sectionsToScale.map(sec => {
        const rect = sec.getBoundingClientRect();
        const height = rect.height || vh;
        let progress = 0;
        if (rect.top < 0) {
          progress = Math.min(-rect.top / height, 1);
        }
        return { sec, progress };
      });

      return { navScrolled, navFloating, sectionsData, skipScale };
    });

    window.ScrollWrites.push((state) => {
      if (navEl) {
        if (state.navFloating) navEl.classList.add('floating');
        else navEl.classList.remove('floating');

        if (state.navScrolled) navEl.classList.add('scrolled');
        else navEl.classList.remove('scrolled');
      }

      if (state.skipScale) {
        sectionsToScale.forEach(sec => {
          sec.style.transform = '';
          sec.style.borderRadius = '';
          sec.style.boxShadow = '';
        });
        return;
      }

      state.sectionsData.forEach(data => {
        const prev = sectionScaleState.get(data.sec);
        if (prev !== undefined && Math.abs(prev - data.progress) < 0.004) return;
        sectionScaleState.set(data.sec, data.progress);

        if (data.progress > 0) {
          const scale = 1 - (data.progress * 0.06);
          const borderRadius = data.progress * 40;
          data.sec.style.transform = 'scale(' + scale + ')';
          data.sec.style.borderRadius = '0 0 ' + borderRadius + 'px ' + borderRadius + 'px';
          data.sec.style.boxShadow = data.progress > 0.01
            ? '0 20px 80px rgba(0, 0, 0, ' + (data.progress * 0.65) + ')'
            : 'none';
        } else {
          data.sec.style.transform = 'scale(1)';
          data.sec.style.borderRadius = '0px';
          data.sec.style.boxShadow = 'none';
        }
      });
    });

    /* -- COMMENTING OUT OLD LISTENER
    window.addEventListener('scroll', () => {

      const scrollY = window.scrollY;

      // Navbar Scrolled Glassmorphism State
      if (navEl) {
        if (scrollY > window.innerHeight * 0.75) {
          navEl.classList.add('floating');
          navEl.classList.add('scrolled');
        } else {
          navEl.classList.remove('floating');
          if (scrollY > 20) {
            navEl.classList.add('scrolled');
          } else {
            navEl.classList.remove('scrolled');
          }
        }
      }

      // Curvy scale-down effect for all sections
      sectionsToScale.forEach(sec => {
        const top = sec.offsetTop;
        const height = sec.offsetHeight || window.innerHeight;

        if (scrollY > top) {
          const progress = Math.min((scrollY - top) / height, 1);

          // Scale from 1 down to 0.94
          const scale = 1 - (progress * 0.06);
          // Border radius from 0px up to 40px
          const borderRadius = progress * 40;

          sec.style.transform = `scale(${scale})`;
          sec.style.borderRadius = `0 0 ${borderRadius}px ${borderRadius}px`;

          // Shadow depth
          if (progress > 0.01) {
            sec.style.boxShadow = `0 20px 80px rgba(0, 0, 0, ${progress * 0.65})`;
          } else {
            sec.style.boxShadow = 'none';
          }
        } else {
          sec.style.transform = 'scale(1)';
          sec.style.borderRadius = '0px';
          sec.style.boxShadow = 'none';
        }
      });
  
  }, { passive: true });
    -- END COMMENTED OUT OLD LISTENER */

    // 3. Name Reveal Animation

    function animateName() {
      const hname = document.querySelector('.hname');
      if (!hname) return;
      const source = hname.getAttribute('data-en') || hname.innerHTML;
      const isArActive = document.documentElement.lang === 'ar';
      const html = isArActive && hname.getAttribute('data-ar') ? hname.getAttribute('data-ar') : source;
      const lines = String(html).split(/<br\s*\/?>/i);
      hname.innerHTML = lines.map(line => {
        return '<span class="reveal-line"><span class="reveal-word">' + line + '</span></span>';
      }).join('<br>');
    }

    // 4. Role Typing Animation
    const rolesEn = [
      "Full Stack .NET Developer",
      "Cross-Platform Flutter Developer",
      "Data Analyst & Power BI",
      "UI/UX Design Enthusiast"
    ];
    const rolesAr = [
      "مطور Full Stack .NET",
      "مطور تطبيقات Flutter",
      "محلل بيانات و Power BI",
      "مهتم بتصميم واجهات UI/UX"
    ];

    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingTimer = null;
    let typingPaused = false;

    function typeRole() {
      if (typingPaused) return;
      const roleContainer = document.querySelector('.hero-role span');
      if (!roleContainer) return;

      const isArActive = document.documentElement.lang === 'ar';
      const currentRoles = isArActive ? rolesAr : rolesEn;
      const currentRole = currentRoles[roleIndex];

      if (isDeleting) {
        charIndex--;
      } else {
        charIndex++;
      }

      const shown = currentRole.substring(0, charIndex);
      const cursor = '<span class="typing-cursor">|</span>';
      const latinAt = isArActive ? shown.search(/[A-Za-z.]/) : -1;
      roleContainer.innerHTML = latinAt < 0 ? shown + cursor
        : shown.slice(0, latinAt) + '<bdi dir="ltr">' + shown.slice(latinAt) + cursor + '</bdi>';

      let typingSpeed = 80;
      if (isDeleting) {
        typingSpeed = 40;
      }

      if (!isDeleting && charIndex === currentRole.length) {
        typingSpeed = 2200; // Pause at the end
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % currentRoles.length;
        typingSpeed = 400; // Pause before typing next role
      }

      typingTimer = setTimeout(typeRole, typingSpeed);
    }

    function startTyping() {
      if (typingTimer) clearTimeout(typingTimer);
      charIndex = 0;
      isDeleting = false;
      typingPaused = false;
      if (window.prefersReducedMotion && window.prefersReducedMotion()) {
        const roleContainer = document.querySelector('.hero-role span');
        if (!roleContainer) return;
        const isArActive = document.documentElement.lang === 'ar';
        roleContainer.textContent = isArActive ? rolesAr[0] : rolesEn[0];
        return;
      }
      typeRole();
    }

    // 5. Stats Number Counter Animation
    window.countersAnimated = false;
    function animateCounters() {
      if (window.countersAnimated) return;
      window.countersAnimated = true;

      const isArActive = document.documentElement.lang === 'ar';
      const counters = document.querySelectorAll('.hs-val');
      if (window.prefersReducedMotion && window.prefersReducedMotion()) {
        counters.forEach(counter => {
          const target = parseInt(counter.getAttribute('data-target'), 10);
          if (isNaN(target)) return;
          const suffix = counter.getAttribute('data-target') === '840' ? '+' : '';
          counter.textContent = window.translateNum(target + suffix, isArActive);
        });
        return;
      }
      counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'), 10);
        if (isNaN(target)) return;

        const suffix = counter.getAttribute('data-target') === '840' ? '+' : '';
        const duration = 2000; // 2 seconds
        const startTime = performance.now();

        function updateCount(currentTime) {
          const elapsedTime = currentTime - startTime;
          const progress = Math.min(elapsedTime / duration, 1);

          // Easing out quadratic
          const easedProgress = progress * (2 - progress);
          const currentCount = Math.floor(easedProgress * target);

          const rawVal = currentCount + suffix;
          counter.textContent = window.translateNum(rawVal, isArActive);

          if (progress < 1) {
            requestAnimationFrame(updateCount);
          } else {
            counter.textContent = window.translateNum(target + suffix, isArActive);
          }
        }

        requestAnimationFrame(updateCount);
      });
    }

    // Expose animations globally
    window.animateName = animateName;
    window.startTyping = startTyping;
    window.animateCounters = animateCounters;

    document.addEventListener('visibilitychange', function () {
      typingPaused = document.hidden;
      if (document.hidden) {
        if (typingTimer) clearTimeout(typingTimer);
      } else if (window.prefersReducedMotion && !window.prefersReducedMotion()) {
        startTyping();
      }
    });


