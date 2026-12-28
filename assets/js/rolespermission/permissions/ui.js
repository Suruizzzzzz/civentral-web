// PERMISSIONS TABLE, FIXED-PORTAL DROPDOWNS & COLLAPSIBLE MODAL MODULES UI

const pmDropdownRegistry = new Map();

const resourceSupportedActionsMap = {
  'users account': ['VIEW', 'CREATE', 'EDIT', 'DELETE', 'EXPORT'],
  'user directory': ['VIEW', 'CREATE', 'EDIT', 'DELETE', 'EXPORT'],
  'create staff accounts': ['VIEW', 'CREATE'],
  'account status': ['VIEW', 'EDIT'],
  'roles': ['VIEW', 'CREATE', 'EDIT', 'DELETE'],
  'module management': ['VIEW', 'CREATE', 'EDIT', 'DELETE'],
  'resource management': ['VIEW', 'CREATE', 'EDIT', 'DELETE'],
  'action management': ['VIEW', 'CREATE', 'EDIT', 'DELETE'],
  'permission builder': ['VIEW', 'EDIT'],
  'role permission matrix': ['VIEW', 'EDIT'],
  'department management': ['VIEW', 'CREATE', 'EDIT', 'DELETE'],
  'citizen management': ['VIEW', 'CREATE', 'EDIT', 'DELETE', 'EXPORT', 'APPROVE'],
  'citizen directory': ['VIEW', 'CREATE', 'EDIT', 'DELETE', 'EXPORT', 'APPROVE'],
  'citizen account': ['VIEW', 'CREATE', 'EDIT', 'DELETE'],
  'audit logs system': ['VIEW', 'EXPORT'],
  'user activities': ['VIEW', 'EXPORT'],
  'login history': ['VIEW', 'EXPORT'],
  'data changes': ['VIEW', 'EXPORT']
};

function initPmLucideIcons(root) {
  const target = root || document;
  if (typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(target);
  } else if (window.lucide && typeof window.lucide.createIcons === 'function') {
    try {
      window.lucide.createIcons({ root: target });
    } catch (_) {
      window.lucide.createIcons();
    }
  }
}

function getModuleLucideIcon(moduleName) {
  const lower = String(moduleName || '').toLowerCase();
  if (lower.includes('user')) return 'users';
  if (lower.includes('role') || lower.includes('permission')) return 'shield-check';
  if (lower.includes('audit')) return 'activity';
  if (lower.includes('department')) return 'building-2';
  if (lower.includes('citizen') || lower.includes('barangay')) return 'user-check';
  if (lower.includes('education') || lower.includes('scholar')) return 'graduation-cap';
  if (lower.includes('social') || lower.includes('welfare') || lower.includes('senior') || lower.includes('pwd')) return 'heart-handshake';
  if (lower.includes('housing') || lower.includes('urban') || lower.includes('resident')) return 'home';
  if (lower.includes('drrm') || lower.includes('disaster') || lower.includes('emergency')) return 'siren';
  if (lower.includes('transport') || lower.includes('puv') || lower.includes('traffic')) return 'bus';
  if (lower.includes('cemetery') || lower.includes('asset') || lower.includes('facility')) return 'landmark';
  return 'folder-tree';
}

function isActionSupportedForResource(resObj, actObj) {
  if (!resObj || !actObj) return false;
  const actId = parseInt(actObj.action_id, 10);
  const resName = (resObj.name || '').toLowerCase().trim();
  const actName = (actObj.action_name || '').toUpperCase().trim();

  if (Array.isArray(resObj.supported_action_ids) && resObj.supported_action_ids.length > 0) {
    return resObj.supported_action_ids.includes(actId);
  }

  if (resourceSupportedActionsMap[resName]) {
    return resourceSupportedActionsMap[resName].includes(actName);
  }

  return typeof isCoreCrudAction === 'function' ? isCoreCrudAction(actObj) : true;
}

