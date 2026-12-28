// USER DIRECTORY UI

// PAGINATION STATE
let currentUserPage = 1;
const userPageSize = 10;
let activeFilteredUsers = [];

window.currentUserPage = currentUserPage;

window.resetUserDirectoryPage = function() {
  currentUserPage = 1;
  window.currentUserPage = 1;
};

window.changeUserDirectoryPage = function(targetPage) {
  currentUserPage = targetPage;
  window.currentUserPage = targetPage;
  renderTable(activeFilteredUsers);
};

function normalizeUserRoleLabel(roleName) {
  return String(roleName ?? '')
    .replace(/\bEuducation\b/gi, 'Education')
    .replace(/\bEudcation\b/gi, 'Education')
    .replace(/\bSchoolarship\b/gi, 'Scholarship')
    .replace(/\bAdminmistrator\b/gi, 'Administrator')
    .replace(/\bAdiministrator\b/gi, 'Administrator')
    .trim();
}
window.normalizeUserRoleLabel = normalizeUserRoleLabel;
window.normalizeUserDirectoryLabel = normalizeUserRoleLabel;

function escapeUdHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// SMOOTH CUSTOM DROPDOWN ENHANCER (VIEWPORT-CLAMPED PORTAL)
const udDropdownRegistry = new Map();
let udDropdownGlobalsBound = false;

function closeAllUserDirectoryDropdowns(exceptId = null) {
  udDropdownRegistry.forEach((ctrl, key) => {
    if (key !== exceptId) ctrl.close();
  });
}
window.closeAllUserDirectoryDropdowns = closeAllUserDirectoryDropdowns;

