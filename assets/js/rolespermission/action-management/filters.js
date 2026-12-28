// FILTER ACTIONS REAL TIME & TAB MANAGEMENT
window.currentActionTab = 'active';

window.setActiveActionMetricCard = function(cardId) {
  const cards = document.querySelectorAll('.action-metric-card');
  cards.forEach(c => c.classList.remove('is-active'));
  const target = cardId ? document.getElementById(cardId) : null;
  if (target) target.classList.add('is-active');
};

window.switchActionTab = function(tabName) {
  window.currentActionTab = tabName === 'archived' ? 'archived' : 'active';
  const activeBtn = document.getElementById('tabActiveActionsBtn');
  const archivedBtn = document.getElementById('tabArchivedActionsBtn');
  const statusFilterSelect = document.getElementById('statusFilterSelect');

  if (activeBtn && archivedBtn) {
    activeBtn.classList.toggle('is-active', window.currentActionTab === 'active');
    archivedBtn.classList.toggle('is-active', window.currentActionTab === 'archived');
  }

  if (statusFilterSelect) {
    statusFilterSelect.disabled = window.currentActionTab === 'archived';
    if (typeof window.syncActionsSelect === 'function') {
      window.syncActionsSelect(statusFilterSelect);
    }
  }

  if (typeof window.filterActions === 'function') {
    window.filterActions();
  }
};

window.filterActionsByCard = function(cardType) {
  const searchInput = document.getElementById('actionSearchInput');
  const statusFilterSelect = document.getElementById('statusFilterSelect');

  if (cardType === 'ALL') {
    window.setActiveActionMetricCard('cardTotalActions');
    if (searchInput) searchInput.value = '';
    if (statusFilterSelect) {
      statusFilterSelect.value = 'ALL';
      statusFilterSelect.disabled = false;
    }
    window.switchActionTab('active');
  } else if (cardType === 'ACTIVE') {
    window.setActiveActionMetricCard('cardActiveActions');
    if (searchInput) searchInput.value = '';
    if (statusFilterSelect) {
      statusFilterSelect.value = 'Active';
      statusFilterSelect.disabled = false;
    }
    window.switchActionTab('active');
  } else if (cardType === 'INACTIVE') {
    window.setActiveActionMetricCard('cardInactiveActions');
    if (searchInput) searchInput.value = '';
    const sysActs = Array.isArray(window.systemActions) ? window.systemActions : [];
    const hasInactiveNonArchived = sysActs.some(a => String(a.status || '').trim().toLowerCase() === 'inactive');
    if (hasInactiveNonArchived && window.currentActionTab === 'archived') {
      if (statusFilterSelect) statusFilterSelect.value = 'Inactive';
      window.switchActionTab('active');
    } else if (!hasInactiveNonArchived || window.currentActionTab === 'active') {
      window.switchActionTab('archived');
    }
  }

  const toolbarEl = document.getElementById('actionSearchInput');
  if (toolbarEl) {
    toolbarEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
};

window.filterActions = function() {
  const searchInput = document.getElementById('actionSearchInput');
  const statusFilter = document.getElementById('statusFilterSelect');
  const activeBadge = document.getElementById('tabActiveActionsBadge');
  const archivedBadge = document.getElementById('tabArchivedActionsBadge');

  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const selectedStatus = statusFilter ? statusFilter.value : 'ALL';
  const sysActs = Array.isArray(window.systemActions) ? window.systemActions : (typeof systemActions !== 'undefined' ? systemActions : []);

  const activeCount = sysActs.filter(a => String(a.status || '').trim().toLowerCase() !== 'archived').length;
  const archivedCount = sysActs.filter(a => String(a.status || '').trim().toLowerCase() === 'archived').length;

  if (activeBadge) activeBadge.textContent = activeCount;
  if (archivedBadge) archivedBadge.textContent = archivedCount;

  const filtered = sysActs.filter(act => {
    const rawName = String(act.name || '');
    const rawDesc = String(act.desc || '');
    const normName = typeof window.normalizeActionLabel === 'function' ? window.normalizeActionLabel(rawName) : rawName;
    const normDesc = typeof window.normalizeActionLabel === 'function' ? window.normalizeActionLabel(rawDesc) : rawDesc;
    const actStatusLower = String(act.status || '').trim().toLowerCase();

    const matchesQuery = !query ||
      rawName.toLowerCase().includes(query) ||
      normName.toLowerCase().includes(query) ||
      rawDesc.toLowerCase().includes(query) ||
      normDesc.toLowerCase().includes(query);

    const matchesStatus = selectedStatus === 'ALL' || actStatusLower === selectedStatus.toLowerCase();

    if (window.currentActionTab === 'archived') {
      return matchesQuery && actStatusLower === 'archived';
    }
    return matchesQuery && matchesStatus && actStatusLower !== 'archived';
  });

  const ordered = typeof window.sortActionsMostRecentFirst === 'function'
    ? window.sortActionsMostRecentFirst(filtered)
    : filtered;

  if (typeof renderActionsTable === 'function') renderActionsTable(ordered);
};

var switchActionTab = window.switchActionTab;
var filterActions = window.filterActions;
var filterActionsByCard = window.filterActionsByCard;
