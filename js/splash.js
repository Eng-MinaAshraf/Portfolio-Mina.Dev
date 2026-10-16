    // ══ INTEGRATED SPLASH → NAVIGATION MARK ══
    (function initPortfolioSplash() {
      var splash = document.getElementById('portfolioSplash');
      var brand = document.getElementById('splashBrand');
      var navMark = document.getElementById('navLogoMark');
      var rocketSmoke = document.getElementById('rocketSmoke');
      if (!splash || !brand || !navMark || !rocketSmoke) {
        document.documentElement.classList.remove('splash-pending');
        return;
      }

      var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var isComplete = false;
      var finishTimer;
      var phaseTimers = [];
      var flightFrame;
      var lastPuff = 0;

      function schedule(delay, callback) {
        phaseTimers.push(window.setTimeout(callback, delay));
      }

      function clearTimeline() {
        phaseTimers.forEach(function (timer) { window.clearTimeout(timer); });
        phaseTimers = [];
        window.clearTimeout(finishTimer);
        window.cancelAnimationFrame(flightFrame);
      }

      function completeSplash() {
        if (isComplete) return;
        isComplete = true;
        clearTimeline();
        document.documentElement.classList.add('splash-docked');
        splash.classList.add('is-complete');
        document.documentElement.classList.remove('splash-active');
        window.dispatchEvent(new Event('portfolio:splash-complete'));
      }

      function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
      }

      function cubicPoint(p0, p1, p2, p3, t) {
        var mt = 1 - t;
        return {
          x: (mt * mt * mt * p0.x) + (3 * mt * mt * t * p1.x) + (3 * mt * t * t * p2.x) + (t * t * t * p3.x),
          y: (mt * mt * mt * p0.y) + (3 * mt * mt * t * p1.y) + (3 * mt * t * t * p2.y) + (t * t * t * p3.y)
        };
      }

      function cubicTangent(p0, p1, p2, p3, t) {
        var mt = 1 - t;
        return {
          x: (3 * mt * mt * (p1.x - p0.x)) + (6 * mt * t * (p2.x - p1.x)) + (3 * t * t * (p3.x - p2.x)),
          y: (3 * mt * mt * (p1.y - p0.y)) + (6 * mt * t * (p2.y - p1.y)) + (3 * t * t * (p3.y - p2.y))
        };
      }

      function emitSmoke(x, y, size) {
        var puff = document.createElement('span');
        puff.className = 'rocket-smoke-puff';
        puff.style.setProperty('--x', x + 'px');
        puff.style.setProperty('--y', y + 'px');
        puff.style.setProperty('--size', size + 'px');
        rocketSmoke.appendChild(puff);
        puff.addEventListener('animationend', function () { puff.remove(); }, { once: true });
      }

      function launchRocket() {
        if (isComplete) return;
        splash.classList.add('is-launching');
        brand.classList.add('is-rocket');

        var source = brand.getBoundingClientRect();
        var targetBounds = navMark.getBoundingClientRect();
        var start = { x: source.left + (source.width / 2), y: source.top + (source.height / 2) };
        var target = { x: targetBounds.left + (targetBounds.width / 2), y: targetBounds.top + (targetBounds.height / 2) };
        var corner = {
          x: window.innerWidth - Math.max(68, window.innerWidth * 0.09),
          y: window.innerHeight - Math.max(82, window.innerHeight * 0.13)
        };
        var originalWidth = source.width;
        var firstDuration = 650;
        var secondDuration = 960;
        var duration = firstDuration + secondDuration;
        var startedAt;

        brand.style.transition = 'none';
        brand.style.left = start.x + 'px';
        brand.style.top = start.y + 'px';
        brand.style.width = originalWidth + 'px';

        function frame(now) {
          if (isComplete) return;
          if (!startedAt) startedAt = now;
          var elapsed = now - startedAt;
          var point;
          var tangent;
          var scale;

          if (elapsed < firstDuration) {
            var t = clamp(elapsed / firstDuration, 0, 1);
            var eased = 1 - Math.pow(1 - t, 3);
            point = {
              x: start.x + ((corner.x - start.x) * eased),
              y: start.y + ((corner.y - start.y) * eased)
            };
            tangent = { x: corner.x - start.x, y: corner.y - start.y };
            scale = 1 - (0.38 * eased);
          } else {
            var u = clamp((elapsed - firstDuration) / secondDuration, 0, 1);
            point = cubicPoint(
              corner,
              { x: corner.x - 12, y: corner.y - 210 },
              { x: target.x + 160, y: target.y + 36 },
              target,
              u
            );
            tangent = cubicTangent(
              corner,
              { x: corner.x - 12, y: corner.y - 210 },
              { x: target.x + 160, y: target.y + 36 },
              target,
              u
            );
            scale = 0.62 + ((targetBounds.width / originalWidth - 0.62) * u);
          }

          var angle = (Math.atan2(tangent.y, tangent.x) * 180 / Math.PI) + 90;
          brand.style.left = point.x + 'px';
          brand.style.top = point.y + 'px';
          brand.style.transform = 'translate(-50%, -50%) rotate(' + angle + 'deg) scale(' + scale + ')';

          if (now - lastPuff > 58) {
            var radians = angle * Math.PI / 180;
            emitSmoke(
              point.x - (Math.sin(radians) * originalWidth * 0.22),
              point.y + (Math.cos(radians) * originalWidth * 0.22),
              Math.max(18, originalWidth * (0.14 + Math.random() * 0.08))
            );
            lastPuff = now;
          }

          if (elapsed < duration) {
            flightFrame = window.requestAnimationFrame(frame);
          } else {
            brand.style.opacity = '0';
            document.documentElement.classList.add('splash-docked');
            finishTimer = window.setTimeout(completeSplash, 180);
          }
        }

        flightFrame = window.requestAnimationFrame(frame);
      }

      function startSplash() {
        document.documentElement.classList.remove('splash-pending');
        document.documentElement.classList.add('splash-active');
        if (reducedMotion) {
          completeSplash();
          return;
        }
        var isMobile = window.matchMedia('(max-width: 768px)').matches;
        if (isMobile) {
          requestAnimationFrame(function () { splash.classList.add('splash-p1', 'splash-p2'); });
          schedule(600, completeSplash);
          return;
        }
        requestAnimationFrame(function () { splash.classList.add('splash-p1'); });
        schedule(1200, function () { splash.classList.add('splash-p2'); });
        schedule(2600, function () { splash.classList.add('splash-p3'); });
        schedule(4400, function () { splash.classList.add('splash-p4'); });
        schedule(5400, launchRocket);
      }

      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startSplash, { once: true });
      else startSplash();
    })();