// RESOURCE MANAGEMENT TABLE, PORTAL DROPDOWNS, AND POPOVERS
var currentResourcePage = 1;
var resourcePageSize = 10;
var currentFilteredResources = [];

function normalizeResourceLabel(label) {
  return String(label ?? '')
    .replace(/\bEuducation\b/gi, 'Education')
    .replace(/\bEudcation\b/gi, 'Education')
    .replace(/\bSchoolarship\b/gi, 'Scholarship')
    .replace(/\bAdminmistrator\b/gi, 'Administrator')
    .replace(/\bAdiministrator\b/gi, 'Administrator')
    .trim();
}
window.normalizeResourceLabel = normalizeResourceLabel;

function escapeRsHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
window.escapeRsHtml = escapeRsHtml;

// FLOATING POPOVERS FOR RESOURCE ROW CONTROLS & HEADER ACTIONS
function initResourceManagementPopovers() {
  if (window.__rsActionPopoversBound) return;
  window.__rsActionPopoversBound = true;

  const toneMap = {
    navy: {
      box: 'bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-sky-950/60 dark:text-[#93C5FD] border-[#1E3A8A]/25 dark:border-sky-800',
      icon: 'square-pen'
    },
    emerald: {
      box: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      icon: 'rotate-ccw'
    },
    amber: {
      box: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      icon: 'archive'
    },
    rose: {
      box: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      icon: 'trash-2'
    }
  };

  let popoverEl = document.getElementById('rsActionFloatingPopover');
  if (!popoverEl) {
    popoverEl = document.createElement('div');
    popoverEl.id = 'rsActionFloatingPopover';
    popoverEl.setAttribute('role', 'tooltip');
    popoverEl.className = 'fixed top-0 left-0 z-[100080] pointer-events-none hidden opacity-0 translate-y-1 transition-[opacity,transform] duration-[140ms] ease-out';
    popoverEl.innerHTML = `
      <div class="relative rounded-none border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg px-3 py-2 flex items-center gap-2.5 max-w-[min(360px,calc(100vw-24px))]">
        <div id="rsActionPopoverIconBox" class="w-7 h-7 rounded-none border flex items-center justify-center shrink-0">
          <span id="rsActionPopoverIconSlot" class="inline-flex items-center justify-center"></span>
        </div>
        <div class="min-w-0 text-left">
          <div id="rsActionPopoverTitle" class="text-xs font-bold text-slate-900 dark:text-white leading-snug break-words">Action</div>
          <div id="rsActionPopoverSubtitle" class="text-[11px] font-medium font-mono text-slate-500 dark:text-slate-400 leading-tight mt-0.5 hidden break-words"></div>
        </div>
        <span id="rsActionPopoverArrow" class="absolute w-2 h-2 rotate-45 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"></span>
      </div>
    `;
    document.body.appendChild(popoverEl);
  }

  const TRIGGER_SELECTOR = '.rs-action-popover-trigger';
  let showTimer = null;
  let hideTimer = null;
  let rafId = null;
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

    const iconBox = document.getElementById('rsActionPopoverIconBox');
    const iconSlot = document.getElementById('rsActionPopoverIconSlot');
    const titleEl = document.getElementById('rsActionPopoverTitle');
    const subEl = document.getElementById('rsActionPopoverSubtitle');
    const arrowEl = document.getElementById('rsActionPopoverArrow');

    if (iconBox) iconBox.className = `w-7 h-7 rounded-none border flex items-center justify-center shrink-0 ${tone.box}`;
    if (iconSlot) {
      iconSlot.innerHTML = `<i data-lucide="${escapeRsHtml(iconName)}" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 inline-block" aria-hidden="true"></i>`;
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
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    activeTrigger = trigger;
    const reveal = () => {
      if (!activeTrigger || !document.body.contains(activeTrigger)) return;
      positionPopover(activeTrigger);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (!activeTrigger) return;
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
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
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

  window.hideResourceManagementPopover = () => hideNow(true);
}
window.initResourceManagementPopovers = initResourceManagementPopovers;

// SMOOTH CUSTOM DROPDOWN ENHANCER (VIEWPORT-CLAMPED PORTAL)
const rsDropdownRegistry = new Map();
let rsDropdownGlobalsBound = false;

function closeAllResourcesDropdowns(exceptId = null) {
  rsDropdownRegistry.forEach((ctrl, key) => {
    if (key !== exceptId) ctrl.close();
  });
}
window.closeAllResourcesDropdowns = closeAllResourcesDropdowns;

function enhanceResourcesSelect(selectId) {
  const selectEl = typeof selectId === 'string' ? document.getElementById(selectId) : selectId;
  if (!selectEl) return null;
  const key = selectEl.id || selectEl;
  if (rsDropdownRegistry.has(key)) {
    const existing = rsDropdownRegistry.get(key);
    existing.sync();
    return existing;
  }

  if (!rsDropdownGlobalsBound) {
    rsDropdownGlobalsBound = true;
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.rs-select-wrapper') && !e.target.closest('.rs-select-menu')) {
        closeAllResourcesDropdowns();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        let hadOpen = false;
        rsDropdownRegistry.forEach((ctrl) => {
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
      if (e.target && e.target.nodeType === 1 && (e.target.closest('.rs-select-menu') || e.target.classList.contains('rs-select-menu'))) {
        return;
      }
      closeAllResourcesDropdowns();
    }, true);
    window.addEventListener('resize', () => {
      closeAllResourcesDropdowns();
    });
  }

  const isModalSelect = Boolean(selectEl.closest('#resourceModal')) || selectEl.dataset.rsVariant === 'modal';
  const wrapper = document.createElement('div');
  wrapper.className = [
    'rs-select-wrapper',
    selectEl.classList.contains('w-full') ? 'w-full' : '',
    isModalSelect ? 'rs-select-modal' : ''
  ].filter(Boolean).join(' ');

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'rs-select-trigger rounded-none font-semibold';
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
    <span class="rs-select-label min-w-0 flex-1 truncate text-left"></span>
    <i data-lucide="chevron-down" stroke-width="1.75" class="rs-select-chevron w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true"></i>
  `;

  const menu = document.createElement('div');
  menu.className = 'rs-select-menu rounded-none hidden';
  menu.setAttribute('role', 'listbox');
  if (selectEl.id) menu.dataset.rsFor = selectEl.id;

  const searchWrap = document.createElement('div');
  searchWrap.className = 'rs-select-search-wrap hidden';
  searchWrap.innerHTML = `
    <i data-lucide="search" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true"></i>
    <input type="text" class="rs-select-search-input" placeholder="Filter options..." aria-label="Filter options" autocomplete="off">
  `;
  const searchInput = searchWrap.querySelector('.rs-select-search-input');

  const optionsListEl = document.createElement('div');
  optionsListEl.className = 'rs-select-options custom-scrollbar';

  const emptyEl = document.createElement('div');
  emptyEl.className = 'rs-select-empty hidden';
  emptyEl.textContent = 'No matching options found.';

  menu.appendChild(searchWrap);
  menu.appendChild(optionsListEl);

  selectEl.parentNode.insertBefore(wrapper, selectEl);
  wrapper.appendChild(selectEl);
  wrapper.appendChild(trigger);
  document.body.appendChild(menu);

  selectEl.classList.add('rs-select-native-hidden');
  selectEl.tabIndex = -1;
  selectEl.setAttribute('aria-hidden', 'true');

  let closeTimer = null;

  function applyFilter(queryText = '') {
    const q = String(queryText || '').trim().toLowerCase();
    const optionBtns = Array.from(optionsListEl.querySelectorAll('.rs-select-option'));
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
    const labelEl = trigger.querySelector('.rs-select-label');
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
      btn.className = `rs-select-option${isSelected ? ' is-selected' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.dataset.value = opt.value;
      btn.dataset.searchText = opt.textContent;
      btn.title = opt.textContent;
      btn.innerHTML = `
        <span class="min-w-0 text-left leading-snug">${escapeRsHtml(opt.textContent)}</span>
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
      ? Math.min(Math.max(Math.round(triggerRect.width), 340), maxAllowedWidth)
      : Math.min(320, maxAllowedWidth);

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
    closeAllResourcesDropdowns(key);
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
      const selectedBtn = optionsListEl.querySelector('.rs-select-option.is-selected');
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
    const options = Array.from(optionsListEl.querySelectorAll('.rs-select-option:not(.hidden)'));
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
        const firstMatch = optionsListEl.querySelector('.rs-select-option:not(.hidden)');
        if (firstMatch) firstMatch.click();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const firstMatch = optionsListEl.querySelector('.rs-select-option:not(.hidden)');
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
  rsDropdownRegistry.set(key, controller);
  sync();
  return controller;
}
window.enhanceResourcesSelect = enhanceResourcesSelect;

window.syncResourcesSelect = function(selectId) {
  const key = typeof selectId === 'string' ? selectId : (selectId && selectId.id);
  if (key && rsDropdownRegistry.has(key)) {
    rsDropdownRegistry.get(key).sync();
  } else {
    enhanceResourcesSelect(selectId);
  }
};

function changeResourcePage(delta) {
  const totalPages = Math.ceil(currentFilteredResources.length / resourcePageSize) || 1;
  const newPage = currentResourcePage + delta;
  if (newPage >= 1 && newPage <= totalPages) {
    currentResourcePage = newPage;
    renderResourcesTable(currentFilteredResources, false);
  }
}

function goToResourcePage(page) {
  const totalPages = Math.ceil(currentFilteredResources.length / resourcePageSize) || 1;
  if (page >= 1 && page <= totalPages) {
    currentResourcePage = page;
    renderResourcesTable(currentFilteredResources, false);
  }
}

window.changeResourcePage = changeResourcePage;
window.goToResourcePage = goToResourcePage;

function toggleSelectResource(checkbox, id) {
  if (!Array.isArray(window.selectedArchivedResourceIds)) window.selectedArchivedResourceIds = [];
  const numId = Number(id);
  if (checkbox && checkbox.checked) {
    if (!window.selectedArchivedResourceIds.includes(numId)) {
      window.selectedArchivedResourceIds.push(numId);
    }
  } else {
    window.selectedArchivedResourceIds = window.selectedArchivedResourceIds.filter(item => Number(item) !== numId);
  }
  updateBulkDeleteToolbar();
}

function toggleSelectAllArchivedResources(selectAllCheckbox) {
  if (!Array.isArray(window.selectedArchivedResourceIds)) window.selectedArchivedResourceIds = [];
  const archivedRes = currentFilteredResources.filter(r => String(r.status || '').toLowerCase() === 'archived');

  if (selectAllCheckbox && selectAllCheckbox.checked) {
    archivedRes.forEach(r => {
      if (!window.selectedArchivedResourceIds.includes(Number(r.id))) {
        window.selectedArchivedResourceIds.push(Number(r.id));
      }
    });
  } else {
    const pageIds = archivedRes.map(r => Number(r.id));
    window.selectedArchivedResourceIds = window.selectedArchivedResourceIds.filter(id => !pageIds.includes(Number(id)));
  }

  const rowCheckboxes = document.querySelectorAll('.archive-resource-checkbox');
  rowCheckboxes.forEach(cb => {
    cb.checked = !!(selectAllCheckbox && selectAllCheckbox.checked);
  });

  updateBulkDeleteToolbar();
}

function updateBulkDeleteToolbar() {
  const bulkBtn = document.getElementById('bulkDeleteBtn');
  const countEl = document.getElementById('selectedCount');
  const selectAllCb = document.getElementById('selectAllArchivedResources');

  const selectedCount = (window.selectedArchivedResourceIds || []).length;

  if (countEl) countEl.textContent = selectedCount;

  if (bulkBtn) {
    const isArchivedTab = window.currentResourceTab === 'archived';
    const shouldShow = isArchivedTab && selectedCount > 0;
    bulkBtn.classList.toggle('hidden', !shouldShow);
    bulkBtn.classList.toggle('inline-flex', shouldShow);
  }

  if (selectAllCb && window.currentResourceTab === 'archived') {
    const archivedRes = currentFilteredResources.filter(r => String(r.status || '').toLowerCase() === 'archived');
    if (archivedRes.length > 0) {
      const allSelected = archivedRes.every(r => (window.selectedArchivedResourceIds || []).includes(Number(r.id)));
      selectAllCb.checked = allSelected;
    } else {
      selectAllCb.checked = false;
    }
  }
}

window.toggleSelectResource = toggleSelectResource;
window.toggleSelectAllArchivedResources = toggleSelectAllArchivedResources;
window.updateBulkDeleteToolbar = updateBulkDeleteToolbar;

function getModuleBadgeClass(moduleName) {
  const lower = String(moduleName || '').toLowerCase();
  if (lower.includes('user')) return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/70';
  if (lower.includes('citizen')) return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70';
  if (lower.includes('education') || lower.includes('scholarship')) return 'bg-[#EFF6FF] text-[#1E3A8A] border-[#1E3A8A]/20 dark:bg-sky-950/60 dark:text-[#93C5FD] dark:border-sky-800/70';
  if (lower.includes('health')) return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70';
  if (lower.includes('bplo') || lower.includes('permit')) return 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/70';
  if (lower.includes('drrm') || lower.includes('emergency')) return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70';
  if (lower.includes('report') || lower.includes('analytic')) return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70';
  if (lower.includes('archive')) return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70';
  return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
}

function renderResourcesTable(dataToRender = systemResources, resetPage = true) {
  currentFilteredResources = dataToRender;
  if (resetPage) currentResourcePage = 1;

  const tableBody = document.getElementById('resourceTableBody');
  const emptyState = document.getElementById('emptyTableState');
  const paginationFooter = document.getElementById('resourcePaginationFooter');
  const checkboxTh = document.getElementById('checkboxTh');
  const selectAllCb = document.getElementById('selectAllArchivedResources');

  if (!tableBody) return;

  const isArchivedTab = window.currentResourceTab === 'archived';
  if (checkboxTh) {
    if (isArchivedTab) {
      checkboxTh.classList.remove('hidden');
    } else {
      checkboxTh.classList.add('hidden');
      if (selectAllCb) selectAllCb.checked = false;
    }
  }

  tableBody.innerHTML = '';

  if (dataToRender.length === 0) {
    if (emptyState) emptyState.classList.remove('hidden');
    if (paginationFooter) paginationFooter.classList.add('hidden');
    if (window.initLucideIcons && emptyState) window.initLucideIcons(emptyState);
    else if (window.lucide?.createIcons && emptyState) window.lucide.createIcons({ nodes: [emptyState] });
    updateResourceMetrics();
    updateBulkDeleteToolbar();
    return;
  } else {
    if (emptyState) emptyState.classList.add('hidden');
    if (paginationFooter) paginationFooter.classList.remove('hidden');
  }

  const totalPages = Math.ceil(dataToRender.length / resourcePageSize) || 1;
  if (currentResourcePage > totalPages) currentResourcePage = totalPages;

  const startIdx = (currentResourcePage - 1) * resourcePageSize;
  const endIdx = Math.min(startIdx + resourcePageSize, dataToRender.length);
  const pageItems = dataToRender.slice(startIdx, endIdx);

  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canEdit = isSuperAdmin || grantedActions.includes('EDIT');
  const canDelete = isSuperAdmin || grantedActions.includes('DELETE');

  pageItems.forEach(res => {
    const resName = normalizeResourceLabel(res.name || '');
    const resModule = normalizeResourceLabel(res.module || '');
    const resDesc = normalizeResourceLabel(res.desc || '');
    const resRoute = String(res.route || '');

    const normStatus = String(res.status || 'Active').trim().toLowerCase();
    const displayStatus = normStatus === 'archived'
      ? 'Archived'
      : (normStatus === 'inactive' ? 'Inactive' : 'Active');

    const isChecked = normStatus === 'active';
    const isArchived = normStatus === 'archived';
    const isItemSelected = (window.selectedArchivedResourceIds || []).includes(Number(res.id));

    const badgeStyle = getModuleBadgeClass(resModule);

    let statusStyles = 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    if (normStatus === 'active') {
      statusStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80';
    } else if (isArchived) {
      statusStyles = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80';
    }

    const checkboxTdHtml = isArchivedTab ? `
      <td class="py-3.5 px-4 text-center border-b border-slate-100 dark:border-slate-800/60 align-middle">
        <input
          type="checkbox"
          ${isItemSelected ? 'checked' : ''}
          onchange="toggleSelectResource(this, ${Number(res.id)})"
          aria-label="Select resource ${escapeRsHtml(resName)}"
          class="archive-resource-checkbox rounded-none border-slate-300 dark:border-slate-600 accent-[#1E3A8A] cursor-pointer"
        >
      </td>
    ` : '';

    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors group';
    tr.innerHTML = `
      ${checkboxTdHtml}
      <td class="py-3.5 px-4 border-b border-slate-100 dark:border-slate-800/60 align-middle">
        <div class="space-y-1">
          <span class="font-semibold text-slate-900 dark:text-slate-100 text-xs tracking-tight block">${escapeRsHtml(resName)}</span>
          ${resRoute ? `<code class="text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/70 px-1.5 py-0.5 rounded-none border border-slate-200/80 dark:border-slate-700 block max-w-xs truncate" title="${escapeRsHtml(resRoute)}">${escapeRsHtml(resRoute)}</code>` : ''}
        </div>
      </td>

      <td class="py-3.5 px-4 border-b border-slate-100 dark:border-slate-800/60 align-middle whitespace-nowrap">
        <span class="inline-block px-2.5 py-1 rounded-none text-[10px] font-bold border ${badgeStyle}">
          ${escapeRsHtml(resModule)}
        </span>
      </td>

      <td class="py-3.5 px-4 max-w-xs border-b border-slate-100 dark:border-slate-800/60 align-middle">
        ${resDesc
          ? `<p class="text-xs text-slate-600 dark:text-slate-300 font-normal leading-relaxed">${escapeRsHtml(resDesc)}</p>`
          : `<span class="italic text-[11px] text-slate-400 dark:text-slate-500">No description</span>`}
      </td>

      <td class="py-3.5 px-4 text-center border-b border-slate-100 dark:border-slate-800/60 align-middle whitespace-nowrap">
        <span class="inline-flex items-center justify-center px-2.5 py-1 rounded-none text-[10px] font-bold uppercase tracking-wide border ${statusStyles}">
          ${escapeRsHtml(displayStatus)}
        </span>
      </td>

      <td class="py-3.5 px-4 text-[11px] font-normal text-slate-500 dark:text-slate-400 font-mono tabular-nums border-b border-slate-100 dark:border-slate-800/60 align-middle whitespace-nowrap">
        ${escapeRsHtml(res.created_at || '—')}
      </td>

      <td class="py-3.5 px-4 text-[11px] font-normal text-slate-500 dark:text-slate-400 font-mono tabular-nums border-b border-slate-100 dark:border-slate-800/60 align-middle whitespace-nowrap">
        ${escapeRsHtml(res.updated_at || '—')}
      </td>

      <td class="py-3.5 px-4 text-right border-b border-slate-100 dark:border-slate-800/60 align-middle whitespace-nowrap">
        <div class="inline-flex items-center justify-end gap-2">
          ${canEdit ? `
          ${!isArchived ? `
          <!-- Status Switch Toggle -->
          <label
            tabindex="0"
            aria-label="${isChecked ? 'Deactivate Resource' : 'Activate Resource'}"
            data-popover-title="${isChecked ? 'Deactivate Resource' : 'Activate Resource'}"
            data-popover-subtitle="${escapeRsHtml(resName)} • Status: ${escapeRsHtml(displayStatus)}"
            data-popover-tone="${isChecked ? 'emerald' : 'navy'}"
            data-popover-icon="power"
            class="rs-action-popover-trigger relative inline-flex items-center cursor-pointer select-none"
          >
            <input
              type="checkbox"
              ${isChecked ? 'checked' : ''}
              onchange="toggleResourceStatus(${Number(res.id)})"
              class="sr-only peer"
            >
            <div class="w-8 h-4.5 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#1E3A8A]/25 dark:peer-focus:ring-[#93C5FD]/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:after:border-slate-600 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-emerald-600"></div>
          </label>

          <!-- Edit Button (Royal Navy) -->
          <button
            type="button"
            onclick="openEditResourceModal(${Number(res.id)})"
            aria-label="Edit Resource"
            data-popover-title="Edit Resource"
            data-popover-subtitle="${escapeRsHtml(resName)} • ${escapeRsHtml(resModule)}"
            data-popover-tone="navy"
            data-popover-icon="square-pen"
            class="rs-action-popover-trigger rs-action-btn-navy w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer border-[#1E3A8A]/25 bg-[#EFF6FF] text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white dark:border-sky-800/80 dark:bg-sky-950/50 dark:text-[#93C5FD] dark:hover:bg-sky-600 dark:hover:text-white"
          >
            <i data-lucide="square-pen" stroke-width="1.75" class="w-3.5 h-3.5 pointer-events-none" aria-hidden="true"></i>
          </button>

          <!-- Archive Button -->
          <button
            type="button"
            onclick="openArchiveResourceModal(${Number(res.id)})"
            aria-label="Archive Resource"
            data-popover-title="Archive Resource"
            data-popover-subtitle="${escapeRsHtml(resName)}"
            data-popover-tone="amber"
            data-popover-icon="archive"
            class="rs-action-popover-trigger rs-action-btn-amber w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-600 hover:text-white dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-400 dark:hover:bg-amber-600 dark:hover:text-white"
          >
            <i data-lucide="archive" stroke-width="1.75" class="w-3.5 h-3.5 pointer-events-none" aria-hidden="true"></i>
          </button>
          ` : `
          <!-- Restore Button -->
          <button
            type="button"
            onclick="restoreResource(${Number(res.id)})"
            aria-label="Restore Resource"
            data-popover-title="Restore Resource"
            data-popover-subtitle="${escapeRsHtml(resName)} • Move to Active"
            data-popover-tone="emerald"
            data-popover-icon="rotate-ccw"
            class="rs-action-popover-trigger rs-action-btn-emerald w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white dark:border-emerald-800/80 dark:bg-emerald-950/40 dark:text-emerald-400 dark:hover:bg-emerald-600 dark:hover:text-white"
          >
            <i data-lucide="rotate-ccw" stroke-width="1.75" class="w-3.5 h-3.5 pointer-events-none" aria-hidden="true"></i>
          </button>

          ${canDelete ? `
          <!-- Permanent Delete Button -->
          <button
            type="button"
            onclick="openDeleteConfirmModal(${Number(res.id)})"
            aria-label="Delete Permanently"
            data-popover-title="Delete Permanently"
            data-popover-subtitle="${escapeRsHtml(resName)} • Remove Record"
            data-popover-tone="rose"
            data-popover-icon="trash-2"
            class="rs-action-popover-trigger rs-action-btn-rose w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white dark:border-rose-800/80 dark:bg-rose-950/40 dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white"
          >
            <i data-lucide="trash-2" stroke-width="1.75" class="w-3.5 h-3.5 pointer-events-none" aria-hidden="true"></i>
          </button>
          ` : ''}
          `}` : `<span class="text-[10px] text-slate-400 dark:text-slate-500 font-semibold italic">Read-only</span>`}
        </div>
      </td>
    `;

    tableBody.appendChild(tr);
  });

  // Update Pagination UI
  const startEl = document.getElementById('resourcePaginationStart');
  const endEl = document.getElementById('resourcePaginationEnd');
  const totalEl = document.getElementById('resourcePaginationTotal');
  const container = document.getElementById('resourcePaginationControls');

  if (startEl) startEl.textContent = dataToRender.length > 0 ? (startIdx + 1) : 0;
  if (endEl) endEl.textContent = endIdx;
  if (totalEl) totalEl.textContent = dataToRender.length;

  if (container) {
    const isPrevDisabled = currentResourcePage <= 1 || dataToRender.length === 0;
    const isNextDisabled = currentResourcePage >= totalPages || dataToRender.length === 0;

    let html = `
      <button type="button" class="${isPrevDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition cursor-pointer'}"
              ${isPrevDisabled ? 'disabled' : ''} onclick="goToResourcePage(${currentResourcePage - 1})" aria-label="Previous Page">
        <i data-lucide="chevron-left" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
      </button>
    `;

    if (dataToRender.length === 0) {
      html += `
        <button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/50 border border-[#1E3A8A]/25 dark:border-sky-700/60 z-10 cursor-default" disabled>1</button>
      `;
    } else {
      let pages = [];
      if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
      } else if (currentResourcePage <= 4) {
        pages = [1, 2, 3, 4, 5, '...', totalPages];
      } else if (currentResourcePage >= totalPages - 3) {
        pages = [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
      } else {
        pages = [1, '...', currentResourcePage - 1, currentResourcePage, currentResourcePage + 1, '...', totalPages];
      }

      pages.forEach(p => {
        if (p === '...') {
          html += `<span class="px-3.5 py-1.5 text-xs font-medium text-slate-400 dark:text-slate-500 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 select-none">...</span>`;
        } else if (p === currentResourcePage) {
          html += `<button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/50 border border-[#1E3A8A]/25 dark:border-sky-700/60 z-10 cursor-default" aria-current="page">${p}</button>`;
        } else {
          html += `<button type="button" class="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer" onclick="goToResourcePage(${p})">${p}</button>`;
        }
      });
    }

    html += `
      <button type="button" class="${isNextDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer'}"
              ${isNextDisabled ? 'disabled' : ''} onclick="goToResourcePage(${currentResourcePage + 1})" aria-label="Next Page">
        <i data-lucide="chevron-right" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
      </button>
    `;

    container.innerHTML = html;
    if (window.initLucideIcons) window.initLucideIcons(container);
    else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [container] });
  }

  if (window.initLucideIcons) window.initLucideIcons(tableBody);
  else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [tableBody] });

  updateResourceMetrics();
  updateBulkDeleteToolbar();
}

async function restoreResource(id) {
  if (typeof updateResourceStatusInDb === 'function') {
    await updateResourceStatusInDb(id, 'Active');
  }
}
window.restoreResource = restoreResource;

// UPDATE METRIC CARDS
function updateResourceMetrics() {
  const totalEl = document.getElementById('metricTotalResources');
  const activeEl = document.getElementById('metricActiveResources');
  const inactiveEl = document.getElementById('metricInactiveResources');

  if (totalEl) totalEl.textContent = systemResources.length;

  const activeCount = systemResources.filter(r => String(r.status || '').trim().toLowerCase() === 'active').length;
  if (activeEl) activeEl.textContent = activeCount;

  const inactiveCount = systemResources.filter(r => String(r.status || '').trim().toLowerCase() !== 'active').length;
  if (inactiveEl) inactiveEl.textContent = inactiveCount;
}

window.renderResourcesTable = renderResourcesTable;
