// Legacy loader bridge for Citizen Directory
if (!window.__citizenDirectoryDirectScriptsLoaded && typeof window.loadCiventralScript === 'function') {
  window.loadCiventralScript('assets/js/citizen/citizen-directory/app.js');
}
