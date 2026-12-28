// Sync Theme Toggle Icon
function syncThemeToggleIcon() {
  const icon = document.getElementById('themeToggleIcon');
  if (!icon) return;
  if (document.documentElement.classList.contains('dark')) {
    icon.className = 'fa-solid fa-sun text-lg text-amber-400';
  } else {
    icon.className = 'fa-solid fa-moon text-lg text-slate-500 hover:text-brand-dark';
  }
}

function runThemeViewTransition(applyTheme, e, fallbackEl) {
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reducedMotion) {
    applyTheme();
    return Promise.resolve();
  }

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  if (e && typeof e.clientX === 'number' && (e.clientX !== 0 || e.clientY !== 0)) {
    x = e.clientX;
    y = e.clientY;
  } else {
    const el = (e && e.currentTarget) || fallbackEl || document.getElementById('themeToggleBtn');
    if (el && el.getBoundingClientRect) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 || rect.height > 0) {
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }
    }
  }

  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  document.documentElement.classList.add('theme-transitioning');
  const transition = document.startViewTransition(applyTheme);
  window.__civentralThemeTransition = transition;

  transition.ready.then(function () {
    document.documentElement.animate(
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

  return transition.finished.finally(function () {
    if (window.__civentralThemeTransition === transition) {
      document.documentElement.classList.remove('theme-transitioning');
    }
  });
}

window.runThemeViewTransition = runThemeViewTransition;

// Toggle Light / Dark Mode
function toggleAppTheme(e) {
  runThemeViewTransition(function () {
    if (document.documentElement.classList.contains('dark')) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('civentral_theme', 'light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('civentral_theme', 'dark');
    }
    syncThemeToggleIcon();
    if (typeof syncThemeCardsUI === 'function') {
      syncThemeCardsUI();
    }
    window.dispatchEvent(new Event('civentralThemeChanged'));
  }, e, document.getElementById('themeToggleBtn'));
}

window.addEventListener('storage', function (e) {
  if (e.key === 'civentral_theme') {
    if (e.newValue === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    syncThemeToggleIcon();
    if (typeof syncThemeCardsUI === 'function') {
      syncThemeCardsUI();
    }
  }
});
