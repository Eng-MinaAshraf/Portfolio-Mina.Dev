(() => {
  const SUPABASE_URL = 'https://lhzqvrdopycmzlzilfrr.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxoenF2cmRvcHljbXpsemlsZnJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcxODQ3NjAsImV4cCI6MjEwMjc2MDc2MH0.Y3Nqhf9cfzrcH9Oec3BcrHsSOEgIa5VGFPsxK6zHcBg';

  function loadAnalytics() {
    if (window.__gaLoaded) return;
    window.__gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', 'G-FM9PS0SG34', { anonymize_ip: true });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-FM9PS0SG34';
    document.head.appendChild(s);
  }

  const schedule = window.requestIdleCallback || function (cb) { window.setTimeout(cb, 1800); };
  window.addEventListener('portfolio:splash-complete', function () {
    schedule(loadAnalytics);
  }, { once: true });
  window.setTimeout(loadAnalytics, 7000);

  async function incrementStat(statName) {
    try {
      await fetch(SUPABASE_URL + '/rest/v1/rpc/increment_stat', {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ stat_name: statName })
      });
    } catch (err) { console.warn('[analytics] incrementStat failed:', err); }
  }

  document.addEventListener('DOMContentLoaded', () => {
    incrementStat('pageviews');

    if (!localStorage.getItem('portfolio_visited')) {
      incrementStat('visitors');
      localStorage.setItem('portfolio_visited', 'true');
    }

    const cvButtons = document.querySelectorAll('a[href*=".pdf"], .btn-cv');
    cvButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        incrementStat('cv_downloads');
      });
    });

    const modalDemoBtn = document.getElementById('modal-btn-demo');
    if (modalDemoBtn) {
      modalDemoBtn.addEventListener('click', () => {
        incrementStat('demo_clicks');
      });
    }

    const liveLinks = document.querySelectorAll('a[href*="vercel.app"], a[href*="github.com"]');
    liveLinks.forEach(link => {
      link.addEventListener('click', () => {
        incrementStat('demo_clicks');
      });
    });

    document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
      const rel = a.getAttribute('rel') || '';
      if (!/\bnoopener\b/.test(rel)) {
        a.setAttribute('rel', (rel + ' noopener noreferrer').trim());
      }
    });
  });
})();