// FIXED-PORTAL DROPDOWN CONTROLS
function closePmDropdownMenu(state, immediate = false) {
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

function closeAllPmDropdowns(exceptState = null) {
  pmDropdownRegistry.forEach((state) => {
    if (state !== exceptState) closePmDropdownMenu(state, true);
  });
}

function positionPmDropdownMenu(state) {
  const { trigger, menu } = state;
  const rect = trigger.getBoundingClientRect();
  const margin = 8;
  const menuMaxH = 240;
  const minWidth = state.compact ? 82 : 210;
  const width = Math.max(rect.width, minWidth);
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

function buildPmDropdownOptions(state, searchQuery = '') {
  const { select, optionsContainer, triggerLabel, searchWrap } = state;
  optionsContainer.innerHTML = '';

  const allOpts = Array.from(select.options || []);
  if (searchWrap) {
    searchWrap.classList.toggle('hidden', allOpts.length <= 6 || state.compact);
  }

  const q = String(searchQuery || '').trim().toLowerCase();
  const filtered = allOpts.filter(opt => q === '' || (opt.textContent || '').toLowerCase().includes(q));

  if (filtered.length === 0) {
    optionsContainer.innerHTML = '<div class="px-3 py-2 text-xs text-slate-400 dark:text-slate-500 text-center">No matches found</div>';
  } else {
    filtered.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSel = opt.value === select.value;
      btn.className = 'pm-select-option' + (isSel ? ' is-selected' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
      btn.innerHTML = `<span class="truncate">${escapePmHtml(opt.textContent)}</span>`;
      if (isSel) {
        btn.innerHTML += '<i data-lucide="check" stroke-width="2" class="w-3.5 h-3.5 shrink-0 text-[#1E3A8A] dark:text-blue-300"></i>';
      }
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        select.value = opt.value;
        triggerLabel.textContent = opt.textContent;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        buildPmDropdownOptions(state, state.searchInput ? state.searchInput.value : '');
        closePmDropdownMenu(state);
      });
      optionsContainer.appendChild(btn);
    });
  }

  const selectedOpt = select.options[select.selectedIndex];
  triggerLabel.textContent = selectedOpt ? selectedOpt.textContent : 'Select option';
  initPmLucideIcons(optionsContainer);
}

function enhancePmSelect(selectId, opts = {}) {
  const select = document.getElementById(selectId);
  if (!select) return;
  if (pmDropdownRegistry.has(selectId)) {
    buildPmDropdownOptions(pmDropdownRegistry.get(selectId));
    return;
  }

  const compact = !!opts.compact;
  const wrapper = document.createElement('div');
  wrapper.className = 'pm-select-wrapper w-full' + (compact ? ' pm-select-compact' : '');
  select.parentNode.insertBefore(wrapper, select);
  wrapper.appendChild(select);
  select.classList.add('pm-select-native-hidden');
  select.tabIndex = -1;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'pm-select-trigger rounded-none';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');

  const triggerLabel = document.createElement('span');
  triggerLabel.className = 'truncate text-left flex-1';

  const chevron = document.createElement('span');
  chevron.className = 'pm-select-chevron shrink-0 text-slate-400 dark:text-slate-500 flex items-center';
  chevron.innerHTML = '<i data-lucide="chevron-down" stroke-width="1.75" class="w-3.5 h-3.5"></i>';

  trigger.appendChild(triggerLabel);
  trigger.appendChild(chevron);
  wrapper.appendChild(trigger);

  const menu = document.createElement('div');
  menu.className = 'pm-select-menu rounded-none hidden';
  menu.setAttribute('role', 'listbox');

  const searchWrap = document.createElement('div');
  searchWrap.className = 'pm-select-search-wrap hidden';
  const searchInput = document.createElement('input');
  searchInput.type = 'text';
  searchInput.placeholder = opts.searchPlaceholder || 'Filter...';
  searchInput.className = 'pm-select-search-input rounded-none';
  searchWrap.appendChild(searchInput);

  const optionsContainer = document.createElement('div');
  optionsContainer.className = 'pm-select-options custom-scrollbar';
  menu.appendChild(searchWrap);
  menu.appendChild(optionsContainer);
  document.body.appendChild(menu);

  const state = { select, wrapper, trigger, triggerLabel, menu, searchWrap, searchInput, optionsContainer, compact };
  pmDropdownRegistry.set(selectId, state);

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (typeof window.hidePmActionPopover === 'function') window.hidePmActionPopover(true);
    const isOpen = wrapper.classList.contains('is-open');
    closeAllPmDropdowns(state);
    if (isOpen) {
      closePmDropdownMenu(state);
    } else {
      if (searchInput) searchInput.value = '';
      buildPmDropdownOptions(state, '');
      wrapper.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      menu.classList.remove('hidden', 'is-closing');
      positionPmDropdownMenu(state);
      menu.classList.add('is-opening');
      if (searchWrap && !searchWrap.classList.contains('hidden')) {
        setTimeout(() => { try { searchInput.focus(); } catch (_) {} }, 20);
      }
    }
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      buildPmDropdownOptions(state, searchInput.value);
      positionPmDropdownMenu(state);
    });
    searchInput.addEventListener('click', (e) => e.stopPropagation());
  }

  select.addEventListener('change', () => buildPmDropdownOptions(state, searchInput ? searchInput.value : ''));
  buildPmDropdownOptions(state, '');
  initPmLucideIcons(wrapper);
}

function syncPmSelectUI(selectId) {
  const state = pmDropdownRegistry.get(selectId);
  if (state) buildPmDropdownOptions(state, state.searchInput ? state.searchInput.value : '');
}

// HEADER COMPACT MATRIX SUMMARY & PAGINATED ROLES TABLE
function updatePermissionsStats() {
  const summaryEl = document.getElementById('pmHeaderMatrixSummary');
  if (!summaryEl) return;

  const totalRoles = Array.isArray(rolesData) ? rolesData.length : 0;
  const activeModules = (Array.isArray(modulesData) ? modulesData : []).filter(m => !m.isArchived);
  const activeResources = activeModules.reduce(
    (sum, mod) => sum + (Array.isArray(mod.resources) ? mod.resources.filter(r => !r.isArchived).length : 0),
    0
  );

  summaryEl.textContent = `${totalRoles} ${totalRoles === 1 ? 'role' : 'roles'} • ${activeModules.length} active modules • ${activeResources} active resources`;
}

