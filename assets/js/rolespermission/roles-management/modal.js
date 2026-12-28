// MODAL CONTROL HELPERS
function dismissAllRolesPopovers() {
  if (typeof window.hideRolesManagementPopover === 'function') window.hideRolesManagementPopover();
  ['rmActionFloatingPopover', 'mmActionFloatingPopover', 'udActionFloatingPopover', 'asActionFloatingPopover'].forEach((pid) => {
    const popEl = document.getElementById(pid);
    if (popEl && popEl.classList) {
      popEl.classList.remove('opacity-100', 'translate-y-0');
      popEl.classList.add('opacity-0', 'translate-y-1', 'hidden');
    }
  });
}

function openModal(id) {
  if (!id || typeof id !== 'string') return;
  dismissAllRolesPopovers();
  if (typeof window.closeAllRolesDropdowns === 'function') window.closeAllRolesDropdowns();
  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  modal.classList.remove('opacity-0', 'pointer-events-none');
  modal.classList.add('opacity-100', 'pointer-events-auto');
  const innerCard = typeof modal.querySelector === 'function' ? modal.querySelector('.transform') : null;
  if (innerCard && innerCard.classList) {
    innerCard.classList.remove('scale-95');
    innerCard.classList.add('scale-100');
  }
  if (window.initLucideIcons) window.initLucideIcons(modal);
  else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [modal] });
}

function closeModal(id) {
  if (!id || typeof id !== 'string') return;
  if (typeof window.closeAllRolesDropdowns === 'function') window.closeAllRolesDropdowns();
  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  modal.classList.remove('opacity-100', 'pointer-events-auto');
  modal.classList.add('opacity-0', 'pointer-events-none');
  const innerCard = typeof modal.querySelector === 'function' ? modal.querySelector('.transform') : null;
  if (innerCard && innerCard.classList) {
    innerCard.classList.remove('scale-100');
    innerCard.classList.add('scale-95');
  }
}

window.rmOpenModal = openModal;
window.rmCloseModal = closeModal;
window.openModal = openModal;
window.closeModal = closeModal;

function setRoleModalIcon(iconName) {
  const iconBox = document.getElementById('roleModalIconBox');
  if (!iconBox) return;
  iconBox.innerHTML = `<i id="roleModalIcon" data-lucide="${iconName}" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>`;
  if (window.initLucideIcons) window.initLucideIcons(iconBox);
  else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [iconBox] });
}

// CREATE / EDIT ROLE MODAL HANDLERS
function openCreateModal() {
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canCreate = isSuperAdmin || grantedActions.includes('CREATE');

  if (!canCreate) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot create system roles.', true);
    return;
  }

  const form = document.getElementById('roleForm');
  if (form) form.reset();

  const idRef = document.getElementById('roleIdRef');
  if (idRef) idRef.value = '';

  const prefixInput = document.getElementById('rolePrefix');
  if (prefixInput) prefixInput.dataset.manual = 'false';

  const statusSelect = document.getElementById('roleStatus');
  if (statusSelect) {
    statusSelect.value = 'Active';
    statusSelect.disabled = false;
    if (typeof window.syncRolesSelect === 'function') window.syncRolesSelect(statusSelect);
  }

  const sysNote = document.getElementById('roleStatusSystemNote');
  if (sysNote) sysNote.classList.add('hidden');

  const titleEl = document.getElementById('roleModalTitle');
  if (titleEl) titleEl.innerText = 'Create System Role';
  const subtitleEl = document.getElementById('roleModalSubtitle');
  if (subtitleEl) subtitleEl.innerText = 'Configure database role attributes and global access scope.';
  setRoleModalIcon('shield-plus');

  openModal('roleModal');
}