function enhanceUserDirectorySelect(selectId) {
  const selectEl = typeof selectId === 'string' ? document.getElementById(selectId) : selectId;
  if (!selectEl) return null;
  const key = selectEl.id || selectEl;
  if (udDropdownRegistry.has(key)) {
    const existing = udDropdownRegistry.get(key);
    existing.sync();
    return existing;
  }

  if (!udDropdownGlobalsBound) {
    udDropdownGlobalsBound = true;
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.ud-select-wrapper') && !e.target.closest('.ud-select-menu')) {
        closeAllUserDirectoryDropdowns();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        let hadOpen = false;
        udDropdownRegistry.forEach((ctrl) => {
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
      if (e.target && e.target.nodeType === 1 && (e.target.closest('.ud-select-menu') || e.target.classList.contains('ud-select-menu'))) {
        return;
      }
      closeAllUserDirectoryDropdowns();
    }, true);
    window.addEventListener('resize', () => {
      closeAllUserDirectoryDropdowns();
    });
  }

  const isModalSelect = Boolean(selectEl.closest('#editModal')) || selectEl.dataset.udVariant === 'modal';
  const wrapper = document.createElement('div');
  wrapper.className = [
    'ud-select-wrapper',
    selectEl.classList.contains('w-full') ? 'w-full' : '',
    isModalSelect ? 'ud-select-modal' : ''
  ].filter(Boolean).join(' ');

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = `ud-select-trigger rounded-none${selectEl.classList.contains('font-semibold') ? ' font-semibold' : ''}`;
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
    <span class="ud-select-label min-w-0 flex-1 truncate text-left"></span>
    <i data-lucide="chevron-down" stroke-width="1.75" class="ud-select-chevron w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true"></i>
  `;

  const menu = document.createElement('div');
  menu.className = 'ud-select-menu rounded-none hidden';
  menu.setAttribute('role', 'listbox');
  if (selectEl.id) menu.dataset.udFor = selectEl.id;

  const searchWrap = document.createElement('div');
  searchWrap.className = 'ud-select-search-wrap hidden';
  searchWrap.innerHTML = `
    <i data-lucide="search" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true"></i>
    <input type="text" class="ud-select-search-input" placeholder="Filter options..." aria-label="Filter options" autocomplete="off">
  `;
  const searchInput = searchWrap.querySelector('.ud-select-search-input');

  const optionsListEl = document.createElement('div');
  optionsListEl.className = 'ud-select-options custom-scrollbar';

  const emptyEl = document.createElement('div');
  emptyEl.className = 'ud-select-empty hidden';
  emptyEl.textContent = 'No matching options found.';

  menu.appendChild(searchWrap);
  menu.appendChild(optionsListEl);

  selectEl.parentNode.insertBefore(wrapper, selectEl);
  wrapper.appendChild(selectEl);
  wrapper.appendChild(trigger);
  document.body.appendChild(menu);

  selectEl.classList.add('ud-select-native-hidden');
  selectEl.tabIndex = -1;
  selectEl.setAttribute('aria-hidden', 'true');

  let closeTimer = null;

  function applyFilter(queryText = '') {
    const q = String(queryText || '').trim().toLowerCase();
    const optionBtns = Array.from(optionsListEl.querySelectorAll('.ud-select-option'));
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
    const labelEl = trigger.querySelector('.ud-select-label');
    const selectedOpt = selectEl.options[selectEl.selectedIndex] || selectEl.options[0];
    const selectedText = selectedOpt ? selectedOpt.textContent : '';
    if (labelEl) labelEl.textContent = selectedText;
    trigger.title = selectedText;
    trigger.setAttribute('data-popover-title', selectedText);
    trigger.setAttribute('data-popover-subtitle', fieldLabel ? fieldLabel.textContent.trim() : (selectEl.getAttribute('aria-label') || 'Selected Option'));
    trigger.setAttribute('data-popover-tone', 'navy');
    trigger.setAttribute('data-popover-icon', 'chevron-down');
    trigger.classList.add('ud-action-popover-trigger', 'ud-select-popover-trigger');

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
      btn.className = `ud-select-option${isSelected ? ' is-selected' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.dataset.value = opt.value;
      btn.dataset.searchText = opt.textContent;
      btn.title = opt.textContent;
      btn.innerHTML = `
        <span class="min-w-0 text-left leading-snug">${escapeUdHtml(opt.textContent)}</span>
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
      ? Math.min(Math.max(Math.round(triggerRect.width), 380), maxAllowedWidth)
      : Math.min(340, maxAllowedWidth);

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
    closeAllUserDirectoryDropdowns(key);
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
      const selectedBtn = optionsListEl.querySelector('.ud-select-option.is-selected');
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
    const options = Array.from(optionsListEl.querySelectorAll('.ud-select-option:not(.hidden)'));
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
        const firstMatch = optionsListEl.querySelector('.ud-select-option:not(.hidden)');
        if (firstMatch) firstMatch.click();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const firstMatch = optionsListEl.querySelector('.ud-select-option:not(.hidden)');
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
    if (selectEl.disabled) return;
    if (isOpen()) close();
    else open();
  });

  trigger.addEventListener('keydown', handleDropdownKeydown);
  menu.addEventListener('keydown', handleDropdownKeydown);

  selectEl.addEventListener('change', sync);
  selectEl.addEventListener('invalid', (e) => {
    e.preventDefault();
    if (!selectEl.disabled) {
      trigger.focus();
      open();
    }
  });
  const observer = new MutationObserver(() => sync());
  observer.observe(selectEl, { childList: true, attributes: true, attributeFilter: ['disabled'] });

  sync();
  const ctrl = { sync, open, close, isOpen, wrapper, trigger, menu, select: selectEl };
  udDropdownRegistry.set(key, ctrl);
  return ctrl;
}

window.enhanceUserDirectorySelect = enhanceUserDirectorySelect;
window.initUserDirectoryDropdowns = function() {
  enhanceUserDirectorySelect('roleFilter');
  enhanceUserDirectorySelect('deptFilter');
  enhanceUserDirectorySelect('editDept');
  enhanceUserDirectorySelect('editPosition');
  enhanceUserDirectorySelect('editRole');
  enhanceUserDirectorySelect('editStatus');
  enhanceUserDirectorySelect('createDepartment');
  enhanceUserDirectorySelect('createRole');
};

window.syncUserDirectoryDropdown = function(id) {
  const ctrl = udDropdownRegistry.get(id);
  if (ctrl) ctrl.sync();
};

// ROW-ACTION & EXPORT FLOATING POPOVERS
function initUserDirectoryPopovers() {
  if (window.__udActionPopoversBound) return;
  window.__udActionPopoversBound = true;

  const toneMap = {
    navy: {
      box: 'bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-sky-950/60 dark:text-sky-300 border-[#1E3A8A]/25 dark:border-sky-800',
      icon: 'eye'
    },
    teal: {
      box: 'bg-[#176B87]/10 text-[#176B87] dark:bg-sky-950/60 dark:text-sky-300 border-[#176B87]/30 dark:border-sky-800',
      icon: 'square-pen'
    },
    rose: {
      box: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      icon: 'archive'
    }
  };

  let popoverEl = document.getElementById('udActionFloatingPopover');
  if (!popoverEl) {
    popoverEl = document.createElement('div');
    popoverEl.id = 'udActionFloatingPopover';
    popoverEl.setAttribute('role', 'tooltip');
    popoverEl.className = 'fixed top-0 left-0 z-[100080] pointer-events-none hidden opacity-0 translate-y-1 transition-[opacity,transform] duration-[140ms] ease-out';
    popoverEl.innerHTML = `
      <div class="relative rounded-none border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg px-3 py-2 flex items-center gap-2.5 max-w-[min(360px,calc(100vw-24px))]">
        <div id="udActionPopoverIconBox" class="w-7 h-7 rounded-none border flex items-center justify-center shrink-0">
          <span id="udActionPopoverIconSlot" class="inline-flex items-center justify-center"></span>
        </div>
        <div class="min-w-0 text-left">
          <div id="udActionPopoverTitle" class="text-xs font-bold text-slate-900 dark:text-white leading-snug break-words">Action</div>
          <div id="udActionPopoverSubtitle" class="text-[11px] font-medium font-mono text-slate-500 dark:text-slate-400 leading-tight mt-0.5 hidden break-words"></div>
        </div>
        <span id="udActionPopoverArrow" class="absolute w-2 h-2 rotate-45 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"></span>
      </div>
    `;
    document.body.appendChild(popoverEl);
  }

  const TRIGGER_SELECTOR = '.ud-action-popover-trigger';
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

    const iconBox = document.getElementById('udActionPopoverIconBox');
    const iconSlot = document.getElementById('udActionPopoverIconSlot');
    const titleEl = document.getElementById('udActionPopoverTitle');
    const subEl = document.getElementById('udActionPopoverSubtitle');
    const arrowEl = document.getElementById('udActionPopoverArrow');

    if (iconBox) iconBox.className = `w-7 h-7 rounded-none border flex items-center justify-center shrink-0 ${tone.box}`;
    if (iconSlot) {
      iconSlot.innerHTML = `<i data-lucide="${escapeUdHtml(iconName)}" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 inline-block" aria-hidden="true"></i>`;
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

  const canShowPopoverFor = (trigger) => {
    if (!trigger) return false;
    if (trigger.classList.contains('ud-select-popover-trigger')) {
      const wrap = trigger.closest('.ud-select-wrapper');
      if (wrap && wrap.classList.contains('is-open')) return false;
      const lbl = trigger.querySelector('.ud-select-label');
      if (!lbl || lbl.scrollWidth <= lbl.clientWidth + 1) return false;
    }
    return true;
  };

  const showFor = (trigger, immediate = false) => {
    if (!canShowPopoverFor(trigger)) {
      hideNow(true);
      return;
    }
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

  window.hideUserDirectoryPopover = () => hideNow(true);
}
window.initUserDirectoryPopovers = initUserDirectoryPopovers;

// POPULATE DYNAMIC FILTER DROPDOWNS
function populateFilterOptions() {
  const roleFilter = document.getElementById('roleFilter');
  const deptFilter = document.getElementById('deptFilter');

  if (roleFilter) {
    const currentVal = roleFilter.value;
    roleFilter.innerHTML = '<option value="">All Roles</option>';
    availableRoles.forEach(r => {
      const opt = document.createElement('option');
      opt.value = r.role_name;
      opt.textContent = normalizeUserRoleLabel(r.role_name);
      roleFilter.appendChild(opt);
    });
    roleFilter.value = currentVal;
    window.syncUserDirectoryDropdown?.('roleFilter');
  }

  if (deptFilter) {
    const currentVal = deptFilter.value;
    deptFilter.innerHTML = '<option value="">All Departments</option>';
    availableDepartments.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d.department_name;
      opt.textContent = normalizeUserRoleLabel(d.department_name);
      deptFilter.appendChild(opt);
    });
    deptFilter.value = currentVal;
    window.syncUserDirectoryDropdown?.('deptFilter');
  }
}

