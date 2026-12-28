// ACCESS CONTROL UI, PORTAL DROPDOWN, KPI STATS & MODAL RENDERING

const acDropdownRegistry = new Map();
let activeAcKpiFilter = 'ALL';
let currentAcPage = 1;
let acPageSize = 10;
let activeFilteredAcRoles = [];

const deptIconMap = {
  citizen: 'messages-square',
  permit: 'file-text',
  social: 'heart-handshake',
  health: 'heart-pulse',
  education: 'graduation-cap',
  scholarship: 'graduation-cap',
  disaster: 'alert-triangle',
  drrm: 'alert-triangle',
  finance: 'landmark',
  treasury: 'landmark',
  admin: 'building-2',
  engineering: 'hard-hat',
  infrastructure: 'hard-hat'
};

function escapeAcHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeAcLabel(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/\bAdminmistrator\b/gi, 'Administrator')
    .replace(/\bAdiministrator\b/gi, 'Administrator')
    .replace(/\bEuducation\b/gi, 'Education')
    .replace(/\bEudcation\b/gi, 'Education')
    .replace(/\bSchoolarship\b/gi, 'Scholarship');
}

function initAcLucideIcons(root) {
  const target = root || document;
  if (typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(target);
  } else if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons(root ? { nodes: [root] } : undefined);
  }
}

function getDeptIcon(name) {
  const lower = (name || '').toLowerCase();
  for (const [key, icon] of Object.entries(deptIconMap)) {
    if (lower.includes(key)) return icon;
  }
  return 'building-2';
}

// COLLISION-SAFE MODAL HELPERS
function acOpenModal(id = 'boundaryMappingModal') {
  if (!id || typeof id !== 'string') return;
  if (typeof window.hideAcPopover === 'function') window.hideAcPopover();
  closeAllAcDropdowns();

  const modal = document.getElementById(id);
  const card = id === 'boundaryMappingModal'
    ? document.getElementById('boundaryMappingModalCard')
    : (modal ? modal.querySelector('.transform') : null);
  if (!modal || !modal.classList) return;

  modal.classList.remove('opacity-0', 'pointer-events-none');
  modal.classList.add('opacity-100', 'pointer-events-auto');
  if (card && card.classList) {
    card.classList.remove('scale-95', 'opacity-0');
    card.classList.add('scale-100', 'opacity-100');
  }
  initAcLucideIcons(modal);
}

function acCloseModal(id = 'boundaryMappingModal') {
  if (!id || typeof id !== 'string') return;
  closeAllAcDropdowns();

  const modal = document.getElementById(id);
  const card = id === 'boundaryMappingModal'
    ? document.getElementById('boundaryMappingModalCard')
    : (modal ? modal.querySelector('.transform') : null);
  if (!modal || !modal.classList) return;

  modal.classList.remove('opacity-100', 'pointer-events-auto');
  modal.classList.add('opacity-0', 'pointer-events-none');
  if (card && card.classList) {
    card.classList.remove('scale-100', 'opacity-100');
    card.classList.add('scale-95', 'opacity-0');
  }
}

window.acOpenModal = acOpenModal;
window.acCloseModal = acCloseModal;
window.openModal = acOpenModal;
window.closeModal = acCloseModal;

