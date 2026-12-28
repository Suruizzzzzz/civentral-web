// ACCESS CONTROL API

var scopeRoles = [];         // Live roles from database
var departmentsList = [];    // Live departments from database
var roleDeptAccess = [];     // Live role_department_access rows from database
var roleUserCounts = {};     // role_id -> assigned user count

window.selectedScopeRoleId = null;
window.savedScopes = {};     // role_id -> { globalMode, deptLockin, departmentIds: [] }
window.currentScopes = {};   // Working state

// FETCH ALL DATA FROM DATABASE API
async function fetchAccessControlData() {
  try {
    const [acResponse, usersResult] = await Promise.all([
      fetch('../../api/employee/access-control.php'),
      fetch('../../api/employee/users.php')
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
    ]);

    const result = await acResponse.json();

    if (usersResult && usersResult.status === 'success' && Array.isArray(usersResult.data)) {
      const counts = {};
      usersResult.data.forEach((u) => {
        const rid = Number(u.role_id || (u.roles && u.roles.role_id) || 0);
        if (rid > 0) {
          counts[rid] = (counts[rid] || 0) + 1;
        }
      });
      roleUserCounts = counts;
    }

    if (result.status === 'success') {
      scopeRoles = result.roles || [];
      departmentsList = result.departments || [];
      roleDeptAccess = result.role_department_access || [];

      const scopesMap = {};
      scopeRoles.forEach((role) => {
        const grantedDeptIds = roleDeptAccess
          .filter((rda) => rda.role_id === role.role_id)
          .map((rda) => rda.department_id);

        scopesMap[role.role_id] = {
          globalMode: !!role.is_global_access,
          deptLockin: !role.is_global_access && grantedDeptIds.length === 1,
          departmentIds: grantedDeptIds
        };
      });

      window.savedScopes = JSON.parse(JSON.stringify(scopesMap));
      window.currentScopes = JSON.parse(JSON.stringify(scopesMap));

      if (typeof updateAccessStats === 'function') updateAccessStats();
      if (typeof filterSecurityProfiles === 'function') filterSecurityProfiles();

      // Deep-link support (?role_id=...)
      const urlParams = new URLSearchParams(window.location.search);
      const requestedRoleId = parseInt(urlParams.get('role_id') || '', 10);
      if (!Number.isNaN(requestedRoleId) && scopeRoles.some((r) => Number(r.role_id) === requestedRoleId)) {
        if (typeof openBoundaryModal === 'function') openBoundaryModal(requestedRoleId);
      }
    } else {
      if (typeof renderSecurityProfilesTable === 'function') renderSecurityProfilesTable([]);
      if (typeof window.showToast === 'function') {
        window.showToast(result.message || 'Error loading access control data.', 'error');
      }
    }
  } catch (err) {
    console.error('Error fetching access control data:', err);
    if (typeof renderSecurityProfilesTable === 'function') renderSecurityProfilesTable([]);
    if (typeof window.showToast === 'function') {
      window.showToast('Network error connecting to database.', 'error');
    }
  }
}

// SAVE BOUNDARY RULES TO DATABASE
async function saveScopeChanges() {
  if (typeof window.hideAcPopover === 'function') window.hideAcPopover();

  const roleId = window.selectedScopeRoleId;
  if (!roleId) return;

  const current = window.currentScopes[roleId];
  if (!current) return;

  const saveBtn = document.getElementById('btnSaveAccessChanges');
  const origHtml = saveBtn ? saveBtn.innerHTML : '';
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.classList.add('opacity-75', 'cursor-not-allowed');
  }

  const payload = {
    role_id: roleId,
    is_global_access: !!current.globalMode,
    is_dept_lockin: !!current.deptLockin,
    department_ids: current.globalMode
      ? departmentsList.map((d) => d.department_id)
      : (current.departmentIds || [])
  };

  try {
    const response = await fetch('../../api/employee/access-control.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (result.status === 'success') {
      window.savedScopes = JSON.parse(JSON.stringify(window.currentScopes));
      if (typeof updateAccessStats === 'function') updateAccessStats();
      if (typeof filterSecurityProfiles === 'function') filterSecurityProfiles(false);
      if (typeof acCloseModal === 'function') acCloseModal('boundaryMappingModal');
      if (typeof window.showToast === 'function') {
        window.showToast(result.message || 'Access boundary rules saved successfully.', 'success');
      }
    } else {
      if (typeof window.showToast === 'function') {
        window.showToast(result.message || 'Failed to save access boundary rules.', 'error');
      }
    }
  } catch (err) {
    console.error('Error saving scope changes:', err);
    if (typeof window.showToast === 'function') {
      window.showToast('Failed to save boundary rules to database.', 'error');
    }
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.classList.remove('opacity-75', 'cursor-not-allowed');
      saveBtn.innerHTML = origHtml;
      if (typeof initAcLucideIcons === 'function') initAcLucideIcons(saveBtn);
    }
  }
}

window.fetchAccessControlData = fetchAccessControlData;
window.saveScopeChanges = saveScopeChanges;
