// Shared UI Enhancers for Audit Logs System:
// Label normalization, newest-first ordering, fixed-portal dropdowns, Lucide & floating popovers
(function () {
  const dropdownRegistry = new Map();
  let activeDropdownState = null;

  function escapeAuditHtml(str) {
    if (typeof window.escapeHtml === 'function') return window.escapeHtml(str);
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeAuditLabel(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/\bEuducation\b/gi, 'Education')
      .replace(/\bEudcation\b/gi, 'Education')
      .replace(/\bSchoolarship\b/gi, 'Scholarship')
      .replace(/\bAdminmistrator\b/gi, 'Administrator')
      .replace(/\bAdiministrator\b/gi, 'Administrator');
  }

  function sortAuditLogsNewestFirst(list, dateField = 'created_at', idField = 'audit_id') {
    if (!Array.isArray(list)) return [];
    return [...list].sort((a, b) => {
      const rawA = a && a[dateField] ? String(a[dateField]).replace(' ', 'T') : '';
      const rawB = b && b[dateField] ? String(b[dateField]).replace(' ', 'T') : '';
      const timeA = rawA ? Date.parse(rawA) : NaN;
      const timeB = rawB ? Date.parse(rawB) : NaN;
      const hasA = !Number.isNaN(timeA);
      const hasB = !Number.isNaN(timeB);
      if (hasA && hasB && timeA !== timeB) return timeB - timeA;
      if (hasB !== hasA) return hasB ? 1 : -1;
      return (Number(b && b[idField]) || 0) - (Number(a && a[idField]) || 0);
    });
  }

  function initAuditLucideIcons(root) {
    const target = root || document;
    if (typeof window.initLucideIcons === 'function') {
      window.initLucideIcons(target);
    } else if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons(root ? { nodes: [root] } : undefined);
    }
  }

  // ---- FLOATING POPOVERS ----
  let activeTrigger = null;
  let showTimer = null;
  let hideTimer = null;
  let rafId = null;

  function ensureAuditPopover() {
    let pop = document.getElementById('auActionFloatingPopover');
    if (pop) return pop;

    pop = document.createElement('div');
    pop.id = 'auActionFloatingPopover';
    pop.setAttribute('role', 'tooltip');
    pop.className = 'fixed z-[100080] pointer-events-none hidden opacity-0 translate-y-1 transition-all duration-150 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-none shadow-lg px-2.5 py-1.5 min-w-[140px] max-w-[230px]';
    pop.innerHTML = `
      <div id="auPopoverTitle" class="text-[11px] font-semibold text-slate-900 dark:text-slate-100 leading-tight"></div>
      <div id="auPopoverSub" class="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 leading-tight"></div>
    `;
    document.body.appendChild(pop);
    return pop;
  }

  function positionAuditPopover(trigger, pop) {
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

  function hideAuditPopovers() {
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
    const pop = document.getElementById('auActionFloatingPopover');
    if (pop) {
      pop.classList.remove('opacity-100', 'translate-y-0');
      pop.classList.add('opacity-0', 'translate-y-1', 'hidden');
    }
  }

  function showAuditPopover(trigger) {
    if (!trigger) return;
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    activeTrigger = trigger;

    const pop = ensureAuditPopover();
    const title = trigger.getAttribute('data-popover-title') || '';
    const sub = trigger.getAttribute('data-popover-sub') || '';
    const titleEl = pop.querySelector('#auPopoverTitle');
    const subEl = pop.querySelector('#auPopoverSub');
    if (titleEl) titleEl.textContent = title;
    if (subEl) {
      subEl.textContent = sub;
      subEl.classList.toggle('hidden', !sub);
    }

    pop.classList.remove('hidden');
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (activeTrigger !== trigger) return;
      positionAuditPopover(trigger, pop);
      pop.classList.remove('opacity-0', 'translate-y-1');
      pop.classList.add('opacity-100', 'translate-y-0');
    });
  }

  function initAuditPopovers() {
    if (window.__auditPopoversInitialized) return;
    window.__auditPopoversInitialized = true;

    document.addEventListener('pointerover', (e) => {
      const trigger = e.target.closest('.au-action-popover-trigger');
      if (!trigger) return;
      if (activeTrigger === trigger) return;
      if (showTimer) clearTimeout(showTimer);
      showTimer = setTimeout(() => {
        showTimer = null;
        showAuditPopover(trigger);
      }, 120);
    });

    document.addEventListener('pointerout', (e) => {
      const trigger = e.target.closest('.au-action-popover-trigger');
      if (!trigger) return;
      if (trigger.contains(e.relatedTarget)) return;
      if (showTimer) {
        clearTimeout(showTimer);
        showTimer = null;
      }
      hideTimer = setTimeout(hideAuditPopovers, 80);
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('.au-action-popover-trigger')) {
        hideAuditPopovers();
      }
      if (!e.target.closest('.au-select-wrapper') && !e.target.closest('.au-select-menu')) {
        closeAllAuditDropdowns();
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        hideAuditPopovers();
        closeAllAuditDropdowns();
      }
    });

    window.addEventListener('scroll', hideAuditPopovers, true);
    window.addEventListener('blur', hideAuditPopovers);
  }

  // ---- FIXED-PORTAL DROPDOWNS ----
  function closeAuditDropdownMenu(state, immediate = false) {
    if (!state) return;
    const { wrapper, trigger, menu, searchInput } = state;
    wrapper.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    if (activeDropdownState === state) activeDropdownState = null;
    if (searchInput) searchInput.value = '';
    if (menu.classList.contains('hidden')) return;

    menu.classList.remove('is-opening');
    if (immediate) {
      menu.classList.remove('is-closing');
      menu.classList.add('hidden');
      return;
    }

    menu.classList.add('is-closing');
    setTimeout(() => {
      if (!wrapper.classList.contains('is-open')) {
        menu.classList.add('hidden');
        menu.classList.remove('is-closing');
      }
    }, 180);
  }

  function closeAllAuditDropdowns(exceptState = null) {
    dropdownRegistry.forEach((state) => {
      if (state !== exceptState) closeAuditDropdownMenu(state, true);
    });
  }

  function positionAuditDropdownMenu(state) {
    const { trigger, menu } = state;
    const rect = trigger.getBoundingClientRect();
    const margin = 8;
    const menuMaxH = 240;
    const width = Math.max(rect.width, 190);
    const clampedWidth = Math.min(width, window.innerWidth - margin * 2);

    let left = rect.left;
    if (left + clampedWidth > window.innerWidth - margin) {
      left = Math.max(margin, window.innerWidth - clampedWidth - margin);
    }
    left = Math.max(margin, left);

    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const measuredH = Math.min(menu.scrollHeight || menuMaxH, menuMaxH);
    const flipUp = spaceBelow < Math.min(measuredH, 160) && spaceAbove > spaceBelow;

    menu.style.width = `${clampedWidth}px`;
    menu.style.left = `${Math.round(left)}px`;
    menu.classList.toggle('is-flip-up', flipUp);

    if (flipUp) {
      const maxH = Math.max(120, Math.min(menuMaxH, spaceAbove));
      menu.style.maxHeight = `${maxH}px`;
      menu.style.top = 'auto';
      menu.style.bottom = `${Math.round(window.innerHeight - rect.top + 4)}px`;
    } else {
      const maxH = Math.max(120, Math.min(menuMaxH, spaceBelow));
      menu.style.maxHeight = `${maxH}px`;
      menu.style.bottom = 'auto';
      menu.style.top = `${Math.round(rect.bottom + 4)}px`;
    }
  }

  function buildAuditDropdownOptions(state) {
    const { select, optionsContainer, searchWrap, searchInput, triggerLabel } = state;
    const allOpts = Array.from(select.options);
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    if (searchWrap) {
      searchWrap.classList.toggle('hidden', allOpts.length <= 6);
    }

    optionsContainer.innerHTML = '';
    const matched = allOpts.filter((opt) => !query || opt.textContent.toLowerCase().includes(query));

    if (matched.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'au-select-empty';
      empty.textContent = 'No matching option found';
      optionsContainer.appendChild(empty);
    } else {
      matched.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isSel = opt.value === select.value;
        btn.className = 'au-select-option' + (isSel ? ' is-selected' : '');
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
        btn.title = opt.textContent;
        btn.innerHTML = `<span class="truncate">${escapeAuditHtml(opt.textContent)}</span>`;
        if (isSel) {
          btn.innerHTML += '<i data-lucide="check" stroke-width="2" class="w-3.5 h-3.5 shrink-0 text-[#1E3A8A] dark:text-blue-300"></i>';
        }
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          select.value = opt.value;
          triggerLabel.textContent = opt.textContent;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          buildAuditDropdownOptions(state);
          closeAuditDropdownMenu(state);
        });
        optionsContainer.appendChild(btn);
      });
    }

    const selectedOpt = select.options[select.selectedIndex];
    triggerLabel.textContent = selectedOpt ? selectedOpt.textContent : 'Select option';
    initAuditLucideIcons(optionsContainer);
  }

  function enhanceAuditSelect(selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;
    if (dropdownRegistry.has(selectId)) {
      buildAuditDropdownOptions(dropdownRegistry.get(selectId));
      return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'au-select-wrapper w-full';
    select.parentNode.insertBefore(wrapper, select);
    wrapper.appendChild(select);
    select.classList.add('au-select-native-hidden');
    select.tabIndex = -1;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'au-select-trigger rounded-none';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const triggerLabel = document.createElement('span');
    triggerLabel.className = 'truncate text-left flex-1';

    const chevron = document.createElement('span');
    chevron.className = 'au-select-chevron shrink-0 text-slate-400 dark:text-slate-500 flex items-center';
    chevron.innerHTML = '<i data-lucide="chevron-down" stroke-width="1.75" class="w-3.5 h-3.5"></i>';

    trigger.appendChild(triggerLabel);
    trigger.appendChild(chevron);
    wrapper.appendChild(trigger);

    const menu = document.createElement('div');
    menu.className = 'au-select-menu rounded-none hidden';
    menu.setAttribute('role', 'listbox');

    const searchWrap = document.createElement('div');
    searchWrap.className = 'au-select-search-wrap hidden';
    searchWrap.innerHTML = '<i data-lucide="search" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>';
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.className = 'au-select-search-input';
    searchInput.placeholder = 'Filter options...';
    searchWrap.appendChild(searchInput);

    const optionsContainer = document.createElement('div');
    optionsContainer.className = 'au-select-options custom-scrollbar';

    menu.appendChild(searchWrap);
    menu.appendChild(optionsContainer);
    document.body.appendChild(menu);

    const state = { select, wrapper, trigger, triggerLabel, menu, searchWrap, searchInput, optionsContainer };
    dropdownRegistry.set(selectId, state);

    searchInput.addEventListener('input', () => buildAuditDropdownOptions(state));
    searchInput.addEventListener('click', (e) => e.stopPropagation());

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      hideAuditPopovers();
      const isOpen = wrapper.classList.contains('is-open');
      closeAllAuditDropdowns(state);
      if (isOpen) {
        closeAuditDropdownMenu(state);
      } else {
        buildAuditDropdownOptions(state);
        wrapper.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        menu.classList.remove('hidden', 'is-closing');
        positionAuditDropdownMenu(state);
        menu.classList.add('is-opening');
        activeDropdownState = state;
        if (!searchWrap.classList.contains('hidden')) {
          setTimeout(() => searchInput.focus(), 40);
        }
      }
    });

    select.addEventListener('change', () => buildAuditDropdownOptions(state));
    buildAuditDropdownOptions(state);
    initAuditLucideIcons(wrapper);
    initAuditLucideIcons(searchWrap);
  }

  function syncAuditSelectUI(selectId) {
    const state = dropdownRegistry.get(selectId);
    if (state) buildAuditDropdownOptions(state);
  }

  function auOpenModal(modalId, cardId = 'modalCard') {
    hideAuditPopovers();
    closeAllAuditDropdowns();
    const modal = document.getElementById(modalId);
    const card = document.getElementById(cardId);
    if (!modal) return;
    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
      if (card) {
        card.classList.remove('scale-95', 'opacity-0');
        card.classList.add('scale-100', 'opacity-100');
      }
    });
    initAuditLucideIcons(modal);
  }

  function auCloseModal(modalId, cardId = 'modalCard') {
    closeAllAuditDropdowns();
    const modal = document.getElementById(modalId);
    const card = document.getElementById(cardId);
    if (!modal) return;
    if (card) {
      card.classList.remove('scale-100', 'opacity-100');
      card.classList.add('scale-95', 'opacity-0');
    }
    setTimeout(() => {
      modal.classList.add('hidden');
    }, 150);
  }

  window.escapeAuditHtml = escapeAuditHtml;
  window.normalizeAuditLabel = normalizeAuditLabel;
  window.sortAuditLogsNewestFirst = sortAuditLogsNewestFirst;
  window.initAuditLucideIcons = initAuditLucideIcons;
  window.hideAuditPopovers = hideAuditPopovers;
  window.initAuditPopovers = initAuditPopovers;
  window.enhanceAuditSelect = enhanceAuditSelect;
  window.syncAuditSelectUI = syncAuditSelectUI;
  window.closeAllAuditDropdowns = closeAllAuditDropdowns;
  window.auOpenModal = auOpenModal;
  window.auCloseModal = auCloseModal;
})();
