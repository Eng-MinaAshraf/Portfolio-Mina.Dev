    // ═════ FREELANCE AUTO-HIGHLIGHT LOOP ═════
    const flGrid = document.querySelector('.fl-grid');
    const flCards = document.querySelectorAll('.fl-card');

    if (flGrid && flCards.length > 0) {
      let flInterval;
      let flCurrentIdx = -1;
      let flIsPaused = false;



      let flDelayTimeout;

      const startFlCycle = () => {
        stopFlCycle();

        // Wait 1.5s for the initial entrance animation to finish before applying 'has-active' and highlighting
        if (window.prefersReducedMotion && window.prefersReducedMotion()) return;
        flDelayTimeout = setTimeout(() => {
          flGrid.classList.add('has-active');
          flCurrentIdx = 0;
          flCards[flCurrentIdx].classList.add('active');

          flInterval = setInterval(() => {
            if (flIsPaused) return; // Skip if user is hovering

            flCards[flCurrentIdx].classList.remove('active');
            flCurrentIdx = (flCurrentIdx + 1) % flCards.length;
            flCards[flCurrentIdx].classList.add('active');
          }, 3000); // Shift every 3 seconds
        }, 1500);
      };

      const stopFlCycle = () => {
        clearTimeout(flDelayTimeout);
        clearInterval(flInterval);
        flGrid.classList.remove('has-active');
        flCards.forEach(c => c.classList.remove('active'));
        flCurrentIdx = -1;
      };

      // Setup IntersectionObserver to detect when section enters viewport
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              startFlCycle();
            } else {
              stopFlCycle();
            }
          });
        }, { threshold: 0.2 }); // Starts when 20% of the section is visible

        const freelanceSec = document.getElementById('freelance');
        if (freelanceSec) observer.observe(freelanceSec);
      }

      // Pause on manual hover to give user full control
      flCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
          flIsPaused = true;
          // Temporarily remove active class from the auto-cycling card
          if (flCurrentIdx !== -1) {
            flCards[flCurrentIdx].classList.remove('active');
          }
        });

        card.addEventListener('mouseleave', () => {
          flIsPaused = false;
          // Re-add active class to the auto-cycling card
          if (flCurrentIdx !== -1) {
            flCards[flCurrentIdx].classList.add('active');
          }
        });
      });
    }
