/* Delegated UI events. Replaces inline onclick/onsubmit attributes so the CSP can drop 'unsafe-inline'.
   Markup contract:
     data-action="fnName"      call window.fnName on click
     data-args='[...]'         JSON arguments; the string "$el" is replaced by the clicked element
     data-prevent              preventDefault() on the click
     data-self-only            only when the element itself (not a child) was clicked
     data-submit="fnName"      call window.fnName(event) on submit of that form */
(function () {
  'use strict';

  function call(name, args, label) {
    var fn = window[name];
    if (typeof fn !== 'function') { console.warn('[ui-events] missing handler:', name, label || ''); return; }
    return fn.apply(window, args);
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-action]') : null;
    // Walk up like normal event bubbling so ancestors with actions still run.
    while (el) {
      if (!el.hasAttribute('data-self-only') || e.target === el) {
        var args = [];
        var raw = el.getAttribute('data-args');
        if (raw) {
          try { args = JSON.parse(raw); } catch (err) { args = []; }
          args = args.map(function (a) { return a === '$el' ? el : a; });
        }
        if (el.hasAttribute('data-prevent')) e.preventDefault();
        call(el.getAttribute('data-action'), args);
      }
      var parent = el.parentElement;
      el = parent ? parent.closest('[data-action]') : null;
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target.closest ? e.target.closest('[data-submit]') : null;
    if (form) call(form.getAttribute('data-submit'), [e]);
  });
})();
