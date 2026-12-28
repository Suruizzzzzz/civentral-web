// PERMISSIONS DATABASE API

var rolesData = [];           // Live roles FROM DATABASE
var roleDepartmentsData = []; // Live departments FROM DATABASE
var modulesData = [];         // Live modules and nested resources FROM DATABASE
var actionsData = [];         // Live actions FROM DATABASE
var currentUserScope = null;

function notifyPmToast(type, title, message) {
  if (typeof window.showToast === 'function') {
    window.showToast({ type, title, message });
  }
}

function populatePmDepartmentFilter() {
  const deptSelect = document.getElementById('pmDepartmentFilter');
  if (!deptSelect) return;

  const currentVal = deptSelect.value || 'ALL';
  deptSelect.innerHTML = '<option value="ALL">All Departments</option>';
  roleDepartmentsData.forEach(d => {
    const opt = document.createElement('option');
    opt.value = String(d.department_id);
    opt.textContent = normalizePmLabel(d.department_name);
    deptSelect.appendChild(opt);
  });
  deptSelect.value = currentVal;

  if (typeof syncPmSelectUI === 'function') {
    syncPmSelectUI('pmDepartmentFilter');
  }
}

function populateModuleGroupFilter() {
  const groupSelect = document.getElementById('moduleGroupFilter');
  if (!groupSelect) return;

  const currentVal = window.pmModuleGroupFilter || groupSelect.value || 'ALL';
  const visibleModules = typeof getVisibleModulesList === 'function' ? getVisibleModulesList() : modulesData;
  const groupSet = new Set();

  visibleModules.forEach(mod => {
    const grp = mod.group || classifyModuleGroup(mod);
    mod.group = grp;
    groupSet.add(grp);
  });

  const preferredOrder = [
    'Core Platform & IAM',
    'Education & Scholarship',
    'Social Services & Welfare',
    'Housing, Urban Planning & Residents',
    'DRRM & Emergency',
    'Transport & Mobility',
    'Public Assets, Facilities & Cemetery',
    'Barangay & Citizen Services'
  ];

  const sortedGroups = Array.from(groupSet).sort((a, b) => {
    const idxA = preferredOrder.indexOf(a);
    const idxB = preferredOrder.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    if (a === 'General Operations') return 1;
    if (b === 'General Operations') return -1;
    return a.localeCompare(b);
  });

  groupSelect.innerHTML = '<option value="ALL">All Domains / Groups</option>';
  sortedGroups.forEach(grp => {
    const opt = document.createElement('option');
    opt.value = grp;
    opt.textContent = grp;
    groupSelect.appendChild(opt);
  });

  groupSelect.value = sortedGroups.includes(currentVal) ? currentVal : 'ALL';
  window.pmModuleGroupFilter = groupSelect.value;

  if (typeof syncPmSelectUI === 'function') {
    syncPmSelectUI('moduleGroupFilter');
  }
}

