// Backwards-compatible loader for Module Management (skipped when already loaded with cache-busting)
if (!window.__moduleManagementDirectScriptsLoaded && typeof window.loadCiventralScript === 'function') {
  window.loadCiventralScript('assets/js/rolespermission/shared/toast.js');
  window.loadCiventralScript('assets/js/rolespermission/module-management/api.js');
  window.loadCiventralScript('assets/js/rolespermission/module-management/table.js');
  window.loadCiventralScript('assets/js/rolespermission/module-management/filters.js');
  window.loadCiventralScript('assets/js/rolespermission/module-management/modal.js');
  window.loadCiventralScript('assets/js/rolespermission/module-management/events.js', () => {
    window.loadCiventralScript('assets/js/rolespermission/module-management/app.js');
  });
}
