// FILTER & KPI CARD LOGIC FOR DEPARTMENTS
let currentDeptKpiFilter = 'ALL';

function setDeptKpiFilterState(filterType) {
  const map = {
    ALL: 'cardTotalDepts',
    ACTIVE: 'cardActiveDepts',
    ADMIN_ASSIGNED: 'cardAssignedAdmins'
  };
  Object.keys(map).forEach((key) => {
    const el = document.getElementById(map[key]);
    if (el) el.classList.toggle('is-active', key === filterType);
  });
}

function getFilteredDepts() {
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const statusEl = document.getElementById('deptStatusFilter');
  const statusVal = statusEl ? statusEl.value : 'ALL';

  const baseList = typeof sortDeptsNewestFirst === 'function'
    ? sortDeptsNewestFirst(departmentsData)
    : departmentsData;

  return baseList.filter((dept) => {
    const adminObj = dept.users || null;
    const adminName = adminObj
      ? (typeof normalizeDeptLabel === 'function'
          ? normalizeDeptLabel(`${adminObj.first_name || ''} ${adminObj.last_name || ''}`.trim())
          : `${adminObj.first_name || ''} ${adminObj.last_name || ''}`.trim()).toLowerCase()
      : '';
    const deptName = (typeof normalizeDeptLabel === 'function'
      ? normalizeDeptLabel(dept.department_name || '')
      : (dept.department_name || '')).toLowerCase();
    const deptCode = (dept.department_code || '').toLowerCase();

    const matchesSearch = !query
      || deptName.includes(query)
      || deptCode.includes(query)
      || adminName.includes(query);

    const matchesStatus = statusVal === 'ALL' || (dept.status || '') === statusVal;

    let matchesKpi = true;
    if (currentDeptKpiFilter === 'ACTIVE') {
      matchesKpi = dept.status === 'Active';
    } else if (currentDeptKpiFilter === 'ADMIN_ASSIGNED') {
      matchesKpi = !!dept.department_head_user_id;
    }

    return matchesSearch && matchesStatus && matchesKpi;
  });
}

function filterDepts(resetPage = true) {
  if (resetPage && typeof window.resetDeptPage === 'function') {
    window.resetDeptPage();
  }
  const filtered = getFilteredDepts();
  if (typeof renderDepts === 'function') renderDepts(filtered);
}

function filterDeptCard(type) {
  currentDeptKpiFilter = type || 'ALL';
  setDeptKpiFilterState(currentDeptKpiFilter);

  const statusEl = document.getElementById('deptStatusFilter');
  if (statusEl) {
    if (currentDeptKpiFilter === 'ACTIVE') {
      statusEl.value = 'Active';
    } else if (currentDeptKpiFilter === 'ALL') {
      statusEl.value = 'ALL';
    }
    if (typeof window.syncDeptSelectUI === 'function') {
      window.syncDeptSelectUI('deptStatusFilter');
    }
  }

  filterDepts(true);
}

window.getFilteredDepts = getFilteredDepts;
window.filterDepts = filterDepts;
window.filterDeptCard = filterDeptCard;
