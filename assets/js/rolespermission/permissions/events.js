// PERMISSIONS MODAL LIFECYCLE, COLLAPSIBLE ACCORDIONS, FILTERS & CHECKBOX EVENTS

function pmOpenModal(modalId = 'rolePermissionsModal') {
  if (!modalId || typeof modalId !== 'string') return;
  if (typeof window.hidePmActionPopover === 'function') window.hidePmActionPopover(true);
  if (typeof closeAllPmDropdowns === 'function') closeAllPmDropdowns();

  const modal = document.getElementById(modalId);
  const card = modalId === 'rolePermissionsModal'
    ? document.getElementById('rolePermissionsModalCard')
    : (modal ? modal.querySelector('.transform') : null);
  if (!modal || !modal.classList) return;

  modal.classList.remove('opacity-0', 'pointer-events-none');
  modal.classList.add('opacity-100', 'pointer-events-auto');
  if (card && card.classList) {
    card.classList.remove('scale-95', 'opacity-0');
    card.classList.add('scale-100', 'opacity-100');
  }

  if (typeof initPmLucideIcons === 'function') initPmLucideIcons(modal);
}

function pmCloseModal(modalId = 'rolePermissionsModal') {
  if (!modalId || typeof modalId !== 'string') return;
  if (typeof window.hidePmActionPopover === 'function') window.hidePmActionPopover(true);
  if (typeof closeAllPmDropdowns === 'function') closeAllPmDropdowns();

  const modal = document.getElementById(modalId);
  const card = modalId === 'rolePermissionsModal'
    ? document.getElementById('rolePermissionsModalCard')
    : (modal ? modal.querySelector('.transform') : null);
  if (!modal || !modal.classList) return;

  modal.classList.remove('opacity-100', 'pointer-events-auto');
  modal.classList.add('opacity-0', 'pointer-events-none');
  if (card && card.classList) {
    card.classList.remove('scale-100', 'opacity-100');
    card.classList.add('scale-95', 'opacity-0');
  }
}

window.pmOpenModal = pmOpenModal;
window.pmCloseModal = pmCloseModal;

// OPEN ROLE PERMISSIONS MODAL FOR A SELECTED ROLE (COLLAPSED BY DEFAULT)
function openRolePermissionsModal(roleId) {
  if (!roleId) return;
  if (typeof window.hidePmActionPopover === 'function') window.hidePmActionPopover(true);

  window.selectedRoleId = roleId;
  window.currentPermissions[roleId] = JSON.parse(JSON.stringify((window.savedPermissions && window.savedPermissions[roleId]) || {}));
  if (typeof setDirtyState === 'function') setDirtyState(false, 0);

  // Start every module collapsed and reset filters cleanly
  window.pmExpandedModules = {};
  window.pmModuleStatusFilter = 'ALL';
  window.pmModuleGroupFilter = 'ALL';
  window.pmActionScopeFilter = 'ALL';

  const moduleSearchInput = document.getElementById('moduleSearchInput');
  if (moduleSearchInput) moduleSearchInput.value = '';
  const actionScopeSel = document.getElementById('moduleActionScopeFilter');
  if (actionScopeSel) {
    actionScopeSel.value = 'ALL';
    if (typeof syncPmSelectUI === 'function') syncPmSelectUI('moduleActionScopeFilter');
  }
  if (typeof populateModuleGroupFilter === 'function') populateModuleGroupFilter();

  if (typeof renderModalModuleCards === 'function') renderModalModuleCards();

  const scrollBody = document.getElementById('pmModalScrollBody');
  if (scrollBody) scrollBody.scrollTop = 0;

  pmOpenModal('rolePermissionsModal');
}

// CLOSE MODAL WITH UNSAVED CHANGES CONFIRMATION
async function requestCloseRolePermissionsModal() {
  if (typeof window.hidePmActionPopover === 'function') window.hidePmActionPopover(true);
  if (typeof closeAllPmDropdowns === 'function') closeAllPmDropdowns();

  if (window.isDirty && window.selectedRoleId) {
    const changeCount = typeof countChangedPermissions === 'function' ? countChangedPermissions(window.selectedRoleId) : 0;
    if (window.Swal && typeof window.Swal.fire === 'function') {
      const res = await window.Swal.fire({
        title: 'Unsaved Permission Changes',
        html: `<p class="text-xs text-slate-600">You have <strong>${changeCount || 'unsaved'}</strong> permission ${changeCount === 1 ? 'change' : 'changes'}. Discard them and close?</p>`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Discard & Close',
        cancelButtonText: 'Keep Editing',
        confirmButtonColor: '#1E3A8A',
        cancelButtonColor: '#64748b',
        reverseButtons: true
      });
      if (!res.isConfirmed) return;
    }

    window.currentPermissions[window.selectedRoleId] = JSON.parse(
      JSON.stringify((window.savedPermissions && window.savedPermissions[window.selectedRoleId]) || {})
    );
    if (typeof setDirtyState === 'function') setDirtyState(false, 0);
  }

  pmCloseModal('rolePermissionsModal');
}

