// Backwards-compatible loader for Roles Management (skipped when already loaded with cache-busting)
if (!window.__rolesManagementDirectScriptsLoaded && typeof window.loadCiventralScript === 'function') {
  window.loadCiventralScript('assets/js/rolespermission/shared/toast.js');
  window.loadCiventralScript('assets/js/rolespermission/roles-management/api.js');
  window.loadCiventralScript('assets/js/rolespermission/roles-management/ui.js');
  window.loadCiventralScript('assets/js/rolespermission/roles-management/filters.js');
  window.loadCiventralScript('assets/js/rolespermission/roles-management/modal.js');
  window.loadCiventralScript('assets/js/rolespermission/roles-management/form.js', () => {
    window.loadCiventralScript('assets/js/rolespermission/roles-management/app.js');
  });
}