function openEditModal(roleId) {
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canEdit = isSuperAdmin || grantedActions.includes('EDIT');

  if (!canEdit) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot modify system roles.', true);
    return;
  }

  const role = systemRoles.find(r => Number(r.role_id) === Number(roleId));
  if (!role) return;

  const isProtectedCore = typeof window.isProtectedSystemRole === 'function'
    ? window.isProtectedSystemRole(role)
    : !!role.is_system_role;

  const normName = typeof window.normalizeRoleLabel === 'function'
    ? window.normalizeRoleLabel(role.role_name || '')
    : (role.role_name || '');

  document.getElementById('roleIdRef').value = role.role_id;
  document.getElementById('roleName').value = role.role_name || '';
  document.getElementById('rolePrefix').value = role.role_prefix || '';
  document.getElementById('rolePrefix').dataset.manual = 'true';

  const globalChk = document.getElementById('roleIsGlobalAccess');
  if (globalChk && globalChk.type === 'checkbox') {
    globalChk.checked = !!role.is_global_access;
  }

  document.getElementById('roleDesc').value = role.description || '';

  const statusSelect = document.getElementById('roleStatus');
  if (statusSelect) {
    const rawStatus = String(role.status || 'Active').trim().toLowerCase();
    statusSelect.value = rawStatus === 'archived' ? 'Archived' : (rawStatus === 'inactive' ? 'Inactive' : 'Active');
    statusSelect.disabled = isProtectedCore;
    if (typeof window.syncRolesSelect === 'function') window.syncRolesSelect(statusSelect);
  }

  const sysNote = document.getElementById('roleStatusSystemNote');
  if (sysNote) sysNote.classList.toggle('hidden', !isProtectedCore);

  const titleEl = document.getElementById('roleModalTitle');
  if (titleEl) titleEl.innerText = `Edit Role: ${normName}`;
  const subtitleEl = document.getElementById('roleModalSubtitle');
  if (subtitleEl) {
    subtitleEl.innerText = isProtectedCore
      ? 'Protected System Core designation — operational status remains Active.'
      : 'Update role designation, scope description, or operational status.';
  }
  setRoleModalIcon('square-pen');

  openModal('roleModal');
}

// ARCHIVE ROLE CONFIRMATION MODAL
function openArchiveRoleModal(roleId) {
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canEdit = isSuperAdmin || grantedActions.includes('EDIT');

  if (!canEdit) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot archive system roles.', true);
    return;
  }

  const role = systemRoles.find(r => Number(r.role_id) === Number(roleId));
  if (!role) return;

  const isProtectedCore = typeof window.isProtectedSystemRole === 'function'
    ? window.isProtectedSystemRole(role)
    : !!role.is_system_role;

  if (isProtectedCore) {
    if (typeof showToast === 'function') showToast('Protected system roles cannot be archived.', true);
    return;
  }

  if (String(role.status || '').trim().toLowerCase() === 'archived') {
    if (typeof showToast === 'function') showToast('This role is already archived.', true);
    return;
  }

  window.pendingArchiveRoleId = Number(role.role_id);

  const normName = typeof window.normalizeRoleLabel === 'function'
    ? window.normalizeRoleLabel(role.role_name || '')
    : (role.role_name || '');
  const prefix = String(role.role_prefix || '').trim().toUpperCase();

  const badgeEl = document.getElementById('archiveRoleTargetBadge');
  const nameEl = document.getElementById('archiveRoleTargetName');
  const prefixEl = document.getElementById('archiveRoleTargetPrefix');
  const msgEl = document.getElementById('archiveRoleConfirmMessage');

  if (badgeEl) badgeEl.classList.remove('hidden');
  if (nameEl) nameEl.textContent = normName;
  if (prefixEl) prefixEl.textContent = prefix || 'ROLE';
  if (msgEl) {
    msgEl.textContent = `Are you sure you want to archive "${normName}" (${prefix})? It will be moved out of active assignments while preserving historical audit logs. You can restore it later by editing its status to Active.`;
  }

  openModal('archiveRoleModal');
}
window.openArchiveRoleModal = openArchiveRoleModal;
