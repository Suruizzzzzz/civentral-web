window.civAudit = window.civAudit || {};
window.civAudit.dataChanges = window.civAudit.dataChanges || {};

window.civAudit.dataChanges.api = {
  auditLogsData: [],
  availableModules: [],

  async fetchMutationLogs() {
    const tbody = document.getElementById('mutationTableBody');
    if (tbody) {
      tbody.innerHTML = Array.from({ length: 4 }).map(() => `
        <tr class="animate-pulse">
          <td class="py-3.5 px-3.5"><div class="h-3.5 w-14 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-3.5"><div class="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-3.5"><div class="h-3.5 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-3.5"><div class="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-3.5"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-3.5"><div class="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-3.5"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-3.5"><div class="h-3 w-36 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></td>
          <td class="py-3.5 px-4 pr-5 text-right"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none ml-auto"></div></td>
        </tr>
      `).join('');
    }

    try {
      const response = await fetch('../../api/employee/audit-logs.php');
      const result = await response.json();

      if (result.status === 'success' && Array.isArray(result.data)) {
        const raw = result.data || [];
        this.auditLogsData = typeof window.sortAuditLogsNewestFirst === 'function'
          ? window.sortAuditLogsNewestFirst(raw, 'created_at', 'audit_id')
          : raw;
        this.availableModules = result.modules || [];

        if (window.civAudit.dataChanges.ui) {
          window.civAudit.dataChanges.ui.populateModuleDropdown();
        }
        if (window.civAudit.dataChanges.filters) {
          window.civAudit.dataChanges.filters.applyFilters();
        } else if (window.civAudit.dataChanges.ui) {
          window.civAudit.dataChanges.ui.renderMutationLogs(this.auditLogsData);
        }
      } else {
        if (window.showToast) {
          window.showToast('Notice', result.message || 'Unable to load audit logs.');
        }
        if (window.civAudit.dataChanges.ui) {
          window.civAudit.dataChanges.ui.renderMutationLogs([]);
        }
      }
    } catch (err) {
      console.error('Error fetching audit logs:', err);
      if (window.showToast) {
        window.showToast('Error', 'Failed to connect to audit logs database.');
      }
      if (window.civAudit.dataChanges.ui) {
        window.civAudit.dataChanges.ui.renderMutationLogs([]);
      }
    }
  }
};
