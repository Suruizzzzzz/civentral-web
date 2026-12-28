// Legacy loader bridge for Citizen Account Control Center
if (!window.__citizenAccountDirectScriptsLoaded && typeof window.loadCiventralScript === 'function') {
  window.loadCiventralScript('assets/js/citizen/citizen-account/app.js');
}
