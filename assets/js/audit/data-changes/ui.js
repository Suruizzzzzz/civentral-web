window.civAudit = window.civAudit || {};
window.civAudit.dataChanges = window.civAudit.dataChanges || {};

window.civAudit.dataChanges.ui = {
  currentPage: 1,
  pageSize: 50,
  currentFilteredLogs: [],

  populateModuleDropdown() {
    const moduleSelect = document.getElementById('filterModule');
    if (!moduleSelect) return;
    const norm = typeof window.normalizeAuditLabel === 'function' ? window.normalizeAuditLabel : (s) => s;
    const esc = typeof window.escapeAuditHtml === 'function' ? window.escapeAuditHtml : (s) => s;
    const currentVal = moduleSelect.value;

    let html = '<option value="All">All Modules</option>';
    const api = window.civAudit.dataChanges.api;

    const moduleNames = new Set();
    api.availableModules.forEach((m) => { if (m.module_name) moduleNames.add(norm(m.module_name)); });
    api.auditLogsData.forEach((log) => {
      if (log.modules && log.modules.module_name) {
        moduleNames.add(norm(log.modules.module_name));
      } else if (log.target_table) {
        moduleNames.add(norm(log.target_table));
      }
    });

    Array.from(moduleNames).sort().forEach((mod) => {
      html += `<option value="${esc(mod)}">${esc(mod)}</option>`;
    });

    moduleSelect.innerHTML = html;
    if (currentVal && moduleNames.has(currentVal)) {
      moduleSelect.value = currentVal;
    }
    if (typeof window.syncAuditSelectUI === 'function') window.syncAuditSelectUI('filterModule');
  },

  changePage(delta) {
    const totalPages = Math.ceil(this.currentFilteredLogs.length / this.pageSize) || 1;
    const newPage = this.currentPage + delta;
    if (newPage >= 1 && newPage <= totalPages) {
      this.renderMutationLogs(this.currentFilteredLogs, newPage);
    }
  },

  goToPage(pageNum) {
    const totalPages = Math.ceil(this.currentFilteredLogs.length / this.pageSize) || 1;
    if (pageNum >= 1 && pageNum <= totalPages) {
      this.renderMutationLogs(this.currentFilteredLogs, pageNum);
    }
  },

  renderMutationLogs(logs, page = 1) {
    this.currentFilteredLogs = logs || [];
    this.currentPage = page;

    const tbody = document.getElementById('mutationTableBody');
    if (!tbody) return;

    const total = this.currentFilteredLogs.length;
    const totalPages = Math.ceil(total / this.pageSize) || 1;

    if (this.currentPage > totalPages) this.currentPage = totalPages;
    if (this.currentPage < 1) this.currentPage = 1;

    const startIdx = total > 0 ? (this.currentPage - 1) * this.pageSize : 0;
    const endIdx = Math.min(startIdx + this.pageSize, total);

    const startEl = document.getElementById('paginationStart');
    const endEl = document.getElementById('paginationEnd');
    const totalEl = document.getElementById('paginationTotal');
    const container = document.getElementById('paginationControls');

    if (startEl) startEl.innerText = total > 0 ? startIdx + 1 : 0;
    if (endEl) endEl.innerText = endIdx;
    if (totalEl) totalEl.innerText = total;

    if (container) {
      const isPrevDisabled = this.currentPage <= 1 || total === 0;
      const isNextDisabled = this.currentPage >= totalPages || total === 0;

      let html = `
        <button type="button" class="${isPrevDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition cursor-pointer'}"
                ${isPrevDisabled ? 'disabled' : ''} onclick="window.civAudit.dataChanges.ui.goToPage(${this.currentPage - 1})" aria-label="Previous Page">
          <i data-lucide="chevron-left" stroke-width="2" class="w-3.5 h-3.5"></i>
        </button>
      `;

      if (total === 0) {
        html += `
          <button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/40 border border-[#1E3A8A]/30 dark:border-blue-500/40 z-10 cursor-default" disabled>1</button>
        `;
      } else {
        let pages = [];
        if (totalPages <= 7) {
          for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else if (this.currentPage <= 4) {
          pages = [1, 2, 3, 4, 5, '...', totalPages];
        } else if (this.currentPage >= totalPages - 3) {
          pages = [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
        } else {
          pages = [1, '...', this.currentPage - 1, this.currentPage, this.currentPage + 1, '...', totalPages];
        }

        pages.forEach((p) => {
          if (p === '...') {
            html += `<span class="px-3.5 py-1.5 text-xs font-medium text-slate-400 dark:text-slate-500 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 select-none">...</span>`;
          } else if (p === this.currentPage) {
            html += `<button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/40 border border-[#1E3A8A]/30 dark:border-blue-500/40 z-10 cursor-default" aria-current="page">${p}</button>`;
          } else {
            html += `<button type="button" class="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer" onclick="window.civAudit.dataChanges.ui.goToPage(${p})">${p}</button>`;
          }
        });
      }

      html += `
        <button type="button" class="${isNextDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer'}"
                ${isNextDisabled ? 'disabled' : ''} onclick="window.civAudit.dataChanges.ui.goToPage(${this.currentPage + 1})" aria-label="Next Page">
          <i data-lucide="chevron-right" stroke-width="2" class="w-3.5 h-3.5"></i>
        </button>
      `;

      container.innerHTML = html;
      if (typeof window.initAuditLucideIcons === 'function') window.initAuditLucideIcons(container);
    }

    if (!logs || logs.length === 0) {
      tbody.innerHTML = `
        <tr id="noResultsRow">
          <td colspan="9" class="py-12 text-center text-slate-400 dark:text-slate-500">
            <div class="flex flex-col items-center justify-center space-y-2">
              <i data-lucide="database" stroke-width="1.5" class="w-8 h-8 opacity-55"></i>
              <p class="text-xs font-semibold">No data mutation logs found in database</p>
              <p class="text-[11px] text-slate-400 dark:text-slate-500">New system actions and data edits will automatically appear here.</p>
            </div>
          </td>
        </tr>
      `;
      if (typeof window.initAuditLucideIcons === 'function') window.initAuditLucideIcons(tbody);
      return;
    }

    let html = '';
    const esc = typeof window.escapeAuditHtml === 'function' ? window.escapeAuditHtml : (s) => s;
    const norm = typeof window.normalizeAuditLabel === 'function' ? window.normalizeAuditLabel : (s) => s;
    const pageLogs = this.currentFilteredLogs.slice(startIdx, endIdx);

    pageLogs.forEach((log) => {
      const mutId = `#MUT-${log.audit_id}`;
      const rawDate = log.created_at || '';

      let dateStr = 'N/A';
      let timeStr = '';
      let isoDate = '';

      if (rawDate) {
        isoDate = rawDate.split(' ')[0] || '';
        const dt = new Date(rawDate.includes('T') ? rawDate : rawDate.replace(' ', 'T') + '+08:00');
        if (!Number.isNaN(dt.getTime())) {
          dateStr = dt.toLocaleDateString('en-US', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' });
          timeStr = dt.toLocaleTimeString('en-US', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hour12: true });
        } else {
          dateStr = rawDate.split(' ')[0] || 'N/A';
          timeStr = rawDate.split(' ')[1] || '';
        }
      }

      let actorName = 'System / Automated';
      if (log.users) {
        actorName = norm(`${log.users.first_name || ''} ${log.users.last_name || ''}`.trim() || log.users.email || 'User');
      }

      const moduleName = norm((log.modules && log.modules.module_name) ? log.modules.module_name : (log.target_table ? log.target_table.toUpperCase() : 'System'));
      const recordId = log.target_id ? `ID: ${log.target_id}` : (log.session_id ? `SESS-${log.session_id}` : 'REC-CORE');
      const actionField = log.action || 'Data Update';
      const isSuccess = (log.status || 'Success') === 'Success';
      const descNorm = norm(log.description || 'No description provided.');

      let oldVal = 'None (New Record)';
      let newVal = isSuccess ? 'Success' : 'Failed';
      let oldJsonStr = 'null';
      let newJsonStr = '{}';

      if (log.context_json) {
        try {
          const parsed = typeof log.context_json === 'string' ? JSON.parse(log.context_json) : log.context_json;
          const oldData = parsed.old_data || parsed.old || null;
          const newData = parsed.new_data || parsed.new || null;
          const changes = parsed.changes || null;

          if (oldData) {
            oldJsonStr = JSON.stringify(oldData, null, 2);
          } else {
            oldJsonStr = JSON.stringify({
              record_id: log.target_id ? log.target_id : (log.session_id ? `SESS-${log.session_id}` : 'REC-CORE'),
              target_entity: log.target_table || 'system',
              action_type: log.action || 'Data Mutation',
              status: log.status || 'Active',
              description: log.description || 'Pre-mutation record snapshot.'
            }, null, 2);
          }

          if (newData) {
            newJsonStr = JSON.stringify(newData, null, 2);
          } else {
            newJsonStr = JSON.stringify(parsed, null, 2);
          }

          if (changes && typeof changes === 'object') {
            const keys = Object.keys(changes);
            if (keys.length > 0) {
              const firstKey = keys[0];
              const oldDiff = changes[firstKey]?.old ?? 'None';
              const newDiff = changes[firstKey]?.new ?? 'None';
              oldVal = `${firstKey}: ${oldDiff}`;
              newVal = `${firstKey}: ${newDiff}`;
              if (keys.length > 1) {
                oldVal += ` (+${keys.length - 1} more)`;
                newVal += ` (+${keys.length - 1} more)`;
              }
            }
          } else if (oldData && !newData) {
            oldVal = 'Record Present';
            newVal = 'Archived / Deleted';
          } else if (!oldData && newData) {
            oldVal = 'None (New Record)';
            newVal = 'Record Created';
          }
        } catch (e) {
          oldJsonStr = JSON.stringify({
            record_id: log.target_id || 'N/A',
            target_table: log.target_table || 'system',
            description: log.description || 'Pre-mutation state'
          }, null, 2);
          newJsonStr = JSON.stringify({ raw_context: log.context_json }, null, 2);
        }
      } else {
        oldVal = log.target_table ? `${log.target_table} (Pre-State)` : 'Initial';
        newVal = isSuccess ? 'Committed' : 'Failed';
        oldJsonStr = JSON.stringify({
          record_id: log.target_id ? log.target_id : (log.session_id ? `SESS-${log.session_id}` : 'REC-CORE'),
          target_entity: log.target_table || 'system',
          action: log.action || 'Data Update',
          description: log.description || 'Pre-mutation record snapshot.'
        }, null, 2);
        newJsonStr = JSON.stringify({
          audit_id: log.audit_id,
          action: log.action,
          target_table: log.target_table,
          target_id: log.target_id,
          ip_address: log.ip_address,
          browser: log.browser,
          request_method: log.request_method,
          request_uri: log.request_uri
        }, null, 2);
      }

      const resultBadgeCls = isSuccess
        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
        : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';

      html += `
        <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition group border-b border-slate-200/60 dark:border-slate-800/70"
            data-id="${esc(mutId)}"
            data-audit-id="${log.audit_id}"
            data-date="${esc(isoDate)}"
            data-time="${esc(dateStr + ' / ' + timeStr)}"
            data-actor="${esc(actorName)}"
            data-module="${esc(moduleName)}"
            data-record="${esc(recordId)}"
            data-field="${esc(actionField)}"
            data-old="${esc(oldVal)}"
            data-new="${esc(newVal)}"
            data-reason="${esc(descNorm)}"
            data-ip="${esc(log.ip_address || '127.0.0.1')}"
            data-method="${esc(log.request_method || 'POST')}"
            data-uri="${esc(log.request_uri || '/api')}"
            data-browser="${esc(log.browser || 'Unknown')}"
            data-old-json="${esc(oldJsonStr)}"
            data-new-json="${esc(newJsonStr)}">
          <td class="py-3 px-3.5 font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap border-b border-slate-200/60 dark:border-slate-800/70 align-middle">${esc(mutId)}</td>
          <td class="py-3 px-3.5 whitespace-nowrap border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
            <div class="font-semibold text-slate-900 dark:text-slate-100 text-xs font-mono tabular-nums">${esc(dateStr)}</div>
            <div class="text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">${esc(timeStr)}</div>
          </td>
          <td class="py-3 px-3.5 font-semibold text-slate-900 dark:text-slate-100 text-xs border-b border-slate-200/60 dark:border-slate-800/70 align-middle">${esc(actorName)}</td>
          <td class="py-3 px-3.5 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
            <div class="font-semibold text-slate-900 dark:text-slate-100 text-xs">${esc(moduleName)}</div>
            <div class="text-[11px] font-normal text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">${esc(recordId)}</div>
          </td>
          <td class="py-3 px-3.5 whitespace-nowrap border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
            <span class="inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">${esc(actionField)}</span>
          </td>
          <td class="py-3 px-3.5 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
            <span class="inline-block bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 line-through px-2 py-0.5 rounded-none border border-rose-200 dark:border-rose-800/60 font-mono text-[10px] font-semibold max-w-[120px] truncate" title="${esc(oldVal)}">${esc(oldVal)}</span>
          </td>
          <td class="py-3 px-3.5 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
            <span class="inline-block ${resultBadgeCls} font-bold px-2 py-0.5 rounded-none border font-mono text-[10px] max-w-[120px] truncate" title="${esc(newVal)}">${esc(newVal)}</span>
          </td>
          <td class="py-3 px-3.5 text-slate-600 dark:text-slate-300 text-xs font-normal leading-relaxed max-w-[190px] truncate border-b border-slate-200/60 dark:border-slate-800/70 align-middle" title="${esc(descNorm)}">${esc(descNorm)}</td>
          <td class="py-3 px-4 pr-5 text-right whitespace-nowrap border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
            <button type="button" onclick="window.civAudit.dataChanges.modal.openMutationModal(this.closest('tr'))"
                    aria-label="View Snapshot"
                    data-popover-title="View Delta Snapshot"
                    data-popover-sub="${esc(mutId)}"
                    class="w-7 h-7 inline-flex items-center justify-center border rounded-none transition cursor-pointer border-blue-200 bg-blue-50/80 text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white dark:border-blue-800/80 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-900/70 au-action-btn-navy au-action-popover-trigger focus:outline-none">
              <i data-lucide="eye" stroke-width="1.75" class="w-3.5 h-3.5"></i>
            </button>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
    if (typeof window.initAuditLucideIcons === 'function') window.initAuditLucideIcons(tbody);

    // Auto-open audit log modal if audit_id is specified in URL query
    const urlParams = new URLSearchParams(window.location.search);
    const auditIdParam = urlParams.get('audit_id');
    if (auditIdParam) {
      const targetRow = tbody.querySelector(`tr[data-audit-id="${auditIdParam}"]`);
      if (targetRow) {
        const newSearch = window.location.search.replace(new RegExp('[?&]audit_id=' + auditIdParam), '').replace(/^&/, '?');
        const cleanUrl = window.location.pathname + newSearch;
        window.history.replaceState({}, document.title, cleanUrl);
        window.civAudit.dataChanges.modal.openMutationModal(targetRow);
      } else {
        const matchIdx = this.currentFilteredLogs.findIndex((log) => log.audit_id == auditIdParam);
        if (matchIdx !== -1) {
          const targetPage = Math.floor(matchIdx / this.pageSize) + 1;
          if (targetPage !== this.currentPage) {
            this.goToPage(targetPage);
          }
        }
      }
    }
  }
};