// MODAL ACCORDION EXPAND / COLLAPSE HANDLERS (animate smoothly in-place without DOM wipe)
function syncAccordionCardDomState(card, expanded) {
  if (!card) return;
  card.classList.toggle('is-expanded', !!expanded);
  const header = card.querySelector('.pm-mod-header');
  if (header) header.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  const collapseWrap = card.querySelector('.pm-accordion-collapse');
  if (collapseWrap) collapseWrap.setAttribute('aria-hidden', expanded ? 'false' : 'true');
}

function toggleModalModuleCollapse(moduleId) {
  const nextExpanded = !window.pmExpandedModules[moduleId];
  window.pmExpandedModules[moduleId] = nextExpanded;

  const container = document.getElementById('moduleCardsContainer');
  const card = container ? container.querySelector(`.pm-module-accordion[data-module-id="${moduleId}"]`) : null;
  if (card) {
    syncAccordionCardDomState(card, nextExpanded);
  } else if (typeof renderModalModuleCards === 'function') {
    renderModalModuleCards();
  }
}

function expandAllModalModules() {
  const visibleModules = typeof getVisibleModulesList === 'function' ? getVisibleModulesList() : modulesData;
  visibleModules.forEach(mod => {
    window.pmExpandedModules[mod.id] = true;
  });

  const container = document.getElementById('moduleCardsContainer');
  const cards = container ? container.querySelectorAll('.pm-module-accordion[data-module-id]') : [];
  if (cards.length > 0) {
    cards.forEach(card => {
      const modId = card.getAttribute('data-module-id');
      if (modId) window.pmExpandedModules[modId] = true;
      syncAccordionCardDomState(card, true);
    });
  } else if (typeof renderModalModuleCards === 'function') {
    renderModalModuleCards();
  }
}

function collapseAllModalModules() {
  window.pmExpandedModules = {};

  const container = document.getElementById('moduleCardsContainer');
  const cards = container ? container.querySelectorAll('.pm-module-accordion[data-module-id]') : [];
  if (cards.length > 0) {
    cards.forEach(card => syncAccordionCardDomState(card, false));
  } else if (typeof renderModalModuleCards === 'function') {
    renderModalModuleCards();
  }
}

// MODAL FILTER HANDLERS
function onModuleGroupFilterChange() {
  const sel = document.getElementById('moduleGroupFilter');
  window.pmModuleGroupFilter = sel ? sel.value : 'ALL';
  if (typeof renderModalModuleCards === 'function') renderModalModuleCards();
}

function onModuleActionScopeChange() {
  const sel = document.getElementById('moduleActionScopeFilter');
  window.pmActionScopeFilter = sel ? sel.value : 'ALL';
  if (typeof renderModalModuleCards === 'function') renderModalModuleCards();
}

function setModuleStatusFilter(status) {
  window.pmModuleStatusFilter = status || 'ALL';
  if (typeof renderModalModuleCards === 'function') renderModalModuleCards();
}

function resetModuleFilters() {
  const searchInput = document.getElementById('moduleSearchInput');
  if (searchInput) searchInput.value = '';
  const actionScopeSel = document.getElementById('moduleActionScopeFilter');
  if (actionScopeSel) {
    actionScopeSel.value = 'ALL';
    if (typeof syncPmSelectUI === 'function') syncPmSelectUI('moduleActionScopeFilter');
  }
  window.pmModuleGroupFilter = 'ALL';
  window.pmActionScopeFilter = 'ALL';
  window.pmModuleStatusFilter = 'ALL';
  if (typeof populateModuleGroupFilter === 'function') populateModuleGroupFilter();
  if (typeof renderModalModuleCards === 'function') renderModalModuleCards();
}

// FEATURE & CHECKBOX HANDLERS INSIDE MODAL
function toggleFeatureEnable(toggleChk) {
  const resourceId = parseInt(toggleChk.getAttribute('data-resource-toggle'), 10);
  const roleId = window.selectedRoleId;
  if (!roleId || isNaN(resourceId)) return;

  if (!window.currentPermissions[roleId]) {
    window.currentPermissions[roleId] = {};
  }

  if (toggleChk.checked) {
    const viewActionObj = actionsData.find(a => !a.isArchived && a.action_name.toUpperCase() === 'VIEW');
    if (viewActionObj) {
      window.currentPermissions[roleId][resourceId] = [viewActionObj.action_id];
    } else {
      const firstActive = actionsData.find(a => !a.isArchived);
      window.currentPermissions[roleId][resourceId] = firstActive ? [firstActive.action_id] : [];
    }
  } else {
    window.currentPermissions[roleId][resourceId] = [];
  }

  if (typeof checkDirtyState === 'function') checkDirtyState();
  if (typeof renderModalModuleCards === 'function') renderModalModuleCards();
}