function filterPermissionRoles(resetPage = true) {
  if (resetPage) {
    window.pmCurrentPage = 1;
  }
  if (typeof window.hidePmActionPopover === 'function') window.hidePmActionPopover(true);

  const searchEl = document.getElementById('pmSearchInput');
  const deptEl = document.getElementById('pmDepartmentFilter');
  const q = searchEl ? searchEl.value.toLowerCase().trim() : '';
  const selectedDept = deptEl ? String(deptEl.value || 'ALL') : 'ALL';

  const filtered = (rolesData || []).filter((role) => {
    const roleName = normalizePmLabel(role.role_name || '').toLowerCase();
    const rolePrefix = (role.role_prefix || '').toLowerCase();
    const deptName = normalizePmLabel(role.department_name || '').toLowerCase();
    const matchesSearch = !q || roleName.includes(q) || rolePrefix.includes(q) || deptName.includes(q);

    let matchesDept = true;
    if (selectedDept.toUpperCase() !== 'ALL') {
      const targetDeptId = parseInt(selectedDept, 10);
      if (!isNaN(targetDeptId)) {
        matchesDept = Number(role.department_id) === targetDeptId;
      } else {
        matchesDept = deptName.includes(selectedDept.toLowerCase());
      }
    }

    return matchesSearch && matchesDept;
  });

  window.pmFilteredRoles = filtered;
  renderPermissionRolesTable(filtered);
}

function changePmPage(targetPage) {
  if (typeof window.hidePmActionPopover === 'function') window.hidePmActionPopover(true);
  const totalPages = Math.ceil((window.pmFilteredRoles || []).length / window.pmPageSize) || 1;
  window.pmCurrentPage = Math.max(1, Math.min(totalPages, Number(targetPage) || 1));
  renderPermissionRolesTable(window.pmFilteredRoles || []);
}

function changePmPageSize(newSize) {
  if (typeof window.hidePmActionPopover === 'function') window.hidePmActionPopover(true);
  const parsed = parseInt(newSize, 10);
  window.pmPageSize = [10, 25, 50].includes(parsed) ? parsed : 10;
  window.pmCurrentPage = 1;
  renderPermissionRolesTable(window.pmFilteredRoles || []);
}

function renderPmPaginationControls(totalItems, totalPages, currentPage) {
  const container = document.getElementById('pmPaginationControls');
  if (!container) return;

  const isPrevDisabled = currentPage <= 1 || totalItems === 0;
  const isNextDisabled = currentPage >= totalPages || totalItems === 0;

  let html = `
    <button type="button" class="${isPrevDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition cursor-pointer'}"
            ${isPrevDisabled ? 'disabled' : ''} onclick="changePmPage(${currentPage - 1})" aria-label="Previous Page">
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
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer" onclick="changePmPage(${p})">${p}</button>`;
      }
    });
  }

  html += `
    <button type="button" class="${isNextDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer'}"
            ${isNextDisabled ? 'disabled' : ''} onclick="changePmPage(${currentPage + 1})" aria-label="Next Page">
      <i data-lucide="chevron-right" stroke-width="2" class="w-3.5 h-3.5"></i>
    </button>
  `;

  container.innerHTML = html;
  initPmLucideIcons(container);
}

