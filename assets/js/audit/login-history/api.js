window.civAudit = window.civAudit || {};
window.civAudit.loginHistory = window.civAudit.loginHistory || {};

window.civAudit.loginHistory.api = {
  allLoginLogs: [],

  async fetchLoginHistory() {
    const tbody = document.getElementById('loginTableBody');
    if (tbody) {
      tbody.innerHTML = Array.from({ length: 4 }).map(() => `
        <tr class="animate-pulse">
          <td class="py-3.5 px-4"><div class="h-3.5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-4"><div class="h-3.5 w-32 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-4"><div class="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-4 text-center"><div class="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded-none mx-auto"></div></td>
          <td class="py-3.5 px-4"><div class="h-5 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-4 pr-5"><div class="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
        </tr>
      `).join('');
    }

    try {
      const basePath = typeof window.civentralBasePath !== 'undefined' ? window.civentralBasePath : '../../';
      const res = await fetch(basePath + 'api/employee/login-history.php');
      const json = await res.json();
      if (json.status === 'success') {
        if (json.metrics) {
          const sucEl = document.getElementById('successfulCount');
          const failEl = document.getElementById('failedCount');
          const actEl = document.getElementById('activeCount');
          const lockEl = document.getElementById('lockCount');
          if (sucEl) sucEl.innerText = json.metrics.successfulCount || 0;
          if (failEl) failEl.innerText = json.metrics.failedCount || 0;
          if (actEl) actEl.innerText = json.metrics.activeCount || 0;
          if (lockEl) lockEl.innerText = json.metrics.lockCount || 0;
        }
        if (json.departments && window.civAudit.loginHistory.ui) {
          window.civAudit.loginHistory.ui.populateDepartments(json.departments);
        }
        if (json.data) {
          const raw = json.data || [];
          this.allLoginLogs = typeof window.sortAuditLogsNewestFirst === 'function'
            ? window.sortAuditLogsNewestFirst(raw, 'login_time', 'login_id')
            : raw;
          if (window.civAudit.loginHistory.filters) {
            window.civAudit.loginHistory.filters.applyFilters();
          }
        }
      } else {
        if (window.showToast) {
          window.showToast('Notice', json.message || 'Unable to load login history logs.');
        }
        if (window.civAudit.loginHistory.ui) {
          window.civAudit.loginHistory.ui.renderPaginatedTable([], 1);
        }
      }
    } catch (err) {
      console.error('Error fetching login history:', err);
      if (window.showToast) {
        window.showToast('Error', 'Failed to connect to authentication audit server.');
      }
      if (window.civAudit.loginHistory.ui) {
        window.civAudit.loginHistory.ui.renderPaginatedTable([], 1);
      }
    }
  }
};
