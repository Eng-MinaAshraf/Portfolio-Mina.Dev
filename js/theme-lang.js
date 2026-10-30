
    // Number Translation Helper Function (Arabic vs English digits)
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    window.prefersReducedMotion = () => reducedMotionQuery.matches;

    window.translateNum = function (str, toArabic) {
      if (str === null || str === undefined) return '';
      str = String(str);
      if (toArabic) {
        return str.replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/%/g, '٪');
      } else {
        return str.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٪/g, '%');
      }
    };

    // ══ LANGUAGE TOGGLE ══
    let isAr = false;

    // Pure UI update function — applies all text/attribute translations
    // based on the current isAr state. Does NOT toggle or save to localStorage.
    function applyLangUI() {
      const html = document.documentElement;
      html.lang = isAr ? 'ar' : 'en';
      html.dir = isAr ? 'rtl' : 'ltr';
      document.getElementById('langLabel').textContent = isAr ? 'English' : 'عربي';

      // Update SEO meta tags for the active language
      var seo = isAr ? {
        title: 'مينا أشرف | مطور Full Stack .NET و Flutter',
        desc: 'مينا أشرف مطور Full Stack متخصص في ASP.NET Core وFlutter، يبني تطبيقات ويب وجوال قابلة للتوسع وتجارب رقمية مدعومة بالبيانات في مصر.',
        locale: 'ar_EG'
      } : {
        title: 'Mina Ashraf | Full-Stack .NET & Flutter Developer',
        desc: 'Mina Ashraf is a Full-Stack .NET and Flutter developer in Egypt, building scalable ASP.NET Core applications, cross-platform mobile apps, and data-driven web experiences.',
        locale: 'en_US'
      };
      document.title = seo.title;
      function setMetaAttr(selector, attribute, value) {
        var el = document.querySelector(selector);
        if (el) el.setAttribute(attribute, value);
      }
      setMetaAttr('meta[name="description"]', 'content', seo.desc);
      setMetaAttr('meta[property="og:title"]', 'content', seo.title);
      setMetaAttr('meta[property="og:description"]', 'content', seo.desc);
      setMetaAttr('meta[property="og:locale"]', 'content', seo.locale);
      setMetaAttr('meta[name="twitter:title"]', 'content', seo.title);
      setMetaAttr('meta[name="twitter:description"]', 'content', seo.desc);

      const siteNav = document.querySelector('.site-nav');
      if (siteNav) siteNav.setAttribute('aria-label', isAr ? 'التنقل الرئيسي' : 'Primary navigation');
      const mobileNavLabel = document.getElementById('navMobile');
      if (mobileNavLabel) mobileNavLabel.setAttribute('aria-label', isAr ? 'التنقل على الجوال' : 'Mobile navigation');
      const navLogo = document.querySelector('.nav-logo');
      if (navLogo) navLogo.setAttribute('aria-label', isAr ? 'الصفحة الرئيسية لمينا أشرف' : 'Mina Ashraf homepage');

      // Update scroll indicator accessible label
      const sci = document.querySelector('.scroll-indicator');
      if (sci) sci.setAttribute('aria-label', isAr ? 'الانتقال إلى قسم نبذة عني' : 'Scroll to about section');

      // Update burger button accessible label
      const burgerBtn = document.getElementById('navBurger');
      if (burgerBtn) {
        const mobileNavEl = document.getElementById('navMobile');
        const menuOpen = mobileNavEl && mobileNavEl.classList.contains('open');
        burgerBtn.setAttribute('aria-label', menuOpen
          ? (isAr ? 'إغلاق القائمة' : 'Close menu')
          : (isAr ? 'فتح القائمة' : 'Open menu'));
      }

      // Update scroll nav button language attributes
      const sttBtn = document.getElementById('scrollToTopBtn');
      if (sttBtn) {
        const isDown = (typeof scrollBtnMode !== 'undefined' && scrollBtnMode === 'down') || (window.scrollBtnMode === 'down');
        if (isDown) {
          sttBtn.setAttribute('aria-label', isAr ? 'النزول للأسفل' : 'Scroll to bottom');
          sttBtn.setAttribute('title', isAr ? 'النزول للأسفل' : 'Go to Bottom');
        } else {
          sttBtn.setAttribute('aria-label', isAr ? 'الرجوع للأعلى' : 'Scroll to top');
          sttBtn.setAttribute('title', isAr ? 'الرجوع للأعلى' : 'Go to Top');
        }
      }

      // Update all [data-en] / [data-ar] elements
      document.querySelectorAll('[data-en]').forEach(el => {
        let val = isAr ? el.dataset.ar : el.dataset.en;
        if (val !== undefined) {
          val = window.translateNum(val, isAr);
          if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            el.placeholder = val;
          } else if (/<[a-z][\s\S]*>/i.test(val)) {
            el.innerHTML = val;
          } else {
            el.textContent = val;
          }
        }
      });

      // Update label elements (for/cf-label use innerHTML via parent trick)
      document.querySelectorAll('[data-en].cf-label').forEach(el => {
        el.innerHTML = window.translateNum(isAr ? el.dataset.ar : el.dataset.en, isAr);
      });

      // Update filter buttons text
      document.querySelectorAll('.pf-btn[data-en]').forEach(btn => {
        btn.textContent = window.translateNum(isAr ? btn.dataset.ar : btn.dataset.en, isAr);
      });

      // Translate all static numbers (edu-num, edu-sub-rating, proj-num, progress-percent) dynamically
      // Use textContent instead of innerText to avoid forced reflows and massive layout thrashing
      document.querySelectorAll('.edu-num, .edu-sub-rating, .proj-num, .progress-percent').forEach(el => {
        if (!el.dataset.origVal) {
          el.dataset.origVal = el.textContent.trim();
        }
        let orig = el.dataset.origVal;
        if (isAr) {
          let translated = orig.replace('/ PROJECT', '/ مشروع').replace('PROJECT', 'مشروع');
          el.textContent = window.translateNum(translated, true);
        } else {
          el.textContent = orig;
        }
      });

      // Contact form submit button
      const cfBtn = document.getElementById('cf-btn');
      if (cfBtn) cfBtn.textContent = isAr ? 'إرسال الرسالة ←' : 'Send Message →';

      // Update placeholders
      // Placeholder translations are declared per-field via data-ph-en/data-ph-ar
      // (see the input tags in the contact form) instead of a positional array,
      // so adding/reordering fields can never silently mismatch translations again.
      document.querySelectorAll('[data-ph-en]').forEach(inp => {
        const val = isAr ? (inp.dataset.phAr || inp.dataset.phEn) : inp.dataset.phEn;
        if (val) inp.placeholder = val;
      });

      // Update textarea placeholder
      var ta = document.getElementById('cf-msg');
      if (ta) ta.placeholder = isAr ? 'اكتب رسالتك هنا...' : 'Write your message here...';

      // Update country search placeholder
      var ccSrch = document.getElementById('ccSearch');
      if (ccSrch) ccSrch.placeholder = isAr ? 'بحث...' : 'Search...';

      // Restart custom animations
      setTimeout(function () {
        if (window.animateName) window.animateName();
      }, 50);
      if (window.startTyping) window.startTyping();
      if (window.animateCounters) {
        window.countersAnimated = false;
        window.animateCounters();
      }

      // If project modal is active, reload its contents
      const modal = document.getElementById('project-modal');
      if (modal && modal.classList.contains('active') && window.activeProjId) {
        if (typeof openProjModal === 'function') openProjModal(window.activeProjId);
      }
    }

    // User-facing toggle: flips isAr, persists to localStorage and cookie, then applies UI
    function toggleLang() {
      isAr = !isAr;
      try { localStorage.setItem('lang', isAr ? 'ar' : 'en'); } catch (error) { /* ignore: storage or parsing unavailable */ }
      try { document.cookie = "portfolio_lang=" + (isAr ? "ar" : "en") + ";path=/;max-age=31536000;SameSite=Lax"; } catch (error) { /* ignore: storage or parsing unavailable */ }
      applyLangUI();
    }
    window.toggleLang = toggleLang;

    // ══ LUCIDE ICONS ══
    if (typeof lucide !== 'undefined' && lucide.createIcons) lucide.createIcons();

    // ══ THEME TOGGLE ══
    (function initTheme() {
      var html = document.documentElement;
      var saved = null;
      try { saved = localStorage.getItem('theme'); } catch (error) { /* ignore: storage or parsing unavailable */ }
      var systemTheme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
      var theme = saved || (systemTheme && systemTheme.matches ? 'dark' : 'light');
      html.setAttribute('data-theme', theme);
      var themeColorMeta = document.querySelector('meta[name="theme-color"]');
      if (themeColorMeta) themeColorMeta.setAttribute('content', theme === 'light' ? '#ffffff' : '#080c0a');
      updateThemeIcon(theme);

      if (!saved && systemTheme) {
        var followSystemTheme = function (event) {
          var manualTheme = null;
          try { manualTheme = localStorage.getItem('theme'); } catch (error) { /* ignore: storage or parsing unavailable */ }
          if (manualTheme) return;
          var nextTheme = event.matches ? 'dark' : 'light';
          html.setAttribute('data-theme', nextTheme);
          if (themeColorMeta) themeColorMeta.setAttribute('content', nextTheme === 'light' ? '#ffffff' : '#080c0a');
          updateThemeIcon(nextTheme);
        };
        if (systemTheme.addEventListener) systemTheme.addEventListener('change', followSystemTheme);
        else if (systemTheme.addListener) systemTheme.addListener(followSystemTheme);
      }

      requestAnimationFrame(function () { html.classList.remove('theme-preload'); });
    })();

    // ── Initial language application ──
    // The early inline script in <head> already set html.lang and html.dir
    // from localStorage, so we just need to sync the JS state and update UI text.
    function initLang() {
      try {
        var savedLang = null;
        try { savedLang = localStorage.getItem('lang'); } catch (e) { /* ignore: storage or parsing unavailable */ }
        if (!savedLang && typeof document !== 'undefined' && document.cookie) {
          var match = document.cookie.match(/(?:^|;\s*)portfolio_lang=([^;]+)/);
          if (match) savedLang = match[1];
        }
        var earlyLang = document.documentElement.lang;
        if (savedLang === 'ar' || earlyLang === 'ar') {
          isAr = true;
          applyLangUI();
        }
      } catch (error) {
        console.error('[theme-lang] Init error:', error);
      }
    }
    initLang();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initLang);
    }

    function toggleTheme() {
      var html = document.documentElement;
      var isDark = html.getAttribute('data-theme') !== 'light';
      var newTheme = isDark ? 'light' : 'dark';

      html.classList.add('theme-transition');
      html.setAttribute('data-theme', newTheme);
      try { localStorage.setItem('theme', newTheme); } catch (error) { /* ignore: storage or parsing unavailable */ }
      var themeColorMeta = document.querySelector('meta[name="theme-color"]');
      if (themeColorMeta) themeColorMeta.setAttribute('content', newTheme === 'light' ? '#ffffff' : '#080c0a');
      updateThemeIcon(newTheme);

      // Update the decorative cursor only where a fine pointer is available.
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        var curEl = document.getElementById('cur');
        var ringEl = document.getElementById('cur-ring');
        if (curEl && ringEl) {
          if (newTheme === 'light') {
            curEl.style.background = '#059669';
            ringEl.style.borderColor = 'rgba(5,150,105,.45)';
          } else {
            curEl.style.background = '#00ff87';
            ringEl.style.borderColor = 'rgba(0,255,135,.45)';
          }
        }
      }

      setTimeout(function () {
        html.classList.remove('theme-transition');
      }, 450);
    }

    function updateThemeIcon(theme) {
      var moonIcon = document.getElementById('themeIconMoon');
      var sunIcon = document.getElementById('themeIconSun');
      var themeButton = document.getElementById('themeBtn');
      if (moonIcon && sunIcon) {
        if (theme === 'light') {
          moonIcon.style.display = 'none';
          sunIcon.style.display = 'block';
        } else {
          moonIcon.style.display = 'block';
          sunIcon.style.display = 'none';
        }
      }
      if (themeButton) {
        var isArTheme = document.documentElement.lang === 'ar';
        var nextThemeLabel = theme === 'light' ? (isArTheme ? 'الوضع الداكن' : 'dark') : (isArTheme ? 'الوضع الفاتح' : 'light');
        themeButton.setAttribute('aria-label', isArTheme ? 'التبديل إلى ' + nextThemeLabel : 'Switch to ' + nextThemeLabel + ' theme');
        themeButton.setAttribute('title', themeButton.getAttribute('aria-label'));
      }
    }

    window.toggleLang = toggleLang;
    window.toggleTheme = toggleTheme;