// POPULATE EDIT MODAL SELECT DROPDOWNS
function populateEditFormOptions() {
  const editRole = document.getElementById('editRole');
  const editDept = document.getElementById('editDept');
  const editPosition = document.getElementById('editPosition');

  if (editRole) {
    editRole.innerHTML = '<option value="">Select Role...</option>';
    availableRoles.forEach(r => {
      if (r.is_superadmin == 1 || r.is_superadmin === true) {
        return;
      }
      const opt = document.createElement('option');
      opt.value = r.role_id;
      opt.textContent = `${normalizeUserRoleLabel(r.role_name)} (${r.role_prefix})`;
      editRole.appendChild(opt);
    });
    window.syncUserDirectoryDropdown?.('editRole');
  }

  if (editDept) {
    editDept.innerHTML = '<option value="">Select Department...</option>';
    availableDepartments.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d.department_id;
      opt.textContent = normalizeUserRoleLabel(d.department_name);
      editDept.appendChild(opt);
    });
    window.syncUserDirectoryDropdown?.('editDept');
  }

  // Handle department change to filter position options
  if (editDept && editPosition) {
    editDept.onchange = function() {
      updatePositionDropdown(this.value);
    };
  }
}

function updatePositionDropdown(deptId, selectedPositionId = '') {
  const editPosition = document.getElementById('editPosition');
  if (!editPosition) return;

  editPosition.innerHTML = '<option value="">Select Position...</option>';
  const filteredPositions = deptId 
    ? availablePositions.filter(p => p.department_id == deptId)
    : availablePositions;

  filteredPositions.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.position_id;
    opt.textContent = normalizeUserRoleLabel(p.position_name);
    editPosition.appendChild(opt);
  });

  if (selectedPositionId) {
    editPosition.value = selectedPositionId;
  }
  window.syncUserDirectoryDropdown?.('editPosition');
}

