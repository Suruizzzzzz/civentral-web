// Permissions Bootstrap, Fixed-Portal Dropdowns & Viewport-Clamped Action Popovers

(function () {
  let activeTrigger = null;
  let showTimer = null;
  let hideTimer = null;
  let rafId = null;

  function ensurePmPopover() {
    let pop = document.getElementById('pmActionFloatingPopover');
    if (pop) return pop;

    pop = document.createElement('div');
    pop.id = 'pmActionFloatingPopover';
    pop.setAttribute('role', 'tooltip');
    pop.className = 'pm-guard-hidden fixed z-[100080] max-w-[260px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg px-3 py-2 rounded-none pointer-events-none hidden opacity-0 transition-opacity duration-150';
    pop.innerHTML = `
      <div id="pmPopoverTitle" class="text-[11px] font-semibold text-slate-900 dark:text-slate-100 leading-tight"></div>
      <div id="pmPopoverSubtitle" class="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug"></div>
    `;
    document.body.appendChild(pop);
    return pop;
  }

  function positionPmPopover(trigger, pop) {
    const rect = trigger.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const margin = 8;

    let top = rect.top - popRect.height - 8;
    if (top < margin) {
      top = Math.min(window.innerHeight - popRect.height - margin, rect.bottom + 8);
    }

    let left = rect.left + (rect.width / 2) - (popRect.width / 2);
    if (left + popRect.width > window.innerWidth - margin) {
      left = window.innerWidth - popRect.width - margin;
    }
    left = Math.max(margin, left);

    pop.style.top = `${Math.round(top)}px`;
    pop.style.left = `${Math.round(left)}px`;
  }

  window.hidePmActionPopover = function (immediate = false) {
    if (showTimer) {
      clearTimeout(showTimer);
      showTimer = null;
    }
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    activeTrigger = null;

    const pop = document.getElementById('pmActionFloatingPopover');
    if (!pop) return;

    if (immediate) {
      pop.classList.add('opacity-0', 'hidden');
      return;
    }

    pop.classList.add('opacity-0');
    hideTimer = setTimeout(() => {
      if (!activeTrigger) pop.classList.add('hidden');
    }, 120);
  };

  function showPmActionPopover(trigger) {
    if (!trigger) return;
    const pop = ensurePmPopover();
    const title = trigger.getAttribute('data-pm-popover-title') || '';
    const subtitle = trigger.getAttribute('data-pm-popover-subtitle') || '';

    const titleEl = document.getElementById('pmPopoverTitle');
    const subEl = document.getElementById('pmPopoverSubtitle');
    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = subtitle;

    activeTrigger = trigger;
    pop.classList.remove('hidden', 'opacity-0');

    rafId = requestAnimationFrame(() => {
      if (!activeTrigger) return;
      positionPmPopover(trigger, pop);
    });
  }

  function initPmActionPopovers() {
    document.addEventListener('pointerover', (e) => {
      const trigger = e.target.closest('.pm-popover-trigger');
      if (!trigger) return;
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
      if (showTimer) clearTimeout(showTimer);
      showTimer = setTimeout(() => showPmActionPopover(trigger), 90);
    });

    document.addEventListener('pointerout', (e) => {
      const trigger = e.target.closest('.pm-popover-trigger');
      if (!trigger) return;
      const related = e.relatedTarget;
      if (related && trigger.contains(related)) return;
      window.hidePmActionPopover(false);
    });

    document.addEventListener('focusin', (e) => {
      const trigger = e.target.closest('.pm-popover-trigger');
      if (trigger) showPmActionPopover(trigger);
    });

    document.addEventListener('focusout', (e) => {
      const trigger = e.target.closest('.pm-popover-trigger');
      if (trigger) window.hidePmActionPopover(true);
    });

    window.addEventListener('scroll', () => {
      window.hidePmActionPopover(true);
      if (typeof closeAllPmDropdowns === 'function') closeAllPmDropdowns();
    }, true);

    window.addEventListener('blur', () => window.hidePmActionPopover(true));
  }

  function initPermissionsModule() {
    if (typeof initPmLucideIcons === 'function') initPmLucideIcons(document);

    if (typeof enhancePmSelect === 'function') {
      enhancePmSelect('pmDepartmentFilter', { searchPlaceholder: 'Filter departments...' });
      enhancePmSelect('pmPageSizeSelect', { compact: true });
      enhancePmSelect('moduleGroupFilter', { searchPlaceholder: 'Filter domains...' });
      enhancePmSelect('moduleActionScopeFilter', { searchPlaceholder: 'Filter action scopes...' });
    }

    initPmActionPopovers();

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.pm-select-wrapper') && !e.target.closest('.pm-select-menu')) {
        if (typeof closeAllPmDropdowns === 'function') closeAllPmDropdowns();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        window.hidePmActionPopover(true);
        if (typeof closeAllPmDropdowns === 'function') closeAllPmDropdowns();
        const modal = document.getElementById('rolePermissionsModal');
        if (modal && modal.classList.contains('opacity-100') && typeof requestCloseRolePermissionsModal === 'function') {
          requestCloseRolePermissionsModal();
        }
      }
    });

    const modalOverlay = document.getElementById('rolePermissionsModal');
    if (modalOverlay) {
      modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay && typeof requestCloseRolePermissionsModal === 'function') {
          requestCloseRolePermissionsModal();
        }
      });
    }

    const moduleSearchInput = document.getElementById('moduleSearchInput');
    if (moduleSearchInput) {
      moduleSearchInput.addEventListener('input', () => {
        if (typeof renderModalModuleCards === 'function') renderModalModuleCards();
      });
    }

    if (typeof fetchPermissionsData === 'function') {
      fetchPermissionsData();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPermissionsModule);
  } else {
    initPermissionsModule();
  }
})();
