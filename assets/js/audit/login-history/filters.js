window.civAudit = window.civAudit || {};
window.civAudit.loginHistory = window.civAudit.loginHistory || {};

let activeLoginKpiFilter = '';

function setLoginKpiCardActive(key) {
  const map = {
    'Successful Login': 'cardLhSuccess',
    'Failed Login': 'cardLhFailed',
    'ACTIVE_SESSION': 'cardLhActive',
    'Account Locked': 'cardLhLocked'
  };
  Object.keys(map).forEach((k) => {
    const el = document.getElementById(map[k]);
    if (el) el.classList.toggle('is-active', k === key);
  });
}

window.civAudit.loginHistory.filters = {
  applyFilters() {
    const filterSearch = document.getElementById('filterSearch');
    const filterDate = document.getElementById('filterDate');
    const filterStatus = document.getElementById('filterStatus');
    const filterDepartment = document.getElementById('filterDepartment');

    const searchVal = filterSearch ? filterSearch.value.toLowerCase().trim() : '';
    const dateVal = filterDate ? filterDate.value : '';
    const statusVal = filterStatus ? filterStatus.value : 'All';
    const deptVal = filterDepartment ? filterDepartment.value : 'All';

    const norm = typeof window.normalizeAuditLabel === 'function' ? window.normalizeAuditLabel : (s) => s;
    const api = window.civAudit.loginHistory.api;
    const logs = api.allLoginLogs || [];

    const filtered = logs.filter((log) => {
      const user = log.users || {};
      const posObj = user.positions || {};
      const deptObj = posObj.departments || {};

      const actor = norm(user.first_name ? `${user.first_name} ${user.last_name}` : (user.email || '')).toLowerCase();
      const email = (user.email || '').toLowerCase();
      const dateValLog = log.login_time ? log.login_time.split('T')[0].split(' ')[0] : '';
      const department = norm(deptObj.department_name || 'Central IT');

      let statusText = 'Successful Login';
      if (log.login_status === 'Failed') {
        if (user.status === 'Locked' || (log.failure_reason && log.failure_reason.toLowerCase().includes('locked'))) {
          statusText = 'Account Locked';
        } else {
          statusText = 'Failed Login';
        }
      } else if (log.logout_time) {
        statusText = 'Logout';
      }

      const matchSearch = !searchVal || actor.includes(searchVal) || email.includes(searchVal);
      const matchDate = !dateVal || dateValLog === dateVal;
      const matchDept = deptVal === 'All' || department === deptVal;

      let matchStatus = true;
      if (activeLoginKpiFilter === 'ACTIVE_SESSION') {
        matchStatus = log.login_status === 'Success' && !log.logout_time;
      } else if (statusVal !== 'All') {
        matchStatus = statusText === statusVal;
      }

      return matchSearch && matchDate && matchStatus && matchDept;
    });

    if (activeLoginKpiFilter !== 'ACTIVE_SESSION') {
      setLoginKpiCardActive(statusVal !== 'All' ? statusVal : '');
    }

    if (window.civAudit.loginHistory.ui) {
      window.civAudit.loginHistory.ui.renderPaginatedTable(filtered, 1);
    }
  },

  filterCard(key) {
    const filterStatus = document.getElementById('filterStatus');
    const nextKey = activeLoginKpiFilter === key ? '' : key;
    activeLoginKpiFilter = nextKey;
    setLoginKpiCardActive(nextKey);

    if (filterStatus) {
      filterStatus.value = (nextKey && nextKey !== 'ACTIVE_SESSION') ? nextKey : 'All';
      if (typeof window.syncAuditSelectUI === 'function') window.syncAuditSelectUI('filterStatus');
    }
    this.applyFilters();
  },

  resetFilters() {
    activeLoginKpiFilter = '';
    setLoginKpiCardActive('');

    const filterSearch = document.getElementById('filterSearch');
    const filterDate = document.getElementById('filterDate');
    const filterStatus = document.getElementById('filterStatus');
    const filterDepartment = document.getElementById('filterDepartment');

    if (filterSearch) filterSearch.value = '';
    if (filterDate) filterDate.value = '';
    if (filterStatus) filterStatus.value = 'All';
    if (filterDepartment) filterDepartment.value = 'All';

    if (typeof window.syncAuditSelectUI === 'function') {
      window.syncAuditSelectUI('filterStatus');
      window.syncAuditSelectUI('filterDepartment');
    }

    this.applyFilters();
    if (window.showToast) {
      window.showToast('Filters Reset', 'All authentication filter inputs have been returned to default.');
    }
  }
};

window.applyFilters = function () {
  if (activeLoginKpiFilter === 'ACTIVE_SESSION') {
    const fs = document.getElementById('filterStatus');
    if (fs && fs.value !== 'All') activeLoginKpiFilter = '';
  }
  if (window.civAudit.loginHistory.filters) {
    window.civAudit.loginHistory.filters.applyFilters();
  }
};

window.filterLoginCard = function (key) {
  if (window.civAudit.loginHistory.filters) {
    window.civAudit.loginHistory.filters.filterCard(key);
  }
};

window.resetFilters = function () {
  if (window.civAudit.loginHistory.filters) {
    window.civAudit.loginHistory.filters.resetFilters();
  }
};
