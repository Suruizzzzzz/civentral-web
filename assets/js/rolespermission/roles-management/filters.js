// ROLES MANAGEMENT FILTERS

// FILTER ROLES IN REAL TIME
function filterRoles() {
  if (typeof window.resetRolePage === 'function') {
    window.resetRolePage();
  }

  const searchInput = document.getElementById('roleSearchInput');
  const globalAccessFilter = document.getElementById('globalAccessFilterSelect');
  const statusFilter = document.getElementById('statusFilterSelect');

  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const globalVal = globalAccessFilter ? globalAccessFilter.value : 'ALL';
  const statusVal = statusFilter ? statusFilter.value : 'ALL';

  const filtered = systemRoles.filter(role => {
    const normName = typeof window.normalizeRoleLabel === 'function'
      ? window.normalizeRoleLabel(role.role_name || '')
      : (role.role_name || '');
    const normDesc = typeof window.normalizeRoleLabel === 'function'
      ? window.normalizeRoleLabel(role.description || '')
      : (role.description || '');
    const isProtectedCore = typeof window.isProtectedSystemRole === 'function'
      ? window.isProtectedSystemRole(role)
      : !!role.is_system_role;

    const matchesQuery = !query ||
      (role.role_name || '').toLowerCase().includes(query) ||
      normName.toLowerCase().includes(query) ||
      (role.role_prefix || '').toLowerCase().includes(query) ||
      (role.description || '').toLowerCase().includes(query) ||
      normDesc.toLowerCase().includes(query) ||
      (query === 'system' && isProtectedCore);

    const matchesGlobal = globalVal === 'ALL' ||
      (globalVal === 'GLOBAL' && !!role.is_global_access) ||
      (globalVal === 'DEPARTMENT' && !role.is_global_access);

    const matchesStatus = statusVal === 'ALL' ||
      String(role.status || '').trim().toLowerCase() === statusVal.toLowerCase();

    return matchesQuery && matchesGlobal && matchesStatus;
  });

  const ordered = typeof window.sortRolesMostRecentFirst === 'function'
    ? window.sortRolesMostRecentFirst(filtered)
    : filtered;

  if (typeof renderRoles === 'function') renderRoles(ordered);
}

// INTERACTIVE METRIC CARD FILTER & NAVIGATION
function filterByCard(type) {
  const globalSelect = document.getElementById('globalAccessFilterSelect');
  const statusSelect = document.getElementById('statusFilterSelect');
  const searchInputEl = document.getElementById('roleSearchInput');

  const legacyClasses = [
    'is-active',
    'ring-2',
    'ring-[#1E3A8A]',
    'dark:ring-[#93C5FD]',
    'ring-emerald-600',
    'dark:ring-emerald-400',
    'ring-amber-600',
    'dark:ring-amber-400',
    'ring-cyan-500',
    'ring-blue-500',
    'ring-emerald-500',
    'ring-amber-500',
    'ring-brand-medium'
  ];

  document.querySelectorAll('.role-metric-card').forEach(card => {
    card.classList.remove(...legacyClasses);
  });

  if (type === 'ALL') {
    if (globalSelect) globalSelect.value = 'ALL';
    if (statusSelect) statusSelect.value = 'ALL';
    if (searchInputEl) searchInputEl.value = '';
    const card = document.getElementById('cardTotalRoles');
    if (card) card.classList.add('is-active');
  } else if (type === 'GLOBAL') {
    if (globalSelect) globalSelect.value = 'GLOBAL';
    if (statusSelect) statusSelect.value = 'ALL';
    if (searchInputEl) searchInputEl.value = '';
    const card = document.getElementById('cardGlobalRoles');
    if (card) card.classList.add('is-active');
  } else if (type === 'ACTIVE') {
    if (statusSelect) statusSelect.value = 'Active';
    if (globalSelect) globalSelect.value = 'ALL';
    if (searchInputEl) searchInputEl.value = '';
    const card = document.getElementById('cardActiveRoles');
    if (card) card.classList.add('is-active');
  } else if (type === 'SYSTEM') {
    if (globalSelect) globalSelect.value = 'ALL';
    if (statusSelect) statusSelect.value = 'ALL';
    if (searchInputEl) searchInputEl.value = 'system';
    const card = document.getElementById('cardSystemRoles');
    if (card) card.classList.add('is-active');
  }

  if (typeof window.syncRolesSelect === 'function') {
    if (globalSelect) window.syncRolesSelect(globalSelect);
    if (statusSelect) window.syncRolesSelect(statusSelect);
  }

  filterRoles();

  const targetTable = document.getElementById('roleSearchInput');
  if (targetTable) {
    targetTable.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