// FIXED-PORTAL DROPDOWN
function closeAcDropdownMenu(state, immediate = false) {
  if (!state) return;
  const { wrapper, trigger, menu } = state;
  wrapper.classList.remove('is-open');
  trigger.setAttribute('aria-expanded', 'false');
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

function closeAllAcDropdowns(exceptState = null) {
  acDropdownRegistry.forEach((state) => {
    if (state !== exceptState) closeAcDropdownMenu(state, true);
  });
}

function positionAcDropdownMenu(state) {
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
  const flipUp = spaceBelow < 160 && spaceAbove > spaceBelow;

  menu.style.width = `${clampedWidth}px`;
  menu.style.left = `${Math.round(left)}px`;
  menu.classList.toggle('is-flip-up', flipUp);

  if (flipUp) {
    menu.style.maxHeight = `${Math.max(120, Math.min(menuMaxH, spaceAbove))}px`;
    menu.style.top = 'auto';
    menu.style.bottom = `${Math.round(window.innerHeight - rect.top + 4)}px`;
  } else {
    menu.style.maxHeight = `${Math.max(120, Math.min(menuMaxH, spaceBelow))}px`;
    menu.style.bottom = 'auto';
    menu.style.top = `${Math.round(rect.bottom + 4)}px`;
  }
}

function buildAcDropdownOptions(state) {
  const { select, optionsContainer, triggerLabel } = state;
  optionsContainer.innerHTML = '';

  Array.from(select.options).forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isSel = opt.value === select.value;
    btn.className = 'ac-select-option' + (isSel ? ' is-selected' : '');
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
    btn.innerHTML = `<span class="truncate">${escapeAcHtml(opt.textContent)}</span>`;
    if (isSel) {
      btn.innerHTML += '<i data-lucide="check" stroke-width="2" class="w-3.5 h-3.5 shrink-0 text-[#1E3A8A] dark:text-blue-300"></i>';
    }
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      select.value = opt.value;
      triggerLabel.textContent = opt.textContent;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      buildAcDropdownOptions(state);
      closeAcDropdownMenu(state);
    });
    optionsContainer.appendChild(btn);
  });

  const selectedOpt = select.options[select.selectedIndex];
  triggerLabel.textContent = selectedOpt ? selectedOpt.textContent : 'Select option';
  initAcLucideIcons(optionsContainer);
}

function enhanceAcSelect(selectId, opts = {}) {
  const select = document.getElementById(selectId);
  if (!select) return;
  if (acDropdownRegistry.has(selectId)) {
    buildAcDropdownOptions(acDropdownRegistry.get(selectId));
    return;
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'ac-select-wrapper w-full' + (opts.compact ? ' ac-select-compact' : '');
  select.parentNode.insertBefore(wrapper, select);
  wrapper.appendChild(select);
  select.classList.add('ac-select-native-hidden');
  select.tabIndex = -1;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'ac-select-trigger rounded-none';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');

  const triggerLabel = document.createElement('span');
  triggerLabel.className = 'truncate text-left flex-1';

  const chevron = document.createElement('span');
  chevron.className = 'ac-select-chevron shrink-0 text-slate-400 dark:text-slate-500 flex items-center';
  chevron.innerHTML = '<i data-lucide="chevron-down" stroke-width="1.75" class="w-3.5 h-3.5"></i>';

  trigger.appendChild(triggerLabel);
  trigger.appendChild(chevron);
  wrapper.appendChild(trigger);

  const menu = document.createElement('div');
  menu.className = 'ac-select-menu rounded-none hidden';
  menu.setAttribute('role', 'listbox');

  const optionsContainer = document.createElement('div');
  optionsContainer.className = 'ac-select-options custom-scrollbar';
  menu.appendChild(optionsContainer);
  document.body.appendChild(menu);

  const state = { select, wrapper, trigger, triggerLabel, menu, optionsContainer };
  acDropdownRegistry.set(selectId, state);

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (typeof window.hideAcPopover === 'function') window.hideAcPopover();
    const isOpen = wrapper.classList.contains('is-open');
    closeAllAcDropdowns(state);
    if (isOpen) {
      closeAcDropdownMenu(state);
    } else {
      buildAcDropdownOptions(state);
      wrapper.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      menu.classList.remove('hidden', 'is-closing');
      positionAcDropdownMenu(state);
      menu.classList.add('is-opening');
    }
  });

  select.addEventListener('change', () => buildAcDropdownOptions(state));
  buildAcDropdownOptions(state);
  initAcLucideIcons(wrapper);
}

function syncAcSelectUI(selectId) {
  const state = acDropdownRegistry.get(selectId);
  if (state) buildAcDropdownOptions(state);
}

