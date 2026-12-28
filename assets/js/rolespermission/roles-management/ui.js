// ROLES MANAGEMENT UI

// PAGINATION STATE
let currentRolePage = 1;
const rolePageSize = 10;
let activeFilteredRoles = [];

window.currentRolePage = currentRolePage;

window.resetRolePage = function() {
  currentRolePage = 1;
  window.currentRolePage = 1;
};

window.changeRolePage = function(targetPage) {
  currentRolePage = targetPage;
  window.currentRolePage = targetPage;
  renderRoles(activeFilteredRoles);
};

function normalizeRoleLabel(label) {
  return String(label ?? '')
    .replace(/\bEuducation\b/gi, 'Education')
    .replace(/\bEudcation\b/gi, 'Education')
    .replace(/\bSchoolarship\b/gi, 'Scholarship')
    .replace(/\bAdminmistrator\b/gi, 'Administrator')
    .replace(/\bAdiministrator\b/gi, 'Administrator')
    .trim();
}
window.normalizeRoleLabel = normalizeRoleLabel;

function escapeRmHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// FLOATING POPOVERS FOR ROLE CONTROLS & HEADER ACTIONS
function initRolesManagementPopovers() {
  if (window.__rmActionPopoversBound) return;
  window.__rmActionPopoversBound = true;

  const toneMap = {
    navy: {
      box: 'bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-sky-950/60 dark:text-[#93C5FD] border-[#1E3A8A]/25 dark:border-sky-800',
      icon: 'square-pen'
    },
    emerald: {
      box: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      icon: 'check-circle-2'
    },
    amber: {
      box: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      icon: 'lock'
    },
    rose: {
      box: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      icon: 'archive'
    }
  };

  let popoverEl = document.getElementById('rmActionFloatingPopover');
  if (!popoverEl) {
    popoverEl = document.createElement('div');
    popoverEl.id = 'rmActionFloatingPopover';
    popoverEl.setAttribute('role', 'tooltip');
    popoverEl.className = 'fixed top-0 left-0 z-[100080] pointer-events-none hidden opacity-0 translate-y-1 transition-[opacity,transform] duration-[140ms] ease-out';
    popoverEl.innerHTML = `
      <div class="relative rounded-none border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg px-3 py-2 flex items-center gap-2.5 max-w-[min(360px,calc(100vw-24px))]">
        <div id="rmActionPopoverIconBox" class="w-7 h-7 rounded-none border flex items-center justify-center shrink-0">
          <span id="rmActionPopoverIconSlot" class="inline-flex items-center justify-center"></span>
        </div>
        <div class="min-w-0 text-left">
          <div id="rmActionPopoverTitle" class="text-xs font-bold text-slate-900 dark:text-white leading-snug break-words">Action</div>
          <div id="rmActionPopoverSubtitle" class="text-[11px] font-medium font-mono text-slate-500 dark:text-slate-400 leading-tight mt-0.5 hidden break-words"></div>
        </div>
        <span id="rmActionPopoverArrow" class="absolute w-2 h-2 rotate-45 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"></span>
      </div>
    `;
    document.body.appendChild(popoverEl);
  }

  const TRIGGER_SELECTOR = '.rm-action-popover-trigger';
  let showTimer = null;
  let hideTimer = null;
  let activeTrigger = null;

  const positionPopover = (trigger) => {
    if (!trigger || !popoverEl) return;
    const btnRect = trigger.getBoundingClientRect();
    if (!btnRect.width && !btnRect.height) return;

    const toneKey = (trigger.getAttribute('data-popover-tone') || 'navy').toLowerCase();
    const tone = toneMap[toneKey] || toneMap.navy;
    const titleText = trigger.getAttribute('data-popover-title') || trigger.getAttribute('aria-label') || 'Action';
    const subtitleText = (trigger.getAttribute('data-popover-subtitle') || '').trim();
    const iconName = trigger.getAttribute('data-popover-icon') || tone.icon;

    const iconBox = document.getElementById('rmActionPopoverIconBox');
    const iconSlot = document.getElementById('rmActionPopoverIconSlot');
    const titleEl = document.getElementById('rmActionPopoverTitle');
    const subEl = document.getElementById('rmActionPopoverSubtitle');
    const arrowEl = document.getElementById('rmActionPopoverArrow');

    if (iconBox) iconBox.className = `w-7 h-7 rounded-none border flex items-center justify-center shrink-0 ${tone.box}`;
    if (iconSlot) {
      iconSlot.innerHTML = `<i data-lucide="${escapeRmHtml(iconName)}" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 inline-block" aria-hidden="true"></i>`;
      if (window.initLucideIcons) window.initLucideIcons(iconSlot);
      else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [iconSlot] });
    }
    if (titleEl) titleEl.textContent = titleText;
    if (subEl) {
      if (subtitleText !== '') {
        subEl.textContent = subtitleText;
        subEl.classList.remove('hidden');
      } else {
        subEl.textContent = '';
        subEl.classList.add('hidden');
      }
    }

    popoverEl.classList.remove('hidden');
    const popRect = popoverEl.getBoundingClientRect();
    const gap = 8;
    const vw = window.innerWidth;
    const btnCenterX = btnRect.left + btnRect.width / 2;

    let left = btnRect.right - popRect.width;
    left = Math.min(vw - popRect.width - 12, Math.max(12, left));

    let placedBelow = false;
    let top = btnRect.top - popRect.height - gap;
    if (top < 12) {
      top = btnRect.bottom + gap;
      placedBelow = true;
    }

    popoverEl.style.left = `${Math.round(left)}px`;
    popoverEl.style.top = `${Math.round(top)}px`;

    if (arrowEl) {
      const arrowLeft = Math.min(popRect.width - 14, Math.max(10, btnCenterX - left - 4));
      arrowEl.style.left = `${Math.round(arrowLeft)}px`;
      if (placedBelow) {
        arrowEl.style.top = '-5px';
        arrowEl.style.bottom = '';
        arrowEl.className = 'absolute w-2 h-2 rotate-45 bg-white dark:bg-slate-900 border-l border-t border-slate-200 dark:border-slate-700';
      } else {
        arrowEl.style.bottom = '-5px';
        arrowEl.style.top = '';
        arrowEl.className = 'absolute w-2 h-2 rotate-45 bg-white dark:bg-slate-900 border-r border-b border-slate-200 dark:border-slate-700';
      }
    }
  };

  const showFor = (trigger, immediate = false) => {
    clearTimeout(hideTimer);
    clearTimeout(showTimer);
    activeTrigger = trigger;
    const reveal = () => {
      if (!activeTrigger || !document.body.contains(activeTrigger)) return;
      positionPopover(activeTrigger);
      requestAnimationFrame(() => {
        popoverEl.classList.remove('opacity-0', 'translate-y-1');
        popoverEl.classList.add('opacity-100', 'translate-y-0');
      });
    };
    if (immediate) reveal();
    else showTimer = setTimeout(reveal, 75);
  };

  const hideNow = (immediate = false) => {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    const collapse = () => {
      activeTrigger = null;
      popoverEl.classList.remove('opacity-100', 'translate-y-0');
      popoverEl.classList.add('opacity-0', 'translate-y-1');
      setTimeout(() => {
        if (!activeTrigger) popoverEl.classList.add('hidden');
      }, 145);
    };
    if (immediate) {
      activeTrigger = null;
      popoverEl.classList.remove('opacity-100', 'translate-y-0');
      popoverEl.classList.add('opacity-0', 'translate-y-1', 'hidden');
    } else {
      hideTimer = setTimeout(collapse, 60);
    }
  };

  document.addEventListener('mouseover', (e) => {
    const btn = e.target.closest?.(TRIGGER_SELECTOR);
    if (!btn) return;
    if (btn === activeTrigger && !popoverEl.classList.contains('hidden')) {
      clearTimeout(hideTimer);
      return;
    }
    showFor(btn, false);
  });

  document.addEventListener('mouseout', (e) => {
    const btn = e.target.closest?.(TRIGGER_SELECTOR);
    if (!btn) return;
    if (e.relatedTarget && btn.contains(e.relatedTarget)) return;
    hideNow(false);
  });

  document.addEventListener('focusin', (e) => {
    const btn = e.target.closest?.(TRIGGER_SELECTOR);
    if (!btn) return;
    let isFocusVisible = false;
    try { isFocusVisible = btn.matches(':focus-visible'); } catch (_) { isFocusVisible = true; }
    if (isFocusVisible) showFor(btn, true);
  });

  document.addEventListener('focusout', (e) => {
    const btn = e.target.closest?.(TRIGGER_SELECTOR);
    if (!btn) return;
    hideNow(false);
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest?.(TRIGGER_SELECTOR) || !popoverEl.classList.contains('hidden')) {
      hideNow(true);
    }
  }, true);

  window.addEventListener('scroll', () => {
    if (!popoverEl.classList.contains('hidden')) hideNow(true);
  }, true);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !popoverEl.classList.contains('hidden')) {
      hideNow(true);
    }
  });

  window.hideRolesManagementPopover = () => hideNow(true);
}
window.initRolesManagementPopovers = initRolesManagementPopovers;

