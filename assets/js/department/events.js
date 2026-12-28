// Setup Department Events, Floating Popovers & Global Listeners
(function () {
  let activeTrigger = null;
  let showTimer = null;
  let hideTimer = null;
  let rafId = null;

  function ensureDeptPopover() {
    let pop = document.getElementById('dmActionFloatingPopover');
    if (pop) return pop;

    pop = document.createElement('div');
    pop.id = 'dmActionFloatingPopover';
    pop.setAttribute('role', 'tooltip');
    pop.className = 'fixed z-[100080] pointer-events-none hidden opacity-0 translate-y-1 transition-all duration-150 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-none shadow-lg px-2.5 py-1.5 min-w-[140px] max-w-[230px]';
    pop.innerHTML = `
      <div id="dmPopoverTitle" class="text-[11px] font-semibold text-slate-900 dark:text-slate-100 leading-tight"></div>
      <div id="dmPopoverSub" class="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 leading-tight"></div>
    `;
    document.body.appendChild(pop);
    return pop;
  }

  function positionDeptPopover(trigger, pop) {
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

  function hideDepartmentPopover() {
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
    const pop = document.getElementById('dmActionFloatingPopover');
    if (pop) {
      pop.classList.remove('opacity-100', 'translate-y-0');
      pop.classList.add('opacity-0', 'translate-y-1', 'hidden');
    }
  }

  window.hideDepartmentPopover = hideDepartmentPopover;

  function showDepartmentPopover(trigger) {
    if (!trigger) return;
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    activeTrigger = trigger;

    const pop = ensureDeptPopover();
    const title = trigger.getAttribute('data-popover-title') || '';
    const sub = trigger.getAttribute('data-popover-sub') || '';
    const titleEl = pop.querySelector('#dmPopoverTitle');
    const subEl = pop.querySelector('#dmPopoverSub');
    if (titleEl) titleEl.textContent = title;
    if (subEl) {
      subEl.textContent = sub;
      subEl.classList.toggle('hidden', !sub);
    }

    pop.classList.remove('hidden');
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (activeTrigger !== trigger) return;
      positionDeptPopover(trigger, pop);
      pop.classList.remove('opacity-0', 'translate-y-1');
      pop.classList.add('opacity-100', 'translate-y-0');
    });
  }

  function initDepartmentUI() {
    if (!document.getElementById('deptsTableBody')) return;
    if (window.__departmentEventsInitialized) return;
    window.__departmentEventsInitialized = true;

    if (typeof window.enhanceDeptSelect === 'function') {
      window.enhanceDeptSelect('deptStatusFilter');
      window.enhanceDeptSelect('deptAdmin');
    }

    if (typeof window.initDeptLucideIcons === 'function') {
      window.initDeptLucideIcons();
    }

    const searchEl = document.getElementById('deptSearchInput');
    if (searchEl && typeof window.filterDepts === 'function') {
      searchEl.addEventListener('input', () => window.filterDepts(true));
    }

    document.querySelectorAll('#deptModal, #viewDeptModal').forEach((modal) => {
      modal.addEventListener('mousedown', (e) => {
        if (e.target === modal && typeof window.dmCloseModal === 'function') {
          window.dmCloseModal(modal.id);
        }
      });
    });

    document.addEventListener('pointerover', (e) => {
      const trigger = e.target.closest('.dm-action-popover-trigger');
      if (!trigger) return;
      if (activeTrigger === trigger) return;
      if (showTimer) clearTimeout(showTimer);
      showTimer = setTimeout(() => {
        showTimer = null;
        showDepartmentPopover(trigger);
      }, 120);
    });

    document.addEventListener('pointerout', (e) => {
      const trigger = e.target.closest('.dm-action-popover-trigger');
      if (!trigger) return;
      if (trigger.contains(e.relatedTarget)) return;
      if (showTimer) {
        clearTimeout(showTimer);
        showTimer = null;
      }
      hideTimer = setTimeout(hideDepartmentPopover, 80);
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('.dm-action-popover-trigger')) {
        hideDepartmentPopover();
      }
      if (!e.target.closest('.dm-select-wrapper') && !e.target.closest('.dm-select-menu')) {
        if (typeof window.closeAllDeptDropdowns === 'function') window.closeAllDeptDropdowns();
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        hideDepartmentPopover();
        if (typeof window.closeAllDeptDropdowns === 'function') window.closeAllDeptDropdowns();
        if (typeof window.dmCloseModal === 'function') {
          window.dmCloseModal('deptModal');
          window.dmCloseModal('viewDeptModal');
        }
      }
    });

    window.addEventListener('scroll', hideDepartmentPopover, true);
    window.addEventListener('blur', hideDepartmentPopover);

    if (typeof fetchDepartments === 'function') {
      fetchDepartments();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDepartmentUI);
  } else {
    initDepartmentUI();
  }
})();