// KPI CARDS & TABLE FILTERING
function setAcKpiActive(key) {
  const map = { ALL: 'cardAcTotal', GLOBAL: 'cardAcGlobal', SCOPED: 'cardAcScoped' };
  Object.keys(map).forEach((k) => {
    const el = document.getElementById(map[k]);
    if (el) el.classList.toggle('is-active', k === key);
  });
}

function getScopeTypeForRole(roleId) {
  const saved = (window.savedScopes && window.savedScopes[roleId]) || {};
  if (saved.globalMode) return 'GLOBAL';
  if (saved.deptLockin) return 'LOCKIN';
  if (saved.departmentIds && saved.departmentIds.length > 0) return 'CUSTOM';
  return 'RESTRICTED';
}

function updateAccessStats() {
  const total = scopeRoles.length;
  const globalCount = scopeRoles.filter((r) => getScopeTypeForRole(r.role_id) === 'GLOBAL').length;
  const scopedCount = total - globalCount;

  const tEl = document.getElementById('statAcTotalRoles');
  const gEl = document.getElementById('statAcGlobalRoles');
  const sEl = document.getElementById('statAcScopedRoles');
  if (tEl) tEl.innerText = `${total} Profiles`;
  if (gEl) gEl.innerText = `${globalCount} Global`;
  if (sEl) sEl.innerText = `${scopedCount} Scoped`;
}

function filterSecurityProfiles(resetPage = true) {
  if (resetPage) {
    currentAcPage = 1;
  }

  const searchEl = document.getElementById('acSearchInput');
  const scopeEl = document.getElementById('acScopeFilter');
  const q = searchEl ? searchEl.value.toLowerCase().trim() : '';
  const scopeVal = scopeEl ? scopeEl.value : 'ALL';

  const filtered = scopeRoles.filter((role) => {
    const roleName = normalizeAcLabel(role.role_name || '').toLowerCase();
    const rolePrefix = (role.role_prefix || '').toLowerCase();
    const roleDesc = normalizeAcLabel(role.description || '').toLowerCase();
    const matchesSearch = !q || roleName.includes(q) || rolePrefix.includes(q) || roleDesc.includes(q);

    const roleScope = getScopeTypeForRole(role.role_id);
    let matchesScope = true;
    if (activeAcKpiFilter === 'GLOBAL') {
      matchesScope = roleScope === 'GLOBAL';
    } else if (activeAcKpiFilter === 'SCOPED') {
      matchesScope = roleScope !== 'GLOBAL';
    }
    if (scopeVal !== 'ALL') {
      matchesScope = matchesScope && roleScope === scopeVal;
    }

    return matchesSearch && matchesScope;
  });

  renderSecurityProfilesTable(filtered);
}

function changeAcPage(targetPage) {
  if (typeof window.hideAcPopover === 'function') window.hideAcPopover();
  const totalPages = Math.ceil(activeFilteredAcRoles.length / acPageSize) || 1;
  const next = Math.max(1, Math.min(totalPages, Number(targetPage) || 1));
  currentAcPage = next;
  renderSecurityProfilesTable(activeFilteredAcRoles);
}

function changeAcPageSize(newSize) {
  if (typeof window.hideAcPopover === 'function') window.hideAcPopover();
  const parsed = parseInt(newSize, 10);
  acPageSize = [10, 25, 50].includes(parsed) ? parsed : 10;
  currentAcPage = 1;
  renderSecurityProfilesTable(activeFilteredAcRoles);
}

function filterAccessCard(key) {
  activeAcKpiFilter = key || 'ALL';
  setAcKpiActive(activeAcKpiFilter);

  const scopeEl = document.getElementById('acScopeFilter');
  if (scopeEl) {
    if (activeAcKpiFilter === 'GLOBAL') scopeEl.value = 'GLOBAL';
    else scopeEl.value = 'ALL';
    syncAcSelectUI('acScopeFilter');
  }
  filterSecurityProfiles(true);
}

