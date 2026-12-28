// Backwards-compatible loader for Resource Management (skipped when already loaded with cache-busting)
if (!window.__resourceManagementDirectScriptsLoaded && typeof window.loadCiventralScript === 'function') {
  window.loadCiventralScript('assets/js/rolespermission/shared/toast.js');
  window.loadCiventralScript('assets/js/rolespermission/resource-management/api.js');
  window.loadCiventralScript('assets/js/rolespermission/resource-management/table.js');
  window.loadCiventralScript('assets/js/rolespermission/resource-management/filters.js');
  window.loadCiventralScript('assets/js/rolespermission/resource-management/modal.js');
  window.loadCiventralScript('assets/js/rolespermission/resource-management/events.js', () => {
    window.loadCiventralScript('assets/js/rolespermission/resource-management/app.js');
  });
}
