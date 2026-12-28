// Header Module Bootstrap
window.loadCiventralScript('assets/js/header/clock.js');
window.loadCiventralScript('assets/js/header/theme.js');
window.loadCiventralScript('assets/js/header/dropdown.js');
window.loadCiventralScript('assets/js/header/logout-modal.js');
window.loadCiventralScript('assets/js/header/inactivity.js');
window.loadCiventralScript('assets/js/header/notifications.js');
window.loadCiventralScript('assets/js/header/sidebar.js', () => {
  // Initialization executes after all header scripts have loaded
  if (typeof updateHeaderClock === 'function') {
    updateHeaderClock();
    setInterval(updateHeaderClock, 10000);
  }
  if (typeof syncThemeToggleIcon === 'function') {
    syncThemeToggleIcon();
  }
  if (window.CiventralSessionWatcher && typeof window.CiventralSessionWatcher.updateDisplays === 'function') {
    window.CiventralSessionWatcher.updateDisplays();
  }
});
