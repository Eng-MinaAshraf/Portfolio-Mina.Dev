window.addEventListener('error', function(e) {
  console.error('[Error Boundary] Script Error:', e.message, 'at', e.filename, e.lineno);
});
window.addEventListener('unhandledrejection', function(e) {
  console.error('[Error Boundary] Unhandled Promise Rejection:', e.reason);
});
