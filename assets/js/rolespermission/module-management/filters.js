// FILTER MODULES REAL TIME & TAB MANAGEMENT
window.currentModuleTab = 'active';

window.setActiveModuleMetricCard = function(cardId) {
  const cards = document.querySelectorAll('.module-metric-card');
  cards.forEach(c => c.classList.remove('is-active'));
  const target = cardId ? document.getElementById(cardId) : null;
  if (target) target.classList.add('is-active');
};

window.switchModuleTab = function(tabName) {
  window.currentModuleTab = tabName === 'archived' ? 'archived' : 'active';
  const activeBtn = document.getElementById('tabActiveModulesBtn');
  const archivedBtn = document.getElementById('tabArchivedModulesBtn');
  const statusFilterSelect = document.getElementById('statusFilterSelect');

  if (window.currentModuleTab === 'active') {
    window.selectedArchivedIds = [];
    if (typeof window.updateBulkDeleteToolbar === 'function') {
      window.updateBulkDeleteToolbar();
    }
  }

  if (activeBtn && archivedBtn) {
    activeBtn.classList.toggle('is-active', window.currentModuleTab === 'active');
    archivedBtn.classList.toggle('is-active', window.currentModuleTab === 'archived');
  }

  if (statusFilterSelect) {
    statusFilterSelect.disabled = window.currentModuleTab === 'archived';
    if (typeof window.syncModulesSelect === 'function') {
      window.syncModulesSelect(statusFilterSelect);
    }
  }

  if (typeof window.filterModules === 'function') {
    window.filterModules();
  }
};

window.filterModulesByCard = function(cardType) {
  const searchInput = document.getElementById('moduleSearchInput');
  const statusFilterSelect = document.getElementById('statusFilterSelect');

  if (cardType === 'ALL') {
    window.setActiveModuleMetricCard('cardTotalModules');
    if (searchInput) searchInput.value = '';
    if (statusFilterSelect) {
      statusFilterSelect.value = 'ALL';
      statusFilterSelect.disabled = false;
    }
    window.switchModuleTab('active');
  } else if (cardType === 'ACTIVE') {
    window.setActiveModuleMetricCard('cardActiveModules');
    if (searchInput) searchInput.value = '';
    if (statusFilterSelect) {
      statusFilterSelect.value = 'Active';
      statusFilterSelect.disabled = false;
    }
    window.switchModuleTab('active');
  } else if (cardType === 'INACTIVE') {
    window.setActiveModuleMetricCard('cardInactiveModules');
    if (searchInput) searchInput.value = '';
    const sysMods = Array.isArray(window.systemModules) ? window.systemModules : [];
    const hasInactiveNonArchived = sysMods.some(m => String(m.status || '').trim().toLowerCase() === 'inactive');
    if (hasInactiveNonArchived && window.currentModuleTab === 'archived') {
      if (statusFilterSelect) statusFilterSelect.value = 'Inactive';
      window.switchModuleTab('active');
    } else if (!hasInactiveNonArchived || window.currentModuleTab === 'active') {
      window.switchModuleTab('archived');
    }
  }

  const toolbarEl = document.getElementById('moduleSearchInput');
  if (toolbarEl) {
    toolbarEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
};

window.filterModules = function() {
  const searchInput = document.getElementById('moduleSearchInput');
  const statusSelect = document.getElementById('statusFilterSelect');
  const activeBadge = document.getElementById('tabActiveModulesBadge');
  const archivedBadge = document.getElementById('tabArchivedModulesBadge');

  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const selectedStatus = statusSelect ? statusSelect.value : 'ALL';
  const sysMods = Array.isArray(window.systemModules) ? window.systemModules : (typeof systemModules !== 'undefined' ? systemModules : []);

  const activeCount = sysMods.filter(m => String(m.status || '').trim().toLowerCase() !== 'archived').length;
  const archivedCount = sysMods.filter(m => String(m.status || '').trim().toLowerCase() === 'archived').length;

  if (activeBadge) activeBadge.textContent = activeCount;
  if (archivedBadge) archivedBadge.textContent = archivedCount;

  const filtered = sysMods.filter(mod => {
    const rawName = String(mod.name || '');
    const rawDesc = String(mod.desc || '');
    const normName = typeof window.normalizeModuleLabel === 'function' ? window.normalizeModuleLabel(rawName) : rawName;
    const normDesc = typeof window.normalizeModuleLabel === 'function' ? window.normalizeModuleLabel(rawDesc) : rawDesc;
    const modStatusLower = String(mod.status || '').trim().toLowerCase();

    const matchesQuery = !query ||
      rawName.toLowerCase().includes(query) ||
      normName.toLowerCase().includes(query) ||
      rawDesc.toLowerCase().includes(query) ||
      normDesc.toLowerCase().includes(query);

    const matchesStatus = selectedStatus === 'ALL' || modStatusLower === selectedStatus.toLowerCase();

    if (window.currentModuleTab === 'archived') {
      return matchesQuery && modStatusLower === 'archived';
    }
    return matchesQuery && matchesStatus && modStatusLower !== 'archived';
  });

  const ordered = typeof window.sortModulesMostRecentFirst === 'function'
    ? window.sortModulesMostRecentFirst(filtered)
    : filtered;

  if (typeof renderModulesTable === 'function') renderModulesTable(ordered);
};

// Aliases
var switchModuleTab = window.switchModuleTab;
var filterModules = window.filterModules;
var filterModulesByCard = window.filterModulesByCard;
