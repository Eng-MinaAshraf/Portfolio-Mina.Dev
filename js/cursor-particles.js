(function () {
    // ══ CURSOR ══
    const cur = document.getElementById('cur'), ring = document.getElementById('cur-ring');
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (hasFinePointer && cur && ring) {
      let mx = 0, my = 0, rx = 0, ry = 0;
      let idleTimer = null;
      let isIdle = false;
      let ticking = false;

      function tick() {
        if (isIdle && Math.abs(mx - rx) < 0.1 && Math.abs(my - ry) < 0.1) {
          ticking = false;
          return;
        }
        rx += (mx - rx) * 0.12;
        ry += (my - ry) * 0.12;
        ring.style.transform = 'translate3d(' + rx + 'px, ' + ry + 'px, 0) translate(-50%, -50%)';
        requestAnimationFrame(tick);
      }

      document.addEventListener('mousemove', e => {
        mx = e.clientX;
        my = e.clientY;
        cur.style.transform = 'translate3d(' + mx + 'px, ' + my + 'px, 0) translate(-50%, -50%)';

        isIdle = false;
        if (!ticking) {
          ticking = true;
          tick();
        }

        clearTimeout(idleTimer);
        idleTimer = setTimeout(() => { isIdle = true; }, 1500);
      });

      ticking = true;
      tick();

      window.applyCursorHover = function (el) {
        if (!el || el.dataset.cursorHoverBound === '1') return;
        el.dataset.cursorHoverBound = '1';
        el.addEventListener('mouseenter', () => {
          cur.style.width = '14px';
          cur.style.height = '14px';
          ring.style.width = '50px';
          ring.style.height = '50px';
          const light = document.documentElement.getAttribute('data-theme') === 'light';
          ring.style.borderColor = light ? 'rgba(5,150,105,.8)' : 'rgba(0,255,135,.8)';
        });
        el.addEventListener('mouseleave', () => {
          cur.style.width = '10px';
          cur.style.height = '10px';
          ring.style.width = '36px';
          ring.style.height = '36px';
          const light = document.documentElement.getAttribute('data-theme') === 'light';
          ring.style.borderColor = light ? 'rgba(5,150,105,.45)' : 'rgba(0,255,135,.45)';
        });
      };

      document.querySelectorAll('a,button,.proj-card,.fl-card,.trait,.skill-cat,.serv-card,.cl,.ai-item').forEach(window.applyCursorHover);
    }

    // 2. Canvas Particles Background (deferred until the browser is idle)
    function initParticles() {
      const isMobile = window.matchMedia('(max-width: 768px)').matches;
      if (isMobile) return;
      const canvas = document.getElementById('hero-particles');
      if (!canvas) return;
      canvas.setAttribute('aria-hidden', 'true');
      const ctx = canvas.getContext('2d');
      let particles = [];
      const particleCount = 32;
      let cssW = 1;
      let cssH = 1;

      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        cssW = Math.max(1, canvas.offsetWidth);
        cssH = Math.max(1, canvas.offsetHeight);
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      window.addEventListener('resize', resize, { passive: true });
      resize();

      function getParticleColor() {
        const theme = document.documentElement.getAttribute('data-theme');
        return theme === 'light' ? 'rgba(5, 150, 105, ' : 'rgba(0, 255, 135, ';
      }

      class Particle {
        constructor() {
          this.x = Math.random() * cssW;
          this.y = Math.random() * cssH;
          this.size = Math.random() * 2 + 1;
          this.speedX = (Math.random() - 0.5) * 0.25;
          this.speedY = -Math.random() * 0.35 - 0.1;
          this.alpha = Math.random() * 0.4 + 0.1;
        }
        update() {
          this.x += this.speedX;
          this.y += this.speedY;
          if (this.y < 0) {
            this.y = cssH;
            this.x = Math.random() * cssW;
          }
          if (this.x < 0 || this.x > cssW) {
            this.speedX = -this.speedX;
          }
        }
        draw() {
          ctx.fillStyle = getParticleColor() + this.alpha + ')';
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }

      let canvasAnimating = true;
      let canvasRAF;

      function animate() {
        if (!canvasAnimating) return;
        ctx.clearRect(0, 0, cssW, cssH);
        particles.forEach(p => {
          p.update();
          p.draw();
        });
        canvasRAF = requestAnimationFrame(animate);
      }

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting && !document.hidden) {
              if (!canvasAnimating) {
                canvasAnimating = true;
                animate();
              }
            } else {
              canvasAnimating = false;
              cancelAnimationFrame(canvasRAF);
            }
          });
        }, { threshold: 0 });
        observer.observe(canvas);
      } else {
        animate();
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          canvasAnimating = false;
          cancelAnimationFrame(canvasRAF);
        } else {
          const rect = canvas.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight && !canvasAnimating) {
            canvasAnimating = true;
            animate();
          }
        }
      });
    }

    let particlesStarted = false;
    function startParticleSystem() {
      if (particlesStarted) return;
      particlesStarted = true;
      if (window.prefersReducedMotion && window.prefersReducedMotion()) {
        const canvas = document.getElementById('hero-particles');
        if (canvas && canvas.getContext) {
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
        }
        return;
      }
      const scheduleParticles = window.requestIdleCallback || function (cb) { window.setTimeout(cb, 300); };
      scheduleParticles(function () {
        initParticles();
      });
    }

    if (document.documentElement.classList.contains('splash-docked') || document.documentElement.classList.contains('splash-pending') === false && !document.getElementById('portfolioSplash')) {
      startParticleSystem();
    } else {
      window.addEventListener('portfolio:splash-complete', startParticleSystem, { once: true });
      window.setTimeout(startParticleSystem, 8000);
    }

    document.addEventListener('DOMContentLoaded', function () {
      if (window.matchMedia('(max-width: 768px)').matches) return;
      if (window.prefersReducedMotion && window.prefersReducedMotion()) return;
      const starSVG = '<svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="currentColor" d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/></svg>';
      const isNarrow = false;
      const dotCount = 22;
      const starCount = 14;

      for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement('div');
        dot.className = 'global-shimmer-dot';
        dot.setAttribute('aria-hidden', 'true');
        dot.style.left = Math.random() * 100 + 'vw';
        dot.style.top = Math.random() * 100 + 'vh';
        dot.style.animationDelay = (Math.random() * 6) + 's';
        dot.style.animationDuration = (3 + Math.random() * 5) + 's';
        document.body.appendChild(dot);
      }

      for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'global-shimmer-star';
        star.setAttribute('aria-hidden', 'true');
        star.innerHTML = starSVG;
        star.style.left = Math.random() * 100 + 'vw';
        star.style.top = Math.random() * 100 + 'vh';
        const size = 8 + Math.random() * 16;
        star.style.width = size + 'px';
        star.style.height = size + 'px';
        star.style.animationDelay = (Math.random() * 6) + 's';
        star.style.animationDuration = (4 + Math.random() * 5) + 's';
        document.body.appendChild(star);
      }
    });

    document.addEventListener('visibilitychange', function () {
      document.documentElement.classList.toggle('page-hidden', document.hidden);
    });
  })();