function renderScopeBadgeHtml(scopeType) {
  if (scopeType === 'GLOBAL') {
    return '<span class="inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase border border-[#1E3A8A]/30 dark:border-blue-500/40 bg-[#EFF6FF] dark:bg-blue-950/40 text-[#1E3A8A] dark:text-blue-300">Global Access Mode</span>';
  }
  if (scopeType === 'LOCKIN') {
    return '<span class="inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">Department Lockin</span>';
  }
  if (scopeType === 'CUSTOM') {
    return '<span class="inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">Custom Scope</span>';
  }
  return '<span class="inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">Restricted Scope</span>';
}

function renderAcPaginationControls(totalItems, totalPages, currentPage) {
  const container = document.getElementById('acPaginationControls');
  if (!container) return;

  const isPrevDisabled = currentPage <= 1 || totalItems === 0;
  const isNextDisabled = currentPage >= totalPages || totalItems === 0;

  let html = `
    <button type="button" class="${isPrevDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition cursor-pointer'}"
            ${isPrevDisabled ? 'disabled' : ''} onclick="changeAcPage(${currentPage - 1})" aria-label="Previous Page">
      <i data-lucide="chevron-left" stroke-width="2" class="w-3.5 h-3.5"></i>
    </button>
  `;

  if (totalItems === 0) {
    html += `
      <button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#172554]/50 border border-[#1E3A8A] dark:border-[#93C5FD] z-10 cursor-default" disabled>1</button>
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

    pages.forEach((p) => {
      if (p === '...') {
        html += `<span class="px-3.5 py-1.5 text-xs font-medium text-slate-400 dark:text-slate-500 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 select-none">...</span>`;
      } else if (p === currentPage) {
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#172554]/50 border border-[#1E3A8A] dark:border-[#93C5FD] z-10 cursor-default" aria-current="page">${p}</button>`;
      } else {
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer" onclick="changeAcPage(${p})">${p}</button>`;
      }
    });
  }

  html += `
    <button type="button" class="${isNextDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer'}"
            ${isNextDisabled ? 'disabled' : ''} onclick="changeAcPage(${currentPage + 1})" aria-label="Next Page">
      <i data-lucide="chevron-right" stroke-width="2" class="w-3.5 h-3.5"></i>
    </button>
  `;

  container.innerHTML = html;
  initAcLucideIcons(container);
}

