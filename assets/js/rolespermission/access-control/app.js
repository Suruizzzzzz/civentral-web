// Access Control Bootstrap & Popovers
(function () {
  let activeTrigger = null;
  let showTimer = null;
  let hideTimer = null;
  let rafId = null;

  function ensureAcPopover() {
    let pop = document.getElementById('acActionFloatingPopover');
    if (pop) return pop;

    pop = document.createElement('div');
    pop.id = 'acActionFloatingPopover';
    pop.setAttribute('role', 'tooltip');
    pop.className = 'fixed z-[100080] pointer-events-none hidden opacity-0 translate-y-1 transition-all duration-150 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-none shadow-lg px-2.5 py-1.5 min-w-[140px] max-w-[230px]';
    pop.innerHTML = `
      <div id="acPopoverTitle" class="text-[11px] font-semibold text-slate-900 dark:text-slate-100 leading-tight"></div>
      <div id="acPopoverSub" class="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 leading-tight"></div>
    `;
    document.body.appendChild(pop);
    return pop;
  }

  function positionAcPopover(trigger, pop) {
    const rect = trigger.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const margin = 8;

    let top = rect.top - popRect.height - 8;
    if (top < margin) {
      top = rect.bottom + 8;
    }

    let left = rect.left + (rect.width / 2) - (popRect.width / 2);
    if (left + popRect.width > window.innerWidth - margin) {
      left = window.innerWidth - popRect.width - margin;
    }
    left = Math.max(margin, left);

    pop.style.top = `${Math.round(top)}px`;
    pop.style.left = `${Math.round(left)}px`;
  }

  function hideAcPopover() {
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
    const pop = document.getElementById('acActionFloatingPopover');
    if (pop) {
      pop.classList.remove('opacity-100', 'translate-y-0');
      pop.classList.add('opacity-0', 'translate-y-1', 'hidden');
    }
  }

  function showAcPopover(trigger) {
    if (!trigger) return;
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    activeTrigger = trigger;

    const pop = ensureAcPopover();
    const title = trigger.getAttribute('data-popover-title') || '';
    const sub = trigger.getAttribute('data-popover-sub') || '';
    const titleEl = pop.querySelector('#acPopoverTitle');
    const subEl = pop.querySelector('#acPopoverSub');
    if (titleEl) titleEl.textContent = title;
    if (subEl) {
      subEl.textContent = sub;
      subEl.classList.toggle('hidden', !sub);
    }

    pop.classList.remove('hidden');
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (activeTrigger !== trigger) return;
      positionAcPopover(trigger, pop);
      pop.classList.remove('opacity-0', 'translate-y-1');
      pop.classList.add('opacity-100', 'translate-y-0');
    });
  }

  window.hideAcPopover = hideAcPopover;

  function initAcPopovers() {
    if (window.__acPopoversInitialized) return;
    window.__acPopoversInitialized = true;

    document.addEventListener('pointerover', (e) => {
      const trigger = e.target.closest('.ac-popover-trigger');
      if (!trigger) return;
      if (activeTrigger === trigger) return;
      if (showTimer) clearTimeout(showTimer);
      showTimer = setTimeout(() => {
        showTimer = null;
        showAcPopover(trigger);
      }, 120);
    });

    document.addEventListener('pointerout', (e) => {
      const trigger = e.target.closest('.ac-popover-trigger');
      if (!trigger) return;
      if (trigger.contains(e.relatedTarget)) return;
      if (showTimer) {
        clearTimeout(showTimer);
        showTimer = null;
      }
      hideTimer = setTimeout(hideAcPopover, 80);
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('.ac-popover-trigger')) {
        hideAcPopover();
      }
      if (!e.target.closest('.ac-select-wrapper') && !e.target.closest('.ac-select-menu')) {
        if (typeof window.closeAllAcDropdowns === 'function') window.closeAllAcDropdowns();
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        hideAcPopover();
        if (typeof window.closeAllAcDropdowns === 'function') window.closeAllAcDropdowns();
        if (typeof window.closeBoundaryModal === 'function') window.closeBoundaryModal();
      }
    });

    window.addEventListener('scroll', hideAcPopover, true);
    window.addEventListener('blur', hideAcPopover);
  }

  function initAccessControlModule() {
    if (window.__acModuleInitialized) return;
    window.__acModuleInitialized = true;

    if (typeof window.enhanceAcSelect === 'function') {
      window.enhanceAcSelect('acScopeFilter');
      window.enhanceAcSelect('acPageSizeSelect', { compact: true });
    }

    initAcPopovers();
    if (typeof window.initAcLucideIcons === 'function') {
      window.initAcLucideIcons();
    }

    const modalEl = document.getElementById('boundaryMappingModal');
    if (modalEl) {
      modalEl.addEventListener('mousedown', (e) => {
        if (e.target === modalEl && typeof window.closeBoundaryModal === 'function') {
          window.closeBoundaryModal();
        }
      });
    }

    if (typeof fetchAccessControlData === 'function') {
      fetchAccessControlData();
    }
  }

  if (window.__acDirectScriptsLoaded) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAccessControlModule);
    } else {
      initAccessControlModule();
    }
  } else if (typeof window.loadCiventralScript === 'function') {
    window.loadCiventralScript('assets/js/rolespermission/shared/toast.js');
    window.loadCiventralScript('assets/js/rolespermission/access-control/api.js');
    window.loadCiventralScript('assets/js/rolespermission/access-control/ui.js');
    window.loadCiventralScript('assets/js/rolespermission/access-control/events.js', () => {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAccessControlModule);
      } else {
        initAccessControlModule();
      }
    });
  }
})();
