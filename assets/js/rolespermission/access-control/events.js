// ACCESS CONTROL EVENTS & MODAL ORCHESTRATION

function syncBoundaryModalUI() {
  if (typeof syncBoundaryModalHeader === 'function') syncBoundaryModalHeader();
  if (typeof renderDeptCards === 'function') renderDeptCards();
  if (typeof syncToggles === 'function') syncToggles();
  if (typeof syncTokenPreview === 'function') syncTokenPreview();
}

function openBoundaryModal(roleId) {
  window.selectedScopeRoleId = roleId;
  window.currentScopes = JSON.parse(JSON.stringify(window.savedScopes));

  const deptSearch = document.getElementById('modalDeptSearchInput');
  if (deptSearch) deptSearch.value = '';

  syncBoundaryModalUI();
  if (typeof acOpenModal === 'function') acOpenModal('boundaryMappingModal');
}

function closeBoundaryModal() {
  window.currentScopes = JSON.parse(JSON.stringify(window.savedScopes));
  if (typeof acCloseModal === 'function') acCloseModal('boundaryMappingModal');
}

function toggleDeptCard(deptId) {
  const roleId = window.selectedScopeRoleId;
  const current = window.currentScopes[roleId];
  if (!current || current.globalMode) return;

  const idx = current.departmentIds.indexOf(deptId);

  if (idx !== -1) {
    if (current.departmentIds.length === 1 && current.deptLockin) {
      if (typeof window.showToast === 'function') {
        window.showToast('Boundary rules require at least one department clearance while lockin mode is enabled.', 'warning', 'Department Lockin Active');
      }
      return;
    }
    current.departmentIds.splice(idx, 1);
  } else {
    if (current.deptLockin) {
      current.departmentIds = [deptId];
    } else {
      current.departmentIds.push(deptId);
    }
  }

  syncBoundaryModalUI();
}

function selectAllDeptCards() {
  const roleId = window.selectedScopeRoleId;
  const current = window.currentScopes[roleId];
  if (!current || current.globalMode || current.deptLockin) return;

  current.departmentIds = departmentsList.map((d) => d.department_id);
  syncBoundaryModalUI();
}

function clearDeptCards() {
  const roleId = window.selectedScopeRoleId;
  const current = window.currentScopes[roleId];
  if (!current || current.globalMode) return;

  current.deptLockin = false;
  current.departmentIds = [];
  syncBoundaryModalUI();
}

function handleGlobalToggle(switchEl) {
  const roleId = window.selectedScopeRoleId;
  const current = window.currentScopes[roleId];
  if (!current) return;

  if (switchEl.checked) {
    current.globalMode = true;
    current.deptLockin = false;
    current.departmentIds = departmentsList.map((d) => d.department_id);
  } else {
    current.globalMode = false;
    const saved = window.savedScopes && window.savedScopes[roleId];
    if (saved && Array.isArray(saved.departmentIds) && saved.departmentIds.length > 0 && !saved.globalMode) {
      current.departmentIds = [...saved.departmentIds];
    } else {
      current.departmentIds = departmentsList.length > 0 ? [departmentsList[0].department_id] : [];
    }
  }

  syncBoundaryModalUI();
}

function handleLockinToggle(switchEl) {
  const roleId = window.selectedScopeRoleId;
  const current = window.currentScopes[roleId];
  if (!current) return;

  if (switchEl.checked) {
    current.deptLockin = true;
    current.globalMode = false;
    if (current.departmentIds.length > 0) {
      current.departmentIds = [current.departmentIds[0]];
    } else if (departmentsList.length > 0) {
      current.departmentIds = [departmentsList[0].department_id];
    }
  } else {
    current.deptLockin = false;
  }

  syncBoundaryModalUI();
}

window.openBoundaryModal = openBoundaryModal;
window.closeBoundaryModal = closeBoundaryModal;
window.toggleDeptCard = toggleDeptCard;
window.selectAllDeptCards = selectAllDeptCards;
window.clearDeptCards = clearDeptCards;
window.handleGlobalToggle = handleGlobalToggle;
window.handleLockinToggle = handleLockinToggle;