function renderSecurityProfilesTable(list = scopeRoles) {
  const tbody = document.getElementById('securityProfilesTableBody');
  const pagText = document.getElementById('acPaginationText');
  activeFilteredAcRoles = Array.isArray(list) ? list : [];

  const totalItems = activeFilteredAcRoles.length;
  const totalPages = Math.ceil(totalItems / acPageSize) || 1;
  if (currentAcPage > totalPages) currentAcPage = totalPages;
  if (currentAcPage < 1) currentAcPage = 1;

  if (!tbody) return;

  if (totalItems === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
          <i data-lucide="shield-off" stroke-width="1.5" class="w-8 h-8 mx-auto mb-2.5 opacity-55"></i>
          <span class="block text-xs">No security profiles matched your filter criteria.</span>
        </td>
      </tr>
    `;
    if (pagText) {
      pagText.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0–0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> profiles`;
    }
    renderAcPaginationControls(0, 1, 1);
    initAcLucideIcons(tbody);
    return;
  }

  const startIdx = (currentAcPage - 1) * acPageSize;
  const endIdx = Math.min(startIdx + acPageSize, totalItems);
  const pageItems = activeFilteredAcRoles.slice(startIdx, endIdx);

  tbody.innerHTML = pageItems.map((role) => {
    const roleName = escapeAcHtml(normalizeAcLabel(role.role_name));
    const rolePrefix = escapeAcHtml(role.role_prefix || '—');
    const roleDesc = escapeAcHtml(normalizeAcLabel(role.description || 'Role access boundary configuration'));
    const scopeType = getScopeTypeForRole(role.role_id);
    const saved = (window.savedScopes && window.savedScopes[role.role_id]) || { globalMode: false, deptLockin: false, departmentIds: [] };

    let deptSummaryHtml = '';
    if (saved.globalMode) {
      deptSummaryHtml = `<span class="text-xs font-semibold text-slate-800 dark:text-slate-100">All ${departmentsList.length} Active Departments</span>`;
    } else if (saved.departmentIds && saved.departmentIds.length > 0) {
      const names = departmentsList
        .filter((d) => saved.departmentIds.includes(d.department_id))
        .map((d) => escapeAcHtml(normalizeAcLabel(d.department_name)));
      const preview = names.slice(0, 2).join(', ');
      const extra = names.length > 2 ? ` <span class="text-slate-500 dark:text-slate-400 font-normal">+${names.length - 2} more</span>` : '';
      deptSummaryHtml = `
        <div class="text-xs font-medium text-slate-700 dark:text-slate-200">${preview}${extra}</div>
        <div class="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">${saved.departmentIds.length} of ${departmentsList.length} assigned</div>
      `;
    } else {
      deptSummaryHtml = '<span class="text-xs text-slate-400 dark:text-slate-500">No departments granted</span>';
    }

    const userCount = Object.prototype.hasOwnProperty.call(roleUserCounts, role.role_id)
      ? roleUserCounts[role.role_id]
      : 0;
    const userLabel = userCount === 1 ? '1 User' : `${userCount} Users`;

    return `
      <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition group">
        <td class="py-3.5 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <div class="flex items-start gap-3">
            <div class="h-9 w-9 rounded-none bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0 mt-0.5">
              <i data-lucide="shield-check" stroke-width="1.75" class="w-4 h-4"></i>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-semibold text-slate-900 dark:text-slate-100 text-xs">${roleName}</span>
                <span class="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-none border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">${rolePrefix}</span>
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">${roleDesc}</p>
            </div>
          </div>
        </td>

        <td class="py-3.5 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle whitespace-nowrap">
          ${renderScopeBadgeHtml(scopeType)}
        </td>

        <td class="py-3.5 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          ${deptSummaryHtml}
        </td>

        <td class="py-3.5 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle whitespace-nowrap">
          <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
            <i data-lucide="users" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500"></i>
            <span>${userLabel}</span>
          </span>
        </td>

        <td class="py-3.5 px-4 pr-5 text-right border-b border-slate-200/60 dark:border-slate-800/70 align-middle whitespace-nowrap">
          <button type="button" onclick="openBoundaryModal(${role.role_id})"
                  aria-label="Configure Boundaries"
                  data-popover-title="Configure Boundaries"
                  data-popover-sub="${roleName} (${rolePrefix})"
                  class="ac-configure-btn ac-popover-trigger w-8 h-8 inline-flex items-center justify-center rounded-none border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 transition cursor-pointer">
            <i data-lucide="sliders-horizontal" stroke-width="1.75" class="w-4 h-4"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');

  if (pagText) {
    pagText.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">${startIdx + 1}–${endIdx}</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">${totalItems}</span> profiles`;
  }

  renderAcPaginationControls(totalItems, totalPages, currentAcPage);
  initAcLucideIcons(tbody);
}

