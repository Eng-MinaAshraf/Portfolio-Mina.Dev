(function initAdminLoader() {
  let adminLoaded = false;
  function loadAdminPanel() {
    if (adminLoaded) {
      if (window.openAdmin) window.openAdmin();
      return;
    }
    adminLoaded = true;
    const scripts = [
      { src: "https://cdn.jsdelivr.net/npm/sortablejs@1.15.2/Sortable.min.js", integrity: "sha384-BSxuMLxX+FCbTdYec3TbXlnMGEEM2QXTFdtDaveen71o+jswm2J36+xFqp8k4VHM" },
      { src: "https://cdn.jsdelivr.net/npm/marked@15.0.12/marked.min.js", integrity: "sha384-948ahk4ZmxYVYOc+rxN1H2gM1EJ2Duhp7uHtZ4WSLkV4Vtx5MUqnV+l7u9B+jFv+" },
      { src: "https://cdn.jsdelivr.net/npm/dompurify@3.4.17/dist/purify.min.js", integrity: "sha384-P0JNneQf81HOl9VwNXK76cQ9VMD6Nfsnepxb0cCOg8+UzEdzgPHAPV4wVQrvYQSx" },
      { src: "https://widget.cloudinary.com/v2.0/global/all.js" },
      { src: "js/admin.js?v=2.4" }
    ];
    let loaded = 0;
    scripts.forEach(scriptObj => {
      const s = document.createElement('script');
      s.src = scriptObj.src;
      if (scriptObj.integrity) {
        s.integrity = scriptObj.integrity;
        s.crossOrigin = "anonymous";
      }
      const onDone = () => {
        loaded++;
        if (loaded === scripts.length && window.openAdmin) {
          window.openAdmin();
        }
      };
      s.onload = onDone;
      s.onerror = (err) => {
        console.warn('[Admin Loader] Failed to load script:', scriptObj.src, err);
        onDone();
      };
      document.body.appendChild(s);
    });
  }

  function checkHash() {
    if (location.hash === '#admin') loadAdminPanel();
  }
  window.addEventListener('hashchange', checkHash);
  if (location.hash === '#admin') checkHash();

  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.shiftKey && e.key === 'A') {
      e.preventDefault();
      loadAdminPanel();
    }
  });

  let logoClickCount = 0;
  let logoClickTimeout;
  window.handleLogoClick = function () {
    logoClickCount++;
    clearTimeout(logoClickTimeout);
    if (logoClickCount >= 5) {
      logoClickCount = 0;
      loadAdminPanel();
    } else {
      logoClickTimeout = setTimeout(() => { logoClickCount = 0; }, 1500);
    }
  };
})();