// SMOOTH CUSTOM DROPDOWN ENHANCER (VIEWPORT-CLAMPED PORTAL)
const rmDropdownRegistry = new Map();
let rmDropdownGlobalsBound = false;

function closeAllRolesDropdowns(exceptId = null) {
  rmDropdownRegistry.forEach((ctrl, key) => {
    if (key !== exceptId) ctrl.close();
  });
}
window.closeAllRolesDropdowns = closeAllRolesDropdowns;

function enhanceRolesSelect(selectId) {
  const selectEl = typeof selectId === 'string' ? document.getElementById(selectId) : selectId;
  if (!selectEl) return null;
  const key = selectEl.id || selectEl;
  if (rmDropdownRegistry.has(key)) {
    const existing = rmDropdownRegistry.get(key);
    existing.sync();
    return existing;
  }

  if (!rmDropdownGlobalsBound) {
    rmDropdownGlobalsBound = true;
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.rm-select-wrapper') && !e.target.closest('.rm-select-menu')) {
        closeAllRolesDropdowns();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        let hadOpen = false;
        rmDropdownRegistry.forEach((ctrl) => {
          if (ctrl.isOpen()) {
            hadOpen = true;
            const restoreTrigger = ctrl.menu.contains(document.activeElement);
            ctrl.close();
            if (restoreTrigger) ctrl.trigger.focus();
          }
        });
        if (hadOpen) e.stopPropagation();
      }
    });
    window.addEventListener('scroll', (e) => {
      if (e.target && e.target.nodeType === 1 && (e.target.closest('.rm-select-menu') || e.target.classList.contains('rm-select-menu'))) {
        return;
      }
      closeAllRolesDropdowns();
    }, true);
    window.addEventListener('resize', () => {
      closeAllRolesDropdowns();
    });
  }

  const isModalSelect = Boolean(selectEl.closest('#roleModal')) || selectEl.dataset.rmVariant === 'modal';
  const wrapper = document.createElement('div');
  wrapper.className = [
    'rm-select-wrapper',
    selectEl.classList.contains('w-full') ? 'w-full' : '',
    isModalSelect ? 'rm-select-modal' : ''
  ].filter(Boolean).join(' ');

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'rm-select-trigger rounded-none font-semibold';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  if (selectEl.getAttribute('aria-label')) {
    trigger.setAttribute('aria-label', selectEl.getAttribute('aria-label'));
  }
  const fieldContainer = selectEl.parentElement;
  const fieldLabel = fieldContainer ? fieldContainer.querySelector('label') : null;
  if (fieldLabel && !trigger.getAttribute('aria-label')) {
    if (!fieldLabel.id && selectEl.id) fieldLabel.id = `${selectEl.id}Label`;
    if (fieldLabel.id) trigger.setAttribute('aria-labelledby', fieldLabel.id);
  }
  trigger.innerHTML = `
    <span class="rm-select-label min-w-0 flex-1 truncate text-left"></span>
    <i data-lucide="chevron-down" stroke-width="1.75" class="rm-select-chevron w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true"></i>
  `;

  const menu = document.createElement('div');
  menu.className = 'rm-select-menu rounded-none hidden';
  menu.setAttribute('role', 'listbox');
  if (selectEl.id) menu.dataset.rmFor = selectEl.id;

  const searchWrap = document.createElement('div');
  searchWrap.className = 'rm-select-search-wrap hidden';
  searchWrap.innerHTML = `
    <i data-lucide="search" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true"></i>
    <input type="text" class="rm-select-search-input" placeholder="Filter options..." aria-label="Filter options" autocomplete="off">
  `;
  const searchInput = searchWrap.querySelector('.rm-select-search-input');

  const optionsListEl = document.createElement('div');
  optionsListEl.className = 'rm-select-options custom-scrollbar';

  const emptyEl = document.createElement('div');
  emptyEl.className = 'rm-select-empty hidden';
  emptyEl.textContent = 'No matching options found.';

  menu.appendChild(searchWrap);
  menu.appendChild(optionsListEl);

  selectEl.parentNode.insertBefore(wrapper, selectEl);
  wrapper.appendChild(selectEl);
  wrapper.appendChild(trigger);
  document.body.appendChild(menu);

  selectEl.classList.add('rm-select-native-hidden');
  selectEl.tabIndex = -1;
  selectEl.setAttribute('aria-hidden', 'true');

  let closeTimer = null;

  function applyFilter(queryText = '') {
    const q = String(queryText || '').trim().toLowerCase();
    const optionBtns = Array.from(optionsListEl.querySelectorAll('.rm-select-option'));
    let visibleCount = 0;
    optionBtns.forEach((btn) => {
      const text = (btn.dataset.searchText || btn.textContent || '').toLowerCase();
      const matched = !q || text.includes(q);
      btn.classList.toggle('hidden', !matched);
      if (matched) visibleCount += 1;
    });
    emptyEl.classList.toggle('hidden', visibleCount > 0 || optionBtns.length === 0);
  }

  function sync() {
    const labelEl = trigger.querySelector('.rm-select-label');
    const selectedOpt = selectEl.options[selectEl.selectedIndex] || selectEl.options[0];
    const selectedText = selectedOpt ? selectedOpt.textContent : '';
    if (labelEl) labelEl.textContent = selectedText;
    trigger.title = selectedText;

    const isDisabled = !!selectEl.disabled;
    trigger.disabled = isDisabled;
    wrapper.classList.toggle('is-disabled', isDisabled);
    if (isDisabled) close();

    const useSearch = selectEl.options.length > 6;
    searchWrap.classList.toggle('hidden', !useSearch);
    if (searchInput) searchInput.value = '';

    optionsListEl.innerHTML = '';
    Array.from(selectEl.options).forEach((opt) => {
      const isSelected = opt.value === selectEl.value;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `rm-select-option${isSelected ? ' is-selected' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.dataset.value = opt.value;
      btn.dataset.searchText = opt.textContent;
      btn.title = opt.textContent;
      btn.innerHTML = `
        <span class="min-w-0 text-left leading-snug">${escapeRmHtml(opt.textContent)}</span>
        ${isSelected ? '<i data-lucide="check" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true"></i>' : '<span class="w-3.5 shrink-0"></span>'}
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (selectEl.disabled) return;
        if (selectEl.value !== opt.value) {
          selectEl.value = opt.value;
          selectEl.dispatchEvent(new Event('change', { bubbles: true }));
        }
        sync();
        close();
        trigger.focus();
      });
      optionsListEl.appendChild(btn);
    });
    optionsListEl.appendChild(emptyEl);
    applyFilter('');

    if (window.initLucideIcons) {
      window.initLucideIcons(trigger);
      window.initLucideIcons(menu);
    } else if (window.lucide?.createIcons) {
      window.lucide.createIcons({ nodes: [trigger, menu] });
    }
  }

  function positionMenu() {
    const triggerRect = trigger.getBoundingClientRect();
    if (!triggerRect.width && !triggerRect.height) return false;

    const margin = 12;
    const gap = 4;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxAllowedWidth = Math.max(160, vw - margin * 2);
    const minW = Math.min(Math.round(triggerRect.width), maxAllowedWidth);
    const capW = isModalSelect
      ? Math.min(Math.max(Math.round(triggerRect.width), 320), maxAllowedWidth)
      : Math.min(300, maxAllowedWidth);

    menu.style.visibility = 'hidden';
    menu.style.width = '';
    menu.style.minWidth = `${minW}px`;
    menu.style.maxWidth = `${capW}px`;
    menu.style.maxHeight = '240px';
    menu.style.top = '0px';
    menu.style.bottom = 'auto';
    menu.classList.remove('hidden', 'is-closing', 'is-flip-up');

    const measuredWidth = Math.min(Math.max(Math.ceil(menu.getBoundingClientRect().width), minW), capW);
    menu.style.width = `${measuredWidth}px`;

    let left = triggerRect.left;
    if (left + measuredWidth > vw - margin) {
      left = triggerRect.right - measuredWidth;
    }
    left = Math.max(margin, Math.min(left, vw - measuredWidth - margin));

    const spaceBelow = Math.max(0, vh - triggerRect.bottom - margin - gap);
    const spaceAbove = Math.max(0, triggerRect.top - margin - gap);
    const searchH = searchWrap.classList.contains('hidden') ? 0 : searchWrap.offsetHeight;
    const naturalHeight = Math.min(240, searchH + optionsListEl.scrollHeight + 2);
    const shouldFlipUp = naturalHeight > spaceBelow && spaceAbove > spaceBelow;

    if (shouldFlipUp) {
      const maxH = Math.max(96, Math.min(240, spaceAbove));
      menu.style.maxHeight = `${Math.floor(maxH)}px`;
      menu.classList.add('is-flip-up');
      menu.style.top = 'auto';
      menu.style.bottom = `${Math.round(Math.max(margin, vh - triggerRect.top + gap))}px`;
    } else {
      const maxH = Math.max(96, Math.min(240, spaceBelow));
      menu.style.maxHeight = `${Math.floor(maxH)}px`;
      menu.style.bottom = 'auto';
      const clampedTop = Math.min(vh - margin - Math.min(naturalHeight, maxH), triggerRect.bottom + gap);
      menu.style.top = `${Math.round(Math.max(margin, clampedTop))}px`;
    }

    menu.style.left = `${Math.round(left)}px`;
    menu.style.visibility = '';
    return true;
  }

  function open() {
    if (selectEl.disabled) return;
    closeAllRolesDropdowns(key);
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (searchInput) searchInput.value = '';
    applyFilter('');
    if (!positionMenu()) return;

    wrapper.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    menu.classList.remove('is-opening');
    void menu.offsetWidth;
    menu.classList.add('is-opening');

    if (!searchWrap.classList.contains('hidden') && searchInput) {
      requestAnimationFrame(() => {
        if (isOpen()) searchInput.focus({ preventScroll: true });
      });
    } else {
      const selectedBtn = optionsListEl.querySelector('.rm-select-option.is-selected');
      if (selectedBtn) selectedBtn.scrollIntoView({ block: 'nearest' });
    }
  }

  function close() {
    if (menu.classList.contains('hidden') || menu.classList.contains('is-closing')) return;
    wrapper.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-opening');
    menu.classList.add('is-closing');

    const finishClose = () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      menu.removeEventListener('animationend', onAnimEnd);
      if (menu.classList.contains('is-closing')) {
        menu.classList.add('hidden');
        menu.classList.remove('is-closing');
      }
    };
    const onAnimEnd = (ev) => { if (ev.target === menu) finishClose(); };
    menu.addEventListener('animationend', onAnimEnd);
    closeTimer = setTimeout(finishClose, 200);
  }

  function isOpen() {
    return wrapper.classList.contains('is-open') && !menu.classList.contains('hidden');
  }

  function handleDropdownKeydown(e) {
    const options = Array.from(optionsListEl.querySelectorAll('.rm-select-option:not(.hidden)'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen()) open();
      if (!options.length) return;
      const idx = options.indexOf(document.activeElement);
      const nextIdx = e.key === 'ArrowDown' ? (idx + 1) % options.length : (idx <= 0 ? options.length - 1 : idx - 1);
      options[nextIdx].focus();
    } else if (e.key === 'Escape' && isOpen()) {
      e.stopPropagation();
      close();
      trigger.focus();
    } else if (e.key === 'Tab' && isOpen()) {
      close();
    }
  }

  if (searchInput) {
    searchInput.addEventListener('click', (e) => e.stopPropagation());
    searchInput.addEventListener('input', (e) => {
      applyFilter(e.target.value);
    });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const firstMatch = optionsListEl.querySelector('.rm-select-option:not(.hidden)');
        if (firstMatch) firstMatch.click();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const firstMatch = optionsListEl.querySelector('.rm-select-option:not(.hidden)');
        if (firstMatch) firstMatch.focus();
      } else if (e.key === 'Escape') {
        e.stopPropagation();
        close();
        trigger.focus();
      }
    });
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isOpen()) close();
    else open();
  });
  trigger.addEventListener('keydown', handleDropdownKeydown);
  optionsListEl.addEventListener('keydown', handleDropdownKeydown);

  const controller = { sync, open, close, isOpen, wrapper, trigger, menu };
  rmDropdownRegistry.set(key, controller);
  sync();
  return controller;
}
window.enhanceRolesSelect = enhanceRolesSelect;

