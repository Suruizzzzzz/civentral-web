// Header Profile Dropdown (smooth open/close + Escape + outside-click + aria-expanded sync)
(function () {
  let closeTimer = null;

  function getEls() {
    return {
      menu: document.getElementById('profileDropdownMenu'),
      btn: document.getElementById('profileDropdownBtn')
    };
  }

  function isOpen(menu) {
    return !!(menu && !menu.classList.contains('hidden') && menu.classList.contains('is-open'));
  }

  function openProfileDropdown() {
    const { menu, btn } = getEls();
    if (!menu) return;

    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }

    menu.classList.remove('hidden', 'scale-95', 'opacity-0');
    // Force layout before adding is-open so the CSS transition always runs smoothly
    void menu.offsetWidth;
    requestAnimationFrame(() => {
      menu.classList.add('is-open');
      menu.classList.remove('scale-95', 'opacity-0');
    });

    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeProfileDropdown(restoreFocus = false) {
    const { menu, btn } = getEls();
    if (!menu || menu.classList.contains('hidden')) {
      if (btn) btn.setAttribute('aria-expanded', 'false');
      return;
    }

    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }

    menu.classList.remove('is-open', 'scale-100', 'opacity-100');
    if (btn) btn.setAttribute('aria-expanded', 'false');

    const finishClose = () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      menu.removeEventListener('transitionend', onTransitionEnd);
      if (!menu.classList.contains('is-open')) {
        menu.classList.add('hidden');
      }
    };

    const onTransitionEnd = (ev) => {
      if (ev.target === menu) finishClose();
    };

    menu.addEventListener('transitionend', onTransitionEnd);
    closeTimer = setTimeout(finishClose, 200);

    if (restoreFocus && btn) {
      btn.focus();
    }
  }

  function toggleProfileDropdown(event) {
    if (event) event.stopPropagation();
    const { menu } = getEls();
    if (!menu) return;

    if (isOpen(menu)) {
      closeProfileDropdown(false);
    } else {
      openProfileDropdown();
    }
  }

  // Close Dropdown on outside click
  document.addEventListener('click', function (event) {
    const { menu, btn } = getEls();
    if (!menu || menu.classList.contains('hidden')) return;
    if (!menu.contains(event.target) && (!btn || !btn.contains(event.target))) {
      closeProfileDropdown(false);
    }
  });

  // Close Dropdown on Escape key
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    const { menu, btn } = getEls();
    if (!menu || menu.classList.contains('hidden')) return;
    const focusInside = menu.contains(document.activeElement) || (btn && btn.contains(document.activeElement));
    closeProfileDropdown(focusInside);
  });

  window.openProfileDropdown = openProfileDropdown;
  window.closeProfileDropdown = closeProfileDropdown;
  window.toggleProfileDropdown = toggleProfileDropdown;
})();
