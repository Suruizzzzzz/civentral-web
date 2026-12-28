window.civAudit = window.civAudit || {};
window.civAudit.dataChanges = window.civAudit.dataChanges || {};

window.civAudit.dataChanges.events = {
  toggleExportDropdown(event) {
    if (event) event.stopPropagation();
    const container = document.getElementById('exportDropdownContainer');
    const menu = document.getElementById('exportDropdownMenu');
    const btn = document.getElementById('exportDropdownBtn');
    if (!menu) return;

    if (menu.classList.contains('hidden')) {
      if (container) container.classList.add('au-export-open');
      if (btn) btn.setAttribute('aria-expanded', 'true');
      menu.classList.remove('hidden');
      requestAnimationFrame(() => {
        menu.classList.remove('scale-95', 'opacity-0');
        menu.classList.add('scale-100', 'opacity-100');
      });
    } else {
      this.hideExportDropdown();
    }
  },

  hideExportDropdown() {
    const container = document.getElementById('exportDropdownContainer');
    const menu = document.getElementById('exportDropdownMenu');
    const btn = document.getElementById('exportDropdownBtn');
    if (container) container.classList.remove('au-export-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (menu && !menu.classList.contains('hidden')) {
      menu.classList.remove('scale-100', 'opacity-100');
      menu.classList.add('scale-95', 'opacity-0');
      setTimeout(() => menu.classList.add('hidden'), 150);
    }
  },

  _getRows() {
    const ui = window.civAudit.dataChanges.ui;
    const api = window.civAudit.dataChanges.api;
    const norm = typeof window.normalizeAuditLabel === 'function' ? window.normalizeAuditLabel : (s) => s;

    const logs = (ui && Array.isArray(ui.currentFilteredLogs) && ui.currentFilteredLogs.length > 0)
      ? ui.currentFilteredLogs
      : (api ? api.auditLogsData : []);

    return logs.map((log) => {
      const actor = log.users
        ? norm(`${log.users.first_name || ''} ${log.users.last_name || ''}`.trim() || log.users.email || 'User')
        : 'System';
      const recordId = log.target_id || log.session_id || '—';
      const modName = norm((log.modules && log.modules.module_name) ? log.modules.module_name : (log.target_table || 'System'));
      const action = log.action || 'Data Update';

      let oldVal = '—';
      let newVal = '—';
      try {
        const cd = log.changed_data ? JSON.parse(log.changed_data) : null;
        if (cd && cd.old) oldVal = typeof cd.old === 'object' ? JSON.stringify(cd.old) : cd.old;
        if (cd && cd.new) newVal = typeof cd.new === 'object' ? JSON.stringify(cd.new) : cd.new;
      } catch (e) {
        oldVal = log.target_table || '—';
        newVal = log.status || 'Success';
      }

      return [
        `#${log.audit_id || log.id || ''}`,
        log.created_at || '—',
        actor,
        modName,
        recordId,
        action,
        oldVal,
        newVal,
        norm(log.description || '—')
      ];
    });
  },

  exportLogs(type, event) {
    if (event) event.preventDefault();
    this.hideExportDropdown();

    const headers = ['Change ID', 'Date Time', 'Actor', 'Module', 'Record ID', 'Action', 'Old Value', 'New Value', 'Description'];
    const rows = this._getRows();
    const exp = window.CivAuditExport;
    if (!exp) {
      if (typeof window.showToast === 'function') {
        window.showToast('Export utility is not loaded yet. Please try again.', 'error', 'Export Unavailable');
      }
      return;
    }

    if (type === 'PDF') {
      exp.printTable('Data Mutation & Records Audit', headers, rows);
    } else if (type === 'Excel') {
      exp.downloadExcel('Civentral_Data_Mutations', 'Data Mutation Logs', headers, rows);
    } else {
      exp.downloadCSV('Civentral_Data_Mutations', headers, rows);
    }

    if (window.showToast) {
      window.showToast('Export Success', `Exported ${rows.length} mutation logs as ${type}.`);
    }
  },

  printData() {
    const headers = ['Change ID', 'Date Time', 'Actor', 'Module', 'Record ID', 'Action', 'Old Value', 'New Value', 'Description'];
    const rows = this._getRows();
    if (window.CivAuditExport) {
      window.CivAuditExport.printTable('Data Mutation & Records Audit', headers, rows);
    }
  },

  registerListeners() {
    if (this._listenersBound) return;
    this._listenersBound = true;

    document.addEventListener('click', (event) => {
      const container = document.getElementById('exportDropdownContainer');
      if (container && !container.contains(event.target)) {
        this.hideExportDropdown();
      }

      const modal = document.getElementById('mutationDetailsModal');
      const card = document.getElementById('modalCard');
      if (modal && !modal.classList.contains('hidden') && card && !card.contains(event.target)) {
        const row = event.target.closest('#mutationTableBody tr');
        if (!row && window.civAudit.dataChanges.modal) {
          window.civAudit.dataChanges.modal.closeMutationModal();
        }
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.hideExportDropdown();
        if (window.civAudit.dataChanges.modal) {
          window.civAudit.dataChanges.modal.closeMutationModal();
        }
      }
    });

    window.toggleExportDropdown = (e) => this.toggleExportDropdown(e);
    window.exportLogs = (type, e) => this.exportLogs(type, e);
    window.printData = () => this.printData();
    window.openMutationModal = (row) => window.civAudit.dataChanges.modal.openMutationModal(row);
    window.closeMutationModal = () => window.civAudit.dataChanges.modal.closeMutationModal();
    window.applyFilters = () => window.civAudit.dataChanges.filters.applyFilters();
    window.resetFilters = () => window.civAudit.dataChanges.filters.resetFilters();
    window.refreshLogs = () => window.civAudit.dataChanges.api.fetchMutationLogs();
  }
};