window.syncRolesSelect = function(selectId) {
  const key = typeof selectId === 'string' ? selectId : (selectId && selectId.id);
  if (key && rmDropdownRegistry.has(key)) {
    rmDropdownRegistry.get(key).sync();
  } else {
    enhanceRolesSelect(selectId);
  }
};

// RENDER ROLES TABLE BASED ON DATABASE FIELDS
function renderRoles(dataToRender = systemRoles) {
  activeFilteredRoles = dataToRender;
  const rolesTbody = document.getElementById('rolesTableBody');
  if (!rolesTbody) return;
  rolesTbody.innerHTML = '';

  const totalItems = activeFilteredRoles.length;
  const totalPages = Math.ceil(totalItems / rolePageSize) || 1;

  if (currentRolePage > totalPages) currentRolePage = totalPages;
  if (currentRolePage < 1) currentRolePage = 1;
  window.currentRolePage = currentRolePage;

  if (totalItems === 0) {
    rolesTbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-semibold">
          <div class="inline-flex flex-col items-center gap-2">
            <i data-lucide="folder-open" stroke-width="1.5" class="w-8 h-8 opacity-60" aria-hidden="true"></i>
            <span>No roles match your search filter.</span>
          </div>
        </td>
      </tr>
    `;
    const paginationEl = document.getElementById('rolesPaginationText');
    if (paginationEl) {
      paginationEl.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records`;
    }
    renderRolesPaginationControls(0, 1, 1);
    if (window.initLucideIcons) window.initLucideIcons(rolesTbody);
    else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [rolesTbody] });
    if (typeof updateMetrics === 'function') updateMetrics();
    return;
  }

  const startIndex = (currentRolePage - 1) * rolePageSize;
  const endIndex = Math.min(startIndex + rolePageSize, totalItems);
  const pageItems = activeFilteredRoles.slice(startIndex, endIndex);

  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canEdit = isSuperAdmin || grantedActions.includes('EDIT');

  pageItems.forEach(role => {
    const rawStatus = String(role.status || 'Active').trim();
    const normStatus = rawStatus.toLowerCase();
    const roleStatus = normStatus === 'archived'
      ? 'Archived'
      : (normStatus === 'inactive' ? 'Inactive' : 'Active');
    const rolePrefix = String(role.role_prefix || '').trim().toUpperCase();
    const roleNameDisplay = normalizeRoleLabel(role.role_name || '');
    const roleDescDisplay = normalizeRoleLabel(role.description || '');
    const isProtectedCore = typeof window.isProtectedSystemRole === 'function'
      ? window.isProtectedSystemRole(role)
      : (!!role.is_system_role || rolePrefix === 'SA' || rolePrefix === 'SADM');
    const isArchived = normStatus === 'archived';

    // Status Badge classes (NO decorative dot indicator)
    let statusStyles = 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    if (normStatus === 'active') {
      statusStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80';
    } else if (isArchived) {
      statusStyles = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80';
    }

    // Global Access Badge
    const globalAccessBadge = role.is_global_access
      ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-none text-[10px] font-bold bg-[#EFF6FF] text-[#1E3A8A] border border-[#1E3A8A]/20 dark:bg-sky-950/60 dark:text-[#93C5FD] dark:border-sky-800/70"><i data-lucide="globe" stroke-width="1.75" class="w-3 h-3 shrink-0" aria-hidden="true"></i> Global Access</span>`
      : `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-none text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700"><i data-lucide="building-2" stroke-width="1.75" class="w-3 h-3 shrink-0" aria-hidden="true"></i> Department Scoped</span>`;

    // System Role Protection Badge
    const systemRoleBadge = isProtectedCore
      ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-none text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70" title="Protected System Role"><i data-lucide="lock" stroke-width="1.75" class="w-2.5 h-2.5 shrink-0" aria-hidden="true"></i> System Core</span>`
      : `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-none text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">Custom Role</span>`;

    const isChecked = normStatus === 'active' ? 'checked' : '';
    const toggleSub = `${rolePrefix || 'ROLE'} • Current: ${roleStatus}`;
    const toggleTitle = isProtectedCore
      ? 'Protected System Core Role'
      : (normStatus === 'active' ? 'Deactivate Role' : 'Activate Role');

    const archiveDisabled = isProtectedCore || isArchived;
    const archivePopoverTitle = isProtectedCore
      ? 'Protected System Role'
      : (isArchived ? 'Already Archived' : 'Archive Role');
    const archivePopoverSubtitle = isProtectedCore
      ? `${rolePrefix} • Core roles cannot be archived`
      : (isArchived ? `${rolePrefix} • Edit status to restore` : `${rolePrefix} • Soft-archive designation`);

    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors';
    tr.innerHTML = `
      <!-- Role Designation & Prefix -->
      <td class="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/60 align-middle">
        <div class="flex items-center gap-3">
          <div class="h-9 min-w-[2.5rem] px-2.5 rounded-none bg-[#EFF6FF] dark:bg-sky-950/60 border border-[#1E3A8A]/20 dark:border-sky-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0 font-mono font-bold text-xs tracking-wider">
            ${escapeRmHtml(rolePrefix)}
          </div>
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <span class="font-semibold text-slate-900 dark:text-slate-100 text-xs">${escapeRmHtml(roleNameDisplay)}</span>
            ${systemRoleBadge}
          </div>
        </div>
      </td>

      <!-- Scope & Access Level -->
      <td class="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/60 align-middle">
        <div class="space-y-1.5 max-w-sm">
          ${roleDescDisplay ? `<p class="text-[11px] font-normal text-slate-600 dark:text-slate-400 leading-relaxed">${escapeRmHtml(roleDescDisplay)}</p>` : `<span class="italic text-[11px] text-slate-400 dark:text-slate-500">No description</span>`}
          <div>
            ${globalAccessBadge}
          </div>
        </div>
      </td>

      <!-- Created At -->
      <td class="py-3.5 px-4 text-[11px] font-normal text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800/60 align-middle font-mono tabular-nums whitespace-nowrap">
        ${escapeRmHtml(role.created_at || '—')}
      </td>

      <!-- Status Pill -->
      <td class="py-3.5 px-4 text-center border-b border-slate-100 dark:border-slate-800/60 align-middle whitespace-nowrap">
        <span class="text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-none border ${statusStyles} inline-flex items-center justify-center">
          ${escapeRmHtml(roleStatus)}
        </span>
      </td>

      <!-- Actions -->
      <td class="py-3.5 px-4 text-right whitespace-nowrap border-b border-slate-100 dark:border-slate-800/60 align-middle">
        <div class="inline-flex items-center justify-end gap-2">
          ${canEdit ? `
          <!-- Status Switch Toggle -->
          <label
            tabindex="0"
            aria-label="${escapeRmHtml(toggleTitle)}"
            data-popover-title="${escapeRmHtml(toggleTitle)}"
            data-popover-subtitle="${escapeRmHtml(toggleSub)}"
            data-popover-tone="${isProtectedCore ? 'amber' : (roleStatus === 'Active' ? 'emerald' : 'navy')}"
            data-popover-icon="${isProtectedCore ? 'lock' : 'power'}"
            class="rm-action-popover-trigger relative inline-flex items-center select-none ${isProtectedCore ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'}"
          >
            <input type="checkbox" ${isChecked} ${isProtectedCore ? 'disabled' : ''} onchange="handleRoleStatusToggle(${Number(role.role_id)}, this)" class="sr-only peer">
            <div class="w-8 h-4.5 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-focus:ring-2 peer-focus:ring-[#1E3A8A]/25 dark:peer-focus:ring-[#93C5FD]/25 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:after:border-slate-600 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-emerald-600"></div>
          </label>

          <!-- Edit Button (Royal Navy) -->
          <button
            type="button"
            onclick="if(typeof openEditModal === 'function') openEditModal(${Number(role.role_id)})"
            aria-label="Edit Role"
            data-popover-title="Edit Role Parameters"
            data-popover-subtitle="${escapeRmHtml(rolePrefix)} • ${escapeRmHtml(roleNameDisplay)}"
            data-popover-tone="navy"
            data-popover-icon="square-pen"
            class="rm-action-popover-trigger rm-action-btn-navy w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer border-[#1E3A8A]/25 bg-[#EFF6FF] text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white dark:border-sky-800/80 dark:bg-sky-950/50 dark:text-[#93C5FD] dark:hover:bg-sky-600 dark:hover:text-white"
          >
            <i data-lucide="square-pen" stroke-width="1.75" class="w-3.5 h-3.5 pointer-events-none" aria-hidden="true"></i>
          </button>

          <!-- Archive Button (Guarded for System Core / Already Archived) -->
          <button
            type="button"
            ${archiveDisabled ? `disabled aria-disabled="true" title="${escapeRmHtml(archivePopoverTitle)}"` : `onclick="if(typeof openArchiveRoleModal === 'function') openArchiveRoleModal(${Number(role.role_id)})"`}
            aria-label="${escapeRmHtml(archivePopoverTitle)}"
            data-popover-title="${escapeRmHtml(archivePopoverTitle)}"
            data-popover-subtitle="${escapeRmHtml(archivePopoverSubtitle)}"
            data-popover-tone="${isProtectedCore ? 'amber' : 'rose'}"
            data-popover-icon="archive"
            class="rm-action-popover-trigger rm-action-btn-rose w-7 h-7 flex items-center justify-center border rounded-none transition ${archiveDisabled ? 'opacity-40 cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-500' : 'cursor-pointer border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white dark:border-rose-800/80 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white'}"
          >
            <i data-lucide="archive" stroke-width="1.75" class="w-3.5 h-3.5 pointer-events-none" aria-hidden="true"></i>
          </button>` : `<span class="text-[10px] text-slate-400 dark:text-slate-500 font-semibold italic">Read-only</span>`}
        </div>
      </td>
    `;
    rolesTbody.appendChild(tr);
  });

  const paginationEl = document.getElementById('rolesPaginationText');
  if (paginationEl) {
    paginationEl.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">${startIndex + 1}</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">${endIndex}</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">${totalItems}</span> records`;
  }

  renderRolesPaginationControls(totalItems, totalPages, currentRolePage);
  if (window.initLucideIcons) window.initLucideIcons(rolesTbody);
  else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [rolesTbody] });
  if (typeof updateMetrics === 'function') updateMetrics();
}