function renderPermissionRolesTable(roles) {
  const tbody = document.getElementById('permissionRolesTableBody');
  const textEl = document.getElementById('pmPaginationText');
  if (!tbody) return;

  const totalItems = roles.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / window.pmPageSize));
  if (window.pmCurrentPage > totalPages) window.pmCurrentPage = totalPages;
  if (window.pmCurrentPage < 1) window.pmCurrentPage = 1;

  const startIdx = totalItems === 0 ? 0 : (window.pmCurrentPage - 1) * window.pmPageSize;
  const endIdx = Math.min(startIdx + window.pmPageSize, totalItems);
  const pageItems = roles.slice(startIdx, endIdx);

  if (textEl) {
    if (totalItems === 0) {
      textEl.innerHTML = 'Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0–0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> roles';
    } else {
      textEl.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">${startIdx + 1}–${endIdx}</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">${totalItems}</span> roles`;
    }
  }

  renderPmPaginationControls(totalItems, totalPages, window.pmCurrentPage);

  if (pageItems.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-6 py-12 text-center text-slate-400 dark:text-slate-500">
          <div class="flex flex-col items-center gap-2">
            <i data-lucide="shield-off" stroke-width="1.5" class="w-7 h-7 text-slate-300 dark:text-slate-600"></i>
            <span class="text-xs font-medium">No roles matched the current filters.</span>
          </div>
        </td>
      </tr>
    `;
    initPmLucideIcons(tbody);
    return;
  }

  tbody.innerHTML = '';

  pageItems.forEach((role) => {
    const roleDisplay = normalizePmLabel(role.role_name || 'Role');
    const prefixDisplay = (role.role_prefix || '—').toUpperCase();
    const deptLabel = role.is_global_access
      ? 'City-Wide Global Scope'
      : (role.department_name ? normalizePmLabel(role.department_name) : 'Department Scoped');

    const stats = countEnabledModulesAndResources(role.role_id, true);
    const isOwnRole = currentUserScope && !currentUserScope.is_superadmin && (role.role_id === currentUserScope.role_id);

    let scopeBadges = '';
    if (role.is_global_access) {
      scopeBadges += '<span class="inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase border border-[#1E3A8A]/30 dark:border-blue-500/40 bg-[#EFF6FF] dark:bg-blue-950/40 text-[#1E3A8A] dark:text-blue-300">Global Access</span>';
    } else {
      scopeBadges += '<span class="inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">Department Scoped</span>';
    }
    if (isOwnRole) {
      scopeBadges += '<span class="inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300">View-Only (Yours)</span>';
    }

    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors cursor-pointer';
    tr.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      if (typeof openRolePermissionsModal === 'function') openRolePermissionsModal(role.role_id);
    });

    tr.innerHTML = `
      <td class="py-3.5 px-4">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="font-semibold text-slate-900 dark:text-white text-xs">${escapePmHtml(roleDisplay)}</span>
          <span class="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-none border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">${escapePmHtml(prefixDisplay)}</span>
        </div>
        <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-xs">${escapePmHtml(deptLabel)}</div>
      </td>
      <td class="py-3.5 px-4 tabular-nums">
        <span class="inline-flex items-center px-2 py-0.5 rounded-none text-[11px] font-semibold border ${stats.enabledModules > 0 ? 'bg-blue-50/80 dark:bg-blue-950/40 text-[#1E3A8A] dark:text-blue-300 border-blue-200/80 dark:border-blue-800/60' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'}">
          ${stats.enabledModules} of ${stats.totalModules}
        </span>
      </td>
      <td class="py-3.5 px-4 tabular-nums font-semibold text-slate-700 dark:text-slate-200">
        ${stats.enabledResources} of ${stats.totalResources}
      </td>
      <td class="py-3.5 px-4">
        <div class="flex flex-wrap items-center gap-1.5">
          ${scopeBadges}
        </div>
      </td>
      <td class="py-3.5 px-4 pr-5 text-right">
        <button
          type="button"
          onclick="if(typeof openRolePermissionsModal === 'function') openRolePermissionsModal(${Number(role.role_id)})"
          aria-label="Configure Permissions for ${escapePmHtml(roleDisplay)}"
          data-pm-popover-title="Configure Permissions"
          data-pm-popover-subtitle="${escapePmHtml(roleDisplay)} • ${escapePmHtml(prefixDisplay)}"
          class="pm-configure-btn pm-popover-trigger w-8 h-8 inline-flex items-center justify-center rounded-none border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 transition cursor-pointer">
          <i data-lucide="sliders-horizontal" stroke-width="1.75" class="w-4 h-4"></i>
        </button>
      </td>
    `;

    tbody.appendChild(tr);
  });

  initPmLucideIcons(tbody);
}

// ROLE PERMISSIONS MODAL RENDERERS
function syncRoleModalHeader() {
  const roleId = window.selectedRoleId;
  const currentRoleObj = Array.isArray(rolesData) ? rolesData.find(r => r.role_id === roleId) : null;
  const roleNameDisplay = currentRoleObj ? normalizePmLabel(currentRoleObj.role_name) : 'Role';

  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const userRoleId = currentUserScope ? currentUserScope.role_id : null;
  const isEditingOwnRole = !isSuperAdmin && (roleId === userRoleId);
  const grantedActions = currentUserScope ? (currentUserScope.granted_actions || []) : [];
  const canEditUser = isSuperAdmin || grantedActions.includes('EDIT') || grantedActions.includes('CREATE');

  const nameEl = document.getElementById('rpmModalRoleName');
  const prefixEl = document.getElementById('rpmModalPrefixBadge');
  const scopeEl = document.getElementById('rpmModalScopeBadge');
  const summaryEl = document.getElementById('rpmModalSummaryCount');
  const resetBtn = document.getElementById('btnResetPermissions');
  const saveBtn = document.getElementById('btnSavePermissions');

  if (nameEl) {
    nameEl.textContent = isEditingOwnRole ? `${roleNameDisplay} (View-Only)` : roleNameDisplay;
  }

  if (prefixEl) {
    const prefix = currentRoleObj && currentRoleObj.role_prefix ? String(currentRoleObj.role_prefix).trim().toUpperCase() : '';
    if (prefix) {
      prefixEl.textContent = prefix;
      prefixEl.classList.remove('hidden');
    } else {
      prefixEl.textContent = '';
      prefixEl.classList.add('hidden');
    }
  }

  if (scopeEl) {
    if (currentRoleObj) {
      scopeEl.textContent = currentRoleObj.is_global_access
        ? 'Global Access'
        : (currentRoleObj.department_name ? normalizePmLabel(currentRoleObj.department_name) : 'Department Scoped');
      scopeEl.classList.remove('hidden');
    } else {
      scopeEl.textContent = '';
      scopeEl.classList.add('hidden');
    }
  }

  if (summaryEl) {
    const stats = countEnabledModulesAndResources(roleId, false);
    summaryEl.textContent = `${stats.enabledModules} of ${stats.totalModules} modules enabled • ${stats.enabledResources} of ${stats.totalResources} resources active`;
  }

  if (resetBtn) resetBtn.disabled = !canEditUser || isEditingOwnRole;
  if (saveBtn) saveBtn.disabled = !canEditUser || isEditingOwnRole;

  initPmLucideIcons(document.getElementById('rolePermissionsModalCard'));
}