// POPULATE CREATE USER MODAL SELECT DROPDOWNS & SCOPE RULES
function populateCreateDepartmentOptions() {
  const deptSelect = document.getElementById('createDepartment');
  if (!deptSelect) return;

  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const userDeptId = currentUserScope ? currentUserScope.department_id : null;
  const prevVal = deptSelect.value;

  deptSelect.innerHTML = '';
  if (isSuperAdmin || !userDeptId) {
    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = 'Choose department...';
    deptSelect.appendChild(defaultOpt);
  }

  availableDepartments.forEach(d => {
    if (!isSuperAdmin && userDeptId && String(d.department_id) !== String(userDeptId)) {
      return;
    }
    const opt = document.createElement('option');
    opt.value = d.department_id;
    opt.textContent = normalizeUserRoleLabel(d.department_name);
    if (!isSuperAdmin && userDeptId && String(d.department_id) === String(userDeptId)) {
      opt.selected = true;
    }
    deptSelect.appendChild(opt);
  });

  if (!isSuperAdmin && userDeptId) {
    deptSelect.value = String(userDeptId);
  } else if (prevVal) {
    deptSelect.value = prevVal;
  }
  window.syncUserDirectoryDropdown?.('createDepartment');
}

function populateCreateRoleOptions() {
  const roleSelect = document.getElementById('createRole');
  if (!roleSelect) return;

  const prevVal = roleSelect.value;
  roleSelect.innerHTML = '<option value="">Choose system role...</option>';

  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const sourceRoles = (Array.isArray(availableCreateRoles) && availableCreateRoles.length)
    ? availableCreateRoles
    : availableRoles;

  sourceRoles.forEach(r => {
    if (r.is_superadmin == 1 || r.is_superadmin === true) {
      return;
    }
    if (!isSuperAdmin && (r.is_global_access == 1 || ['SA', 'SADM'].includes((r.role_prefix || '').toUpperCase()))) {
      return;
    }
    const opt = document.createElement('option');
    opt.value = r.role_id;
    opt.dataset.prefix = r.role_prefix || 'STF';
    opt.dataset.name = normalizeUserRoleLabel(r.role_name);
    opt.textContent = `${normalizeUserRoleLabel(r.role_name)} (${r.role_prefix})`;
    roleSelect.appendChild(opt);
  });

  if (prevVal && Array.from(roleSelect.options).some(o => o.value === prevVal)) {
    roleSelect.value = prevVal;
  }
  window.syncUserDirectoryDropdown?.('createRole');
}

