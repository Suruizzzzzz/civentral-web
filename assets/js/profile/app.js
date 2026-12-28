(function () {
  function bootProfileModule() {
    if (typeof window.loadCiventralScript !== 'function') return;

    if (document.getElementById('saveSettingsBtn') && document.getElementById('savePasswordBtn')) {
      window.loadCiventralScript('assets/js/profile/settings/app.js');
      window.loadCiventralScript('assets/js/profile/change-password/app.js');
    } else if (document.getElementById('saveSettingsBtn')) {
      window.loadCiventralScript('assets/js/profile/settings/app.js');
    } else if (document.getElementById('savePasswordBtn')) {
      window.loadCiventralScript('assets/js/profile/change-password/app.js');
    } else if (document.getElementById('profileEmployeeId') || document.getElementById('profileLastLogin')) {
      window.loadCiventralScript('assets/js/profile/profile.js');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootProfileModule);
  } else {
    bootProfileModule();
  }
})();
