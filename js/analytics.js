(() => {
const SUPABASE_URL = 'https://lhzqvrdopycmzlzilfrr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxoenF2cmRvcHljbXpsemlsZnJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcxODQ3NjAsImV4cCI6MjEwMjc2MDc2MH0.Y3Nqhf9cfzrcH9Oec3BcrHsSOEgIa5VGFPsxK6zHcBg';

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
  } catch (err) {
    console.error('Analytics error:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // 1. Page views & Unique visitors
  incrementStat('pageviews');
  
  if (!localStorage.getItem('portfolio_visited')) {
    incrementStat('visitors');
    localStorage.setItem('portfolio_visited', 'true');
  }

  // 2. Track CV Downloads
  const cvButtons = document.querySelectorAll('a[href*=".pdf"], .btn-cv');
  cvButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      incrementStat('cv_downloads');
    });
  });

  // 3. Track Demo Clicks
  const modalDemoBtn = document.getElementById('modal-btn-demo');
  if (modalDemoBtn) {
    modalDemoBtn.addEventListener('click', () => {
      incrementStat('demo_clicks');
    });
  }
  
  // Track direct project links if any exist in the future
  const liveLinks = document.querySelectorAll('a[href*="vercel.app"], a[href*="github.com"]');
  liveLinks.forEach(link => {
    link.addEventListener('click', () => {
      incrementStat('demo_clicks');
    });
  });
});

})();
