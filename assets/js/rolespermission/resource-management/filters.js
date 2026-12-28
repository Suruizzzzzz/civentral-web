// FILTER RESOURCES REAL TIME & TAB MANAGEMENT
window.currentResourceTab = 'active';

window.setActiveResourceMetricCard = function(cardId) {
  const cards = document.querySelectorAll('.resource-metric-card');
  cards.forEach(c => c.classList.remove('is-active'));
  const target = cardId ? document.getElementById(cardId) : null;
  if (target) target.classList.add('is-active');
};

window.switchResourceTab = function(tabName) {
  window.currentResourceTab = tabName === 'archived' ? 'archived' : 'active';
  const activeBtn = document.getElementById('tabActiveResourcesBtn');
  const archivedBtn = document.getElementById('tabArchivedResourcesBtn');
  const statusFilterSelect = document.getElementById('statusFilterSelect');

  if (window.currentResourceTab === 'active') {
    window.selectedArchivedResourceIds = [];
    if (typeof window.updateBulkDeleteToolbar === 'function') {
      window.updateBulkDeleteToolbar();
    }
  }

  if (activeBtn && archivedBtn) {
    activeBtn.classList.toggle('is-active', window.currentResourceTab === 'active');
    archivedBtn.classList.toggle('is-active', window.currentResourceTab === 'archived');
  }

  if (statusFilterSelect) {
    statusFilterSelect.disabled = window.currentResourceTab === 'archived';
    if (typeof window.syncResourcesSelect === 'function') {
      window.syncResourcesSelect(statusFilterSelect);
    }
  }

  if (typeof window.filterResources === 'function') {
    window.filterResources();
  }
};

window.filterResourcesByCard = function(cardType) {
  const searchInput = document.getElementById('resourceSearchInput');
  const parentFilter = document.getElementById('parentModuleFilter');
  const statusFilterSelect = document.getElementById('statusFilterSelect');

  if (cardType === 'ALL') {
    window.setActiveResourceMetricCard('cardTotalResources');
    if (searchInput) searchInput.value = '';
    if (parentFilter) {
      parentFilter.value = 'ALL';
      if (typeof window.syncResourcesSelect === 'function') window.syncResourcesSelect(parentFilter);
    }
    if (statusFilterSelect) {
      statusFilterSelect.value = 'ALL';
      statusFilterSelect.disabled = false;
    }
    window.switchResourceTab('active');
  } else if (cardType === 'ACTIVE') {
    window.setActiveResourceMetricCard('cardActiveResources');
    if (searchInput) searchInput.value = '';
    if (statusFilterSelect) {
      statusFilterSelect.value = 'Active';
      statusFilterSelect.disabled = false;
    }
    window.switchResourceTab('active');
  } else if (cardType === 'INACTIVE') {
    window.setActiveResourceMetricCard('cardInactiveResources');
    if (searchInput) searchInput.value = '';
    const sysRes = Array.isArray(window.systemResources) ? window.systemResources : [];
    const hasInactiveNonArchived = sysRes.some(r => String(r.status || '').trim().toLowerCase() === 'inactive');
    if (hasInactiveNonArchived && window.currentResourceTab === 'archived') {
      if (statusFilterSelect) statusFilterSelect.value = 'Inactive';
      window.switchResourceTab('active');
    } else if (!hasInactiveNonArchived || window.currentResourceTab === 'active') {
      window.switchResourceTab('archived');
    }
  }

  const toolbarEl = document.getElementById('resourceSearchInput');
  if (toolbarEl) {
    toolbarEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
};

window.filterResources = function() {
  const searchInput = document.getElementById('resourceSearchInput');
  const parentFilter = document.getElementById('parentModuleFilter');
  const statusFilter = document.getElementById('statusFilterSelect');
  const activeBadge = document.getElementById('tabActiveResourcesBadge');
  const archivedBadge = document.getElementById('tabArchivedResourcesBadge');

  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const selectedModule = parentFilter ? parentFilter.value : 'ALL';
  const selectedStatus = statusFilter ? statusFilter.value : 'ALL';

  const sysRes = Array.isArray(window.systemResources) ? window.systemResources : (typeof systemResources !== 'undefined' ? systemResources : []);

  const activeCount = sysRes.filter(r => String(r.status || '').trim().toLowerCase() !== 'archived').length;
  const archivedCount = sysRes.filter(r => String(r.status || '').trim().toLowerCase() === 'archived').length;

  if (activeBadge) activeBadge.textContent = activeCount;
  if (archivedBadge) archivedBadge.textContent = archivedCount;

  const filtered = sysRes.filter(res => {
    const rawName = String(res.name || '');
    const rawRoute = String(res.route || '');
    const rawModule = String(res.module || '');
    const rawDesc = String(res.desc || '');
    const normName = typeof window.normalizeResourceLabel === 'function' ? window.normalizeResourceLabel(rawName) : rawName;
    const normModule = typeof window.normalizeResourceLabel === 'function' ? window.normalizeResourceLabel(rawModule) : rawModule;
    const normDesc = typeof window.normalizeResourceLabel === 'function' ? window.normalizeResourceLabel(rawDesc) : rawDesc;
    const resStatusLower = String(res.status || '').trim().toLowerCase();

    const matchesQuery = !query ||
      rawName.toLowerCase().includes(query) ||
      normName.toLowerCase().includes(query) ||
      rawRoute.toLowerCase().includes(query) ||
      rawModule.toLowerCase().includes(query) ||
      normModule.toLowerCase().includes(query) ||
      rawDesc.toLowerCase().includes(query) ||
      normDesc.toLowerCase().includes(query);

    const matchesModule = selectedModule === 'ALL' ||
      String(res.module_id) === String(selectedModule) ||
      res.module === selectedModule ||
      normModule === selectedModule;

    const matchesStatus = selectedStatus === 'ALL' || resStatusLower === selectedStatus.toLowerCase();

    if (window.currentResourceTab === 'archived') {
      return matchesQuery && matchesModule && resStatusLower === 'archived';
    }
    return matchesQuery && matchesModule && matchesStatus && resStatusLower !== 'archived';
  });

  const ordered = typeof window.sortResourcesMostRecentFirst === 'function'
    ? window.sortResourcesMostRecentFirst(filtered)
    : filtered;

  if (typeof renderResourcesTable === 'function') renderResourcesTable(ordered);
};

var switchResourceTab = window.switchResourceTab;
var filterResources = window.filterResources;
var filterResourcesByCard = window.filterResourcesByCard;
