/**
 * Civentral Public Pages Theme Bootstrap & View Transitions Toggle
 * Shared single source of truth for index.php, login.php, and standalone public pages.
 */
(function (root) {
  'use strict';

  function applyStoredTheme() {
    try {
      var savedTheme = root.localStorage ? root.localStorage.getItem('civentral_theme') : null;
      if (savedTheme === 'dark') {
        root.document.documentElement.classList.add('dark');
      } else {
        root.document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      // Ignore storage access errors
    }
  }

  function syncPublicThemeUI() {
    var doc = root.document;
    var isDark = doc.documentElement.classList.contains('dark');
    var icon = doc.getElementById('themeToggleIcon');
    var navIcon = doc.getElementById('navThemeToggleIcon');

    if (icon) {
      if (navIcon) {
        icon.className = isDark
          ? 'fa-solid fa-sun text-xs text-amber-400 rotate-180'
          : 'fa-solid fa-moon text-xs text-slate-300 rotate-0';
      } else {
        icon.className = isDark
          ? 'fa-solid fa-sun text-sm text-amber-400 rotate-180'
          : 'fa-solid fa-moon text-sm text-slate-500 rotate-0';
      }
    }

    if (navIcon) {
      navIcon.className = isDark
        ? 'fa-solid fa-sun text-sm text-amber-400 rotate-180'
        : 'fa-solid fa-moon text-sm text-slate-600 rotate-0';
    }
  }

  function togglePublicTheme(e) {
    var doc = root.document;
    var applyTheme = function () {
      var isDark = doc.documentElement.classList.contains('dark');
      if (isDark) {
        doc.documentElement.classList.remove('dark');
        try { root.localStorage.setItem('civentral_theme', 'light'); } catch (err) {}
      } else {
        doc.documentElement.classList.add('dark');
        try { root.localStorage.setItem('civentral_theme', 'dark'); } catch (err) {}
      }
      syncPublicThemeUI();
      root.dispatchEvent(new Event('civentralThemeChanged'));
    };

    var reducedMotion = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!doc.startViewTransition || reducedMotion) {
      applyTheme();
      return;
    }

    var x = root.innerWidth / 2;
    var y = root.innerHeight / 2;
    if (e && typeof e.clientX === 'number' && (e.clientX !== 0 || e.clientY !== 0)) {
      x = e.clientX;
      y = e.clientY;
    } else {
      var candidates = [
        e && e.currentTarget,
        doc.getElementById('navThemeToggleBtn'),
        doc.getElementById('themeToggleBtn')
      ];
      for (var i = 0; i < candidates.length; i++) {
        var btn = candidates[i];
        if (btn && btn.getBoundingClientRect) {
          var rect = btn.getBoundingClientRect();
          if (rect.width > 0 || rect.height > 0) {
            x = rect.left + rect.width / 2;
            y = rect.top + rect.height / 2;
            break;
          }
        }
      }
    }

    var endRadius = Math.hypot(
      Math.max(x, root.innerWidth - x),
      Math.max(y, root.innerHeight - y)
    );

    doc.documentElement.classList.add('theme-transitioning');
    var transition = doc.startViewTransition(applyTheme);
    root.__civentralThemeTransition = transition;

    transition.ready.then(function () {
      doc.documentElement.animate(
        {
          clipPath: [
            'circle(0px at ' + x + 'px ' + y + 'px)',
            'circle(' + endRadius + 'px at ' + x + 'px ' + y + 'px)'
          ]
        },
        {
          duration: 500,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    }).catch(function () {});

    transition.finished.finally(function () {
      if (root.__civentralThemeTransition === transition) {
        doc.documentElement.classList.remove('theme-transitioning');
      }
    });
  }

  applyStoredTheme();

  root.syncPublicThemeUI = syncPublicThemeUI;
  root.togglePublicTheme = togglePublicTheme;

  root.addEventListener('storage', function (e) {
    if (e.key === 'civentral_theme') {
      applyStoredTheme();
      syncPublicThemeUI();
    }
  });

  if (root.document.readyState === 'loading') {
    root.document.addEventListener('DOMContentLoaded', syncPublicThemeUI);
  } else {
    syncPublicThemeUI();
  }

  if (typeof root.requestAnimationFrame === 'function') {
    root.requestAnimationFrame(function () {
      root.requestAnimationFrame(function () {
        root.document.documentElement.classList.add('theme-ready');
      });
    });
  } else {
    root.document.documentElement.classList.add('theme-ready');
  }
})(typeof window !== 'undefined' ? window : this);
