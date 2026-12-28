// Shared UI Enhancers for Citizen Directory & Citizen Account:
// Label normalization, newest-first sorting, fixed-portal dropdowns, Lucide & floating popovers
(function () {
  const dropdownRegistry = new Map();
  let activeDropdownState = null;

  function escapeCitizenHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeCitizenLabel(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/\bEuducation\b/gi, 'Education')
      .replace(/\bEudcation\b/gi, 'Education')
      .replace(/\bSchoolarship\b/gi, 'Scholarship')
      .replace(/\bAdminmistrator\b/gi, 'Administrator')
      .replace(/\bAdiministrator\b/gi, 'Administrator');
  }

  function extractCitizenNumericId(item) {
    if (!item) return 0;
    if (item.db_id !== undefined && item.db_id !== null && !Number.isNaN(Number(item.db_id))) {
      return Number(item.db_id);
    }
    const raw = String(item.id || '');
    const digits = raw.replace(/\D+/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }

  function sortCitizensNewestFirst(list) {
    if (!Array.isArray(list)) return [];
    return [...list].sort((a, b) => {
      const rawA = a && (a.created_at || a.regDate || a.updated_at) ? String(a.created_at || a.regDate || a.updated_at).replace(' ', 'T') : '';
      const rawB = b && (b.created_at || b.regDate || b.updated_at) ? String(b.created_at || b.regDate || b.updated_at).replace(' ', 'T') : '';
      const timeA = rawA ? Date.parse(rawA) : NaN;
      const timeB = rawB ? Date.parse(rawB) : NaN;
      const hasA = !Number.isNaN(timeA);
      const hasB = !Number.isNaN(timeB);
      if (hasA && hasB && timeA !== timeB) return timeB - timeA;
      if (hasB !== hasA) return hasB ? 1 : -1;
      return extractCitizenNumericId(b) - extractCitizenNumericId(a);
    });
  }

  function initCitizenLucideIcons(root) {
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

  function ensureCitizenPopover() {
    let pop = document.getElementById('citActionFloatingPopover');
    if (pop) return pop;

    pop = document.createElement('div');
    pop.id = 'citActionFloatingPopover';
    pop.setAttribute('role', 'tooltip');
    pop.className = 'fixed z-[100080] pointer-events-none hidden opacity-0 translate-y-1 transition-all duration-150 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-none shadow-lg px-2.5 py-1.5 min-w-[140px] max-w-[230px]';
    pop.innerHTML = `
      <div id="citPopoverTitle" class="text-[11px] font-semibold text-slate-900 dark:text-slate-100 leading-tight"></div>
      <div id="citPopoverSub" class="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 leading-tight"></div>
    `;
    document.body.appendChild(pop);
    return pop;
  }

  function positionCitizenPopover(trigger, pop) {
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

  function hideCitizenPopovers() {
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
    const pop = document.getElementById('citActionFloatingPopover');
    if (pop) {
      pop.classList.remove('opacity-100', 'translate-y-0');
      pop.classList.add('opacity-0', 'translate-y-1', 'hidden');
    }
  }

  function showCitizenPopover(trigger) {
    if (!trigger) return;
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    activeTrigger = trigger;

    const pop = ensureCitizenPopover();
    const title = trigger.getAttribute('data-popover-title') || '';
    const sub = trigger.getAttribute('data-popover-sub') || '';
    const titleEl = pop.querySelector('#citPopoverTitle');
    const subEl = pop.querySelector('#citPopoverSub');
    if (titleEl) titleEl.textContent = title;
    if (subEl) {
      subEl.textContent = sub;
      subEl.classList.toggle('hidden', !sub);
    }

    pop.classList.remove('hidden');
    rafId = requestAnimationFrame(() => {
      rafId = null;
      if (activeTrigger !== trigger) return;
      positionCitizenPopover(trigger, pop);
      pop.classList.remove('opacity-0', 'translate-y-1');
      pop.classList.add('opacity-100', 'translate-y-0');
    });
  }

  function initCitizenPopovers() {
    if (window.__citizenPopoversInitialized) return;
    window.__citizenPopoversInitialized = true;

    document.addEventListener('pointerover', (e) => {
      const trigger = e.target.closest('.cit-action-popover-trigger');
      if (!trigger) return;
      if (activeTrigger === trigger) return;
      if (showTimer) clearTimeout(showTimer);
      showTimer = setTimeout(() => {
        showTimer = null;
        showCitizenPopover(trigger);
      }, 120);
    });

    document.addEventListener('pointerout', (e) => {
      const trigger = e.target.closest('.cit-action-popover-trigger');
      if (!trigger) return;
      if (trigger.contains(e.relatedTarget)) return;
      if (showTimer) {
        clearTimeout(showTimer);
        showTimer = null;
      }
      hideTimer = setTimeout(hideCitizenPopovers, 80);
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('.cit-action-popover-trigger')) {
        hideCitizenPopovers();
      }
      if (!e.target.closest('.cit-select-wrapper') && !e.target.closest('.cit-select-menu')) {
        closeAllCitizenDropdowns();
      }
    }, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        hideCitizenPopovers();
        closeAllCitizenDropdowns();
      }
    });

    window.addEventListener('scroll', hideCitizenPopovers, true);
    window.addEventListener('blur', hideCitizenPopovers);
  }

  // ---- FIXED-PORTAL DROPDOWNS ----
  function closeCitizenDropdownMenu(state, immediate = false) {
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

  function closeAllCitizenDropdowns(exceptState = null) {
    dropdownRegistry.forEach((state) => {
      if (!document.body.contains(state.wrapper)) {
        if (state.menu && state.menu.parentNode) state.menu.parentNode.removeChild(state.menu);
        dropdownRegistry.delete(state.key);
        return;
      }
      if (state !== exceptState) closeCitizenDropdownMenu(state, true);
    });
  }

  function positionCitizenDropdownMenu(state) {
    const { trigger, menu, options } = state;
    const rect = trigger.getBoundingClientRect();
    const margin = 8;
    const menuMaxH = 240;
    const minW = options && options.compact ? 160 : 190;
    const width = Math.max(rect.width, minW);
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

  function buildCitizenDropdownOptions(state) {
    const { select, optionsContainer, searchWrap, searchInput, triggerLabel, options } = state;
    const allOpts = Array.from(select.options);
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    if (searchWrap) {
      searchWrap.classList.toggle('hidden', allOpts.length <= 6);
    }

    optionsContainer.innerHTML = '';
    const matched = allOpts.filter((opt) => {
      if (options && options.skipEmptyInMenu && opt.value === '') return false;
      return !query || opt.textContent.toLowerCase().includes(query);
    });

    if (matched.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cit-select-empty';
      empty.textContent = 'No matching option found';
      optionsContainer.appendChild(empty);
    } else {
      matched.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isSel = opt.value === select.value && !(options && options.skipEmptyInMenu);
        btn.className = 'cit-select-option' + (isSel ? ' is-selected' : '');
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
        btn.title = opt.textContent;
        btn.innerHTML = `<span class="truncate">${escapeCitizenHtml(opt.textContent)}</span>`;
        if (isSel) {
          btn.innerHTML += '<i data-lucide="check" stroke-width="2" class="w-3.5 h-3.5 shrink-0 text-[#1E3A8A] dark:text-blue-300"></i>';
        }
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          select.value = opt.value;
          triggerLabel.textContent = (options && options.placeholderLabel) ? options.placeholderLabel : opt.textContent;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          if (typeof select.onchange === 'function' && !(options && options.suppressDuplicateOnchange)) {
            // HTML inline onchange already fires on native Event('change')
          }
          buildCitizenDropdownOptions(state);
          closeCitizenDropdownMenu(state);
        });
        optionsContainer.appendChild(btn);
      });
    }

    const selectedOpt = select.options[select.selectedIndex];
    triggerLabel.textContent = (options && options.placeholderLabel && select.value === '')
      ? options.placeholderLabel
      : (selectedOpt ? selectedOpt.textContent : 'Select option');
    initCitizenLucideIcons(optionsContainer);
  }

  let uidCounter = 0;
  function enhanceCitizenSelectEl(select, options = {}) {
    if (!select) return;
    if (select.dataset.citEnhancedKey && dropdownRegistry.has(select.dataset.citEnhancedKey)) {
      buildCitizenDropdownOptions(dropdownRegistry.get(select.dataset.citEnhancedKey));
      return;
    }

    const key = select.id || `cit-select-${++uidCounter}`;
    select.dataset.citEnhancedKey = key;

    const wrapper = document.createElement('div');
    wrapper.className = 'cit-select-wrapper ' + (options.compact ? 'cit-select-compact' : 'w-full');
    select.parentNode.insertBefore(wrapper, select);
    wrapper.appendChild(select);
    select.classList.add('cit-select-native-hidden');
    select.tabIndex = -1;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'cit-select-trigger rounded-none';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const triggerLabel = document.createElement('span');
    triggerLabel.className = 'truncate text-left flex-1';

    const chevron = document.createElement('span');
    chevron.className = 'cit-select-chevron shrink-0 text-slate-400 dark:text-slate-500 flex items-center';
    chevron.innerHTML = '<i data-lucide="chevron-down" stroke-width="1.75" class="w-3.5 h-3.5"></i>';

    trigger.appendChild(triggerLabel);
    trigger.appendChild(chevron);
    wrapper.appendChild(trigger);

    const menu = document.createElement('div');
    menu.className = 'cit-select-menu rounded-none hidden';
    menu.setAttribute('role', 'listbox');

    const searchWrap = document.createElement('div');
    searchWrap.className = 'cit-select-search-wrap hidden';
    searchWrap.innerHTML = '<i data-lucide="search" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>';
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.className = 'cit-select-search-input';
    searchInput.placeholder = 'Filter options...';
    searchWrap.appendChild(searchInput);

    const optionsContainer = document.createElement('div');
    optionsContainer.className = 'cit-select-options custom-scrollbar';

    menu.appendChild(searchWrap);
    menu.appendChild(optionsContainer);
    document.body.appendChild(menu);

    const state = { key, select, wrapper, trigger, triggerLabel, menu, searchWrap, searchInput, optionsContainer, options };
    dropdownRegistry.set(key, state);

    searchInput.addEventListener('input', () => buildCitizenDropdownOptions(state));
    searchInput.addEventListener('click', (e) => e.stopPropagation());

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      hideCitizenPopovers();
      const isOpen = wrapper.classList.contains('is-open');
      closeAllCitizenDropdowns(state);
      if (isOpen) {
        closeCitizenDropdownMenu(state);
      } else {
        buildCitizenDropdownOptions(state);
        wrapper.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        menu.classList.remove('hidden', 'is-closing');
        positionCitizenDropdownMenu(state);
        menu.classList.add('is-opening');
        activeDropdownState = state;
        if (!searchWrap.classList.contains('hidden')) {
          setTimeout(() => searchInput.focus(), 40);
        }
      }
    });

    select.addEventListener('change', () => buildCitizenDropdownOptions(state));
    buildCitizenDropdownOptions(state);
    initCitizenLucideIcons(wrapper);
    initCitizenLucideIcons(searchWrap);
  }

  function enhanceCitizenSelect(selectId, options = {}) {
    const el = document.getElementById(selectId);
    if (el) enhanceCitizenSelectEl(el, options);
  }

  function syncCitizenSelectUI(selectId) {
    const el = document.getElementById(selectId);
    if (!el || !el.dataset.citEnhancedKey) return;
    const state = dropdownRegistry.get(el.dataset.citEnhancedKey);
    if (state) buildCitizenDropdownOptions(state);
  }

  function pruneCitizenDropdownMenus() {
    dropdownRegistry.forEach((state, key) => {
      if (!document.body.contains(state.wrapper)) {
        if (state.menu && state.menu.parentNode) state.menu.parentNode.removeChild(state.menu);
        dropdownRegistry.delete(key);
      }
    });
  }

  window.escapeCitizenHtml = escapeCitizenHtml;
  window.normalizeCitizenLabel = normalizeCitizenLabel;
  window.sortCitizensNewestFirst = sortCitizensNewestFirst;
  window.initCitizenLucideIcons = initCitizenLucideIcons;
  window.hideCitizenPopovers = hideCitizenPopovers;
  window.initCitizenPopovers = initCitizenPopovers;
  window.enhanceCitizenSelect = enhanceCitizenSelect;
  window.enhanceCitizenSelectEl = enhanceCitizenSelectEl;
  window.syncCitizenSelectUI = syncCitizenSelectUI;
  window.closeAllCitizenDropdowns = closeAllCitizenDropdowns;
  window.pruneCitizenDropdownMenus = pruneCitizenDropdownMenus;
})();
