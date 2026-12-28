// CITIZEN DIRECTORY FILTERS & KPI CARD SELECTION
let currentCitizenCardFilter = 'All';

function setCitizenKpiCardActive(statusValue) {
  const map = {
    All: 'cardCitTotal',
    Active: 'cardCitActive',
    Inactive: 'cardCitInactive',
    Locked: 'cardCitLocked'
  };
  Object.keys(map).forEach((k) => {
    const el = document.getElementById(map[k]);
    if (el) el.classList.toggle('is-active', k === statusValue);
  });
}

function getFilteredCitizens() {
  const citizenSearchInput = document.getElementById('citizenSearch');
  const statusFilterSelect = document.getElementById('statusFilter');
  const barangayFilterSelect = document.getElementById('barangayFilter');
  const dateFilterInput = document.getElementById('dateFilter');

  const query = citizenSearchInput ? citizenSearchInput.value.toLowerCase().trim() : '';
  const filterStatus = statusFilterSelect ? statusFilterSelect.value : 'All';
  const filterBarangay = barangayFilterSelect ? barangayFilterSelect.value : 'All';
  const filterDate = dateFilterInput ? dateFilterInput.value : '';

  const baseList = typeof window.sortCitizensNewestFirst === 'function'
    ? window.sortCitizensNewestFirst(mockCitizens)
    : mockCitizens;

  return baseList.filter((cit) => {
    const matchesSearch = !query
      || (cit.id || '').toLowerCase().includes(query)
      || (cit.name || '').toLowerCase().includes(query)
      || (cit.email || '').toLowerCase().includes(query);

    let matchesStatus = true;
    if (filterStatus !== 'All') {
      matchesStatus = filterStatus === 'Inactive'
        ? (cit.status === 'Inactive' || cit.status === 'Pending')
        : cit.status === filterStatus;
    }

    const matchesBarangay = filterBarangay === 'All' || cit.barangay === filterBarangay;
    const matchesDate = filterDate === '' || cit.regDate === filterDate;

    return matchesSearch && matchesStatus && matchesBarangay && matchesDate;
  });
}

function filterCitizenTable(resetPage = true) {
  if (resetPage && typeof window.resetCitizenPage === 'function') {
    window.resetCitizenPage();
  }
  const statusFilterSelect = document.getElementById('statusFilter');
  currentCitizenCardFilter = statusFilterSelect ? statusFilterSelect.value : 'All';
  setCitizenKpiCardActive(currentCitizenCardFilter);

  const filtered = getFilteredCitizens();
  if (typeof renderCitizens === 'function') renderCitizens(filtered);
}

function filterCitizenCard(statusValue) {
  const nextStatus = statusValue || 'All';
  currentCitizenCardFilter = nextStatus;
  setCitizenKpiCardActive(nextStatus);

  const statusFilterSelect = document.getElementById('statusFilter');
  if (statusFilterSelect) {
    statusFilterSelect.value = nextStatus;
    if (typeof window.syncCitizenSelectUI === 'function') {
      window.syncCitizenSelectUI('statusFilter');
    }
  }
  filterCitizenTable(true);
}

function resetFilters() {
  const citizenSearchInput = document.getElementById('citizenSearch');
  const statusFilterSelect = document.getElementById('statusFilter');
  const barangayFilterSelect = document.getElementById('barangayFilter');
  const dateFilterInput = document.getElementById('dateFilter');

  if (citizenSearchInput) citizenSearchInput.value = '';
  if (statusFilterSelect) statusFilterSelect.value = 'All';
  if (barangayFilterSelect) barangayFilterSelect.value = 'All';
  if (dateFilterInput) dateFilterInput.value = '';

  if (typeof window.syncCitizenSelectUI === 'function') {
    window.syncCitizenSelectUI('statusFilter');
    window.syncCitizenSelectUI('barangayFilter');
  }

  filterCitizenTable(true);
  if (typeof showToast === 'function') showToast('Filter parameters cleared.');
}

window.getFilteredCitizens = getFilteredCitizens;
window.filterCitizenTable = filterCitizenTable;
window.filterCitizenCard = filterCitizenCard;
window.resetFilters = resetFilters;
