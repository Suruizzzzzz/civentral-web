// Global Department Data
let departmentsData = [];
let usersData = [];
var currentUserScope = null;

// Fetch Departments
async function fetchDepartments() {
  try {
    const response = await fetch('../../api/employee/departments.php');
    const result = await response.json();

    if (result.status === 'success') {
      const raw = result.data || [];
      departmentsData = typeof sortDeptsNewestFirst === 'function' ? sortDeptsNewestFirst(raw) : raw;
      usersData = result.users || [];
      currentUserScope = result.current_user || null;

      if (typeof populateAdminDropdown === 'function') populateAdminDropdown();
      if (typeof filterDepts === 'function') {
        filterDepts(false);
      } else if (typeof renderDepts === 'function') {
        renderDepts(departmentsData);
      }
      if (typeof updateSummary === 'function') updateSummary();
    } else {
      if (typeof filterDepts === 'function') filterDepts(false);
      showToast(result.message || 'Error loading department data.', true);
    }
  } catch (err) {
    console.error('Error fetching departments:', err);
    if (typeof filterDepts === 'function') filterDepts(false);
    showToast('Network error connecting to database.', true);
  }
}

// Toggle Status
async function handleDeptToggle(deptId, toggleEl) {
  const newStatus = toggleEl.checked ? 'Active' : 'Inactive';
  const dept = departmentsData.find((d) => d.department_id === deptId);

  try {
    const response = await fetch('../../api/employee/departments.php', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ department_id: deptId, status: newStatus })
    });

    const result = await response.json();
    if (result.status === 'success') {
      const deptLabel = dept && typeof normalizeDeptLabel === 'function'
        ? normalizeDeptLabel(dept.department_name)
        : (dept ? dept.department_name : '');
      showToast(`Department "${deptLabel}" ${newStatus === 'Active' ? 'activated' : 'deactivated'}.`);
      await fetchDepartments();
    } else {
      showToast(result.message || 'Failed to update department status.', true);
      toggleEl.checked = !toggleEl.checked;
    }
  } catch (err) {
    console.error('Error toggling status:', err);
    showToast('Error updating department status.', true);
    toggleEl.checked = !toggleEl.checked;
  }
}
