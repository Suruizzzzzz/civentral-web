// Permissions Bootstrap (Backwards-Compatible Loader)
if (!window.__pmDirectScriptsLoaded && typeof window.loadCiventralScript === 'function') {
  window.loadCiventralScript('assets/js/rolespermission/permissions/state.js');
  window.loadCiventralScript('assets/js/rolespermission/permissions/api.js');
  window.loadCiventralScript('assets/js/rolespermission/permissions/ui.js');
  window.loadCiventralScript('assets/js/rolespermission/permissions/events.js');
  window.loadCiventralScript('assets/js/rolespermission/permissions/app.js');
}
