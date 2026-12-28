// Settings Sub-module Bootstrap
// Responsible for loading all settings-related scripts and initializing them

(function () {
  if (window.__civentralSettingsModuleLoaded) {
    return;
  }
  window.__civentralSettingsModuleLoaded = true;

  const scripts = [
    'assets/js/profile/shared/toast.js',
    'assets/js/profile/shared/profile-api.js',
    'assets/js/profile/settings/api.js',
    'assets/js/profile/settings/ui.js',
    'assets/js/profile/settings/avatar.js',
    'assets/js/profile/settings/theme.js',
    'assets/js/profile/settings/popover.js'
  ];

  function forceRevealSettingsFallback() {
    if (typeof revealSettingsPanels === 'function') {
      revealSettingsPanels();
      return;
    }
    ['account', 'security', 'preferences'].forEach(function (name) {
      const sk = document.getElementById(name + 'SkeletonState');
      const real = document.getElementById(name + 'RealContent');
      if (sk) sk.classList.add('hidden');
      if (real) real.classList.remove('hidden');
    });
  }

  async function initSettingsModule() {
    // Guard clause: Only execute if we are on the settings page
    if (!document.getElementById('saveSettingsBtn')) return;

    try {
      if (typeof initSettingsTabs === 'function') {
        initSettingsTabs();
      }

      if (typeof window.initLucideIcons === 'function') {
        window.initLucideIcons(document);
      }

      if (typeof syncThemeCardsUI === 'function') {
        syncThemeCardsUI();
      }

      if (typeof initSettingsPopovers === 'function') {
        initSettingsPopovers();
      }

      if (typeof initPasswordChecklistVisibility === 'function') {
        initPasswordChecklistVisibility();
      }

      if (typeof bindThemeCardKeyboard === 'function') {
        bindThemeCardKeyboard();
      }

      window.removeEventListener('civentralThemeChanged', syncThemeCardsUI);
      window.addEventListener('civentralThemeChanged', syncThemeCardsUI);

      if (typeof fetchProfileData === 'function') {
        await fetchProfileData();
      }
    } catch (err) {
      console.error('Error initializing settings module:', err);
      if (typeof handleSettingsFetchError === 'function') {
        handleSettingsFetchError();
      }
    } finally {
      forceRevealSettingsFallback();
    }
  }

  function runBootstrap() {
    if (typeof window.loadCiventralScript !== 'function') {
      console.error('loadCiventralScript not found.');
      forceRevealSettingsFallback();
      return;
    }

    Promise.all(scripts.map(function (src) { return window.loadCiventralScript(src); }))
      .then(function () {
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', initSettingsModule);
        } else {
          initSettingsModule();
        }
      })
      .catch(function (err) {
        console.error('Error loading settings dependencies:', err);
        if (typeof handleSettingsFetchError === 'function') {
          handleSettingsFetchError();
        }
        forceRevealSettingsFallback();
      });
  }

  runBootstrap();
})();
