/* Non-blocking web-font stylesheet: <link rel="preload" data-async-style> becomes a stylesheet once it
   has loaded. Replaces an inline onload handler (strict CSP). The 'load' event can fire before this
   script runs, so the window 'load' event and a timer act as fallbacks. */
(function () {
  var link = document.querySelector('link[data-async-style]');
  if (!link) return;
  var done = false;
  var apply = function () {
    if (done) return;
    done = true;
    link.rel = 'stylesheet';
  };
  link.addEventListener('load', apply, { once: true });
  window.addEventListener('load', apply, { once: true });
  setTimeout(apply, 3000);
})();
