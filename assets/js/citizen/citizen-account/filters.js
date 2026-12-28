// CITIZEN ACCOUNT FILTERS & KPI CARD SELECTION
let currentControlCardFilter = 'All';

function setControlKpiCardActive(statusVal) {
  const map = {
    Active: 'cardCtrlActive',
    Inactive: 'cardCtrlInactive',
    Locked: 'cardCtrlLocked',
    Suspended: 'cardCtrlSuspended'
  };
  Object.keys(map).forEach((k) => {
    const el = document.getElementById(map[k]);
    if (el) el.classList.toggle('is-active', k === statusVal);
  });
}

function getFilteredControlCitizens() {
  const searchInput = document.getElementById('ctrlSearchInput');
  const statusFilter = document.getElementById('ctrlStatusFilter');
  const flaggedFilter = document.getElementById('flaggedFilter');

  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const statusVal = statusFilter ? statusFilter.value : 'All';
  const showFlagged = flaggedFilter ? flaggedFilter.checked : false;

  const baseList = typeof window.sortCitizensNewestFirst === 'function'
    ? window.sortCitizensNewestFirst(ctrlCitizens)
    : ctrlCitizens;

  return baseList.filter((cit) => {
    const matchesSearch = !query
      || (cit.id || '').toLowerCase().includes(query)
      || (cit.name || '').toLowerCase().includes(query)
      || (cit.email || '').toLowerCase().includes(query);

    const matchesStatus = statusVal === 'All' || cit.status === statusVal;
    const matchesFlagged = !showFlagged || cit.flagged === true;

    return matchesSearch && matchesStatus && matchesFlagged;
  });
}

function filterControlTable(resetPage = true) {
  if (resetPage && typeof window.resetControlPage === 'function') {
    window.resetControlPage();
  }
  const statusFilter = document.getElementById('ctrlStatusFilter');
  currentControlCardFilter = statusFilter ? statusFilter.value : 'All';
  setControlKpiCardActive(currentControlCardFilter);

  const filtered = getFilteredControlCitizens();
  if (typeof renderControlTable === 'function') renderControlTable(filtered);
}

function filterControlCard(statusVal) {
  const statusFilter = document.getElementById('ctrlStatusFilter');
  const nextVal = currentControlCardFilter === statusVal ? 'All' : statusVal;
  currentControlCardFilter = nextVal;
  setControlKpiCardActive(nextVal);

  if (statusFilter) {
    statusFilter.value = nextVal;
    if (typeof window.syncCitizenSelectUI === 'function') {
      window.syncCitizenSelectUI('ctrlStatusFilter');
    }
  }
  filterControlTable(true);
}

function resetControlFilters() {
  const searchInput = document.getElementById('ctrlSearchInput');
  const statusFilter = document.getElementById('ctrlStatusFilter');
  const flaggedFilter = document.getElementById('flaggedFilter');

  if (searchInput) searchInput.value = '';
  if (statusFilter) statusFilter.value = 'All';
  if (flaggedFilter) flaggedFilter.checked = false;

  if (typeof window.syncCitizenSelectUI === 'function') {
    window.syncCitizenSelectUI('ctrlStatusFilter');
  }

  filterControlTable(true);
  if (typeof showToast === 'function') showToast('Filter parameters cleared.');
}

window.getFilteredControlCitizens = getFilteredControlCitizens;
window.filterControlTable = filterControlTable;
window.filterControlCard = filterControlCard;
window.resetControlFilters = resetControlFilters;
