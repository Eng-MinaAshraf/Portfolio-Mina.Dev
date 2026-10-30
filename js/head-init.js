(function () {
  try {
    var savedTheme = localStorage.getItem('theme');
    var supportsSystemTheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    var initialTheme = savedTheme || (supportsSystemTheme && supportsSystemTheme.matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', initialTheme);
    document.documentElement.classList.add('theme-preload');
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', initialTheme === 'light' ? '#ffffff' : '#080c0a');
  } catch (error) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
  // ── Early language restoration (prevents Flash of Wrong Language) ──
  try {
    var savedLang = null;
    try { savedLang = localStorage.getItem('lang'); } catch (e) {}
    if (!savedLang && document.cookie) {
      var match = document.cookie.match(/(?:^|;\s*)portfolio_lang=([^;]+)/);
      if (match) savedLang = match[1];
    }
    if (savedLang === 'ar') {
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
    }
  } catch (e) {}
  document.documentElement.classList.add('splash-pending');
})();
