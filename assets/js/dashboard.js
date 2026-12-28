// CALENDAR/CLOCK FUNCTION
function updateClock() {
  const now = new Date();
  const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
  const clockEl = document.getElementById('headerClock');
  if (clockEl) {
    clockEl.innerText = now.toLocaleDateString('en-US', options);
  }
}
setInterval(updateClock, 1000);
updateClock();

// SIDEBAR STATE TRACKING & LOCALSTORAGE PERSISTENCE
var isCollapsed = (typeof window.isCollapsed !== 'undefined')
  ? window.isCollapsed
  : (function () {
      try {
        return localStorage.getItem('civentral_sidebar_collapsed') === 'true';
      } catch (e) {
        return false;
      }
    })();

var lastOpenDropdownIds = Array.isArray(window.lastOpenDropdownIds)
  ? window.lastOpenDropdownIds
  : [];

function getControllingButton(dropdownId) {
  return document.querySelector('#sidebar .dropdown-btn[aria-controls="' + dropdownId + '"]');
}

function setDropdownOpenState(dropdown, chevron, open) {
  if (!dropdown) return;
  const btn = getControllingButton(dropdown.id);
  if (open) {
    dropdown.classList.remove('hidden');
    requestAnimationFrame(function () {
      dropdown.classList.add('is-open');
    });
    if (chevron) chevron.classList.add('rotate-180');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  } else {
    dropdown.classList.remove('is-open');
    dropdown.classList.add('hidden');
    if (chevron) chevron.classList.remove('rotate-180');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
}

// INDEPENDENT DROPDOWN TOGGLE (never opens or alters sibling dropdown groups)
function toggleDropdown(id, chevronId) {
  const dropdown = document.getElementById(id);
  const chevron = document.getElementById(chevronId);
  if (!dropdown) return;

  const wasCollapsed = Boolean((typeof isCollapsed !== 'undefined' && isCollapsed) || window.isCollapsed);
  if (wasCollapsed) {
    // Expand sidebar first without opening sibling groups, then open only this dropdown
    applySidebarState(false, true, false);
    setDropdownOpenState(dropdown, chevron, true);
    lastOpenDropdownIds = [id];
    window.lastOpenDropdownIds = lastOpenDropdownIds;
    if (typeof window.initLucideIcons === 'function') {
      window.initLucideIcons(dropdown);
    }
    return;
  }

  const isCurrentlyHidden = dropdown.classList.contains('hidden');
  setDropdownOpenState(dropdown, chevron, isCurrentlyHidden);

  // Track open dropdown IDs independently for collapse/expand restoration
  const nextIds = lastOpenDropdownIds.filter(function (item) { return item !== id; });
  if (isCurrentlyHidden) {
    nextIds.push(id);
  }
  lastOpenDropdownIds = nextIds;
  window.lastOpenDropdownIds = nextIds;

  if (isCurrentlyHidden && typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(dropdown);
  }
}

// SIDEBAR COLLAPSE / EXPAND WITH PERSISTENCE
function applySidebarState(collapse, updateStorage = true, restoreOpenMenus = true) {
  const sidebar = document.getElementById('sidebar');
  const arrow = document.getElementById('toggleArrow');
  if (!sidebar) return;

  const sideLabels = sidebar.querySelectorAll('.sidebar-text:not([id$="Dropdown"]):not(.sidebar-submenu)');
  const dropdownButtons = sidebar.querySelectorAll('.dropdown-btn');
  const dropdownRights = sidebar.querySelectorAll('.dropdown-right');
  const collapseBtn = sidebar.querySelector('.sidebar-collapse-btn');

  isCollapsed = collapse;
  window.isCollapsed = collapse;

  if (collapse) {
    const currentlyOpen = sidebar.querySelectorAll('[id$="Dropdown"]:not(.hidden), .sidebar-submenu:not(.hidden)');
    const captured = Array.prototype.map.call(currentlyOpen, function (el) { return el.id; }).filter(Boolean);
    if (captured.length > 0 || lastOpenDropdownIds.length === 0) {
      lastOpenDropdownIds = captured;
      window.lastOpenDropdownIds = captured;
    }

    sidebar.classList.remove('w-72');
    sidebar.classList.add('w-20');

    if (arrow) {
      arrow.classList.add('rotate-180');
    }
    if (collapseBtn) {
      collapseBtn.title = 'Expand Menu Panel';
      collapseBtn.setAttribute('aria-label', 'Expand menu panel');
      collapseBtn.setAttribute('aria-expanded', 'false');
    }

    sideLabels.forEach(function (label) { label.classList.add('hidden'); });
    dropdownRights.forEach(function (right) { right.classList.add('hidden'); });
    dropdownButtons.forEach(function (btn) {
      btn.classList.remove('justify-between');
      btn.classList.add('justify-center');
      btn.setAttribute('aria-expanded', 'false');
    });

    sidebar.querySelectorAll('[id$="Dropdown"], .sidebar-submenu').forEach(function (menu) {
      menu.classList.remove('is-open');
      menu.classList.add('hidden');
    });
  } else {
    sidebar.classList.remove('w-20');
    sidebar.classList.add('w-72');

    if (arrow) {
      arrow.classList.remove('rotate-180');
    }
    if (collapseBtn) {
      collapseBtn.title = 'Collapse Menu Panel';
      collapseBtn.setAttribute('aria-label', 'Collapse menu panel');
      collapseBtn.setAttribute('aria-expanded', 'true');
    }

    sideLabels.forEach(function (label) { label.classList.remove('hidden'); });
    dropdownRights.forEach(function (right) { right.classList.remove('hidden'); });
    dropdownButtons.forEach(function (btn) {
      btn.classList.remove('justify-center');
      btn.classList.add('justify-between');
      btn.setAttribute('aria-expanded', 'false');
    });

    sidebar.querySelectorAll('[id$="Dropdown"], .sidebar-submenu').forEach(function (menu) {
      menu.classList.remove('is-open');
      menu.classList.add('hidden');
    });
    sidebar.querySelectorAll('.dropdown-chevron').forEach(function (chv) {
      chv.classList.remove('rotate-180');
    });

    if (restoreOpenMenus && lastOpenDropdownIds.length > 0) {
      lastOpenDropdownIds.forEach(function (openId) {
        const openMenu = document.getElementById(openId);
        const baseId = openId.replace(/Dropdown$/, '');
        const chev = document.getElementById(baseId + 'Chevron');
        setDropdownOpenState(openMenu, chev, true);
      });
    }
  }

  if (typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(sidebar);
  }

  if (updateStorage) {
    try {
      localStorage.setItem('civentral_sidebar_collapsed', collapse ? 'true' : 'false');
    } catch (e) {}
  }
}

function toggleSidebar() {
  const currentlyCollapsed = Boolean((typeof isCollapsed !== 'undefined' && isCollapsed) || window.isCollapsed);
  applySidebarState(!currentlyCollapsed, true, true);
}

document.addEventListener('DOMContentLoaded', function () {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;

  if (lastOpenDropdownIds.length === 0) {
    const activeMenus = sidebar.querySelectorAll('[id$="Dropdown"]:not(.hidden), .sidebar-submenu:not(.hidden)');
    lastOpenDropdownIds = Array.prototype.map.call(activeMenus, function (el) { return el.id; }).filter(Boolean);
    window.lastOpenDropdownIds = lastOpenDropdownIds;
  }

  if (isCollapsed) {
    applySidebarState(true, false, false);
  } else if (typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(sidebar);
  }
});
