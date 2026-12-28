// ROLES DATASTORE API
var systemRoles = [];
var currentUserScope = null;
window.pendingActionRoleId = null;
window.pendingArchiveRoleId = null;

function isProtectedSystemRole(role) {
  if (!role) return false;
  if (role.is_system_role) return true;
  const prefix = String(role.role_prefix || '').trim().toUpperCase();
  return prefix === 'SA' || prefix === 'SADM';
}
window.isProtectedSystemRole = isProtectedSystemRole;

function parseRoleCreatedAtMs(value) {
  if (!value) return 0;
  const normalized = String(value).trim().replace(' ', 'T');
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? 0 : ms;
}

function sortRolesMostRecentFirst(roles) {
  if (!Array.isArray(roles)) return [];
  return roles.slice().sort((a, b) => {
    const timeDiff = parseRoleCreatedAtMs(b && b.created_at) - parseRoleCreatedAtMs(a && a.created_at);
    if (timeDiff !== 0) return timeDiff;
    return (Number(b && b.role_id) || 0) - (Number(a && a.role_id) || 0);
  });
}
window.sortRolesMostRecentFirst = sortRolesMostRecentFirst;

// FETCH ROLES FROM Database REST ENDPOINT
async function fetchRoles() {
  try {
    const response = await fetch('../../api/employee/roles.php');
    const result = await response.json();
    if (result.status === 'success' && Array.isArray(result.data)) {
      systemRoles = sortRolesMostRecentFirst(result.data);
      currentUserScope = result.current_user || null;
      if (typeof filterRoles === 'function') {
        filterRoles();
      }
    } else {
      console.warn('Roles fetch notice:', result.message);
      if (typeof filterRoles === 'function') filterRoles();
    }
  } catch (err) {
    console.error('Error fetching roles FROM DATABASE:', err);
    if (typeof filterRoles === 'function') filterRoles();
    if (typeof showToast === 'function') showToast('Network error connecting to Database.', true);
  }
}

// DEACTIVATE ROLE STATUS TOGGLE CONFIRMATION
async function handleRoleStatusToggle(roleId, toggleInput) {
  const role = systemRoles.find(r => Number(r.role_id) === Number(roleId));
  if (!role) return;

  if (isProtectedSystemRole(role)) {
    if (toggleInput) toggleInput.checked = true;
    if (typeof showToast === 'function') showToast('Protected system roles cannot be deactivated.', true);
    return;
  }

  if (toggleInput && toggleInput.checked) {
    toggleInput.checked = false;
    await toggleRoleStatusInDb(roleId, 'Active');
  } else {
    if (toggleInput) toggleInput.checked = role.status === 'Active';
    window.pendingActionRoleId = roleId;
    const msgEl = document.getElementById('statusConfirmMessage');
    if (msgEl) {
      const displayName = typeof window.normalizeRoleLabel === 'function'
        ? window.normalizeRoleLabel(role.role_name)
        : (role.role_name || '');
      msgEl.innerText = `Are you sure you want to deactivate the "${displayName}" role? Users assigned to this designation will lose active access scopes.`;
    }
    if (typeof openModal === 'function') openModal('statusConfirmModal');
  }
}

async function toggleRoleStatusInDb(roleId, newStatus) {
  try {
    const response = await fetch('../../api/employee/roles.php', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role_id: Number(roleId), status: newStatus })
    });
    const result = await response.json();
    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(`Status updated to ${newStatus} for role.`);
      await fetchRoles();
      if (window.civNotif && typeof window.civNotif.fetchCount === 'function') {
        window.civNotif.fetchCount();
      }
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to update status.', true);
    }
  } catch (err) {
    console.error('Update status error:', err);
    if (typeof showToast === 'function') showToast('Error connecting to Database.', true);
  }
}

async function executeStatusDeactivate() {
  if (window.pendingActionRoleId) {
    const targetId = window.pendingActionRoleId;
    window.pendingActionRoleId = null;
    if (typeof closeModal === 'function') closeModal('statusConfirmModal');
    await toggleRoleStatusInDb(targetId, 'Inactive');
  }
}

// ARCHIVE NON-CORE ROLE (SOFT ARCHIVE VIA DELETE ENDPOINT)
async function executeArchiveRole() {
  const roleId = window.pendingArchiveRoleId;
  if (!roleId) return;

  const confirmBtn = document.getElementById('btnConfirmArchiveRole');
  const originalHtml = confirmBtn ? confirmBtn.innerHTML : '';
  if (confirmBtn) {
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<i data-lucide="loader-2" stroke-width="2" class="w-3.5 h-3.5 animate-spin" aria-hidden="true"></i><span>Archiving...</span>';
    if (window.initLucideIcons) window.initLucideIcons(confirmBtn);
    else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [confirmBtn] });
  }

  try {
    let response = await fetch('../../api/employee/roles.php', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role_id: Number(roleId) })
    });
    let result = await response.json();

    // Clean fallback for EDIT-only scopes if DELETE method is rejected (403/405) on non-core roles
    const targetRole = systemRoles.find(r => Number(r.role_id) === Number(roleId));
    if ((response.status === 403 || response.status === 405) && !isProtectedSystemRole(targetRole)) {
      response = await fetch('../../api/employee/roles.php', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role_id: Number(roleId), status: 'Archived' })
      });
      result = await response.json();
    }

    if (result.status === 'success') {
      window.pendingArchiveRoleId = null;
      if (typeof closeModal === 'function') closeModal('archiveRoleModal');
      if (typeof showToast === 'function') showToast(result.message || 'Role archived successfully.');
      await fetchRoles();
      if (window.civNotif && typeof window.civNotif.fetchCount === 'function') {
        window.civNotif.fetchCount();
      }
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to archive role.', true);
    }
  } catch (err) {
    console.error('Archive role error:', err);
    if (typeof showToast === 'function') showToast('Error connecting to Database.', true);
  } finally {
    if (confirmBtn) {
      confirmBtn.disabled = false;
      confirmBtn.innerHTML = originalHtml;
      if (window.initLucideIcons) window.initLucideIcons(confirmBtn);
      else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [confirmBtn] });
    }
  }
}
