(function () {
  const basePath = (typeof window.civentralBasePath !== 'undefined') ? window.civentralBasePath : '../';

  function resolveAssetUrl(src) {
    const cleanSrc = String(src || '').replace(/^\//, '');
    const map = window.CIVENTRAL_ASSET_VERSIONS || {};
    const ver = map[cleanSrc] || window.CIVENTRAL_CACHE_BUSTER || '';
    if (!ver || cleanSrc.includes('?v=')) {
      return basePath + cleanSrc;
    }
    return basePath + cleanSrc + (cleanSrc.includes('?') ? '&' : '?') + 'v=' + encodeURIComponent(ver);
  }

  // Global cached-busted sequential script loader
  window.loadCiventralScript = function (src, callback = null) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = resolveAssetUrl(src);
      script.async = false;
      script.onload = () => {
        if (callback) callback();
        resolve();
      };
      script.onerror = (err) => {
        reject(err);
      };
      document.body.appendChild(script);
    });
  };

  // LOAD CORE MODULES
  window.loadCiventralScript('assets/js/header/app.js');
  if (document.getElementById('deptsTableBody')) {
    window.loadCiventralScript('assets/js/department/app.js');
  }
  window.loadCiventralScript('assets/js/profile/app.js');
})();
