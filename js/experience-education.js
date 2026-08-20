    // 1.3 Scroll-Drawn Timeline & Pulse Dot Intersection
    const timeline = document.querySelector('.exp-timeline');
    const timelineProgress = document.querySelector('.exp-timeline-progress');
    const expItems = document.querySelectorAll('.exp-item');

    if (timeline && timelineProgress && expItems.length > 0) {
            let isTicking = false;
      const updateTimeline = () => {
        if (!isTicking) {
          window.requestAnimationFrame(() => {
            const rect = timeline.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            const triggerPoint = windowHeight * 0.7;
            const totalHeight = rect.height;
            const currentDist = triggerPoint - rect.top;
            
            let percent = Math.min(100, Math.max(0, (currentDist / totalHeight) * 100));
            const isAtBottom = (window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 60);
            if (isAtBottom) percent = 100;
            
            timelineProgress.style.height = percent + '%';
            
            let activeIdx = -1;
            expItems.forEach((item, idx) => {
              const dot = item.querySelector('.exp-dot');
              if (dot) {
                const dotRect = dot.getBoundingClientRect();
                if (dotRect.top < windowHeight * 0.7 || (idx === expItems.length - 1 && percent === 100)) {
                  dot.classList.add('active');
                  activeIdx = idx;
                } else {
                  dot.classList.remove('active');
                }
              }
            });
            
            expItems.forEach((item, idx) => {
              if (activeIdx !== -1) {
                if (idx === activeIdx) {
                  item.classList.add('active');
                  item.classList.remove('dimmed');
                } else {
                  item.classList.remove('active');
                  item.classList.add('dimmed');
                }
              } else {
                item.classList.remove('active');
                item.classList.remove('dimmed');
              }
            });
            isTicking = false;
          });
          isTicking = true;
        }
      };

      window.addEventListener('scroll', updateTimeline, { passive: true });
      window.addEventListener('resize', updateTimeline, { passive: true });
      updateTimeline();

      // Bind hover events to timeline update to trigger immediate overrides
      expItems.forEach(item => {
        item.addEventListener('mouseenter', updateTimeline);
        item.addEventListener('mouseleave', updateTimeline);
      });

      updateTimeline(); // run once initially
    }
    // 1.4 Animate Academic Coursework Progress Bars on Viewport Intersection
    function initAcademicProgressBars() {
      const subCats = document.querySelectorAll('.edu-sub-cat');
      if ('IntersectionObserver' in window && subCats.length > 0) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const subCat = entry.target;
              const percent = subCat.getAttribute('data-percent');
              const bar = subCat.querySelector('.edu-sub-bar');
              if (bar && percent) {
                bar.style.width = `${percent}%`;
              }
              observer.unobserve(subCat); // Animate once
            }
          });
        }, { threshold: 0.1 });

        subCats.forEach(subCat => observer.observe(subCat));
      } else {
        // Fallback
        subCats.forEach(subCat => {
          const percent = subCat.getAttribute('data-percent');
          const bar = subCat.querySelector('.edu-sub-bar');
          if (bar && percent) bar.style.width = `${percent}%`;
        });
      }
    }

    // Initialize custom animations on load
    initAcademicProgressBars();
    animateName();
    startTyping();
    animateCounters();