function toggleResourcePermission(chk) {
  const resourceId = parseInt(chk.getAttribute('data-resource'), 10);
  const actionId = parseInt(chk.getAttribute('data-action'), 10);
  const roleId = window.selectedRoleId;
  if (!roleId || isNaN(resourceId) || isNaN(actionId)) return;

  if (!window.currentPermissions[roleId]) {
    window.currentPermissions[roleId] = {};
  }
  if (!window.currentPermissions[roleId][resourceId]) {
    window.currentPermissions[roleId][resourceId] = [];
  }

  const resourcePerms = window.currentPermissions[roleId][resourceId];
  if (chk.checked) {
    if (!resourcePerms.includes(actionId)) {
      resourcePerms.push(actionId);
    }
  } else {
    window.currentPermissions[roleId][resourceId] = resourcePerms.filter(a => Number(a) !== actionId);
  }

  if (typeof checkDirtyState === 'function') checkDirtyState();
  if (typeof renderModalModuleCards === 'function') renderModalModuleCards();
}

function toggleModuleMaster(masterChk) {
  const moduleName = masterChk.getAttribute('data-module-master');
  const roleId = window.selectedRoleId;

  const modObj = modulesData.find(m => m.name === moduleName);
  if (!modObj || !roleId) return;

  if (!window.currentPermissions[roleId]) {
    window.currentPermissions[roleId] = {};
  }

  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const myPermPairs = (currentUserScope && Array.isArray(currentUserScope.granted_perm_pairs)) ? currentUserScope.granted_perm_pairs : [];
  const modResources = typeof getVisibleResourcesForModule === 'function' ? getVisibleResourcesForModule(modObj) : modObj.resources;
  const visibleActions = typeof getVisibleActionsList === 'function' ? getVisibleActionsList() : actionsData;

  modResources.forEach(res => {
    if (masterChk.checked) {
      const allowedActionIds = visibleActions
        .filter(a => {
          const supported = typeof isActionSupportedForResource === 'function' ? isActionSupportedForResource(res, a) : false;
          const delegatable = isSuperAdmin || myPermPairs.includes(res.id + '_' + a.action_id);
          return supported && delegatable;
        })
        .map(a => a.action_id);
      window.currentPermissions[roleId][res.id] = allowedActionIds;
    } else {
      window.currentPermissions[roleId][res.id] = [];
    }
  });

  if (typeof checkDirtyState === 'function') checkDirtyState();
  if (typeof renderModalModuleCards === 'function') renderModalModuleCards();
}

// ACTION: RESET ACTIVE ROLE PERMISSIONS TO EMPTY (SWAL-GATED)
async function resetToDefaults() {
  const roleId = window.selectedRoleId;
  if (!roleId) return;

  const activeRoleObj = Array.isArray(rolesData) ? rolesData.find(r => r.role_id === roleId) : null;
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const userRoleId = currentUserScope ? currentUserScope.role_id : null;
  if (!isSuperAdmin && roleId === userRoleId) {
    if (typeof notifyPmToast === 'function') {
      notifyPmToast('warning', 'View-Only Restriction', 'You cannot reset permissions for your own role.');
    }
    return;
  }

  const roleLabel = activeRoleObj ? escapePmHtml(normalizePmLabel(activeRoleObj.role_name)) : 'this role';

  if (window.Swal && typeof window.Swal.fire === 'function') {
    const res = await window.Swal.fire({
      title: 'Reset Role Permissions?',
      html: `<p class="text-xs text-slate-600">This will clear all checked permissions for <strong>${roleLabel}</strong>. Nothing is saved to the database until you click Save Changes.</p>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Reset Permissions',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#1E3A8A',
      cancelButtonColor: '#64748b',
      reverseButtons: true
    });
    if (!res.isConfirmed) return;
  }

  window.currentPermissions[roleId] = {};
  if (typeof checkDirtyState === 'function') checkDirtyState();
  if (typeof renderModalModuleCards === 'function') renderModalModuleCards();
  if (typeof notifyPmToast === 'function') {
    notifyPmToast('warning', 'Permissions Cleared', 'Click Save Changes to persist the empty set, or Cancel to discard.');
  }
}