function applyCreateUserScopeRules() {
  const deptSelect = document.getElementById('createDepartment');
  const alertBox = document.getElementById('createRoleAlertBox');
  const alertIcon = document.getElementById('createRoleAlertIcon');
  const alertTitle = document.getElementById('createRoleAlertTitle');
  const alertText = document.getElementById('createRoleAlertText');
  if (!currentUserScope) return;

  const isSuperAdmin = !!currentUserScope.is_superadmin;
  const userDeptId = currentUserScope.department_id;
  const userDeptName = normalizeUserRoleLabel(currentUserScope.department_name || 'your department');

  if (!isSuperAdmin && userDeptId && deptSelect) {
    deptSelect.value = String(userDeptId);
    deptSelect.disabled = true;
    window.syncUserDirectoryDropdown?.('createDepartment');

    if (alertBox && alertTitle && alertText) {
      alertBox.className = 'bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 rounded-none p-3.5 flex items-start gap-3 transition duration-200';
      if (alertIcon) {
        alertIcon.className = 'shrink-0 mt-0.5 text-amber-600 dark:text-amber-400';
        alertIcon.innerHTML = '<i data-lucide="lock" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
        if (window.initLucideIcons) window.initLucideIcons(alertIcon);
      }
      alertTitle.textContent = 'Department Scope Clearance Notice';
      alertText.innerHTML = `As a Department Administrator for <strong>${escapeUdHtml(userDeptName)}</strong>, your account creation scope is locked to your department. Available system roles are restricted accordingly.`;
    }
    if (typeof window.fetchCreateRolesForDepartment === 'function') {
      window.fetchCreateRolesForDepartment(userDeptId);
    }
  } else if (deptSelect) {
    deptSelect.disabled = false;
    window.syncUserDirectoryDropdown?.('createDepartment');
    deptSelect.onchange = function() {
      if (typeof window.fetchCreateRolesForDepartment === 'function') {
        window.fetchCreateRolesForDepartment(this.value);
      }
      if (typeof window.checkCreateFormCompletion === 'function') {
        window.checkCreateFormCompletion(true);
      }
    };
    if (alertBox && alertTitle && alertText) {
      alertBox.className = 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/20 border border-[#BFDBFE] dark:border-[#1E3A8A]/50 text-[#1E3A8A] dark:text-[#93C5FD] rounded-none p-3.5 flex items-start gap-3 transition duration-200';
      if (alertIcon) {
        alertIcon.className = 'shrink-0 mt-0.5 text-[#1E3A8A] dark:text-[#93C5FD]';
        alertIcon.innerHTML = '<i data-lucide="info" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
        if (window.initLucideIcons) window.initLucideIcons(alertIcon);
      }
      alertTitle.textContent = 'System Role Scope Clearance Notice';
      alertText.textContent = 'As a Superadmin, you can register users for all departments. Department Admins will be locked to their specific department scope.';
    }
  }
}

// HELPER: GET USER FULL NAME
function getUserFullName(user) {
  const mid = user.middle_name ? user.middle_name.trim() + ' ' : '';
  return `${user.first_name || ''} ${mid}${user.last_name || ''}`.trim() || 'Unnamed User';
}

// HELPER: GET USER INITIALS
function getUserInitials(user) {
  const f = (user.first_name || 'U').charAt(0).toUpperCase();
  const l = (user.last_name || 'S').charAt(0).toUpperCase();
  return f + l;
}

// RENDER DATATABLE FROM Database records
function renderTable(usersList = systemUsers) {
  activeFilteredUsers = usersList;
  const tbody = document.getElementById('directoryTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';

  const totalItems = activeFilteredUsers.length;
  const totalPages = Math.ceil(totalItems / userPageSize) || 1;

  if (currentUserPage > totalPages) currentUserPage = totalPages;
  if (currentUserPage < 1) currentUserPage = 1;
  window.currentUserPage = currentUserPage;
  
  if (totalItems === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-semibold">
          <i data-lucide="user-x" stroke-width="1.5" class="w-8 h-8 mx-auto mb-2.5 opacity-60" aria-hidden="true"></i>
          No staff records matched your current query criteria.
        </td>
      </tr>
    `;
    if (window.initLucideIcons) window.initLucideIcons(tbody);
    const pagEl = document.getElementById('paginationText');
    if (pagEl) {
      pagEl.classList.add('tabular-nums');
      pagEl.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records`;
    }
    renderUserPaginationControls(0, 1, 1);
    return;
  }

  const startIndex = (currentUserPage - 1) * userPageSize;
  const endIndex = Math.min(startIndex + userPageSize, totalItems);
  const pageUsers = activeFilteredUsers.slice(startIndex, endIndex);

  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope ? (currentUserScope.granted_actions || []) : [];
  const canEdit = isSuperAdmin || grantedActions.includes('EDIT');
  const canDelete = isSuperAdmin || grantedActions.includes('DELETE');

  pageUsers.forEach(user => {
    const fullName = getUserFullName(user);
    const initials = getUserInitials(user);

    const roleObj = user.roles || {};
    const roleName = normalizeUserRoleLabel(roleObj.role_name || 'Staff');
    const rolePrefix = roleObj.role_prefix || 'STF';

    const posObj = user.positions || {};
    const positionName = normalizeUserRoleLabel(posObj.position_name || 'Staff Member') || 'Staff Member';
    const deptObj = posObj.departments || {};
    const deptName = normalizeUserRoleLabel(deptObj.department_name || 'Unassigned') || 'Unassigned';

    // Role style binding
    let roleStyles = 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    if (roleName === 'Super Admin' || roleName === 'Super Administrator' || rolePrefix === 'SADM' || rolePrefix === 'SA') {
      roleStyles = 'bg-purple-50 text-purple-700 border-purple-200/70 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/60';
    } else if (roleName.includes('Admin') || rolePrefix.includes('ADM')) {
      roleStyles = 'bg-blue-50 text-blue-700 border-blue-200/70 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60';
    }

    // Status style binding
    let statusStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
    let dotStatus = '';
    if (user.status === 'Inactive' || user.status === 'Archived' || user.status === 'Deactivated') {
      statusStyles = 'bg-rose-50 text-rose-700 border-rose-200/70 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60';
      dotStatus = '<span class="h-1.5 w-1.5 rounded-full bg-rose-500"></span>';
    } else if (user.status === 'Pending' || user.status === 'Locked') {
      statusStyles = 'bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
      dotStatus = '<span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>';
    }

    // Dynamic colors for avatar initial background
    const colors = ['bg-blue-600', 'bg-indigo-600', 'bg-purple-600', 'bg-rose-600', 'bg-emerald-600', 'bg-slate-600', 'bg-amber-600'];
    let colorIndex = (fullName.charCodeAt(0) + fullName.charCodeAt(fullName.length - 1)) % colors.length;
    let avatarBg = colors[colorIndex];

    let avatarHTML = `
      <div class="h-9 w-9 rounded-none ${avatarBg} text-white font-bold flex items-center justify-center text-xs shadow-2xs border border-white/20 shrink-0">
        ${escapeUdHtml(initials)}
      </div>
    `;
    if (user.profile_picture && user.profile_picture !== 'default-avatar.png') {
      let pic = user.profile_picture;
      if (!pic.startsWith('http') && !pic.startsWith('data:')) {
        const bPath = window.civentralBasePath || '../../';
        pic = bPath + pic.replace(/^\/+/, '');
      }
      avatarHTML = `<img src="${escapeUdHtml(pic)}" alt="${escapeUdHtml(fullName)}" class="h-9 w-9 rounded-none object-cover border border-slate-200 dark:border-slate-700 shadow-2xs shrink-0">`;
    }

    const subtitleText = escapeUdHtml(user.employee_id || fullName);
    const isArchived = user.status === 'Archived';
    const editBtn = canEdit
      ? `<button type="button" onclick="if(typeof openEditModal === 'function') openEditModal(${user.user_id})" aria-label="Edit Profile (${subtitleText})" data-popover-title="Edit Profile" data-popover-subtitle="${subtitleText}" data-popover-tone="teal" data-popover-icon="square-pen" class="ud-action-popover-trigger ud-action-btn-teal w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer shadow-2xs bg-[#176B87]/5 dark:bg-cyan-950/50 border-[#176B87]/35 dark:border-cyan-700/60 text-[#176B87] dark:text-cyan-300 hover:bg-[#176B87] hover:text-white hover:border-[#176B87] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#176B87]/40"><i data-lucide="square-pen" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i></button>`
      : '';
    const archiveBtn = canDelete
      ? `<button type="button" onclick="if(typeof openArchiveUserModal === 'function') openArchiveUserModal(${user.user_id})" aria-label="${isArchived ? 'Already Archived' : 'Archive Account'} (${subtitleText})" data-popover-title="${isArchived ? 'Already Archived' : 'Archive Account'}" data-popover-subtitle="${subtitleText}" data-popover-tone="rose" data-popover-icon="archive" class="ud-action-popover-trigger ud-action-btn-rose w-7 h-7 flex items-center justify-center border rounded-none transition shadow-2xs bg-rose-50/80 dark:bg-rose-950/50 border-rose-500/35 dark:border-rose-700/60 text-rose-700 dark:text-rose-300 ${isArchived ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-rose-600 hover:text-white hover:border-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40'}" ${isArchived ? 'disabled' : ''}><i data-lucide="archive" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i></button>`
      : '';

    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition group';
    tr.innerHTML = `
      <td class="py-3 px-4 border-b border-slate-100 dark:border-slate-800/60 align-middle">
        <div class="flex items-center space-x-3">
          ${avatarHTML}
          <div class="flex flex-col">
            <span class="font-semibold text-slate-900 dark:text-slate-100 text-xs tracking-tight leading-snug">${escapeUdHtml(fullName)}</span>
            <span class="text-[11px] font-normal text-slate-500 dark:text-slate-400">${escapeUdHtml(user.email)}</span>
          </div>
        </div>
      </td>
      <td class="py-3 px-4 font-mono tabular-nums text-[11px] font-medium text-slate-600 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/60 align-middle whitespace-nowrap">
        ${escapeUdHtml(user.employee_id)}
      </td>
      <td class="py-3 px-4 border-b border-slate-100 dark:border-slate-800/60 align-middle">
        <div class="flex flex-col">
          <span class="font-semibold text-slate-900 dark:text-slate-100 text-xs leading-snug">${escapeUdHtml(deptName)}</span>
          <span class="text-[11px] font-normal text-slate-500 dark:text-slate-400">${escapeUdHtml(positionName)}</span>
        </div>
      </td>
      <td class="py-3 px-4 border-b border-slate-100 dark:border-slate-800/60 align-middle whitespace-nowrap">
        <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-none border ${roleStyles}">
          ${escapeUdHtml(roleName)}
        </span>
      </td>
      <td class="py-3 px-4 border-b border-slate-100 dark:border-slate-800/60 align-middle whitespace-nowrap">
        <span class="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-none border ${statusStyles} inline-flex items-center${dotStatus ? ' gap-1.5' : ''} w-fit">
          ${dotStatus ? `${dotStatus} ` : ''}${escapeUdHtml(user.status)}
        </span>
      </td>
      <td class="py-3 px-4 text-right whitespace-nowrap border-b border-slate-100 dark:border-slate-800/60 align-middle">
        <div class="inline-flex items-center space-x-1.5">
          <button type="button" onclick="if(typeof openViewModal === 'function') openViewModal(${user.user_id})" aria-label="View Profile (${subtitleText})" data-popover-title="View Profile" data-popover-subtitle="${subtitleText}" data-popover-tone="navy" data-popover-icon="eye" class="ud-action-popover-trigger ud-action-btn-navy w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer shadow-2xs bg-[#1E3A8A]/5 dark:bg-sky-950/50 border-[#1E3A8A]/30 dark:border-sky-700/60 text-[#1E3A8A] dark:text-sky-300 hover:bg-[#1E3A8A] hover:text-white hover:border-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40">
            <i data-lucide="eye" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
          </button>
          ${editBtn}
          ${archiveBtn}
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  if (window.initLucideIcons) window.initLucideIcons(tbody);
  initUserDirectoryPopovers();

  const pagEl = document.getElementById('paginationText');
  if (pagEl) {
    pagEl.classList.add('tabular-nums');
    pagEl.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">${startIndex + 1}</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">${endIndex}</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">${totalItems}</span> records`;
  }
  renderUserPaginationControls(totalItems, totalPages, currentUserPage);
}

// RENDER USER DIRECTORY PAGINATION CONTROLS
function renderUserPaginationControls(totalItems, totalPages, currentPage) {
  const container = document.getElementById('paginationControls');
  if (!container) return;

  const isPrevDisabled = currentPage <= 1 || totalItems === 0;
  const isNextDisabled = currentPage >= totalPages || totalItems === 0;

  let html = `
    <!-- Previous Button -->
    <button type="button" class="${isPrevDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed inline-flex items-center justify-center' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition cursor-pointer inline-flex items-center justify-center'}" 
            ${isPrevDisabled ? 'disabled' : ''} onclick="window.changeUserDirectoryPage(${currentPage - 1})" aria-label="Previous Page">
      <i data-lucide="chevron-left" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
    </button>
  `;

  if (totalItems === 0) {
    html += `
      <button type="button" class="px-3.5 py-1.5 text-xs font-bold tabular-nums text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/50 border border-[#1E3A8A]/35 dark:border-[#93C5FD]/40 z-10 cursor-default" disabled>1</button>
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
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-bold tabular-nums text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/50 border border-[#1E3A8A]/35 dark:border-[#93C5FD]/40 z-10 cursor-default" aria-current="page">${p}</button>`;
      } else {
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-medium tabular-nums text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer" onclick="window.changeUserDirectoryPage(${p})">${p}</button>`;
      }
    });
  }

  html += `
    <!-- Next Button -->
    <button type="button" class="${isNextDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700 inline-flex items-center justify-center' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer inline-flex items-center justify-center'}" 
            ${isNextDisabled ? 'disabled' : ''} onclick="window.changeUserDirectoryPage(${currentPage + 1})" aria-label="Next Page">
      <i data-lucide="chevron-right" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
    </button>
  `;

  container.innerHTML = html;
  if (window.initLucideIcons) window.initLucideIcons(container);
}

