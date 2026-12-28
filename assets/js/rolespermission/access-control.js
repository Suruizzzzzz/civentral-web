// Bridge for backward compatibility - loads the modular architecture unless directly included
if (!window.__acDirectScriptsLoaded && typeof window.loadCiventralScript === 'function') {
  window.loadCiventralScript('assets/js/rolespermission/access-control/app.js');
}
