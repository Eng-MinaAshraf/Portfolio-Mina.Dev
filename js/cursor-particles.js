    // ══ CURSOR ══
    const cur = document.getElementById('cur'), ring = document.getElementById('cur-ring');
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (hasFinePointer) {
      let mx = 0, my = 0, rx = 0, ry = 0;
      document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; cur.style.left = mx + 'px'; cur.style.top = my + 'px' });
      (function tick() { rx += (mx - rx) * .12; ry += (my - ry) * .12; ring.style.left = rx + 'px'; ring.style.top = ry + 'px'; requestAnimationFrame(tick) })();
      document.querySelectorAll('a,button,.proj-card,.fl-card,.trait,.skill-cat,.serv-card,.cl,.ai-item').forEach(el => {
        el.addEventListener('mouseenter', () => { cur.style.width = '14px'; cur.style.height = '14px'; ring.style.width = '50px'; ring.style.height = '50px'; ring.style.borderColor = 'rgba(0,255,135,.8)' });
        el.addEventListener('mouseleave', () => { cur.style.width = '10px'; cur.style.height = '10px'; ring.style.width = '36px'; ring.style.height = '36px'; ring.style.borderColor = 'rgba(0,255,135,.45)' });
      });
    }

    // 2. Canvas Particles Background (deferred until the browser is idle)
    function initParticles() {
      const canvas = document.getElementById('hero-particles');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      let particles = [];
      const particleCount = 35;

      function resize() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
      }
      window.addEventListener('resize', resize);
      resize();

      function getParticleColor() {
        const theme = document.documentElement.getAttribute('data-theme');
        return theme === 'light' ? 'rgba(5, 150, 105, ' : 'rgba(0, 255, 135, ';
      }

      class Particle {
        constructor() {
          this.x = Math.random() * canvas.width;
          this.y = Math.random() * canvas.height;
          this.size = Math.random() * 2 + 1;
          this.speedX = (Math.random() - 0.5) * 0.25;
          this.speedY = -Math.random() * 0.35 - 0.1; // Float up slowly
          this.alpha = Math.random() * 0.4 + 0.1;
        }
        update() {
          this.x += this.speedX;
          this.y += this.speedY;
          if (this.y < 0) {
            this.y = canvas.height;
            this.x = Math.random() * canvas.width;
          }
          if (this.x < 0 || this.x > canvas.width) {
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

      function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
          p.update();
          p.draw();
        });
        requestAnimationFrame(animate);
      }
      animate();
    }

    if (window.prefersReducedMotion && window.prefersReducedMotion()) {
      const canvas = document.getElementById('hero-particles');
      if (canvas && canvas.getContext) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      }
    } else {
      const scheduleParticles = window.requestIdleCallback || function (cb) { window.setTimeout(cb, 300); };
      scheduleParticles(function () {
        initParticles();
      });
    }

    // Global Decor: Shimmering dots and SVG Stars across the entire site
    document.addEventListener('DOMContentLoaded', function () {
      const starSVG = '<svg viewBox="0 0 24 24" width="100%" height="100%"><path fill="currentColor" d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/></svg>';

      // Generate Shimmer Dots
      for (let i = 0; i < 35; i++) {
        const dot = document.createElement('div');
        dot.className = 'global-shimmer-dot';
        dot.style.left = Math.random() * 100 + 'vw';
        dot.style.top = Math.random() * 100 + 'vh';
        dot.style.animationDelay = (Math.random() * 6) + 's';
        dot.style.animationDuration = (3 + Math.random() * 5) + 's';
        document.body.appendChild(dot);
      }

      // Generate SVG Stars
      for (let i = 0; i < 25; i++) {
        const star = document.createElement('div');
        star.className = 'global-shimmer-star';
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