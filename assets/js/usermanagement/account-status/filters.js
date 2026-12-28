// ACCOUNT STATUS FILTERS

// FILTER & SEARCH LOGIC COMBINATION
function filterAndSearch() {
  if (typeof window.resetAccountStatusPage === 'function') {
    window.resetAccountStatusPage();
  }

  const searchInput = document.getElementById('statusSearchInput');
  if (!searchInput) return;
  const query = searchInput.value.toLowerCase().trim();
  const activeTab = window.activeStatusTab;

  const filtered = accountUsers.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(query) ||
                          user.email.toLowerCase().includes(query) ||
                          user.id.toLowerCase().includes(query) ||
                          user.dept.toLowerCase().includes(query) ||
                          user.position.toLowerCase().includes(query);
    
    let matchesTab = true;
    if (activeTab !== 'all') {
      if (activeTab === 'Deactivated') {
        matchesTab = user.status === 'Deactivated' || user.status === 'Inactive';
      } else {
        matchesTab = user.status === activeTab;
      }
    }

    return matchesSearch && matchesTab;
  });

  if (typeof renderTable === 'function') renderTable(filtered);
}

// TAB / KPI CARD SWITCH EVENT HANDLER
function switchTab(btn, tabType) {
  const ringClasses = [
    'ring-2',
    'ring-[#1E3A8A]',
    'dark:ring-[#93C5FD]',
    'ring-emerald-500',
    'ring-rose-500',
    'ring-amber-500',
    'ring-slate-500',
    'border-slate-500'
  ];

  document.querySelectorAll('.status-tab-card, .status-tab-pill').forEach(el => {
    el.classList.remove(...ringClasses);
  });

  const targetEl = btn || document.querySelector(`[data-status-tab="${tabType}"]`);
  if (targetEl) {
    if (tabType === 'all') {
      targetEl.classList.add('ring-2', 'ring-[#1E3A8A]', 'dark:ring-[#93C5FD]');
    } else if (tabType === 'Active') {
      targetEl.classList.add('ring-2', 'ring-emerald-500');
    } else if (tabType === 'Locked') {
      targetEl.classList.add('ring-2', 'ring-rose-500');
    } else if (tabType === 'Archived') {
      targetEl.classList.add('ring-2', 'ring-amber-500');
    } else if (tabType === 'Deactivated') {
      targetEl.classList.add('ring-2', 'ring-slate-500', 'border-slate-500');
    }
  }

  window.activeStatusTab = tabType;
  filterAndSearch();
}

window.filterAndSearch = filterAndSearch;
window.switchTab = switchTab;
