// Bridge for backward compatibility - loads the modular architecture if not already loaded directly
if (!window.__udModulesLoaded && typeof window.loadCiventralScript === 'function') {
  window.loadCiventralScript('assets/js/usermanagement/user-directory/app.js');
}
