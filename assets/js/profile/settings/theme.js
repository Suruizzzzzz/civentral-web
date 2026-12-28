// Settings Theme
// Responsible for handling user preferences for light/dark mode within settings

function selectSystemTheme(theme, e) {
  const isCurrentlyDark = document.documentElement.classList.contains('dark');
  const wantsDark = theme === 'dark';

  const applySelection = function () {
    if (wantsDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('civentral_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('civentral_theme', 'light');
    }

    syncThemeCardsUI();
    if (typeof syncThemeToggleIcon === 'function') {
      syncThemeToggleIcon();
    }
    window.dispatchEvent(new Event('civentralThemeChanged'));
  };

  const notifyThemeApplied = function () {
    if (typeof showToast === 'function') {
      showToast(
        wantsDark ? 'Dark mode enabled.' : 'Light mode enabled.',
        'success',
        'Preferences Updated'
      );
    }
  };

  if (isCurrentlyDark !== wantsDark && typeof window.runThemeViewTransition === 'function') {
    const fallbackCard = wantsDark ? document.getElementById('themeCardDark') : document.getElementById('themeCardLight');
    Promise.resolve(window.runThemeViewTransition(applySelection, e, fallbackCard)).then(notifyThemeApplied);
  } else {
    applySelection();
    notifyThemeApplied();
  }
}

function bindThemeCardKeyboard() {
  ['light', 'dark'].forEach(function (mode) {
    const card = document.getElementById(mode === 'dark' ? 'themeCardDark' : 'themeCardLight');
    if (!card || card.dataset.keyBound === '1') return;
    card.dataset.keyBound = '1';
    card.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectSystemTheme(mode, event);
      }
    });
  });
}

function syncThemeCardsUI() {
  const cardLight = document.getElementById('themeCardLight');
  const cardDark = document.getElementById('themeCardDark');
  const badgeLight = document.getElementById('themeBadgeLight');
  const badgeDark = document.getElementById('themeBadgeDark');

  if (!cardLight || !cardDark) return;

  const isDark = document.documentElement.classList.contains('dark');

  if (isDark) {
    cardLight.className = 'settings-popover-trigger border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 rounded-none p-4 flex items-start gap-3.5 cursor-pointer transition-all duration-200 select-none hover:border-slate-300 dark:hover:border-slate-700';
    if (badgeLight) badgeLight.classList.add('hidden');

    cardDark.className = 'settings-popover-trigger border-2 border-[#1E3A8A] dark:border-[#93C5FD] bg-slate-800/70 text-white rounded-none p-4 flex items-start gap-3.5 cursor-pointer transition-all duration-200 select-none shadow-sm';
    if (badgeDark) {
      badgeDark.classList.remove('hidden');
      badgeDark.className = 'text-[9px] font-black text-white bg-[#1E3A8A] px-2 py-0.5 rounded-none uppercase border border-[#1E40AF] transition-all duration-200';
    }
  } else {
    cardLight.className = 'settings-popover-trigger border-2 border-[#1E3A8A] bg-[#EFF6FF]/40 rounded-none p-4 flex items-start gap-3.5 cursor-pointer transition-all duration-200 select-none shadow-xs';
    if (badgeLight) {
      badgeLight.classList.remove('hidden');
      badgeLight.className = 'text-[9px] font-black text-white bg-[#1E3A8A] px-2 py-0.5 rounded-none uppercase border border-[#1E40AF] transition-all duration-200';
    }

    cardDark.className = 'settings-popover-trigger border border-slate-200/90 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 rounded-none p-4 flex items-start gap-3.5 cursor-pointer transition-all duration-200 select-none hover:bg-slate-100 hover:border-slate-300';
    if (badgeDark) badgeDark.classList.add('hidden');
  }
}

window.bindThemeCardKeyboard = bindThemeCardKeyboard;