// MODAL HEADER, TOGGLES & DEPARTMENT GRID
function syncBoundaryModalHeader() {
  const titleEl = document.getElementById('boundaryModalRoleTitle');
  const prefixEl = document.getElementById('boundaryModalRolePrefix');
  const modeBadge = document.getElementById('scopeModeBadge');
  const summaryEl = document.getElementById('scopeAssignedSummary');
  const selectAllBtn = document.getElementById('btnSelectAllDepts');
  const clearBtn = document.getElementById('btnClearDepts');

  const roleId = window.selectedScopeRoleId;
  const roleObj = scopeRoles.find((r) => r.role_id === roleId);
  const current = (window.currentScopes && window.currentScopes[roleId])
    ? window.currentScopes[roleId]
    : { globalMode: false, deptLockin: false, departmentIds: [] };

  if (titleEl) {
    titleEl.innerText = roleObj ? normalizeAcLabel(roleObj.role_name) : 'Configure Access Boundaries';
  }
  if (prefixEl) {
    prefixEl.innerText = roleObj && roleObj.role_prefix ? roleObj.role_prefix : '—';
  }

  if (modeBadge) {
    if (current.globalMode) {
      modeBadge.innerText = 'Global Access Mode';
      modeBadge.className = 'text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-none border border-[#1E3A8A]/30 dark:border-blue-500/40 bg-[#EFF6FF] dark:bg-blue-950/40 text-[#1E3A8A] dark:text-blue-300';
    } else if (current.deptLockin) {
      modeBadge.innerText = 'Department Lockin';
      modeBadge.className = 'text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-none border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300';
    } else if (current.departmentIds && current.departmentIds.length > 0) {
      modeBadge.innerText = 'Custom Scope';
      modeBadge.className = 'text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-none border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300';
    } else {
      modeBadge.innerText = 'Restricted Scope';
      modeBadge.className = 'text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-none border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
    }
  }

  if (summaryEl) {
    const cnt = current.globalMode ? departmentsList.length : (current.departmentIds || []).length;
    summaryEl.innerText = `${cnt} of ${departmentsList.length} selected`;
  }

  if (selectAllBtn) selectAllBtn.disabled = !!(current.globalMode || current.deptLockin);
  if (clearBtn) clearBtn.disabled = !!current.globalMode;
}

function renderDeptCards() {
  const deptCardsGrid = document.getElementById('deptCardsGrid');
  if (!deptCardsGrid) return;
  deptCardsGrid.innerHTML = '';

  const roleId = window.selectedScopeRoleId;
  const current = (window.currentScopes && window.currentScopes[roleId])
    ? window.currentScopes[roleId]
    : { globalMode: false, deptLockin: false, departmentIds: [] };

  const searchInput = document.getElementById('modalDeptSearchInput');
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

  const filteredDepts = departmentsList.filter((dept) => {
    const dName = normalizeAcLabel(dept.department_name || '').toLowerCase();
    const dCode = (dept.department_code || '').toLowerCase();
    return !query || dName.includes(query) || dCode.includes(query);
  });

  if (filteredDepts.length === 0) {
    deptCardsGrid.innerHTML = `
      <div class="col-span-full text-center py-8 text-xs text-slate-400 dark:text-slate-500 font-medium border border-dashed border-slate-200 dark:border-slate-800 rounded-none">
        <i data-lucide="building-2" stroke-width="1.5" class="w-7 h-7 mx-auto mb-2 opacity-55"></i>
        <span class="block">${departmentsList.length === 0 ? 'No active departments found.' : 'No departments matched your search.'}</span>
      </div>
    `;
    initAcLucideIcons(deptCardsGrid);
    return;
  }

  filteredDepts.forEach((dept) => {
    const isChecked = current.globalMode || (current.departmentIds || []).includes(dept.department_id);
    const icon = getDeptIcon(dept.department_name);
    const deptNameDisplay = escapeAcHtml(normalizeAcLabel(dept.department_name));
    const deptCodeDisplay = escapeAcHtml(dept.department_code || '');

    const card = document.createElement('button');
    card.type = 'button';
    card.disabled = !!current.globalMode;
    card.setAttribute('aria-pressed', isChecked ? 'true' : 'false');
    card.className = `ac-dept-card rounded-none p-3.5 flex items-center gap-3 text-left select-none ${isChecked ? 'is-selected' : ''} ${current.globalMode ? 'is-locked cursor-not-allowed opacity-70' : 'cursor-pointer'}`;
    card.innerHTML = `
      <div class="h-8 w-8 rounded-none bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
        <i data-lucide="${icon}" stroke-width="1.75" class="w-4 h-4"></i>
      </div>
      <div class="flex-1 min-w-0">
        <p class="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">${deptNameDisplay}</p>
        ${deptCodeDisplay ? `<span class="text-[11px] font-mono text-slate-500 dark:text-slate-400 block">${deptCodeDisplay}</span>` : ''}
      </div>
      <div class="ac-dept-check h-4.5 w-4.5 rounded-none flex items-center justify-center shrink-0 transition">
        <i data-lucide="check" stroke-width="2.5" class="w-3 h-3 ${isChecked ? 'opacity-100' : 'opacity-0'}"></i>
      </div>
    `;
    card.onclick = () => { if (!current.globalMode && typeof toggleDeptCard === 'function') toggleDeptCard(dept.department_id); };
    deptCardsGrid.appendChild(card);
  });

  initAcLucideIcons(deptCardsGrid);
}