function syncModuleFilterPillsAndToggles(counts) {
  const bar = document.getElementById('moduleStatusFilterBar');
  if (bar) {
    const activeStatus = window.pmModuleStatusFilter || 'ALL';
    bar.querySelectorAll('[data-pm-status]').forEach(btn => {
      const key = btn.getAttribute('data-pm-status');
      btn.classList.toggle('is-active', key === activeStatus);
      const countSpan = btn.querySelector('[data-count-for]');
      if (countSpan && counts && Object.prototype.hasOwnProperty.call(counts, key)) {
        countSpan.textContent = counts[key];
      }
    });
  }
}

function renderActionButtonOrPill(res, act, resourcePerms, isSuperAdmin, myPermPairs, canEditUser, isEditingOwnRole, isWorkflowChip = false) {
  const isSupported = isActionSupportedForResource(res, act);
  const isChecked = resourcePerms.includes(act.action_id) && isSupported;
  const pairKey = res.id + '_' + act.action_id;
  const isGrantedToCurrentUser = isSuperAdmin || myPermPairs.includes(pairKey);
  const labelText = humanizePmActionName(act.action_name);

  if (!isSupported || !isGrantedToCurrentUser) {
    const chip = document.createElement('span');
    chip.tabIndex = 0;
    chip.className = 'pm-action-unavailable pm-popover-trigger inline-flex items-center gap-1 px-1.5 py-0.5 rounded-none text-[10px] font-semibold tracking-tight select-none cursor-help whitespace-nowrap';
    chip.setAttribute('data-pm-popover-title', `${labelText} • ${!isSupported ? 'N/A' : 'Restricted'}`);
    chip.setAttribute(
      'data-pm-popover-subtitle',
      !isSupported
        ? `${labelText} is not supported by "${res.name}" in this module.`
        : `Your current role cannot delegate "${labelText}" on "${res.name}".`
    );
    chip.innerHTML = `
      <i data-lucide="${!isSupported ? 'minus' : 'lock'}" class="w-2.5 h-2.5 shrink-0"></i>
      <span>${escapePmHtml(labelText)}</span>
    `;
    return chip;
  }

  const isClickable = canEditUser && !isEditingOwnRole && resourcePerms.length > 0;
  const disabledAttr = !isClickable ? 'disabled' : '';
  const checkedBg = isWorkflowChip
    ? 'cursor-pointer bg-indigo-50/80 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 text-[#1E3A8A] dark:text-blue-200'
    : 'cursor-pointer bg-blue-50/70 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800/80 text-[#1E3A8A] dark:text-blue-200';
  const labelClasses = !isClickable
    ? 'opacity-45 cursor-not-allowed bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500'
    : (isChecked
      ? checkedBg
      : 'cursor-pointer bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600');

  const label = document.createElement('label');
  label.className = `inline-flex items-center gap-1 px-2 py-0.5 border rounded-none select-none transition-colors whitespace-nowrap ${labelClasses}`;
  if (!isClickable) {
    label.title = !canEditUser
      ? 'View-only access level cannot modify permissions.'
      : (isEditingOwnRole ? 'You cannot modify your own role permissions.' : 'Enable the feature toggle first to configure this action.');
  }

  label.innerHTML = `
    <input type="checkbox" data-resource="${res.id}" data-action="${act.action_id}" ${isChecked ? 'checked' : ''} ${disabledAttr} onchange="if(typeof toggleResourcePermission === 'function') toggleResourcePermission(this)" class="pm-checkbox h-3 w-3 rounded-none border-slate-300 dark:border-slate-600 shrink-0 ${!isClickable ? 'cursor-not-allowed' : 'cursor-pointer'}">
    <span class="text-[10px] font-bold tracking-tight">${escapePmHtml(labelText)}</span>
  `;
  return label;
}

