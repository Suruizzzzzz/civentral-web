// Header sidebar script: delegates to shared toggleDropdown when loaded, or provides identical independent toggle
if (typeof window.toggleDropdown !== 'function') {
  window.toggleDropdown = function toggleDropdown(id, chevronId) {
    const dropdown = document.getElementById(id);
    const chevron = document.getElementById(chevronId);
    if (!dropdown) return;

    const wasCollapsed = Boolean((typeof isCollapsed !== 'undefined' && isCollapsed) || window.isCollapsed);
    if (wasCollapsed && typeof window.applySidebarState === 'function') {
      window.applySidebarState(false, true, false);
    }

    const btn = document.querySelector('#sidebar .dropdown-btn[aria-controls="' + id + '"]');
    const openNow = wasCollapsed ? true : (dropdown.classList.contains('hidden') || dropdown.classList.contains('is-closing'));

    if (dropdown._civSubmenuTimer) {
      clearTimeout(dropdown._civSubmenuTimer);
      dropdown._civSubmenuTimer = null;
    }

    if (openNow) {
      dropdown.classList.remove('hidden', 'is-closing', 'is-open');
      dropdown.style.overflow = 'hidden';
      dropdown.style.maxHeight = '0px';
      const targetHeight = dropdown.scrollHeight;

      requestAnimationFrame(function () {
        dropdown.style.maxHeight = targetHeight + 'px';
        dropdown.classList.add('is-open');
      });

      if (chevron) chevron.classList.add('rotate-180');
      if (btn) btn.setAttribute('aria-expanded', 'true');

      dropdown._civSubmenuTimer = setTimeout(function () {
        if (!dropdown.classList.contains('hidden') && dropdown.classList.contains('is-open')) {
          dropdown.style.maxHeight = '';
          dropdown.style.overflow = '';
        }
        dropdown._civSubmenuTimer = null;
      }, 220);
    } else {
      const currentHeight = dropdown.scrollHeight;
      dropdown.classList.add('is-closing');
      dropdown.style.overflow = 'hidden';
      dropdown.style.maxHeight = currentHeight + 'px';

      if (chevron) chevron.classList.remove('rotate-180');
      if (btn) btn.setAttribute('aria-expanded', 'false');

      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          dropdown.style.maxHeight = '0px';
          dropdown.classList.remove('is-open');
        });
      });

      dropdown._civSubmenuTimer = setTimeout(function () {
        if (dropdown.classList.contains('is-closing')) {
          dropdown.classList.add('hidden');
          dropdown.classList.remove('is-closing');
          dropdown.style.maxHeight = '';
          dropdown.style.overflow = '';
        }
        dropdown._civSubmenuTimer = null;
      }, 220);
    }

    if (openNow && typeof window.initLucideIcons === 'function') {
      window.initLucideIcons(dropdown);
    }
  };
}