function syncToggles() {
  const switchGlobal = document.getElementById('toggleGlobalAccess');
  const switchLockin = document.getElementById('toggleDeptLockin');
  const lockinWrapper = document.getElementById('toggleDeptLockinWrapper');
  if (!switchGlobal || !switchLockin) return;

  const roleId = window.selectedScopeRoleId;
  const current = (window.currentScopes && window.currentScopes[roleId])
    ? window.currentScopes[roleId]
    : { globalMode: false, deptLockin: false };

  switchGlobal.checked = !!current.globalMode;
  switchLockin.checked = !!current.deptLockin;

  if (current.globalMode) {
    switchLockin.disabled = true;
    if (lockinWrapper) lockinWrapper.classList.add('opacity-50', 'cursor-not-allowed');
  } else {
    switchLockin.disabled = false;
    if (lockinWrapper) lockinWrapper.classList.remove('opacity-50', 'cursor-not-allowed');
  }
}

function syncTokenPreview() {
  const tokenJson = document.getElementById('tokenJsonCode');
  if (!tokenJson) return;

  const roleId = window.selectedScopeRoleId;
  const current = (window.currentScopes && window.currentScopes[roleId])
    ? window.currentScopes[roleId]
    : { globalMode: false, deptLockin: false, departmentIds: [] };
  const roleObj = scopeRoles.find((r) => r.role_id === roleId);

  const iatVal = Math.floor(Date.now() / 1000);
  const expVal = iatVal + 3600;

  const grantedDeptNames = current.globalMode
    ? ['*']
    : departmentsList
        .filter((d) => (current.departmentIds || []).includes(d.department_id))
        .map((d) => normalizeAcLabel(d.department_name));

  const tokenPayload = {
    iss: 'civentral-sso-gateway',
    sub: roleObj ? `civentral-role-${roleId}` : 'civentral-role-anonymous',
    role: roleObj ? normalizeAcLabel(roleObj.role_name) : 'Unknown',
    role_prefix: roleObj ? roleObj.role_prefix : '',
    access_mode: current.globalMode ? 'global' : (current.deptLockin ? 'dept_lockin' : 'restricted'),
    department_lockin: !!current.deptLockin,
    is_system_role: roleObj ? !!roleObj.is_system_role : false,
    allowed_scopes: grantedDeptNames,
    iat: iatVal,
    exp: expVal
  };

  tokenJson.innerText = JSON.stringify(tokenPayload, null, 2);
}

window.escapeAcHtml = escapeAcHtml;
window.normalizeAcLabel = normalizeAcLabel;
window.initAcLucideIcons = initAcLucideIcons;
window.enhanceAcSelect = enhanceAcSelect;
window.syncAcSelectUI = syncAcSelectUI;
window.closeAllAcDropdowns = closeAllAcDropdowns;
window.updateAccessStats = updateAccessStats;
window.filterSecurityProfiles = filterSecurityProfiles;
window.changeAcPage = changeAcPage;
window.changeAcPageSize = changeAcPageSize;
window.filterAccessCard = filterAccessCard;
window.renderSecurityProfilesTable = renderSecurityProfilesTable;
window.syncBoundaryModalHeader = syncBoundaryModalHeader;
window.renderDeptCards = renderDeptCards;
window.syncToggles = syncToggles;
window.syncTokenPreview = syncTokenPreview;
