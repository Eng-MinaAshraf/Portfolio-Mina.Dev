    // 1.2 Mouse Tracking Glow, 3D Tilt, and Progress Bar Animation for Skill Categories
    const skillCards = document.querySelectorAll('.skill-cat');
    const skillsGrid = document.querySelector('.skills-grid');

    // A11y: Inject aria-labels into skill cards for screen readers
    skillCards.forEach(card => {
      const titleEl = card.querySelector('h3, h4');
      if (titleEl && !card.hasAttribute('aria-label')) {
        card.setAttribute('aria-label', (titleEl.getAttribute('data-en') || titleEl.textContent) + ' Skill');
      }
    });

    // Independent skills card manual hover/expand animated counting percentage and progress bar fill
    function animateSinglePercent(card) {
      if (card.dataset.animating === 'true') return;
      card.dataset.animating = 'true';

      const percentText = card.querySelector('.progress-percent');
      const fill = card.querySelector('.progress-bar-fill');
      const targetPercent = parseInt(card.getAttribute('data-percent') || '0', 10);
      const isArActive = document.documentElement.lang === 'ar';
      if (window.prefersReducedMotion()) {
        if (fill) {
            fill.style.transition = 'none';
            fill.style.width = `${targetPercent}%`;
        }
        if (percentText) {
            percentText.textContent = window.translateNum(`${targetPercent}%`, isArActive);
        }
        card.removeAttribute('data-animating');
        return;
      }

      const duration = 3000; // Slower, 3.0 seconds for premium feel (was 1800)

      if (fill) {
        fill.style.transition = 'none';
        fill.style.width = '0%';
        fill.offsetHeight; // force reflow
        fill.style.transition = 'width 3s cubic-bezier(0.25, 1, 0.5, 1)';
        fill.style.width = `${targetPercent}%`;
      }

      if (percentText) {
        // Set it immediately to 0% to prevent flickering
        percentText.textContent = window.translateNum('0%', isArActive);

        let startTimestamp = null;
        const step = (timestamp) => {
          if (!startTimestamp) startTimestamp = timestamp;
          const progress = Math.min((timestamp - startTimestamp) / duration, 1);
          // Quintic-out ease to make it count gradually slower towards the final target
          const easedProgress = 1 - Math.pow(1 - progress, 5);
          const currentVal = Math.floor(easedProgress * targetPercent);

          percentText.textContent = window.translateNum(`${currentVal}%`, isArActive);

          if (progress < 1) {
            window.requestAnimationFrame(step);
          } else {
            percentText.textContent = window.translateNum(`${targetPercent}%`, isArActive);
            card.removeAttribute('data-animating');
          }
        };
        window.requestAnimationFrame(step);
      } else {
        card.removeAttribute('data-animating');
      }
    }

    if (skillCards.length > 0) {
      let tourStarted = false;
      let tourCompleted = false;

      // 3D Tilt & Glow Highlight
      skillCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
          if (skillsGrid && skillsGrid.classList.contains('intro-running')) return;
          card.style.transition = 'border-color 0.4s ease, box-shadow 0.4s ease';

          // Only trigger count animation if card is not already hovered/expanded
          if (!card.classList.contains('expanded') && card.dataset.hovered !== 'true') {
            card.dataset.hovered = 'true';
            animateSinglePercent(card);
          }
        });

        card.addEventListener('mousemove', e => {
          if (skillsGrid && skillsGrid.classList.contains('intro-running')) return;
          if (window.prefersReducedMotion()) return;
          if (card._tiltRaf) return;
          const clientX = e.clientX;
          const clientY = e.clientY;
          card._tiltRaf = window.requestAnimationFrame(() => {
            card._tiltRaf = 0;
            const rect = card.getBoundingClientRect();
            const x = clientX - rect.left;
            const y = clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = -(y - centerY) / 60;
            const rotateY = (x - centerX) / 60;

            card.style.transform = `perspective(1000px) translateY(-3px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
          });
        });

        card.addEventListener('mouseleave', () => {
          if (skillsGrid && skillsGrid.classList.contains('intro-running')) return;
          card.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1), border-color 0.4s ease, box-shadow 0.4s ease';
          card.style.transform = 'perspective(1000px) translateY(0) rotateX(0deg) rotateY(0deg)';
          if (card._tiltRaf) {
            cancelAnimationFrame(card._tiltRaf);
            card._tiltRaf = 0;
          }

          // Reset states on leave
          card.removeAttribute('data-hovered');
          card.removeAttribute('data-animating');
        });

        card.addEventListener('click', () => {
          if (skillsGrid && skillsGrid.classList.contains('intro-running')) return;
          const wasExpanded = card.classList.contains('expanded');
          card.classList.toggle('expanded');
          card.setAttribute('aria-expanded', !wasExpanded);
          if (!wasExpanded) {
            animateSinglePercent(card);
          }
        });

        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            card.click();
          }
        });
      });

      // Guided Tour Controller (Sequential Intro Tour)
      const runSkillsIntroTour = () => {
        if (skillsGrid) {
          skillsGrid.classList.add('intro-running');
        }

        // Initialize progress bars and text to 0
        skillCards.forEach(card => {
          card.classList.remove('expanded', 'active-intro');
          const fill = card.querySelector('.progress-bar-fill');
          const percentText = card.querySelector('.progress-percent');
          if (fill) {
            fill.style.transition = 'none';
            fill.style.width = '0%';
          }
          if (percentText) percentText.textContent = window.translateNum('0%', document.documentElement.lang === 'ar');
        });

        let currentIndex = 0;

        const nextCard = () => {
          if (currentIndex >= skillCards.length) {
            endTour();
            return;
          }

          const currentCard = skillCards[currentIndex];
          currentCard.classList.add('active-intro');

          const targetPercent = parseInt(currentCard.getAttribute('data-percent') || '0', 10);
          const fill = currentCard.querySelector('.progress-bar-fill');
          const percentText = currentCard.querySelector('.progress-percent');
          const duration = 3000; // 3.0 seconds to fill (slower, matches manual)

          if (fill) {
            fill.style.transition = 'none';
            fill.style.width = '0%';
            fill.offsetHeight; // force reflow
            fill.style.transition = 'width 3s cubic-bezier(0.25, 1, 0.5, 1)';
            fill.style.width = `${targetPercent}%`;
          }

          if (percentText) {
            percentText.textContent = window.translateNum('0%', document.documentElement.lang === 'ar');
            let startTimestamp = null;
            const step = (timestamp) => {
              if (!startTimestamp) startTimestamp = timestamp;
              const progress = Math.min((timestamp - startTimestamp) / duration, 1);
              // Quintic-out easing
              const easedProgress = 1 - Math.pow(1 - progress, 5);
              const currentVal = Math.floor(easedProgress * targetPercent);
              percentText.textContent = window.translateNum(`${currentVal}%`, document.documentElement.lang === 'ar');
              if (progress < 1) {
                window.requestAnimationFrame(step);
              } else {
                percentText.textContent = window.translateNum(`${targetPercent}%`, document.documentElement.lang === 'ar');
              }
            };
            window.requestAnimationFrame(step);
          }

          // Expand duration + pause time = 4500ms (was 2000ms)
          setTimeout(() => {
            currentCard.classList.remove('active-intro');

            // Wait for collapse transition (0.4s) before starting the next card
            setTimeout(() => {
              currentIndex++;
              nextCard();
            }, 400);
          }, 4500);
        };

        const endTour = () => {
          if (skillsGrid) {
            skillsGrid.classList.remove('intro-running');
          }
          // Set all cards to their target widths so they are ready for manual expansion/hover
          skillCards.forEach(card => {
            const percent = card.getAttribute('data-percent');
            const fill = card.querySelector('.progress-bar-fill');
            const percentText = card.querySelector('.progress-percent');
            const isArActive = document.documentElement.lang === 'ar';
            if (fill) {
              fill.style.transition = '';
              if (percent) fill.style.width = `${percent}%`;
            }
            if (percentText && percent) percentText.textContent = window.translateNum(`${percent}%`, isArActive);
          });
          tourCompleted = true;
        };

        nextCard();
      };

      // Progress Bar Viewport Intersection Animation & Guided Tour Trigger
      if ('IntersectionObserver' in window) {
        const skillsSection = document.getElementById('skills');
        const sectionObserver = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting && !tourStarted && !tourCompleted) {
              tourStarted = true;
              // On phones the tour expands/collapses cards one by one, changing the page height
              // for ~35s while the user scrolls (content jumps when the last card closes).
              // Show the final values directly there; cards can still be tapped to expand.
              if ((window.prefersReducedMotion && window.prefersReducedMotion()) || window.matchMedia('(max-width: 768px)').matches) {
                tourCompleted = true;
                skillCards.forEach(card => {
                  const percent = card.getAttribute('data-percent');
                  const fill = card.querySelector('.progress-bar-fill');
                  const percentText = card.querySelector('.progress-percent');
                  if (fill && percent) fill.style.width = percent + '%';
                  if (percentText && percent) percentText.textContent = window.translateNum(percent + '%', document.documentElement.lang === 'ar');
                });
              } else {
                runSkillsIntroTour();
              }
              sectionObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.15 });

        if (skillsSection) {
          sectionObserver.observe(skillsSection);
        }
      } else {
        // Fallback for older browsers
        tourCompleted = true;
        skillCards.forEach(card => {
          const percent = card.getAttribute('data-percent');
          const fill = card.querySelector('.progress-bar-fill');
          const percentText = card.querySelector('.progress-percent');
          if (fill && percent) fill.style.width = `${percent}%`;
          if (percentText && percent) percentText.textContent = `${percent}%`;
        });
      }
    }