// UPDATE METRICS BOARD
function updateMetrics() {
  const total = systemUsers.length;
  const active = systemUsers.filter(u => u.status === 'Active').length;
  const inactive = systemUsers.filter(u => u.status === 'Inactive' || u.status === 'Archived' || u.status === 'Deactivated').length;

  const uniqueDepts = new Set();
  systemUsers.forEach(u => {
    if (u.positions && u.positions.departments && u.positions.departments.department_name) {
      uniqueDepts.add(u.positions.departments.department_name);
    }
  });

  const statTotal = document.getElementById('statTotalUsers');
  const statActive = document.getElementById('statActiveUsers');
  const statDeactive = document.getElementById('statDeactivatedUsers');
  const statDepts = document.getElementById('statDepts');
  const statBadge = document.getElementById('statActiveBadge');

  if (statTotal) statTotal.innerText = total.toLocaleString();
  if (statActive) statActive.innerText = active.toLocaleString();
  if (statDeactive) statDeactive.innerText = inactive.toLocaleString();
  if (statDepts) statDepts.innerText = uniqueDepts.size.toLocaleString();

  const activePct = total > 0 ? Math.round((active / total) * 100) : 0;
  if (statBadge) {
    statBadge.textContent = `${activePct}%`;
  }
}

// EXPORT TO CSV FROM REAL DATABASE RECORDS
function exportToCSV() {
  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Employee ID,First Name,Last Name,Email Address,Mobile Number,Department,Position,Role,Status,Created At\r\n";

  const searchInput = document.getElementById('searchInput');
  const roleFilter = document.getElementById('roleFilter');
  const deptFilter = document.getElementById('deptFilter');

  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const roleVal = roleFilter ? roleFilter.value : '';
  const deptVal = deptFilter ? deptFilter.value : '';

  const filtered = systemUsers.filter(user => {
    const fullName = getUserFullName(user).toLowerCase();
    const email = (user.email || '').toLowerCase();
    const empId = (user.employee_id || '').toLowerCase();
    const matchQuery = fullName.includes(query) || email.includes(query) || empId.includes(query);

    const userRole = user.roles ? user.roles.role_name : '';
    const matchRole = roleVal === '' || userRole === roleVal;

    const userDept = (user.positions && user.positions.departments) ? user.positions.departments.department_name : '';
    const matchDept = deptVal === '' || userDept === deptVal;

    return matchQuery && matchRole && matchDept;
  });

  filtered.forEach(user => {
    const dept = normalizeUserRoleLabel((user.positions && user.positions.departments) ? user.positions.departments.department_name : '');
    const pos = normalizeUserRoleLabel(user.positions ? user.positions.position_name : '');
    const role = normalizeUserRoleLabel(user.roles ? user.roles.role_name : '');
    const created = user.created_at ? user.created_at.split('T')[0] : '';
    const row = `"${user.employee_id}","${user.first_name}","${user.last_name}","${user.email}","${user.mobile_number}","${dept}","${pos}","${role}","${user.status}","${created}"`;
    csvContent += row + "\r\n";
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Civentral_User_Directory_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  try {
    fetch('../../api/employee/audit-logs.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      keepalive: true,
      body: JSON.stringify({
        action: 'CSV Report Exported',
        target_table: 'users',
        description: `Exported ${filtered.length} staff user directory record(s) to CSV.`,
        status: 'Success',
        context_json: { event_type: 'activity', no_change: true, format: 'CSV', record_count: filtered.length }
      })
    }).catch(() => {});
  } catch (_) {}

  if (typeof showToast === 'function') showToast(`Exported ${filtered.length} staff records to CSV.`);
}
