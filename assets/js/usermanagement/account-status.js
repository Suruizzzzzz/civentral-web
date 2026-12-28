// Bridge for backward compatibility - loads the modular architecture if not already loaded directly
if (!window.__asModulesLoaded && typeof window.loadCiventralScript === 'function') {
  window.loadCiventralScript('assets/js/usermanagement/account-status/app.js');
}
