// Backwards-compatible loader for Action Management (skipped when already loaded with cache-busting)
if (!window.__actionManagementDirectScriptsLoaded && typeof window.loadCiventralScript === 'function') {
  window.loadCiventralScript('assets/js/rolespermission/shared/toast.js');
  window.loadCiventralScript('assets/js/rolespermission/action-management/api.js');
  window.loadCiventralScript('assets/js/rolespermission/action-management/table.js');
  window.loadCiventralScript('assets/js/rolespermission/action-management/filters.js');
  window.loadCiventralScript('assets/js/rolespermission/action-management/modal.js');
  window.loadCiventralScript('assets/js/rolespermission/action-management/events.js', () => {
    window.loadCiventralScript('assets/js/rolespermission/action-management/app.js');
  });
}