// FETCH ALL PERMISSIONS MATRIX DATA FROM DATABASE API
async function fetchPermissionsData() {
  try {
    const response = await fetch('../../api/employee/permissions.php');
    const result = await response.json();

    if (result.status === 'success') {
      currentUserScope = result.current_user || null;
      rolesData = result.roles || [];
      roleDepartmentsData = result.departments || [];
      actionsData = (result.actions || []).map(a => ({
        ...a,
        action_name: normalizePmLabel(a.action_name || ''),
        isArchived: typeof isPmActionArchived === 'function' ? isPmActionArchived(a) : false
      }));

      const dbModules = result.modules || [];
      const dbResources = result.resources || [];
      const dbPermissions = result.permissions || [];
      const dbRolePermissions = result.role_permissions || [];

      populatePmDepartmentFilter();

      const resourceSupportedActionsMapFromDb = {};
      dbPermissions.forEach(p => {
        if (p.status !== 'Inactive') {
          const rId = parseInt(p.resource_id, 10);
          const aId = parseInt(p.action_id, 10);
          if (!isNaN(rId) && !isNaN(aId)) {
            if (!resourceSupportedActionsMapFromDb[rId]) {
              resourceSupportedActionsMapFromDb[rId] = [];
            }
            if (!resourceSupportedActionsMapFromDb[rId].includes(aId)) {
              resourceSupportedActionsMapFromDb[rId].push(aId);
            }
          }
        }
      });

      modulesData = dbModules.map(m => {
        const resList = dbResources
          .filter(r => r.module_id === m.module_id)
          .map(r => ({
            id: r.resource_id,
            name: normalizePmLabel(r.resource_name),
            route: String(r.resource_route || '').trim(),
            desc: normalizePmLabel(r.description || r.resource_route || ''),
            status: r.status || 'Active',
            isArchived: isPmItemArchived(r) || Number(r.resource_id) === 182 || Number(r.resource_id) === 188,
            supported_action_ids: resourceSupportedActionsMapFromDb[r.resource_id] || []
          }));

        const modObj = {
          id: m.module_id,
          name: normalizePmLabel(m.module_name),
          desc: normalizePmLabel(m.description || ''),
          status: m.status || 'Active',
          isArchived: isPmItemArchived(m) || Number(m.module_id) === 104,
          resources: resList
        };
        modObj.group = classifyModuleGroup(modObj);
        return modObj;
      });

      populateModuleGroupFilter();

      const permIdMap = {};
      dbPermissions.forEach(p => {
        permIdMap[p.permission_id] = {
          resource_id: p.resource_id,
          action_id: p.action_id
        };
      });

      const permissionsMap = {};
      rolesData.forEach(r => {
        permissionsMap[r.role_id] = {};
      });

      dbRolePermissions.forEach(rp => {
        const pInfo = permIdMap[rp.permission_id];
        if (pInfo && permissionsMap[rp.role_id]) {
          if (!permissionsMap[rp.role_id][pInfo.resource_id]) {
            permissionsMap[rp.role_id][pInfo.resource_id] = [];
          }
          if (!permissionsMap[rp.role_id][pInfo.resource_id].includes(pInfo.action_id)) {
            permissionsMap[rp.role_id][pInfo.resource_id].push(pInfo.action_id);
          }
        }
      });

      window.savedPermissions = JSON.parse(JSON.stringify(permissionsMap));
      window.currentPermissions = JSON.parse(JSON.stringify(permissionsMap));
      if (typeof setDirtyState === 'function') setDirtyState(false, 0);

      if (typeof updatePermissionsStats === 'function') updatePermissionsStats();
      if (typeof filterPermissionRoles === 'function') filterPermissionRoles(true);
    } else {
      if (typeof updatePermissionsStats === 'function') updatePermissionsStats();
      if (typeof filterPermissionRoles === 'function') filterPermissionRoles(true);
      notifyPmToast('error', 'Load Failed', result.message || 'Error loading permissions matrix data.');
    }
  } catch (err) {
    console.error('Error fetching permissions matrix data:', err);
    if (typeof updatePermissionsStats === 'function') updatePermissionsStats();
    if (typeof filterPermissionRoles === 'function') filterPermissionRoles(true);
    notifyPmToast('error', 'Network Error', 'Unable to load permissions matrix from database.');
  }
}

// ACTION: SAVE PERMISSION MATRIX CHANGES TO DATABASE
async function saveChanges() {
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const userRoleId = currentUserScope ? currentUserScope.role_id : null;
  const grantedActions = currentUserScope ? (currentUserScope.granted_actions || []) : [];
  const canEdit = isSuperAdmin || grantedActions.includes('EDIT') || grantedActions.includes('CREATE');

  if (!canEdit) {
    notifyPmToast('warning', 'View-Only Access', 'Your account does not have permission to modify role permissions.');
    return;
  }

  const roleId = window.selectedRoleId;
  if (!roleId) return;

  if (!isSuperAdmin && roleId === userRoleId) {
    notifyPmToast('warning', 'View-Only Restriction', 'You cannot modify the permissions of your own role.');
    return;
  }

  const currentRolePerms = window.currentPermissions[roleId] || {};
  const grantedPairs = [];

  Object.keys(currentRolePerms).forEach(resId => {
    const actIds = currentRolePerms[resId];
    if (Array.isArray(actIds)) {
      actIds.forEach(aId => {
        grantedPairs.push({
          resource_id: parseInt(resId, 10),
          action_id: parseInt(aId, 10)
        });
      });
    }
  });

  const saveBtn = document.getElementById('btnSavePermissions');
  const origHtml = saveBtn ? saveBtn.innerHTML : '';
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Saving...</span>';
    if (typeof initPmLucideIcons === 'function') initPmLucideIcons(saveBtn);
  }

  try {
    const response = await fetch('../../api/employee/permissions.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role_id: roleId,
        granted_permissions: grantedPairs
      })
    });

    const result = await response.json();
    if (result.status === 'success') {
      window.savedPermissions = JSON.parse(JSON.stringify(window.currentPermissions));
      if (typeof setDirtyState === 'function') setDirtyState(false, 0);
      if (typeof updatePermissionsStats === 'function') updatePermissionsStats();
      if (typeof filterPermissionRoles === 'function') filterPermissionRoles(false);
      if (typeof pmCloseModal === 'function') pmCloseModal('rolePermissionsModal');

      const activeRoleObj = rolesData.find(r => r.role_id === roleId);
      const roleLabel = activeRoleObj ? normalizePmLabel(activeRoleObj.role_name) : 'Role';
      notifyPmToast('success', 'Permissions Saved', result.message || `Permissions updated for ${roleLabel}.`);
    } else {
      notifyPmToast('error', 'Save Failed', result.message || 'Failed to save permissions.');
    }
  } catch (err) {
    console.error('Error saving permissions matrix:', err);
    notifyPmToast('error', 'Save Failed', 'Network error while saving permissions to database.');
  } finally {
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = origHtml;
      if (typeof initPmLucideIcons === 'function') initPmLucideIcons(saveBtn);
    }
  }
}