// RENDER ROLES PAGINATION CONTROLS
function renderRolesPaginationControls(totalItems, totalPages, currentPage) {
  const container = document.getElementById('rolesPaginationControls');
  if (!container) return;

  const isPrevDisabled = currentPage <= 1 || totalItems === 0;
  const isNextDisabled = currentPage >= totalPages || totalItems === 0;

  let html = `
    <button type="button" class="${isPrevDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition cursor-pointer'}"
            ${isPrevDisabled ? 'disabled' : ''} onclick="window.changeRolePage(${currentPage - 1})" aria-label="Previous Page">
      <i data-lucide="chevron-left" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
    </button>
  `;

  if (totalItems === 0) {
    html += `
      <button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/50 border border-[#1E3A8A]/25 dark:border-sky-700/60 z-10 cursor-default" disabled>1</button>
    `;
  } else {
    let pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (currentPage <= 4) {
      pages = [1, 2, 3, 4, 5, '...', totalPages];
    } else if (currentPage >= totalPages - 3) {
      pages = [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    } else {
      pages = [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
    }

    pages.forEach(p => {
      if (p === '...') {
        html += `<span class="px-3.5 py-1.5 text-xs font-medium text-slate-400 dark:text-slate-500 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 select-none">...</span>`;
      } else if (p === currentPage) {
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/50 border border-[#1E3A8A]/25 dark:border-sky-700/60 z-10 cursor-default" aria-current="page">${p}</button>`;
      } else {
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer" onclick="window.changeRolePage(${p})">${p}</button>`;
      }
    });
  }

  html += `
    <button type="button" class="${isNextDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer'}"
            ${isNextDisabled ? 'disabled' : ''} onclick="window.changeRolePage(${currentPage + 1})" aria-label="Next Page">
      <i data-lucide="chevron-right" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
    </button>
  `;

  container.innerHTML = html;
  if (window.initLucideIcons) window.initLucideIcons(container);
  else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [container] });
}

// UPDATE SUMMARY STATISTICS CARDS
function updateMetrics() {
  const total = systemRoles.length;
  const globalCount = systemRoles.filter(r => r.is_global_access).length;
  const activeCount = systemRoles.filter(r => String(r.status || '').trim().toLowerCase() === 'active').length;
  const systemCount = systemRoles.filter(r => typeof window.isProtectedSystemRole === 'function' ? window.isProtectedSystemRole(r) : !!r.is_system_role).length;

  const totalEl = document.getElementById('statTotalRoles');
  const globalEl = document.getElementById('statGlobalRoles');
  const activeEl = document.getElementById('statActiveRoles');
  const systemEl = document.getElementById('statSystemRoles');

  if (totalEl) totalEl.innerText = total;
  if (globalEl) globalEl.innerText = globalCount;
  if (activeEl) activeEl.innerText = activeCount;
  if (systemEl) systemEl.innerText = systemCount;
}