function renderModalModuleCards() {
  const cardsContainer = document.getElementById('moduleCardsContainer');
  const viewOnlyContainer = document.getElementById('viewOnlyRoleNoticeContainer');
  const moduleSearchInput = document.getElementById('moduleSearchInput');
  const matrixFilterCount = document.getElementById('matrixFilterCount');
  if (!cardsContainer) return;

  if (typeof window.hidePmActionPopover === 'function') window.hidePmActionPopover(true);
  cardsContainer.innerHTML = '';

  const roleId = window.selectedRoleId;
  if (!roleId) return;

  const rolePermissions = (window.currentPermissions && window.currentPermissions[roleId]) ? window.currentPermissions[roleId] : {};
  const savedRolePermissions = (window.savedPermissions && window.savedPermissions[roleId]) ? window.savedPermissions[roleId] : {};
  const query = moduleSearchInput ? moduleSearchInput.value.toLowerCase().trim() : '';
  const selectedGroup = window.pmModuleGroupFilter || 'ALL';
  const actionScope = window.pmActionScopeFilter || 'ALL';
  const statusFilter = window.pmModuleStatusFilter || 'ALL';

  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const userRoleId = currentUserScope ? currentUserScope.role_id : null;
  const isEditingOwnRole = !isSuperAdmin && (roleId === userRoleId);
  const grantedActions = currentUserScope ? (currentUserScope.granted_actions || []) : [];
  const canEditUser = isSuperAdmin || grantedActions.includes('EDIT') || grantedActions.includes('CREATE');
  const myPermPairs = (currentUserScope && Array.isArray(currentUserScope.granted_perm_pairs)) ? currentUserScope.granted_perm_pairs : [];

  if (viewOnlyContainer) {
    viewOnlyContainer.innerHTML = isEditingOwnRole ? `
      <div class="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/80 rounded-none p-3.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-3">
        <span class="h-7 w-7 rounded-none bg-amber-100 dark:bg-amber-900/60 border border-amber-300 dark:border-amber-700 flex items-center justify-center text-amber-700 dark:text-amber-300 shrink-0">
          <i data-lucide="user-lock" class="w-4 h-4"></i>
        </span>
        <div>
          <p class="font-bold text-amber-900 dark:text-amber-200">View-Only Access (Your Own Role)</p>
          <p class="text-[11px] text-amber-800/90 dark:text-amber-300/90 font-medium mt-0.5 leading-relaxed">Your role permissions were assigned by Super Administrator and cannot be modified by yourself.</p>
        </div>
      </div>
    ` : '';
  }

  const visibleModules = getVisibleModulesList();
  const visibleActions = getVisibleActionsList();
  const coreCrudActions = visibleActions.filter(a => isCoreCrudAction(a));
  const drrmWorkflowActions = visibleActions.filter(a => isDrrmWorkflowAction(a));

  const bucketCounts = { ALL: 0, ENABLED: 0, PARTIAL: 0, DISABLED: 0, MODIFIED: 0 };
  let renderedModulesCount = 0;

  visibleModules.forEach(mod => {
    const modGroup = mod.group || classifyModuleGroup(mod);
    if (selectedGroup !== 'ALL' && modGroup !== selectedGroup) {
      return;
    }

    const rawModResources = getVisibleResourcesForModule(mod);
    // Filter resources by Action Scope (`ALL` | `CORE` | `DRRM`)
    const scopeFilteredResources = rawModResources.filter(res =>
      doesResourceMatchActionScope(res, actionScope, visibleActions)
    );
    if (actionScope !== 'ALL' && scopeFilteredResources.length === 0) {
      return;
    }

    // Deep Search across module name/desc AND resource name/route/supported actions
    const modNameLower = (mod.name || '').toLowerCase();
    const modDescLower = (mod.desc || '').toLowerCase();
    const moduleMatches = query === '' || modNameLower.includes(query) || modDescLower.includes(query) || modGroup.toLowerCase().includes(query);
    const matchingResources = scopeFilteredResources.filter(res =>
      doesResourceMatchDeepQuery(res, query, visibleActions)
    );

    if (query !== '' && !moduleMatches && matchingResources.length === 0) {
      return;
    }

    const stats = getModuleResourcesMapStats(mod, rolePermissions, savedRolePermissions);

    bucketCounts.ALL += 1;
    if (stats.statusCategory === 'ENABLED') bucketCounts.ENABLED += 1;
    else if (stats.statusCategory === 'PARTIAL') bucketCounts.PARTIAL += 1;
    else bucketCounts.DISABLED += 1;
    if (stats.modifiedCount > 0) bucketCounts.MODIFIED += 1;

    if (statusFilter === 'ENABLED' && stats.statusCategory !== 'ENABLED') return;
    if (statusFilter === 'PARTIAL' && stats.statusCategory !== 'PARTIAL') return;
    if (statusFilter === 'DISABLED' && stats.statusCategory !== 'DISABLED') return;
    if (statusFilter === 'MODIFIED' && stats.modifiedCount === 0) return;

    renderedModulesCount += 1;

    // Collapsed by default unless explicitly expanded or matching child resource during active search
    const autoExpandedBySearch = query !== '' && matchingResources.length > 0;
    const isExpanded = !!window.pmExpandedModules[mod.id] || autoExpandedBySearch;

    const isMasterClickable = !isEditingOwnRole && (isSuperAdmin || rawModResources.some(r => myPermPairs.some(p => p.startsWith(r.id + '_'))));
    const modIcon = getModuleLucideIcon(mod.name);
    const pillClasses = stats.enabledResources > 0
      ? (stats.statusCategory === 'ENABLED'
        ? 'bg-blue-50 dark:bg-blue-950/60 text-[#1E3A8A] dark:text-blue-300 border-blue-200 dark:border-blue-800/80'
        : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/70')
      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700';

    const card = document.createElement('div');
    card.className = `pm-module-accordion bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none overflow-hidden ${isExpanded ? 'is-expanded' : ''}`;
    card.setAttribute('data-module-id', String(mod.id));

    const header = document.createElement('div');
    header.className = 'pm-mod-header px-4 sm:px-5 py-3 flex items-center justify-between gap-3 bg-white dark:bg-slate-900 hover:bg-slate-50/90 dark:hover:bg-slate-800/50 select-none cursor-pointer';
    header.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');

    header.addEventListener('click', (e) => {
      if (e.target.closest('.checkbox-container')) return;
      if (typeof toggleModalModuleCollapse === 'function') toggleModalModuleCollapse(mod.id);
    });

    header.innerHTML = `
      <div class="flex items-center gap-3 min-w-0 flex-1">
        <span class="h-8 w-8 rounded-none bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
          <i data-lucide="${modIcon}" class="w-4 h-4"></i>
        </span>
        <div class="min-w-0 space-y-0.5 flex-1">
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <h4 class="font-bold text-slate-900 dark:text-slate-100 text-xs">${escapePmHtml(mod.name)}</h4>
            <span class="inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-none">${escapePmHtml(modGroup)}</span>
            <span class="inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold rounded-none border tabular-nums ${pillClasses}">
              ${stats.enabledResources}/${stats.totalResources} enabled
            </span>
            ${mod.isArchived ? `<span class="inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-none">Archived</span>` : ''}
            ${stats.modifiedCount > 0 ? `<span class="inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70 rounded-none tabular-nums">${stats.modifiedCount} modified</span>` : ''}
          </div>
          ${mod.desc ? `<p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${escapePmHtml(mod.desc)}</p>` : ''}
        </div>
      </div>

      <div class="flex items-center gap-3 shrink-0">
        <label class="checkbox-container inline-flex items-center gap-2 px-2.5 py-1 border rounded-none text-[10px] font-bold uppercase tracking-wider transition-colors ${stats.masterChecked ? 'bg-blue-50/80 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800/80 text-[#1E3A8A] dark:text-blue-300' : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'} ${!isMasterClickable ? 'opacity-40 cursor-not-allowed pointer-events-none' : 'cursor-pointer hover:border-[#1E3A8A] dark:hover:border-blue-400'}">
          <input type="checkbox" data-module-master="${escapePmHtml(mod.name)}" ${stats.masterChecked ? 'checked' : ''} ${!isMasterClickable ? 'disabled' : ''} onchange="if(typeof toggleModuleMaster === 'function') toggleModuleMaster(this)" class="pm-checkbox h-3.5 w-3.5 rounded-none border-slate-300 dark:border-slate-600 ${!isMasterClickable ? 'cursor-not-allowed' : 'cursor-pointer'}">
          <span class="hidden sm:inline">Master Access</span>
        </label>

        <span class="pm-mod-chevron inline-flex items-center justify-center w-6 h-6 text-slate-400 dark:text-slate-500">
          <i data-lucide="chevron-down" class="w-4 h-4"></i>
        </span>
      </div>
    `;
    card.appendChild(header);

    const collapseWrap = document.createElement('div');
    collapseWrap.className = 'pm-accordion-collapse';
    collapseWrap.setAttribute('aria-hidden', isExpanded ? 'false' : 'true');

    const collapseInner = document.createElement('div');
    collapseInner.className = 'pm-accordion-inner';

    const body = document.createElement('div');
    body.className = 'divide-y divide-slate-100 dark:divide-slate-800 text-xs';
    const resourcesToRender = query !== '' && !moduleMatches ? matchingResources : scopeFilteredResources;

    if (resourcesToRender.length === 0) {
      body.innerHTML = '<div class="px-5 py-5 text-center text-[11px] text-slate-400 dark:text-slate-500">No active resources matched in this module.</div>';
    } else {
      resourcesToRender.forEach(res => {
        const resourcePerms = rolePermissions[res.id] || [];
        const isFeatureEnabled = resourcePerms.length > 0;
        const isMyRoleHasResource = isSuperAdmin || myPermPairs.some(pair => pair.startsWith(res.id + '_'));
        const canUserToggleFeature = canEditUser && !isEditingOwnRole && isMyRoleHasResource;

        const row = document.createElement('div');
        row.className = `px-4 sm:px-5 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors ${isFeatureEnabled ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/60 dark:bg-slate-950/40'}`;

        const toggleReason = !canEditUser
          ? 'View-only access level cannot modify permissions'
          : (isEditingOwnRole
            ? 'You cannot modify your own role permissions'
            : (!isMyRoleHasResource
              ? 'Your role does not have access to delegate this resource'
              : 'Toggle feature visibility and baseline access'));

        const detailsDiv = document.createElement('div');
        detailsDiv.className = 'flex items-start gap-2.5 lg:w-[290px] xl:w-[320px] shrink-0 min-w-0';
        detailsDiv.innerHTML = `
          <label class="relative inline-flex items-center mt-0.5 shrink-0 ${!canUserToggleFeature ? 'opacity-40 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}" title="${escapePmHtml(toggleReason)}">
            <input type="checkbox" data-resource-toggle="${res.id}" ${isFeatureEnabled ? 'checked' : ''} ${!canUserToggleFeature ? 'disabled' : ''} onchange="if(typeof toggleFeatureEnable === 'function') toggleFeatureEnable(this)" class="sr-only peer">
            <div class="w-8 h-4.5 bg-slate-300 dark:bg-slate-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-[#1E3A8A] dark:peer-checked:bg-blue-600"></div>
          </label>
          <div class="space-y-0.5 min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <h5 class="font-bold text-slate-900 dark:text-slate-100 text-xs leading-snug">${escapePmHtml(res.name)}</h5>
              <span class="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-none border ${isFeatureEnabled ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'}">
                ${isFeatureEnabled ? 'Enabled' : 'Disabled'}
              </span>
              ${res.isArchived ? `<span class="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 font-bold uppercase px-1.5 py-0.5 rounded-none">Archived</span>` : ''}
              ${!isMyRoleHasResource ? `<span class="text-[10px] bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70 font-bold px-1.5 py-0.5 rounded-none">Outside Scope</span>` : ''}
            </div>
            ${res.desc ? `<p class="text-[11px] text-slate-500 dark:text-slate-400 leading-snug truncate" title="${escapePmHtml(res.desc)}">${escapePmHtml(res.desc)}</p>` : ''}
          </div>
        `;
        row.appendChild(detailsDiv);

        const actionsWrapper = document.createElement('div');
        actionsWrapper.className = 'flex flex-col items-start lg:items-end gap-1.5 flex-1 min-w-0';

        // Core CRUD (1-9) row - fits cleanly without orphan wrapping
        if (actionScope === 'ALL' || actionScope === 'CORE') {
          const crudStrip = document.createElement('div');
          crudStrip.className = 'flex items-center gap-1.5 flex-wrap lg:flex-nowrap xl:flex-nowrap lg:justify-end';
          coreCrudActions.forEach(act => {
            crudStrip.appendChild(
              renderActionButtonOrPill(res, act, resourcePerms, isSuperAdmin, myPermPairs, canEditUser, isEditingOwnRole, false)
            );
          });
          actionsWrapper.appendChild(crudStrip);
        }

        // DRRM Workflow (10-19) row - rendered ONLY for resources that support workflow actions
        if (actionScope === 'ALL' || actionScope === 'DRRM') {
          const supportedWorkflowActions = drrmWorkflowActions.filter(act => isActionSupportedForResource(res, act));
          if (supportedWorkflowActions.length > 0) {
            const wfStrip = document.createElement('div');
            wfStrip.className = 'flex items-center gap-1.5 flex-wrap lg:justify-end';
            supportedWorkflowActions.forEach(act => {
              wfStrip.appendChild(
                renderActionButtonOrPill(res, act, resourcePerms, isSuperAdmin, myPermPairs, canEditUser, isEditingOwnRole, true)
              );
            });
            actionsWrapper.appendChild(wfStrip);
          }
        }

        row.appendChild(actionsWrapper);
        body.appendChild(row);
      });
    }

    collapseInner.appendChild(body);
    collapseWrap.appendChild(collapseInner);
    card.appendChild(collapseWrap);

    cardsContainer.appendChild(card);
  });

  syncModuleFilterPillsAndToggles(bucketCounts);

  if (matrixFilterCount) {
    matrixFilterCount.textContent = `${renderedModulesCount} of ${visibleModules.length} modules shown`;
  }

  if (renderedModulesCount === 0) {
    cardsContainer.innerHTML = `
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-8 text-center space-y-2.5">
        <i data-lucide="folder-search" class="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto"></i>
        <p class="text-xs text-slate-500 dark:text-slate-400 font-semibold">No modules matched your active search or filters.</p>
        <div>
          <button type="button" onclick="if(typeof resetModuleFilters === 'function') resetModuleFilters()" class="pm-secondary-btn px-3 py-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 rounded-none cursor-pointer">
            Reset Module Filters
          </button>
        </div>
      </div>
    `;
  }

  initPmLucideIcons(cardsContainer);
  syncRoleModalHeader();
}
