/**
 * Early Sidebar State Restoration & Lucide Init
 * Loaded synchronously immediately after </aside> to prevent layout flash.
 */
(function () {
  if (typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(document.getElementById('sidebar'));
  }

  try {
    if (localStorage.getItem('civentral_sidebar_collapsed') === 'true') {
      var sidebar = document.getElementById('sidebar');
      if (sidebar) {
        var prevTransition = sidebar.style.transition;
        sidebar.style.transition = 'none';

        var openMenus = sidebar.querySelectorAll('[id$="Dropdown"]:not(.hidden), .sidebar-submenu:not(.hidden)');
        window.lastOpenDropdownIds = Array.prototype.map.call(openMenus, function (el) {
          return el.id;
        }).filter(Boolean);
        if (window.lastOpenDropdownIds.length > 0) {
          window.lastOpenDropdownId = window.lastOpenDropdownIds[0];
        }

        sidebar.classList.remove('w-72');
        sidebar.classList.add('w-20');

        var arrow = document.getElementById('toggleArrow');
        if (arrow) {
          arrow.classList.add('rotate-180');
        }

        var sideLabels = sidebar.querySelectorAll('.sidebar-text:not([id$="Dropdown"]):not(.sidebar-submenu)');
        sideLabels.forEach(function (label) {
          label.classList.add('hidden');
        });

        var dropdownRights = sidebar.querySelectorAll('.dropdown-right');
        dropdownRights.forEach(function (right) {
          right.classList.add('hidden');
        });

        var dropdownButtons = sidebar.querySelectorAll('.dropdown-btn');
        dropdownButtons.forEach(function (btn) {
          btn.classList.remove('justify-between');
          btn.classList.add('justify-center');
          btn.setAttribute('aria-expanded', 'false');
        });

        var submenus = sidebar.querySelectorAll('[id$="Dropdown"], .sidebar-submenu');
        submenus.forEach(function (menu) {
          menu.classList.remove('is-open');
          menu.classList.add('hidden');
        });

        var collapseBtn = sidebar.querySelector('.sidebar-collapse-btn');
        if (collapseBtn) {
          collapseBtn.title = 'Expand Menu Panel';
          collapseBtn.setAttribute('aria-label', 'Expand menu panel');
          collapseBtn.setAttribute('aria-expanded', 'false');
        }

        window.isCollapsed = true;

        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            if (sidebar) {
              sidebar.style.transition = prevTransition;
            }
          });
        });
      }
    }
  } catch (e) {
    // Ignore storage access errors
  }
})();
